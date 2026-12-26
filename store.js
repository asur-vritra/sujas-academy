// Server data is kept in Supabase. This offers the same three calls server.js used from "fs".
const realFs = require("fs");
const path = require("path");

const FILES = ["students", "attendance", "results", "fees", "notices", "settings"].map(n => n + ".json");
const URL_ = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = process.env.SUPABASE_KEY || "";
const cache = new Map();   // current data
const saved = new Map();   // last data confirmed by Supabase
let queue = Promise.resolve();

async function api(query, options = {}) {
  const headers = { apikey: KEY, "Content-Type": "application/json", ...options.headers };
  if (KEY.startsWith("eyJ")) headers.Authorization = "Bearer " + KEY;
  const res = await fetch(URL_ + "/rest/v1/app_data" + query, { ...options, headers, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error("Supabase " + res.status + ": " + await res.text());
  return res;
}

function upload(key, text) {
  return api("?on_conflict=key", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ key, value: JSON.parse(text) })
  });
}

async function init() {
  if (!URL_ || !KEY) throw new Error("SUPABASE_URL and SUPABASE_KEY are not set");
  const rows = await (await api("?select=key,value")).json();
  rows.forEach(r => cache.set(r.key, JSON.stringify(r.value)));

  // First run only: copy whatever is missing in Supabase from the local JSON files
  for (const key of FILES) {
    if (cache.has(key)) continue;
    const file = path.join(__dirname, key);
    let text = realFs.existsSync(file) ? realFs.readFileSync(file, "utf8").trim() : "";
    if (!text && key === "students.json") {
      if (!process.env.ADMIN_PASSWORD) throw new Error("Add students.json or set ADMIN_PASSWORD");
      text = JSON.stringify([{ id: "ADMIN", name: "Admin", username: "admin", password: process.env.ADMIN_PASSWORD, role: "admin" }]);
    }
    if (!text) continue;
    await upload(key, text);
    cache.set(key, text);
  }
  cache.forEach((v, k) => saved.set(k, v));
}

const name = file => path.basename(file);

module.exports = {
  init,
  existsSync: file => cache.has(name(file)),
  readFileSync: file => cache.get(name(file)) || "[]",
  writeFileSync(file, text) {
    const key = name(file);
    cache.set(key, text);
    queue = queue.then(async () => {
      try {
        await upload(key, text);
        saved.set(key, text);
      } catch (err) {
        saved.has(key) ? cache.set(key, saved.get(key)) : cache.delete(key);
        throw err;
      }
    });
  },
  // waits for pending saves; throws if one failed
  flush() {
    const pending = queue;
    queue = pending.catch(() => {});
    return pending;
  }
};
