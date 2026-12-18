# ClassBerry

A soft, strawberry-inspired attendance tracker for students.

## Features
- Subject-wise attendance with exact two-decimal percentages.
- Custom minimum attendance targets.
- Safe-skip and recovery calculations.
- Smart Advisor and future attendance simulation.
- Daily attendance marking and historical calendar edits.
- Weekly timetable with manual entry and photo-based OCR import.
- Review and edit OCR-detected timetable slots before importing.
- Berry Buddy and two appearance themes: Peach Fizz and Blueberry Cream.
- JSON backup and restore for subjects, attendance history, timetable, theme and Berry progress.
- Browser-local storage; no login or signup.

## Data and privacy
Attendance is saved in the current browser using `localStorage`. It does not automatically sync between browsers or devices. Use Appearance → Attendance backup to download a JSON backup and restore it later. Keep backup files somewhere safe.

## Run locally
```bash
npm install
npm run dev
```

## Tests and production build
```bash
npm test
npm run build
```

The production build runs the unit tests before Vite creates the deployable site.

## Live app
https://classberry.onrender.com
