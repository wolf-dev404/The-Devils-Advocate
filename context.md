# context.md - Project Continuity Document

> Source of truth for current project state.
> Read this first, verify real code, then continue from "Exact Next Steps".
> If this file and code disagree, trust the code and fix this file.

## 1. Project Overview

- **Name:** The Devil's Advocate
- **Tagline:** An AI assistant for clearer thinking.
- **Goal:** A web-based AI assistant that helps users explore ideas, examine assumptions, consider perspectives, and strengthen reasoning through a polished chat experience.
- **What it is NOT:** Not an LLM training project. Future AI responses will use an existing provider (Gemini first) via a server-side adapter.
- **Team:** Swastik Bhattacharya, Ujjayati Sikder.

## 2. Current Development Phase

**Phase 5A - Same-Chat Memory Recovery: IMPLEMENTED (backend restore endpoint + frontend recovery flow, API-tested).**

Phase 4 (Conversation Evaluation & Final Assessment) remains implemented (backend + frontend integrated, real Gemini smoke-tested).

Phase 3 code was missing from the working tree at inspection time (only mock chat UI + health endpoint existed). As a prerequisite for Phase 4, a minimal Phase 3 foundation was restored/implemented: Gemini adapter, in-memory session store, chat service/routes, and frontend chat wiring to the backend.

## 3. Current Task

**Phase 5A implementation complete pending review.** Cross-chat memory (Phase 5B+) not started.

## 4. Overall Progress

- **Initialization/docs/scaffold:** 100%.
- **Backend foundation (Express + health):** 100%.
- **Phase 2 UI redesign (landing + chat workspace):** 100% complete.
- **Phase 3 minimal chat foundation (Gemini + sessions + chat API + frontend wiring):** 100% implemented, smoke-tested with real Gemini.
- **Phase 4 conversation evaluation (service + endpoint + chat UI report):** 100% implemented, smoke-tested with real Gemini.
- **Phase 5A same-chat memory recovery (restore endpoint + frontend retry restore):** 100% implemented, API-tested with real Gemini.
- **Overall MVP:** real chat + on-demand conversation insights + same-chat recovery working locally; needs broader QA/manual browser QA.

## 5. Completed Features

Backend/runtime:
- Express server (`server/index.js`) loads `.env`, serves `public/`, parses JSON (`32kb` limit), mounts routes, returns JSON API 404/errors.
- Health endpoint: `GET /api/health` returns `{"status":"ok","message":"The Devil's Advocate server is running."}`.

Phase 3 backend (minimal foundation):
- `server/ai/gemini.js`: Gemini adapter using `@google/genai` (`generateContent`); reads `GEMINI_API_KEY` and `GEMINI_MODEL` from env (default fallback `gemini-3.5-flash-lite` in code); chat reply generation + structured JSON evaluation generation; timeout/safe error normalization; no key/raw provider error logging.
- `server/sessions/sessionManager.js`: in-memory `Map` session store (isolated by session ID), capped message history, TTL cleanup.
- `server/services/promptService.js`: separate chat and evaluation instructions.
- `server/services/chatService.js`: validates input, creates/reuses sessions, stores user/assistant messages, calls Gemini, returns safe errors.
- `server/routes/chat.js`: `POST /api/chat/session`, `POST /api/chat`, `POST /api/chat/session/restore`.

Phase 4 evaluation:
- `server/services/evaluationService.js`: loads full session history by session ID; validates session/sufficient history; builds transcript; requests structured JSON evaluation from Gemini; validates/normalizes response before returning; rejects missing/insufficient sessions; no fabricated concessions (empty array when none evidenced).
- `server/routes/evaluation.js`: `POST /api/evaluate`.
- Evaluation JSON fields: `strongest_argument`, `weakest_argument`, `unsupported_assumptions`, `ai_concessions`, `improvement_suggestions`, `final_assessment` (each with evidence/reason fields; insufficient evidence represented explicitly).

