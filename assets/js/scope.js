/* OSCILLA scope.js v1.0.0
   Canvas oscilloscope engine. Drives the hero scope and smaller inline
   scopes. Pure canvas 2D, no WebGL. Pauses when off-screen or when the
   tab is hidden. Honors prefers-reduced-motion by rendering a single
   static frame instead of animating. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var scopes = [];
  var DPR = Math.min(window.devicePixelRatio || 1, 2);

  /* Resolve CSS custom property colors so canvas matches the theme. */
  function cssColor(name, fallback) {
    var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  }

  function Scope(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.visible = true;
    this.t = 0;
    this.mouse = { x: 0.5, y: 0.5, active: false };
    this.freqBase = parseFloat(canvas.dataset.freq || "1.1");
    this.harmonics = parseInt(canvas.dataset.harmonics || "5", 10);
    this.wave = canvas.dataset.wave || "sum"; // sum | square | saw | lissajous | noise
    this.resize();
    this.bind();
    scopes.push(this);
  }

  Scope.prototype.resize = function () {
    var rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.canvas.width = Math.round(rect.width * DPR);
    this.canvas.height = Math.round(rect.height * DPR);
    this.w = this.canvas.width;
    this.h = this.canvas.height;
  };

  Scope.prototype.bind = function () {
    var self = this;
    var frame = this.canvas.closest(".scope-frame") || this.canvas;
    frame.addEventListener("pointermove", function (e) {
      var rect = frame.getBoundingClientRect();
      self.mouse.x = (e.clientX - rect.left) / rect.width;
      self.mouse.y = (e.clientY - rect.top) / rect.height;
      self.mouse.active = true;
    });
    frame.addEventListener("pointerleave", function () { self.mouse.active = false; });
  };

  /* Draw one frame. All math in normalized units, scaled at draw time. */
  Scope.prototype.draw = function (dt) {
    var ctx = this.ctx;
    var w = this.w, h = this.h;
    var amber = cssColor("--amber", "#ffb454");
    var cyan = cssColor("--cyan", "#7ad0e0");
    var grid = cssColor("--line-soft", "rgba(90,105,125,.28)");
    var bg = cssColor("--bg-inset", "#0c0f13");

    this.t += dt;
    var t = this.t;
    var freq = this.freqBase * (this.mouse.active ? 0.6 + this.mouse.x * 1.4 : 1);
    var amp = this.mouse.active ? 0.55 + (1 - this.mouse.y) * 0.4 : 0.72;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    /* graticule: division grid like a real scope */
    ctx.strokeStyle = grid;
    ctx.lineWidth = Math.max(1, DPR * 0.5);
    var cols = 12, rows = 8;
    var i, x, y;
    ctx.beginPath();
    for (i = 1; i < cols; i++) { x = (w / cols) * i; ctx.moveTo(x, 0); ctx.lineTo(x, h); }
    for (i = 1; i < rows; i++) { y = (h / rows) * i; ctx.moveTo(0, y); ctx.lineTo(w, y); }
    ctx.stroke();

    /* center axis slightly stronger */
    ctx.strokeStyle = grid;
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2);
    ctx.moveTo(w / 2, 0); ctx.lineTo(w / 2, h);
    ctx.stroke();
    ctx.globalAlpha = 1;

    var mid = h / 2;
    var scaleY = h * 0.34 * amp;
    var phase = t * freq * Math.PI * 2;

    ctx.lineWidth = 2 * DPR;
    ctx.lineJoin = "round";

    if (this.wave === "lissajous") {
      /* parametric x/y plot */
      ctx.strokeStyle = cyan;
      ctx.beginPath();
      var steps = 420;
      for (i = 0; i <= steps; i++) {
        var p = i / steps * Math.PI * 2;
        var px = mid + Math.sin(p * 3 + phase) * scaleY;
        var py = mid + Math.sin(p * 2 + phase * 0.5) * scaleY * 0.8;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      /* stacked harmonic traces: the signal builds up in layers */
      for (var k = 1; k <= this.harmonics; k++) {
        var alpha = 0.85 / k;
        var isBase = k === 1;
        ctx.strokeStyle = isBase ? amber : cyan;
        ctx.globalAlpha = isBase ? 1 : alpha * 0.6;
        ctx.lineWidth = (isBase ? 2.2 : 1.2) * DPR;
        ctx.beginPath();
        var N = 160;
        for (i = 0; i <= N; i++) {
          var u = i / N;
          var xx = u * w;
          var yy = 0;
          if (this.wave === "square") {
            yy = Math.sign(Math.sin(u * Math.PI * 2 * freq + phase)) * (1 / k);
          } else if (this.wave === "saw") {
            var s = (u * freq + t * 0.22) % 1;
            yy = (s * 2 - 1) * (1 / k);
          } else if (this.wave === "noise") {
            yy = (Math.sin(u * 21 * k + phase * 1.7) * 0.6 + Math.sin(u * 53 * k + phase * 2.3) * 0.4) / k;
          } else {
            yy = Math.sin(u * Math.PI * 2 * freq * k + phase * k * 0.5) / k;
          }
          if (i === 0) ctx.moveTo(xx, mid + yy * scaleY);
          else ctx.lineTo(xx, mid + yy * scaleY);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    /* playhead: vertical scan line with readout */
    var scanX = ((t * 0.06) % 1) * w;
    ctx.strokeStyle = amber;
    ctx.globalAlpha = 0.5;
    ctx.lineWidth = 1 * DPR;
    ctx.beginPath();
    ctx.moveTo(scanX, 0); ctx.lineTo(scanX, h);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  function loop(now) {
    var last = loop.last || now;
    loop.last = now;
    var dt = Math.min(48, now - last) / 1000;
    for (var i = 0; i < scopes.length; i++) {
      var s = scopes[i];
      if (s.visible) s.draw(dt);
    }
    requestAnimationFrame(loop);
  }

  /* Visibility gating: IntersectionObserver per canvas. */
  function init() {
    var canvases = document.querySelectorAll("canvas[data-scope]");
    if (!canvases.length) return;

    canvases.forEach(function (c) {
      var s = new Scope(c);
      if ("IntersectionObserver" in window) {
        var vio = new IntersectionObserver(function (entries) {
          entries.forEach(function (en) { s.visible = en.isIntersecting; });
        }, { threshold: 0 });
        vio.observe(c);
      }
    });

    var rAF;
    window.addEventListener("resize", function () {
      clearTimeout(rAF);
      rAF = setTimeout(function () {
        scopes.forEach(function (s) { s.resize(); });
      }, 120);
    });

    document.addEventListener("visibilitychange", function () {
      scopes.forEach(function (s) { s.visible = !document.hidden && s.visible !== false; });
    });

    if (reduceMotion.matches) {
      /* static frame, no animation loop */
      scopes.forEach(function (s) { s.draw(0); });
    } else {
      requestAnimationFrame(loop);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

  /* ================================================================
     PART 2: SCOPE TYPE LIBRARY
     Six waveforms beyond the default sum, including the lissajous
     pair used on the TESSERA page. Each returns y in [-1, 1] for
     phase p in [0, 1).
     ================================================================ */

  var WAVES = {
    sum: function (p) {
      return 0.6 * Math.sin(p * TAU) + 0.4 * Math.sin(p * TAU * 2 + 1.1);
    },
    square: function (p) {
      return Math.sin(p * TAU) >= 0 ? 0.85 : -0.85;
    },
    saw: function (p) {
      return 2 * (p % 1) - 1;
    },
    lissajous: function (p) {
      return 0.85 * Math.sin(p * TAU * 3);
    },
    lissajous2: function (p) {
      return 0.85 * Math.sin(p * TAU * 3 + Math.PI / 2.618);
    },
    noise: function (p) {
      var i = Math.floor(p * 128);
      var h = Math.sin(i * 12.9898) * 43758.5453;
      return ((h - Math.floor(h)) * 2 - 1) * 0.7;
    }
  };

  function waveFor(name) {
    return WAVES[name] || WAVES.sum;
  }

  /* ================================================================
     PART 3: GRATICULE + PLAYHEAD HELPERS
     Shared drawing for both scope instances; kept outside the
     animation loop so the grid is only computed when it changes.
     ================================================================ */

  function drawGraticule(ctx, w, h, dpr) {
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 144, 153, 0.18)';
    ctx.lineWidth = 1;
    var step = 40;
    for (var x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (var y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(138, 144, 153, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, h / 2);
    ctx.lineTo(w, h / 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPlayhead(ctx, h, frac) {
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 178, 74, 0.9)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.moveTo(frac, 0);
    ctx.lineTo(frac, h);
    ctx.stroke();
    ctx.restore();
  }

  /* ================================================================
     PART 4: STATIC FRAME FALLBACK
     With reduced motion, both scopes render a single believable
     frame instead of animating.
     ================================================================ */

  function renderStatic(cv, waveName) {
    var ctx = cv.getContext('2d');
    var w = cv.width, h = cv.height;
    if (!ctx || !w) return;
    drawGraticule(ctx, w, h, 1);
    var fn = waveFor(waveName);
    ctx.save();
    ctx.strokeStyle = 'rgba(94, 200, 210, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var x = 0; x <= w; x += 2) {
      var y = h / 2 - fn(x / w) * (h * 0.34);
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
