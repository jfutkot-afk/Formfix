/* FormFix – language switch, mobile menu, scroll effects, contact form */
(function () {
  "use strict";
  document.documentElement.classList.replace("no-js", "js");
  var LANGS = ["de", "en", "sq"];
  var dict = window.I18N || {};

  /* ---------- Language ---------- */
  // Remember the German text from the HTML so we can switch back to it.
  var textEls = document.querySelectorAll("[data-i18n]");
  var phEls = document.querySelectorAll("[data-i18n-placeholder]");
  textEls.forEach(function (el) { el.dataset.de = el.innerHTML; });
  phEls.forEach(function (el) { el.dataset.dePh = el.getAttribute("placeholder") || ""; });

  function t(key, lang) {
    lang = lang || currentLang;
    return (dict[lang] && dict[lang][key]) || (dict.de && dict.de[key]) || "";
  }

  var currentLang = "de";
  function setLang(lang) {
    if (LANGS.indexOf(lang) === -1) lang = "de";
    currentLang = lang;
    document.documentElement.lang = lang;
    textEls.forEach(function (el) {
      var v = lang === "de" ? el.dataset.de : (dict[lang] || {})[el.dataset.i18n];
      if (v) el.innerHTML = v;
    });
    phEls.forEach(function (el) {
      var v = lang === "de" ? el.dataset.dePh : (dict[lang] || {})[el.dataset.i18nPlaceholder];
      if (v) el.setAttribute("placeholder", v);
    });
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    try { localStorage.setItem("formfix-lang", lang); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem("formfix-lang"); } catch (e) {}
  setLang(saved || "de");   // German is the default
  document.querySelectorAll(".lang-switch button").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });

  /* ---------- Light / dark theme ---------- */
  var themeBtn = document.querySelector(".theme-toggle");
  var syncThemeBtn = function () {
    if (themeBtn) themeBtn.textContent = document.documentElement.classList.contains("theme-light") ? "☾" : "☀";
  };
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var light = document.documentElement.classList.toggle("theme-light");
      try { localStorage.setItem("formfix-theme", light ? "light" : "dark"); } catch (e) {}
      syncThemeBtn();
    });
  }
  syncThemeBtn();

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var targets = document.querySelectorAll(".reveal, .stop");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.18 });
    targets.forEach(function (el) { io.observe(el); });
  } else {
    targets.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Winding road through the stops ---------- */
  var road = document.getElementById("road");
  var svg = road && road.querySelector(".road-svg");
  if (road && svg) {
    var NS = "http://www.w3.org/2000/svg";
    var drive = null, driveLen = 0, roadTop = 0, roadEnd = 0;

    var pointOf = function (el) {
      var r = el.getBoundingClientRect(), base = road.getBoundingClientRect();
      return { x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top };
    };

    var drawRoad = function () {
      var markers = road.querySelectorAll(".stop-marker");
      var flag = road.querySelector(".finish-flag");
      if (!markers.length) return;
      var narrow = window.innerWidth <= 900;
      var swing = narrow ? 14 : 70;          // how far the road bends sideways

      var pts = [];
      var first = pointOf(markers[0]);
      pts.push({ x: first.x, y: 0 });
      markers.forEach(function (m) { pts.push(pointOf(m)); });
      if (flag) pts.push(pointOf(flag));

      // Smooth S-curves: each segment bends to alternating sides
      var d = "M" + pts[0].x + " " + pts[0].y;
      for (var i = 1; i < pts.length; i++) {
        var a = pts[i - 1], b = pts[i], dy = b.y - a.y, side = (i % 2 ? 1 : -1) * swing;
        d += " C" + (a.x + side) + " " + (a.y + dy / 3) + " " + (b.x + side) + " " + (b.y - dy / 3) + " " + b.x + " " + b.y;
      }

      var h = road.offsetHeight;
      svg.setAttribute("viewBox", "0 0 " + road.offsetWidth + " " + h);
      svg.innerHTML =
        '<defs><linearGradient id="roadGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="' + h + '">' +
        '<stop offset="0" stop-color="#e5232f"/><stop offset="1" stop-color="#2e7bff"/></linearGradient></defs>';
      ["edge", "asphalt", "lane", "drive"].forEach(function (cls) {
        var path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", cls);
        svg.appendChild(path);
      });
      drive = svg.querySelector(".drive");
      driveLen = drive.getTotalLength();
      drive.style.strokeDasharray = driveLen;
      roadTop = pts[0].y; roadEnd = pts[pts.length - 1].y;
      updateDrive();
    };

    // The coloured line "drives" along the road as you scroll
    var updateDrive = function () {
      if (!drive) return;
      var r = road.getBoundingClientRect();
      var reached = window.innerHeight * 0.6 - r.top;
      var f = Math.min(Math.max((reached - roadTop) / (roadEnd - roadTop), 0), 1);
      drive.style.strokeDashoffset = driveLen * (1 - f);
    };

    window.addEventListener("scroll", updateDrive, { passive: true });
    if ("ResizeObserver" in window) new ResizeObserver(drawRoad).observe(road);
    else window.addEventListener("resize", drawRoad);
    window.addEventListener("load", drawRoad);
    drawRoad();
  }

  /* ---------- Contact form ---------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var status = form.querySelector(".form-status");
    var show = function (key) { status.textContent = t(key); status.classList.add("show"); };

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) { show("form.invalid"); return; }
      if (form.elements._gotcha && form.elements._gotcha.value) return; // spam bot

      var endpoint = form.dataset.endpoint;
      if (!endpoint) { show("form.demo"); return; }  // not connected yet

      fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          form.reset();
          show("form.ok");
        })
        .catch(function () { show("form.err"); });
    });
  }
})();
