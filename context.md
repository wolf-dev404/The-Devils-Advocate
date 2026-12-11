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

The project has only completed **initialization** (documentation + folder
skeleton). No application code exists yet. Phase 1 has just started.

---

## 3. Current Task

**Set up the Node.js + Express backend foundation.**

Concretely, the next task is to initialize npm and create a minimal Express
server that starts and serves a placeholder response. See section 17 for the
step-by-step checklist.

---

## 4. Overall Project Progress

- **Initialization (docs + structure):** 100% complete.
- **Application features (backend, frontend, AI):** 0% — not started.
- **Overall MVP:** 0% of runtime features, scaffolding only.

---

## 5. Completed Features

Nothing user-facing is complete yet.

Completed **project infrastructure**:

- `AGENTS.md`, `context.md`, `README.md`
- `docs/architecture.md`, `docs/development-log.md`
- Initial folder skeleton under `public/` and `server/`
- `.gitignore` (protects `.env` and `node_modules/`)
- `.env.example` (placeholder config)

---

## 6. Features Currently Being Implemented

None. Between tasks / awaiting approval to start Phase 1 coding.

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

Current (placeholders contain `.gitkeep` so empty folders can be tracked):

```
project_mvp/
├── AGENTS.md
├── context.md
├── README.md
├── .gitignore
├── .env.example
├── docs/
│   ├── architecture.md
│   └── development-log.md
├── public/                # Frontend static assets (served by Express)
│   ├── css/               # placeholder
│   └── js/                # placeholder
└── server/                # Backend
    ├── routes/            # HTTP endpoints (placeholder)
    ├── services/          # Business logic (placeholder)
    ├── ai/                # AI provider adapters (placeholder)
    └── sessions/          # In-memory session store (placeholder)
```

Planned files (once Phase 1 coding begins):

- `package.json` — npm project config, `"type": "module"`, scripts.
- `server/index.js` — Express app entry point (start server here).
- `public/index.html` — debate UI (later phase).
- `server/ai/gemini.js` — Gemini adapter behind a common interface.

---

## 9. Important Files and Responsibilities

| File | Responsibility |
| --- | --- |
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
| `public/` | Static HTML/CSS/JS; no secrets, no direct AI calls. |

---

## 10. Technology Decisions and Reasons

- **Vanilla HTML/CSS/JS:** matches team skill level; no build step; simple to run.
- **Node.js + Express:** beginner-friendly, huge community, minimal setup for a
  small HTTP API that also serves static files.
- **Gemini API behind an adapter:** AI must be swappable. All provider code in
  `server/ai/`; routes/services never import a provider SDK directly.
- **In-memory session store:** MVP needs no database. Each session is isolated in
  a `Map` keyed by session id. Data is lost on restart — acceptable for MVP.
- **ES modules:** consistent modern syntax on backend.
- **`.env` for secrets:** the browser must never see the API key.
- **No extra npm packages yet:** only `express` and `dotenv` are anticipated for
  Phase 1; the Gemini SDK (or `fetch`) will be decided when AI integration starts.

---

## 11. API Integration Status

- Gemini: **not integrated.** No API key configured.
- No AI adapter code written yet.
- `AI_PROVIDER=gemini` and `GEMINI_API_KEY` placeholders exist in `.env.example`.

---

## 12. Environment and Configuration Status (no secrets shown)

- `.env.example` committed with placeholder values (PORT, AI_PROVIDER, GEMINI_API_KEY).
- `.env` **does not exist yet** and is git-ignored. A real Gemini key must be added
  by the team before AI work begins.
- No `package.json` yet; `npm install` has not been run.
- No Node version pinned yet. Recommended: Node.js 18+ (needed for global `fetch`).

---

## 13. Commands Required to Run the Project

Nothing is runnable yet. Once Phase 1 setup is done, expected commands will be:

```bash
npm install      # install dependencies (after package.json exists)
npm start        # start the Express server (script to be defined)
```

No commands have been executed successfully for running the app because the app
does not exist yet.

---

## 14. Tests Executed and Results

- No automated test framework chosen.
- No tests run yet. Initialization was documentation-only and produced no runtime
  code to test.
- Verification for this phase was limited to confirming folders/files were created
  on disk.

---

## 15. Known Errors and Unresolved Issues

- Project is **not a git repository yet**. `git init` plus an initial commit is
  recommended but was intentionally **not done** automatically (needs team approval).
- `package.json` not created; backend cannot start until it exists.
- No `.env` file; AI features blocked until a real key is provided.

---

## 16. Important Implementation Decisions

- Folder skeleton is created now, with `.gitkeep` files, so the agreed architecture
  is visible without implementing features prematurely.
- Initialization deliberately stopped at documentation + scaffolding. No Express
  server, no routes, no AI code — per the task instructions.
- `.gitignore` and `.env.example` were added during initialization as security
  scaffolding (they contain no application logic).

---

## 17. Exact Next Steps (Phase 1 — Backend Fundamentals)

Do these in order, one small verified step at a time. Get team approval before
starting implementation.

1. **Approve starting Phase 1 coding** (team decision).
2. **Initialize git** (recommended): `git init`, verify with `git status`. Do not
   push. `.gitignore` is already in place.
3. **Create `package.json`** with `npm init -y`, then edit it:
   - set `"type": "module"`
   - add scripts: `"start": "node server/index.js"` and `"dev": "node --watch server/index.js"`
4. **Install dependencies:** `npm install express dotenv` (explain each package first).
5. **Create `.env`** by copying `.env.example` (add a real key only when AI work starts).
6. **Create `server/index.js`:**
   - load `dotenv`
   - create an Express app
   - serve `public/` as static files
   - add a simple health route, e.g. `GET /api/health` returning `{ status: "ok" }`
   - listen on `process.env.PORT || 3000`
7. **Add `public/index.html`** as a minimal placeholder page (no AI, no secrets).
8. **Verify manually:** run `npm start`, open `http://localhost:3000` and
   `http://localhost:3000/api/health`, record exact results here and in the
   development log.
9. **Update `context.md` and `docs/development-log.md`**, then stop for review.

Do **not** start AI integration, prompting, or debate features until Phase 1 is
verified and approved.
