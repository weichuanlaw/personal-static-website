/* ==========================================================================
   Skills across my career (bubble timeline)
   --------------------------------------------------------------------------
   EDIT THE DATA BELOW to update the chart (source: assets/docs/Timeline.xlsx).
   - eras:   bands along the top. start/end are years; decimals = part of a year
             (2019.5 = mid-2019). Use end: null for "present". "row" (optional)
             is the band row (0 = top) for overlapping bands. "short" is the
             label used when space is tight.
   - lanes:  one row per skillset. levels maps year -> share of that year's
             time, out of 10 (each year's lanes add up to 10). 0 = not shown.
   ========================================================================== */
(function () {
  "use strict";

  var DATA = {
    from: 2013,
    total: 10,
    eras: [
      { label: "Robotics & automation R&D", short: "Robotics", start: 2013, end: 2019.5, kind: "work" },
      { label: "Rehabilitation robotics", short: "Rehab", start: 2019.5, end: 2024.5, kind: "work" },
      { label: "Digital twin, TCOMS", short: "TCOMS", start: 2024.5, end: null, kind: "work" }
    ],
    families: {
      hw: "Robotics & hardware",
      sw: "Software & web",
      data: "Data & cloud",
      side: "Side project"
    },
    lanes: [
      // ordered by when each skill was most used, so the circles step diagonally
      { name: "Automation & Control", family: "hw", tools: "Mechatronics, sensors, automation, PLCs, control systems, embedded systems",
        levels: { 2013: 2, 2014: 5, 2015: 3, 2016: 1 } },
      { name: "Mechanical Design & CAD", family: "hw", tools: "SolidWorks, mechanism design, prototyping, part assembly, 3D printing",
        levels: { 2013: 7, 2014: 4, 2015: 5, 2016: 7, 2017: 7, 2018: 7, 2019: 7, 2020: 7, 2021: 7, 2022: 4, 2023: 1 } },
      { name: "Engineering Simulation & CFD", family: "hw", tools: "Ansys, finite element analysis",
        levels: { 2013: 1, 2014: 1, 2015: 2, 2016: 2, 2017: 3, 2018: 3, 2019: 3, 2020: 3, 2021: 3, 2022: 2, 2023: 1 } },
      { name: "C++ & Desktop Apps", family: "sw", tools: "C++, Qt, Boost, multithreading",
        levels: { 2022: 3, 2023: 4, 2024: 3 } },
      { name: "Data Engineering & Streaming", family: "data", tools: "SQL, TimescaleDB, Redis, Celery, Kafka, Docker",
        levels: { 2022: 1, 2023: 2, 2024: 2, 2025: 2, 2026: 2 } },
      { name: "Python & Full-stack Web Apps", family: "sw", tools: "Python, JavaScript, React, Flask, Plotly Dash, Socket.IO",
        levels: { 2023: 2, 2024: 5, 2025: 8, 2026: 8 } }
    ],
    // side projects in personal time: drawn separately below the main lanes and
    // NOT counted in the yearly total (same 0-10 scale, for circle size only)
    side: [
      { name: "Stock Screening App (C++ / Qt)", family: "side", tools: "C++, Qt, technical indicators, backtesting, time-series analysis",
        levels: { 2016: 1, 2017: 2, 2018: 2, 2019: 2, 2020: 2, 2021: 2, 2022: 2, 2023: 1, 2024: 1 } }
    ]
  };
  DATA.side.forEach(function (l) { l.side = true; });
  var ROWS = DATA.lanes.concat(DATA.side);

  function share(v, lane) { return lane && lane.side ? "Side project, personal time" : Math.round(v / DATA.total * 100) + "% of my time"; }
  var maxLevel = 1;
  ROWS.forEach(function (l) { for (var y in l.levels) maxLevel = Math.max(maxLevel, l.levels[y]); });
  var NS = "http://www.w3.org/2000/svg";

  var root = document.querySelector("[data-skills-timeline]");
  if (!root) return;
  var plot = root.querySelector(".stl__plot");
  var tip = root.querySelector(".stl__tip");
  var table = root.querySelector(".stl__table tbody");
  var now = new Date();
  var to = now.getFullYear() + 1; // axis end (exclusive)
  var present = now.getFullYear() + (now.getMonth() + 1) / 12;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function yearsOf(lane) {
    var ys = Object.keys(lane.levels).map(Number).sort(function (a, b) { return a - b; });
    return ys.length ? ys[0] + "–" + (ys[ys.length - 1] >= now.getFullYear() ? "now" : ys[ys.length - 1]) : "";
  }

  function erasAt(year) {
    var mid = year + 0.5;
    return DATA.eras.filter(function (e) { return mid >= e.start && mid < (e.end || present + 1); });
  }

  // [2013, 2016, 2017, 2018] -> "2013, 2016–2018"
  function ranges(ys) {
    var out = [], s = ys[0], p = ys[0];
    for (var i = 1; i <= ys.length; i++) {
      if (i < ys.length && ys[i] === p + 1) { p = ys[i]; continue; }
      var end = p >= now.getFullYear() ? "now" : p;
      out.push(s === p ? String(end) : s + "–" + end);
      s = p = ys[i];
    }
    return out.join(", ");
  }

  // Table view (accessible alternative)
  if (table) {
    ROWS.forEach(function (l) {
      var ys = Object.keys(l.levels).map(Number).filter(function (y) { return l.levels[y] > 0; }).sort(function (a, b) { return a - b; });
      var top = Math.max.apply(null, ys.map(function (y) { return l.levels[y]; }));
      var peak = ys.filter(function (y) { return l.levels[y] === top; });
      var tr = document.createElement("tr");
      tr.innerHTML = "<th scope='row'>" + l.name + "</th><td>" + DATA.families[l.family] + "</td><td>" + yearsOf(l) +
        "</td><td>" + (l.side ? "Side project, personal time" : Math.round(top / DATA.total * 100) + "% (" + ranges(peak) + ")") +
        "</td><td>" + l.tools + "</td>";
      table.appendChild(tr);
    });
  }

  var drawn = false, circles = [];

  function render() {
    var W = plot.clientWidth;
    if (!W) return;
    var narrow = W < 640;
    var labelW = narrow ? 0 : Math.min(220, W * 0.24);
    var padR = 8;
    var nYears = to - DATA.from;
    var colW = (W - labelW - padR) / nYears;
    var rMax = Math.max(9, Math.min(15, colW * 0.46));
    // circle area is proportional to share of time (floor keeps the number inside legible)
    var rMin = 7;
    var radius = function (v) { return Math.max(rMin, rMax * Math.sqrt(v / maxLevel)); };
    var eraRows = 1 + Math.max.apply(null, DATA.eras.map(function (e) { return e.row || 0; }));
    var eraRowH = 22, eraRowGap = 4;
    var eraH = eraRows * eraRowH + (eraRows - 1) * eraRowGap, eraGap = 18;
    var laneLabelH = narrow ? 18 : 0;
    var laneH = Math.max(34, rMax * 2 + 14) + laneLabelH;
    var top = eraH + eraGap;
    var axisH = 28;
    var sideGap = DATA.side.length ? 30 : 0; // divider + caption above side-project lanes
    var lanesH = ROWS.length * laneH + sideGap;
    var laneY = function (i) { return top + i * laneH + (i >= DATA.lanes.length ? sideGap : 0); };
    var H = top + lanesH + axisH;
    var x = function (yr) { return labelW + (yr - DATA.from) * colW; };

    plot.innerHTML = "";
    circles = [];
    var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "Bubble timeline of skillsets used from " + DATA.from + " to now. A table version follows." }, plot);

    // column highlight (hover)
    var colHi = el("rect", { class: "stl__colhi", x: 0, y: top - 6, width: colW, height: lanesH + 6, rx: 6 }, svg);

    // eras
    DATA.eras.forEach(function (e) {
      var x0 = x(e.start) + 1, x1 = x(e.end || present) - 1;
      var g = el("g", { class: "stl__era stl__era--" + e.kind }, svg);
      var ey = (e.row || 0) * (eraRowH + eraRowGap);
      el("rect", { x: x0, y: ey, width: Math.max(2, x1 - x0), height: eraRowH, rx: 6 }, g);
      var t = el("text", { x: x0 + 8, y: ey + eraRowH / 2 + 4 }, g);
      t.textContent = e.label;
      // fit label: shorten, then drop
      var avail = x1 - x0 - 12;
      if (t.getComputedTextLength() > avail) {
        t.textContent = e.label.split(",")[0];
        if (t.getComputedTextLength() > avail) t.textContent = e.short || "";
        if (t.getComputedTextLength() > avail) t.textContent = "";
      }
      if (t.textContent !== e.label) {
        var title = el("title", {}, g); title.textContent = e.label;
      }
    });

    // year gridlines + axis
    var axisY = top + lanesH + 18;

    // side-project divider
    if (DATA.side.length) {
      var dy = top + DATA.lanes.length * laneH + 6;
      el("line", { class: "stl__divider", x1: 0, x2: W - padR, y1: dy, y2: dy }, svg);
      el("text", { class: "stl__divider-label", x: 0, y: dy + 17 }, svg).textContent =
        "Side projects (personal time, not counted above)";
    }
    var step = colW < 22 ? 4 : colW < 36 ? 2 : 1;
    for (var yr = DATA.from; yr < to; yr++) {
      if ((yr - DATA.from) % step === 0 || yr === to - 1) {
        var lab = el("text", { class: "stl__axis", x: x(yr) + colW / 2, y: axisY, "text-anchor": "middle" }, svg);
        lab.textContent = narrow ? "’" + String(yr).slice(2) : yr;
      }
    }

    // lanes
    ROWS.forEach(function (lane, i) {
      var y0 = laneY(i);
      var cy = y0 + laneLabelH + (laneH - laneLabelH) / 2;
      el("line", { class: "stl__lane", x1: labelW, x2: W - padR, y1: cy, y2: cy }, svg);
      var name = el("text", { class: "stl__label", x: narrow ? 0 : 0, y: narrow ? y0 + 12 : cy + 4 }, svg);
      name.textContent = lane.name;
      if (!narrow && name.getComputedTextLength() > labelW - 12) {
        // two-line label
        var words = lane.name.split(" "), half = Math.ceil(words.length / 2);
        name.textContent = "";
        el("tspan", { x: 0, dy: -4 }, name).textContent = words.slice(0, half).join(" ");
        el("tspan", { x: 0, dy: 15 }, name).textContent = words.slice(half).join(" ");
      }
      Object.keys(lane.levels).forEach(function (k) {
        var yr = +k, lv = lane.levels[k];
        if (yr < DATA.from || yr >= to || !(lv > 0)) return;
        var c = el("circle", {
          class: "stl__dot stl__dot--" + lane.family + (drawn || reduceMotion ? "" : " is-pending"),
          cx: x(yr) + colW / 2, cy: cy, r: radius(lv)
        }, svg);
        var delay = (reduceMotion ? 0 : (yr - DATA.from) * 30 + i * 20) + "ms";
        c.style.transitionDelay = delay;
        var r = radius(lv);
        var num = el("text", {
          class: "stl__num" + (drawn || reduceMotion ? "" : " is-pending"),
          x: x(yr) + colW / 2, y: cy, "text-anchor": "middle", "dominant-baseline": "central",
          "font-size": Math.max(9, Math.min(13, r * 0.95)).toFixed(1), "aria-hidden": "true"
        }, svg);
        num.textContent = lv;
        num.style.transitionDelay = delay;
        circles.push({ el: c, num: num, lane: lane, year: yr, level: lv, cx: x(yr) + colW / 2, cy: cy, r: r });
      });
    });

    // interaction
    function hide() {
      tip.hidden = true;
      colHi.classList.remove("is-on");
      circles.forEach(function (d) { d.el.classList.remove("is-hot", "is-dim"); d.num.classList.remove("is-dim"); });
    }
    function show(evt) {
      var box = svg.getBoundingClientRect();
      var px = evt.clientX - box.left, py = evt.clientY - box.top;
      var best = null, bestD = Infinity;
      circles.forEach(function (d) {
        var dx = d.cx - px, dy = d.cy - py, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < bestD) { bestD = dist; best = d; }
      });
      if (!best || bestD > Math.max(18, colW * 0.75)) { hide(); return; }
      colHi.setAttribute("x", best.cx - colW / 2);
      colHi.classList.add("is-on");
      circles.forEach(function (d) {
        d.el.classList.toggle("is-hot", d === best);
        d.el.classList.toggle("is-dim", d !== best && d.year !== best.year);
        d.num.classList.toggle("is-dim", d !== best && d.year !== best.year);
      });
      var eras = erasAt(best.year);
      tip.innerHTML = "<span class='stl__tip-k'><i class='stl__sw stl__sw--" + best.lane.family + "'></i>" + best.lane.name +
        "</span><b>" + best.year + " · " + share(best.level, best.lane) + "</b>" +
        (eras.length ? "<span class='stl__tip-era'>" + eras.map(function (e) { return e.label; }).join(", ") + "</span>" : "") +
        "<span class='stl__tip-tools'>" + best.lane.tools + "</span>";
      tip.hidden = false;
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var left = best.cx + 14;
      if (left + tw > W) left = best.cx - tw - 14;
      var topPos = Math.max(0, Math.min(H - th, best.cy - th / 2));
      tip.style.left = Math.max(0, left) + "px";
      tip.style.top = topPos + "px";
    }
    svg.addEventListener("pointermove", show);
    svg.addEventListener("pointerdown", show);
    svg.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") hide(); });
  }

  function animateIn() {
    drawn = true;
    circles.forEach(function (d) { d.el.classList.remove("is-pending"); d.num.classList.remove("is-pending"); });
  }

  render();
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { requestAnimationFrame(animateIn); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(plot);
  } else {
    drawn = true;
  }

  var lastW = plot.clientWidth, rt;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(function () { if (plot.clientWidth !== lastW) { lastW = plot.clientWidth; render(); } }, 120);
  });
  // re-render once web fonts load so label measurements are right
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
})();
