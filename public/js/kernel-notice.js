/* ===========================================
   THE DEVIL'S ADVOCATE - Kernel 1.0 MVP notice
   Shared across pages. Shows once per tab session.
   =========================================== */
(() => {
  "use strict";

  const STORAGE_KEY = "kernelNoticeDismissed";

  function isDismissed() {
    try {
      return sessionStorage.getItem(STORAGE_KEY) === "true";
    } catch (_) {
      return false;
    }
  }

  function markDismissed() {
    try {
      sessionStorage.setItem(STORAGE_KEY, "true");
    } catch (_) {
      /* sessionStorage unavailable: still allow dismissal for this page */
    }
  }

  if (isDismissed()) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const modal = document.createElement("div");
  modal.className = "kernel-modal";
  modal.id = "kernel-notice";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="kernel-modal__backdrop" data-kernel-close aria-hidden="true"></div>
    <div
      class="kernel-modal__dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kernel-notice-title"
      aria-describedby="kernel-notice-desc"
    >
      <button class="kernel-modal__close" type="button" data-kernel-close aria-label="Close MVP notice">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      </button>
      <span class="kernel-modal__label">
        <span class="kernel-modal__label-dot" aria-hidden="true"></span>
        KERNEL 1.0 · MVP NOTICE
      </span>
      <h2 class="kernel-modal__title" id="kernel-notice-title">A quick note before you begin.</h2>
      <div class="kernel-modal__text" id="kernel-notice-desc">
        <p>This MVP has been developed specifically for Kernel 1.0. Login and signup functionality are not included in the current version, so you can explore and use The Devil's Advocate without creating an account.</p>
        <p>Account functionality is planned for a future release.</p>
      </div>
      <button class="btn btn-primary kernel-modal__cta" type="button" data-kernel-close data-kernel-cta>
        <span>Got it, let's explore</span>
        <svg class="btn__icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    </div>
  `;

  document.body.appendChild(modal);

  let isOpen = false;
  let lastFocused = null;

  function getFocusable() {
    return Array.from(
      modal.querySelectorAll("button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])")
    ).filter((el) => !el.disabled && el.offsetParent !== null);
  }

  function open() {
    lastFocused = document.activeElement;
    isOpen = true;
    modal.hidden = false;
    document.body.classList.add("kernel-modal-open");
    requestAnimationFrame(() => modal.classList.add("is-open"));

    const cta = modal.querySelector("[data-kernel-cta]");
    if (cta) {
      setTimeout(() => cta.focus({ preventScroll: true }), reducedMotion ? 0 : 80);
    }
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    markDismissed();
    modal.classList.remove("is-open");
    document.body.classList.remove("kernel-modal-open");

    const finish = () => {
      modal.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus({ preventScroll: true });
      }
    };

    if (reducedMotion) {
      finish();
    } else {
      setTimeout(finish, 240);
    }
  }

  modal.querySelectorAll("[data-kernel-close]").forEach((el) => {
    el.addEventListener("click", close);
  });

  document.addEventListener("keydown", (e) => {
    if (!isOpen) return;

    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }

    if (e.key === "Tab") {
      const focusable = getFocusable();
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  open();
})();
