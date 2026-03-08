from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import sqlite3

app = FastAPI()

# -------------------------------
# БАЗА ДАННЫХ (SQLite)
# -------------------------------
conn = sqlite3.connect("tasks.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    completed INTEGER NOT NULL
)
""")
conn.commit()

# -------------------------------
# МОДЕЛЬ ДАННЫХ
# -------------------------------
class Task(BaseModel):
    title: str
    description: str
    completed: bool = False

# -------------------------------
# API
# -------------------------------
@app.get("/tasks")
def get_tasks():
    cursor.execute("SELECT id, title, description, completed FROM tasks")
    rows = cursor.fetchall()
    return [
        {
            "id": row[0],
            "title": row[1],
            "description": row[2],
            "completed": bool(row[3])
        }
        for row in rows
    ]

@app.post("/tasks")
def create_task(task: Task):
    cursor.execute(
        "INSERT INTO tasks (title, description, completed) VALUES (?, ?, ?)",
        (task.title, task.description, int(task.completed))
    )
    conn.commit()
    return {"status": "task created"}

@app.put("/tasks/{task_id}")
def update_task(task_id: int, completed: bool):
    cursor.execute(
        "UPDATE tasks SET completed = ? WHERE id = ?",
        (int(completed), task_id)
    )
    conn.commit()
    return {"status": "task updated"}

@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    cursor.execute("DELETE FROM tasks WHERE id = ?", (task_id,))
    conn.commit()
    return {"status": "task deleted"}

# -------------------------------
# FRONTEND
# -------------------------------
app.mount("/", StaticFiles(directory="static", html=True), name="static")