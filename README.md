# Little Learner

An offline-first, tablet-friendly Progressive Web App (PWA) for elementary students (Grades 3–6) featuring **SOF IMO Maths Olympiad exam preparation**, **interactive visual diagrams**, **smart notebooks**, and a **full-featured drawing & rough-work studio**.

---

## Features

### 1. Multi-Subject Academic Hub
- **Mathematics (SOF IMO Olympiad)** — Active with full Grade 3 Level 1 exam bank (Grades 4–6 planned).
- **Inquiry, English, Hindi (हिन्दी), and Telugu (తెలుగు)** — Structured in the Subjects Hub (coming soon).
- Displays only the learner's active grade (configurable in **Parent Settings**), with a live learner name + grade pill in the top header.

### 2. SOF IMO Maths Olympiad Exam Mode
- **Full IMO Mock Paper** (35 questions, 40 marks) and **Section-wise Practice**:
  - **Logical Reasoning** (10 Q · 1 mark each)
  - **Mathematical Reasoning** (10 Q · 1 mark each)
  - **Everyday Mathematics** (10 Q · 1 mark each)
  - **Achievers Section — HOTS** (5 Q · 2 marks each)
- **63 Grade 3 Olympiad Questions with Inline SVG Diagrams**:
  - 3D isometric cube stacks, stepped square pyramids, subdivided triangle figures, truck-across-bridge diagrams, King-to-Fort pathway graphs, stepped polygon perimeters, number bonds, price-tagged shopping cards, number token baskets, route maps, clocks, fraction bars/pies, balance scales, liquid containers, compasses, place-value charts, calendar cards, and more.
- **Non-Spoiler Step-by-Step Hints**: Every exam question (and AI practice question) includes a **Hint** button showing guiding steps without revealing the final answer.
- **Bookmark / Flag for Review**: Flag tricky questions during an exam (highlighted in amber on the numbered question palette) and review before submitting.
- **Optional 60-Min Pausable Exam Timer**: Toggleable 60-minute countdown for Full Mock Papers with Pause/Resume, low-time warning, and silent per-question time tracking.
- **Mistake Bank ("Retry Wrong Questions")**: Automatically collects missed or skipped questions across exams for focused review sessions; answering them correctly clears them automatically.
- **Full-Height Split-Screen Rough Work Pad**: Floating right-edge **Rough** button opens a sticky full-height grid scratch pad right beside the exam question (and stacks cleanly below on portrait tablets/phones).
- **Detailed Exam Summary & Answer Key**: Shows total marks, percentage, total & average time per question, per-question time/flag badges, full Answer Key & Explanations, **Retry Mistakes**, and **Download PDF**.

### 3. Parent-Gated AI Similar Question Practice (Optional)
- Disabled by default; parents can enable it in **Parent Settings**.
- Adds an **AI Similar Question** generator right inside an exam session (opens in extra practice tabs alongside `Exam Q#`, never affecting the official exam score).
- Powered by a server-side Vite proxy (`/api/ai/similar-question`) using Groq (`GROQ_API_KEY` in `.env`) that generates a brand-new similar question with a matching visual diagram, non-spoiler hint, and step-by-step explanation.

### 4. Smart Notebooks & Drawing Studio (Notes & Rough Work)
- **Compact Studio Layout**: Slim vertical left tool rail on tablets/desktops (`48px`), single-line top bar for colors/sizes/undo, and inline page titles to maximize drawing space.
- **Full Drawing Toolkit**:
  - **Pen** & **Highlighter** (translucent wide marker)
  - **Fill Color (Paint Bucket)** for shapes, closed loops, and page tinting
  - **Erase Part** (erases only the rubbed portion of a stroke by splitting it cleanly) & **Erase Line** (removes whole strokes/shapes)
  - **Shapes**: Straight Line, Rectangle, Circle/Oval, and Triangle
  - **Text Box Tool**: Tap anywhere on the canvas to place typed labels
  - **Math Stickers**: Stamp vector **Ruler (0–10 cm)**, **Protractor (0°–180°)**, **Number Line (0–10)**, and **Blank Clock Face (1–12)**
  - **Move / Pan**, **9 color swatches + custom color wheel**, **4 brush sizes (`S`, `M`, `L`, `XL`)**, **Undo / Redo / Clear**, and **Blank / Lined / Grid** paper styles.
- **Notebook Page Switcher** (`+ New page`, editable notebook & page titles) and **My Work** archive (grouped notebook-wise + Rough Work with Archive / Restore).
- **Offline PDF Export**: Export entire **Notebooks**, individual **Rough Work** sheets, or **IMO Exam Summaries & Answer Keys** to clean A4 printable PDFs.

### 5. Parent Area, Themes, Backup, PWA & SEO
- **Parent Settings** (default PIN: `12345`): Update learner name & active grade (3–6), toggle AI practice helper, view activity summary, change PIN, **Export JSON backup**, **Import backup**, or **Delete all local data**.
- **Light & Dark Mode** toggle with smooth page transitions and tactile UI animations (respects `prefers-reduced-motion`).
- **Installable Android & Desktop PWA**: Includes `192×192`, `512×512`, and maskable PNG icons, full Web App Manifest, Workbox offline caching, and an automatic **Install App** button in Chrome.
- **SEO Ready**: Open Graph & Twitter Card tags, JSON-LD `WebApplication` schema, `robots.txt`, `sitemap.xml`, and route-aware document titles/descriptions.

---

## Run Locally

```bash
cd little-learner-web
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Optional: Enable AI Similar Questions
Create `little-learner-web/.env` (gitignored) with your Groq API key:

```env
GROQ_API_KEY=your_groq_api_key_here
```

Then toggle **AI practice helper** ON in **Parent Settings**.

---

## Build & Preview

```bash
cd little-learner-web
npm run build
npm run preview
```

### Installing as an App on Android Chrome
1. Deploy or serve the production build over **HTTPS** (required by Chrome for WebAPK installation).
2. Open the site in **Chrome on Android**.
3. Tap the **Install App** button in the top header (or Chrome's **⋮ menu → Install app**).

---

## Tech Stack
- **React 19** + **TypeScript** + **Vite 8**
- **React Router** + **IndexedDB (`idb`)** for 100% local-first offline storage
- **`vite-plugin-pwa`** (Workbox service worker & Web App Manifest)
- **`lucide-react`** + custom vector SVG diagrams & drawing engine

---

## Author
Created by **Hari Krishna Anem** — [Portfolio](https://harikrishna.is-a.dev/) · [GitHub](https://github.com/HariKrishna-9885699666) · [LinkedIn](https://www.linkedin.com/in/anemharikrishna)
