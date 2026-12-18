/* logansmith.us — vanilla JS, no dependencies */
(function () {
  "use strict";

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Mobile nav toggle
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        links.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Sticky header border on scroll
  var header = document.getElementById("header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var reduce = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Typing effect
  var typed = document.getElementById("typed");
  if (typed) {
    var roles = [
      "Security Engineer",
      "Builder & automator",
      "Homelab tinkerer",
      "Lifelong learner"
    ];
    if (reduce) {
      typed.textContent = roles[0];
    } else {
      var ri = 0, ci = 0, deleting = false;
      var tick = function () {
        var word = roles[ri];
        typed.textContent = word.slice(0, ci);
        if (!deleting && ci < word.length) {
          ci++; setTimeout(tick, 70);
        } else if (!deleting && ci === word.length) {
          deleting = true; setTimeout(tick, 1500);
        } else if (deleting && ci > 0) {
          ci--; setTimeout(tick, 35);
        } else {
          deleting = false; ri = (ri + 1) % roles.length; setTimeout(tick, 300);
        }
      };
      tick();
    }
  }

  // A QR visit can shift when a mobile browser restores scroll or reflows the page.
  // Only correct startup shifts. The first visitor input always takes precedence.
  var contact = document.getElementById("contact");
  if (contact && header && window.location.hash === "#contact") {
    var inputs = ["pointerdown", "touchstart", "wheel", "keydown", "hashchange", "pagehide"];
    var active = true;
    function stopAligning() {
      active = false;
      inputs.forEach(function (event) { window.removeEventListener(event, stopAligning); });
      window.removeEventListener("scroll", alignCard);
      window.removeEventListener("resize", alignCard);
    }
    function alignCard() {
      if (!active || window.location.hash !== "#contact") return;
      var offset = contact.getBoundingClientRect().top - header.getBoundingClientRect().bottom - 16;
      if (Math.abs(offset) > 2) {
        window.scrollTo({ top: window.scrollY + offset, behavior: "instant" });
      }
    }
    inputs.forEach(function (event) {
      window.addEventListener(event, stopAligning, { passive: true });
    });
    window.addEventListener("pageshow", function (event) {
      if (!active || event.persisted) return stopAligning();
      window.addEventListener("scroll", alignCard, { passive: true });
      window.addEventListener("resize", alignCard);
      window.setTimeout(stopAligning, 1500);
      alignCard();
    }, { once: true });
  }

  // Share the public destination even from a preview or a URL with tracking parameters.
  var share = document.getElementById("share-card");
  if (share) {
    var cardURL = document.getElementById("card-url");
    var status = document.getElementById("share-status");
    share.hidden = false;
    share.addEventListener("click", async function () {
      status.textContent = "";
      cardURL.hidden = true;
      if (navigator.share) {
        try {
          await navigator.share({ title: "Logan Smith — Application Security Engineer", url: cardURL.value });
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(cardURL.value);
        status.textContent = "Card link copied.";
      } catch {
        status.textContent = "Copy this link to share my card.";
        cardURL.hidden = false;
        cardURL.focus();
        cardURL.select();
      }
    });
  }

  // Scroll reveal
  var revealEls = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }
})();
