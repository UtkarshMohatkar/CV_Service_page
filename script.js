/* =========================================================
   ChoiceVishwa: page behaviour (vanilla JS, no dependencies)
   Five small, independent features, each in its own function.
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     SERVICE DATA: the single place to add or edit a service.
     Prices are sample values. "was" is the struck-through price.
     --------------------------------------------------------- */
  var SERVICES = [
    { id: "mhtcet", name: "MHT-CET Counselling",     tab: "MHT-CET",     icon: "bi-mortarboard", list: { was: 1999, now: 999 },  full: { was: 3999, now: 1999 }, pick: "branches", where: "locations" },
    { id: "josaa",  name: "JoSAA / JEE Counselling", tab: "JoSAA / JEE", icon: "bi-bullseye",    list: { was: 2599, now: 1299 }, full: { was: 4999, now: 2499 }, pick: "branches", where: "locations" },
    { id: "bpharm", name: "B.Pharm Counselling",     tab: "B.Pharm",     icon: "bi-capsule",     list: { was: 1599, now: 799 },  full: { was: 2999, now: 1499 }, pick: "branches", where: "locations" },
    { id: "barch",  name: "B.Arch Counselling",      tab: "B.Arch",      icon: "bi-rulers",      list: { was: 1799, now: 899 },  full: { was: 3599, now: 1799 }, pick: "branches", where: "locations" },
    { id: "mbacet", name: "MBA CET Counselling",     tab: "MBA CET",     icon: "bi-briefcase",   list: { was: 2399, now: 1199 }, full: { was: 4999, now: 2499 }, pick: "specialisations", where: "cities" }
  ];

  /* Money and discount helpers */
  function rupees(n) { return "\u20B9" + n.toLocaleString("en-IN"); }
  function percentOff(p) { return Math.round((1 - p.now / p.was) * 100) + "% OFF"; }

  /* Builds one plan card. Static, trusted data, so template strings are safe here. */
  function planHTML(s, o) {
    var items = o.features.map(function (f) {
      return '<li><span class="tick"><i class="bi bi-check-lg" aria-hidden="true"></i></span>' + f + "</li>";
    }).join("");
    return '<article class="plan' + (o.featured ? " plan--featured" : "") + '">' +
      (o.featured ? '<span class="plan__flag">Most Students Choose This</span>' : "") +
      '<p class="plan__eyebrow">' + o.eyebrow + "</p>" +
      "<h3>" + o.title + "</h3>" +
      '<p class="plan__desc">' + o.desc + "</p>" +
      '<div class="plan__price"><s class="plan__was">' + rupees(o.price.was) + '</s>' +
      '<span class="plan__now">' + rupees(o.price.now) + '</span>' +
      '<span class="plan__off">' + percentOff(o.price) + "</span></div>" +
      '<ul class="plan__list">' + items + "</ul>" +
      /* Replace "#contact" with the real enrolment or checkout URL for this plan. */
      '<a class="btn ' + (o.featured ? "btn-cv" : "btn-cv-outline") + ' btn-lg" href="#contact" data-service="' + s.id + '">' +
      o.cta + ' <i class="bi bi-arrow-right" aria-hidden="true"></i></a></article>';
  }

  function panelHTML(s) {
    var listPlan = planHTML(s, {
      eyebrow: "Option form only", title: "Unlock Your Personalized College List",
      desc: "Perfect for students who need a high-accuracy, personalized option form list reviewed by experts.",
      price: s.list, cta: "Unlock My College List",
      features: ["One 1:1 Session with Experts", "Upto 3 " + s.pick + " and 5 " + s.where, "Category-wise cutoff analysis",
                 "Expert reviewed list", "Detailed and easy-to-understand list", "Clear indicators for colleges"]
    });
    var fullPlan = planHTML(s, {
      featured: true, eyebrow: "End-to-end guidance", title: "Get Full Admission Guidance",
      desc: "Comprehensive expert-led guidance for students and parents who want to secure the absolute best college seat.",
      price: s.full, cta: "Get Full Guidance",
      features: ["Everything in College List plan", "1-1 interaction", "Counselling session with parents", "Custom strategy and advice",
                 "Freeze and betterment guidance", "Ongoing support", "Special college analysis"]
    });
    return '<h3 class="plans__title">' + s.name + "</h3>" +
      '<div class="row g-4 g-xl-5 justify-content-center">' +
      '<div class="col-lg-6 col-xl-5">' + listPlan + "</div>" +
      '<div class="col-lg-6 col-xl-5">' + fullPlan + "</div></div>";
  }

  /* 1. SERVICE PICKER: accessible tabs (roving tabindex, arrow keys, Home/End). */
  function initServices() {
    var tablist = document.getElementById("serviceTabs");
    var panel = document.getElementById("planPanel");
    if (!tablist || !panel) return;

    tablist.innerHTML = SERVICES.map(function (s) {
      return '<button type="button" class="picker__tab" role="tab" id="tab-' + s.id + '" aria-controls="planPanel" aria-selected="false" tabindex="-1">' +
        '<i class="bi ' + s.icon + '" aria-hidden="true"></i>' + s.tab + "</button>";
    }).join("");
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));

    function select(index, userAction) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute("aria-selected", on ? "true" : "false");
        tab.tabIndex = on ? 0 : -1;
      });
      panel.innerHTML = panelHTML(SERVICES[index]);
      panel.setAttribute("aria-labelledby", tabs[index].id);
      if (userAction) {
        panel.classList.remove("is-switching");
        void panel.offsetWidth; // restart the CSS animation
        panel.classList.add("is-switching");
        tabs[index].scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
      }
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(i, true); });
    });
    tablist.addEventListener("keydown", function (e) {
      var current = tabs.indexOf(document.activeElement);
      if (current < 0) return;
      var next = { ArrowRight: (current + 1) % tabs.length, ArrowLeft: (current - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(next, true);
      tabs[next].focus();
    });
    select(0, false);
  }

  /* 2. LOADER: shown at least 900ms (no flash), hidden on load, with a 5s safety limit. */
  function initLoader() {
    var loader = document.getElementById("loader");
    if (!loader) return;
    var startedAt = performance.now(), done = false;
    function hide() {
      if (done) return;
      done = true;
      loader.classList.add("loader--hidden");
      setTimeout(function () { loader.remove(); }, 600);
    }
    function hideAfterMinimum() { setTimeout(hide, Math.max(0, 900 - (performance.now() - startedAt))); }
    if (document.readyState === "complete") hideAfterMinimum();
    else window.addEventListener("load", hideAfterMinimum);
    setTimeout(hide, 5000);
  }

  /* 3. NAVBAR SHADOW: depth appears only once content scrolls beneath the bar. */
  function initNavShadow() {
    var nav = document.getElementById("siteNav");
    if (!nav) return;
    function update() { nav.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* 4. SCROLL REVEAL (Intersection Observer): each element animates once, then is released. */
  function initReveal() {
    var items = document.querySelectorAll("[data-reveal]");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!("IntersectionObserver" in window) || reduce) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { observer.observe(el); });
  }

  /* 5. FOOTER YEAR */
  function initYear() {
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();
  }

  initServices();
  initLoader();
  initNavShadow();
  initReveal();
  initYear();
})();
