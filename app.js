/* norbertbokros.com — live bits */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var TZ = "Europe/Copenhagen", LAT = 56.16, LON = 10.20;
  var SVGNS = "http://www.w3.org/2000/svg";

  /* ───────── time in Aarhus ───────── */
  function aarhusNow() {
    var p = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    var h = +p.hour % 24, m = +p.minute, s = +p.second;
    var localMs = Date.UTC(+p.year, +p.month - 1, +p.day, h, m, s);
    var offsetH = Math.round((localMs - Date.now()) / 36e5 * 4) / 4;
    return { h: h, m: m, s: s, month: +p.month, year: +p.year, day: +p.day, offset: offsetH, frac: h + m / 60 + s / 3600 };
  }
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function hm(x) { x = (x + 24) % 24; var h = Math.floor(x), m = Math.round((x - h) * 60); if (m === 60) { h++; m = 0; } return pad(h % 24) + ":" + pad(m); }

  function tick() {
    var t = aarhusNow();
    $("#clock").textContent = pad(t.h) + ":" + pad(t.m) + ":" + pad(t.s);
    var c2 = $("#clock2"); if (c2) c2.textContent = pad(t.h) + ":" + pad(t.m) + " UTC+" + t.offset;
    placeSun(t);
  }

  var seasons = [
    [1, "Winter · analysis"], [2, "Winter · analysis"], [3, "Spring · planting prep"], [4, "Spring · sowing"],
    [5, "Field season"], [6, "Field season"], [7, "Field season"], [8, "Field season"],
    [9, "Harvest"], [10, "Harvest"], [11, "Late autumn · analysis"], [12, "Winter · analysis"]
  ];

  /* ───────── photoperiod dial ───────── */
  var C = 2 * Math.PI * 98, sun = null;
  function solar(t) {
    var start = Date.UTC(t.year, 0, 0), N = Math.floor((Date.UTC(t.year, t.month - 1, t.day) - start) / 864e5);
    var rad = Math.PI / 180;
    var decl = 23.44 * Math.sin(2 * Math.PI * (N - 81) / 365) * rad;
    var phi = LAT * rad;
    var cosw = (Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(decl)) / (Math.cos(phi) * Math.cos(decl));
    cosw = Math.max(-1, Math.min(1, cosw));
    var dayLen = 2 * Math.acos(cosw) / rad / 15;
    var B = 2 * Math.PI * (N - 81) / 364;
    var eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
    var noon = 12 - LON / 15 - eot / 60 + t.offset;
    return { len: dayLen, rise: noon - dayLen / 2, set: noon + dayLen / 2 };
  }
  function buildDial() {
    var g = $("#dialTicks"); if (!g) return;
    for (var i = 0; i < 96; i++) {
      var a = i / 96 * 2 * Math.PI, major = i % 4 === 0, big = i % 12 === 0;
      var r1 = 106, r2 = big ? 114 : major ? 111 : 108.5;
      var l = document.createElementNS(SVGNS, "line");
      l.setAttribute("x1", 130 - r1 * Math.sin(a)); l.setAttribute("y1", 130 + r1 * Math.cos(a));
      l.setAttribute("x2", 130 - r2 * Math.sin(a)); l.setAttribute("y2", 130 + r2 * Math.cos(a));
      if (major) l.setAttribute("class", "major");
      g.appendChild(l);
    }
    var t = aarhusNow(), s = solar(t), day = $("#dialDay");
    var hrs = Math.floor(s.len), mins = Math.round((s.len - hrs) * 60);
    $("#dayLen").textContent = hrs + "h " + pad(mins) + "m";
    $("#sunTimes").innerHTML = "sunrise " + hm(s.rise) + "<br>sunset " + hm(s.set);
    $("#season").textContent = seasons[t.month - 1][1];
    day.style.strokeDasharray = "0 " + C;
    day.style.strokeDashoffset = -(s.rise / 24) * C;
    setTimeout(function () { day.style.strokeDasharray = (s.len / 24 * C) + " " + C; }, reduce ? 0 : 500);
    sun = $("#dialSun");
  }
  function placeSun(t) {
    if (!sun) return;
    var a = t.frac / 24 * 2 * Math.PI;
    sun.setAttribute("transform", "translate(" + (130 - 98 * Math.sin(a)).toFixed(2) + " " + (130 + 98 * Math.cos(a)).toFixed(2) + ")");
  }

  /* ───────── pulse readout ───────── */
  function pulse() {
    var el = $("#bpm"); if (!el) return;
    setInterval(function () { el.textContent = 62 + Math.round(Math.random() * 5); }, 3200);
  }

  /* ───────── publications: derived numbers ───────── */
  var pubs = (typeof PUBLICATIONS !== "undefined" ? PUBLICATIONS : []).slice().sort(function (a, b) { return b.year - a.year; });
  var articles = pubs.filter(function (p) { return p.type !== "thesis"; });
  function coauthorCount() {
    var set = {};
    pubs.forEach(function (p) {
      p.authors.split(",").forEach(function (a) {
        a = a.trim(); if (!a || /bokros/i.test(a)) return;
        var parts = a.split(/\s+/), init = parts.pop();
        set[(parts.join(" ") + " " + init.charAt(0)).toLowerCase()] = 1;
      });
    });
    return Object.keys(set).length;
  }
  var M = typeof METRICS !== "undefined" ? METRICS : {};
  var derived = { papers: articles.length, coauthors: coauthorCount(), cites_total: M.total, cites_h: M.h, cites_i10: M.i10 };

  /* ───────── counters ───────── */
  function runCounter(el) {
    var key = el.getAttribute("data-count");
    var target = derived[key] != null ? derived[key] : +key;
    if (reduce) { el.textContent = target.toLocaleString("en-US"); return; }
    var t0 = performance.now(), dur = Math.min(2600, 1400 + target * 8);
    (function step(now) {
      var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(target * e).toLocaleString("en-US");
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }

  /* ───────── bars, journals ───────── */
  function buildImpact() {
    var bars = $("#bars"); if (!bars) return;
    var by = {}, ys = articles.map(function (p) { return p.year; });
    var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), max = 0;
    articles.forEach(function (p) { by[p.year] = (by[p.year] || 0) + 1; });
    for (var y = y0; y <= y1; y++) max = Math.max(max, by[y] || 0);
    for (y = y0; y <= y1; y++) {
      var n = by[y] || 0, d = document.createElement("div");
      d.className = "bar" + (n ? "" : " bar--zero");
      d.innerHTML = '<span class="bar__n">' + (n || "") + '</span><span class="bar__col" data-h="' + (n / max * 100) + '%"></span><span class="bar__y">' + String(y).slice(2) + "'</span>";
      bars.appendChild(d);
    }
    var j = {}, ul = $("#journals");
    articles.forEach(function (p) { var name = p.venue.replace(/\s+[\d(].*$/, "").trim(); j[name] = (j[name] || 0) + 1; });
    Object.keys(j).sort(function (a, b) { return j[b] - j[a] || a.localeCompare(b); }).forEach(function (k) {
      var li = document.createElement("li");
      li.innerHTML = k + (j[k] > 1 ? "<b>×" + j[k] + "</b>" : "");
      ul.appendChild(li);
    });
  }
  function buildCites() {
    var panel = $("#citesPanel"); if (!panel || typeof M.total !== "number") return;
    panel.hidden = false;
    $("#citesSrc").textContent = (M.source || "") + (M.updated ? " · " + M.updated : "");
    var yrs = Object.keys(M.perYear || {}).map(Number).sort(), max = 0, wrap = $("#citeBars");
    yrs.forEach(function (y) { max = Math.max(max, M.perYear[y]); });
    yrs.forEach(function (y) {
      var n = M.perYear[y], d = document.createElement("div");
      d.className = "bar" + (n ? "" : " bar--zero");
      d.innerHTML = '<span class="bar__n">' + (n || "") + '</span><span class="bar__col" data-h="' + (max ? n / max * 100 : 0) + '%"></span><span class="bar__y">' + String(y).slice(2) + "'</span>";
      wrap.appendChild(d);
    });
  }
  function growBars() { $$(".bar__col").forEach(function (c, i) { setTimeout(function () { c.style.height = c.getAttribute("data-h"); }, i * 90); }); }

  /* ───────── papers + filters ───────── */
  var TOPIC = {
    biomechanics: ["Biomechanics", "ruler"], genomics: ["Genomics", "cpu"], chemistry: ["Cell wall chemistry", "flask-conical"],
    function: ["Gene function", "flask-conical"], proteomics: ["Proteomics", "scan-line"], microbiome: ["Microbiome", "microscope"], methods: ["Methods", "git-branch"], data: ["Open data", "database"]
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function buildPapers() {
    var list = $("#paperList"); if (!list) return;
    list.innerHTML = pubs.map(function (p) {
      var icon = p.type === "thesis" ? "graduation-cap" : (TOPIC[(p.topics || [])[0]] || [0, "file-text"])[1];
      var authors = esc(p.authors).replace(/Bokros(\s+[A-Z]{1,3})?/g, '<span class="me">$&</span>');
      var title = esc(p.title) + (p.type === "thesis" ? '<span class="paper__kind">' + esc(p.kind || "Thesis") + "</span>" : "");
      return '<li class="paper reveal" data-topics="' + (p.topics || []).join(" ") + '">' +
        '<span class="paper__y">' + p.year + "</span>" +
        '<svg class="ic paper__ic"><use href="#i-' + icon + '"/></svg>' +
        "<div>" +
          '<h3 class="paper__t">' + (p.link ? '<a href="' + esc(p.link) + '">' + title + "</a>" : title) + "</h3>" +
          '<p class="paper__a">' + authors + "</p>" +
          '<p class="paper__v">' + esc(p.venue) + "</p>" +
        "</div>" +
        (p.link ? '<svg class="ic paper__go"><use href="#i-arrow-up-right"/></svg>' : "<span></span>") +
      "</li>";
    }).join("");

    var counts = {}; pubs.forEach(function (p) { (p.topics || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var f = $("#filters");
    var btns = [["all", "All", pubs.length]].concat(Object.keys(TOPIC).filter(function (k) { return counts[k]; }).map(function (k) { return [k, TOPIC[k][0], counts[k]]; }));
    f.innerHTML = btns.map(function (b, i) { return '<button type="button" data-f="' + b[0] + '" aria-pressed="' + (i === 0) + '">' + b[1] + "<span>" + b[2] + "</span></button>"; }).join("");
    f.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      $$("button", f).forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      var k = b.getAttribute("data-f");
      $$(".paper", list).forEach(function (li) {
        var show = k === "all" || (" " + li.getAttribute("data-topics") + " ").indexOf(" " + k + " ") > -1;
        li.classList.toggle("is-hidden", !show);
        if (show) li.classList.add("in");
      });
    });
  }

  /* ───────── terminal ───────── */
  var AI_SCRIPT = [
    ["› ", "add tests for edge cases in the GWAS pipeline"],
    ["", "<span class='ok'>✓</span> tests pass · <span class='r'>reviewed by me</span>"],
    ["› ", "make the genomic prediction run reproducible"],
    ["", "<span class='ok'>✓</span> pinned environment · seeded runs"],
    ["› ", "build and deploy my research website"],
    ["", "<span class='ok'>✓</span> norbertbokros.com is live"]
  ];
  var SCRIPT = [
    ["$ ", "ssh nbokros@cluster"],
    ["", "<span class='ok'>Last login: lab workstation</span>"],
    ["$ ", "sbatch --array=1-12 gwas_stalk_strength.sh"],
    ["", "Submitted batch job <span class='r'>4417203</span>"],
    ["$ ", "squeue -u nbokros"],
    ["", "JOBID        NAME          ST  TIME\n4417203_1    gwas_rpr      <span class='ok'>R</span>   0:42\n4417203_2    gwas_flex     <span class='ok'>R</span>   0:41\n4417203_3    gp_bayesB     <span class='r'>PD</span>  0:00"],
    ["$ ", "Rscript manhattan.R --trait stalk_strength"],
    ["", "<span class='ok'>✓</span> figures/manhattan_stalk_strength.pdf"]
  ];
  function terminal(pre, SCRIPT) {
    if (!pre) return;
    if (reduce) { pre.innerHTML = SCRIPT.map(function (l) { return (l[0] ? "<span class='p'>" + l[0] + "</span>" : "") + l[1]; }).join("\n"); return; }
    var html = "", li = 0;
    function line() {
      if (li >= SCRIPT.length) { setTimeout(function () { html = ""; li = 0; line(); }, 3200); return; }
      var L = SCRIPT[li++];
      if (L[0]) {
        var prefix = html + "<span class='p'>" + L[0] + "</span>", i = 0;
        (function type() {
          pre.innerHTML = prefix + esc(L[1].slice(0, i)) + "<span class='cur'></span>";
          if (i++ < L[1].length) setTimeout(type, 28 + Math.random() * 50);
          else { html = prefix + esc(L[1]) + "\n"; setTimeout(line, 420); }
        })();
      } else {
        html += L[1] + "\n"; pre.innerHTML = html + "<span class='cur'></span>";
        pre.parentNode.scrollTop = 1e6;
        setTimeout(line, 700);
      }
    }
    line();
  }

  /* ───────── the vine ───────── */
  var stem, L, parts = [], tip, stage;
  function el(tag, attrs, parent) { var e = document.createElementNS(SVGNS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function buildVine() {
    stem = $("#vineStem"); if (!stem) return;
    L = stem.getTotalLength();
    stem.style.strokeDasharray = L; stem.style.strokeDashoffset = L;
    var host = $("#vineParts"), side = 1, k = 0;
    function place(t) {
      var p = stem.getPointAtLength(t * L);
      var g = el("g", { class: "part", transform: "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + (side > 0 ? -14 - Math.random() * 26 : 194 + Math.random() * 26).toFixed(1) + ")" }, host);
      var grow = el("g", { class: "grow" }, g), sway = el("g", { class: "sway", style: "animation-delay:" + (-Math.random() * 5).toFixed(2) + "s;animation-duration:" + (4 + Math.random() * 3).toFixed(1) + "s" }, grow);
      side = -side;
      return { g: g, sway: sway };
    }
    for (var t = 0.05; t < 0.93; t += 0.046, k++) {
      var n = place(t), sway = n.sway;
      var flowering = t > 0.44 && t < 0.74 && k % 2 === 1;
      var podding = t >= 0.74 && k % 2 === 1;
      // stipules at every node
      el("ellipse", { class: "stip", cx: 4, cy: 3.5, rx: 4.5, ry: 2.6, transform: "rotate(30 4 3.5)" }, sway);
      if (flowering) {
        n.g.classList.add("flower");
        el("path", { d: "M0 0 L11 -3" }, sway);
        el("path", { d: "M11 -3 C 7 -17, 25 -20, 25 -6 C 25 1, 16 2, 11 -3 Z" }, sway);
        el("path", { class: "keel", d: "M11 -3 C 15 2, 22 3, 25 -2 C 21 -1, 15 -2, 11 -3 Z" }, sway);
      } else if (podding) {
        n.g.classList.add("pod");
        el("path", { d: "M0 0 C 7 -9, 33 -10, 44 -2 C 33 5, 9 7, 0 0 Z" }, sway);
        [11, 21, 31].forEach(function (x) { el("circle", { cx: x, cy: -1.6, r: 2.6 }, sway); });
      } else {
        n.g.classList.add("leaf");
        el("path", { d: "M0 0 L30 0" }, sway);
        [[11, 5.5, 25], [11, -5.5, -25], [24, 5, 20], [24, -5, -20]].forEach(function (l) {
          el("ellipse", { cx: l[0], cy: l[1], rx: 6.8, ry: 3.6, transform: "rotate(" + l[2] + " " + l[0] + " " + l[1] + ")" }, sway);
        });
        if (k % 2 === 0) {
          var td = el("g", { class: "tendril" }, sway);
          el("path", { d: "M30 0 c6 -1 10 -6 8 -11 c-1.6 -3.6 -6 -3 -6 .2 c0 2.4 3 2.8 3.8 .8" }, td);
          parts.push({ t: t + 0.012, g: td });
        }
      }
      parts.push({ t: t, g: n.g, kind: n.g.getAttribute("class") });
    }
    // a pod at the very end
    var pe = stem.getPointAtLength(0.965 * L);
    var pod = el("g", { class: "part pod", transform: "translate(" + pe.x + " " + pe.y + ") rotate(100)" }, host);
    var pg = el("g", { class: "grow" }, el("g", {}, pod));
    var psw = el("g", { class: "sway" }, pg);
    el("path", { d: "M0 0 C 6 -8, 30 -9, 40 -2 C 30 4, 8 6, 0 0 Z" }, psw);
    [10, 19, 28].forEach(function (x) { el("circle", { cx: x, cy: -1.5, r: 2.4 }, psw); });
    parts.push({ t: 0.975, g: pod });
    tip = el("circle", { class: "tip", r: 2.8 }, host); stage = $("#vineStage");
    var css = document.createElement("style");
    css.textContent = ".vine .grow{transform:scale(0);transition:transform 1.1s cubic-bezier(.2,.9,.3,1.25)}.vine .part.on .grow{transform:scale(1)}";
    document.head.appendChild(css);
  }
  var queued = false;
  function vineFrame() {
    queued = false; if (!stem) return;
    var max = document.documentElement.scrollHeight - innerHeight;
    var prog = Math.max(0.075, Math.min(1, max > 0 ? scrollY / max : 1));
    stem.style.strokeDashoffset = L * (1 - prog);
    var p = stem.getPointAtLength(prog * L);
    tip.setAttribute("cx", p.x); tip.setAttribute("cy", p.y);
    var leaves = 0;
    parts.forEach(function (x) { var on = prog >= x.t; x.g.classList.toggle("on", on); if (on && x.kind === "part leaf") leaves++; });
    var s = prog < 0.07 ? ["09", "emergence"] : prog < 0.30 ? ["1" + Math.min(9, leaves), leaves + (leaves === 1 ? " leaf" : " leaves") + " unfolded"] :
            prog < 0.44 ? ["3" + Math.min(9, Math.round((prog - .3) / .14 * 9)), "stem elongation"] : prog < 0.5 ? ["51", "flower buds visible"] :
            prog < 0.74 ? ["6" + Math.min(9, Math.round((prog - .5) / .24 * 9)), "flowering"] : prog < 0.95 ? ["7" + Math.min(9, Math.round((prog - .74) / .21 * 9)), "pod development"] : ["89", "fully ripe"];
    $("#stageCode").textContent = "BBCH " + s[0]; $("#stageName").textContent = s[1];
    stage.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ")");
  }
  function onScroll() { if (!queued) { queued = true; requestAnimationFrame(vineFrame); } }

  /* ───────── reveal on scroll ───────── */
  function reveals() {
    var groups = new Map();
    $$(".reveal").forEach(function (e) {
      var k = e.parentNode, n = groups.get(k) || 0;
      e.style.setProperty("--rd", (n * 0.08) + "s"); groups.set(k, n + 1);
    });
    if (!("IntersectionObserver" in window) || reduce) { $$(".reveal").forEach(function (e) { e.classList.add("in"); }); $$("[data-count]").forEach(runCounter); growBars(); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target; t.classList.add("in"); io.unobserve(t);
        $$("[data-count]", t).forEach(runCounter);
        if (t.querySelector && (t.querySelector("#bars") || t.querySelector("#citeBars"))) growBars();
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -5% 0px" });
    $$(".reveal").forEach(function (e) { io.observe(e); });
  }

  /* ───────── season countdown (Danish field calendar) ───────── */
  function season() {
    var el = $("#seasonDays"); if (!el) return;
    var t = aarhusNow(), today = Date.UTC(t.year, t.month - 1, t.day), D = 864e5;
    var sow = Date.UTC(t.year, 3, 1), harvest = Date.UTC(t.year, 8, 30);
    var label, days, frac;
    if (today >= sow && today <= harvest) {
      days = Math.round((today - sow) / D) + 1; frac = (today - sow) / (harvest - sow);
      label = "Field season · day"; $("#seasonFrom").textContent = "sowing"; $("#seasonTo").textContent = "harvest";
    } else {
      var lastH = today > harvest ? harvest : Date.UTC(t.year - 1, 8, 30);
      var nextS = today > harvest ? Date.UTC(t.year + 1, 3, 1) : sow;
      days = Math.round((nextS - today) / D); frac = (today - lastH) / (nextS - lastH);
      label = "Field season in";
    }
    $("#seasonLabel").textContent = label; el.textContent = days;
    setTimeout(function () { $("#seasonBar").style.width = (frac * 100).toFixed(1) + "%"; }, reduce ? 0 : 700);
  }

  /* ───────── crop ticker ───────── */
  function ticker() {
    var tr = $("#ticker"); if (!tr) return;
    var items = $$(".crop").map(function (c) {
      return '<span class="ticker__item">' + c.querySelector("svg").outerHTML.replace("crop__ic", "") + "<b>" + c.querySelector("b").textContent + "</b><i>" + c.querySelector("i").textContent + "</i></span>";
    }).join("");
    tr.innerHTML = items + items;
  }

  /* ───────── drifting pollen ───────── */
  function pollen() {
    var cv = $("#pollen"); if (!cv || reduce) return;
    var cx = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1), W, H, P = [];
    function size() { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; }
    size(); addEventListener("resize", size);
    for (var i = 0; i < 46; i++) P.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, v: .00004 + Math.random() * .00012, w: Math.random() * 6.28, a: .12 + Math.random() * .3 });
    (function frame() {
      if (!document.hidden) {
        cx.clearRect(0, 0, W, H);
        P.forEach(function (p) {
          p.y -= p.v * 16; p.w += .008; p.x += Math.sin(p.w) * .00018;
          if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
          cx.beginPath(); cx.arc(p.x * W, p.y * H, p.r * dpr, 0, 6.283);
          cx.fillStyle = "rgba(196,206,160," + p.a + ")"; cx.fill();
        });
      }
      requestAnimationFrame(frame);
    })();
  }

  /* ───────── research timeline ring ───────── */
  function timeline() {
    var arcs = $("#tlArcs"); if (!arcs) return;
    var Y0 = 2014.75, d = new Date(), NOW = d.getFullYear() + d.getMonth() / 12 + d.getDate() / 365, SPAN = 330, R = 98, CX = 130;
    function ang(y) { return (-90 + (y - Y0) / (NOW - Y0) * SPAN) * Math.PI / 180; }
    function pt(y, r) { var a = ang(y); return [CX + r * Math.cos(a), CX + r * Math.sin(a)]; }
    function arc(y1, y2, r) {
      var p1 = pt(y1, r), p2 = pt(y2, r), large = (ang(y2) - ang(y1)) > Math.PI ? 1 : 0;
      return "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2) + " A" + r + " " + r + " 0 " + large + " 1 " + p2[0].toFixed(2) + " " + p2[1].toFixed(2);
    }
    $("#tlYears").textContent = Math.floor(NOW - Y0);
    [[2014.75, 2018.95, "var(--olive)"], [2019.05, 2024.6, "var(--green)"], [2024.7, NOW, "var(--wheat)"]].forEach(function (s, i) {
      var p = el("path", { d: arc(s[0], s[1], R), class: "tl__arc" }, arcs);
      p.style.stroke = s[2];
      var len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = reduce ? 0 : len;
      p.style.transitionDelay = (0.3 + i * 0.55) + "s";
      setTimeout(function () { p.style.strokeDashoffset = 0; }, 60);
    });
    // inner ring: side roles and the grant
    [[2014.75, 2016.6, "USDA-ARS · undergraduate student assistant, aflatoxin resistance in maize"],
     [2017.6, 2018.4, "Mississippi University for Women · adjunct faculty, introductory biology"],
     [2022.0, 2022.9, "Sustainable Bourbon-Shrooms · funded Sustainability Challenge Grant"]].forEach(function (s, i) {
      var p = el("path", { d: arc(s[0], s[1], 86), class: "tl__side" }, arcs);
      el("title", {}, p).textContent = s[2];
      p.style.animationDelay = (2 + i * 0.3) + "s";
    });
    var ticks = $("#tlTicks");
    for (var y = Math.ceil(Y0); y <= Math.floor(NOW); y++) {
      var a1 = pt(y, 107), a2 = pt(y, y % 2 ? 110 : 113);
      el("line", { x1: a1[0], y1: a1[1], x2: a2[0], y2: a2[1], class: y % 2 ? "" : "major" }, ticks);
      if (y % 2 === 0) { var tp = pt(y, 124); var t = el("text", { x: tp[0].toFixed(1), y: (tp[1] + 3).toFixed(1), class: "dial__hr" }, ticks); t.textContent = "'" + String(y).slice(2); }
    }
    var np = pt(NOW, R); $("#tlNow").setAttribute("transform", "translate(" + np[0].toFixed(1) + " " + np[1].toFixed(1) + ")");
    var comet = $(".tl__comet"); comet.style.offsetPath = 'path("' + arc(Y0, NOW, R) + '")';
    var crops = $("#tlCrops");
    [["maize", 2015.6, "Maize · aflatoxin resistance (USDA-ARS)"], ["cotton", 2017.4, "Cotton"], ["sweetpotato", 2018.5, "Sweetpotato"], ["switchgrass", 2019.7, "Switchgrass"], ["maize", 2021.3, "Maize"],
     ["sorghum", 2022.9, "Sorghum"], ["soybean", 2025.0, "Soybean"], ["pea", 2025.65, "Pea"], ["clover", 2026.3, "Clovers"]].forEach(function (c, i) {
      var q = pt(Math.min(c[1], NOW - 0.1), 145), g = el("g", { class: "tl__crop", transform: "translate(" + (q[0] - 10).toFixed(1) + " " + (q[1] - 10).toFixed(1) + ")", style: "--k:" + i }, crops);
      el("title", {}, g).textContent = c[2];
      el("use", { href: "#c-" + c[0], width: 20, height: 20 }, g);
    });
  }

  /* ───────── genebank scanner → PCA ───────── */
  function scanner() {
    var svg = $("#scan"); if (!svg) return;
    var packs = $("#scanPackets"), pts = $("#scanPts"), laser = $("#scanLaser"), nEl = $("#scanN");
    var clusters = [[200, 30, "var(--green-2)"], [262, 24, "var(--wheat)"], [215, 66, "var(--olive)"], [282, 62, "var(--green)"], [244, 46, "var(--muted)"]];
    var n = 0, MAX = 46, items = [], last = 0, gap = 800;
    function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
    function newPoint(instant) {
      var c = clusters[Math.floor(Math.random() * clusters.length)];
      var x = Math.max(166, Math.min(312, c[0] + gauss() * 14)), y = Math.max(10, Math.min(82, c[1] + gauss() * 10));
      var dot = el("circle", { cx: x.toFixed(1), cy: y.toFixed(1), r: 2.6, class: "scan__pt" }, pts);
      dot.style.fill = c[2];
      if (!instant) {
        dot.style.transform = "translate(" + (112 - x).toFixed(1) + "px," + (44 - y).toFixed(1) + "px) scale(.4)";
        requestAnimationFrame(function () { requestAnimationFrame(function () { dot.style.transform = ""; }); });
      }
      n++; nEl.textContent = n;
    }
    if (reduce) { for (var i = 0; i < 36; i++) newPoint(true); return; }
    function packet() {
      var g = el("g", { class: "scan__pk" }, packs);
      el("rect", { x: 0, y: 0, width: 24, height: 32, rx: 2 }, g);
      el("path", { d: "M3 5 H21", class: "scan__fold" }, g);
      var bars = "";
      for (var b = 0; b < 9; b++) { var w = Math.random() > .5 ? 1.6 : .8; bars += "M" + (4 + b * 1.8).toFixed(1) + " 14 v13 "; }
      el("path", { d: bars, class: "scan__code" }, g);
      items.push({ g: g, x: -30, hit: false });
    }
    function frame(t) {
      if (!document.hidden) {
        if (t - last > gap) { last = t; packet(); }
        for (var i = items.length - 1; i >= 0; i--) {
          var it = items[i]; it.x += 0.85;
          it.g.setAttribute("transform", "translate(" + it.x.toFixed(1) + " 44)");
          if (!it.hit && it.x + 12 >= 112) {
            it.hit = true; laser.classList.remove("on"); void laser.getBBox(); laser.classList.add("on");
            if (n >= MAX) { pts.classList.add("fade"); setTimeout(function () { pts.innerHTML = ""; pts.classList.remove("fade"); n = 0; }, 900); }
            else newPoint(false);
          }
          if (it.x > 132) { it.g.remove(); items.splice(i, 1); }
        }
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ───────── planting clip: play only when visible ───────── */
  function plantingClip() {
    var v = $("#plantingVid"); if (!v) return;
    if (reduce || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
    }, { threshold: 0.3 }).observe(v);
  }

  /* ───────── verb network ───────── */
  var VERBS = [
    ["Tuning", "genomic prediction models"],
    ["Tracking", "plots, stalks and samples with QR labels"],
    ["Testing", "stalk strength, in the field and on the bench"],
    ["Cloning", "VIGS vectors to test gene function"],
    ["Predicting", "crop performance from genomes and environments"],
    ["Analyzing", "GWAS and resequencing data on the cluster"],
    ["Organizing", "genebank accessions and their data"],
    ["Growing", "field trials and growth-chamber experiments"],
    ["Searching", "homologues and useful variation in diverse germplasm"]
  ];
  function verbNet() {
    var box = $("#verbnet"); if (!box) return;
    var svg = $("#verbLinks"), note = $("#verbNote"), core = $(".verbnet__core", box), nodes = [];
    var CX = 50, CY = 32.2;
    VERBS.forEach(function (v, i) {
      var a = (-90 + i * 360 / VERBS.length) * Math.PI / 180;
      var x = CX + 41 * Math.cos(a), y = CY + 26.5 * Math.sin(a);
      var mx = (x + CX) / 2 + (CY - y) * 0.18, my = (y + CY) / 2 + (x - CX) * 0.18;
      var d = "M" + x.toFixed(2) + " " + y.toFixed(2) + " Q" + mx.toFixed(2) + " " + my.toFixed(2) + " " + CX + " " + CY;
      var path = el("path", { d: d }, svg);
      var spark = el("circle", { r: .9, class: "spark" }, svg); spark.style.offsetPath = 'path("' + d + '")';
      var b = document.createElement("span");
      b.className = "vb"; b.style.left = x + "%"; b.style.top = (y / 62 * 100) + "%";
      b.innerHTML = "<i style='--d:" + (-i * 0.7).toFixed(1) + "s'>" + v[0] + "</i>";
      box.appendChild(b);
      nodes.push({ b: b, path: path, spark: spark, v: v });
      b.addEventListener("mouseenter", function () { hover = true; light(i); });
      b.addEventListener("mouseleave", function () { hover = false; });
    });
    var cur = -1, hover = false;
    function light(i) {
      nodes.forEach(function (n, k) { n.b.classList.toggle("on", k === i); n.path.classList.toggle("on", k === i); });
      var n = nodes[i]; cur = i;
      note.innerHTML = "<b>" + n.v[0] + "</b> · " + n.v[1];
      if (!reduce) {
        n.spark.classList.remove("go"); void n.spark.getBBox(); n.spark.classList.add("go");
        setTimeout(function () { core.classList.remove("hit"); void core.offsetWidth; core.classList.add("hit"); }, 1000);
      }
    }
    light(0);
    if (!reduce) setInterval(function () { if (!hover && !document.hidden) light((cur + 1) % nodes.length); }, 2600);
  }

  /* ───────── panel spotlight ───────── */
  function spotlight() {
    if (reduce || !matchMedia("(hover: hover)").matches) return;
    document.addEventListener("pointermove", function (e) {
      var pnl = e.target.closest && e.target.closest(".panel"); if (!pnl) return;
      var r = pnl.getBoundingClientRect();
      pnl.style.setProperty("--mx", (e.clientX - r.left) + "px"); pnl.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* ───────── email behind a human check ─────────
     The address never appears in the HTML. It is assembled only after a
     visitor answers a plant question, and answers faster than a human
     could read the question are rejected. */
  var MAIL = [110,103,49,120,100,49,106,106,116,67,119,117,104,101,117,114,113];
  var QUESTIONS = [
    ["Quick check: which of these grows in pods?", ["Pea", "Maize", "Sorghum"]],
    ["Quick check: which of these is not a crop?", ["Server", "Soybean", "Clover"]],
    ["Quick check: which of these is a cereal grain?", ["Maize", "Clover", "Cotton"]]
  ];
  function mailGate() {
    var start = $("#mailStart"); if (!start) return;
    var box = $("#mailQ"), opts = $("#mailOpts"), msg = $("#mailMsg"), shownAt = 0, tries = 0;
    function ask() {
      var q = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
      var answer = q[1][0], choices = q[1].slice().sort(function () { return Math.random() - .5; });
      $("#mailPrompt").textContent = q[0];
      opts.innerHTML = "";
      choices.forEach(function (c) {
        var b = document.createElement("button"); b.type = "button"; b.textContent = c;
        b.addEventListener("click", function () {
          if (Date.now() - shownAt < 900) { msg.textContent = "Too quick. Read the question and try again."; return ask(); }
          if (c !== answer) { tries++; msg.textContent = tries > 2 ? "Not quite. One more go." : "Not quite. Try this one."; return ask(); }
          reveal();
        });
        opts.appendChild(b);
      });
      shownAt = Date.now();
    }
    function reveal() {
      var addr = MAIL.slice().reverse().map(function (n) { return String.fromCharCode(n - 3); }).join("");
      var gate = $("#mailGate");
      gate.innerHTML = '<a class="mailgate__addr" href="mailto:' + addr + '"><svg class="ic"><use href="#i-mail"/></svg>' + addr + '</a>' +
        '<button type="button" class="mailgate__copy">Copy address</button>';
      gate.style.display = "flex"; gate.style.flexWrap = "wrap"; gate.style.alignItems = "center";
      var cp = $(".mailgate__copy", gate);
      cp.addEventListener("click", function () {
        if (navigator.clipboard) navigator.clipboard.writeText(addr).then(function () { cp.textContent = "Copied"; });
      });
      $("a", gate).focus();
    }
    start.addEventListener("click", function () { start.hidden = true; box.hidden = false; ask(); $("button", opts).focus(); });
  }

  /* ───────── go ───────── */
  document.documentElement.classList.remove("no-js");
  $("#year").textContent = new Date().getFullYear();
  timeline(); scanner(); tick(); setInterval(tick, 1000);
  verbNet(); plantingClip(); buildCites(); mailGate(); spotlight(); pulse(); season(); ticker(); pollen(); buildImpact(); buildPapers(); terminal($("#term"), SCRIPT); terminal($("#aiTrace"), AI_SCRIPT); buildVine(); vineFrame();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  reveals();
})();
