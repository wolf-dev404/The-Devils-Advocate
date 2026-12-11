# context.md — Project Continuity Document

> This is the **source of truth** for the current state of the project.
> Every session must read this file first, verify the real code, then continue
> from section 17 (Exact Next Steps). If this file and the code disagree, trust
> the code and fix this file.

---

## 1. Project Overview

- **Name:** The Devil's Advocate
- **Tagline:** "An AI That Refuses to Agree."
- **Goal:** An AI-powered debate partner that challenges the user's opinions. It
  finds hidden assumptions, spots weaknesses in reasoning, raises counterarguments,
  asks Socratic questions, and concedes when an argument is genuinely strong.
- **What it is NOT:** We are not training an LLM. We call an existing AI provider
  (Gemini first) and wrap it in a good debate experience.
- **Team:** Swastik Bhattacharya, Ujjayati Sikder.

---

## 2. Current Development Phase

**Phase 2 — Argument Arena UI (frontend prototype with simulated responses)**

Implementation is **complete and verified**. The Arena page looks and behaves like
the real debate workspace, but replies are generated from **local templates** — no
AI model and no backend call. Awaiting team review and approval before Phase 3
(real Gemini integration).

Git state: the Phase 1 backend was committed as `58dd96e`. The Phase 1 UI polish
and all Phase 2 files are **uncommitted** (awaiting review/approval). Do not commit
or push without explicit team approval.

---

## 3. Current Task

**None in progress — stop point.** Phase 2 is finished and tested. Do not begin
Phase 3 (AI integration) until the team approves it.

---

## 4. Overall Project Progress

- **Initialization (docs + structure):** 100% complete.
- **Backend fundamentals (server + health API):** 100% complete and verified.
- **UI foundation (landing/dashboard shell):** 100% complete and verified.
- **Argument Arena UI (simulated prototype):** 100% complete and verified.
- **Real AI/debate engine + session store:** 0% — not started.
- **Overall MVP:** polished two-page prototype; real AI still to be built.

---

## 5. Completed Features

Backend (runtime):

- npm project with ES modules (`"type": "module"`) and `start` / `dev` scripts.
- Express server (`server/index.js`): loads `.env` via `dotenv`, parses JSON,
  serves static files from `public/`, listens on `PORT` or `3000`.
- Health-check endpoint `GET /api/health` returning
  `{ "status": "ok", "message": "The Devil's Advocate server is running." }`.

Frontend — landing page (`public/index.html`):

- sticky header with brand mark, primary nav, engine-status pill, mobile menu.
- hero with tagline, explanation, primary CTA "Enter Argument Arena",
  secondary "Explore Features", and a static "Debate preview" card.
- capabilities strip, three feature cards, a three-step "approach" section, a
  closing CTA panel, and a footer.
- Arena links (nav, hero CTA, CTA panel) now open `/arena.html`.
- hero note and footer label clearly mark the Arena as a simulated prototype.

Frontend — Argument Arena (`public/arena.html`, `public/css/arena.css`,
`public/js/arena.js`):

- full debate workspace layout: session panel + conversation + composer, with a
  right-hand sidebar (prototype notice, session facts, tips, reset controls).
- session header shows title, "Prototype" badge, live status text, round counter,
  and a Reset button.
- conversation log (`role="log"`, `aria-live="polite"`, `aria-busy` toggling)
  with an empty state and scroll-to-latest behaviour.
- composer: 600-char limit, 3-char minimum, live character counter, auto-growing
  textarea, Enter to submit (Shift+Enter for newline), inline validation error.
- simulated Advocate reply rendered as a structured card with four labelled
  sections: **Counterargument**, **Challenged assumptions**, **Potential logical
  weaknesses**, **Socratic question**. Template heuristics react to absolute
  words ("always", "never", "everyone"…), normative words ("should", "must"…),
  and numbers.
- typing indicator ("Drafting a simulated response…"), status changes
  ("Advocate is responding…" → "Awaiting your next argument"), and reset that
  clears the session (including a guard so stale replies cannot reappear).
- clear "Simulated response · Prototype" badges and footer note on every reply.
- shared header/status pill/mobile menu/toast via deferred `js/main.js` loaded
  before `js/arena.js` (classic scripts share a global `showToast`).
- `public/favicon.svg` (crimson triangle mark) linked from both pages.

Supporting UI:

- `public/css/style.css` — design system using the required palette
  (`#090909`, `#151515`, `#B91C2C`, `#2563EB`, `#F4F4F5`, `#A1A1AA`), responsive,
  reduced-motion support, focus-visible styles.
