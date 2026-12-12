<div align="center">

# THE DEVIL'S ADVOCATE
### An AI That Refuses to Agree.

**A thoughtful AI assistant that helps you examine ideas, question assumptions, and see more clearly.**

<p>
  <a href="https://github.com/wolf-dev404/The-Devils-Advocate"><img alt="Status: MVP" src="https://img.shields.io/badge/Status-MVP-1a1a1a?style=for-the-badge&labelColor=111111&color=B91C2C"></a>
  <a href="https://developer.mozilla.org/docs/Web/JavaScript"><img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-Vanilla-1a1a1a?style=for-the-badge&labelColor=111111&color=2563EB"></a>
  <a href="https://nodejs.org/"><img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express%20App-1a1a1a?style=for-the-badge&labelColor=111111&color=B91C2C"></a>
  <a href="https://expressjs.com/"><img alt="Express" src="https://img.shields.io/badge/Express-5.x-1a1a1a?style=for-the-badge&labelColor=111111&color=2563EB"></a>
  <a href="https://ai.google.dev/"><img alt="Google Gemini" src="https://img.shields.io/badge/AI-Google%20Gemini-1a1a1a?style=for-the-badge&labelColor=111111&color=B91C2C"></a>
  <a href="./LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/License-MIT-1a1a1a?style=for-the-badge&labelColor=111111&color=2563EB"></a>
</p>

<p>
  <a href="#overview">Overview</a> &nbsp;•&nbsp;
  <a href="#problem-statement">Problem</a> &nbsp;•&nbsp;
  <a href="#proposed-solution">Solution</a> &nbsp;•&nbsp;
  <a href="#key-features">Features</a> &nbsp;•&nbsp;
  <a href="#how-it-works">How It Works</a> &nbsp;•&nbsp;
  <a href="#system-architecture">Architecture</a> &nbsp;•&nbsp;
  <a href="#conversation-lifecycle--session-recovery">Session Recovery</a> &nbsp;•&nbsp;
  <a href="#api-documentation">API</a> &nbsp;•&nbsp;
  <a href="#installation-and-local-setup">Setup</a>
</p>

</div>

---

## Overview

**The Devil's Advocate** is an AI-powered conversational web application built to make everyday thinking more deliberate. Instead of only giving quick, agreeable answers, it helps users examine ideas, surface assumptions, consider alternative perspectives, and improve the quality of their reasoning through a normal chat experience.

The application is designed to feel like a calm, modern AI assistant. Behind that simple interface, it uses a Node.js/Express backend, a modular Google Gemini integration, per-chat in-memory session handling, browser-side conversation storage, and an on-demand conversation insights feature.

### Why it is useful

<table>
  <tr>
    <td><strong>For everyday decisions</strong><br/>Break down choices, tradeoffs, and unclear plans through conversation.</td>
    <td><strong>For stronger reasoning</strong><br/>Spot weak assumptions, missing evidence, and blind spots before they become mistakes.</td>
    <td><strong>For better reflection</strong><br/>Get a direct response first, then go deeper when the question needs more nuance.</td>
  </tr>
</table>

### How it differs from an ordinary conversational AI assistant

| Typical assistant behavior | The Devil's Advocate |
|---|---|
| Often optimizes for quick agreement or generic reassurance | Encourages thoughtful examination while staying respectful and practical |
| May answer without challenging weak reasoning | Can point out assumptions, gaps, tradeoffs, and missing evidence when relevant |
| Usually focuses only on the next reply | Can also generate an on-demand conversation review based on the current chat |
| Conversation context can feel opaque | Uses visible per-chat history in the browser and a documented server-side session flow |

> **Product principle:** The goal is not to “win” a conversation. The goal is to help the user think more clearly.

---

## Problem Statement

Modern AI assistants are useful, but they can also make weak thinking feel convincing. When an assistant immediately agrees with a user, fills gaps with confident language, or avoids tension, it can quietly reinforce assumptions instead of improving them.

This creates a real product problem:

- **Unchallenged assumptions** can pass as good reasoning.
- **Missing evidence** can be hidden by fluent wording.
- **One-sided answers** can limit perspective.
- **Fast responses** are not always the same as thoughtful responses.

Critical thinking matters in everyday situations: career decisions, product ideas, study plans, personal beliefs, and strategy discussions. People do not always need an assistant that simply echoes them — they often need an assistant that helps them pressure-test their own thinking.

