/* logansmith.us — vanilla JS, no dependencies */
(function () {
  "use strict";

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Leave all links available if the menu cannot initialize.
  var header = document.getElementById("header");
  var toggle = document.getElementById("navToggle");
  var links = document.getElementById("navLinks");
  if (header && toggle && links) {
    var mobile = window.matchMedia("(max-width: 760px)");
    function setMenu(open) {
      links.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
    }
    function closeOutside(event) {
      if (!header.contains(event.target)) setMenu(false);
    }
    toggle.addEventListener("click", function () {
      setMenu(!links.classList.contains("open"));
    });
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && links.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    if (mobile.addEventListener) mobile.addEventListener("change", function () { setMenu(false); });
    header.classList.add("menu-ready");
  }

  // Sticky header border on scroll
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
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

  // Enhance content on entry. A delayed or failed observer never hides it.
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });
  }
})();