- `public/js/main.js` — progressive enhancement shell: mobile menu, header scroll
  state, shared `showToast`, live `GET /api/health` status pill. **No AI calls.**
- Old minimal `public/css/styles.css` was removed in Phase 1.

Project infrastructure: `AGENTS.md`, `context.md`, `README.md`,
`docs/architecture.md`, `docs/development-log.md`, `.gitignore`, `.env.example`.

---

## 6. Features Currently Being Implemented

None. At the Phase 2 stop point.

---

## 7. Pending Features (MVP backlog)

1. **Real Argument Arena backend** — replace template replies with AI-generated
   ones (UI shell already exists).
2. **Assumption Detector** — genuine hidden-assumption detection via the model.
3. **Socratic Questioning** — model-generated focused questions.
4. **Logical Weakness Detection** — unsupported claims, contradictions, weak
   reasoning (currently heuristic placeholders only).
5. **Adaptive Disagreement** — challenge weak arguments and concede when a point
   is genuinely strong (not implemented at all yet).
6. **Context Awareness** — persistent per-session history so the model avoids
   repetition (planned in `server/sessions/`).
7. **Final Debate Report** — summary of strengths, weaknesses, assumptions,
   concessions, and improvement suggestions.

---

## 8. Project Directory Structure

Current state (`node_modules/` omitted; it is git-ignored):

```
project_mvp/
├── AGENTS.md
├── context.md
├── README.md
├── LICENSE
├── .gitattributes
├── .gitignore
├── .env.example
├── package.json
├── package-lock.json
├── docs/
│   ├── architecture.md
│   └── development-log.md
├── public/
│   ├── index.html            # landing page
│   ├── arena.html            # Argument Arena prototype
│   ├── favicon.svg           # crimson triangle mark
│   ├── css/
│   │   ├── style.css         # design system + landing styles
│   │   └── arena.css         # Arena workspace styles
│   └── js/
│       ├── main.js           # shared shell + health status + showToast
│       └── arena.js          # Arena logic + simulated responses
└── server/
    ├── index.js              # Express entry point
    ├── routes/
    │   └── health.js         # GET /api/health
    ├── services/             # empty placeholder (Phase 3+)
    ├── ai/                   # empty placeholder (Phase 3+)
    └── sessions/             # empty placeholder (Phase 3+)
```

`server/services/`, `server/ai/`, `server/sessions/` still contain `.gitkeep`
placeholders.

---

## 9. Important Files and Responsibilities

| File | Responsibility |
| --- | --- |
| `package.json` | Project metadata, ES modules, `start`/`dev` scripts, deps. |
| `server/index.js` | Creates Express app, loads env, serves `public/`, mounts routes, listens. |
| `server/routes/health.js` | Health-check router mounted at `/api/health`. |
| `public/index.html` | Landing page structure and content; links into the Arena. |
| `public/arena.html` | Argument Arena page structure (session, conversation, composer, sidebar). |
| `public/css/style.css` | Palette, layout, shared components, responsive + accessibility styles. |
| `public/css/arena.css` | Arena-specific workspace, conversation, composer, and sidebar styles. |
| `public/js/main.js` | Shared shell: mobile menu, header scroll, health status, shared `showToast`. |
| `public/js/arena.js` | Arena state, validation, simulated responses, typing indicator, reset. |
| `public/favicon.svg` | Browser tab icon (also prevents a favicon 404). |
| `AGENTS.md` | Permanent rules for all coding sessions. |
| `context.md` | Living state doc; read first, update after milestones. |
| `README.md` | Human-facing intro, setup, and status. |
| `docs/architecture.md` | How frontend, backend, AI, sessions fit together. |
| `docs/development-log.md` | Dated history of changes and decisions. |
| `.gitignore` | Keeps secrets and dependencies out of git. |
| `.env.example` | Documents required env vars without real secrets. |
| `server/routes/` | HTTP layer only (validate input, call services). |
| `server/services/` | Debate/business logic (prompt building, report assembly). |
| `server/ai/` | Only place that talks to Gemini or other providers. |
| `server/sessions/` | Per-session in-memory state (isolated). |

---

## 10. Technology Decisions and Reasons

- **Vanilla HTML/CSS/JS:** matches team skill level; no build step; simple to run.
- **Node.js + Express 5.3.0:** beginner-friendly HTTP API that also serves static
  files.