---

## Proposed Solution

The Devil's Advocate provides a conversational space where users can think out loud and get constructive, context-aware responses.

It helps users:

- **Examine ideas** by responding directly to the question or claim in front of them.
- **Question assumptions** when the conversation contains gaps, leaps, or unsupported claims.
- **Explore alternative perspectives** without turning the experience into a hostile argument.
- **Identify gaps in reasoning** through natural follow-up and, when requested, structured evaluation.
- **Receive constructive feedback** that can agree when the reasoning is sound.
- **Improve thinking through conversation** by keeping the current chat context available across turns.

The assistant is instructed to be calm, respectful, and practical. It does not force disagreement, and it does not claim to determine objective truth.

---

## Key Features

### 1. AI-powered conversations
The chat interface sends user messages to an Express API, which builds the conversation context and requests a response from Google Gemini through a server-side adapter (`server/ai/gemini.js`). The response is returned as JSON and rendered in the chat UI.

### 2. Context-aware responses
For an existing chat session, the backend stores prior user/assistant messages in memory and sends that session history to Gemini. The prompt service instructs the model to answer the latest message directly while using relevant earlier context.

### 3. Same-chat conversation memory
Each chat gets its own server-side session ID. Messages are appended to that session’s in-memory history, capped at the latest 20 messages. The frontend also keeps local conversation history per chat in browser `localStorage`.

### 4. Session recovery
If the backend no longer recognizes a session (for example, after a server restart), the frontend can restore it by sending the saved local history to `POST /api/chat/session/restore`, then retry the original message once. The backend validates restored messages and avoids duplicating the same latest user message on retry.

### 5. Conversation evaluation (Conversation Insights)
Users can explicitly request an evaluation for the current chat. The backend validates that the conversation has enough history, asks Gemini for structured JSON, normalizes the result, and displays it in the “Conversation insights” panel.

### 6. Light and dark themes
The interface supports dark and light modes with a theme toggle. The selected theme is stored in browser `localStorage` (`da-theme`) and applied on load.

### 7. Responsive UI
The landing page and chat workspace are styled with responsive layouts for desktop and smaller screens, including a mobile sidebar drawer for chat history.

### 8. Backend API architecture
The frontend uses same-origin API calls (`/api/health`, `/api/chat`, `/api/chat/session/restore`, `/api/evaluate`). Express serves static frontend files and exposes JSON endpoints with centralized API error handling.

### 9. Secure server-side Gemini integration
The Gemini API key is read from server environment variables only. The browser never calls Gemini directly and never receives the API key. Provider errors are normalized to safe public messages.

---

## How It Works

### Request-response flow (chat + evaluation)

```mermaid
flowchart LR
    U[User]:::user --> UI[Frontend\nLanding / Chat UI]:::frontend
    UI -->|POST /api/chat| API[Express API Routes]:::backend
    API --> CS[Chat Service\nvalidate + orchestrate]:::backend
    CS --> SM[Session Manager\nin-memory Map]:::storage
    CS --> PS[Prompt Service\nchat instructions]:::backend
    PS --> GA[Gemini Adapter\n@google/genai]:::ai
    SM --> GA
    GA --> G[Google Gemini API]:::external
    G --> GA
    GA --> CS
    CS --> API
    API --> UI
    UI --> U

    UI -.->|POST /api/evaluate| ER[Evaluation Route/Service]:::backend
    ER -.-> SM
    ER -.-> GA
    ER -.-> UI

    classDef user fill:#fff5f5,stroke:#B91C2C,color:#111,stroke-width:1.5px;
    classDef frontend fill:#eff6ff,stroke:#2563EB,color:#111,stroke-width:1.5px;
    classDef backend fill:#111111,stroke:#B91C2C,color:#f5f5f5,stroke-width:1.5px;
    classDef storage fill:#18181b,stroke:#2563EB,color:#f5f5f5,stroke-width:1.5px;
    classDef ai fill:#1a0f10,stroke:#B91C2C,color:#f5f5f5,stroke-width:1.5px;
    classDef external fill:#0f172a,stroke:#2563EB,color:#f5f5f5,stroke-width:1.5px;
```

### Stage-by-stage explanation

