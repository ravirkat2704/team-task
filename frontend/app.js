const API_BASE = "http://localhost:5000/api";

const apiStatusEl = document.getElementById("api-status");
const taskForm = document.getElementById("task-form");
const taskTitleInput = document.getElementById("task-title");
const taskAuthorInput = document.getElementById("task-author");
const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const refreshBtn = document.getElementById("refresh-btn");
const statTotalEl = document.getElementById("stat-total");
const statDoneEl = document.getElementById("stat-done");
const statPendingEl = document.getElementById("stat-pending");
const startTaskBtn = document.getElementById("start-task-btn");

async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error("Unhealthy");
    apiStatusEl.textContent = "API Online";
    apiStatusEl.className = "badge badge-online";
  } catch {
    apiStatusEl.textContent = "API Offline";
    apiStatusEl.className = "badge badge-offline";
  }
}

async function loadTasks() {
  try {
    const res = await fetch(`${API_BASE}/tasks`);
    if (!res.ok) throw new Error("Failed to fetch tasks");
    const tasks = await res.json();
    renderTasks(tasks);
  } catch (err) {
    console.error(err);
  }
}

function renderTasks(tasks) {
  taskListEl.innerHTML = "";
  emptyStateEl.hidden = tasks.length > 0;

  const doneCount = tasks.filter((t) => t.done).length;
  statTotalEl.textContent = tasks.length;
  statDoneEl.textContent = doneCount;
  statPendingEl.textContent = tasks.length - doneCount;

  for (const task of tasks) {
    const li = document.createElement("li");
    li.className = "task-item";

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.addEventListener("change", () => toggleTask(task.id, checkbox.checked));

    const titleSpan = document.createElement("span");
    titleSpan.className = `task-title${task.done ? " done" : ""}`;
    titleSpan.textContent = task.title;

    const authorSpan = document.createElement("span");
    authorSpan.className = "task-author";
    authorSpan.textContent = task.author;

    left.append(checkbox, titleSpan, authorSpan);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "delete-btn";
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.append(left, deleteBtn);
    taskListEl.appendChild(li);
  }
}

async function toggleTask(id, done) {
  await fetch(`${API_BASE}/tasks/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ done })
  });
  await loadTasks();
}

async function deleteTask(id) {
  await fetch(`${API_BASE}/tasks/${id}`, { method: "DELETE" });
  await loadTasks();
}

taskForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  const author = taskAuthorInput.value.trim();
  if (!title) return;

  await fetch(`${API_BASE}/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, author })
  });

  taskTitleInput.value = "";
  await loadTasks();
});

refreshBtn.addEventListener("click", () => {
  checkHealth();
  loadTasks();
});

if (startTaskBtn) {
  startTaskBtn.addEventListener("click", () => {
    setTimeout(() => taskTitleInput.focus(), 150);
  });
}

checkHealth();
loadTasks();
