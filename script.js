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