1. **User → Frontend:** The user types a message in `public/chat.html`; `public/js/chat.js` handles UI state, local history, and request lifecycle.
2. **Frontend → Express API:** The browser sends a JSON request to `/api/chat` (or `/api/evaluate`) on the same Express server.
3. **Route layer:** `server/routes/chat.js` / `server/routes/evaluation.js` validate request shape at the HTTP boundary and return safe JSON errors.
4. **Service layer:** Chat/evaluation services apply business rules (message validation, session checks, evaluation sufficiency, response normalization).
5. **Session + prompt layer:** The session manager provides per-chat history; the prompt service supplies the chat or evaluation system instruction.
6. **Gemini adapter:** `server/ai/gemini.js` is the only module that calls Gemini. It handles model selection, timeout, response parsing, and safe error mapping.
7. **Response → Frontend:** The API returns structured JSON. The frontend renders the assistant reply or insights panel and stores local UI state.

---

## System Architecture

The codebase follows a small, beginner-friendly layered structure. The browser handles presentation and local UI persistence; the server handles validation, session orchestration, prompt construction, Gemini calls, and evaluation.

| Layer | Main files | Responsibility |
|---|---|---|
| Frontend | `public/index.html`, `public/chat.html`, `public/css/*`, `public/js/main.js`, `public/js/chat.js` | Renders the landing page and chat workspace, manages theme/UI state, stores local chat history, calls backend APIs, renders insights. |
| Backend entry | `server/index.js` | Loads env vars, serves static files, parses JSON, mounts routes, returns safe API errors. |
| API routes | `server/routes/health.js`, `server/routes/chat.js`, `server/routes/evaluation.js` | Defines HTTP endpoints and maps service results/errors to HTTP responses. |
| Chat service | `server/services/chatService.js` | Validates chat input/session IDs, creates/restores sessions, prevents duplicate retry appends, coordinates reply generation. |
| Prompt service | `server/services/promptService.js` | Stores chat and evaluation system instructions used by Gemini requests. |
| Gemini adapter | `server/ai/gemini.js` | Reads env config, creates Gemini client, sends chat/evaluation requests, enforces timeout, normalizes provider errors. |
| Session manager | `server/sessions/sessionManager.js` | In-memory `Map` session store with TTL cleanup, capped history, session restore support. |
| Evaluation service | `server/services/evaluationService.js` | Checks evaluation eligibility, formats transcript, validates/normalizes structured evaluation JSON. |
| Browser localStorage | Used by `public/js/main.js`, `public/js/chat.js` | Persists theme (`da-theme`) and chat UI history/active chat (`da-conversations-v1`, `da-active-conversation-v1`). |

### Component architecture diagram

```mermaid
flowchart TB
    subgraph Browser["Browser (Frontend)"]
        LP[Landing Page\nindex.html + main.js]:::frontend
        CW[Chat Workspace\nchat.html + chat.js]:::frontend
        LS[(localStorage\nTheme + chat history)]:::storage
        CW <--> LS
        LP --> LS
    end

    subgraph Server["Node.js / Express Server"]
        EX[index.js\nExpress app]:::backend
        RT[Routes\nhealth / chat / evaluation]:::backend
        CSV[chatService]:::backend
        ESV[evaluationService]:::backend
        PSV[promptService]:::backend
        SSM[sessionManager\nMap + TTL + 20 msg cap]:::storage
        GAD[gemini.js adapter]:::ai
    end

    GEM[Google Gemini API]:::external

    LP -->|GET /api/health| EX
    CW -->|POST /api/chat\nPOST /api/chat/session/restore\nPOST /api/evaluate| EX
    EX --> RT
    RT --> CSV
    RT --> ESV
    CSV --> SSM
    CSV --> PSV
    CSV --> GAD
    ESV --> SSM
    ESV --> PSV
    ESV --> GAD
    GAD --> GEM

    classDef frontend fill:#eff6ff,stroke:#2563EB,color:#111,stroke-width:1.5px;
    classDef backend fill:#111111,stroke:#B91C2C,color:#f5f5f5,stroke-width:1.5px;
    classDef storage fill:#18181b,stroke:#2563EB,color:#f5f5f5,stroke-width:1.5px;
    classDef ai fill:#1a0f10,stroke:#B91C2C,color:#f5f5f5,stroke-width:1.5px;
    classDef external fill:#0f172a,stroke:#2563EB,color:#f5f5f5,stroke-width:1.5px;
```

---

## Conversation Lifecycle & Session Recovery

This project supports **same-chat continuity** with a practical MVP recovery strategy.

### What is stored where

