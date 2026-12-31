# Student Dashboard, Part 2

Studyspace is a responsive student dashboard built with plain HTML, CSS, and JavaScript. It remembers your preferences and study tasks in your browser.

## Preview

![Studyspace dashboard showing a greeting, task list, and preferences](dashboard.png)

## Features

1. Light and dark themes, with the device preference used on the first visit.
2. A saved display name and a confirmation before forgetting it.
3. Add, complete, and delete tasks that persist in local storage.
4. Filter tasks with All, Pending, and Done, with the selected filter saved in the URL.
5. A live clock and an offline banner that responds to connection changes.

## Run locally

1. Open a terminal in this folder.
2. Run `python -m http.server 8000`.
3. Open [http://localhost:8000](http://localhost:8000) in your browser.

The dashboard stores data on the current device and browser. Try `?filter=done` at the end of the local address to open the completed-task view.

## Publishing

This copy is local. A GitHub Pages URL can be added here after the repository is published and Pages is enabled.
