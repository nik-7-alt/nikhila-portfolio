require("dotenv").config();
const express = require("express");
const mysql = require("mysql2/promise");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "portfolio_db",
  port: Number(process.env.DB_PORT) || 3306,
});

// Fetch all projects from MySQL
app.get("/api/projects", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM projects ORDER BY id ASC");
    res.json(rows);
  } catch (err) {
    console.error("MySQL fetch error:", err.message);
    res.status(500).json({ error: "Failed to load projects" });
  }
});

// Add a new project to MySQL
app.post("/api/projects", async (req, res) => {
  const { title, description, image_url, github_url } = req.body;
  if (!title || !description || !image_url || !github_url) {
    return res.status(400).json({ error: "All fields are required" });
  }
  try {
    const [result] = await pool.query(
      "INSERT INTO projects (title, description, image_url, github_url) VALUES (?, ?, ?, ?)",
      [title, description, image_url, github_url]
    );
    res.status(201).json({ id: result.insertId, title, description, image_url, github_url });
  } catch (err) {
    console.error("MySQL insert error:", err.message);
    res.status(500).json({ error: "Failed to add project" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Portfolio server running at http://localhost:${PORT}`);
});