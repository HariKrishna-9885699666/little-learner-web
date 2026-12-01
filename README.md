# Little Learner

**An offline-first academic companion for primary-school learners — SOF IMO Olympiad mock exams, digital notebooks, and a rough-work canvas, all in one installable web app.**

Little Learner turns a tablet or phone into a focused study desk: full SOF IMO-style mock papers with visual diagrams and step-by-step explanations, a mistake bank that makes you retry what you got wrong, notebook pages you can draw on and export as PDF, and a scratch canvas built for solving Olympiad problems. Everything is stored locally in the browser, so it works with no internet and no account.

**[Try the live demo →](https://little-learner-web.vercel.app/)**

> Built for one learner at a time, on a shared family device, with a parent gate for settings.

---

## Features

### Mathematics — SOF IMO Olympiad prep
- **A ready-to-use paper bank** with 4 sections modelled on the official SOF IMO Level 1 format: Logical Reasoning, Mathematical Reasoning, Everyday Mathematics, and Achievers (HOTS, 2 marks each).
- **Full mock mode** that combines all sections into a 35-question, 40-mark, 60-minute paper.
- **Section practice** with per-question marks, an exam timer, answer review and flagging.
- **Hand-drawn-style question visuals** rendered in code — number series, fraction bars and pies, clocks, compasses, balances, price tags, cube stacks, place value, stepped polygons, path graphs, calendars, and more. 30+ visual kinds, no image assets.
- **Non-spoiler hints** for selected questions, plus detailed child-friendly explanations after submitting.
- **Mistake Bank / Mistake Review** — every incorrect or skipped question is remembered and can be retried as its own focused paper.
- **Results summary** with score, accuracy, time and per-question breakdown, exportable to PDF.
- **AI "similar question" generator** (optional) — sends the source question to Groq and returns a fresh question with matching diagram, hint, options and explanation.

### Notes
- Multiple notebooks, each with multiple pages.
- Type text *and* draw on the same page with pen, highlighter, line, rectangle, circle, triangle, text, stickers and eraser.
- Blank, lined and grid page backgrounds.
- Math stickers: ruler, protractor, number line and clock.
- Autosave, plus **PDF export** of a whole notebook.

### Rough Work
- Unlimited scratch canvases with the same drawing toolbar, ideal for splitting the screen with a question while solving.
- Autosave and **PDF export** of a single rough-work page.

### App-level
- **Offline-first PWA** — installable, precached app shell, and a banner when you go offline.
- **Local-only data** in IndexedDB: no server, no account, no tracking.
- **Backup & restore** — export all data as JSON, import it back, or delete everything.
- **Parent gate** with a hashed PIN for settings and destructive actions.
- **Recent work / continue where you left off** on the home screen.
- Light/dark theme, reduced-motion support and sound toggle.
- Subject registry for Inquiry, English, Hindi and Telugu, ready for future modules.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19 (function components + hooks) |
| Language | TypeScript 7 (strict project references) |
| Build tool | Vite 8 with `@vitejs/plugin-react` |
| Routing | React Router 7 (`BrowserRouter`) |
| Styling | Hand-written CSS with design tokens and per-subject accent variables (no CSS framework) |
| Icons | `lucide-react` |
| Local persistence | IndexedDB via `idb` (typed schema, migrations by DB version) |
| Offline / install | `vite-plugin-pwa` + Workbox (`workbox-window`), auto-updating service worker |
| Drawing | HTML canvas with pointer events, serialized as stroke objects in IndexedDB |
| PDF export | Strokes serialized to SVG, rendered in an off-screen iframe, then printed via the browser's Save as PDF |
| Optional AI | Groq Chat Completions API, called through Vite middleware in dev and a Vercel function in production; both share one validating handler |
| Linting | Oxlint |

---

## Getting started

**Requirements:** Node.js 20+ and npm.

```bash
npm install
npm run dev
```

The app runs at the URL Vite prints (usually `http://localhost:5173`).

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server (includes the AI middleware) |
| `npm run build` | Type-check with `tsc -b`, then build for production |
| `npm run preview` | Serve the production build locally (AI middleware included) |
| `npm run lint` | Run Oxlint |

### Optional: AI similar questions

The "generate a similar question" feature needs a Groq API key. Create a `.env` file in the project root:

```bash
GROQ_API_KEY=your_key_here
# optional, defaults to a fallback model chain
GROQ_MODEL=openai/gpt-oss-120b
```

Copy `.env.example` to get started. Without a key the rest of the app works normally and the endpoint returns a clear `503`.

> **Deployment note:** `/api/ai/similar-question` exists in both places. Locally it is served by Vite middleware in `vite.config.ts`; on Vercel the serverless function in `api/ai/similar-question.ts` serves the same route. Both call one shared handler in `src/server/similarQuestion.ts`, so behaviour is identical. Set `GROQ_API_KEY` (and optionally `GROQ_MODEL`) in the **Vercel project environment variables** and redeploy — `.env` is only read locally. Without the key the endpoint returns `503` with a clear message; on any other host you must provide your own function at that path.

### Deploying

A live build is deployed at **[little-learner-web.vercel.app](https://little-learner-web.vercel.app/)**.

`npm run build` outputs a static site to `dist/`. Because routing uses `BrowserRouter`, the host needs an **SPA fallback to `/index.html`** (the service worker already excludes `/api/*` from that fallback). Any static host works — Netlify, Vercel, Cloudflare Pages, GitHub Pages (with a base path), or your own nginx.

---

## Project structure

```
src/
  App.tsx              Router and route table
  pages/               App-level pages: Home, Subjects hub, Notes + editor,
                       Rough work + editor, My Work, Parent
  components/          Shared UI: Layout, drawing canvas + toolbar, parent gate,
                       offline banner, dialogs
  subjects/            Self-contained subject modules + registry
    registry.ts        Subject metadata and catalog
    maths/             IMO paper bank (data/), QuestionVisual (components/),
                       and Maths/exam pages (pages/)
    inquiry/           Science topics & geo maps (data/), diagrams & interactive
                       map (components/), and Inquiry pages (pages/)
    english/           Spell Bee paper bank (data/) and English/Spell Bee pages (pages/)
  server/              Shared Groq handler used by Vite middleware and the
                       Vercel function
  db/                  IndexedDB schema, typed store helpers, defaults
  hooks/               Autosave, online status, theme
  lib/                 AI client, cloud sync, PDF export, PIN hashing, IDs,
                       math stickers, speech
  types.ts             Shared domain types (questions, strokes, sessions, …)
api/
  sync.ts                 Vercel Blob cloud backup endpoint
  ai/similar-question.ts  Vercel serverless function (production AI route)
```

---

## Data & privacy

- All learner data — profile, notebooks, rough work, exam sessions, settings — lives in the browser's IndexedDB under the `little-learner` database.
- Nothing is uploaded anywhere except the optional AI request, which sends a single question (prompt, section, marks, visual) to Groq and nothing about the learner.
- The parent PIN is stored as a SHA-256 hash, never in plain text. It gates local UI only — it is not account security.
- Export a JSON backup before clearing browser storage; import restores it.

---

## Roadmap

- [ ] IMO paper banks for the remaining year groups (section metadata is already in place)
- [ ] Inquiry, English, Hindi and Telugu subject modules
- [x] Serverless deployment path for AI question generation (`api/ai/similar-question.ts`)
- [ ] Cloud sync / multi-device backup (currently local-only by design)

---

## Author

**Hari Krishna Anem** — [harikrishna.is-a-good.dev](https://harikrishna.is-a-good.dev)
