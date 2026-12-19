/* ============== DPT CONSTRUCTION — "Estudio" interactions ============== */
(function () {
  "use strict";
  var doc = document;

  /* year */
  var yr = doc.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* nav: solidify on scroll */
  var nav = doc.getElementById("nav");
  function onScroll() {
    if (!nav) return;
    if (window.scrollY > 40) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  var burger = doc.getElementById("burger");
  var menu = doc.getElementById("menu");
  function closeMenu() {
    if (!menu || !burger) return;
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-hidden", "true");
    doc.body.style.overflow = "";
  }
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      menu.setAttribute("aria-hidden", open ? "false" : "true");
      doc.body.style.overflow = open ? "hidden" : "";
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }

  /* reveal on scroll */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }

  /* contact form (front-end only) */
  var form = doc.getElementById("estimateForm");
  var note = doc.getElementById("formnote");
  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = form.querySelector("#n");
      var phone = form.querySelector("#p");
      if (!name.value.trim() || !phone.value.trim()) {
        if (note) { note.style.color = "#3B6EF5"; note.textContent = "Please add your name and a phone number."; }
        return;
      }
      if (note) {
        note.style.color = "#3B6EF5";
        note.textContent = "Thanks, " + name.value.trim().split(" ")[0] + ". We'll call you shortly at " + phone.value.trim() + ".";
      }
      form.reset();
    });
  }
})();
