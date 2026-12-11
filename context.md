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

**Phase 1 — Backend Fundamentals**

Implementation is **complete and manually verified**. Awaiting team review and
approval before starting Phase 2 (see section 17).

A git repository now exists (initialized by the team) and is synced with
`origin/main`. The working tree contains the new Phase 1 files as **untracked**
changes — they have **not** been committed or pushed yet.

---

## 3. Current Task

**None in progress — stop point.** Phase 1 is finished and tested. The next task
(Phase 2) must not begin until the team approves it.

---

## 4. Overall Project Progress

- **Initialization (docs + structure):** 100% complete.
- **Phase 1 (backend fundamentals):** 100% complete and verified.
- **MVP debate/AI features:** 0% — not started.
- **Overall MVP:** scaffolding + a working server/landing page only.

---

## 5. Completed Features

Phase 1 (working runtime code):

- npm project with ES modules (`"type": "module"`) and `start` / `dev` scripts.
- Express server (`server/index.js`) that:
  - loads `.env` via `dotenv`,
  - parses JSON request bodies,
  - serves static files from `public/`,
  - listens on `PORT` or `3000`.
- Health-check endpoint `GET /api/health` returning
  `{ "status": "ok", "message": "The Devil's Advocate server is running." }`.
- Landing page `public/index.html` with project name, tagline, and welcome text,
  plus minimal styling in `public/css/styles.css`.

Project infrastructure from Phase 0:

- `AGENTS.md`, `context.md`, `README.md`
- `docs/architecture.md`, `docs/development-log.md`
- `.gitignore`, `.env.example`

---

## 6. Features Currently Being Implemented

None. At the Phase 1 stop point.

---

## 7. Pending Features (MVP backlog — none implemented)

1. Argument Arena — debate interface.
2. Assumption Detector — identify hidden assumptions.
3. Socratic Questioning — ask focused questions.
4. Logical Weakness Detection — unsupported claims, contradictions, weak reasoning.
5. Adaptive Disagreement — challenge weak arguments, concede when appropriate.
6. Context Awareness — maintain debate history, avoid repetition.
7. Final Debate Report — summary of strengths, weaknesses, assumptions,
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
│   ├── index.html
│   └── css/
│       └── styles.css
└── server/
    ├── index.js              # Express entry point
    ├── routes/
    │   └── health.js         # GET /api/health
    ├── services/             # empty placeholder (Phase 2+)
    ├── ai/                   # empty placeholder (Phase 2+)
    └── sessions/             # empty placeholder (Phase 2+)
