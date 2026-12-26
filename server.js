const express = require("express");
const path = require("path");
const fs = require("./store"); // data is saved in Supabase

const app = express();

app.use(express.json());
// data files and server code must not be downloadable
app.use((req, res, next) => {
    let p;
    try { p = decodeURIComponent(req.path).toLowerCase(); } catch { return res.sendStatus(400); }
    if (/\.(json|sql)\/*$|(server|store)\.js|node_modules/.test(p)) return res.sendStatus(404);
    next();
});

// reply to a change only after Supabase has saved it
app.use((req, res, next) => {
    const send = res.json.bind(res);
    res.json = body => {
        if (req.method !== "POST") return send(body);
        fs.flush().then(() => send(body), err => {
            console.log(err.message);
            res.status(500);
            send({ success: false, message: "Data could not be saved" });
        });
        return res;
    };
    next();
});

app.use(express.static(__dirname));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

/* LOGIN */
app.post("/login", (req, res) => {

    const users = JSON.parse(
        fs.readFileSync(
            path.join(__dirname, "students.json"),
            "utf8"
        )
    );

    const user = users.find(
        u =>
            u.username === req.body.username &&
            u.password === req.body.password
    );

    if (!user) {
        return res.json({
            success: false
        });
    }

    res.json({
        success: true,
        user
    });

});

/* GET STUDENTS */
app.get("/students", (req, res) => {

    const students = JSON.parse(
        fs.readFileSync(
            path.join(__dirname, "students.json"),
            "utf8"
        )
    );

    res.json(students);

});

/* ADD STUDENT */
app.post("/add-student", (req, res) => {

    const students = JSON.parse(
        fs.readFileSync(
            path.join(__dirname, "students.json"),
            "utf8"
        )
    );

    students.push({
        id: "SA" + Date.now(),
        name: req.body.name,
        username: req.body.username,
        password: req.body.password,
        role: "student"
    });

    fs.writeFileSync(
        path.join(__dirname, "students.json"),
        JSON.stringify(students, null, 2)
    );

    res.json({
        success: true
    });

});

/* DELETE STUDENT */
app.post("/delete-student", (req, res) => {

const id = req.body.id;

let students = JSON.parse(
    fs.readFileSync(
        path.join(__dirname,"students.json"),
        "utf8"
    )
);

students = students.filter(
    s => s.id !== id
);

fs.writeFileSync(
    path.join(__dirname,"students.json"),
    JSON.stringify(students,null,2)
);

if(fs.existsSync(path.join(__dirname,"attendance.json"))){

    let attendance = JSON.parse(
        fs.readFileSync(
            path.join(__dirname,"attendance.json"),
            "utf8"
        ) || "[]"
    );

    attendance = attendance.filter(
        a => a.studentId !== id
    );

    fs.writeFileSync(
        path.join(__dirname,"attendance.json"),
        JSON.stringify(attendance,null,2)
    );

}

if(fs.existsSync(path.join(__dirname,"results.json"))){

    let results = JSON.parse(
        fs.readFileSync(
            path.join(__dirname,"results.json"),
            "utf8"
        ) || "[]"
    );

    results = results.filter(
        r => r.studentId !== id
    );

    fs.writeFileSync(
        path.join(__dirname,"results.json"),
        JSON.stringify(results,null,2)
    );

}

if(fs.existsSync(path.join(__dirname,"fees.json"))){

    let fees = JSON.parse(
        fs.readFileSync(
            path.join(__dirname,"fees.json"),
            "utf8"
        ) || "[]"
    );

    fees = fees.filter(
        f => f.studentId !== id
    );

    fs.writeFileSync(
        path.join(__dirname,"fees.json"),
        JSON.stringify(fees,null,2)
    );

}

res.json({
    success:true
});

});


/* GET ATTENDANCE */
app.get("/attendance/:id", (req, res) => {

    let attendance = [];

    if (fs.existsSync(path.join(__dirname, "attendance.json"))) {

        const content = fs.readFileSync(
            path.join(__dirname, "attendance.json"),
            "utf8"
        );

        attendance = content.trim()
            ? JSON.parse(content)
            : [];

    }

    const data = attendance.filter(
        a => a.studentId === req.params.id
    );

    res.json(data);

});

/* SAVE ATTENDANCE */
app.post("/add-attendance", (req, res) => {

    try {

        let attendance = [];

        const filePath =
            path.join(__dirname, "attendance.json");

        if (fs.existsSync(filePath)) {

            const content =
                fs.readFileSync(
                    filePath,
                    "utf8"
                );

            attendance =
                content.trim()
                ? JSON.parse(content)
                : [];

        }

        console.log("ATTENDANCE:", req.body);

        attendance.push({
            studentId: req.body.studentId,
            date: req.body.date,
            status: req.body.status
        });

        fs.writeFileSync(
            filePath,
            JSON.stringify(attendance, null, 2)
        );

        res.json({
            success: true
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            success: false,
            error: err.message
        });

    }

});

/* RESULTS */
app.get("/results/:id", (req, res) => {

    const results = JSON.parse(
        fs.readFileSync(
            path.join(__dirname, "results.json"),
            "utf8"
        )
    );

    const data = results.filter(
        r => r.studentId === req.params.id
    );

    res.json(data);

});
/* ADD RESULT */
app.post("/add-result", (req, res) => {

    try {

        let results = [];

        const filePath =
            path.join(__dirname, "results.json");

        if (fs.existsSync(filePath)) {

            const content =
                fs.readFileSync(
                    filePath,
                    "utf8"
                );

            results =
                content.trim()
                ? JSON.parse(content)
                : [];

        }

        results.push({
            studentId: req.body.studentId,
            test: req.body.test,
            date: req.body.date,
            maxMarks: req.body.maxMarks,
            marks: req.body.marks
        });

        fs.writeFileSync(
            filePath,
            JSON.stringify(results, null, 2)
        );

        res.json({
            success: true
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            success: false
        });

    }

});
/* SAVE FEES */
app.post("/save-fees", (req, res) => {

    let fees = [];

    const filePath =
        path.join(__dirname, "fees.json");

    if (fs.existsSync(filePath)) {

        const content =
            fs.readFileSync(
                filePath,
                "utf8"
            );

        fees =
            content.trim()
            ? JSON.parse(content)
            : [];

    }

    fees = fees.filter(
        f => f.studentId !== req.body.studentId
    );

    fees.push({
        studentId: req.body.studentId,
        total: req.body.total,
        paid: req.body.paid,
        due: req.body.due
    });

    fs.writeFileSync(
        filePath,
        JSON.stringify(fees, null, 2)
    );

    res.json({
        success: true
    });

});
/* FEES */
app.get("/fees/:id", (req, res) => {

    const fees = JSON.parse(
        fs.readFileSync(
            path.join(__dirname, "fees.json"),
            "utf8"
        )
    );

    const data = fees.find(
        f => f.studentId === req.params.id
    );

    res.json(data || {});

});
/* GET NOTICES */
app.get("/notices", (req, res) => {

    let notices = [];

    const filePath =
        path.join(__dirname, "notices.json");

    if (fs.existsSync(filePath)) {

        const content =
            fs.readFileSync(
                filePath,
                "utf8"
            );

        notices =
            content.trim()
            ? JSON.parse(content)
            : [];

    }

    res.json(notices);

});

/* ADD NOTICE */
app.post("/add-notice", (req, res) => {

    let notices = [];

    const filePath =
        path.join(__dirname, "notices.json");

    if (fs.existsSync(filePath)) {

        const content =
            fs.readFileSync(
                filePath,
                "utf8"
            );

        notices =
            content.trim()
            ? JSON.parse(content)
            : [];

    }

    notices.unshift({
        id: Date.now(),
        text: req.body.text,
        date: new Date()
            .toISOString()
            .split("T")[0]
    });

    fs.writeFileSync(
        filePath,
        JSON.stringify(notices, null, 2)
    );

    res.json({
        success: true
    });

});

/* DELETE NOTICE */
app.post("/delete-notice", (req, res) => {

    let notices = [];

    const filePath =
        path.join(__dirname, "notices.json");

    if (fs.existsSync(filePath)) {

        const content =
            fs.readFileSync(
                filePath,
                "utf8"
            );

        notices =
            content.trim()
            ? JSON.parse(content)
            : [];

    }

    notices = notices.filter(
        n => n.id != req.body.id
    );

    fs.writeFileSync(
        filePath,
        JSON.stringify(notices, null, 2)
    );

    res.json({
        success: true
    });

});
/* DASHBOARD STATS */
app.get("/dashboard-stats", (req, res) => {

const today =
    new Date()
    .toISOString()
    .split("T")[0];

const students = JSON.parse(
    fs.readFileSync(
        path.join(__dirname,"students.json"),
        "utf8"
    )
).filter(
    s => s.role === "student"
);

let attendance = [];
let fees = [];

if(fs.existsSync(path.join(__dirname,"attendance.json"))){

    attendance = JSON.parse(
        fs.readFileSync(
            path.join(__dirname,"attendance.json"),
            "utf8"
        ) || "[]"
    );

}

if(fs.existsSync(path.join(__dirname,"fees.json"))){

    fees = JSON.parse(
        fs.readFileSync(
            path.join(__dirname,"fees.json"),
            "utf8"
        ) || "[]"
    );

}

const todayAttendance =
    attendance.filter(
        a => a.date === today
    );

const presentToday =
    todayAttendance.filter(
        a => a.status === "Present"
    ).length;

const absentToday =
    todayAttendance.filter(
        a => a.status === "Absent"
    ).length;

const totalFeesDue =
    fees.reduce(
        (sum,f)=>
        sum + Number(f.due || 0),
        0
    );

res.json({
    totalStudents: students.length,
    presentToday,
    absentToday,
    totalFeesDue
});


});

/* CHANGE ADMIN PASSWORD */
app.post("/change-admin-password", (req, res) => {

const {
    currentPassword,
    newPassword
} = req.body;

let users = JSON.parse(
    fs.readFileSync(
        path.join(__dirname,"students.json"),
        "utf8"
    )
);

const admin = users.find(
    u => u.id === "ADMIN"
);

if(!admin){

    return res.json({
        success:false
    });

}

if(admin.password !== currentPassword){

    return res.json({
        success:false,
        message:"Wrong Password"
    });

}

admin.password = newPassword;

fs.writeFileSync(
    path.join(__dirname,"students.json"),
    JSON.stringify(users,null,2)
);

res.json({
    success:true
});

});


/* SITE SETTINGS (settings.json) */
const SETTINGS_FILE = path.join(__dirname, "settings.json");
const DEFAULTS = {
  name: "LAKSHYora",
  headline: "Learn technology by building it",
  tagline: "Mentorship, virtual labs, robotics, software, hardware, ethical hacking and career guidance.",
  pillars: "We explain clearly | Every topic in simple language with real examples\nWe show first | Your mentor does the experiment or code in front of you\nYou do the practical | Then you try it yourself, step by step\nWe check your work | We review what you made and help you improve it\nWe solve your doubts | Ask as many times as you need\nWe guide your career | Find your interest and plan your next step",
  courses: [
    { name: "AI Coding", description: "Learn Python and build your own AI projects.", price: 0 },
    { name: "Virtual Chemistry Lab", description: "Run experiments on screen and see reactions safely.", price: 0 },
    { name: "Virtual Hardware Lab", description: "Build circuits and program Arduino without buying parts.", price: 0 },
    { name: "Robotics", description: "Design, code and test robots step by step.", price: 0 },
    { name: "Ethical Hacking", description: "Cyber security basics, practised legally.", price: 0 },
    { name: "Career Guidance", description: "Mentorship to choose your path and plan it.", price: 0 }
  ],
  why: "Learning by doing, not only reading\nLive demonstration before every practical\nHands-on practice in virtual labs\nPersonal attention and doubt solving\nFriendly mentors for Classes 8 to 12\nProjects you can show with pride",
  admissions: "Admissions Open 2026-27",
  address: "Your Address Here",
  phone: "+91 7737354278"
};

function readSettings() {
  if (!fs.existsSync(SETTINGS_FILE)) return DEFAULTS;
  const saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf8") || "{}");
  // text saved by an earlier version of the site gives way to the new text; your own edits stay
  if (String(saved.why || "").replace(/\r/g, "").startsWith("Weekly Mock Tests\nParent Progress Tracking")) delete saved.why;
  if (String(saved.pillars || "").startsWith("Mentorship | One-to-one guidance and doubt solving")) delete saved.pillars;
  if ((saved.courses || []).some(c => c.name === "Navodaya Preparation") && saved.courses.some(c => c.name === "Sainik School Preparation")) delete saved.courses;
  return { ...DEFAULTS, ...saved };
}

app.get("/settings", (req, res) => res.json(readSettings()));

app.post("/save-settings", (req, res) => {
  const users = JSON.parse(fs.readFileSync(path.join(__dirname, "students.json"), "utf8"));
  const admin = users.find(u => u.id === "ADMIN");
  if (!admin || admin.password !== req.body.adminPassword)
    return res.json({ success: false, message: "Wrong admin password" });

  const input = req.body.settings || {};
  const clean = readSettings();
  for (const key of Object.keys(DEFAULTS)) {
    if (key !== "courses" && typeof input[key] === "string") clean[key] = input[key].trim();
  }
  if (Array.isArray(input.courses)) {
    clean.courses = input.courses
      .filter(c => c && String(c.name || "").trim())
      .map(c => ({
        name: String(c.name).trim(),
        description: String(c.description || "").trim(),
        price: Math.max(0, Number(c.price) || 0)
      }));
  }
  clean.name = clean.name || DEFAULTS.name;
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(clean, null, 2));
  res.json({ success: true });
});


const PORT = process.env.PORT || 3000;

fs.init().then(() => {
    app.listen(PORT, () => console.log("SERVER RUNNING ON PORT " + PORT));
}).catch(err => {
    console.log("STARTUP FAILED: " + err.message);
    process.exit(1);
});
