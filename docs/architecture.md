# Architecture — The Devil's Advocate

This document explains how the pieces fit together. It separates what is
**implemented** (Phase 1) from what is still **planned** (debate + AI features).

Implemented so far: an Express server, static frontend serving, a health-check
endpoint, a polished landing/dashboard page, and an Argument Arena **UI prototype**
whose replies are simulated in the browser from local templates. Real AI
integration and the session store are planned (Phase 3).

---

## 1. Frontend Architecture

- **Location:** `public/` (served as static files by Express).
- **Technologies:** plain HTML, CSS, and Vanilla JavaScript (classic deferred
  scripts). No framework, no build step.
- **Pages:**
  - `/` → `public/index.html` — **implemented**: landing/dashboard (header, hero,
    static debate preview, capabilities, feature cards, approach, CTA, footer).
    Arena links open `/arena.html`.
  - `/arena.html` → `public/arena.html` — **implemented (prototype)**: debate
    workspace with session panel, conversation log, composer, and sidebar.
- **Files:**
  - `public/index.html` — landing page structure/content.
  - `public/arena.html` — Arena page structure/content.
  - `public/css/style.css` — **implemented**: design system, palette, responsive
    layout, accessibility states (shared by both pages).
  - `public/css/arena.css` — **implemented**: Arena workspace, conversation,
    response cards, composer, sidebar, responsive rules.
  - `public/js/main.js` — **implemented (UI only)**: mobile menu, header scroll
    state, live `GET /api/health` status pill, and a shared `showToast` global.
  - `public/js/arena.js` — **implemented (simulated)**: validation, typing
    indicator, template-generated replies, reset. **No network/AI calls.**
  - `public/favicon.svg` — tab icon.
- **Asset loading:** HTML references assets with **relative paths**
  (`css/style.css`, `js/main.js`, …). `main.js` then `arena.js` load as deferred
  classic scripts, so the UI also renders and runs when a page is opened directly
  from disk. (Served by Express is still the intended setup.)
- **Responsibilities (current):** present a polished interface and demonstrate the
  Arena interaction with clearly labelled **simulated** responses. No real debate
  logic yet.
- **Responsibilities (planned):**
  - Send the user's argument to our backend and render the model's reply.
  - Display the AI's challenge, questions, and final report.
- **Hard rules:**
  - Never contains secrets. The API key is never present in the browser.
  - Never calls Gemini (or any provider) directly. It only calls our own backend.
- **Prototype labelling:** the Arena intro, sidebar, reply badge, reply footer, and
  composer hint all state that responses are simulated and no AI model is used.

---

## 2. Backend Architecture

- **Location:** `server/`.
- **Stack:** Node.js + Express.js (Express 5), ES modules.
- **Entry point:** `server/index.js` (implemented) — loads `.env` via `dotenv`,
  parses JSON with `express.json()`, serves `public/` with `express.static`,
  mounts route modules, and listens on `process.env.PORT || 3000`.
- **Layers:**
  - `server/routes/` — HTTP endpoints. `health.js` is implemented
    (`GET /api/health`); debate routes are planned. Validate/limit input, call a
    service, return JSON. Thin handlers, no business logic, no direct AI calls.
  - `server/services/` — **planned**: debate orchestration (prompt building,
    response assembly, final report).
  - `server/ai/` — **planned**: provider adapter(s). The **only** layer that talks
    to Gemini or any future provider.
  - `server/sessions/` — **planned**: in-memory store for per-session debate state.

---

## 3. API Communication

- The browser talks to the backend over JSON HTTP requests.
- **Implemented endpoint:** `GET /api/health` → `{ "status": "ok", "message":
  "The Devil's Advocate server is running." }`, defined in
  `server/routes/health.js` and mounted with `app.use("/api/health", ...)`.
  `public/js/main.js` calls it once on load to drive the header status pill
  ("Engine online/offline"). This is the only frontend→backend call so far.
- **Arena prototype:** `/arena.html` does **not** call the backend. Replies are
  built in `public/js/arena.js` from local templates, clearly labelled simulated.
  Phase 3 will replace `buildResponse` with a `fetch` to a debate route.
- **Planned endpoints:** likely `POST` to start a debate and send an argument, plus
  an endpoint to request the report. Exact contracts will be designed and documented
  in Phase 3 **before** implementation.
- All inputs are validated and length-limited server-side.
- Errors are returned as safe, generic JSON messages — never raw provider payloads
  or secrets.

---

## 4. AI Integration

- **Provider:** Gemini (initial). Chosen for its free tier and simple API.
- **Modularity:** All provider-specific code lives in `server/ai/`. Services call a
  small, stable interface (e.g. a `generateReply(prompt, options)` style function)
  so the provider can be swapped later without touching routes or services.
- **Prompting:** Prompt construction (persona, debate instructions, history,
  output format) belongs in `server/services/`, not in the adapter or routes.
- **Secrets:** The API key is read from `process.env` inside `server/ai/` only. It is
  never logged and never sent to the client.
- **Status:** Not implemented yet.

---

## 5. Context Management

- The debate is stateful: the AI must remember earlier turns to avoid repetition
  and to concede correctly.
- The relevant slice of debate history is included in each AI request (chat-style
  turn history or a compact summary), so the model can stay consistent.
- Keeping history compact matters to control token cost and latency; a simple
  window/summary strategy will be chosen in a later phase.

---

## 6. Session Handling

- Each user gets a unique session id.
- `server/sessions/` holds an in-memory `Map` keyed by session id.
- Each session stores its own debate history and metadata; **no cross-session
  leakage** is allowed.
- Data is lost when the server restarts. This is acceptable for the MVP and is why
  no database is introduced yet.

---

## 7. Future Database Considerations

- A database is **not** part of the MVP.
- It would only be added if a real requirement appears, e.g. persistent debate
  history across restarts, user accounts, or sharing debates. That would require
  team approval and a documented justification first.
