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

Planned (none implemented yet):

1. **Argument Arena** — the debate interface.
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

> The backend server and landing page now run (Phase 1 complete). The debate and
> AI features are not built yet; steps below set up the working foundation.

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
5. Open `http://localhost:3000` (landing page) and
   `http://localhost:3000/api/health` (health check).

## Development Status

- **Phase:** Phase 1 — Backend Fundamentals **complete and verified**; awaiting
  approval to start Phase 2.
- **Completed:** documentation, folder scaffolding, npm setup (Express + dotenv),
  running Express server, static landing page, and `GET /api/health`.
- **Not started:** AI integration, debate engine, session store, debate UI, all
  seven MVP debate features, automated tests.
- See `context.md` for the exact current state and next steps.
