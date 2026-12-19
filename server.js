const express = require("express");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const db = new Database("notes.db");

db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        date TEXT NOT NULL
    )
`);

app.get("/api/notes", (req, res) => {
    const notes = db.prepare("SELECT * FROM notes ORDER BY id DESC").all();
    res.json(notes);
});

app.post("/api/notes", (req, res) => {
    const { title, content } = req.body;

    if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({ error: "Title and content are required" });
    }

    const date = new Date().toLocaleDateString();

    const result = db.prepare(
        "INSERT INTO notes (title, content, date) VALUES (?, ?, ?)"
    ).run(title.trim(), content.trim(), date);

    res.status(201).json({
        id: result.lastInsertRowid,
        title,
        content,
        date
    });
});

app.put("/api/notes/:id", (req, res) => {
    const { title, content } = req.body;
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0 ||
        !title?.trim() || !content?.trim()) {
        return res.status(400).json({ error: "Valid ID, title and content are required" });
    }

    const result = db.prepare(
        "UPDATE notes SET title = ?, content = ? WHERE id = ?"
    ).run(title.trim(), content.trim(), id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Note not found" });
    }

    res.json({ message: "Note updated successfully" });
});

app.delete("/api/notes/:id", (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: "Invalid note ID" });
    }

    const result = db.prepare("DELETE FROM notes WHERE id = ?").run(id);

    if (result.changes === 0) {
        return res.status(404).json({ error: "Note not found" });
    }

    res.json({ message: "Note deleted successfully" });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});