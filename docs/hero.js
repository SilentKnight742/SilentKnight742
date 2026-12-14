/* Opening animation, in a green-on-black style: small rounded squares, like
   a contribution graph, cover the whole screen. They slowly gather into a
   picture, hold it, scatter, then gather into the next one, in a loop.
   Decorative only.

   Each picture is drawn with simple geometry in its own box (w units wide,
   h tall) and sampled onto the grid, so it stays sharp on any screen.
   A picture returns, for a point (x, y), 0 for empty or a brightness 2-4. */
(function () {
  "use strict";

  // ------------------------------------------------------------ geometry
  function inRect(x, y, x0, y0, x1, y1) { return x >= x0 && x <= x1 && y >= y0 && y <= y1; }
  function inRound(x, y, x0, y0, x1, y1, r) {
    if (!inRect(x, y, x0, y0, x1, y1)) return false;
    var cx = Math.min(Math.max(x, x0 + r), x1 - r), cy = Math.min(Math.max(y, y0 + r), y1 - r);
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
  }
  function inCircle(x, y, cx, cy, r) { return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r; }
  function inEllipse(x, y, cx, cy, rx, ry) {
    var dx = (x - cx) / rx, dy = (y - cy) / ry; return dx * dx + dy * dy <= 1;
  }
  function inPoly(x, y, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function nearSegment(x, y, ax, ay, bx, by, w) {
    var dx = bx - ax, dy = by - ay;
    var t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    var px = ax + t * dx - x, py = ay + t * dy - y;
    return px * px + py * py <= w * w / 4;
  }

  // ------------------------------------------------------------ pictures
  var SHAPES = [
    { name: "rocket", w: 18, h: 32, at: function (x, y) {
        var half = y < 10 ? 3.6 * Math.sqrt(Math.max(0, (y - 1) / 9)) : 3.6;
        if (inCircle(x, y, 9, 12.5, 1.7)) return inCircle(x, y, 9, 12.5, 0.8) ? 2 : 0;
        if (y >= 1 && y <= 23 && Math.abs(x - 9) <= half) return y > 19.5 && y < 20.5 ? 2 : 4;
        if (inPoly(x, y, [[5.4, 16], [5.4, 23], [1, 26.5], [1, 21]])) return 3;
        if (inPoly(x, y, [[12.6, 16], [12.6, 23], [17, 26.5], [17, 21]])) return 3;
        if (inRect(x, y, 6.6, 23, 11.4, 24.6)) return 2;
        if (inPoly(x, y, [[7.8, 24.6], [10.2, 24.6], [9, 28.4]])) return 4;
        if (inPoly(x, y, [[6.6, 24.6], [11.4, 24.6], [9, 31]])) return 2;
        return 0;
      } },
    { name: "controller", w: 34, h: 21, at: function (x, y) {
        var body = inRound(x, y, 4, 2, 30, 14, 5) ||
                   inEllipse(x, y, 8.5, 13, 5, 7) || inEllipse(x, y, 25.5, 13, 5, 7);
        if (!body) return 0;
        if (inRect(x, y, 9.3, 5.3, 11.1, 10.7) || inRect(x, y, 7.5, 7.1, 12.9, 8.9)) return 0; // d-pad
        if (inCircle(x, y, 24.2, 5.7, 1) || inCircle(x, y, 24.2, 10.3, 1) ||
            inCircle(x, y, 21.9, 8, 1) || inCircle(x, y, 26.5, 8, 1)) return 0;         // buttons
        if (inCircle(x, y, 13.5, 13, 2.3)) return inCircle(x, y, 13.5, 13, 1.3) ? 3 : 0;
        if (inCircle(x, y, 20.5, 13, 2.3)) return inCircle(x, y, 20.5, 13, 1.3) ? 3 : 0;
        if (inRect(x, y, 14.3, 7.2, 15.9, 8.4) || inRect(x, y, 18.1, 7.2, 19.7, 8.4)) return 2;
        return 4;
      } },
    { name: "pc", w: 32, h: 29, at: function (x, y) {
        if (inRound(x, y, 1, 1, 31, 20, 1.2)) {
          if (!inRect(x, y, 3, 3, 29, 18)) return 4;
          var lines = [[5, 15], [7, 20], [7, 13], [5, 18], [9, 22], [5, 11]]; // code on screen
          for (var i = 0; i < lines.length; i++) {
            var ly = 4.6 + i * 2.15;
            if (y >= ly && y <= ly + 1 && x >= lines[i][0] && x <= lines[i][0] + lines[i][1] - 5) return 4;
          }
          if (inRect(x, y, 5, 4.6 + 6 * 2.15, 6, 5.6 + 6 * 2.15)) return 4; // cursor
          return 2;
        }
        if (inRect(x, y, 14, 20, 18, 22.5)) return 3;
        if (inRound(x, y, 10, 22.5, 22, 23.8, 0.6)) return 3;
        if (inRound(x, y, 2, 25, 30, 28.6, 0.8)) {
          var kx = (x - 3) % 2.4, ky = y - 25.6;
          if (x > 3 && x < 29 && ky > 0 && ky < 2.4 && kx > 1.6) return 2;
          return 3;
        }
        return 0;
      } },
    { name: "drone", w: 34, h: 28, at: function (x, y) {
        var motors = [[7, 6], [27, 6], [7, 22], [27, 22]], i;
        for (i = 0; i < 4; i++) {
          var m = motors[i];
          if (!inCircle(x, y, m[0], m[1], 5.6)) continue;
          if (inCircle(x, y, m[0], m[1], 1.6)) return 4;                                   // motor
          if (nearSegment(x, y, m[0] - 4.8, m[1] - 1.3, m[0] + 4.8, m[1] + 1.3, 1.3)) return 4; // blade
          return inCircle(x, y, m[0], m[1], 4.8) ? 2 : 3;                                  // spinning disc
        }
        if (inRound(x, y, 12.5, 9.5, 21.5, 18.5, 2)) {
          if (inCircle(x, y, 17, 14, 1.5)) return inCircle(x, y, 17, 14, 0.7) ? 3 : 0;
          return 4;
        }
        for (i = 0; i < 4; i++) if (nearSegment(x, y, 17, 14, motors[i][0], motors[i][1], 1.6)) return 4;
        return 0;
      } }
  ];

  // ------------------------------------------------------------ settings
  var GATHER = 2800, HOLD = 3400, SCATTER = 2400, REST = 900;
  var CYCLE = GATHER + HOLD + SCATTER + REST;
  // Black and green. Index = brightness; 0 is the empty grid.
  var GREENS = ["#0b140e", "#0f2e19", "#1a6a35", "#2bb052", "#5cf084"];

  var canvas = document.querySelector(".hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var hero = canvas.parentElement;
  var ctx = canvas.getContext("2d");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  var W, H, dpr, pitch, size, cols, rows, ox, oy;
  var particles = [], bg = null, sprites = [], shapeBox = null;
  var shapeIndex = 0, cycleStart = 0, running = false, visible = true, raf = 0;

  function rand(n) { return Math.floor(Math.random() * n); }
  function randomCell() { return [rand(cols), rand(rows)]; }

  function rounded(c, x, y, s, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + s, y, x + s, y + s, r); c.arcTo(x + s, y + s, x, y + s, r);
    c.arcTo(x, y + s, x, y, r); c.arcTo(x, y, x + s, y, r);
    c.closePath(); c.fill();
  }

  function makeSprites() {
    var px = Math.max(2, Math.round(size * dpr));
    sprites = GREENS.map(function (colour) {
      var s = document.createElement("canvas");
      s.width = s.height = px;
      var c = s.getContext("2d");
      c.fillStyle = colour;
      rounded(c, 0, 0, px, px * 0.28);
      return s;
    });
  }

  // Sample a picture onto the grid: a list of [col, row, brightness].
  function cellsFor(shape) {
    var k = Math.min(cols * 0.6 / shape.w, rows * 0.5 / shape.h);
    var nc = Math.round(shape.w * k), nr = Math.round(shape.h * k);
    var left = Math.floor((cols - nc) / 2), top = Math.floor(rows * 0.42 - nr / 2);
    var out = [];
    for (var r = 0; r < nr; r++)
      for (var c = 0; c < nc; c++) {
        var lvl = shape.at((c + 0.5) / k, (r + 0.5) / k);
        if (lvl) out.push([left + c, top + r, lvl]);
      }
    for (var i = out.length - 1; i > 0; i--) { // so squares come from all over
      var j = rand(i + 1), t = out[i]; out[i] = out[j]; out[j] = t;
    }
    out.box = [left + nc / 2, top + nr / 2, Math.max(nc, nr)];
    return out;
  }

  function setup() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    pitch = Math.max(6, Math.min(10, Math.min(W, H) / 70));
    size = pitch * 0.78;
    cols = Math.floor(W / pitch); rows = Math.floor(H / pitch);
    ox = (W - cols * pitch) / 2; oy = (H - rows * pitch) / 2;
    makeSprites();
    drawBackground();

    var most = 0;
    SHAPES.forEach(function (s) { most = Math.max(most, cellsFor(s).length); });
    var count = most + Math.round(cols * rows * 0.015);
    particles = [];
    for (var i = 0; i < count; i++) {
      var home = randomCell();
      particles.push({ x: home[0], y: home[1], from: home, to: home, home: home, k: 0,
                       lag: Math.random() * 0.45, dim: Math.random() < 0.25 ? 2 : 1, lvl: 0 });
    }
    planShape(shapeIndex);
  }

  function drawBackground() {
    bg = document.createElement("canvas");
    bg.width = canvas.width; bg.height = canvas.height;
    var b = bg.getContext("2d");
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.fillStyle = "#030604"; b.fillRect(0, 0, W, H);
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        b.drawImage(sprites[0], ox + c * pitch, oy + r * pitch, size, size);
  }

  function planShape(i) {
    shapeIndex = i % SHAPES.length;
    var targets = cellsFor(SHAPES[shapeIndex]);
    shapeBox = targets.box;
    particles.forEach(function (p, k) {
      p.from = [p.x, p.y];
      if (k < targets.length) { p.to = targets[k]; p.lvl = targets[k][2]; }
      else { p.to = randomCell(); p.lvl = 0; }
      p.home = randomCell();
    });
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function move(p, from, to, t) {
    var k = ease(Math.max(0, Math.min(1, (t - p.lag) / (1 - p.lag))));
    p.x = from[0] + (to[0] - from[0]) * k;
    p.y = from[1] + (to[1] - from[1]) * k;
    return k;
  }

  // A soft green light behind the picture, and a dark edge round the screen.
  function drawLight(amount) {
    if (amount < 0.01 || !shapeBox) return;
    var cx = ox + shapeBox[0] * pitch, cy = oy + shapeBox[1] * pitch, r = shapeBox[2] * pitch;
    var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, "rgba(60, 220, 110," + (0.13 * amount).toFixed(3) + ")");
    g.addColorStop(1, "rgba(60, 220, 110, 0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  function drawVignette() {
    var g = ctx.createRadialGradient(W / 2, H * 0.42, Math.min(W, H) * 0.3, W / 2, H * 0.42, Math.max(W, H) * 0.75);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.85)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  function draw(phase, t) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0, W, H);
    drawLight(phase === 0 ? ease(t) : phase === 1 ? 1 : phase === 2 ? 1 - ease(t) : 0);
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i], level;
      if (!p.lvl) level = p.dim;
      else if (phase === 1 || p.k > 0.85) level = p.lvl;
      else level = Math.min(p.lvl, 2);
      ctx.drawImage(sprites[level], ox + p.x * pitch, oy + p.y * pitch, size, size);
    }
    drawVignette();
  }

  function frame(now) {
    if (!cycleStart) cycleStart = now;
    var t = now - cycleStart;
    if (t >= CYCLE) { cycleStart = now; t = 0; planShape(shapeIndex + 1); }
    var phase, local = 0, i, p;
    if (t < GATHER) {
      phase = 0; local = t / GATHER;
      for (i = 0; i < particles.length; i++) { p = particles[i]; p.k = move(p, p.from, p.to, local); }
    } else if (t < GATHER + HOLD) {
      phase = 1;
      for (i = 0; i < particles.length; i++) { p = particles[i]; p.x = p.to[0]; p.y = p.to[1]; p.k = 1; }
    } else if (t < GATHER + HOLD + SCATTER) {
      phase = 2; local = (t - GATHER - HOLD) / SCATTER;
      for (i = 0; i < particles.length; i++) { p = particles[i]; p.k = 1 - move(p, p.to, p.home, local); }
    } else {
      phase = 3;
      for (i = 0; i < particles.length; i++) { p = particles[i]; p.x = p.home[0]; p.y = p.home[1]; p.k = 0; }
    }
    draw(phase, local);
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  function showStill() {
    running = false; cancelAnimationFrame(raf);
    particles.forEach(function (p) { p.x = p.to[0]; p.y = p.to[1]; p.k = 1; });
    draw(1, 0);
  }

  function start() {
    if (still.matches) { showStill(); return; }
    if (running || !visible || document.hidden) return;
    running = true; cycleStart = 0;
    particles.forEach(function (p) { p.from = [p.x, p.y]; });
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  var resizeTimer, lastW = 0;
  window.addEventListener("resize", function () {
    // Phones resize the page when the address bar hides; ignore small height changes.
    if (Math.abs(hero.clientWidth - lastW) < 2 && Math.abs(hero.clientHeight - H) < 120) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { stop(); setup(); lastW = W; start(); }, 200);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }).observe(hero);
  }
  if (still.addEventListener) still.addEventListener("change", function () { stop(); start(); });

  setup(); lastW = W;
  start();
})();
