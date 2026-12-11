const conversation = document.querySelector("#conversation");
const messages = document.querySelector("#messages");
const emptyState = document.querySelector("#empty-state");
const composer = document.querySelector("#composer");
const input = document.querySelector("#argument-input");
const submitButton = document.querySelector("#submit-argument");
const charCount = document.querySelector("#char-count");
const errorEl = document.querySelector("#composer-error");
const sessionTitle = document.querySelector("#session-title");
const sessionStatus = document.querySelector("#session-status");
const roundCount = document.querySelector("#round-count");
const sideRounds = document.querySelector("#side-rounds");
const resetButtons = document.querySelectorAll("[data-reset]");

const MAX_LENGTH = 600;
const MIN_LENGTH = 3;
const TITLE_LIMIT = 52;

const state = {
  rounds: 0,
  processing: false,
  titleSet: false,
  session: 0,
};

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function updateRoundMeta() {
  if (roundCount) {
    roundCount.textContent = String(state.rounds + 1);
  }
  if (sideRounds) {
    sideRounds.textContent = String(state.rounds);
  }
}

function setSessionStatus(text) {
  if (sessionStatus) {
    sessionStatus.textContent = text;
  }
}

function updateCharCount() {
  if (charCount && input) {
    charCount.textContent = `${input.value.length} / ${MAX_LENGTH}`;
  }
}

function clearError() {
  if (!errorEl) {
    return;
  }
  errorEl.hidden = true;
  errorEl.textContent = "";
}

function showError(message) {
  if (!errorEl) {
    return;
  }
  errorEl.textContent = message;
  errorEl.hidden = false;
}

function scrollToLatest() {
  if (conversation) {
    conversation.scrollTop = conversation.scrollHeight;
  }
}

function refreshSubmitState() {
  if (!submitButton || state.processing) {
    return;
  }
  submitButton.disabled = input ? input.value.trim().length === 0 : true;
}

function setProcessing(isProcessing) {
  state.processing = isProcessing;

  if (input) {
    input.disabled = isProcessing;
  }

  if (submitButton) {
    submitButton.disabled =
      isProcessing || (input ? input.value.trim().length === 0 : true);
    submitButton.textContent = isProcessing ? "Considering…" : "Submit argument";
  }

  if (conversation) {
    conversation.setAttribute("aria-busy", String(isProcessing));
  }
}

function showConversation() {
  if (emptyState) {
    emptyState.hidden = true;
  }
}

function appendUserMessage(text) {
  showConversation();
  if (!messages) {
    return;
  }

  const card = createElement("article", "turn-card user-turn");
  const head = createElement("div", "turn-head");
  head.append(createElement("span", "role-label", "You"));
  head.append(createElement("span", "turn-badge", "Your argument"));

  card.append(head, createElement("p", "turn-text", text));
  messages.append(card);
  scrollToLatest();
}

function appendTyping() {
  showConversation();
  if (!messages) {
    return null;
  }

  const card = createElement("article", "response-card typing-card");
  const head = createElement("div", "response-head");
  head.append(createElement("span", "role-label advocate-role", "Advocate"));
  head.append(createElement("span", "proto-badge", "Simulated"));

  const dots = createElement("div", "typing");
  for (let i = 0; i < 3; i += 1) {
    dots.append(createElement("span", "typing-dot"));
  }

  card.append(
    head,
    dots,
    createElement("p", "typing-label", "Drafting a simulated response…")
  );
  messages.append(card);
  scrollToLatest();
  return card;
}

function buildSection(tone, label, items, options) {
  const opts = options || {};
  const section = createElement(
    "section",
    `resp-section tone-${tone}${opts.question ? " resp-question" : ""}`
  );

  const heading = createElement("p", "resp-label");
  heading.append(createElement("span", "resp-dot"));
  heading.append(document.createTextNode(label));
  section.append(heading);

  const body = createElement("div", "resp-body");
  if (opts.list) {
    const list = document.createElement("ul");
    items.forEach((item) => list.append(createElement("li", undefined, item)));
    body.append(list);
  } else {
    body.append(createElement("p", undefined, items[0]));
  }

  section.append(body);
  return section;
}

function appendResponse(response) {
  showConversation();
  if (!messages) {
    return;
  }

  const card = createElement("article", "response-card");
  const head = createElement("div", "response-head");
  head.append(createElement("span", "role-label advocate-role", "Advocate"));
  head.append(createElement("span", "proto-badge", "Simulated response · Prototype"));

  card.append(head);
  card.append(
    buildSection("crimson", "Counterargument", [response.counterargument], {})
  );
  card.append(
    buildSection("blue", "Challenged assumptions", response.assumptions, {
      list: true,
    })
  );
  card.append(
    buildSection("crimson", "Potential logical weaknesses", response.weaknesses, {
      list: true,
    })
  );
  card.append(
    buildSection("blue", "Socratic question", [response.question], {
      question: true,
    })
  );
  card.append(
    createElement(
      "p",
      "response-foot",
      "Prototype response generated from local templates — no AI model was used."
    )
  );

  messages.append(card);
  scrollToLatest();
}

function shorten(text, limit) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= limit) {
    return clean;
  }
  return `${clean.slice(0, limit).trimEnd()}…`;
}

