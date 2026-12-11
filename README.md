# The Devil's Advocate

> **"An AI That Refuses to Agree."**

An AI-powered debate partner that challenges your opinions instead of agreeing
with them. It surfaces hidden assumptions, points out weak reasoning, offers
counterarguments, asks Socratic questions — and, when your argument is genuinely
convincing, it concedes.

---

## Problem Statement

People often talk mostly to others who agree with them, or to AI tools that are
tuned to be agreeable. This reinforces weak reasoning and hides faulty
assumptions. There are few low-pressure ways to stress-test your own opinion
before you commit to it.

## Proposed Solution

The Devil's Advocate is a web app that takes your opinion and argues against it
in good faith. Rather than a generic chatbot, it is purpose-built for structured
debate: it detects assumptions, finds logical weaknesses, asks probing questions,
adapts its disagreement, keeps track of the conversation, and produces a final
report on the quality of your argument.

## MVP Features

The interface is a working prototype, but real AI is not connected yet. The
Argument Arena currently generates clearly labelled **simulated** responses from
local templates on the frontend.

1. **Argument Arena** — the debate workspace UI is built; replies are simulated
   until the Gemini integration lands in Phase 3.
2. **Assumption Detector** — identifies hidden assumptions.
3. **Socratic Questioning** — asks focused, probing questions.
4. **Logical Weakness Detection** — flags unsupported claims, contradictions, and
   weak reasoning.
5. **Adaptive Disagreement** — challenges weak arguments and concedes when a point
   is genuinely strong.
6. **Context Awareness** — keeps debate history to avoid repetition.
7. **Final Debate Report** — summarises strengths, weaknesses, assumptions,
   concessions, and improvement suggestions.

## Technology Stack

- **Frontend:** HTML, CSS, Vanilla JavaScript.
- **Backend:** Node.js + Express.js.
- **AI:** Gemini API (initial provider), kept modular so it can be swapped.
- **Config:** environment variables via `.env` (never committed).
- **Storage:** in-memory, per-session (no database in the MVP).

## Architecture Overview

```
Browser (public/: HTML/CSS/JS)
        |  fetch() JSON
        v
Express routes (server/routes/)      <-- validate input, thin handlers
        |
        v
Services (server/services/)          <-- debate logic, prompt building
        |
        v
AI adapter (server/ai/)              <-- only place that calls Gemini
        ^
        |
Session store (server/sessions/)     <-- isolated in-memory debate state
```

The API key lives only on the server. All AI calls happen server-side.
See `docs/architecture.md` for details.

## Team Members

- Swastik Bhattacharya
- Ujjayati Sikder

## Setup Instructions

> The backend server and both pages now run (Phase 2 complete). The Arena is a
> frontend prototype — replies are simulated locally and no AI is connected yet.
> The steps below set up the working foundation.

1. Install Node.js 18+.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the example config (needed later for AI; optional for the bare server):
   ```bash
   copy .env.example .env   # Windows
   ```
   Add your `GEMINI_API_KEY` in `.env` when AI work begins. Never commit `.env`.
4. Start the server:
   ```bash
   npm start        # or: npm run dev  (auto-restarts on file changes)
   ```
5. Open `http://localhost:3000` (landing page),
   `http://localhost:3000/arena.html` (Argument Arena prototype), and
   `http://localhost:3000/api/health` (health check).

> The pages also render when opened directly from disk (the status reads
> "Local preview"), but run the Express server for the health check and the
> intended setup.

## Development Status

- **Phase:** Phase 2 — Argument Arena UI (simulated prototype) **complete and
  verified**; awaiting approval to start Phase 3.
- **Completed:** documentation, folder scaffolding, npm setup (Express + dotenv),
  running Express server, `GET /api/health`, a responsive dark landing page, and
  an Argument Arena UI (session panel, conversation log, composer with limits,
  structured simulated replies, typing state, reset). All simulated replies are
  clearly labelled; nothing claims real AI processing.
- **Not started:** Gemini integration, real debate engine, session store, final
  report, concessions, automated test suite.
- See `context.md` for the exact current state and next steps.
