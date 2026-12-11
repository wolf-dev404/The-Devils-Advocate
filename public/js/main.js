const header = document.querySelector("#site-header");
const menuToggle = document.querySelector("#menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const statusEl = document.querySelector("#engine-status");
const statusText = statusEl?.querySelector(".status-text");
const toast = document.querySelector("#toast");

function setMenuOpen(isOpen) {
  if (!menuToggle || !mobileNav) {
    return;
  }

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  mobileNav.hidden = !isOpen;
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") !== "true";
  setMenuOpen(isOpen);
});

mobileNav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenuOpen(false);
  }
});

if (header) {
  const updateHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
}

let toastTimer;

function showToast(message) {
  if (!toast) {
    return;
  }

  toast.textContent = message;
  toast.hidden = false;
  window.requestAnimationFrame(() => toast.classList.add("is-visible"));

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    window.setTimeout(() => {
      toast.hidden = true;
    }, 260);
  }, 3600);
}

async function checkHealth() {
  if (!statusEl || !statusText) {
    return;
  }

  if (window.location.protocol === "file:") {
    statusEl.dataset.state = "local";
    statusEl.title = "Local preview. Run the Express server and open http://localhost:3000 for live status.";
    statusText.textContent = "Local preview";
    return;
  }

  try {
    const response = await fetch("/api/health", {
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error(`Health request failed with ${response.status}`);
    }

    const data = await response.json();

    if (data.status !== "ok") {
      throw new Error("Unexpected health payload");
    }

    statusEl.dataset.state = "online";
    statusEl.title = data.message;
    statusText.textContent = "Engine online";
  } catch (error) {
    statusEl.dataset.state = "offline";
    statusEl.title = "The server did not respond to the health check.";
    statusText.textContent = "Engine offline";
  }
}

checkHealth();
