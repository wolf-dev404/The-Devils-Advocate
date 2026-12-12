# Architecture - The Devil's Advocate

This document describes the current implementation (Phase 4) and remaining limitations.

## 1. Frontend (implemented)

- **Location:** `public/` (served as static files by Express).
- **Tech:** plain HTML, CSS, Vanilla JavaScript. No framework, no build step.
- **Pages:**
  - `/` (`public/index.html`) - landing page.
  - `/chat.html` (`public/chat.html`) - chat workspace + conversation insights panel.
  - `/arena.html` - redirect to `/chat.html`.
- **Styles:**
  - `public/css/style.css` - shared design system/theme/layout.
  - `public/css/chat.css` - chat workspace + insights panel styles.
- **Scripts:**
  - `public/js/main.js` - theme/nav/reveal/health indicator/shared utilities.
  - `public/js/chat.js` - local conversation UI state, backend chat calls, evaluation request/rendering, safe message/report rendering.

## 2. UI behavior (current)

- Theme preference stored in localStorage (`da-theme`) and applied on both pages.
- Chat messages render with escaped HTML + minimal line/paragraph formatting (no unsafe raw HTML for model/user content).
- Chat sends messages to backend (`POST /api/chat`) and displays real AI replies.
- Conversation history remains in browser localStorage (`da-conversations-v1`, `da-active-conversation-v1`); each local conversation stores its backend `serverSessionId`.
- "Conversation insights" is an explicit user action; frontend calls `POST /api/evaluate` and renders the structured report.

## 3. Backend (implemented)

- **Entry:** `server/index.js` - loads env (`dotenv`), serves `public/`, JSON parsing (`32kb`), mounts routes, JSON API 404/error handlers.
- **Routes:**
  - `GET /api/health` (`server/routes/health.js`)
  - `POST /api/chat/session`, `POST /api/chat` (`server/routes/chat.js`)
  - `POST /api/evaluate` (`server/routes/evaluation.js`)

## 4. AI adapter

- **Location:** `server/ai/gemini.js`
- Uses `@google/genai` server-side only.
- Reads `GEMINI_API_KEY` and `GEMINI_MODEL` from environment.
- Exposes chat generation and structured evaluation generation.
- Normalizes errors to safe public messages; logs safe metadata only (no key/raw sensitive payloads).

## 5. Session/store layer

- **Location:** `server/sessions/sessionManager.js`
- In-memory `Map` keyed by session ID.
- Stores messages (`user`/`assistant`), timestamps.
- Caps history length and applies TTL cleanup.
- Sessions are isolated by ID; lost on server restart.

## 6. Services

- `server/services/promptService.js` - chat and evaluation instructions (separate).
- `server/services/chatService.js` - input validation, session create/reuse, history append, Gemini chat call, and session-restore validation/rebuild.
- `server/services/evaluationService.js` - loads full session history, checks sufficiency, builds transcript, requests structured evaluation JSON, validates/normalizes output.

## 7. API flow

### Chat
1. Browser sends message to `POST /api/chat` (`sessionId?`, `message`).
2. Route validates/parses and calls chat service.
3. Service ensures session, stores user message, sends conversation contents to Gemini adapter.
4. Assistant reply is stored and returned as JSON.

### Session recovery (Phase 5A)
1. If `/api/chat` returns `404 SESSION_NOT_FOUND`, frontend calls `POST /api/chat/session/restore` with the same `sessionId` and validated prior messages (excluding the latest pending user message).
2. Backend validates roles/content/limits and rebuilds the in-memory session.
3. Frontend retries `POST /api/chat` once with the same `sessionId` and only the latest user message.
4. If restore fails, frontend shows a clear error (no silent context drop).

### Evaluation
1. Browser sends `POST /api/evaluate` with `sessionId` (explicit user action).
2. Route calls evaluation service.
3. Service loads that session's full history, validates sufficiency, sends transcript to Gemini with strict JSON schema.
4. Response is parsed/validated/normalized and returned as JSON.

## 8. Evaluation schema (returned)

```json
{
  "sessionId": "...",
  "evaluatedAt": "...",
  "messageCount": 0,
  "evaluation": {
    "strongest_argument": { "content": "", "reason": "", "evidence_basis": "" },
    "weakest_argument": { "content": "", "reason": "", "evidence_basis": "" },
    "unsupported_assumptions": [{ "assumption": "", "why_unsupported": "" }],
    "ai_concessions": [{ "point": "", "context": "", "evidence_basis": "" }],
    "improvement_suggestions": [{ "suggestion": "", "rationale": "" }],
    "final_assessment": { "conclusion": "", "reasoning": "", "confidence_note": "" }
  }
}
```

If evidence is insufficient, fields are returned with explicit insufficient-evidence text; `ai_concessions` is empty when no clear concession is evidenced.

## 9. Security and boundaries

- No secrets in `public/`.
- No direct AI provider calls from browser.
- `.env` is gitignored; `.env.example` contains placeholders only.
- Input validation/limits on server (chat, evaluation, restore history).
- Session restore accepts only `user`/`assistant` roles and bounded content; client-supplied system instructions are rejected.
- Session IDs isolate conversation history/evaluation.
- Provider errors are normalized; raw provider payloads/keys are not returned.

## 10. Known limitations

- In-memory sessions only (no persistence across restart). Phase 5A restores lost server context from browser-local history when available, but cannot recover if browser history is also gone.
- Restored history is capped (last 20 messages) and validation-limited.
- No automated tests.
- Evaluation is model-generated and schema-validated, but semantic judgment can be imperfect.
- No auth/user accounts.
