# 🍓 ClassBerry

<p align="center">
  <strong>A little more clarity, a lot less attendance anxiety.</strong><br />
  A friendly, pastel-themed attendance tracker that helps students understand where they stand — and plan what comes next.
</p>

<p align="center">
  <a href="https://classberry.onrender.com"><strong>🌷 Open ClassBerry</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/aradhana-bit/ClassBerry/issues">Report a bug</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/aradhana-bit/ClassBerry">View source</a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=20232A" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="Tesseract.js" src="https://img.shields.io/badge/OCR-Tesseract.js-7A5AF8" />
  <img alt="License" src="https://img.shields.io/badge/License-Not%20specified-lightgrey" />
</p>

---

## ✨ What is ClassBerry?

ClassBerry turns attendance tracking into something simple and understandable. Add your subjects, mark each class as present or absent, set your own attendance target, and see exactly how many classes you can safely miss — or need to attend to get back on track.

It is designed to make the numbers useful, not stressful. Percentages are shown to **two decimal places**, and each subject is assessed using its own attendance record.

## 🌼 Features

| Feature | What it helps you do |
| --- | --- |
| **Subject-wise tracking** | Keep a separate attendance record for every subject. |
| **Custom attendance target** | Set the minimum percentage you want to maintain. |
| **Safe-skip planner** | Estimate how many upcoming classes you can miss without falling below your target. |
| **Recovery calculations** | See how many consecutive classes you need to attend to reach your target again. |
| **Smart Advisor** | Understand which subjects need attention and explore future attendance scenarios. |
| **Daily attendance** | Mark classes present or absent and review your records. |
| **Attendance calendar** | Browse attendance history and correct past entries. |
| **Timetable** | Organise your weekly class schedule with manual entry. |
| **Timetable photo import** | Use OCR to detect timetable text from an image, then review and edit the detected slots before importing. |
| **Berry Buddy** | A little companion to make the dashboard feel friendlier. |
| **Personalisation** | Switch between the **Peach Fizz** and **Blueberry Cream** themes. |
| **Backup & restore** | Export your subjects, attendance history, timetable, theme and Berry progress to a JSON file, then restore them later. |

## 🧁 How to use it

1. Open the [ClassBerry app](https://classberry.onrender.com).
2. Add your subjects and set your attendance target.
3. Add your weekly timetable, if you want to use it.
4. Mark each class as **Present** or **Absent**.
5. Check the dashboard, subject details and Skip Planner to understand your attendance position.
6. Download a backup from **Appearance → Attendance backup** from time to time.

## 🎨 The little details

- **Peach Fizz** — warm peach tones with a soft, sunny feel.
- **Blueberry Cream** — cool blueberry and creamy pastel shades.
- Clear attendance status colours help distinguish healthy, caution and low-attendance situations.
- A responsive layout keeps the tracker usable on smaller screens.

## 🔒 Data & privacy

ClassBerry does **not** require an account, login or signup.

Attendance information is stored in your browser using `localStorage`. This means:

- Your data stays in that browser on that device.
- It does not automatically sync to another browser or device.
- Clearing browser storage can erase your saved data.
- Use **Appearance → Attendance backup** to export a JSON backup and keep it somewhere safe.

The timetable image is processed in the browser using Tesseract.js OCR. OCR is best-effort: image clarity and timetable layout can affect the result. Always review the detected entries before importing them.

## 🛠️ Built with

- **React 18** — user interface
- **Vite 6** — development server and production build
- **Tesseract.js 7** — in-browser timetable text recognition
- **Browser localStorage** — local persistence
- **Node.js test runner** — automated tests

## 💻 Run locally

You’ll need Node.js and npm installed.

```bash
git clone https://github.com/aradhana-bit/ClassBerry.git
cd ClassBerry
npm install
npm run dev
```

Vite will print a local development URL in your terminal.

## 🧪 Tests & production build

Run the automated tests:

```bash
npm test
```

Create a production build:

```bash
npm run build
```

The `build` script runs the test suite before building the app with Vite.

## 🚀 Deployment

The live app is hosted on Render:

**[https://classberry.onrender.com](https://classberry.onrender.com)**

## 🤍 Contributing

Ideas, bug reports and improvements are welcome. If you spot an issue, please [open a GitHub issue](https://github.com/aradhana-bit/ClassBerry/issues) with steps to reproduce it and, if possible, a screenshot.

---

<p align="center">
  Made with care, pastel pixels and a little berry energy. 🍓
</p>
