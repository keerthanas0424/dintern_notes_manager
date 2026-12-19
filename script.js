const API_URL = "http://localhost:3000/api/notes";

const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const addBtn = document.getElementById("addBtn");
const notesList = document.getElementById("notesList");

let editingId = null;

// Get notes from the database
async function loadNotes() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Could not load notes");

        const notes = await response.json();
        displayNotes(notes);
    } catch (error) {
        console.error(error);
        notesList.textContent = "Unable to connect to the server.";
    }
}

// Display notes
function displayNotes(notes) {
    notesList.innerHTML = "";

    if (notes.length === 0) {
        notesList.textContent =
            "No notes available. Create your first note!";
        return;
    }

    notes.forEach(note => {
        const card = document.createElement("div");
        card.className = "note-card";

        const heading = document.createElement("h3");
        heading.textContent = note.title;

        const paragraph = document.createElement("p");
        paragraph.textContent = note.content;

        const date = document.createElement("small");
        date.textContent = "Created: " + note.date;

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";
        editBtn.onclick = () => editNote(note);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";
        deleteBtn.onclick = () => deleteNote(note.id);

        card.append(heading, paragraph, date, editBtn, deleteBtn);
        notesList.appendChild(card);
    });
}

// Add or update a note
async function addNote() {
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        alert("Please enter both title and content!");
        return;
    }

    const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

    const method = editingId ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, content })
        });

        if (!response.ok) throw new Error("Unable to save note");

        titleInput.value = "";
        contentInput.value = "";
        editingId = null;
        addBtn.textContent = "Add Note";

        await loadNotes();
        alert("Note saved successfully!");

    } catch (error) {
        alert("Could not save note. Check your server.");
        console.error(error);
    }
}

// Edit a note
function editNote(note) {
    titleInput.value = note.title;
    contentInput.value = note.content;

    editingId = note.id;
    addBtn.textContent = "Update Note";
}

// Delete a note
async function deleteNote(id) {
    if (!confirm("Are you sure you want to delete this note?")) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Unable to delete note");

        if (editingId === id) {
            editingId = null;
            titleInput.value = "";
            contentInput.value = "";
            addBtn.textContent = "Add Note";
        }

        await loadNotes();
        alert("Note deleted successfully!");

    } catch (error) {
        alert("Could not delete note.");
        console.error(error);
    }
}

addBtn.addEventListener("click", addNote);

// Load notes when website opens
loadNotes();