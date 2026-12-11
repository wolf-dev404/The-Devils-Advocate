# Architecture — The Devil's Advocate

This document explains how the pieces are intended to fit together. It describes
the **planned** architecture. At initialization time only the folder skeleton and
documentation exist; no runtime code has been written yet.

---

## 1. Frontend Architecture

- **Location:** `public/` (served as static files by Express).
- **Technologies:** plain HTML, CSS, and Vanilla JavaScript. No framework, no build
  step.
- **Files (planned):**
  - `public/index.html` — the debate UI.
  - `public/css/styles.css` — styling.
  - `public/js/main.js` — UI logic and `fetch()` calls to the backend.
- **Responsibilities:**
  - Render the debate interface and message history.
  - Collect the user's argument and send it to the backend.
  - Display the AI's challenge, questions, and final report.
- **Hard rules:**
  - Never contains secrets. The API key is never present in the browser.
  - Never calls Gemini (or any provider) directly. It only calls our own backend.

---

## 2. Backend Architecture

- **Location:** `server/`.
- **Stack:** Node.js + Express.js, ES modules.
- **Entry point (planned):** `server/index.js` — creates the Express app, serves
  `public/`, mounts routes, starts listening.
- **Layers:**
  - `server/routes/` — HTTP endpoints. Validate/limit input, call a service,
    return JSON. Thin handlers, no business logic, no direct AI calls.
  - `server/services/` — debate orchestration: building prompts, combining AI
    responses, assembling the final report.
  - `server/ai/` — provider adapter(s). The **only** layer that talks to Gemini or
    any future provider.
  - `server/sessions/` — in-memory store for per-session debate state.

---

## 3. API Communication

- The browser talks to the backend over JSON HTTP requests (likely `POST` for
  sending an argument, plus endpoints for starting a debate and requesting the
  report).
- Exact endpoints are **not defined yet**; they will be designed and documented in
  Phase 1/2 before implementation.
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
