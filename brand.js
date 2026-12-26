fetch("/settings").then(r=>r.json()).then(s=>{
document.title=document.title.replace("LAKSHYora",s.name);
document.querySelectorAll("h1,h2").forEach(h=>{
if(h.textContent.includes("LAKSHYora")) h.textContent=h.textContent.replace("LAKSHYora",s.name);
});
});
