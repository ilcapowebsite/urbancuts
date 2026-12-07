// =========================================================
// URBAN CUTS: BEHAVIOUR
// 1. Mobile menu         5. Gallery lightbox
// 2. Header on scroll    6. Fade-in on scroll
// 3. Active nav link     7. Form validation
// 4. "Book this" links   8. Footer year
// =========================================================

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#menu");

// 1. MOBILE MENU: show and hide the menu when the menu button is clicked
function setMenu(open) {
  menu.classList.toggle("open", open);              // adds or removes the "open" class
  toggle.setAttribute("aria-expanded", open);       // tells screen readers the state
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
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
// 861px matches the "max-width: 860px" mobile-menu breakpoint in style.css.
window.matchMedia("(min-width: 861px)").addEventListener("change", (event) => {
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
  lightboxCaption.textContent = `${img.alt} (${current + 1} of ${galleryImages.length})`;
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
const revealItems = document.querySelectorAll(".section-head, .card, .about-grid > *, .gallery-item, .contact-grid > *");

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
const fields = form.querySelectorAll("input, select, textarea");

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
    message = "Please enter your name (at least 2 characters).";
  }
  if (field.name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    message = "Please enter a valid email address.";
  }
  if (field.name === "service" && value === "") {
    message = "Please choose a service.";
  }
  if (field.name === "message" && value.length < 10) {
    message = "Please write at least 10 characters.";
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

  let allValid = true;
  let firstBad = null;
  fields.forEach((field) => {
    if (!validate(field)) {
      allValid = false;
      firstBad = firstBad || field;
    }
  });

  if (!allValid) {
    status.textContent = "Please fix the highlighted fields.";
    status.className = "form-status bad";
    firstBad.focus();
    return;
  }

  // No server here, so we only show a thank-you message
  status.textContent = "Thank you! We have received your request and will reply soon.";
  status.className = "form-status good";
  form.reset();
  fields.forEach((field) => field.removeAttribute("aria-invalid"));
});

// 8. FOOTER YEAR: always shows the current year
document.querySelector("#year").textContent = new Date().getFullYear();
