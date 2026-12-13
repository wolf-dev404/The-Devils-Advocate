/* ===========================================
   Chat page logic
   - Connects existing chat UI to backend (/api/chat)
   - Stores local conversation history in localStorage
   - Supports explicit conversation evaluation (/api/evaluate)
   =========================================== */
(() => {
  "use strict";

  const STORAGE_KEY = "da-conversations-v1";
  const ACTIVE_KEY = "da-active-conversation-v1";

  const messageList = document.getElementById("message-list");
  const welcomeState = document.getElementById("welcome-state");
  const historyList = document.getElementById("history-list");
  const historyEmpty = document.getElementById("history-empty");
  const searchInput = document.getElementById("conversation-search");
  const chatTitle = document.getElementById("chat-title");
  const input = document.getElementById("message-input");
  const sendBtn = document.getElementById("send-btn");
  const charCount = document.getElementById("char-count");
  const chatBody = document.getElementById("chat-body");
  const newChatBtn = document.getElementById("new-chat-btn");
  const topbarNewChat = document.getElementById("topbar-new-chat");
  const clearBtn = document.getElementById("clear-conversation-btn");
  const sidebar = document.getElementById("sidebar");
  const sidebarToggle = document.getElementById("sidebar-toggle");
  const sidebarClose = document.getElementById("sidebar-close");
  const sidebarOverlay = document.getElementById("sidebar-overlay");
  const statusDot = document.getElementById("chat-status-dot");
  const statusText = document.getElementById("chat-status-text");
  const evaluateBtn = document.getElementById("evaluate-btn");
  const reportPanel = document.getElementById("insights-panel");
  const reportBody = document.getElementById("insights-body");
  const reportMeta = document.getElementById("insights-meta");
  const reportCloseBtn = document.getElementById("insights-close");
  const reportRefreshBtn = document.getElementById("insights-refresh");

  if (!messageList || !input || !sendBtn) return;

  let conversations = loadConversations();
  let activeId = loadActiveId();
  let isSending = false;
  let isEvaluating = false;

  function uid() {
    return "c_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8);
  }

  function normalizeConversation(raw) {
    const c = raw && typeof raw === "object" ? raw : {};
    return {
      id: typeof c.id === "string" ? c.id : uid(),
      title: typeof c.title === "string" && c.title.trim() ? c.title : "New conversation",
      createdAt: typeof c.createdAt === "string" ? c.createdAt : new Date().toISOString(),
      updatedAt: typeof c.updatedAt === "string" ? c.updatedAt : new Date().toISOString(),
      serverSessionId: typeof c.serverSessionId === "string" && c.serverSessionId.trim() ? c.serverSessionId : null,
      evaluation: c.evaluation && typeof c.evaluation === "object" ? c.evaluation : null,
      messages: Array.isArray(c.messages)
        ? c.messages
            .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
            .map((m) => ({
              role: m.role,
              content: m.content,
              createdAt: typeof m.createdAt === "string" ? m.createdAt : new Date().toISOString(),
            }))
        : [],
    };
  }

  function loadConversations() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(normalizeConversation);
    } catch (_) {
      return [];
    }
  }

  function saveConversations() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }
  function loadActiveId() { return localStorage.getItem(ACTIVE_KEY) || ""; }
  function saveActiveId(id) { localStorage.setItem(ACTIVE_KEY, id || ""); }
  function getActive() { return conversations.find((c) => c.id === activeId) || null; }

  function ensureActiveConversation() {
    let convo = getActive();
    if (convo) return convo;
    convo = normalizeConversation({ id: uid(), title: "New conversation", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [] });
    conversations.unshift(convo);
    activeId = convo.id;
    saveActiveId(activeId);
    saveConversations();
    return convo;
  }

  function formatTime(iso) {
    try { return new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); } catch (_) { return ""; }
  }
  function formatDate(iso) {
    try {
      const d = new Date(iso);
      const now = new Date();
      if (d.toDateString() === now.toDateString()) return formatTime(iso);
      return d.toLocaleDateString([], { month: "short", day: "numeric" });
    } catch (_) { return ""; }
  }
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function renderMarkdownLite(text) {
    const escaped = escapeHtml(text);
    const parts = escaped.split(/\n{2,}/).map((p) => "<p>" + p.replace(/\n/g, "<br />") + "</p>");
    return parts.join("");
  }
  function titleFromText(text) {
    const clean = String(text).replace(/\s+/g, " ").trim();
    if (!clean) return "New conversation";
    return clean.length > 42 ? clean.slice(0, 42).trim() + "..." : clean;
  }
  function scrollToBottom(smooth) {
    const behavior = smooth ? "smooth" : "auto";
    requestAnimationFrame(() => { chatBody.scrollTo({ top: chatBody.scrollHeight, behavior }); });
  }

  function hasEnoughForEvaluation(convo) {
    if (!convo || !Array.isArray(convo.messages)) return false;
    const userCount = convo.messages.filter((m) => m.role === "user" && m.content.trim()).length;
    const assistantCount = convo.messages.filter((m) => m.role === "assistant" && m.content.trim()).length;
    return userCount >= 1 && assistantCount >= 1;
  }

  function updateComposerState() {
    const value = input.value;
    const len = value.length;
    charCount.textContent = len + " / 2000";
    const hasText = value.trim().length > 0;
    sendBtn.disabled = !hasText || isSending;
    if (evaluateBtn) evaluateBtn.disabled = isEvaluating || isSending || !hasEnoughForEvaluation(getActive());
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 220) + "px";
  }

  function setSendingState(next) {
    isSending = next;
    input.disabled = next;
    sendBtn.disabled = next || input.value.trim().length === 0;
    sendBtn.setAttribute("aria-busy", String(next));
    if (evaluateBtn) evaluateBtn.disabled = next || isEvaluating || !hasEnoughForEvaluation(getActive());
  }

  function setEvaluatingState(next) {
    isEvaluating = next;
    if (evaluateBtn) {
      evaluateBtn.disabled = next || isSending || !hasEnoughForEvaluation(getActive());
      evaluateBtn.setAttribute("aria-busy", String(next));
      evaluateBtn.classList.toggle("is-loading", next);
      const label = evaluateBtn.querySelector(".btn-label");
      if (label) label.textContent = next ? "Evaluating..." : "Conversation insights";
    }
    if (reportRefreshBtn) reportRefreshBtn.disabled = next || isSending;
  }

  function renderMessages() {
    const convo = getActive();
    messageList.innerHTML = "";
    if (!convo || convo.messages.length === 0) {
      welcomeState.style.display = "block";
      chatTitle.textContent = convo ? convo.title : "New conversation";
      renderEvaluation();
      updateComposerState();
      return;
    }
    welcomeState.style.display = "none";
    chatTitle.textContent = convo.title;
    convo.messages.forEach((msg) => { messageList.appendChild(buildMessageEl(msg, false)); });
    renderEvaluation();
    scrollToBottom(false);
    updateComposerState();
  }

  function buildMessageEl(msg, animate) {
    const article = document.createElement("article");
    article.className = "message message--" + msg.role;
    if (!animate) article.style.animation = "none";

    const avatar = document.createElement("div");
    avatar.className = "message__avatar message__avatar--" + (msg.role === "user" ? "user" : "ai");
    if (msg.role === "user") {
      avatar.textContent = "Y";
      avatar.setAttribute("aria-hidden", "true");
    } else {
      avatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5 21.5 20H2.5L12 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 8.5 16.5 17H7.5L12 8.5Z" fill="currentColor" opacity=".7"/></svg>';
    }

    const content = document.createElement("div");
    content.className = "message__content";
    const top = document.createElement("div");
    top.className = "message__top";
    const name = document.createElement("span");
    name.className = "message__name";
    name.textContent = msg.role === "user" ? "You" : "Devil's Advocate";
    const time = document.createElement("span");
    time.className = "message__time";
    time.textContent = formatTime(msg.createdAt);
    top.append(name, time);

    const body = document.createElement("div");
    body.className = "message__body";
    body.innerHTML = renderMarkdownLite(msg.content);
    content.append(top, body);

    if (msg.role === "assistant" && msg.content) {
      const actions = document.createElement("div");
      actions.className = "message__actions";
      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "msg-action";
      copyBtn.setAttribute("aria-label", "Copy response");
      copyBtn.setAttribute("title", "Copy");
      copyBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="9" width="10" height="10" rx="2" stroke="currentColor" stroke-width="1.7"/><path d="M7 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1" stroke="currentColor" stroke-width="1.7"/></svg>';
      copyBtn.addEventListener("click", () => window.DA.copyText(msg.content));
      actions.appendChild(copyBtn);
      content.appendChild(actions);
    }

    article.append(avatar, content);
    return article;
  }

  function renderHistory() {
    const query = (searchInput?.value || "").trim().toLowerCase();
    historyList.innerHTML = "";
    const visible = conversations.filter((c) => {
      if (!query) return true;
      const inTitle = c.title.toLowerCase().includes(query);
      const inMessages = c.messages.some((m) => m.content.toLowerCase().includes(query));
      return inTitle || inMessages;
    });

    if (visible.length === 0) {
      historyEmpty.classList.add("is-visible");
      historyEmpty.textContent = query ? "No matching conversations." : "No conversations yet.";
    } else {
      historyEmpty.classList.remove("is-visible");
    }

    visible.forEach((convo) => {
      const item = document.createElement("div");
      item.className = "history-item" + (convo.id === activeId ? " is-active" : "");
      item.setAttribute("role", "listitem");

      const main = document.createElement("button");
      main.type = "button";
      main.className = "history-item__main";
      main.addEventListener("click", () => openConversation(convo.id));

      const title = document.createElement("span");
      title.className = "history-item__title";
      title.textContent = convo.title;

      const meta = document.createElement("span");
      meta.className = "history-item__meta";
      const count = convo.messages.length;
      meta.textContent = formatDate(convo.updatedAt) + (count ? " · " + count + " msg" : "");
      main.append(title, meta);

      const del = document.createElement("button");
      del.type = "button";
      del.className = "history-item__delete";
      del.setAttribute("aria-label", "Delete conversation");
      del.setAttribute("title", "Delete");
      del.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
      del.addEventListener("click", (e) => { e.stopPropagation(); deleteConversation(convo.id); });

      item.append(main, del);
      historyList.appendChild(item);
    });
  }
  function openConversation(id) {
    activeId = id;
    saveActiveId(activeId);
    renderMessages();
    renderHistory();
    closeSidebar();
    input.focus();
  }

  function createNewChat() {
    const convo = normalizeConversation({ id: uid(), title: "New conversation", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [] });
    conversations.unshift(convo);
    activeId = convo.id;
    saveActiveId(activeId);
    saveConversations();
    renderMessages();
    renderHistory();
    closeSidebar();
    hideReportPanel();
    input.focus();
  }

  function deleteConversation(id) {
    const wasActive = id === activeId;
    conversations = conversations.filter((c) => c.id !== id);
    if (wasActive) {
      activeId = conversations.length ? conversations[0].id : "";
      saveActiveId(activeId);
    }
    saveConversations();
    if (!getActive()) ensureActiveConversation();
    renderMessages();
    renderHistory();
    window.DA.showToast("Conversation deleted");
  }

  function clearCurrentConversation() {
    const convo = getActive();
    if (!convo) { window.DA.showToast("Nothing to clear"); return; }
    if (convo.messages.length === 0) { window.DA.showToast("Conversation is already empty"); return; }
    const ok = window.confirm("Clear all messages in this conversation?");
    if (!ok) return;
    convo.messages = [];
    convo.updatedAt = new Date().toISOString();
    convo.title = "New conversation";
    convo.serverSessionId = null;
    convo.evaluation = null;
    saveConversations();
    hideReportPanel();
    renderMessages();
    renderHistory();
    window.DA.showToast("Conversation cleared");
  }

  function showTypingIndicator() {
    const wrap = document.createElement("article");
    wrap.className = "message message--assistant";
    wrap.id = "typing-message";
    const avatar = document.createElement("div");
    avatar.className = "message__avatar message__avatar--ai";
    avatar.innerHTML = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5 21.5 20H2.5L12 2.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 8.5 16.5 17H7.5L12 8.5Z" fill="currentColor" opacity=".7"/></svg>';
    const content = document.createElement("div");
    content.className = "message__content";
    const top = document.createElement("div");
    top.className = "message__top";
    const name = document.createElement("span");
    name.className = "message__name";
    name.textContent = "Devil's Advocate";
    top.appendChild(name);
    const indicator = document.createElement("div");
    indicator.className = "typing-indicator";
    indicator.setAttribute("aria-label", "Thinking");
    indicator.innerHTML = "<span></span><span></span><span></span>";
    const label = document.createElement("p");
    label.className = "typing-label";
    label.textContent = "Thinking...";
    content.append(top, indicator, label);
    wrap.append(avatar, content);
    messageList.appendChild(wrap);
    scrollToBottom(true);
  }
  function removeTypingIndicator() { const el = document.getElementById("typing-message"); if (el) el.remove(); }

  function readableError(data, fallback) {
    if (!data || typeof data !== "object") return fallback;
    const source = data.error != null ? data.error : data.message;
    const message = typeof source === "string"
      ? source
      : source && typeof source === "object"
        ? source.message || source.error || source.msg
        : "";
    return typeof message === "string" && message.trim() ? message.trim() : fallback;
  }

  function safeErrorMessage(error, fallback) {
    const message = error && typeof error.message === "string" ? error.message.trim() : "";
    return message && message !== "[object Object]" ? message : fallback;
  }

  async function apiRequest(url, payload) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(payload || {}),
    });
    let data = null;
    try { data = await response.json(); } catch (_) { data = null; }
    if (!response.ok) {
      const err = new Error(readableError(data, "The request could not be completed."));
      err.status = response.status;
      err.code = data && data.code;
      throw err;
    }
    return data || {};
  }

  function buildRestoreHistory(convo, pendingUserText) {
    if (!convo || !Array.isArray(convo.messages)) return [];
    const messages = convo.messages
      .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .map((m) => ({ role: m.role, content: m.content }));

    // The pending user message was already added to local UI state before the request.
    // Exclude it from restore so the normal /api/chat call can append it once.
    if (pendingUserText && messages.length > 0) {
      const last = messages[messages.length - 1];
      if (last.role === "user" && last.content === pendingUserText) {
        messages.pop();
      }
    }

    return messages.slice(-20);
  }

  async function restoreServerSession(convo, pendingUserText) {
    if (!convo || !convo.serverSessionId) return false;
    const history = buildRestoreHistory(convo, pendingUserText);
    if (history.length === 0) return false;
    await apiRequest("/api/chat/session/restore", {
      sessionId: convo.serverSessionId,
      messages: history,
    });
    return true;
  }

  async function requestAssistantReply(convo, text, retryOnSessionLoss) {
    const payload = { message: text };
    if (convo.serverSessionId) payload.sessionId = convo.serverSessionId;
    try {
      return await apiRequest("/api/chat", payload);
    } catch (error) {
      if (retryOnSessionLoss && error && error.status === 404 && error.code === "SESSION_NOT_FOUND") {
        const missingSessionId = convo.serverSessionId;
        try {
          const restored = await restoreServerSession(convo, text);
          if (restored) {
            // Session was rebuilt from prior messages; send only the latest message once.
            return await apiRequest("/api/chat", { sessionId: missingSessionId, message: text });
          }
        } catch (restoreError) {
          const err = new Error(
            "Could not restore the previous conversation context. " + safeErrorMessage(restoreError, "Please try again.")
          );
          err.code = restoreError?.code || "SESSION_RESTORE_FAILED";
          err.status = restoreError?.status;
          throw err;
        }

        // No restorable history existed; start a fresh server session for this chat.
        convo.serverSessionId = null;
        saveConversations();
        return requestAssistantReply(convo, text, false);
      }
      throw error;
    }
  }

  async function handleSend(forcedText) {
    const text = (forcedText != null ? forcedText : input.value).trim();
    if (!text || isSending) return;
    const convo = ensureActiveConversation();
    const convoId = convo.id;
    setSendingState(true);

    const userMsg = { role: "user", content: text, createdAt: new Date().toISOString() };
    convo.messages.push(userMsg);
    if (convo.messages.filter((m) => m.role === "user").length === 1) convo.title = titleFromText(text);
    convo.updatedAt = new Date().toISOString();
    saveConversations();

    welcomeState.style.display = "none";
    messageList.appendChild(buildMessageEl(userMsg, true));
    input.value = "";
    updateComposerState();
    renderHistory();
    chatTitle.textContent = convo.title;
    scrollToBottom(true);
    showTypingIndicator();

    try {
      const data = await requestAssistantReply(convo, text, true);
      const target = conversations.find((c) => c.id === convoId) || convo;
      if (data.sessionId) target.serverSessionId = data.sessionId;
      const replyText = typeof data.reply === "string" && data.reply.trim()
        ? data.reply
        : "I couldn't generate a response this time. Please try again.";
      const assistantMsg = { role: "assistant", content: replyText, createdAt: new Date().toISOString() };
      target.messages.push(assistantMsg);
      target.updatedAt = new Date().toISOString();
      saveConversations();

      if (activeId === target.id) {
        removeTypingIndicator();
        messageList.appendChild(buildMessageEl(assistantMsg, true));
        chatTitle.textContent = target.title;
        scrollToBottom(true);
      }
      renderHistory();
      updateComposerState();
    } catch (error) {
      removeTypingIndicator();
      const message = safeErrorMessage(error, "Something went wrong. Please try again.");
      window.DA.showToast(message);
      if (activeId === convoId) {
        const target = conversations.find((c) => c.id === convoId) || convo;
        const last = target.messages[target.messages.length - 1];
        // Avoid duplicating the same local error notice if a retry fails the same way.
        if (!(last && last.role === "assistant" && last.content === message + " You can try sending your message again.")) {
          const errMsg = { role: "assistant", content: message + " You can try sending your message again.", createdAt: new Date().toISOString() };
          target.messages.push(errMsg);
          target.updatedAt = new Date().toISOString();
          saveConversations();
          messageList.appendChild(buildMessageEl(errMsg, true));
          renderHistory();
          scrollToBottom(true);
        }
      }
    } finally {
      setSendingState(false);
      updateComposerState();
      input.focus();
    }
  }
  function hideReportPanel() {
    if (!reportPanel) return;
    reportPanel.hidden = true;
    reportPanel.classList.remove("is-visible");
  }

  function showReportPanel() {
    if (!reportPanel) return;
    reportPanel.hidden = false;
    reportPanel.classList.add("is-visible");
  }

  function formatReportTime(iso) {
    try { return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }); }
    catch (_) { return ""; }
  }

  function makeSection(title, tone, innerHtml) {
    const section = document.createElement("section");
    section.className = "insight-card insight-card--" + tone;
    const h = document.createElement("h3");
    h.className = "insight-card__title";
    h.textContent = title;
    const body = document.createElement("div");
    body.className = "insight-card__body";
    body.innerHTML = innerHtml;
    section.append(h, body);
    return section;
  }

  function renderList(items, renderItem, emptyText) {
    if (!Array.isArray(items) || items.length === 0) {
      return "<p class=\"insight-empty\">" + escapeHtml(emptyText) + "</p>";
    }
    return "<ul class=\"insight-list\">" + items.map(renderItem).join("") + "</ul>";
  }

  function renderEvaluation() {
    if (!reportPanel || !reportBody) return;
    const convo = getActive();
    const evaluation = convo && convo.evaluation ? convo.evaluation : null;
    if (!evaluation) {
      reportBody.innerHTML = "";
      if (reportMeta) reportMeta.textContent = "";
      return;
    }
    showReportPanel();
    const ev = evaluation.evaluation || {};
    if (reportMeta) {
      const when = evaluation.evaluatedAt ? formatReportTime(evaluation.evaluatedAt) : "";
      const count = typeof evaluation.messageCount === "number" ? evaluation.messageCount : null;
      reportMeta.textContent = [when ? "Generated " + when : "", count ? count + " messages reviewed" : ""].filter(Boolean).join(" · ");
    }

    reportBody.innerHTML = "";
    const grid = document.createElement("div");
    grid.className = "insights-grid";

    const strongest = ev.strongest_argument || {};
    grid.appendChild(makeSection(
      "Strongest point",
      "strong",
      "<p class=\"insight-lead\">" + escapeHtml(strongest.content || "Insufficient evidence from the conversation.") + "</p>" +
      "<p><span class=\"insight-label\">Why it stands out:</span> " + escapeHtml(strongest.reason || "Insufficient evidence from the conversation.") + "</p>" +
      "<p class=\"insight-muted\"><span class=\"insight-label\">Evidence from conversation:</span> " + escapeHtml(strongest.evidence_basis || "Insufficient evidence from the conversation.") + "</p>"
    ));

    const weakest = ev.weakest_argument || {};
    grid.appendChild(makeSection(
      "Weakest point",
      "weak",
      "<p class=\"insight-lead\">" + escapeHtml(weakest.content || "Insufficient evidence from the conversation.") + "</p>" +
      "<p><span class=\"insight-label\">Why it is weaker:</span> " + escapeHtml(weakest.reason || "Insufficient evidence from the conversation.") + "</p>" +
      "<p class=\"insight-muted\"><span class=\"insight-label\">Evidence from conversation:</span> " + escapeHtml(weakest.evidence_basis || "Insufficient evidence from the conversation.") + "</p>"
    ));

    grid.appendChild(makeSection(
      "Unsupported assumptions",
      "assumption",
      renderList(ev.unsupported_assumptions, (item) =>
        "<li><p class=\"insight-lead\">" + escapeHtml(item.assumption || "") + "</p><p class=\"insight-muted\">" + escapeHtml(item.why_unsupported || "") + "</p></li>",
        "No unsupported assumptions were clearly identified from the conversation.")
    ));

    grid.appendChild(makeSection(
      "AI concessions",
      "concession",
      renderList(ev.ai_concessions, (item) =>
        "<li><p class=\"insight-lead\">" + escapeHtml(item.point || "") + "</p><p>" + escapeHtml(item.context || "") + "</p><p class=\"insight-muted\"><span class=\"insight-label\">Evidence:</span> " + escapeHtml(item.evidence_basis || "Insufficient evidence from the conversation.") + "</p></li>",
        "No clear AI concessions were identified from the conversation.")
    ));

    grid.appendChild(makeSection(
      "How to strengthen the reasoning",
      "improve",
      renderList(ev.improvement_suggestions, (item) =>
        "<li><p class=\"insight-lead\">" + escapeHtml(item.suggestion || "") + "</p><p class=\"insight-muted\">" + escapeHtml(item.rationale || "") + "</p></li>",
        "No specific improvement suggestions were identified.")
    ));

    const finalAssessment = ev.final_assessment || {};
    grid.appendChild(makeSection(
      "Final assessment",
      "final",
      "<p class=\"insight-lead\">" + escapeHtml(finalAssessment.conclusion || "Insufficient evidence from the conversation.") + "</p>" +
      "<p>" + escapeHtml(finalAssessment.reasoning || "Insufficient evidence from the conversation.") + "</p>" +
      "<p class=\"insight-muted\"><span class=\"insight-label\">Confidence note:</span> " + escapeHtml(finalAssessment.confidence_note || "Insufficient evidence from the conversation.") + "</p>"
    ));

    reportBody.appendChild(grid);
  }

  async function handleEvaluate() {
    const convo = getActive();
    if (!convo || isEvaluating || isSending) return;
    if (!hasEnoughForEvaluation(convo)) {
      window.DA.showToast("Exchange a few messages before requesting an evaluation.");
      return;
    }
    if (!convo.serverSessionId) {
      window.DA.showToast("Send a message first so this conversation can be evaluated.");
      return;
    }

    setEvaluatingState(true);
    showReportPanel();
    if (reportBody) reportBody.innerHTML = '<div class="insights-loading"><span class="spinner" aria-hidden="true"></span><p>Reviewing the conversation...</p></div>';
    if (reportMeta) reportMeta.textContent = "This may take a moment.";

    try {
      const data = await apiRequest("/api/evaluate", { sessionId: convo.serverSessionId });
      const target = conversations.find((c) => c.id === convo.id) || convo;
      target.evaluation = data;
      target.updatedAt = new Date().toISOString();
      saveConversations();
      if (activeId === target.id) renderEvaluation();
      window.DA.showToast("Conversation insights ready");
    } catch (error) {
      const message = safeErrorMessage(error, "Could not generate the evaluation.");
      if (reportBody) reportBody.innerHTML = '<div class="insights-error"><p class="insights-error__title">Could not generate insights</p><p>' + escapeHtml(message) + '</p></div>';
      if (reportMeta) reportMeta.textContent = "Try again after another message or two.";
      window.DA.showToast(message);
    } finally {
      setEvaluatingState(false);
      updateComposerState();
    }
  }
  function openSidebar() { sidebar?.classList.add("is-open"); sidebarOverlay?.classList.add("is-visible"); sidebarToggle?.setAttribute("aria-expanded", "true"); }
  function closeSidebar() { sidebar?.classList.remove("is-open"); sidebarOverlay?.classList.remove("is-visible"); sidebarToggle?.setAttribute("aria-expanded", "false"); }

  sidebarToggle?.addEventListener("click", openSidebar);
  sidebarClose?.addEventListener("click", closeSidebar);
  sidebarOverlay?.addEventListener("click", closeSidebar);
  window.addEventListener("resize", () => { if (window.innerWidth > 980) closeSidebar(); });

  sendBtn.addEventListener("click", () => handleSend());
  input.addEventListener("input", updateComposerState);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });

  newChatBtn?.addEventListener("click", createNewChat);
  topbarNewChat?.addEventListener("click", createNewChat);
  clearBtn?.addEventListener("click", clearCurrentConversation);
  searchInput?.addEventListener("input", renderHistory);
  evaluateBtn?.addEventListener("click", handleEvaluate);
  reportRefreshBtn?.addEventListener("click", handleEvaluate);
  reportCloseBtn?.addEventListener("click", hideReportPanel);

  document.querySelectorAll("[data-prompt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-prompt") || "";
      handleSend(prompt);
    });
  });

  function setStatus(state, label) {
    if (!statusDot || !statusText) return;
    statusDot.className = "status-dot status-dot--sm " + state;
    statusText.textContent = label;
  }
  async function checkHealth() {
    if (!statusDot || !statusText) return;
    if (window.location.protocol === "file:") { setStatus("is-local", "Local preview"); return; }
    try {
      const res = await fetch("/api/health", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (data.status === "ok") setStatus("is-online", "Ready");
      else setStatus("is-offline", "Offline");
    } catch (_) { setStatus("is-offline", "Offline"); }
  }
  checkHealth();

  function init() {
    if (!getActive()) {
      if (conversations.length > 0) { activeId = conversations[0].id; saveActiveId(activeId); }
      else { ensureActiveConversation(); }
    }
    renderMessages();
    renderHistory();
    updateComposerState();
  }

  init();
})();