- **Server memory (`sessionManager`)** stores session messages for active chats (in-memory `Map`, 6-hour TTL, max 20 messages).
- **Browser localStorage (`chat.js`)** stores the chat UI history, active chat ID, and server session ID for each local conversation.
- **No database** is used in the current MVP.

### Recovery flow

```mermaid
flowchart TD
    A[User sends message]:::user --> B[Frontend POST /api/chat\nwith sessionId + message]:::frontend
    B --> C{Backend session exists?}:::decision
    C -->|Yes| D[Append/handle message\nusing in-memory history]:::backend
    C -->|No: 404 SESSION_NOT_FOUND| E[Frontend reads local chat history]:::frontend
    E --> F[Build validated restore payload\nlatest 20 user/assistant messages\nexclude pending latest user message]:::frontend
    F --> G[POST /api/chat/session/restore]:::frontend
    G --> H{Restore accepted?}:::decision
    H -->|Yes| I[Backend rebuilds in-memory session]:::backend
    I --> J[Retry POST /api/chat once\nsame sessionId + latest message]:::frontend
    J --> K[Backend duplicate-retry guard\navoids double-append]:::backend
    K --> D
    H -->|No| L[Show clear restore error\nno silent context loss]:::warn
    D --> M[Gemini generates reply]:::ai
    M --> N[Reply returned + UI updated]:::frontend

    classDef user fill:#fff5f5,stroke:#B91C2C,color:#111,stroke-width:1.5px;
    classDef frontend fill:#eff6ff,stroke:#2563EB,color:#111,stroke-width:1.5px;
    classDef backend fill:#111111,stroke:#B91C2C,color:#f5f5f5,stroke-width:1.5px;
    classDef ai fill:#1a0f10,stroke:#B91C2C,color:#f5f5f5,stroke-width:1.5px;
    classDef decision fill:#1f2937,stroke:#2563EB,color:#f5f5f5,stroke-width:1.5px;
    classDef warn fill:#3a0d12,stroke:#B91C2C,color:#fff,stroke-width:1.5px;
```

### Actual recovery behavior and limits

- Recovery is **same-chat only**. There is no cross-chat memory.
- Backend sessions are **in-memory** and can be lost on restart, crash, or hosting instance replacement.
- Browser localStorage stores conversation history; recovery works only when that local history is still available.
- Restored history is **validated** server-side (role/content checks, length checks, bounded count).
- Restore/history is limited to the **latest 20 messages** (`MAX_HISTORY_MESSAGES` / frontend slice).
- The frontend excludes the pending latest user message from the restore payload and retries `/api/chat` once, preventing accidental duplicate insertion.
- If restore fails, the UI shows a clear error instead of silently dropping old context.

---

## Conversation Evaluation

The “Conversation insights” feature is an explicit, user-triggered action (not automatic). It reviews the current chat and returns structured feedback.

### How it works

1. User clicks **Conversation insights** in the chat UI.
2. Frontend sends `POST /api/evaluate` with the current `sessionId`.
3. Backend confirms the session exists and has enough conversation (at least one user message and one assistant message).
4. The evaluation service sends the transcript to Gemini with a structured JSON schema.
5. The server validates/normalizes the result and returns it to the UI.

### Evaluation output categories (actual schema)

| Category | What it contains |
|---|---|
| `strongest_argument` | `content`, `reason`, `evidence_basis` |
| `weakest_argument` | `content`, `reason`, `evidence_basis` |
| `unsupported_assumptions` | Array of `{ assumption, why_unsupported }` |
| `ai_concessions` | Array of `{ point, context, evidence_basis }` (empty when no clear concession is evidenced) |
| `improvement_suggestions` | Array of `{ suggestion, rationale }` |
| `final_assessment` | `conclusion`, `reasoning`, `confidence_note` |

The UI also shows evaluation metadata (generation time and message count) when available.

> **Important:** Evaluation is AI-generated from the transcript. It is a reasoning-quality aid, not an objective measurement of truth, and it may miss context or be imperfect.

---

## Technology Stack