Frontend:
- Landing page preserved (`public/index.html`).
- Chat UI preserved (`public/chat.html`, `public/css/*`, shared JS) with real backend wiring in `public/js/chat.js`.
- Chat now uses `fetch` to `/api/chat` (and creates/reuses server session IDs per conversation). Mock response generator removed from active flow.
- Explicit "Conversation insights" action added to chat top bar; calls `/api/evaluate` only when requested; shows loading/error/report panel; renders structured report sections safely.
- Conversation history still stored in browser localStorage; server session IDs/evaluation payload cached per local conversation.

## 6. Features Currently Being Implemented

None (stop after Phase 5A implementation/testing/docs update).

### Phase 5A (same-chat memory recovery) added
- `POST /api/chat/session/restore` rebuilds an in-memory session from validated prior messages when a session is missing.
- Restore validation: requires sessionId + non-empty message list; allows only `user`/`assistant` roles; trims/validates content; enforces max message length and max 20 restored messages (keeps most recent 20).
- Frontend `requestAssistantReply()` now handles `SESSION_NOT_FOUND` by restoring prior history (excluding pending latest user message) then retrying chat once; shows clear error if restore fails (no silent context drop).
- Backend `handleChatMessage()` skips appending a duplicate user message when the last stored message is the same retry.

## 7. Pending Features

1. Broader manual browser QA (desktop/mobile, light/dark, keyboard flow, long conversations), including real browser restart/recovery flow.
2. Phase 5B cross-chat memory (scoped, persistent, privacy-safe) - not implemented.
3. Improve evaluation prompt/schema calibration from real usage feedback.
4. Decide whether to persist sessions/evaluations server-side (DB/file store) in a future phase.
5. Add automated tests/framework when approved.
6. Optional: export/share evaluation report.
2. Improve evaluation prompt/schema calibration from real usage feedback.
3. Decide whether to persist sessions/evaluations server-side (DB) in a future phase (not MVP).
4. Add automated tests/framework when approved.
5. Optional: export/share evaluation report.

## 8. Project Structure (current)

```text
project_mvp/
  AGENTS.md
  context.md
  README.md
  .env.example
  package.json
  server/
    index.js
    ai/
      gemini.js
    routes/
      health.js
      chat.js
      evaluation.js
    services/
      chatService.js
      evaluationService.js
      promptService.js
    sessions/
      sessionManager.js
  public/
    index.html
    chat.html
    arena.html
    favicon.svg
    css/style.css
    css/chat.css
    js/main.js
    js/chat.js
  docs/
    architecture.md
    development-log.md
```

## 9. Important Files

| File | Responsibility |
|---|---|
| `server/index.js` | Express startup/config/static/routes/errors |
| `server/ai/gemini.js` | Gemini adapter (chat + structured evaluation) |
| `server/sessions/sessionManager.js` | In-memory isolated session/message store |
| `server/services/chatService.js` | Chat validation/orchestration |
| `server/services/evaluationService.js` | Conversation evaluation orchestration + schema validation |
| `server/routes/chat.js` | Chat API endpoints |
| `server/routes/evaluation.js` | Evaluation API endpoint |
| `public/js/chat.js` | Chat UI, backend calls, evaluation UI rendering |
| `public/chat.html` | Chat UI including insights panel/action |

## 10. Tech Decisions / Constraints

- Kept Vanilla HTML/CSS/JS + Node/Express; no new npm deps.
- Gemini used server-side only via `@google/genai`; model from `GEMINI_MODEL`.
- No DB/auth/payment gateway.
- Session storage is in-memory (`Map`), isolated by session ID; lost on server restart.
- Evaluation is explicit user action (no auto-run per message).
- No arbitrary numeric scoring.

## 11. API Integration Status

- Gemini: **integrated** server-side (`server/ai/gemini.js`).
- Configured model env var: `GEMINI_MODEL` (local `.env` currently set to `gemini-3.5-flash-lite`; key present, not documented here).
- Chat endpoints: implemented.
- Evaluation endpoint: implemented.
- Frontend calls backend only (no direct provider calls from browser).

