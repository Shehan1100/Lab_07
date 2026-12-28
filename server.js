import express from "express";

import studentRoutes from "./routes/students.js";
import { checkConnection } from "./db.js";


const app = express();
const PORT = 3000;

app.use(express.json());

app.use(express.static("public"));

app.use("/api/students", studentRoutes);

app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});


app.use((err, req, res, next) => {
    console.error(err);

    res.status(500).json({
        message: "Internal server error"
    });
});


checkConnection()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
    });