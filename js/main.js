/* ==========================================================================
   Mia Tran / Portfolio — interactions
   ========================================================================== */

/* ---------- Settings: edit these ---------- */
const CONFIG = {
  typewriter: {
    titles: [
      "Digital Product Designer",
      "Creative Problem Solver",
      "Kitchen Experimenter",
      "Matcha Lover",
    ],
    typeSpeed: 80,          // ms per character while typing
    deleteSpeed: 45,        // ms per character while deleting
    speedVariation: 0.4,    // 0–1, random variation per character so it feels hand-typed
    pauseAfterTyping: 1800, // ms the full title stays visible
    pauseAfterDeleting: 450,// ms before the next title starts
    startDelay: 1800,       // ms before the first title is deleted
  },
  clock: {
    timeZone: "America/New_York",
    label: "New York City",
  },
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Typewriter title ---------- */
function initTypewriter() {
  const target = document.querySelector("[data-typed]");
  const sizer = document.querySelector("[data-typed-sizer]");
  if (!target || !sizer) return;

  const { titles, typeSpeed, deleteSpeed, speedVariation, pauseAfterTyping, pauseAfterDeleting, startDelay } =
    CONFIG.typewriter;

  // Every title sits invisibly in the same grid cell, so the box is always as wide as the longest one.
  sizer.replaceChildren(
    ...titles.map((title) => {
      const span = document.createElement("span");
      span.textContent = title;
      return span;
    })
  );

  target.textContent = titles[0];

  let timer = null;
  let index = 0;

  const vary = (ms) => ms * (1 - speedVariation / 2 + Math.random() * speedVariation);
  const wait = (ms) => new Promise((resolve) => (timer = setTimeout(resolve, ms)));

  async function run() {
    await wait(startDelay);
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const current = titles[index];
      for (let i = current.length; i >= 0; i--) {
        target.textContent = current.slice(0, i);
        await wait(vary(deleteSpeed));
      }
      await wait(pauseAfterDeleting);

      index = (index + 1) % titles.length;
      const next = titles[index];
      for (let i = 1; i <= next.length; i++) {
        target.textContent = next.slice(0, i);
        // a touch longer after a space, like a real typist
        await wait(vary(next[i - 1] === " " ? typeSpeed * 1.6 : typeSpeed));
      }
      await wait(pauseAfterTyping);
    }
  }

  function start() {
    clearTimeout(timer);
    index = 0;
    target.textContent = titles[0];
    if (!reducedMotion.matches) run();
  }

  reducedMotion.addEventListener("change", () => location.reload());
  start();
}

/* ---------- Title width (for the expanded ↔ condensed transition) ---------- */
function measureTitle() {
  const nav = document.querySelector(".nav");
  const title = document.querySelector(".nav__title");
  if (!nav || !title) return;
  // Measure at full size, then let CSS animate max-width between this and 0.
  const prev = nav.dataset.state;
  nav.style.transition = "none";
  title.style.transition = "none";
  nav.dataset.state = "expanded";
  title.style.maxWidth = "none";
  nav.style.setProperty("--title-width", `${Math.ceil(title.getBoundingClientRect().width)}px`);
  title.style.maxWidth = "";
  nav.dataset.state = prev;
  void title.offsetWidth; // flush
  nav.style.transition = "";
  title.style.transition = "";
}

/* ---------- Nav states + active indicator ---------- */
function initNavState() {
  const header = document.querySelector(".site-header");
  const nav = document.querySelector(".nav");
  const work = document.querySelector("#work");
  const sections = [...document.querySelectorAll("[data-nav-section]")];
  const items = [...document.querySelectorAll(".nav__links [data-nav]")];
  if (!header || !nav || !work) return;

  // A separate page (e.g. about.html) can set <body data-page="about"> to keep its button active.
  const page = document.body.dataset.page;

  let ticking = false;

  function update() {
    ticking = false;
    const line = header.getBoundingClientRect().bottom;
    const pastHero = work.getBoundingClientRect().top <= line;

    nav.dataset.state = pastHero || page ? "condensed" : "expanded";

    let active = page || null;
    if (!page && pastHero) {
      const current = sections.filter((s) => s.getBoundingClientRect().top <= line).pop();
      active = current ? current.dataset.navSection : null;
    }

    items.forEach((item) => {
      const isActive = item.dataset.nav === active;
      item.classList.toggle("is-active", isActive);
      if (isActive) item.setAttribute("aria-current", page ? "page" : "location");
      else item.removeAttribute("aria-current");
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
}

/* ---------- Mobile / tablet menu ---------- */
function initMenu() {
  const toggle = document.querySelector(".nav__menu-toggle");
  const menu = document.querySelector("#menu");
  if (!toggle || !menu) return;

  function setOpen(open) {
    document.body.classList.toggle("is-menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.inert = !open;
    if (open) menu.querySelector("a")?.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", () => setOpen(!document.body.classList.contains("is-menu-open")));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("is-menu-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
  // Close it if the window grows to the desktop layout
  window.matchMedia("(min-width: 1280px)").addEventListener("change", (e) => e.matches && setOpen(false));
}

/* ---------- New York clock ---------- */
function initClock() {
  const clocks = document.querySelectorAll("[data-clock]");
  if (!clocks.length) return;
  const format = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: CONFIG.clock.timeZone,
  });
  const tick = () => {
    const text = `${format.format(new Date())} ${CONFIG.clock.label}`;
    clocks.forEach((el) => (el.textContent = text));
  };
  tick();
  // update on the minute
  setTimeout(() => {
    tick();
    setInterval(tick, 60_000);
  }, 60_000 - (Date.now() % 60_000));
}

/* ---------- Boot ---------- */
/* Links still waiting for a real URL (href="#") do nothing when clicked,
   instead of jumping to the top or opening a copy of this page. */
function initPlaceholderLinks() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href="#"]');
    if (link) event.preventDefault();
  });
}

initPlaceholderLinks();
initTypewriter();
initClock();
initMenu();
initNavState();
measureTitle();
document.fonts?.ready.then(measureTitle);
window.addEventListener("resize", () => requestAnimationFrame(measureTitle));
// Re-measure whenever the reserved title box changes size (e.g. the fluid font size changes)
const sizerEl = document.querySelector("[data-typed-sizer]");
if (sizerEl && "ResizeObserver" in window) new ResizeObserver(() => measureTitle()).observe(sizerEl);