- **dotenv 18:** loads `.env` into `process.env` so secrets stay out of code/git.
- **`node --watch`** for `npm run dev`: built-in auto-restart, no nodemon needed.
- **ES modules on the backend:** `"type": "module"`; `server/index.js` derives its
  directory with `fileURLToPath(import.meta.url)` because ESM has no `__dirname`.
- **Classic deferred scripts in the browser:** `main.js` loads before `arena.js`
  and shares `showToast` as a global. This avoids ES-module CORS restrictions when
  the HTML is opened directly from disk, while working normally when served.
- **Relative asset paths:** HTML uses `css/...`, `js/...`, and `favicon.svg` so the
  UI renders from any static root (Express root, a subfolder, or `file://`).
- **Two static pages, no router:** `/` (landing) and `/arena.html` (workspace)
  with plain links. Still no framework or client-side router.
- **Simulated responses in `arena.js`:** deliberately frontend-only templates so
  the Arena could be built and demoed before AI integration. Every reply is
  labelled "Simulated"/"Prototype" to avoid implying real AI processing.
- **Design system in `style.css` + `arena.css`:** CSS custom properties encode the
  required palette; crimson/black dominate, blue is reserved for secondary
  sections, status, and focus outlines. No primary gradients.
- **`main.js` is progressive enhancement:** pages work without JS; it adds the
  mobile menu, scroll state, and live health status pill.
- **Health status pill** calls only `GET /api/health` (non-AI) to show
  "Engine online/offline". It does not touch any provider.
- **Gemini behind an adapter (planned):** all provider code will live in
  `server/ai/`; routes/services never import a provider SDK directly.
- **In-memory session store (planned):** MVP needs no database.
- **Verification tooling:** headless Chrome via the DevTools Protocol (Node's
  global `WebSocket`/`fetch`) was used for one-off interaction tests; nothing was
  added to the repo.

---

## 11. API Integration Status

- Gemini: **not integrated.** No AI adapter code, no real API key.
- The Arena does **not** call the backend; it generates replies locally in the
  browser from templates.
- `AI_PROVIDER` and `GEMINI_API_KEY` placeholders remain in `.env.example`.
- Only the non-AI health endpoint exists. The frontend calls it for a status pill.

---

## 12. Environment and Configuration Status (no secrets shown)

- `.env.example` exists with `PORT`, `AI_PROVIDER`, `GEMINI_API_KEY` placeholders.
- `.env` **does not exist**; it is git-ignored.
- `node_modules/` is git-ignored.
- Port defaults to `3000` when `PORT` is unset; an env var can override it.
- Node.js used for testing: **v24.19.0**; npm **11.17.0**. Node 18+ is sufficient.

---

## 13. Commands Required to Run the Project

```bash
npm install          # install dependencies (already done locally)
npm start            # start server with node server/index.js
npm run dev          # start with node --watch (auto-restart on file changes)
```

Pages: `http://localhost:3000/` (landing) and
`http://localhost:3000/arena.html` (Arena). No test script is defined yet
(`npm test` is not configured).

---

## 14. Tests Executed and Results

Manual + headless-browser verification on 2026-12-12 (Windows, Node v24.19.0):

Syntax:

- `node --check public/js/main.js` → OK.
- `node --check public/js/arena.js` → OK.

Server + HTTP (`npm run dev`, then terminated):

- Startup stdout: `The Devil's Advocate server is running at http://localhost:3000`.
- `GET /` → **200** `text/html`; contains `/arena.html` links; old
  `data-arena-cta` placeholder is gone.
- `GET /arena.html` → **200** `text/html`; contains "Argument Arena",
  counterargument/assumptions/Socratic markers, reset control, prototype notice.
- `GET /css/arena.css` → **200** `text/css` (~10.5 KB); contains `tone-blue` and
  `tone-crimson`.
- `GET /js/arena.js` → **200** `text/javascript` (~11.7 KB); uses the shared
  global `showToast` from `main.js`.
- `GET /js/main.js` → **200**; defines `showToast`.
- `GET /api/health` → **200** with the exact expected body.
- Server stderr empty; port 3000 freed after shutdown.

Headless Chrome (temporary DevTools-Protocol scripts in `%TEMP%`, not in repo):

- At 1280×800 and 390×844 on both pages: correct titles, `Engine online`, no
  horizontal overflow at 390px, **no console errors, no exceptions, no failed
  resources** (favicon included).
- Arena interaction: initial empty state → submit 1 argument shows the user turn,
  typing indicator, `aria-busy="true"`, status "Advocate is responding…" →
  after the delay, 1 response card with exactly 4 labelled sections (Counterargument,
  Challenged assumptions, Potential logical weaknesses, Socratic question),
  `aria-busy="false"`, status "Awaiting your next argument", session title and
  round counters updated.