| Technology | Actual use in this project |
|---|---|
| **HTML5** | Page structure for landing page (`index.html`) and chat workspace (`chat.html`). |
| **CSS3** | Styling, layout, responsive behavior, light/dark theme visuals (`public/css/style.css`, `public/css/chat.css`). |
| **Vanilla JavaScript** | Frontend logic for theme/status UI (`main.js`) and chat/session/evaluation flows (`chat.js`). |
| **Node.js** | Server runtime for the Express backend (ES modules). |
| **Express 5** | Serves static frontend, parses JSON, exposes API routes, handles API errors. |
| **Google Gemini API** | Generates chat replies and structured conversation evaluations. |
| **`@google/genai`** | Official Gemini SDK used in `server/ai/gemini.js`. |
| **dotenv** | Loads local environment variables from `.env` in development/runtime. |
| **Git & GitHub** | Version control and repository hosting. |

---

## Project Folder Structure

```text
The-Devils-Advocate/
├── public/                     # Static frontend (served by Express)
│   ├── css/
│   │   ├── style.css           # Landing/shared styling + themes
│   │   └── chat.css            # Chat workspace + insights panel styling
│   ├── js/
│   │   ├── main.js             # Theme toggle, nav/reveal UI, footer health status
│   │   └── chat.js             # Chat UI, localStorage, API calls, restore, evaluation rendering
│   ├── arena.html              # Legacy redirect to chat.html
│   ├── chat.html               # Main chat workspace UI
│   ├── favicon.svg             # Site icon
│   └── index.html              # Landing page
├── server/                     # Backend (Node/Express)
│   ├── ai/
│   │   └── gemini.js           # Gemini adapter (only provider integration point)
│   ├── routes/
│   │   ├── chat.js             # Chat/session/restore endpoints
│   │   ├── evaluation.js       # Evaluation endpoint
│   │   └── health.js           # Health endpoint
│   ├── services/
│   │   ├── chatService.js      # Chat orchestration + validation + restore logic
│   │   ├── evaluationService.js# Transcript evaluation + schema normalization
│   │   └── promptService.js    # Chat/evaluation system instructions
│   ├── sessions/
│   │   └── sessionManager.js   # In-memory session store (Map, TTL, cap)
│   └── index.js                # Server entry point
├── docs/
│   ├── architecture.md         # Architecture notes
│   └── development-log.md      # Development history
├── .env.example                # Environment variable template (safe placeholders)
├── .gitignore                  # Ignores .env, node_modules, logs, etc.
├── AGENTS.md                   # Project working instructions
├── context.md                  # Handover/context log
├── LICENSE                     # MIT license
├── package.json                # Scripts + dependencies
├── package-lock.json           # Dependency lockfile
└── README.md                   # Project documentation (this file)
```

---

## Installation and Local Setup

### Prerequisites

- **Node.js** (Node 20+ recommended; the project uses modern Node/Express tooling)
- **npm**
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 1. Clone the repository

```bash
git clone https://github.com/wolf-dev404/The-Devils-Advocate.git
```

### 2. Enter the project directory

```bash
cd The-Devils-Advocate
```

### 3. Install dependencies

```bash
npm install
```

### 4. Create your local `.env` file

Copy the example file and then edit `.env`:

```bash
# Windows PowerShell
Copy-Item .env.example .env

# macOS / Linux
cp .env.example .env
```

### 5. Configure your Gemini API key

Open `.env` and set your real key:

```env
GEMINI_API_KEY=your_real_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
AI_PROVIDER=gemini
PORT=3000
```

### 6. Start the application

```bash
npm start
```

For development with auto-restart on file changes:

```bash
npm run dev
```

### 7. Open the local URL

```text
http://localhost:3000
```

You should see the landing page. Open the chat workspace and send a message to confirm the backend + Gemini integration is working.

---

## Environment Variables

Create a `.env` file based on `.env.example`.

```env
# Copy this file to ".env" and fill in the real values.
# NEVER commit the real ".env" file. It is ignored by .gitignore.

# Port the Express server will listen on
PORT=3000

# Which AI provider adapter to use (see server/ai/). Start with "gemini".
AI_PROVIDER=gemini

# Gemini API key from Google AI Studio. Keep this secret and server-side only.
GEMINI_API_KEY=your_gemini_api_key_here

# Gemini model ID used by the server (can be changed without code edits).
GEMINI_MODEL=gemini-3.5-flash-lite
```

| Variable | Required | Purpose | Notes |
|---|---|---|---|
| `PORT` | No | Port for the Express server | Defaults to `3000` if not set. |
| `AI_PROVIDER` | No | Provider selector | Current implementation is Gemini-focused; keep as `gemini`. |
| `GEMINI_API_KEY` | Yes | Authenticates Gemini requests | Keep server-side only. Never expose in frontend code. |
| `GEMINI_MODEL` | Recommended | Gemini model ID used by the adapter | Defaults to `gemini-3.5-flash-lite` in code if unset; set explicitly for clarity. |

