/* Opening animation: green squares, in the style of a contribution graph,
   spread over the whole screen. They gather into a simple picture, hold it,
   scatter, then gather into the next one, in a loop. Decorative only.
   To add a picture, add a bitmap to SHAPES ('#' is a square). */
(function () {
  "use strict";

  var SHAPES = [
    [ // heart
      "..##...##..",
      ".####.####.",
      "###########",
      "###########",
      "###########",
      ".#########.",
      "..#######..",
      "...#####...",
      "....###....",
      ".....#....."
    ],
    [ // star
      ".....#.....",
      ".....#.....",
      "....###....",
      "....###....",
      "###########",
      ".#########.",
      "..#######..",
      "...#####...",
      "..###.###..",
      "..##...##..",
      ".#.......#."
    ],
    [ // rocket
      ".....#.....",
      "....###....",
      "...#####...",
      "...##.##...",
      "...#####...",
      "...#####...",
      "...#####...",
      "..#######..",
      ".##.###.##.",
      ".#..###..#.",
      "....#.#...."
    ],
    [ // smiley
      "...#####...",
      "..#######..",
      ".##.###.##.",
      "###.###.###",
      "###########",
      "###########",
      "##.#####.##",
      "###.###.###",
      ".###...###.",
      "..#######..",
      "...#####..."
    ],
    [ // house
      ".....#.....",
      "....###....",
      "...#####...",
      "..#######..",
      ".#########.",
      "###########",
      ".##.....##.",
      ".##.###.##.",
      ".##.#.#.##.",
      ".##.#.#.##.",
      ".#########."
    ],
    [ // tree
      "....###....",
      "..#######..",
      ".#########.",
      "###########",
      ".#########.",
      "..#######..",
      "....###....",
      ".....#.....",
      ".....#.....",
      "....###...."
    ]
  ];

  var GATHER = 1300, HOLD = 1700, SCATTER = 1100, REST = 400;
  var CYCLE = GATHER + HOLD + SCATTER + REST;

  var canvas = document.querySelector(".hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var hero = canvas.parentElement;
  var ctx = canvas.getContext("2d");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  var W, H, pitch, size, cols, rows, scale, colours;
  var particles = [], targets = [], bg = null;
  var shapeIndex = 0, cycleStart = 0, running = false, visible = true, raf = 0;

  function rand(n) { return Math.floor(Math.random() * n); }

  function readColours() {
    var s = getComputedStyle(hero);
    colours = ["--g0", "--g1", "--g2", "--g3", "--g4"].map(function (v) {
      return s.getPropertyValue(v).trim() || "#40c463";
    });
  }

  function shapeCells(shape) {
    var h = shape.length, w = shape[0].length, out = [];
    var left = Math.floor((cols - w * scale) / 2);
    var top = Math.floor(rows * 0.4 - (h * scale) / 2);
    for (var r = 0; r < h; r++)
      for (var c = 0; c < w; c++)
        if (shape[r][c] === "#")
          for (var dy = 0; dy < scale; dy++)
            for (var dx = 0; dx < scale; dx++)
              out.push([left + c * scale + dx, top + r * scale + dy]);
    // Shuffle so squares fly in from all over, not in reading order.
    for (var i = out.length - 1; i > 0; i--) {
      var j = rand(i + 1), t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  function randomCell() { return [rand(cols), rand(rows)]; }

  function setup() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    pitch = Math.max(12, Math.min(18, Math.min(W, H) / 45));
    size = pitch * 0.8;
    cols = Math.floor(W / pitch); rows = Math.floor(H / pitch);
    var room = Math.min(rows * 0.42, cols * 0.7);
    scale = Math.max(1, Math.round(room / 12));
    readColours();

    var most = 0;
    SHAPES.forEach(function (s) {
      var n = s.join("").split("#").length - 1;
      if (n > most) most = n;
    });
    var count = most * scale * scale + Math.round(cols * rows * 0.02);
    particles = [];
    for (var i = 0; i < count; i++) {
      var home = randomCell();
      particles.push({ x: home[0], y: home[1], from: home, to: home,
                       home: home, lag: Math.random() * 0.35, level: 1 + rand(2) });
    }
    drawBackground();
    planShape(0);
  }

  function drawBackground() {
    bg = document.createElement("canvas");
    bg.width = canvas.width; bg.height = canvas.height;
    var b = bg.getContext("2d");
    b.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    b.fillStyle = colours[0];
    var ox = (W - cols * pitch) / 2, oy = (H - rows * pitch) / 2;
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        b.fillRect(ox + c * pitch, oy + r * pitch, size, size);
  }

  function planShape(i) {
    shapeIndex = i % SHAPES.length;
    targets = shapeCells(SHAPES[shapeIndex]);
    particles.forEach(function (p, k) {
      p.from = [p.x, p.y];
      p.to = k < targets.length ? targets[k] : randomCell();
      p.home = randomCell();
      p.inShape = k < targets.length;
    });
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function step(p, from, to, t) {
    var k = ease(Math.max(0, Math.min(1, (t - p.lag) / (1 - p.lag))));
    p.x = from[0] + (to[0] - from[0]) * k;
    p.y = from[1] + (to[1] - from[1]) * k;
  }

  function draw(gathered) {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0, W, H);
    var ox = (W - cols * pitch) / 2, oy = (H - rows * pitch) / 2;
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var lvl = p.inShape ? (gathered > 0.5 ? 3 + (i % 2) : 2) : p.level;
      ctx.fillStyle = colours[lvl];
      ctx.fillRect(ox + p.x * pitch, oy + p.y * pitch, size, size);
    }
  }

  function frame(now) {
    if (!cycleStart) cycleStart = now;
    var t = now - cycleStart;
    if (t >= CYCLE) {
      cycleStart = now; t = 0;
      readColours(); drawBackground();
      planShape(shapeIndex + 1);
    }
    var gathered = 0;
    if (t < GATHER) {
      particles.forEach(function (p) { step(p, p.from, p.to, t / GATHER); });
      gathered = t / GATHER;
    } else if (t < GATHER + HOLD) {
      particles.forEach(function (p) { p.x = p.to[0]; p.y = p.to[1]; });
      gathered = 1;
    } else if (t < GATHER + HOLD + SCATTER) {
      var s = (t - GATHER - HOLD) / SCATTER;
      particles.forEach(function (p) { step(p, p.to, p.home, s); });
      gathered = 1 - s;
    } else {
      particles.forEach(function (p) { p.x = p.home[0]; p.y = p.home[1]; });
    }
    draw(gathered);
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  function showStill() {
    running = false; cancelAnimationFrame(raf);
    particles.forEach(function (p) { p.x = p.to[0]; p.y = p.to[1]; });
    draw(1);
  }

  function start() {
    if (still.matches) { showStill(); return; }
    if (running || !visible || document.hidden) return;
    running = true; cycleStart = 0;
    particles.forEach(function (p) { p.from = [p.x, p.y]; });
    raf = requestAnimationFrame(frame);
  }

  function stop() { running = false; cancelAnimationFrame(raf); }

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { stop(); setup(); start(); }, 150);
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) start(); else stop();
    }).observe(hero);
  }
  if (still.addEventListener) still.addEventListener("change", function () { stop(); start(); });
  // The colour scheme can change while the page is open.
  new MutationObserver(function () { readColours(); drawBackground(); if (!running) draw(1); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  setup();
  start();
})();
