// Conditionally load Popover API polyfill only when native support is absent
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
}

/* -------------------------------------------------------------------------- */
/* 1. Responsive Single-Tree Popover Navigation (ResizeObserver measurement)  */
/* -------------------------------------------------------------------------- */
const header = document.getElementById("site-header");
const headerInner = header?.querySelector(".header-inner");
const menu = document.getElementById("site-menu");

let lastHeaderWidth = 0;

function syncNavigationLayout() {
  if (!header || !headerInner || !menu) return;

  const currentWidth = header.clientWidth;
  const isWideNow = header.classList.contains("is-wide");

  // While collapsed, only re-measure when the header widens to avoid thrashing
  if (!isWideNow && lastHeaderWidth > 0 && currentWidth <= lastHeaderWidth) {
    lastHeaderWidth = currentWidth;
    return;
  }
  lastHeaderWidth = currentWidth;

  const wasOpen = !isWideNow && menu.matches(":popover-open");

  header.classList.add("is-measuring", "is-wide");
  const fitsInline = headerInner.scrollWidth <= headerInner.clientWidth;

  if (fitsInline) {
    menu.removeAttribute("popover");
  } else {
    header.classList.remove("is-wide");
    menu.setAttribute("popover", "auto");
    if (wasOpen && typeof menu.showPopover === "function") {
      try {
        menu.showPopover();
      } catch {}
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove("is-measuring");
  });
}

if (header && menu) {
  syncNavigationLayout();

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(syncNavigationLayout);
    observer.observe(header);
    observer.observe(menu);
  } else {
    window.addEventListener("resize", syncNavigationLayout);
  }

  // Close mobile popover menu after selecting an in-page section link
  menu.addEventListener("click", (event) => {
    if (
      event.target.closest("a") &&
      !header.classList.contains("is-wide") &&
      typeof menu.hidePopover === "function"
    ) {
      try {
        menu.hidePopover();
      } catch {}
    }
  });
}

/* -------------------------------------------------------------------------- */
/* 2. Two-State Color-Scheme Toggle (System Default vs Opposite Override)     */
/* -------------------------------------------------------------------------- */
const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggle = document.getElementById("theme-toggle");
const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

function getStoredScheme() {
  try {
    const value = localStorage.getItem("color-scheme");
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function applyScheme(storedValue) {
  if (!colorSchemeMeta) return;
  colorSchemeMeta.content = storedValue ?? "light dark";
}

themeToggle?.addEventListener("click", () => {
  const systemScheme = systemDarkQuery.matches ? "dark" : "light";
  const renderedScheme = getStoredScheme() ?? systemScheme;
  const targetScheme = renderedScheme === "dark" ? "light" : "dark";

  if (targetScheme === systemScheme) {
    try {
      localStorage.removeItem("color-scheme");
    } catch {}
    applyScheme(null);
  } else {
    try {
      localStorage.setItem("color-scheme", targetScheme);
    } catch {}
    applyScheme(targetScheme);
  }
});

// Sync theme override across browser tabs
window.addEventListener("storage", (event) => {
  if (event.key === "color-scheme") {
    applyScheme(getStoredScheme());
  }
});

/* -------------------------------------------------------------------------- */
/* 3. Active Section Indicator in Navigation (IntersectionObserver)           */
/* -------------------------------------------------------------------------- */
const navLinks = Array.from(document.querySelectorAll('#site-menu a[href^="#"]'));
const trackedSections = navLinks
  .map((link) => {
    const target = document.querySelector(link.getAttribute("href"));
    return target ? { link, target } : null;
  })
  .filter(Boolean);

if ("IntersectionObserver" in window && trackedSections.length > 0) {
  const activeObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = `#${entry.target.id}`;
        for (const { link } of trackedSections) {
          if (link.getAttribute("href") === id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        }
      }
    },
    {
      rootMargin: "-25% 0px -60% 0px",
      threshold: 0,
    }
  );

  for (const { target } of trackedSections) {
    activeObserver.observe(target);
  }
}

/* -------------------------------------------------------------------------- */
/* 4. Scroll-Driven Reveal Fallback (Only when CSS view() is unsupported)     */
/* -------------------------------------------------------------------------- */
if (
  !CSS.supports("(animation-timeline: view()) and (animation-range: entry)") &&
  window.matchMedia("(prefers-reduced-motion: no-preference)").matches &&
  "IntersectionObserver" in window
) {
  const revealItems = document.querySelectorAll(".reveal");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-fallback-visible");
          entry.target.classList.remove("reveal-fallback-pending");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 }
  );

  for (const el of revealItems) {
    el.classList.add("reveal-fallback-pending");
    revealObserver.observe(el);
  }
}