> **Security note:** `.env` is ignored by Git. Do not commit API keys or paste them into issues, screenshots, or client-side code.

---

## API Documentation

All endpoints are served by the same Express app. The frontend uses same-origin requests.

### Endpoint summary

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check for server status |
| `POST` | `/api/chat/session` | Create a new server chat session |
| `POST` | `/api/chat/session/restore` | Restore a missing in-memory session from validated history |
| `POST` | `/api/chat` | Send a user message and receive an assistant reply |
| `POST` | `/api/evaluate` | Generate structured conversation insights for a session |

### `GET /api/health`

Checks whether the server is running.

**Response (200)**
```json
{
  "status": "ok",
  "message": "The Devil's Advocate server is running."
}
```

### `POST /api/chat/session`

Creates a new empty chat session.

**Request body:** none required

**Response (201)**
```json
{
  "sessionId": "your-session-id"
}
```

### `POST /api/chat`

Sends a message to the assistant. If `sessionId` is omitted, the server creates a new session.

**Request body**
```json
{
  "sessionId": "optional-existing-session-id",
  "message": "I think remote work is always better. What am I missing?"
}
```

**Response (200)**
```json
{
  "sessionId": "session-id",
  "reply": "Assistant response text..."
}
```

**Common errors (verified)**
- `400 EMPTY_MESSAGE` — message missing/empty
- `400 MESSAGE_TOO_LONG` — message exceeds 2000 chars
- `404 SESSION_NOT_FOUND` — unknown session ID
- `503 MISSING_API_KEY` — Gemini key not configured on server
- `502/429/504` — safe AI/provider-related failures (normalized)

### `POST /api/chat/session/restore`

Restores a missing server-side session using prior chat history (used by frontend recovery flow).

**Request body**
```json
{
  "sessionId": "existing-local-session-id",
  "messages": [
    { "role": "user", "content": "Earlier message..." },
    { "role": "assistant", "content": "Earlier reply..." }
  ]
}
```

**Validation rules (actual)**
- `sessionId` must be a valid non-empty string (max 120 chars).
- `messages` must be a non-empty array.
- Only `user` and `assistant` roles are accepted.
- Each message content must be non-empty and <= 2000 chars.
- Only the latest 20 messages are kept when restoring.

**Responses**
- `201` when restored: `{ "sessionId": "...", "restored": true, "messageCount": 2 }`
- `200` when session already exists: `{ "sessionId": "...", "restored": false, "alreadyExists": true, "messageCount": 4 }`

**Common errors (verified)**
- `400 INVALID_SESSION_ID`
- `400 INVALID_HISTORY`
- `400 INVALID_HISTORY_ROLE`
- `400 INVALID_HISTORY_MESSAGE`
- `400 MESSAGE_TOO_LONG`

### `POST /api/evaluate`

Generates on-demand conversation insights for an existing session.

**Request body**
```json
{
  "sessionId": "your-session-id"
}
```

**Response (200, shape)**
```json
{
  "sessionId": "your-session-id",
  "evaluatedAt": "2026-04-11T00:00:00.000Z",
  "messageCount": 6,
  "evaluation": {
    "strongest_argument": { "content": "...", "reason": "...", "evidence_basis": "..." },
    "weakest_argument": { "content": "...", "reason": "...", "evidence_basis": "..." },
    "unsupported_assumptions": [{ "assumption": "...", "why_unsupported": "..." }],
    "ai_concessions": [{ "point": "...", "context": "...", "evidence_basis": "..." }],
    "improvement_suggestions": [{ "suggestion": "...", "rationale": "..." }],
    "final_assessment": { "conclusion": "...", "reasoning": "...", "confidence_note": "..." }
  }
}
```

**Common errors (verified)**
- `400 INVALID_SESSION_ID`
- `404 SESSION_NOT_FOUND`
- `400 INSUFFICIENT_CONVERSATION` (needs enough conversation history)
- `503 MISSING_API_KEY`
- `502 INVALID_EVALUATION_RESPONSE` / AI request failures (safe message)

### General API error format

Most API errors return:

```json
{
  "error": "Human-readable safe message",
  "code": "MACHINE_READABLE_CODE"
}
```

