const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// 1. MySQL Database Connection Pool [cite: 34, 54]
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'epsm',
    waitForConnections: true,
    connectionLimit: 10
}).promise();

// 2. Database Initialization (Run this once to create tables) 
const initDB = async () => {
    await pool.query(`CREATE TABLE IF NOT EXISTS Department (
        DepartementCode VARCHAR(10) PRIMARY KEY,
        DepartementName VARCHAR(100),
        GrossSalary INT
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS Employee (
        employeeNumber VARCHAR(20) PRIMARY KEY,
        FirstName VARCHAR(50),
        LastName VARCHAR(50),
        Position VARCHAR(50),
        Address VARCHAR(100),
        Telephone VARCHAR(20),
        Gender VARCHAR(10),
        hiredDate DATE,
        DepartementCode VARCHAR(10),
        FOREIGN KEY (DepartementCode) REFERENCES Department(DepartementCode)
    )`);
    await pool.query(`CREATE TABLE IF NOT EXISTS Salary (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employeeNumber VARCHAR(20),
        GrossSalary INT,
        TotalDeduction INT,
        NetSalary INT,
        month VARCHAR(20),
        FOREIGN KEY (employeeNumber) REFERENCES Employee(employeeNumber)
    )`);
    console.log("MySQL Tables Verified");
};
initDB();

// 3. API Routes [cite: 54, 55, 56]

// Insert Department [cite: 55]
app.post('/api/departments', async (req, res) => {
    const { DepartementCode, DepartementName, GrossSalary } = req.body;
    await pool.query('INSERT INTO Department SET ?', { DepartementCode, DepartementName, GrossSalary });
    res.json({ message: "Department recorded" });
});

// Insert Employee [cite: 55]
app.post('/api/employees', async (req, res) => {
    await pool.query('INSERT INTO Employee SET ?', req.body);
    res.json({ message: "Employee recorded" });
});

// Salary CRUD (Requirement 8.2) 
app.post('/api/salaries', async (req, res) => {
    const { employeeNumber, GrossSalary, TotalDeduction, month } = req.body;
    const NetSalary = GrossSalary - TotalDeduction;
    await pool.query('INSERT INTO Salary SET ?', { employeeNumber, GrossSalary, TotalDeduction, NetSalary, month });
    res.json({ message: "Salary recorded" });
});

app.get('/api/salaries', async (req, res) => {
    const [rows] = await pool.query('SELECT * FROM Salary');
    res.json(rows);
});

app.put('/api/salaries/:id', async (req, res) => {
    const { GrossSalary, TotalDeduction, month } = req.body;
    const NetSalary = GrossSalary - TotalDeduction;
    await pool.query('UPDATE Salary SET GrossSalary=?, TotalDeduction=?, NetSalary=?, month=? WHERE id=?', 
    [GrossSalary, TotalDeduction, NetSalary, month, req.params.id]);
    res.json({ message: "Salary updated" });
});

app.delete('/api/salaries/:id', async (req, res) => {
    await pool.query('DELETE FROM Salary WHERE id = ?', [req.params.id]);
    res.json({ message: "Salary deleted" });
});

// 4. Payroll Report (Requirement 12) 
app.get('/api/reports/payroll', async (req, res) => {
    const query = `
        SELECT e.FirstName, e.LastName, e.Position, e.DepartementCode as Departement, s.NetSalary
        FROM Salary s
        JOIN Employee e ON s.employeeNumber = e.employeeNumber
    `;
    const [rows] = await pool.query(query);
    res.json(rows);
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));