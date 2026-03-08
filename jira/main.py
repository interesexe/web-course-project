from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import sqlite3

app = FastAPI()

conn = sqlite3.connect("tasks.db", check_same_thread=False)
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    assignee TEXT,
    status TEXT NOT NULL
)
""")
conn.commit()


class Task(BaseModel):
    title: str
    description: str
    assignee: str
    status: str


@app.get("/tasks")
def get_tasks():
    cursor.execute("SELECT id, title, description, assignee, status FROM tasks")
    rows = cursor.fetchall()
    return [
        {
            "id": r[0],
            "title": r[1],
            "description": r[2],
            "assignee": r[3],
            "status": r[4]
        } for r in rows
    ]


@app.post("/tasks")
def create_task(task: Task):
    cursor.execute(
        "INSERT INTO tasks (title, description, assignee, status) VALUES (?, ?, ?, ?)",
        (task.title, task.description, task.assignee, task.status)
    )
    conn.commit()
    return {"status": "created"}


@app.put("/tasks/{task_id}")
def update_status(task_id: int, status: str):
    cursor.execute(
        "UPDATE tasks SET status=? WHERE id=?",
        (status, task_id)
    )
    conn.commit()
    return {"status": "updated"}


@app.delete("/tasks/{task_id}")
def delete_task(task_id: int):
    cursor.execute("DELETE FROM tasks WHERE id=?", (task_id,))
    conn.commit()
    return {"status": "deleted"}


app.mount("/", StaticFiles(directory="static", html=True), name="static")