```

Note: some empty folders still contain `.gitkeep` placeholder files.

---

## 9. Important Files and Responsibilities

| File | Responsibility |
| --- | --- |
| `package.json` | Project metadata, ES modules, `start`/`dev` scripts, deps. |
| `server/index.js` | Creates Express app, loads env, serves `public/`, mounts routes, listens. |
| `server/routes/health.js` | Health-check router mounted at `/api/health`. |
| `public/index.html` | Static landing page (name, tagline, welcome). |
| `public/css/styles.css` | Minimal styling for the landing page. |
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
- **Node.js + Express:** beginner-friendly, minimal setup for a small HTTP API that
  also serves static files. Installed **Express 5.3.0**.
- **dotenv 18:** loads `.env` into `process.env` so secrets stay out of code and git.
- **`node --watch`** for `npm run dev`: built into Node, gives auto-restart without
  adding nodemon. No extra dev dependency needed.
- **ES modules:** `"type": "module"`; consistent `import`/`export` on the backend.
  Because ESM has no `__dirname`, `server/index.js` derives the current directory
  with `fileURLToPath(import.meta.url)` (works on older Node versions too).
- **Static serving:** `express.static(publicDir)` serves `index.html` at `/`.
- **Health route in its own file** (`server/routes/health.js`) to keep route code
  out of the entry file and match the planned architecture.
- **Gemini behind an adapter (planned):** all provider code will live in
  `server/ai/`; routes/services will never import a provider SDK directly.
- **In-memory session store (planned):** MVP needs no database.

---

## 11. API Integration Status

- Gemini: **not integrated.** No AI adapter code, no real API key.
- `AI_PROVIDER` and `GEMINI_API_KEY` placeholders remain in `.env.example`.
- Only the non-AI health endpoint exists so far.

---

## 12. Environment and Configuration Status (no secrets shown)

- `.env.example` exists with `PORT`, `AI_PROVIDER`, `GEMINI_API_KEY` placeholders.
- `.env` **does not exist**; it is confirmed git-ignored (`.gitignore` line `.env`).
- `node_modules/` is git-ignored (confirmed via `git check-ignore`).
- Port defaults to `3000` when `PORT` is unset; an env var can override it.
- Node.js used for testing: **v24.19.0**; npm **11.17.0**. Node 18+ is sufficient.

---

## 13. Commands Required to Run the Project

```bash
npm install          # install dependencies (already done locally)
npm start            # start server with node server/index.js
npm run dev          # start with node --watch (auto-restart on file changes)
```

No test script is defined yet (`npm test` is not configured).

---

## 14. Tests Executed and Results

Manual verification on 2026-12-12 (Windows, Node v24.19.0):

- `npm run dev` started successfully; stdout showed:
  `The Devil's Advocate server is running at http://localhost:3000`.
- `GET http://localhost:3000/` → HTTP **200**; response contained the page title
  "The Devil's Advocate".
- `GET http://localhost:3000/api/health` → HTTP **200** with body:
  `{"status":"ok","message":"The Devil's Advocate server is running."}`
- Server stderr was empty. Server was stopped afterward; port 3000 confirmed free.
- No automated test framework yet.

---

## 15. Known Errors and Unresolved Issues

- No automated tests; verification is manual only.
- No `.env` file and no real Gemini key — AI work is blocked until added.
- `npm test` is not defined (no test framework chosen yet).
- Empty `server/services/`, `server/ai/`, `server/sessions/` still contain
  `.gitkeep` placeholders; will be replaced when Phase 2 code is added.
- Phase 1 files are untracked and uncommitted (awaiting review/approval).

---

## 16. Important Implementation Decisions

- Health check lives in `server/routes/health.js` and is mounted with
  `app.use("/api/health", healthRouter)`; the router defines `GET /`.
- `server/index.js` serves static files directly (no separate frontend server).
- Landing page is intentionally minimal; no debate logic or AI calls.
- Documentation was corrected to reflect that a git repo now exists (it was
  created by the team after the Phase 0 notes were written).

---

## 17. Exact Next Steps (Phase 2 — do NOT start until approved)

Phase 1 is complete. Wait for team approval before beginning Phase 2. When
approved, a sensible order is:

1. **Plan the API contract** for starting a debate, sending a user argument, and
   requesting the final report. Document endpoints in `docs/architecture.md` first.
2. **Create the AI adapter** `server/ai/gemini.js` behind a small stable interface
   (e.g. `generateReply(messages, options)`), reading `GEMINI_API_KEY` from env only.
   Decide between the official SDK and global `fetch` (Node 18+ supports `fetch`).
3. **Add `.env`** locally (copy `.env.example`) with a real Gemini key. Never commit.
4. **Create the session store** in `server/sessions/` (in-memory `Map`, isolated per
   session, with a way to create/read/update sessions).
5. **Create debate services** in `server/services/` for prompt building and response
   assembly (persona, Socratic questions, weakness detection, concessions).
6. **Add debate routes** in `server/routes/` (thin handlers calling services).
7. **Build the frontend** in `public/` (`js/main.js`, styles) to call those routes.
8. **Verify manually** each step and record exact commands/results here and in
   `docs/development-log.md`. Only then request commit approval.

Do **not** add a database, authentication, or a frontend framework without team
approval and a documented reason.
