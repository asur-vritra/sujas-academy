const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(express.json());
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


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {

    console.log(
        "SERVER RUNNING ON PORT " + PORT
    );

});