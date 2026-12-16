# ClassBerry

A clean, pastel attendance tracker for students.

## Features
- Track attendance separately for each subject.
- Set a minimum attendance target for every subject.
- Mark classes present or absent.
- Calculate a safe additional absence buffer.
- Estimate how many consecutive classes are needed to recover.
- Simulate future absences without changing actual records.
- Responsive layout with browser-local storage.

## Live app
https://classberry.onrender.com

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
```

Attendance data is saved in the current browser using localStorage. It does not sync between devices.
