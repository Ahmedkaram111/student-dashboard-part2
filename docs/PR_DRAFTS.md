# Pull request drafts

These descriptions are ready to use if the branches are later pushed to GitHub. The merges in this local repository are local Git merges.

## Add theme and display name

Branch `feature/theme-and-name`

### What changed

Added a theme toggle, a saved display name, and a confirmation before removing the name.

### Why

The dashboard should follow the device theme on the first visit and remember the student's choices afterward.

### How to test

Open the page, switch themes, and refresh. Save a name with surrounding spaces, then try Forget me with both Cancel and OK.

## Add persistent study tasks

Branch `feature/tasks`

### What changed

Added task entry, completion, deletion, and JSON storage helpers with a fallback for unreadable saved data.

### Why

Students need their task list to remain available after refreshing the page.

### How to test

Add three tasks, complete one, delete another, and refresh. The remaining tasks and their completion states should stay the same.

## Add URL filters and live information

Branch `feature/url-filter-and-info`

### What changed

Added URL-based task filters, a clock, and an offline banner.

### Why

Students can share a filtered view and see the current time and connection status.

### How to test

Select each filter and check the address bar. Open `?filter=done`, watch the clock, and toggle the browser's offline setting.

## Document the dashboard

Branch `docs/readme`

### What changed

Added the README and a dashboard screenshot.

### Why

The project should be easy to preview and run locally.

### How to test

Open the README and check that the screenshot displays. Follow the local run instructions.
