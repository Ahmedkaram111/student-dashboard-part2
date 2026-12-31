# Short note

Rebuilding the task list could leave keyboard focus behind after a task was changed. I traced this to the list re-render, restored focus to a relevant control, and checked the active element in Chrome.
