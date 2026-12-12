# The Devil's Advocate

> **An AI assistant for clearer thinking.**

The Devil's Advocate is a web-based AI assistant that helps people explore ideas, examine assumptions, and think more clearly. It provides a calm chat experience for working through questions, decisions, and rough ideas.

## MVP status

Implemented (locally verified, no automated test suite):

- Premium landing page + chat workspace UI (responsive, light/dark theme).
- Real Gemini chat responses through the Express backend.
- In-memory server chat sessions (isolated by session ID) with browser-local conversation history.
- Same-chat session recovery (Phase 5A): if the server loses a session, frontend can restore prior context from local history.
- On-demand conversation evaluation report (`/api/evaluate`) with structured JSON output.
- Safe server-side env handling (`.env` ignored, API key never sent to browser).

## Tech stack

- **Frontend:** HTML, CSS, Vanilla JavaScript.
- **Backend:** Node.js + Express.js.
- **AI:** Gemini API via `@google/genai` (server-side only).
- **Config:** `.env` (local only), `.env.example` (placeholders).
- **Storage:** browser localStorage (UI history) + in-memory server `Map` sessions. No database.

## Setup

1. Install Node.js 18+ (Node 22+ recommended; `@google/genai` requires Node 20+ in practice).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` from `.env.example` and set values:
   ```env
   PORT=3000
   AI_PROVIDER=gemini
   GEMINI_API_KEY=your_real_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
4. Start:
   ```bash
   npm start
   ```
   Dev mode (auto-restart):
   ```bash
   npm run dev
   ```
5. Open:
   - http://localhost:3000/
   - http://localhost:3000/chat.html
   - http://localhost:3000/api/health

## Environment variables

- `PORT` - Express port (default `3000`).
- `AI_PROVIDER` - provider name (currently `gemini`).
- `GEMINI_API_KEY` - **server-side only** Gemini API key. Never put in frontend code.
- `GEMINI_MODEL` - Gemini model ID used by backend (configured locally to a working model).

## API endpoints

- `GET /api/health` - health check.
- `POST /api/chat/session` - create a new chat session.
- `POST /api/chat/session/restore` - restore a missing session from validated prior messages.
- `POST /api/chat` - send a message and get an assistant reply.
- `POST /api/evaluate` - generate structured conversation insights for a session.

## Deployment (manual)

Suitable for a simple Node/Express host (Render/Railway/Fly/VM). No automatic deploy is configured.

1. Push code to Git provider (without `.env`).
2. Create a Node web service with:
   - Build command: `npm install`
   - Start command: `npm start`
3. Set env vars in host dashboard: `GEMINI_API_KEY`, `GEMINI_MODEL`, `PORT` (if required), `AI_PROVIDER`.
4. Confirm `/api/health` returns OK after deploy.

Notes:
- Current server sessions are in-memory; they reset on restart/cold start. Same-chat recovery works when the browser still has local history.
- localStorage-based UI history/recovery works in normal browser deployments, but not in private/locked-down contexts that block localStorage.

## Known limitations

- No database; server sessions are in-memory only.
- No cross-chat memory/profile memory.
- No authentication/multi-user accounts.
- No automated tests.
- Evaluation is model-generated and schema-validated, but semantic judgments can be imperfect.
- Gemini model availability can change; use a currently supported `GEMINI_MODEL`.

## Team

- Swastik Bhattacharya
- Ujjayati Sikder