## 12. Environment / Config

- `.env.example` includes `PORT`, `AI_PROVIDER`, `GEMINI_API_KEY` placeholder, `GEMINI_MODEL`.
- `.env` exists locally (not committed). Key is set locally; do not expose.
- Default port 3000.

## 13. Installed Dependencies

- `express` (^5.3.0)
- `dotenv` (^18.0.10)
- `@google/genai` (^3.9.0)

## 14. Build / Run / Test Results (latest)

Syntax checks (pass):
- `node --check server/ai/gemini.js server/sessions/sessionManager.js server/services/promptService.js server/services/chatService.js server/services/evaluationService.js server/routes/chat.js server/routes/evaluation.js server/index.js public/js/chat.js public/js/main.js`

Real API smoke tests (pass, via local running server + real Gemini model `gemini-3.5-flash-lite`):
- `GET /api/health` -> 200 OK.
- `POST /api/chat/session` -> 201 with `sessionId`.
- `POST /api/chat` empty message -> 400 `EMPTY_MESSAGE`.
- `POST /api/chat` valid message (2 turns) -> 200 with replies + same session.
- `POST /api/evaluate` valid session -> 200 with structured evaluation JSON (all required top-level keys).
- `POST /api/evaluate` unknown session -> 404 `SESSION_NOT_FOUND`.
- `POST /api/evaluate` insufficient history -> 400 `INSUFFICIENT_CONVERSATION`.
- Session isolation: two sessions evaluated separately; evaluation for session A did not contain session B topic.

Scenario evaluations (real Gemini, pass/fail as noted):
- Strong user reasoning: 200 with structured evaluation.
- Weak user reasoning: 200 with structured evaluation.
- AI concession scenario: 200; evaluation returned `ai_concessions` count 1 (model-judged) and included evidence fields.
- User concedes scenario: 200; evaluation returned `ai_concessions` count 0.
- Neither side convincing / low-evidence chat: 200 with structured evaluation (after fresh server restart test); includes insufficient-evidence style fields where applicable.

Failure handling checks:
- Gemini API failure category observed (real request): wrong model -> 404 / model-not-found category during earlier connectivity diagnosis.
- Malformed Gemini JSON handling: code path implemented (parse/validation + safe error) but not forced end-to-end with a real malformed provider response.

Not fully verified:
- Manual browser QA for evaluation panel visuals/interactions in light+dark and mobile.
- Cross-browser QA.
- Automated tests (none).

## 15. Known Issues / Limitations

- In-memory sessions/evaluations are lost on server restart.
- No automated test suite.
- Evaluation quality depends on model output; server validates shape but cannot guarantee semantic perfection.
- `ai_concessions` depends on explicit evidence in transcript/model judgment; may miss subtle concessions.
- Browser local conversation history is local-only (not cross-device).
- Some pre-existing docs may contain historical Phase 2 wording; this file reflects current verified code state.

## 16. Important Decisions

- Implemented Phase 4 on top of a minimal Phase 3 foundation because Phase 3 code was absent in the working tree.
- Kept evaluation as explicit user action and separate backend route/service.
- Used `GEMINI_MODEL` env var; switched local config to `gemini-3.5-flash-lite` after real 404 diagnosis for old model.
- Did not expose API key or raw provider errors.

## 17. Exact Next Steps (Phase 3 - after approval)

1. Design and document chat API contract (`POST /api/chat` or equivalent) before coding.
2. Add `.env` locally with Gemini key (never commit).
3. Implement `server/ai/` Gemini adapter behind a small interface.
4. Implement `server/sessions/` in-memory isolated session store.
5. Implement `server/services/` chat orchestration/prompt shaping.
6. Add route handler in `server/routes/` and mount in `server/index.js`.
7. Replace mock response logic in `public/js/chat.js` with backend fetch + loading/error handling.
8. Verify end-to-end with real commands and document results.
9. Only after approval: commit/push.
