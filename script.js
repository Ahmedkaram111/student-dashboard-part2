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
const filterButtons = document.querySelectorAll("[data-filter]");
const FILTERS = ["all", "pending", "done"];
const requestedFilter = new URLSearchParams(window.location.search).get("filter");
let filter = FILTERS.includes(requestedFilter) ? requestedFilter : "all";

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
  const checkbox = taskList.querySelector(`[data-task-id="${id}"] input`);
  const activeFilter = document.querySelector(`[data-filter="${filter}"]`);
  (checkbox ?? activeFilter).focus({ preventScroll: true });
}

function deleteTask(id) {
  const index = [...taskList.children].findIndex((item) => item.dataset.taskId === String(id));
  updateTasks(tasks.filter((task) => task.id !== id));
  const nextItem = taskList.children[Math.min(index, taskList.children.length - 1)];
  (nextItem?.querySelector(".delete-button") ?? taskInput).focus({ preventScroll: true });
}

function createTaskItem(task) {
  const item = document.createElement("li");
  item.dataset.taskId = String(task.id);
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
  const visibleTasks = tasks.filter((task) => {
    if (filter === "pending") return !task.done;
    if (filter === "done") return task.done;
    return true;
  });
  taskList.replaceChildren();
  for (const task of visibleTasks) taskList.append(createTaskItem(task));
  taskEmpty.hidden = visibleTasks.length > 0;
  emptyMessage.textContent = tasks.length === 0 ? "No tasks yet." : "No tasks in this view.";
  taskCount.textContent = `${visibleTasks.length} ${visibleTasks.length === 1 ? "task" : "tasks"}`;
  for (const button of filterButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  }
}

function setFilter(next) {
  if (!FILTERS.includes(next)) return;
  filter = next;
  const url = new URL(window.location.href);
  url.searchParams.set("filter", filter);
  window.history.replaceState(null, "", url);
  renderTasks();
}

for (const button of filterButtons) {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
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

const clock = document.getElementById("clock");
const offlineBanner = document.getElementById("offline-banner");
let clockId = null;

function tick() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString();
  clock.dateTime = now.toISOString();
}

function startClock() {
  if (clockId !== null) window.clearInterval(clockId);
  tick();
  clockId = window.setInterval(tick, 1000);
}

function showConnectionStatus() {
  offlineBanner.hidden = navigator.onLine;
}

window.addEventListener("online", showConnectionStatus);
window.addEventListener("offline", showConnectionStatus);
startClock();
showConnectionStatus();
