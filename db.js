import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10
});



export async function checkConnection() {
    const [rows] = await pool.query(
        "SELECT DATABASE() AS db, VERSION() AS version"
    );


    console.log("Database connected:", rows[0]);
}


export default pool;

