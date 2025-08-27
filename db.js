// db-init.js
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// el archivo quedará en la raíz del proyecto
const DB_PATH = path.join(__dirname, "students.db");
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE
    )
  `);

  // Datos de prueba (opcional)
  const seed = db.prepare("INSERT INTO students(name,email) VALUES(?,?)");
  seed.run("Ada Lovelace", "ada@example.com");
  seed.run("Grace Hopper", "grace@example.com");
  seed.finalize();
});

db.close((err) => {
  if (err) console.error("Error cerrando DB:", err.message);
  else console.log("BD inicializada en", DB_PATH);
});
