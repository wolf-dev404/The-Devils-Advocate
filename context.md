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

**Kernel 1.0 MVP notice popup: IMPLEMENTED (shared frontend module + styles, headless-browser tested).**

**Vercel deployment fix: DEPLOYED (commit `10d06db`); live `GET /api/health` returns 200. Production `GEMINI_API_KEY` is not set yet, so live chat returns `503 MISSING_API_KEY`.**

**Chat error rendering fix: DEPLOYED (object error payloads no longer render as `[object Object]`).**

Phase 4 (Conversation Evaluation & Final Assessment) remains implemented (backend + frontend integrated, real Gemini smoke-tested).

Phase 3 code was missing from the working tree at inspection time (only mock chat UI + health endpoint existed). As a prerequisite for Phase 4, a minimal Phase 3 foundation was restored/implemented: Gemini adapter, in-memory session store, chat service/routes, and frontend chat wiring to the backend.

## 3. Current Task

**Vercel API fix and chat error rendering fix deployed. Waiting for `GEMINI_API_KEY` (and other env NAMEs) in the Vercel project's Production environment, then redeploy and live chat test.** Cross-chat memory (Phase 5B+) not started.

## 4. Overall Progress

- **Initialization/docs/scaffold:** 100%.
- **Backend foundation (Express + health):** 100%.
- **Phase 2 UI redesign (landing + chat workspace):** 100% complete.
- **Phase 3 minimal chat foundation (Gemini + sessions + chat API + frontend wiring):** 100% implemented, smoke-tested with real Gemini.
- **Phase 4 conversation evaluation (service + endpoint + chat UI report):** 100% implemented, smoke-tested with real Gemini.
- **Phase 5A same-chat memory recovery (restore endpoint + frontend retry restore):** 100% implemented, API-tested with real Gemini.
- **Kernel 1.0 MVP notice popup (sessionStorage, shared across pages):** 100% implemented, headless-browser tested.
- **Vercel API deployment fix (serverless Express wrapper + rewrites):** deployed (commit `10d06db`); live health endpoint works. Production env vars still missing.
- **Chat error rendering fix (readable API error messages):** deployed and verified in live `js/chat.js`; local real-Gemini + mocked object-error tests passed.
- **Live AI chat:** blocked only by missing `GEMINI_API_KEY` in Vercel Production.
- **Overall MVP:** real chat + on-demand conversation insights + same-chat recovery working locally; needs broader QA/manual browser QA.

## 5. Completed Features

Backend/runtime:
- Express server (`server/index.js`) loads `.env`, serves `public/`, parses JSON (`32kb` limit), mounts routes, returns JSON API 404/errors.
- Vercel deployment: `server/app.js` exports a `createApp()` factory; `server/index.js` starts it locally; `api/index.js` exports it as a Vercel serverless function without static middleware; `vercel.json` rewrites `/api/*` to `/api/index` and sets `maxDuration: 60`.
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
- Frontend API errors are normalized in `public/js/chat.js`: `readableError()` extracts a string from `{ error: "..." }`, `{ error: { message } }`, or `data.message`; `safeErrorMessage()` replaces missing/`[object Object]` errors with a safe fallback. Used by chat, session restore, and evaluation error paths.
- Explicit "Conversation insights" action added to chat top bar; calls `/api/evaluate` only when requested; shows loading/error/report panel; renders structured report sections safely.
- Conversation history still stored in browser localStorage; server session IDs/evaluation payload cached per local conversation.
- MVP notice popup (`public/js/kernel-notice.js` + styles in `public/css/style.css`): explains login/signup are not part of the Kernel 1.0 MVP; shown on first load per tab, dismissed via CTA, close icon, backdrop, or Escape; dismissal stored in `sessionStorage` key `kernelNoticeDismissed`. Included on both `index.html` and `chat.html` so it does not reappear when navigating between pages in the same tab.

## 6. Features Currently Being Implemented

None (Kernel 1.0 MVP notice popup implemented and tested; awaiting review).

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
  vercel.json
  api/
    index.js
  scripts/
    push-env.sh
  server/
    index.js
    app.js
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
    js/kernel-notice.js
  docs/
    architecture.md
    development-log.md
