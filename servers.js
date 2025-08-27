const express = require("express");
const sqlite3 = require("sqlite3").verbose();

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.json());

// DB y tabla
const db = new sqlite3.Database("students.db", (err) => {
  if (err) {
    console.error("Error abriendo la BD:", err.message);
    process.exit(1);
  }
  db.run(`
    CREATE TABLE IF NOT EXISTS students
    (id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     email TEXT UNIQUE)
  `);
});

// Healthcheck
app.get("/health", (_req, res) => res.json({ ok: true }));

// Listar
app.get("/students", (_req, res) => {
  db.all("SELECT id,name,email FROM students", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Obtener uno
app.get("/students/:id", (req, res) => {
  db.get("SELECT id,name,email FROM students WHERE id=?", [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: "not found" });
    res.json(row);
  });
});

// Crear
app.post("/students", (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name and email are required" });
  db.run("INSERT INTO students(name,email) VALUES(?,?)", [name, email], function (err) {
    if (err) {
      if (String(err.message).includes("UNIQUE")) return res.status(409).json({ error: "email already exists" });
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({ id: this.lastID });
  });
});

// Actualizar
app.put("/students/:id", (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name and email are required" });
  db.run("UPDATE students SET name=?, email=? WHERE id=?", [name, email, req.params.id], function (err) {
    if (err) {
      if (String(err.message).includes("UNIQUE")) return res.status(409).json({ error: "email already exists" });
      return res.status(500).json({ error: err.message });
    }
    res.json({ updated: this.changes });
  });
});

// Eliminar
app.delete("/students/:id", (req, res) => {
  db.run("DELETE FROM students WHERE id=?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API running on http://0.0.0.0:${PORT}`);
});