---

## Security Considerations

This project includes basic MVP-level protections that are visible in the codebase:

- **Server-side API key only:** `GEMINI_API_KEY` is read from environment variables in `server/ai/gemini.js`; the frontend never calls Gemini directly.
- **Environment variable handling:** `.env` is ignored by Git; `.env.example` contains placeholders only.
- **Input validation:** chat message presence/length checks, session ID validation, restore payload validation, and evaluation session checks.
- **Session restore validation:** only `user`/`assistant` roles are accepted; invalid/empty/malformed history is rejected.
- **Duplicate-retry protection:** backend skips appending the same last user message in a duplicate retry scenario; frontend excludes pending latest message from restore payload.
- **Safe error handling:** provider/internal errors are normalized to public messages; raw provider payloads are not returned to the client.
- **Request size limit:** Express JSON body limit is set to `32kb`.
- **No secrets in frontend:** no API key or secret is embedded in `public/` assets.

> **Note:** This is still an MVP. It does not include authentication, rate limiting, CSRF protection, or a production security audit.

---

## Current Limitations

| Area | Current limitation |
|---|---|
| Backend sessions | Stored in memory only (`Map`); lost on server restart/cold start/instance replacement. |
| Session recovery | Depends on browser localStorage history being available on the same browser/device. |
| Conversation memory | Same-chat only. No cross-chat memory and no cross-device sync. |
| Context size | History is capped to the latest 20 messages (server + restore flow). |
| Persistence | No database for chats, users, or evaluations. |
| Authentication | No user accounts or login system. |
| Evaluation quality | AI-generated; may be imperfect or miss nuance. It is not an objective truth score. |
| Testing | No automated test suite in the repo; verification is currently manual/API-based. |
| Deployment behavior | In-memory session state is not durable across restarts or multiple instances. |

---

## Deployment Guide

The project is a standard Node.js + Express app that serves both the API and static frontend.

### Recommended deployment target

Use a Node-compatible host (for example Render, Railway, Fly.io, or a VM). No deployment has been configured in this repository.

### Build / start commands (verified)

```bash
# Build/install step
npm install

# Start step
npm start
```

### Required environment variables

Set these in your hosting provider’s dashboard/secrets settings:

```env
GEMINI_API_KEY=your_real_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
AI_PROVIDER=gemini
PORT=3000
```

`PORT` may be injected by the hosting platform; the server already reads `process.env.PORT`.

### Deployment notes

- The server serves static frontend files from `public/` and listens on `process.env.PORT || 3000`.
- Do **not** upload `.env` to GitHub. Configure secrets in the host.
- After deployment, verify:
  - `GET /api/health` returns status OK
  - Chat messages return responses
  - “Conversation insights” works for an active chat
- Because sessions are in-memory, a restart/cold start can clear backend sessions. Browser-side local history may recover the same chat context when available.

---

## Future Scope

These are possible next steps, not implemented features:

- Persistent conversation storage (database-backed sessions/messages)
- User authentication and account-based history
- Cross-device conversation access/sync
- Smarter long-context management (summaries/windowing beyond 20 messages)
- Conversation export/share options
- Improved evaluation quality controls and prompt/version testing
- Automated testing (unit/integration/browser E2E)

---

## Team

<table>
  <tr>
    <td><strong>Swastik Bhattacharya</strong></td>
    <td>Team member / co-creator (collaborative hackathon project)</td>
  </tr>
  <tr>
    <td><strong>Ujjayati Sikder</strong></td>
    <td>Team member / co-creator (collaborative hackathon project)</td>
  </tr>
</table>

This README intentionally avoids inventing individual contribution percentages because the repository does not encode a verified per-person breakdown.

---

## Contributing

Contributions, suggestions, and bug reports are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make focused changes.
4. Test locally (`npm start` and manual checks).
5. Open a pull request with a clear description.

For bugs or suggestions, you can also open an issue: <https://github.com/wolf-dev404/The-Devils-Advocate/issues>

---

## License

This project is licensed under the **MIT License**. See the [LICENSE](./LICENSE) file for details.

---

<div align="center">

### THE DEVIL'S ADVOCATE
*Think deeper. Question better. See more clearly.*

[GitHub Repository](https://github.com/wolf-dev404/The-Devils-Advocate) • [Report an Issue](https://github.com/wolf-dev404/The-Devils-Advocate/issues)

</div>
