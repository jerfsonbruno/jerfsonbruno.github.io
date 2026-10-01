/* Spatial interpolation hero: simple kriging with an exponential covariance.
   Observations arrive one by one on load; click (or the button) adds another. */
(function () {
  var stage = document.getElementById("field-stage");
  if (!stage) return;
  var canvas = stage.querySelector("canvas");
  var ctx = canvas.getContext("2d");
  var countEl = document.getElementById("field-count");
  var addBtn = document.getElementById("field-add");
  var resetBtn = document.getElementById("field-reset");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var GW = 96, GH = 72;           // prediction grid
  var LEVELS = 9;                 // contour bands
  var MAX_POINTS = 36;
  var RANGE = 0.32;               // covariance range, in unit-square units
  var NUGGET = 1e-4;
  var STOPS = [                   // value ramp: deep water -> lagoon -> sand -> amber
    [0.00, [15, 59, 92]],
    [0.30, [30, 122, 140]],
    [0.55, [92, 193, 169]],
    [0.80, [232, 220, 164]],
    [1.00, [242, 185, 75]]
  ];

  var seed = 7;
  function rnd() {                // small seeded PRNG so the first picture is stable
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  }

  var pts = [];                   // {x, y, z} with x,y in [0,1]
  var field = new Float32Array(GW * GH);
  var target = new Float32Array(GW * GH);
  var W = 0, H = 0, img = null, raf = 0, timer = 0;

  function trend(x, y) {          // smooth hidden surface the observations are drawn from
    return 0.5 + 0.28 * Math.sin(3.1 * x + 0.8) * Math.cos(2.4 * y - 0.3)
               + 0.22 * Math.sin(5.2 * (x + y) + 1.1) * 0.6;
  }
  function observe(x, y) { return trend(x, y) + (rnd() - 0.5) * 0.12; }

  function seedPoints() {
    seed = 7; pts = [];
    var start = [
      [0.12, 0.18], [0.38, 0.1], [0.7, 0.16], [0.9, 0.3], [0.2, 0.46], [0.52, 0.4], [0.8, 0.55],
      [0.08, 0.76], [0.36, 0.68], [0.62, 0.82], [0.92, 0.88], [0.46, 0.94], [0.26, 0.9], [0.66, 0.6]
    ];
    return start.map(function (p) { return { x: p[0], y: p[1], z: observe(p[0], p[1]) }; });
  }

  function cov(h) { return Math.exp(-h / RANGE); }

  // Solve (K + nugget I) a = (z - mean) by Gaussian elimination, then predict on the grid.
  function krige(out) {
    var n = pts.length, i, j, k;
    if (n === 0) { out.fill(0.5); return; }
    var mean = 0;
    for (i = 0; i < n; i++) mean += pts[i].z;
    mean /= n;
    var A = [];
    for (i = 0; i < n; i++) {
      var row = new Float64Array(n + 1);
      for (j = 0; j < n; j++) {
        var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
        row[j] = cov(Math.sqrt(dx * dx + dy * dy)) + (i === j ? NUGGET : 0);
      }
      row[n] = pts[i].z - mean;
      A.push(row);
    }
    for (i = 0; i < n; i++) {
      var p = i;
      for (k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k;
      var t = A[i]; A[i] = A[p]; A[p] = t;
      for (k = i + 1; k < n; k++) {
        var f = A[k][i] / A[i][i];
        for (j = i; j <= n; j++) A[k][j] -= f * A[i][j];
      }
    }
    var a = new Float64Array(n);
    for (i = n - 1; i >= 0; i--) {
      var s = A[i][n];
      for (j = i + 1; j < n; j++) s -= A[i][j] * a[j];
      a[i] = s / A[i][i];
    }
    for (var gy = 0; gy < GH; gy++) {
      var y = gy / (GH - 1);
      for (var gx = 0; gx < GW; gx++) {
        var x = gx / (GW - 1), v = mean;
        for (i = 0; i < n; i++) {
          var ddx = x - pts[i].x, ddy = y - pts[i].y;
          v += a[i] * cov(Math.sqrt(ddx * ddx + ddy * ddy));
        }
        out[gy * GW + gx] = v;
      }
    }
  }

  function color(v) {
    if (v < 0) v = 0; else if (v > 1) v = 1;
    for (var i = 1; i < STOPS.length; i++) {
      if (v <= STOPS[i][0]) {
        var a = STOPS[i - 1], b = STOPS[i], t = (v - a[0]) / (b[0] - a[0]);
        return [a[1][0] + (b[1][0] - a[1][0]) * t, a[1][1] + (b[1][1] - a[1][1]) * t, a[1][2] + (b[1][2] - a[1][2]) * t];
      }
    }
    return STOPS[STOPS.length - 1][1];
  }
  var LUT = [];
  for (var li = 0; li <= 255; li++) LUT.push(color(li / 255));

  function resize() {
    var r = stage.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(2, Math.round(r.width * dpr));
    H = Math.max(2, Math.round(r.height * dpr));
    canvas.width = W; canvas.height = H;
    img = ctx.createImageData(W, H);
    draw();
  }

  function sample(gx, gy) {       // bilinear lookup on the prediction grid
    var x0 = Math.floor(gx), y0 = Math.floor(gy);
    var x1 = Math.min(x0 + 1, GW - 1), y1 = Math.min(y0 + 1, GH - 1);
    var fx = gx - x0, fy = gy - y0;
    var a = field[y0 * GW + x0], b = field[y0 * GW + x1], c = field[y1 * GW + x0], d = field[y1 * GW + x1];
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }

  var light = function () { return document.documentElement.getAttribute("data-theme") === "light"; };

  function draw() {
    if (!img) return;
    var data = img.data, row = new Float32Array(W), prev = new Float32Array(W);
    var lineA = light() ? 0.28 : 0.4, lineC = light() ? 11 : 228;
    for (var y = 0; y < H; y++) {
      var gy = (y / (H - 1)) * (GH - 1);
      for (var x = 0; x < W; x++) row[x] = sample((x / (W - 1)) * (GW - 1), gy);
      for (x = 0; x < W; x++) {
        var v = row[x];
        var c = LUT[Math.max(0, Math.min(255, Math.round(v * 255)))];
        var band = Math.floor(v * LEVELS);
        var edge = (x > 0 && Math.floor(row[x - 1] * LEVELS) !== band) ||
                   (y > 0 && Math.floor(prev[x] * LEVELS) !== band);
        var o = (y * W + x) * 4;
        var r = c[0], g = c[1], b = c[2];
        if (edge) {
          r = r + (lineC - r) * lineA; g = g + (lineC - g) * lineA; b = b + (lineC - b) * lineA;
        }
        data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = 255;
      }
      var tmp = prev; prev = row; row = tmp;
    }
    ctx.putImageData(img, 0, 0);
    var rad = Math.max(3, W / 150);
    for (var i = 0; i < pts.length; i++) {
      var px = pts[i].x * (W - 1), py = pts[i].y * (H - 1);
      ctx.beginPath(); ctx.arc(px, py, rad + 1.5, 0, 6.2832);
      ctx.fillStyle = "rgba(11,34,52,0.85)"; ctx.fill();
      ctx.beginPath(); ctx.arc(px, py, rad, 0, 6.2832);
      ctx.fillStyle = "#f2b94b"; ctx.fill();
    }
    if (countEl) countEl.textContent = "n = " + pts.length;
  }

  function settle() {             // ease the displayed field toward the new prediction
    cancelAnimationFrame(raf);
    krige(target);
    if (reduce) { field.set(target); draw(); return; }
    var t0 = performance.now(), from = field.slice(), dur = 420;
    (function step(now) {
      var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      for (var i = 0; i < field.length; i++) field[i] = from[i] + (target[i] - from[i]) * e;
      draw();
      if (t < 1) raf = requestAnimationFrame(step);
    })(t0);
  }

  function addAt(x, y) {
    if (pts.length >= MAX_POINTS) pts.shift();
    pts.push({ x: x, y: y, z: observe(x, y) });
    settle();
  }

  function addRandom() { addAt(0.04 + rnd() * 0.92, 0.04 + rnd() * 0.92); }

  function start() {
    clearTimeout(timer);
    var all = seedPoints();
    pts = [];
    field.fill(0.5);
    if (reduce) { pts = all; settle(); return; }
    var i = 0;
    (function next() {
      if (i >= all.length) return;
      pts.push(all[i++]);
      settle();
      timer = setTimeout(next, 170);
    })();
  }

  stage.addEventListener("pointerdown", function (e) {
    var r = stage.getBoundingClientRect();
    clearTimeout(timer);
    addAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  });
  if (addBtn) addBtn.addEventListener("click", function () { clearTimeout(timer); addRandom(); });
  if (resetBtn) resetBtn.addEventListener("click", start);

  var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(stage); else window.addEventListener("resize", resize);
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  resize();
  start();
})();
