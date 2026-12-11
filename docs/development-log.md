# Development Log — The Devil's Advocate

Chronological record of phases, changes, decisions, bugs, and tests.

---

## 2026-12-12 — Phase 0: Project Initialization

**Status:** Complete (documentation + scaffolding only; no application code).

### What was inspected

- Project directory `D:\college\ju_hackathon\project_mvp` was **empty**.
- Not a git repository (`git status` returned "not a git repository").
- No `package.json`, no source files, no `.env`.

### Files added

- `AGENTS.md` — permanent rules for coding agents.
- `context.md` — living project-state / continuity document.
- `README.md` — project intro, problem, solution, features, setup, status.
- `docs/architecture.md` — planned frontend/backend/AI/session architecture.
- `docs/development-log.md` — this log.
- `.gitignore` — ignores `node_modules/`, `.env`, logs, OS/editor files.
- `.env.example` — placeholder environment variables (PORT, AI_PROVIDER,
  GEMINI_API_KEY).
- Folder skeleton with `.gitkeep` placeholders:
  - `public/`, `public/css/`, `public/js/`
  - `server/`, `server/routes/`, `server/services/`, `server/ai/`, `server/sessions/`
  - `docs/`

### Technical decisions

- Kept initialization strictly to documentation and folder structure. No Express
  server, routes, AI code, or MVP features were created.
- Adopted the agreed stack: Vanilla HTML/CSS/JS + Node.js/Express + Gemini behind a
  modular adapter + in-memory per-session store.
- Added `.gitignore` and `.env.example` now as security scaffolding so secrets are
  protected from the very first commit.

### Tests performed

- None (no runtime code exists). Verification was limited to confirming the
  directories and files were created on disk.

### Known gaps / follow-ups

- Git repository not initialized (pending team approval).
- `package.json` not created; backend has not been installed or started.
- No `.env` file; no real Gemini key configured.
- See `context.md` section 17 for the exact next steps.
