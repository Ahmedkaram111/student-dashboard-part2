const THEME_KEY = "student-dashboard:theme";
const NAME_KEY = "student-dashboard:name";

const root = document.documentElement;
const themeToggle = document.getElementById("theme-toggle");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const forgetButton = document.getElementById("forget-name");
const greeting = document.getElementById("greeting");

function readText(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeText(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    console.warn("Could not save", key);
  }
}

function removeText(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    console.warn("Could not remove", key);
  }
}

const savedTheme = readText(THEME_KEY);
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
let theme = savedTheme === "dark" || savedTheme === "light"
  ? savedTheme
  : prefersDark ? "dark" : "light";
let displayName = (readText(NAME_KEY) ?? "").trim();

function renderTheme() {
  root.dataset.theme = theme;
  themeToggle.textContent = theme === "dark" ? "Switch to light" : "Switch to dark";
}

function renderGreeting() {
  greeting.textContent = displayName ? `Welcome back, ${displayName}!` : "Welcome, student!";
}

themeToggle.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  writeText(THEME_KEY, theme);
  renderTheme();
});

nameForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!name) return;
  displayName = name;
  writeText(NAME_KEY, displayName);
  renderGreeting();
  nameForm.reset();
});

forgetButton.addEventListener("click", () => {
  if (!displayName || !window.confirm("Forget your saved name?")) return;
  displayName = "";
  removeText(NAME_KEY);
  renderGreeting();
});

renderTheme();
renderGreeting();

const TASKS_KEY = "student-dashboard:tasks";
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const taskEmpty = document.getElementById("task-empty");
const emptyMessage = document.getElementById("empty-message");
const taskCount = document.getElementById("task-count");

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    console.warn("Could not save", key);
  }
}

function readTasks() {
  const saved = loadJSON(TASKS_KEY, []);
  if (!Array.isArray(saved)) return [];
  const ids = new Set();
  return saved.filter((task) => {
    if (!task || !Number.isSafeInteger(task.id) || typeof task.text !== "string" ||
        typeof task.done !== "boolean" || ids.has(task.id)) return false;
    ids.add(task.id);
    return true;
  }).map(({ id, text, done }) => ({ id, text, done }));
}

let tasks = readTasks();

function updateTasks(nextTasks) {
  tasks = nextTasks;
  saveJSON(TASKS_KEY, tasks);
  renderTasks();
}

function toggleTask(id) {
  updateTasks(tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task));
}

function deleteTask(id) {
  updateTasks(tasks.filter((task) => task.id !== id));
}

function createTaskItem(task) {
  const item = document.createElement("li");
  item.className = task.done ? "task-item is-done" : "task-item";
  const label = document.createElement("label");
  label.className = "task-label";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => toggleTask(task.id));
  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;
  label.append(checkbox, text);
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "delete-button";
  remove.textContent = "Delete";
  remove.addEventListener("click", () => deleteTask(task.id));
  item.append(label, remove);
  return item;
}

function renderTasks() {
  taskList.replaceChildren();
  for (const task of tasks) taskList.append(createTaskItem(task));
  taskEmpty.hidden = tasks.length > 0;
  emptyMessage.textContent = "No tasks yet.";
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  const id = tasks.reduce((next, task) => Math.max(next, task.id + 1), Date.now());
  updateTasks([...tasks, { id, text, done: false }]);
  taskForm.reset();
});

renderTasks();
