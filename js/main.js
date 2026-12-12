(function () {
  "use strict";

  document.getElementById("year").textContent = new Date().getFullYear();

  var toggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");

  if (toggle && mobileNav) {
    toggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      toggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileNav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Only one FAQ item open at a time, for a calmer reading experience.
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open) {
        faqItems.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  // Reveal-on-scroll: mark content so it animates in as the user scrolls.
  // Auto-apply .reveal to the main building blocks (keeps markup clean and
  // guarantees every section animates in, even newly added ones).
  var autoRevealSelectors = [
    ".hero-copy", ".hero-art", ".section-head", ".benefit-card", ".badge-row",
    ".split-copy", ".split-art", ".callout", ".video-frame", ".review-card",
    ".price-card", ".guarantee-card", ".faq-item", ".final-cta .container"
  ];
  autoRevealSelectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { el.classList.add("reveal"); });
  });

  // Stagger children within each group so cards cascade in nicely.
  var staggerGroups = [
    ".benefit-grid", ".review-grid", ".pricing-grid", ".video-row",
    ".badge-row", ".faq-list", ".footer-grid"
  ];
  staggerGroups.forEach(function (groupSel) {
    document.querySelectorAll(groupSel).forEach(function (group) {
      var kids = group.children;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].classList.contains("reveal") && !kids[i].style.transitionDelay) {
          kids[i].style.setProperty("--reveal-delay", (i * 0.09).toFixed(2) + "s");
        }
      }
    });
  });

  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
    );
    // Wait two frames so the hidden (opacity:0) state paints first — this makes
    // even above-the-fold elements animate in instead of appearing instantly.
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        revealEls.forEach(function (el) { revealObserver.observe(el); });
      });
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Header shadow once the page has scrolled.
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    document.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Mobile sticky buy bar: shown once the hero has scrolled out of view,
  // hidden again once the footer (which has its own CTA) comes into view.
  var mobileBar = document.getElementById("mobileBuyBar");
  var heroSection = document.getElementById("top");
  var footerSection = document.querySelector(".site-footer");
  if (mobileBar && heroSection && "IntersectionObserver" in window) {
    var hiddenZones = new Set();
    var updateBar = function () {
      mobileBar.classList.toggle("show", hiddenZones.size === 0);
    };
    var barObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            hiddenZones.add(entry.target);
          } else {
            hiddenZones.delete(entry.target);
          }
        });
        updateBar();
      },
      { threshold: 0 }
    );
    hiddenZones.add(heroSection);
    barObserver.observe(heroSection);
    if (footerSection) barObserver.observe(footerSection);
  }

  // Tap-to-enlarge lightbox for the product image.
  var factsZoomBtn = document.getElementById("factsZoomBtn");
  var lightbox = document.getElementById("imageLightbox");
  var lightboxClose = document.getElementById("lightboxClose");
  if (factsZoomBtn && lightbox && lightboxClose) {
    var openLightbox = function () {
      lightbox.classList.add("open");
      lightboxClose.focus();
      document.body.style.overflow = "hidden";
    };
    var closeLightbox = function () {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
      factsZoomBtn.focus();
    };
    factsZoomBtn.addEventListener("click", openLightbox);
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
    });
  }

  // Surface video load/playback errors visibly instead of a silent broken player.
  var mediaErrorMessages = {
    1: "Video loading was aborted.",
    2: "A network error prevented the video from loading.",
    3: "The video could not be decoded (unsupported format).",
    4: "This video format isn't supported by your browser."
  };

  // Looping testimonial videos: autoplay muted + loop, with a mute/unmute toggle.
  document.querySelectorAll(".testimonial-video").forEach(function (video) {
    var frame = video.closest(".video-frame") || video.parentElement;
    var errorEl = frame.querySelector(".video-error");

    if (errorEl) {
      video.addEventListener("error", function () {
        var err = video.error;
        var msg = err ? (mediaErrorMessages[err.code] || "Unknown video error (code " + err.code + ").") : "Unknown video error.";
        errorEl.textContent = "Couldn't play the video: " + msg;
        errorEl.hidden = false;
        console.error("Video error:", err);
      });
    }

    // Ensure muted autoplay loop (also set in markup for no-JS fallback).
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    var playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () { /* autoplay blocked; stays paused until interaction */ });
    }

    var btn = frame.querySelector(".video-mute-toggle");
    if (btn) {
      var syncBtn = function () {
        var unmuted = !video.muted;
        btn.classList.toggle("is-unmuted", unmuted);
        btn.setAttribute("aria-label", unmuted ? "Mute video" : "Unmute video");
        btn.setAttribute("aria-pressed", unmuted ? "true" : "false");
      };
      btn.addEventListener("click", function () {
        video.muted = !video.muted;
        if (!video.muted && video.paused) {
          var p = video.play();
          if (p && typeof p.catch === "function") { p.catch(function () {}); }
        }
        syncBtn();
      });
      video.addEventListener("volumechange", syncBtn);
      syncBtn();
    }
  });
})();