/* -------------------------------------------------------------------------- */
/* 5. Native <dialog> Project Architecture Modal                              */
/* -------------------------------------------------------------------------- */
const PROJECT_DETAILS = {
  "briefing-ai": {
    kicker: "Automated Data Pipeline · Python & Docker",
    title: "Stock Market Daily Briefing AI",
    overview:
      "End-to-end scheduled data and reporting workflow built in Python to fetch market indicators, process time-series datasets, synthesize concise executive briefings via LLM APIs, and render clean HTML reports.",
    highlights: [
      "Extracts and structures equity market data using yfinance and pandas for deterministic downstream prompts.",
      "Renders standardized briefing layouts with Jinja2 templates and Markdown conversion.",
      "Packaged in Docker and automated through GitHub Actions for reproducible unattended runs.",
    ],
    repo: "https://github.com/mrpeppapig/Stock-Market-Daily-Briefing-Artificial-Intelligence",
  },
  "live-api": {
    kicker: "Containerized API Service · Python & Flask",
    title: "Stock Market Live API",
    overview:
      "Lightweight production REST service designed to serve AI-summarized market snapshots reliably while protecting upstream API quotas through server-side TTL caching.",
    highlights: [
      "Implements a 15-minute in-memory TTL cache to minimize redundant upstream Gemini API requests and stabilize latency.",
      "Served via Waitress production WSGI server inside a minimal Docker container with CORS enabled.",
      "Includes structured logging and environment-driven secret configuration with fail-fast startup checks.",
    ],
    repo: "https://github.com/mrpeppapig/Stock-Market-Live-API",
  },
  muon: {
    kicker: "Cross-Platform Developer Tooling · TypeScript",
    title: "Muon — Package Discovery Studio",
    overview:
      "Cross-platform package discovery and dependency evaluation studio allowing engineers to search, score, compare, and assemble stacks across npm, PyPI, Crates.io, and GitHub from a single interface.",
    highlights: [
      "Shared Vite + React 19 + TypeScript codebase packaged for Windows Desktop (Electron) and Android (Capacitor).",
      "Computes transparent 0–100 package health scores across maintenance recency, adoption, documentation, and licensing.",
      "Generates combined bulk install scripts across npm, pnpm, yarn, pip, uv, poetry, cargo, and git.",
    ],
    repo: "https://github.com/mrpeppapig/Muon",
  },
  "rx-api": {
    kicker: "Backend API Architecture · C# & ASP.NET Core",
    title: "RX — Minimal Web API",
    overview:
      "Focused ASP.NET Core Minimal API project demonstrating lean HTTP service design with minimal framework overhead and clear separation of endpoint concerns.",
    highlights: [
      "Built on ASP.NET Core Minimal APIs for fast startup and concise route definitions.",
      "Structured as a clean C# solution ready for containerized microservice deployment.",
    ],
    repo: "https://github.com/mrpeppapig/RX",
  },
};

const dialog = document.getElementById("project-dialog");
const dialogKicker = document.getElementById("dialog-kicker");
const dialogTitle = document.getElementById("dialog-title");
const dialogOverview = document.getElementById("dialog-overview");
const dialogHighlights = document.getElementById("dialog-highlights");
const dialogRepoLink = document.getElementById("dialog-repo-link");
const dialogCloseBtn = document.getElementById("dialog-close-btn");
const dialogDismissBtn = document.getElementById("dialog-dismiss-btn");

document.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-project-id]");
  if (!trigger || !dialog) return;

  const project = PROJECT_DETAILS[trigger.dataset.projectId];
  if (!project) return;

  dialogKicker.textContent = project.kicker;
  dialogTitle.textContent = project.title;
  dialogOverview.textContent = project.overview;
  dialogRepoLink.href = project.repo;

  dialogHighlights.replaceChildren(
    ...project.highlights.map((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    })
  );

  dialog.showModal();
});

dialogCloseBtn?.addEventListener("click", () => dialog?.close());
dialogDismissBtn?.addEventListener("click", () => dialog?.close());

// Light-dismiss when clicking directly on the modal backdrop
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) {
    dialog.close();
  }
});

/* -------------------------------------------------------------------------- */
/* 6. Print One-Page Summary Action                                           */
/* -------------------------------------------------------------------------- */
document.getElementById("print-summary-btn")?.addEventListener("click", () => {
  window.print();
});
