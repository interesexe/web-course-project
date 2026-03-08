const apiUrl = "/tasks";

const todo = document.getElementById("todo");
const progress = document.getElementById("progress");
const done = document.getElementById("done");

const addBtn = document.getElementById("add-btn");
const addForm = document.getElementById("add-form");
const saveBtn = document.getElementById("save-btn");
const cancelBtn = document.getElementById("cancel-btn");
const deleteBtn = document.getElementById("delete-btn");

const titleInput = document.getElementById("title");
const descInput = document.getElementById("description");
const assigneeInput = document.getElementById("assignee");

const MAX_LINE_LEN = 45;
const MAX_LINES = 10;

let editingId = null;

/* === ВАЛИДАЦИЯ ОПИСАНИЯ === */
descInput.addEventListener("input", () => {
    let lines = descInput.value.split("\n");

    if (lines.length > MAX_LINES) {
        lines = lines.slice(0, MAX_LINES);
    }

    const processed = [];
    for (let line of lines) {
        while (line.length > MAX_LINE_LEN) {
            processed.push(line.slice(0, MAX_LINE_LEN));
            line = line.slice(MAX_LINE_LEN);
        }
        processed.push(line);
        if (processed.length >= MAX_LINES) break;
    }

    descInput.value = processed.slice(0, MAX_LINES).join("\n");
});

/* === LOAD === */
async function load() {
    const res = await fetch(apiUrl);
    const tasks = await res.json();

    todo.innerHTML = "";
    progress.innerHTML = "";
    done.innerHTML = "";

    tasks.forEach(render);
}

/* === RENDER === */
function render(task) {
    const div = document.createElement("div");
    div.className = "task";
    div.style.position = "relative";

    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;

    const desc = document.createElement("div");
    desc.className = "task-desc";
    desc.textContent = task.description;

    const footer = document.createElement("div");
    footer.className = "task-footer";

    const select = document.createElement("select");
    select.className = "status-select";

    [
        { v: "todo", t: "Не готово" },
        { v: "progress", t: "В процессе" },
        { v: "done", t: "Выполнено" }
    ].forEach(s => {
        const o = document.createElement("option");
        o.value = s.v;
        o.textContent = s.t;
        if (task.status === s.v) o.selected = true;
        select.appendChild(o);
    });

    select.onchange = async () => {
        await fetch(`${apiUrl}/${task.id}?status=${select.value}`, {
            method: "PUT"
        });
        load();
    };

    const assignee = document.createElement("div");
    assignee.className = "assignee";
    assignee.textContent = task.assignee;

    const edit = document.createElement("button");
    edit.className = "edit-btn";
    edit.textContent = "✎";
    edit.onclick = () => startEdit(task);

    footer.append(select, assignee, edit);
    div.append(title, desc, footer);

    (task.status === "todo"
        ? todo
        : task.status === "progress"
        ? progress
        : done
    ).appendChild(div);
}

/* === ADD === */
addBtn.onclick = () => {
    addForm.classList.toggle("hidden");
    clear();
    editingId = null;
    deleteBtn.style.display = "none";

    // автоскролл при добавлении
    addForm.scrollIntoView({ behavior: "smooth", block: "start" });
};

/* === SAVE === */
saveBtn.onclick = async () => {
    if (!titleInput.value.trim()) return;

    if (editingId !== null) {
        await fetch(`${apiUrl}/${editingId}`, { method: "DELETE" });
    }

    await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: titleInput.value,
            description: descInput.value,
            assignee: assigneeInput.value,
            status: "todo"
        })
    });

    addForm.classList.add("hidden");
    clear();
    editingId = null;
    load();
};

/* === DELETE === */
deleteBtn.onclick = async () => {
    if (editingId === null) return;

    await fetch(`${apiUrl}/${editingId}`, { method: "DELETE" });
    addForm.classList.add("hidden");
    clear();
    editingId = null;
    load();
};

/* === CANCEL === */
cancelBtn.onclick = () => {
    addForm.classList.add("hidden");
    clear();
    editingId = null;
};

/* === EDIT === */
function startEdit(task) {
    addForm.classList.remove("hidden");
    titleInput.value = task.title;
    descInput.value = task.description || "";
    assigneeInput.value = task.assignee;
    editingId = task.id;
    deleteBtn.style.display = "inline-block";

    // 🔥 ГЛАВНЫЙ ФИКС — прокрутка к форме
    addForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* === UTILS === */
function clear() {
    titleInput.value = "";
    descInput.value = "";
    assigneeInput.value = "";
}

load();