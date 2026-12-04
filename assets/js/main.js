/* ==========================================================================
   Law Wei Chuan | Personal Portfolio
   Vanilla JS, no dependencies.
   ========================================================================== */
(function () {
  "use strict";

  /* ---- Site-wide settings: edit here ---- */
  var SITE = {
    lastUpdated: "Dec 2026",
    email: "weichuanlaw@hotmail.com"
  };

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  root.classList.remove("no-js");

  /* ---------- Footer meta ---------- */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-last-updated]").forEach(function (el) { el.textContent = SITE.lastUpdated; });

  /* ---------- Theme toggle ---------- */
  $$(".theme-toggle").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
      btn.setAttribute("aria-label", next === "light" ? "Switch to dark theme" : "Switch to light theme");
    });
  });

  /* ---------- Navigation ---------- */
  var nav = $(".nav");
  var toTop = $(".to-top");
  var progress = $(".progress");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (nav) nav.classList.toggle("is-scrolled", y > 24);
    if (toTop) toTop.classList.toggle("is-visible", y > 700);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = "scaleX(" + (h > 0 ? Math.min(y / h, 1) : 0) + ")";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toTop) toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });

  var navToggle = $(".nav__toggle");
  if (nav && navToggle) {
    var closeMenu = function () { nav.classList.remove("is-open"); navToggle.setAttribute("aria-expanded", "false"); };
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    $$(".nav__link", nav).forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    document.addEventListener("click", function (e) { if (nav.classList.contains("is-open") && !nav.contains(e.target)) closeMenu(); });
  }

  /* ---------- Scroll-spy (nav links + table of contents) ---------- */
  // Highlights the last target whose top has scrolled past a line 35% down the viewport,
  // so nested sub-headings win over their parent section.
  function scrollSpy(links) {
    var targets = [];
    links.forEach(function (a) {
      var el = document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1)));
      if (el) targets.push({ el: el, link: a });
    });
    if (!targets.length) return;
    var ticking = false;
    function update() {
      ticking = false;
      var line = window.innerHeight * 0.35, current = null;
      targets.forEach(function (t) { if (t.el.getBoundingClientRect().top <= line) current = t; });
      var atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) current = targets[targets.length - 1];
      targets.forEach(function (t) { t.link.classList.toggle("is-active", t === current); });
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
  scrollSpy($$('.nav__link[href^="#"]'));
  scrollSpy($$('.toc a[href^="#"]'));

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var rio = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); obs.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { rio.observe(el); });
  }

  /* ---------- Typed role text ---------- */
  var typed = $("[data-typed]");
  if (typed) {
    var words = JSON.parse(typed.getAttribute("data-typed"));
    if (reduceMotion) {
      typed.textContent = words[0];
    } else {
      var wi = 0, ci = 0, deleting = false;
      (function tick() {
        var word = words[wi];
        typed.textContent = word.slice(0, ci);
        var delay = deleting ? 35 : 70;
        if (!deleting && ci === word.length) { delay = 1900; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; delay = 350; }
        ci += deleting ? -1 : 1;
        if (ci < 0) ci = 0;
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------- Animated counters ---------- */
  var counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        obs.unobserve(en.target);
        var el = en.target, end = +el.getAttribute("data-count"), suffix = el.getAttribute("data-suffix") || "";
        if (reduceMotion) { el.textContent = end + suffix; return; }
        var start = performance.now(), dur = 1400;
        (function step(now) {
          var p = Math.min((now - start) / dur, 1);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
          if (p < 1) requestAnimationFrame(step);
        })(start);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- Tabs ---------- */
  $$("[data-tabs]").forEach(function (group) {
    var tabs = $$('[role="tab"]', group);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t); });
      t.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length], true);
        if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---------- Gallery filters ---------- */
  $$(".filters").forEach(function (bar) {
    var btns = $$("[data-filter]", bar);
    var tiles = $$("[data-cat]");
    var count = $(".gallery-count");
    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        var f = b.getAttribute("data-filter"), shown = 0;
        btns.forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        tiles.forEach(function (t) {
          var on = f === "all" || t.getAttribute("data-cat") === f;
          t.classList.toggle("is-hidden", !on);
          if (on) { shown++; t.classList.add("is-visible"); }
        });
        if (count) count.textContent = shown + (shown === 1 ? " work" : " works") + " · click any image to view full size";
      });
    });
  });

  /* ---------- Copy email ---------- */
  $$("[data-copy-email]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var toast = $(".copy-toast");
      var done = function () { if (toast) { toast.textContent = "Email address copied to clipboard ✓"; setTimeout(function () { toast.textContent = ""; }, 2600); } };
      if (navigator.clipboard) navigator.clipboard.writeText(SITE.email).then(done, function () { window.location.href = "mailto:" + SITE.email; });
      else window.location.href = "mailto:" + SITE.email;
    });
  });

  /* ---------- Lightbox ---------- */
  var lbTriggers = $$("[data-lightbox]");
  if (lbTriggers.length) {
    var icon = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>"; };
    var lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML =
      '<div class="lightbox__bar"><span class="lightbox__counter"></span>' +
      '<button class="lb-btn lb-close" type="button" aria-label="Close">' + icon('<path d="M18 6 6 18M6 6l12 12"/>') + "</button></div>" +
      '<div class="lightbox__stage">' +
      '<button class="lb-btn lb-prev" type="button" aria-label="Previous image">' + icon('<path d="m15 18-6-6 6-6"/>') + "</button>" +
      '<img class="lightbox__img" alt="">' +
      '<button class="lb-btn lb-next" type="button" aria-label="Next image">' + icon('<path d="m9 18 6-6-6-6"/>') + "</button></div>" +
      '<div class="lightbox__caption" aria-live="polite"></div>';
    document.body.appendChild(lb);

    var lbImg = $(".lightbox__img", lb), lbCap = $(".lightbox__caption", lb), lbCount = $(".lightbox__counter", lb);
    var items = [], index = 0, lastFocus = null;

    var show = function (i) {
      index = (i + items.length) % items.length;
      var it = items[index];
      lbImg.classList.remove("is-loaded");
      lbImg.onload = function () { lbImg.classList.add("is-loaded"); };
      lbImg.src = it.getAttribute("href");
      lbImg.alt = it.getAttribute("data-caption") || "";
      lbCap.textContent = it.getAttribute("data-caption") || "";
      lbCount.textContent = (index + 1) + " / " + items.length;
      if (lbImg.complete) lbImg.classList.add("is-loaded");
    };
    var open = function (trigger) {
      var group = trigger.getAttribute("data-lightbox");
      items = lbTriggers.filter(function (t) { return t.getAttribute("data-lightbox") === group && !t.classList.contains("is-hidden"); });
      lb.classList.toggle("lightbox--single", items.length < 2);
      lastFocus = document.activeElement;
      show(items.indexOf(trigger));
      lb.classList.add("is-open");
      document.body.classList.add("lb-lock");
      $(".lb-close", lb).focus();
    };
    var close = function () {
      lb.classList.remove("is-open");
      document.body.classList.remove("lb-lock");
      if (lastFocus) lastFocus.focus();
    };

    lbTriggers.forEach(function (t) {
      t.addEventListener("click", function (e) { e.preventDefault(); open(t); });
    });
    $(".lb-close", lb).addEventListener("click", close);
    $(".lb-prev", lb).addEventListener("click", function () { show(index - 1); });
    $(".lb-next", lb).addEventListener("click", function () { show(index + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb || e.target.classList.contains("lightbox__stage")) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(index + 1);
      else if (e.key === "ArrowLeft") show(index - 1);
      else if (e.key === "Tab") {
        var f = $$("button", lb).filter(function (b) { return b.offsetParent !== null; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var touchX = null;
    lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ---------- Hero network canvas ---------- */
  var canvas = $(".hero__canvas");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var pts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), raf = null, running = true;
    var mouse = { x: -9999, y: -9999 };

    var accent = function () { return getComputedStyle(root).getPropertyValue("--accent").trim() || "#38bdf8"; };
    var hexToRgb = function (hex) {
      var m = hex.replace("#", "");
      if (m.length === 3) m = m.split("").map(function (c) { return c + c; }).join("");
      var n = parseInt(m, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };

    var resize = function () {
      var r = canvas.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(90, Math.floor((W * H) / 16000));
      pts = [];
      for (var i = 0; i < count; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.6 + .6 });
      }
    };

    var draw = function () {
      var c = hexToRgb(accent());
      var rgb = c[0] + "," + c[1] + "," + c[2];
      ctx.clearRect(0, 0, W, H);
      var maxD = 140;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduceMotion) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          var mdx = p.x - mouse.x, mdy = p.y - mouse.y, md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 120) { p.x += mdx / md * 0.8; p.y += mdy / md * 0.8; }
        }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < maxD * maxD) {
            ctx.strokeStyle = "rgba(" + rgb + "," + (0.22 * (1 - Math.sqrt(d) / maxD)) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(" + rgb + ",.75)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running && !reduceMotion) raf = requestAnimationFrame(draw);
    };

    resize(); draw();
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { resize(); if (reduceMotion) draw(); }, 150); });
    canvas.parentElement.addEventListener("mousemove", function (e) {
      var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("mouseleave", function () { mouse.x = mouse.y = -9999; });
    if ("IntersectionObserver" in window && !reduceMotion) {
      new IntersectionObserver(function (en) {
        running = en[0].isIntersecting;
        cancelAnimationFrame(raf);
        if (running) raf = requestAnimationFrame(draw);
      }).observe(canvas);
    }
    $$(".theme-toggle").forEach(function (b) { b.addEventListener("click", function () { if (reduceMotion) draw(); }); });
  }
})();
