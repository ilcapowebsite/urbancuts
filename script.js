// =========================================================
// URBAN CUTS: BEHAVIOUR
// 1. Mobile menu         5. Gallery lightbox
// 2. Header on scroll    6. Fade-in on scroll
// 3. Active nav link     7. Form validation
// 4. "Book this" links   8. Footer year
//                        9. Today's opening hours
//                       10. High-tech layer (gold dust, glow, open now)
// =========================================================

// LANGUAGE: index.html is English, sv/index.html is Swedish.
// Every text that JavaScript writes is listed here in both languages.
const SV = document.documentElement.lang === "sv";
const T = SV ? {
  openMenu: "Öppna menyn",
  closeMenu: "Stäng menyn",
  of: "av",
  errName: "Skriv ditt namn (minst 2 tecken).",
  errEmail: "Skriv en giltig e-postadress, till exempel namn@exempel.se.",
  errService: "Välj en tjänst i listan.",
  errMessage: "Skriv vilken dag och tid som passar (minst 10 tecken).",
  fixFields: "Rätta de markerade fälten.",
  thanks: (name) => `Tack, ${name}! (Demo: på den riktiga sajten skickas din förfrågan till salongen och du får en bekräftelse via e-post.)`,
  today: "Öppet i dag",
  openNow: "Öppet nu",
  closedToday: "Stängt i dag",
  opensMonday: "Öppnar mån 9:00",
} : {
  openMenu: "Open menu",
  closeMenu: "Close menu",
  of: "of",
  errName: "Please enter your name (at least 2 characters).",
  errEmail: "Please enter a valid email address, like name@example.com.",
  errService: "Please choose a service from the list.",
  errMessage: "Tell us which day and time suit you (at least 10 characters).",
  fixFields: "Please fix the highlighted fields.",
  thanks: (name) => `Thanks, ${name}! (Demo: on the real site your request is sent to the shop and you get a confirmation email.)`,
  today: "Open today",
  openNow: "Open now",
  closedToday: "Closed today",
  opensMonday: "Opens Mon 9:00",
};

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#menu");

// 1. MOBILE MENU: show and hide the menu when the menu button is clicked
function setMenu(open) {
  menu.classList.toggle("open", open);              // adds or removes the "open" class
  toggle.setAttribute("aria-expanded", open);       // tells screen readers the state
  toggle.setAttribute("aria-label", open ? T.closeMenu : T.openMenu);
}

toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));

// Close the menu after tapping a link
menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

// Close the menu with the Escape key, or by clicking outside it
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (menu.classList.contains("open") && !header.contains(event.target)) setMenu(false);
});

// Close the mobile menu if the screen becomes wide (e.g. phone rotated, window resized).
// 1081px matches the "max-width: 1080px" mobile-menu breakpoint in style.css.
window.matchMedia("(min-width: 1081px)").addEventListener("change", (event) => {
  if (event.matches) setMenu(false);
});

// 2. HEADER ON SCROLL: adds a border and darker background once the page is scrolled
function updateHeader() {
  header.classList.toggle("scrolled", window.scrollY > 10);
}
window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

// 3. ACTIVE NAV LINK: highlights the menu link for the section on screen
// The hero has no id, so when it is on screen no link matches and the highlight is cleared.
const navLinks = menu.querySelectorAll("a:not(.button)");
const sections = document.querySelectorAll("main section");

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = entry.target.id ? "#" + entry.target.id : null;
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === target;
      link.classList.toggle("active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");   // tells screen readers which section is shown
      else link.removeAttribute("aria-current");
    });
  });
}, { rootMargin: "-45% 0px -50% 0px" });   // "on screen" = crossing the middle of the window

sections.forEach((section) => sectionObserver.observe(section));

// 4. "BOOK THIS" LINKS: pre-select the chosen service in the booking form
const serviceSelect = document.querySelector("#service");

document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    serviceSelect.value = link.dataset.service;
    setError(serviceSelect, "");
  });
});

// 5. GALLERY LIGHTBOX: click an image to see it larger, use arrows to browse
const lightbox = document.querySelector(".lightbox");
const lightboxImg = lightbox.querySelector("img");
const lightboxCaption = lightbox.querySelector("figcaption");
const galleryImages = [...document.querySelectorAll(".gallery-item img")];
let current = 0;

function showImage(index) {
  current = (index + galleryImages.length) % galleryImages.length;   // wraps around at both ends
  const img = galleryImages[current];
  lightboxImg.src = img.src;
  lightboxImg.alt = img.alt;
  lightboxCaption.textContent = `${img.alt} (${current + 1} ${T.of} ${galleryImages.length})`;
}

galleryImages.forEach((img, index) => {
  img.closest(".gallery-item").addEventListener("click", () => {
    showImage(index);
    lightbox.showModal();                 // built-in <dialog>: traps focus and closes on Escape
    document.body.classList.add("no-scroll");
  });
});

lightbox.querySelector(".prev").addEventListener("click", () => showImage(current - 1));
lightbox.querySelector(".next").addEventListener("click", () => showImage(current + 1));
lightbox.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showImage(current - 1);
  if (event.key === "ArrowRight") showImage(current + 1);
});

// Close when clicking the dark area around the image
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

lightbox.addEventListener("close", () => document.body.classList.remove("no-scroll"));

// 6. FADE-IN ON SCROLL: sections fade in gently the first time they appear
const revealItems = document.querySelectorAll(".section-head, .card, .price-list, .steps li, .about-grid > *, .gallery-item, .contact-grid > *");

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);   // only animate once
    }
  });
}, { threshold: 0.12 });

