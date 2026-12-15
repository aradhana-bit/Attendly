# Attendly 🌷

A pastel, student-friendly attendance companion built with React and Vite.

## Features

- Subject-wise attendance tracking with editable minimum targets.
- One-tap Present / Absent logging.
- Smart skip buffer: calculates the maximum additional absences while staying at or above the target, assuming all other future classes are attended.
- Recovery planner: calculates consecutive classes required to reach the target.
- What-if simulator that never changes real attendance.
- Subject search, edit and delete.
- Responsive pastel dashboard with attendance analytics.
- Data persists in this browser using localStorage.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Note about data

This first release stores data in the current browser. Clearing browser storage or switching devices will not sync records. Cloud accounts and database sync can be added in a later release.
