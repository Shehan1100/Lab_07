import { Router } from "express";
import { pool } from "../db.js";
import { getGrade } from "../utils/grade.js";


const router = Router();


const withGrade = (s) => ({
    ...s,
    grade: getGrade(s.marks)
});


function validateStudent(body) {
    const errors = [];

    const name = typeof body.name === "string"
        ? body.name.trim()
        : "";

    const marks = Number(body.marks);

    if (name === "") {
        errors.push("Name is required.");
    } else if (name.length > 50) {
        errors.push("Name must be 50 characters or fewer.");
    }

    if (
        body.marks === undefined ||
        body.marks === "" ||
        Number.isNaN(marks)
    ) {
        errors.push("Marks must be a number.");
    } else if (marks < 0 || marks > 100) {
        errors.push("Marks must be between 0 and 100.");
    }

    return { errors, name, marks };
}



// get all students
router.get("/", async (req, res) => {
    const min = Number(req.query.minMarks ?? 0);

    const [rows] = await pool.execute(
        "SELECT id, name, marks FROM students WHERE marks >= ? ORDER BY id",
        [min]
    );

    res.json(rows.map(withGrade));
});


// Get search students 
router.get("/search", async (req, res) => {
    const name = String(req.query.name ?? "");

    const [rows] = await pool.execute(
        "SELECT id, name, marks FROM students WHERE name = ?",
        [name]
    );

    res.json(rows.map(withGrade));
});



// get summary
router.get("/summary", async (req, res) => {
    const [rows] = await pool.query(`
        SELECT
            COUNT(*) AS count,
            ROUND(AVG(marks), 1) AS average,
            MAX(marks) AS highest,
            SUM(marks >= 40) AS passed
        FROM students
    `);

    const s = rows[0];

    res.json({
        count: Number(s.count),
        average: Number(s.average),
        highest: Number(s.highest),
        passed: Number(s.passed)
    });
});


// get student by ID
router.get("/:id", async (req, res) => {
    const [rows] = await pool.execute(
        "SELECT id, name, marks FROM students WHERE id = ?",
        [req.params.id]
    );

    if (rows.length === 0) {
        return res.status(404).json({
            error: "Student not found"
        });
    }

    res.json(withGrade(rows[0]));
});



// Post student
router.post("/", async (req, res) => {
    const { errors, name, marks } =
        validateStudent(req.body ?? {});

    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }

    const [result] = await pool.execute(
        "INSERT INTO students (name, marks) VALUES (?, ?)",
        [name, marks]
    );

    res.status(201).json(withGrade({
        id: result.insertId,
        name,
        marks
    }));
});


// delete student
router.delete("/:id", async (req, res) => {
    const [result] = await pool.execute(
        "DELETE FROM students WHERE id = ?",
        [req.params.id]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({
            error: "Student not found"
        });
    }

    res.status(204).end();
});

export default router;