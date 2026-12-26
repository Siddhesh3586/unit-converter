/* UnitConvert Pro — "Machinist Caliper Bench" animation personality:
   sliding scale. Panels slide in horizontally and lock with a slight
   mechanical overshoot (back.out), like a caliper jaw settling on a
   measurement; the brass track slider travels along its ruler.
   Safety contract:
   - No GSAP (CDN fail / offline)  -> does nothing, site works as before.
   - prefers-reduced-motion        -> does nothing.
   - Never hides content via CSS; initial states are set by GSAP only,
     with a force-show safety net.
   - Transform/opacity only. No scroll-jacking, no pinning, no blur/filter.
   - Never animates inputs/selects themselves.
   - Idempotent: a second run is a no-op. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__gsapEnhanceDone) return;
  window.__gsapEnhanceDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: leave the page exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  var LOCK = "back.out(1.35)"; // slide-and-lock overshoot

  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function run() {
    /* Header band slides along its ruler ticks and locks. */
    var header = document.querySelector("header.top");
    if (header && visible(header)) {
      gsap.from(header, {
        x: -34, autoAlpha: 0, duration: 0.55, ease: LOCK,
        clearProps: "transform,opacity,visibility"
      });
    }

    /* Hero: ruler numerals tick in left-to-right like a scale being read,
       then kicker / headline / sub / readout slide-and-lock in sequence. */
    var ticks = document.querySelectorAll(".ruler span");
    if (ticks.length) {
      gsap.from(ticks, {
        y: -7, autoAlpha: 0, duration: 0.32, stagger: 0.045, ease: "power2.out",
        clearProps: "transform,opacity,visibility"
      });
    }
    var heroBits = document.querySelectorAll(
      ".hero .kicker, .hero h1, .hero .sub, .hero .stats"
    );
    heroBits = Array.prototype.filter.call(heroBits, visible);
    if (heroBits.length) {
      gsap.from(heroBits, {
        x: -38, autoAlpha: 0, duration: 0.6, stagger: 0.09, ease: LOCK, delay: 0.12,
        clearProps: "transform,opacity,visibility"
      });
    }

    /* Category tabs deal in from the left like engraved plates being laid
       on the bench (they are rebuilt on category change; this runs once). */
    var tabs = document.querySelectorAll("#cats .cat");
    if (tabs.length) {
      gsap.from(tabs, {
        x: -18, autoAlpha: 0, duration: 0.4, stagger: 0.04, ease: LOCK, delay: 0.3,
        clearProps: "transform,opacity,visibility"
      });
    }

    /* The copper slider travels along the caliper track and locks. */
    var slider = document.querySelector(".track i");
    if (slider) {
      gsap.from(slider, {
        x: -90, duration: 0.85, ease: "back.out(1.1)", delay: 0.45,
        clearProps: "transform"
      });
    }

    /* Plates: slide-and-lock on scroll entry, alternating travel
       direction so the bench feels measured from both jaws. */
    var plates = Array.prototype.filter.call(
      document.querySelectorAll("main .card"), visible
    );
    if (!plates.length) return;

    function lockIn(batch) {
      batch.forEach(function (el, i) {
        gsap.to(el, {
          x: 0, autoAlpha: 1, duration: 0.62, delay: i * 0.08, ease: LOCK,
          overwrite: true, clearProps: "transform,opacity,visibility"
        });
      });
    }

    if (hasST) {
      plates.forEach(function (el, i) {
        gsap.set(el, { x: i % 2 ? 44 : -44, autoAlpha: 0 });
      });
      window.ScrollTrigger.batch(plates, {
        start: "top 94%",
        once: true,
        onEnter: lockIn
      });
      /* Safety net: anything still hidden after 4s is force-shown.
         Content must never stay invisible. */
      setTimeout(function () {
        plates.forEach(function (el) {
          if (gsap.getProperty(el, "opacity") === 0) {
            gsap.set(el, { clearProps: "transform,opacity,visibility" });
          }
        });
      }, 4000);
    } else {
      /* No ScrollTrigger: slide-lock everything in immediately,
         nothing is left in a hidden start state. */
      plates.forEach(function (el, i) {
        gsap.from(el, {
          x: i % 2 ? 44 : -44, autoAlpha: 0, duration: 0.62,
          delay: 0.15 + i * 0.07, ease: LOCK,
          clearProps: "transform,opacity,visibility"
        });
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