```

## 9. Important Files

| File | Responsibility |
|---|---|
| `server/index.js` | Local Express startup (loads `.env`, listens) |
| `server/app.js` | Express app factory (routes/static/errors) shared by local + Vercel |
| `api/index.js` | Vercel serverless entrypoint exporting the Express app |
| `vercel.json` | Vercel `/api/*` rewrite and function duration |
| `scripts/push-env.sh` | Uploads `.env` NAMEs to Vercel Production without printing values |
| `server/ai/gemini.js` | Gemini adapter (chat + structured evaluation) |
| `server/sessions/sessionManager.js` | In-memory isolated session/message store |
| `server/services/chatService.js` | Chat validation/orchestration |
| `server/services/evaluationService.js` | Conversation evaluation orchestration + schema validation |
| `server/routes/chat.js` | Chat API endpoints |
| `server/routes/evaluation.js` | Evaluation API endpoint |
| `public/js/chat.js` | Chat UI, backend calls, evaluation UI rendering |
| `public/chat.html` | Chat UI including insights panel/action |
| `public/js/kernel-notice.js` | Kernel 1.0 MVP notice popup (sessionStorage, accessibility, focus trap) |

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

Kernel 1.0 MVP notice popup (headless Chrome via CDP, actual results):
- First visit in a new tab shows popup; exact required copy present; dialog semantics present; background scroll locked -> PASS.
- CTA dismisses; sessionStorage `kernelNoticeDismissed=true`; background scrolling restored -> PASS.
- Refresh, landing -> chat, and chat -> landing keep popup dismissed -> PASS.
- Separate new tab shows popup again; Escape dismisses; close icon dismisses; backdrop click dismisses; clicking inside does not dismiss; Tab focus stays trapped -> PASS.
- Light and dark themes both show popup; mobile viewport (375x667) popup fits within viewport -> PASS.
- `node --check public/js/kernel-notice.js` -> PASS.
- Server static serving: `GET /`, `GET /chat.html`, `GET /js/kernel-notice.js`, `GET /api/health` all 200 -> PASS.

Vercel deployment fix (local, actual results):
- `node --check` on `server/app.js`, `server/index.js`, `api/index.js`, `server/ai/gemini.js`, `server/services/chatService.js`, `server/services/evaluationService.js` -> PASS.
- Local normal server (`node server/index.js` on temp port): `/api/health` -> ok, `/` -> 200 -> PASS.
- Simulated Vercel handler (`http.createServer` with `api/index.js` default export): `/api/health` -> ok, `/api/chat/session` -> 201-style session, `/api/chat` -> real Gemini reply `deployment test ok` -> PASS.
- `vercel.json` parses as valid JSON -> PASS.
- `npm run build --if-present` -> exit 0 (project has no build step).
- `bash -n scripts/push-env.sh` -> PASS (via Git Bash at `D:\github\Git\bin\bash.exe`); script line endings forced to LF via `.gitattributes`.
- Live deployed site before fix: `/api/health` and `/api/chat/session` return 404 (Vercel static only) -> confirmed root cause.
- Live `https://the-devils-advocate-2atq.vercel.app/` re-check: `/api`, `/api/index`, `/api/chat`, `/api/evaluate`, `/api/chat/session/restore` all 404; POST `/api/chat` with `Accept: application/json` returns `{"error":{"code":"404","message":"The page could not be found"}}` -> exact source of `[object Object]` after `new Error(data.error)` coercion.
- Old URL `https://the-devils-advocate.vercel.app/` now returns Vercel `DEPLOYMENT_NOT_FOUND`; active static deployment observed at the 2atq URL.

Chat error rendering fix (headless Chrome via CDP, actual results):
- Full local browser flow against normal Express server + real Gemini: user message sent, assistant reply `deployment test ok` rendered -> PASS.
- Mock backend returning `{ error: { message: "Mock backend error message" } }` with status 502: chat rendered `Mock backend error message You can try sending your message again.` -> PASS.
- Confirmed no `[object Object]` rendered -> PASS.
- `node --check public/js/chat.js` -> PASS.

Live deployment after push (actual results, `10d06db`):
- Commit pushed to `main`; Vercel redeployed `https://the-devils-advocate-2atq.vercel.app/`.
- `GET /api/health` -> 200 `{"status":"ok","message":"The Devil's Advocate server is running."}` -> PASS.
- `POST /api/chat/session` -> 201 with `sessionId` -> PASS.
- `POST /api/chat` -> 503 `{"error":"Missing GEMINI_API_KEY on server.","code":"MISSING_API_KEY"}` -> API routing works; Production env missing.
- Live `js/chat.js` contains `readableError` and `safeErrorMessage` -> PASS.
- Live `chat.html` does not include the uncommitted Kernel popup -> PASS (popup remains uncommitted).

Not fully verified:
- Manual browser QA for evaluation panel visuals/interactions in light+dark and mobile.
- Cross-browser QA.
- Automated tests (none committed; popup verified with a temporary headless-browser script).

## 15. Known Issues / Limitations

- In-memory sessions/evaluations are lost on server restart.
- No automated test suite.
- Evaluation quality depends on model output; server validates shape but cannot guarantee semantic perfection.
- `ai_concessions` depends on explicit evidence in transcript/model judgment; may miss subtle concessions.
- Browser local conversation history is local-only (not cross-device).
- Some pre-existing docs may contain historical Phase 2 wording; this file reflects current verified code state.
- Vercel Production environment is missing `GEMINI_API_KEY` (and `GEMINI_MODEL`), so live chat returns `MISSING_API_KEY` until configured.
- The old URL `https://the-devils-advocate.vercel.app/` returns `DEPLOYMENT_NOT_FOUND`; use the 2atq URL.

## 16. Important Decisions

- Implemented Phase 4 on top of a minimal Phase 3 foundation because Phase 3 code was absent in the working tree.
- Kept evaluation as explicit user action and separate backend route/service.
- Used `GEMINI_MODEL` env var; switched local config to `gemini-3.5-flash-lite` after real 404 diagnosis for old model.
- Did not expose API key or raw provider errors.

## 17. Exact Next Steps

1. In the Vercel project for `https://the-devils-advocate-2atq.vercel.app/`, add Production env vars from local `.env` (`GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_PROVIDER`, `PORT`) via Dashboard or `vercel env add`; never paste the key into chat/docs/git.
2. Redeploy the project (Dashboard "Redeploy" or `vercel --prod`) so the new env vars take effect. If using CLI, first run `vercel login` and `vercel link`.
3. Test live `POST /api/chat/session`, then `POST /api/chat` on the 2atq URL and confirm a real assistant reply.
4. Test live `POST /api/evaluate` after a short conversation.
5. Decide separately whether to commit the still-uncommitted Kernel 1.0 popup changes.
6. Run broader manual QA for chat/evaluation flows (desktop/mobile, light/dark, keyboard).
