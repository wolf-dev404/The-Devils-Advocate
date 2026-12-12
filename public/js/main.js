/* ===========================================
   THE DEVIL'S ADVOCATE - Shared JS
   Theme, navigation, reveals, and small UI helpers.
   No AI calls. No external APIs.
   =========================================== */
(() => {
  "use strict";

  const THEME_KEY = "da-theme";
  const root = document.documentElement;
  const header = document.getElementById("site-header");
  const menuToggle = document.getElementById("menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const themeToggle = document.getElementById("theme-toggle");

  /* ---------- Theme ---------- */
  function getPreferredTheme() {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches
      ? "light"
      : "dark";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      const isLight = theme === "light";
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f7f7f8" : "#090909");
    if (persist) localStorage.setItem(THEME_KEY, theme);
  }

  function toggleTheme(event) {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // A soft circular reveal transition from the toggle position.
    if (!prefersReduced && document.startViewTransition) {
      const x = event?.clientX ?? window.innerWidth / 2;
      const y = event?.clientY ?? 32;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      const transition = document.startViewTransition(() => applyTheme(next, true));
      transition.ready.then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          { duration: 520, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
      return;
    }

    // Fallback: overlay ripple.
    if (!prefersReduced) {
      const overlay = document.createElement("div");
      overlay.className = "theme-ripple";
      const x = event?.clientX ?? window.innerWidth - 60;
      const y = event?.clientY ?? 32;
      overlay.style.setProperty("--tx", x + "px");
      overlay.style.setProperty("--ty", y + "px");
      overlay.style.setProperty("--tr", Math.hypot(window.innerWidth, window.innerHeight) + "px");
      overlay.style.background = next === "light" ? "#f7f7f8" : "#090909";
      document.body.appendChild(overlay);
      requestAnimationFrame(() => overlay.classList.add("is-open"));
      setTimeout(() => {
        applyTheme(next, true);
        overlay.classList.add("is-fade");
        setTimeout(() => overlay.remove(), 360);
      }, 280);
    } else {
      applyTheme(next, true);
    }
  }

  applyTheme(getPreferredTheme(), false);
  themeToggle?.addEventListener("click", toggleTheme);

  /* ---------- Header scroll ---------- */
  function handleScroll() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 10);
  }
  handleScroll();
  window.addEventListener("scroll", handleScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.hidden = !open;
    document.body.classList.toggle("nav-open", open);
  }

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    setMenu(!open);
  });

  mobileNav?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  document.addEventListener("click", (e) => {
    if (!mobileNav || mobileNav.hidden) return;
    if (header && !header.contains(e.target)) setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 820) setMenu(false);
  });

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length > 0) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    } else {
      // Stagger children within the same parent for a nicer entrance.
      const groups = new Map();
      revealItems.forEach((el) => {
        const parent = el.parentElement;
        if (!groups.has(parent)) groups.set(parent, []);
        groups.get(parent).push(el);
      });
      groups.forEach((items) => {
        items.forEach((el, i) => { el.style.transitionDelay = Math.min(i * 80, 320) + "ms"; });
      });

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- Hero 3D tilt ---------- */
  const scene = document.getElementById("hero-scene");
  if (scene) {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!prefersReduced && finePointer) {
      let raf = null;
      const onMove = (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = null;
          const rect = scene.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          scene.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
          scene.style.setProperty("--rx", (y * -10).toFixed(2) + "deg");
          scene.style.setProperty("--mx", (x * 18).toFixed(2) + "px");
          scene.style.setProperty("--my", (y * 18).toFixed(2) + "px");
        });
      };
      const onLeave = () => {
        scene.style.setProperty("--ry", "0deg");
        scene.style.setProperty("--rx", "0deg");
        scene.style.setProperty("--mx", "0px");
        scene.style.setProperty("--my", "0px");
      };
      scene.addEventListener("pointermove", onMove);
      scene.addEventListener("pointerleave", onLeave);
    }
  }

  /* ---------- Footer status (landing page) ---------- */
  const footerDot = document.getElementById("footer-status-dot");
  const footerText = document.getElementById("footer-status-text");
  async function checkHealth() {
    if (!footerDot || !footerText) return;
    if (window.location.protocol === "file:") {
      footerDot.className = "status-dot status-dot--sm is-local";
      footerText.textContent = "Local preview";
      return;
    }
    try {
      const res = await fetch("/api/health", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("not ok");
      const data = await res.json();
      if (data.status === "ok") {
        footerDot.className = "status-dot status-dot--sm is-online";
        footerText.textContent = "System ready";
      } else {
        throw new Error("bad status");
      }
    } catch (_) {
      footerDot.className = "status-dot status-dot--sm is-offline";
      footerText.textContent = "Offline";
    }
  }
  checkHealth();

  /* ---------- Small shared utilities ---------- */
  window.DA = window.DA || {};
  window.DA.showToast = function (message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(window.__daToastTimer);
    window.__daToastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  };

  window.DA.copyText = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      window.DA.showToast("Copied to clipboard");
      return true;
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); window.DA.showToast("Copied to clipboard"); return true; }
      catch (e) { window.DA.showToast("Could not copy"); return false; }
      finally { ta.remove(); }
    }
  };
})();
