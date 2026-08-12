# CV Maker

A web app for building professional CVs: fill in your details, watch a live A4 preview update as you type, and download the result as PDF, JPG, or DOCX.

**Stack:** Angular 21 (zoneless, signals) + Node.js/Express + Puppeteer (uses the Edge/Chrome browser already installed on the machine).

## Quick start

Double-click the **CV Maker** desktop icon — it starts the server and opens the app in your browser at `http://localhost:3000`.

(Or run `CV-Maker.bat` from the project folder directly. Keep the console window open; closing it stops the server.)

## Features

- 7 sections: personal info, summary, experience, education, skills, languages, certifications, projects
- Live A4 preview that updates on every keystroke + **page-break indicator** (a dashed line showing exactly where the PDF will split pages)
- **Drag & drop section reordering** (chip bar above the preview)
- **Multiple saved CVs (profiles)**: switcher in the header with create / duplicate / rename / delete
- 3 templates: Modern (colored sidebar), Classic (ATS-friendly), Minimal
- Arabic (RTL) or English (LTR) CVs — section headings and dates translate automatically
- Accent color, font size, and photo visibility controls
- Export to PDF (real selectable text, not a screenshot), high-quality JPG, and editable **DOCX (Word)**
- Auto-save in the browser + JSON backup (export / restore)
- Bilingual UI (Arabic / English)

> Note: in the Modern template, skills and languages are fixed in the sidebar — section ordering controls the main column. Classic and Minimal apply the order to all sections.

## Running on a new machine

Requirements: **Node.js 20+** and **Microsoft Edge or Google Chrome** (for exports) — Windows.

```bash
git clone https://github.com/Abdallah-Mobarak/cv-maker.git
cd cv-maker
npm install        # installs server and client packages together
```

Then double-click `CV-Maker.bat` — the first run builds the app automatically (about a minute) and opens it.
For a desktop icon: right-click `create-shortcut.ps1` → **Run with PowerShell**.

## Development commands

```bash
# Install all packages (server + client)
npm install

# Production build of the client
npm run build

# Run the server (serves the built client + the export API)
npm start

# Dev mode: run both in separate terminals
npm run dev:server   # Express on port 3000
npm run dev:client   # Angular dev server on port 4200 (proxies /api)
```

> Dev-mode note: exports render the built app on port 3000.
> To make Puppeteer capture the dev server instead: `set PRINT_BASE_URL=http://localhost:4200` before starting the server.

## Project structure

```
cv-maker/
├── CV-Maker.bat          ← launcher (what the desktop icon runs)
├── create-shortcut.ps1   ← recreates the desktop icon if deleted
├── server/
│   ├── index.js          ← Express: static files + /api/export + /api/print-data
│   ├── export.js         ← export logic (PDF/JPG via the /print/:id route)
│   ├── docx-export.js    ← generates the Word file directly from CV data
│   └── browser.js        ← finds and launches the installed Edge/Chrome
└── client/               ← Angular app
    └── src/app/
        ├── core/         ← models + storage + i18n + sample data
        ├── builder/      ← builder page (form + toolbar)
        ├── preview/      ← A4 sheet + the three templates
        └── print/        ← print route that Puppeteer captures
```

## Production deployment

- Run `npm run build`, then `node server/index.js` (or via pm2/systemd). Port comes from the `PORT` env var.
- Exports need a Chromium-based browser on the server:
  - installed Chrome/Edge is picked up automatically,
  - or install the full `puppeteer` package / set the path via `PUPPETEER_EXECUTABLE_PATH`.
- All data is stored in the user's browser (localStorage) — no database or accounts in this version.