- Second submission → 2 user turns and 2 response cards (8 sections total), round
  counter 3, side "Rounds answered" 2.
- Reset → conversation cleared, empty state visible, title "New Debate Session",
  round 1, side rounds 0, input re-enabled.

Portability fix verification (same day, after assets were made relative and
scripts switched to classic deferred loading):

- Root cause reproduced: opening `public/arena.html` via `file://` made absolute
  `/css` and `/js` URLs resolve to `D:/css` and `D:/js`; CSS/JS 404'd and module
  scripts were blocked, so the page used default browser styling.
- HTTP `/arena.html` after fix: body `rgb(9,9,9)`, panel `rgb(21,21,21)`, primary
  button `rgb(185,28,44)`, `display:grid`; both stylesheets parsed (110 / 84
  rules); status "Engine online"; submit/reset flow works; no console or resource
  errors.
- Direct `file:///.../public/arena.html` after fix: same styling and submit/reset
  flow, status "Local preview"; no exceptions, console errors, or failed resources.
  (Chrome reports stylesheet `cssRules` as "blocked" for local files, but the
  styles are applied — computed values above prove it.)
- Landing page verified over HTTP and via `file://`: styled, 3 feature cards,
  status "Engine online" / "Local preview", no errors.

Not verified programmatically: pixel-level visual polish and true cross-browser
rendering; a quick human look on desktop and phone is still recommended.

---

## 15. Known Errors and Unresolved Issues

- No automated test suite / framework; verification is manual + one-off headless
  scripts that are not committed.
- No `.env` file and no real Gemini key — AI work is blocked until added.
- Arena replies are template-based, so they can feel repetitive; this is expected
  for Phase 2 and will be replaced in Phase 3.
- No session persistence: reset or page reload discards the debate (by design for
  the in-memory MVP).
- Empty `server/services/`, `server/ai/`, `server/sessions/` still hold `.gitkeep`.
- Opening the HTML directly (`file://`) renders and runs the simulated UI but shows
  "Local preview" and has no backend, health check, sessions, or AI. Use the
  Express server for full behavior.
- Phase 1 UI + all Phase 2 changes are uncommitted (awaiting review/approval).

---

## 16. Important Implementation Decisions

- Kept the frontend framework-free and added a second static page instead of a
  router.
- Shared shell logic stays in `main.js`; `arena.js` reuses the global
  `showToast`, so there is no duplicated menu/status code.
- All Arena replies are explicitly labelled simulated/prototype in the intro,
  sidebar, reply badge, reply footer, and composer hint.
- Template heuristics are simple and readable (absolute/normative/numeric word
  checks) so the team can explain them; they are placeholders, not the real
  debate engine.
- Stale-response guard: submitting, then resetting, discards the in-flight reply
  so old content cannot reappear.
- Accessibility: labelled sections, `role="log"` + `aria-live`, `aria-busy`,
  labelled controls, visible focus, reduced-motion support.
- Added `favicon.svg` to complete the UI and avoid a browser 404.

---

## 17. Exact Next Steps (Phase 3 — do NOT start until approved)

Phase 2 is complete. Wait for team review/approval before Phase 3. When approved,
a sensible order is:

1. **Plan the API contract** (start debate, send argument, get report) and update
   `docs/architecture.md` before coding.
2. **Create the AI adapter** `server/ai/gemini.js` behind a small stable interface
   (e.g. `generateReply(messages, options)`), reading `GEMINI_API_KEY` from env.
   Prefer Node's built-in `fetch` unless the SDK is clearly justified.
3. **Add `.env`** locally (copy `.env.example`) with a real Gemini key. Never commit.
4. **Create the session store** in `server/sessions/` (in-memory `Map`, isolated,
   create/read/update).
5. **Create debate services** in `server/services/` (prompt building, Socratic
   questions, weakness detection, concessions, report assembly).
6. **Add debate routes** in `server/routes/` (thin handlers calling services).
7. **Wire `arena.js` to the backend** — replace `buildResponse` templates with a
   `fetch` to the new route, keep the same UI and typing/loading states, and remove
   the "simulated" labelling once real AI is live.
8. **Verify** step by step (including error/rate-limit handling and input limits)
   and record exact commands/results here and in `docs/development-log.md`. Only
   then request commit approval.

Do **not** add a database, authentication, or a frontend framework without team
approval and a documented reason.