revealItems.forEach((item) => {
  item.classList.add("reveal");
  revealObserver.observe(item);
});

// 7. FORM VALIDATION
const form = document.querySelector("#contact-form");
const status = document.querySelector("#form-status");
// The honeypot field is left out: people never see it, so it is never validated
const fields = form.querySelectorAll(".field input, .field select, .field textarea");
const honeypot = form.querySelector("#website");

// Shows (or clears) the error text under a field
function setError(field, message) {
  field.closest(".field").querySelector(".error").textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

// Checks one field. Returns true if it is OK.
function validate(field) {
  const value = field.value.trim();
  let message = "";

  if (field.name === "name" && value.length < 2) {
    message = T.errName;
  }
  if (field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = T.errEmail;
  }
  if (field.name === "service" && value === "") {
    message = T.errService;
  }
  if (field.name === "message" && value.length < 10) {
    message = T.errMessage;
  }

  setError(field, message);
  return message === "";
}

// Check a field when the user leaves it, and re-check while fixing an error
fields.forEach((field) => {
  field.addEventListener("blur", () => validate(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validate(field);
  });
});

// Check everything when the form is submitted
form.addEventListener("submit", (event) => {
  event.preventDefault();   // stop the page from reloading

  // A bot filled in the hidden field: pretend it worked and do nothing
  if (honeypot && honeypot.value !== "") {
    form.reset();
    return;
  }

  let allValid = true;
  let firstBad = null;
  fields.forEach((field) => {
    if (!validate(field)) {
      allValid = false;
      firstBad = firstBad || field;
    }
  });

  if (!allValid) {
    status.textContent = T.fixFields;
    status.className = "form-status bad";
    firstBad.focus();
    return;
  }

  // Demo: there is no server, so nothing is sent. Say so honestly.
  const firstName = form.querySelector("#name").value.trim().split(" ")[0];
  status.textContent = T.thanks(firstName);
  status.className = "form-status good";
  form.reset();
  fields.forEach((field) => field.removeAttribute("aria-invalid"));
});

// 8. FOOTER YEAR: always shows the current year
document.querySelector("#year").textContent = new Date().getFullYear();

// 9. TODAY'S OPENING HOURS in the hero badge (the HTML shows weekday hours if JS is off)
// 0 = Sunday ... 6 = Saturday. Keep in sync with the hours in the HTML and JSON-LD.
const HOURS = [null, "9:00–18:00", "9:00–18:00", "9:00–18:00", "9:00–18:00", "9:00–18:00", "10:00–16:00"];
const todayLabel = document.querySelector("#today-label");
const todayHours = document.querySelector("#today-hours");
if (todayLabel && todayHours) {
  const hours = HOURS[new Date().getDay()];
  todayLabel.textContent = hours ? T.today : T.closedToday;
  todayHours.textContent = hours || T.opensMonday;
}

// 10. HIGH-TECH LAYER
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// "Open now" with a pulsing dot while the shop is actually open
const badge = document.querySelector(".hero-badge");
if (badge && todayLabel) {
  const hours = HOURS[new Date().getDay()];
  if (hours) {
    const [from, to] = hours.split("–").map((t) => { const [h, m] = t.split(":"); return +h * 60 + +m; });
    const now = new Date().getHours() * 60 + new Date().getMinutes();
    if (now >= from && now < to) { badge.classList.add("is-open"); todayLabel.textContent = T.openNow; }
  }
}

// Gold glow that follows the mouse in the hero, and gold card edges where the mouse is
if (fine && !calm) {
  const heroEl = document.querySelector(".hero");
  if (heroEl) heroEl.addEventListener("pointermove", (e) => {
    const r = heroEl.getBoundingClientRect();
    heroEl.style.setProperty("--mx", e.clientX - r.left + "px");
    heroEl.style.setProperty("--my", e.clientY - r.top + "px");
  });
  document.querySelectorAll(".card, .price-list, .steps li, .facts, .gallery-item").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
}

// Gold dust drifting slowly upwards in the hero. Paused when the hero is off screen.
const heroBox = document.querySelector(".hero");
if (heroBox && !calm) {
  const cv = document.createElement("canvas");
  cv.className = "hero-dust";
  cv.setAttribute("aria-hidden", "true");
  heroBox.prepend(cv);
  const ctx = cv.getContext("2d");
  let W = 0, H = 0, motes = [], onScreen = true, running = false;
  const build = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = heroBox.offsetWidth; H = heroBox.offsetHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (W * H) / 16000));
    motes = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 1.6,
      vy: 0.15 + Math.random() * 0.35, drift: Math.random() * Math.PI * 2, a: 0.25 + Math.random() * 0.55,
    }));
  };
  const frame = () => {
    if (!onScreen || document.hidden) { running = false; return; }
    ctx.clearRect(0, 0, W, H);
    for (const m of motes) {
      m.y -= m.vy; m.drift += 0.01; m.x += Math.sin(m.drift) * 0.25;
      if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
      ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(220,199,161," + (m.a * (0.6 + 0.4 * Math.sin(m.drift * 2))).toFixed(3) + ")";
      ctx.shadowColor = "rgba(220,199,161,.8)"; ctx.shadowBlur = 6;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  build(); start();
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  document.addEventListener("visibilitychange", start);
  new IntersectionObserver((e) => { onScreen = e[0].isIntersecting; start(); }).observe(heroBox);
}

