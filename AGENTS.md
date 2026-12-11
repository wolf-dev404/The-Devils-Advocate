# AGENTS.md — Permanent Instructions for Coding Agents

This file is read at the start of every coding session. These rules are permanent unless the team explicitly changes them.

---

## 1. Project Overview

**The Devil's Advocate** — *"An AI That Refuses to Agree."*

An AI-powered debate partner that challenges a user's opinions. It identifies hidden assumptions, detects weaknesses in reasoning, generates relevant counterarguments, asks Socratic questions, and concedes when an argument is genuinely convincing.

This is an **AI-powered application**, NOT a project that trains a new LLM from scratch.

**Team:** Swastik Bhattacharya and Ujjayati Sikder (two-member student team).

**Experience level:** Basic HTML/CSS/JS; beginner Node.js, Express.js, and AI API integration; learning Git/GitHub. All explanations and code must be **beginner-friendly**.

---

## 2. Technology Stack

Approved and fixed for the MVP:

- **Frontend:** HTML, CSS, Vanilla JavaScript (served as static files by Express).
- **Backend:** Node.js + Express.js.
- **AI:** Gemini API as the initial provider, integrated **modularly** so it can be swapped later.
- **Config/secrets:** Environment variables via `.env` (never committed).
- **Storage:** In-memory, properly isolated per-session storage. **No database** in the MVP.

**Do NOT introduce** React, Python, TensorFlow, PyTorch, MongoDB, authentication, payment gateways, or any other major technology **without explaining why it is necessary and getting the team's approval first.**

---

## 3. Coding Conventions

- Use **simple, readable code** over clever abstractions. Optimize for a beginner being able to read and explain it.
- Prefer small functions with clear names. One responsibility per file.
- Use `const`/`let` (never `var`). Use modern JavaScript.
- Use **ES modules** (`import`/`export`) consistently on the backend.
- Keep route handlers thin; put logic in `server/services/`.
- Keep AI provider calls behind an adapter in `server/ai/` — never call the Gemini API directly from a route.
- Do **not** add comments unless they clarify a non-obvious decision. Code should be self-explanatory.
- Avoid adding npm packages. If a package is genuinely needed, explain why first.
- Match the style of surrounding files once code exists. Do not reformat unrelated code.

---

## 4. Beginner-Friendly Explanation Requirement

After creating or changing significant code, explain in plain language:

- What the file/code does and why it exists.
- Any new concept or package used, in one or two simple sentences.
- How to run or test the change.

Assume the reader knows basic JS but is new to Express and AI APIs.

---

## 5. Architecture Boundaries

Keep these layers separate and do not let responsibilities leak:

- **`public/`** — static frontend only (HTML/CSS/JS). **No secrets, no API keys, no direct AI provider calls here.**
- **`server/routes/`** — HTTP endpoints. Validate input, call services, return responses. No business logic or AI calls.
- **`server/services/`** — business logic: debate orchestration, prompt building, report assembly.
- **`server/ai/`** — AI provider adapter(s). All provider-specific code lives here. This is the only place that talks to Gemini (or future providers).
- **`server/sessions/`** — in-memory session store. Each debate session must be isolated so one user's context never leaks into another's.
- **`docs/`** — architecture and development history.

**The browser must never see the API key.** All AI calls happen server-side.

---

## 6. Security Rules

- **Never** put API keys or secrets in frontend code, committed files, logs, or the repo.
- Keep secrets in `.env`; `.env` is listed in `.gitignore`. Only `.env.example` (placeholders) is committed.
- Validate and limit all user input on the server (length limits, type checks).
- Never log secrets or raw API keys, even on errors.
- Do not echo provider error payloads verbatim to the client if they may contain sensitive data.
- Do not enable CORS broadly or expose debug endpoints in a way that leaks internals.

---

## 7. Testing Requirements

- Run relevant tests after any change. **Never fabricate test results.** Report failures honestly.
- Since there is no test framework chosen yet: at minimum, **manually verify** the app starts and the affected endpoint/page behaves correctly, and record exact commands + observed results in `context.md` and `docs/development-log.md`.
- When a test framework is introduced, define its run command here and in `context.md`.
- A change is not "done" until it has been verified or the lack of verification is explicitly stated.

---

## 8. Git Safety Rules

- Inspect `git status`, `git diff`, and recent log **before** staging or committing.
- **Never** commit API keys, `.env`, or sensitive data.
- **Never** force-push or overwrite remote history.
- **Never** push automatically. Commit/push only after verification **and explicit approval**.
- Keep commits focused and their messages clear. Update documentation in the **same phase** as the related implementation.
- Do not `git init`, create remotes, or alter git config without the team's approval.

---

## 9. Mandatory Context-Documentation Updates

- **At the start of every session:** read `AGENTS.md` and `context.md`, then inspect the actual code before changing anything. **Never assume a feature exists just because a document says so — verify the files.**
- Continue from the exact **next step** recorded in `context.md`. Do not restart or recreate completed work without a reason.
- **Update `context.md` after every meaningful milestone**, including: current phase, current task, progress, completed/in-progress/pending features, commands, test results, known issues, and **exact next steps**.
- **Update `docs/development-log.md`** with a dated entry when meaningful changes occur.
- The goal: a fresh session must be able to understand the current state and know exactly what to do next.

---

## 10. Development Discipline

- Work **phase by phase**. Do not jump ahead or implement everything at once.
- Explain the purpose of every new file and dependency.
- Ask before introducing major technologies or changing architecture.
- If documentation and reality disagree, **fix the documentation** to match the real state — never invent progress.
