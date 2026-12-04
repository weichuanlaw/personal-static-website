/* ==========================================================================
   Skills across my career (bubble timeline)
   --------------------------------------------------------------------------
   EDIT THE DATA BELOW to update the chart.
   - eras:   bands along the top. start/end are years; decimals = part of a year
             (2019.5 = mid-2019). Use end: null for "present". "short" is the
             label used on small screens.
   - lanes:  one row per skillset. levels maps year -> 1 (occasional),
             2 (regular) or 3 (core skill that year).
   ========================================================================== */
(function () {
  "use strict";

  var DATA = {
    from: 2008,
    eras: [
      { label: "Diploma, NYP", short: "NYP", start: 2008.25, end: 2010.25, kind: "edu" },
      { label: "B.Eng.", short: "NTU", start: 2010.25, end: 2013.55, kind: "edu" },
      { label: "Robotics & automation R&D", short: "Robotics", start: 2013.55, end: 2019.5, kind: "work" },
      { label: "Rehabilitation robotics", short: "Rehab", start: 2019.5, end: 2024.5, kind: "work" },
      { label: "Digital twin, TCOMS", short: "TCOMS", start: 2024.5, end: null, kind: "work" }
    ],
    families: {
      hw: "Robotics & hardware",
      sw: "Software & visualization",
      data: "Data & cloud"
    },
    lanes: [
      { name: "Mechanical design & CAD", family: "hw", tools: "SolidWorks, mechanism design, prototyping",
        levels: { 2008: 1, 2009: 2, 2010: 2, 2011: 2, 2012: 2, 2013: 3, 2014: 3, 2015: 3, 2016: 3, 2017: 3, 2018: 3, 2019: 3, 2020: 2, 2021: 2, 2022: 2, 2023: 2, 2024: 1 } },
      { name: "Robotics & control", family: "hw", tools: "Mechatronics, sensors, automation, ROS",
        levels: { 2008: 2, 2009: 2, 2010: 2, 2011: 2, 2012: 2, 2013: 3, 2014: 3, 2015: 3, 2016: 3, 2017: 3, 2018: 3, 2019: 3, 2020: 3, 2021: 3, 2022: 3, 2023: 3, 2024: 1 } },
      { name: "3D rendering & simulation", family: "sw", tools: "Photorealistic rendering, RViz, Gazebo, MuJoCo, Unity",
        levels: { 2014: 2, 2015: 2, 2016: 2, 2017: 2, 2018: 2, 2019: 2, 2020: 3, 2021: 3, 2022: 3, 2023: 3, 2024: 2, 2025: 2, 2026: 2 } },
      { name: "C++ & desktop apps", family: "sw", tools: "C++, Qt, Boost, multithreading",
        levels: { 2017: 1, 2018: 2, 2019: 2, 2020: 2, 2021: 2, 2022: 2, 2023: 2, 2024: 1 } },
      { name: "Python & machine learning", family: "sw", tools: "Python, pandas, TensorFlow, PyTorch, scikit-learn",
        levels: { 2019: 1, 2020: 2, 2021: 2, 2022: 2, 2023: 2, 2024: 3, 2025: 3, 2026: 3 } },
      { name: "Web & full-stack", family: "sw", tools: "JavaScript, React, Flask, Plotly Dash, Socket.IO",
        levels: { 2020: 1, 2021: 2, 2022: 2, 2023: 2, 2024: 3, 2025: 3, 2026: 3 } },
      { name: "Data engineering & streaming", family: "data", tools: "SQL, TimescaleDB, Redis, Celery, Kafka, Flink",
        levels: { 2024: 2, 2025: 3, 2026: 3 } },
      { name: "DevOps & cloud", family: "data", tools: "Docker, Docker Compose, Grafana, AWS",
        levels: { 2024: 2, 2025: 2, 2026: 3 } }
    ]
  };

  var LEVEL = { 1: "Occasional use", 2: "Regular use", 3: "Core skill" };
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

  function eraAt(year) {
    var mid = year + 0.5, hit = null;
    DATA.eras.forEach(function (e) { if (mid >= e.start && mid < (e.end || present + 1)) hit = e; });
    return hit;
  }

  // Table view (accessible alternative)
  if (table) {
    DATA.lanes.forEach(function (l) {
      var peak = Object.keys(l.levels).filter(function (y) { return l.levels[y] === 3; });
      var tr = document.createElement("tr");
      tr.innerHTML = "<th scope='row'>" + l.name + "</th><td>" + DATA.families[l.family] + "</td><td>" + yearsOf(l) +
        "</td><td>" + (peak.length ? peak[0] + "–" + (+peak[peak.length - 1] >= now.getFullYear() ? "now" : peak[peak.length - 1]) : "–") +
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
    var rMax = Math.max(6, Math.min(11, colW * 0.42));
    var radius = { 1: Math.max(4, rMax * 0.42), 2: Math.max(5.5, rMax * 0.7), 3: rMax };
    var eraH = 26, eraGap = 18;
    var laneLabelH = narrow ? 18 : 0;
    var laneH = Math.max(34, rMax * 2 + 14) + laneLabelH;
    var top = eraH + eraGap;
    var axisH = 28;
    var H = top + DATA.lanes.length * laneH + axisH;
    var x = function (yr) { return labelW + (yr - DATA.from) * colW; };

    plot.innerHTML = "";
    circles = [];
    var svg = el("svg", { width: W, height: H, viewBox: "0 0 " + W + " " + H, role: "img",
      "aria-label": "Bubble timeline of skillsets used from " + DATA.from + " to now. A table version follows." }, plot);

    // column highlight (hover)
    var colHi = el("rect", { class: "stl__colhi", x: 0, y: top - 6, width: colW, height: DATA.lanes.length * laneH + 6, rx: 6 }, svg);

    // eras
    DATA.eras.forEach(function (e) {
      var x0 = x(e.start) + 1, x1 = x(e.end || present) - 1;
      var g = el("g", { class: "stl__era stl__era--" + e.kind }, svg);
      el("rect", { x: x0, y: 0, width: Math.max(2, x1 - x0), height: eraH, rx: 6 }, g);
      var t = el("text", { x: x0 + 8, y: eraH / 2 + 4 }, g);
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
    var axisY = top + DATA.lanes.length * laneH + 18;
    var step = colW < 22 ? 4 : colW < 36 ? 2 : 1;
    for (var yr = DATA.from; yr < to; yr++) {
      if ((yr - DATA.from) % step === 0 || yr === to - 1) {
        var lab = el("text", { class: "stl__axis", x: x(yr) + colW / 2, y: axisY, "text-anchor": "middle" }, svg);
        lab.textContent = narrow ? "’" + String(yr).slice(2) : yr;
      }
    }

    // lanes
    DATA.lanes.forEach(function (lane, i) {
      var y0 = top + i * laneH;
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
        if (yr < DATA.from || yr >= to) return;
        var c = el("circle", {
          class: "stl__dot stl__dot--" + lane.family + (drawn || reduceMotion ? "" : " is-pending"),
          cx: x(yr) + colW / 2, cy: cy, r: radius[lv]
        }, svg);
        c.style.transitionDelay = (reduceMotion ? 0 : (yr - DATA.from) * 30 + i * 20) + "ms";
        circles.push({ el: c, lane: lane, year: yr, level: lv, cx: x(yr) + colW / 2, cy: cy, r: radius[lv] });
      });
    });

    // interaction
    function hide() {
      tip.hidden = true;
      colHi.classList.remove("is-on");
      circles.forEach(function (d) { d.el.classList.remove("is-hot", "is-dim"); });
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
      });
      var era = eraAt(best.year);
      tip.innerHTML = "<span class='stl__tip-k'><i class='stl__sw stl__sw--" + best.lane.family + "'></i>" + best.lane.name +
        "</span><b>" + best.year + " · " + LEVEL[best.level] + "</b>" +
        (era ? "<span class='stl__tip-era'>" + era.label + "</span>" : "") +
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
    circles.forEach(function (d) { d.el.classList.remove("is-pending"); });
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
