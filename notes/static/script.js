const apiUrl = "/tasks";

const grid = document.getElementById("tasks-grid");
const addBtn = document.getElementById("add-btn");
const addForm = document.getElementById("add-form");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-btn");
const deleteBtn = document.getElementById("delete-btn");

const titleInput = document.getElementById("title");
const descInput = document.getElementById("description");

const TITLE_LIMIT = 22;
const DESC_LIMIT = 120;

let editingTaskId = null;

// ---------- HELPERS ----------
function limit(value, max) {
    return value.length > max ? value.slice(0, max) : value;
}

// ---------- LOAD ----------
async function loadTasks() {
    const res = await fetch(apiUrl);
    const tasks = await res.json();

    grid.innerHTML = "";
    tasks.forEach(task => renderTask(task));
}

// ---------- RENDER ----------
function renderTask(task) {
    const card = document.createElement("div");
    card.className = "task-card";
    if (task.completed) card.classList.add("completed");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.onchange = () => toggleTask(task.id, checkbox.checked, card);

    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const desc = document.createElement("div");
    desc.className = "task-description";
    desc.textContent = task.description || "";

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "✎";
    editBtn.onclick = () => startEdit(task);

    card.appendChild(checkbox);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(editBtn);

    grid.appendChild(card);
}

// ---------- ADD ----------
addBtn.onclick = () => {
    addForm.classList.toggle("hidden");
    editingTaskId = null;
    deleteBtn.style.display = "none";
    clearForm();
};

// ---------- CANCEL ----------
cancelBtn.onclick = () => {
    addForm.classList.add("hidden");
    clearForm();
    editingTaskId = null;
};

// ---------- SAVE ----------
saveBtn.onclick = async () => {
    if (!titleInput.value.trim()) return;

    const title = limit(titleInput.value.trim(), TITLE_LIMIT);
    const desc = limit(descInput.value.trim(), DESC_LIMIT);

    if (editingTaskId !== null) {
        await deleteTask(editingTaskId);
    }

    await addTask(title, desc);

    addForm.classList.add("hidden");
    clearForm();
    editingTaskId = null;
    loadTasks();
};

// ---------- DELETE ----------
deleteBtn.onclick = async () => {
    if (editingTaskId === null) return;

    await deleteTask(editingTaskId);
    addForm.classList.add("hidden");
    clearForm();
    editingTaskId = null;
    loadTasks();
};

// ---------- API ----------
async function addTask(title, description) {
    await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, completed: false })
    });
}

async function deleteTask(id) {
    await fetch(`${apiUrl}/${id}`, { method: "DELETE" });
}

async function toggleTask(id, completed, card) {
    await fetch(`${apiUrl}/${id}?completed=${completed}`, {
        method: "PUT"
    });
    card.classList.toggle("completed", completed);
}

// ---------- EDIT ----------
function startEdit(task) {
    addForm.classList.remove("hidden");

    titleInput.value = limit(task.title, TITLE_LIMIT);
    descInput.value = limit(task.description || "", DESC_LIMIT);

    editingTaskId = task.id;
    deleteBtn.style.display = "inline-block";
}

// ---------- UTILS ----------
function clearForm() {
    titleInput.value = "";
    descInput.value = "";
}

loadTasks();