function buildCounter(quote, absolute) {
  if (absolute) {
    return `“${quote}” is a strong claim, and strong claims need strong evidence. A single team, season, or task type that contradicts the blanket version would undermine it. To hold, the point has to survive across different contexts — not just the cases you have seen.`;
  }
  return `“${quote}” may be true in some cases, but the leap to a general conclusion is where it gets fragile. What specifically connects your evidence to the wider claim? Without that link, the argument asks the reader to fill in the gaps for you.`;
}

function buildQuestion(absolute, normative) {
  if (normative) {
    return "If the opposite approach produced the same outcome, would your argument still hold — and what evidence would settle it?";
  }
  if (absolute) {
    return "What single piece of real-world evidence would be enough to prove your absolute claim wrong, and have you checked whether it already exists?";
  }
  return "What is the strongest piece of evidence against your position, and how does your argument account for it?";
}

function buildResponse(userText) {
  const text = userText.trim();
  const lower = text.toLowerCase();
  const quote = shorten(text, 90);
  const absolute = /\b(always|never|everyone|everybody|no one|nobody|all|none)\b/.test(
    lower
  );
  const normative = /\b(should|must|ought|need to)\b/.test(lower);
  const numeric = /\d|%|percent/.test(lower);

  const assumptions = [];
  assumptions.push(
    absolute
      ? "That the claim holds universally — words like “always” or “everyone” leave little room for exceptions."
      : "That your evidence generalizes beyond the specific case you have in mind."
  );
  if (normative) {
    assumptions.push(
      "That the value behind “should” or “must” is shared — a preference is treated as obvious."
    );
  }
  if (numeric) {
    assumptions.push(
      "That the figures are current, representative, and measured the same way across cases."
    );
  }
  if (!normative && !numeric) {
    assumptions.push(
      "That the key terms are defined clearly enough to test — what exactly counts, and for whom?"
    );
  }

  const weaknesses = [];
  weaknesses.push(
    absolute
      ? "The absolute wording makes the claim easy to falsify with a single realistic counterexample."
      : "The argument leans on an implied generalization without showing the evidence that links it to the conclusion."
  );
  weaknesses.push(
    "Alternative explanations are not ruled out — context or correlation could produce the same outcome."
  );
  if (numeric) {
    weaknesses.push(
      "Numbers are asserted without a clear source, timeframe, or comparison baseline."
    );
  }

  return {
    counterargument: buildCounter(quote, absolute),
    assumptions: assumptions.slice(0, 3),
    weaknesses: weaknesses.slice(0, 3),
    question: buildQuestion(absolute, normative),
  };
}

function autoGrow() {
  if (!input) {
    return;
  }
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
}

async function handleSubmit(event) {
  event.preventDefault();

  if (state.processing || !input) {
    return;
  }

  clearError();
  const text = input.value.trim();

  if (text.length < MIN_LENGTH) {
    showError("Add a little more to your argument (at least 3 characters).");
    input.focus();
    return;
  }

  if (text.length > MAX_LENGTH) {
    showError(`Keep your argument under ${MAX_LENGTH} characters.`);
    return;
  }

  const sessionAtSubmit = state.session;
  appendUserMessage(text);

  if (!state.titleSet && sessionTitle) {
    sessionTitle.textContent = shorten(text, TITLE_LIMIT);
    state.titleSet = true;
  }

  state.rounds += 1;
  updateRoundMeta();
  setSessionStatus("Advocate is responding…");

  input.value = "";
  input.style.height = "auto";
  updateCharCount();
  setProcessing(true);

  const typing = appendTyping();
  const delay = 850 + Math.min(700, text.length * 4);
  await wait(delay);

  if (sessionAtSubmit !== state.session) {
    if (typing) {
      typing.remove();
    }
    return;
  }

  if (typing) {
    typing.remove();
  }

  appendResponse(buildResponse(text));
  setProcessing(false);
  setSessionStatus("Awaiting your next argument");
  refreshSubmitState();

  if (input) {
    input.focus();
  }
}

function resetSession() {
  state.session += 1;
  state.rounds = 0;
  state.processing = false;
  state.titleSet = false;

  if (messages) {
    messages.replaceChildren();
  }
  if (emptyState) {
    emptyState.hidden = false;
  }
  if (sessionTitle) {
    sessionTitle.textContent = "New Debate Session";
  }
  setSessionStatus("Awaiting your argument");
  updateRoundMeta();

  if (input) {
    input.value = "";
    input.style.height = "auto";
    input.disabled = false;
  }
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Submit argument";
  }
  if (conversation) {
    conversation.scrollTop = 0;
    conversation.setAttribute("aria-busy", "false");
  }

  updateCharCount();
  clearError();
  if (input) {
    input.focus();
  }
  showToast("Session reset — prototype conversation cleared.");
}

if (input) {
  input.addEventListener("input", () => {
    updateCharCount();
    autoGrow();
    clearError();
    refreshSubmitState();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!state.processing && input.value.trim().length > 0 && composer) {
        composer.requestSubmit();
      }
    }
  });
}

if (composer) {
  composer.addEventListener("submit", handleSubmit);
}

resetButtons.forEach((button) => {
  button.addEventListener("click", resetSession);
});

updateRoundMeta();
updateCharCount();
refreshSubmitState();
