/* Opening animation, green on black: a group of small rounded squares inside
   the .hero-stage box (beside or above the name), in the style of a contribution graph, changes from one
   picture into the next, in a loop. The light steps through the grid one
   cell at a time, sideways and then up or down. The page opens partway
   through a change, so a picture is already forming. Decorative only.

   Each picture is drawn with simple geometry in its own box (w units wide,
   h tall). It is sampled finely inside every grid cell, so a square can be
   partly filled from the side the picture covers. That keeps edges and
   curves clean even with big squares. A picture returns, for a point (x, y),
   0 for empty or a brightness 2-4. The loop runs in the order of SHAPES. */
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
    { name: "pc", w: 32, h: 29, at: function (x, y) {
        if (inRound(x, y, 1, 1, 31, 20, 1.4)) {
          if (!inRect(x, y, 3.2, 3.2, 28.8, 17.8)) return 4;
          var lines = [[5.5, 11], [7.5, 14], [7.5, 9], [5.5, 6]]; // code on the screen
          for (var i = 0; i < lines.length; i++) {
            var ly = 5.4 + i * 3;
            if (y >= ly && y <= ly + 1.4 && x >= lines[i][0] && x <= lines[i][0] + lines[i][1]) return 4;
          }
          return 2;
        }
        if (inRect(x, y, 14, 20, 18, 23)) return 3;
        if (inRound(x, y, 9.5, 22.6, 22.5, 24.2, 0.8)) return 3;
        if (inRound(x, y, 2, 25.4, 30, 28.8, 0.9)) return 3;
        return 0;
      } },
    { name: "drone", w: 34, h: 28, at: function (x, y) {
        var motors = [[6, 5.5], [28, 5.5], [6, 22.5], [28, 22.5]], i;
        for (i = 0; i < 4; i++) {
          var m = motors[i];
          if (!inCircle(x, y, m[0], m[1], 5.3)) continue;
          if (inCircle(x, y, m[0], m[1], 1.6)) return 4;                                     // motor
          if (nearSegment(x, y, m[0] - 4.6, m[1] - 1.3, m[0] + 4.6, m[1] + 1.3, 1.4)) return 4;  // blade
          return inCircle(x, y, m[0], m[1], 4.5) ? 2 : 3;                                    // spinning disc
        }
        if (inRound(x, y, 13, 10, 21, 18, 2)) {
          if (inCircle(x, y, 17, 14, 1.5)) return 2;                                          // camera
          return 4;
        }
        for (i = 0; i < 4; i++) if (nearSegment(x, y, 17, 14, motors[i][0], motors[i][1], 2)) return 3; // arms
        return 0;
      } },
    { name: "rocket", w: 20, h: 32, at: function (x, y) {
        var half = y < 11 ? 4 * Math.sqrt(Math.max(0, (y - 1) / 10)) : 4;
        if (inCircle(x, y, 10, 13, 1.9)) return 2;                                            // window
        if (y >= 1 && y <= 23 && Math.abs(x - 10) <= half) return 4;
        if (inPoly(x, y, [[6, 15.5], [6, 23], [1.5, 26.5], [1.5, 20.5]])) return 3;           // fins
        if (inPoly(x, y, [[14, 15.5], [14, 23], [18.5, 26.5], [18.5, 20.5]])) return 3;
        if (inRect(x, y, 7.3, 23, 12.7, 24.8)) return 3;                                      // nozzle
        if (inPoly(x, y, [[8.6, 24.8], [11.4, 24.8], [10, 29]])) return 4;                    // flame
        if (inPoly(x, y, [[7.3, 24.8], [12.7, 24.8], [10, 31.5]])) return 2;
        return 0;
      } },
    { name: "controller", w: 34, h: 22, at: function (x, y) {
        var body = inRound(x, y, 1, 1.5, 33, 14, 5.5) ||
                   inEllipse(x, y, 6.8, 13.5, 5.6, 7.8) || inEllipse(x, y, 27.2, 13.5, 5.6, 7.8);
        if (!body) return 0;
        if (inRect(x, y, 8.4, 3.6, 11.2, 11.2) || inRect(x, y, 6, 6, 13.6, 8.8)) return 2;     // d-pad
        if (inCircle(x, y, 24.4, 4.3, 1.35) || inCircle(x, y, 24.4, 10.5, 1.35) ||
            inCircle(x, y, 21.3, 7.4, 1.35) || inCircle(x, y, 27.5, 7.4, 1.35)) return 2;        // buttons
        if (inCircle(x, y, 13.2, 14.6, 2.3) || inCircle(x, y, 20.8, 14.6, 2.3)) return 2;     // sticks
        return 4;
      } }
  ];

  // ------------------------------------------------------------ settings
  var HOLD = 3000, MORPH = 2400;                // milliseconds
  var INTRO_FROM = 0.3;                         // on load, how far into a rearrangement to start
  var SAMPLES = 6;                              // per side of a square, to measure how much is filled
  // Black and green. Index = brightness; 0 is the empty grid.
  var GREENS = [[11, 20, 14], [15, 46, 25], [26, 106, 53], [43, 176, 82], [92, 240, 132]];

  var canvas = document.querySelector(".hero-canvas");
  if (!canvas || !canvas.getContext) return;
  var hero = canvas.parentElement;
  var stage = hero.querySelector(".hero-stage");
  var ctx = canvas.getContext("2d");
  var still = window.matchMedia("(prefers-reduced-motion: reduce)");

  var W, H, dpr, pitch, size, cols, rows, ox, oy, bg = null;
  var sc0, sr0, scN, srN, scx, scy, sw;            // the stage, in grid cells and pixels
  var pictures = [], moves = [], squares = [], intro = null, introDone = false, index = 0, start0 = 0, running = false, visible = true, raf = 0;

  function roundRect(c, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath(); c.fill();
  }

  // Sample a picture onto the grid. Each filled cell gets a rectangle inside
  // its square (full, or partly filled from the covered side) and a brightness.
  function render(shape) {
    var areaC = scN, areaR = srN;
    var k = Math.min(areaC / shape.w, areaR / shape.h);
    var nc = Math.ceil(shape.w * k), nr = Math.ceil(shape.h * k);
    var left = sc0 + Math.floor((areaC - nc) / 2), top = sr0 + Math.floor((areaR - nr) / 2);
    var out = [], n = SAMPLES * SAMPLES;
    for (var r = 0; r < nr; r++)
      for (var c = 0; c < nc; c++) {
        var hit = 0, sx = 0, sy = 0, lv = [0, 0, 0, 0, 0];
        for (var j = 0; j < SAMPLES; j++)
          for (var i = 0; i < SAMPLES; i++) {
            var u = (i + 0.5) / SAMPLES, v = (j + 0.5) / SAMPLES;
            var l = shape.at((c + u) / k, (r + v) / k);
            if (l) { hit++; sx += u - 0.5; sy += v - 0.5; lv[l]++; }
          }
        var cover = hit / n;
        if (cover < 0.12) continue;
        var level = lv[4] >= lv[3] && lv[4] >= lv[2] ? 4 : lv[3] >= lv[2] ? 3 : 2;
        // Partly filled: fill from the side the picture covers.
        var x0 = 0, y0 = 0, w = 1, h = 1;
        if (cover < 0.88) {
          var dx = sx / hit, dy = sy / hit;
          var amount = Math.max(0.3, Math.sqrt(cover) * 0.5 + cover * 0.5);
          if (Math.abs(dx) > 0.06 && Math.abs(dy) > 0.06 && cover < 0.6) {
            w = h = Math.max(0.35, Math.sqrt(cover) * 1.05);           // a corner
            x0 = dx > 0 ? 1 - w : 0; y0 = dy > 0 ? 1 - h : 0;
          } else if (Math.abs(dx) >= Math.abs(dy)) {
            w = amount; x0 = dx > 0 ? 1 - w : 0;
          } else {
            h = amount; y0 = dy > 0 ? 1 - h : 0;
          }
        }
        out.push({ col: left + c, row: top + r, x0: x0, y0: y0, w: w, h: h, level: level });
      }
    out.sort(function (a, b) { return a.row - b.row || a.col - b.col; });
    return out;
  }

  // Pair each square of one picture with a nearby square of the next, so the
  // group rearranges itself with short moves along the grid lines. Where one picture has more
  // squares, the spare ones split off from, or join into, their nearest square.
  function plan(a, b) {
    var list = [], usedA = new Array(a.length), i, j, best, bestD, d;
    var order = b.map(function (_, i) { return i; });
    // Settle the outside of the next picture first; its middle is easiest to reach.
    var cx = 0, cy = 0;
    b.forEach(function (q) { cx += q.col; cy += q.row; });
    cx /= b.length; cy /= b.length;
    order.sort(function (p, q) {
      return (Math.hypot(b[q].col - cx, b[q].row - cy)) - (Math.hypot(b[p].col - cx, b[p].row - cy));
    });
    var leftB = [];
    for (var n = 0; n < order.length; n++) {
      var q = b[order[n]]; best = -1; bestD = Infinity;
      for (j = 0; j < a.length; j++) {
        if (usedA[j]) continue;
        d = (a[j].col - q.col) * (a[j].col - q.col) + (a[j].row - q.row) * (a[j].row - q.row);
        if (d < bestD) { bestD = d; best = j; }
      }
      if (best < 0) { leftB.push(q); continue; }
      usedA[best] = true;
      list.push({ from: a[best], to: q });
    }
    function nearest(p, pool) {
      var bi = 0, bd = Infinity;
      for (var k = 0; k < pool.length; k++) {
        var e = (pool[k].col - p.col) * (pool[k].col - p.col) + (pool[k].row - p.row) * (pool[k].row - p.row);
        if (e < bd) { bd = e; bi = k; }
      }
      return pool[bi];
    }
    leftB.forEach(function (q) { list.push({ from: nearest(q, a), to: q }); });
    for (i = 0; i < a.length; i++) if (!usedA[i]) list.push({ from: a[i], to: nearest(a[i], b) });
    var span = Math.max(1, cols);
    list.forEach(function (s) { s.lag = 0.3 * (s.to.col + s.from.col) / (2 * span) + Math.random() * 0.05; });
    return list;
  }

  function setup() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fit the pictures into the stage with small squares, about 34 across,
    // so they stay well defined at the smaller size.
    var hr = hero.getBoundingClientRect();
    var st = stage ? stage.getBoundingClientRect() : { left: hr.left + W * 0.2, top: hr.top + H * 0.15, width: W * 0.6, height: H * 0.5 };
    var sx = st.left - hr.left, sy = st.top - hr.top;
    sw = Math.max(120, Math.min(st.width, st.height));
    pitch = Math.max(7, Math.min(12, sw / 34));
    size = pitch * 0.84;
    cols = Math.floor(W / pitch); rows = Math.floor(H / pitch);
    ox = (W - cols * pitch) / 2; oy = (H - rows * pitch) / 2;
    sc0 = Math.max(0, Math.round((sx - ox) / pitch)); sr0 = Math.max(0, Math.round((sy - oy) / pitch));
    scN = Math.min(cols - sc0, Math.floor(st.width / pitch)); srN = Math.min(rows - sr0, Math.floor(st.height / pitch));
    scx = sx + st.width / 2; scy = sy + st.height / 2;
    drawBackground();
    pictures = SHAPES.map(render);
    moves = pictures.map(function (p, i) { return plan(p, pictures[(i + 1) % pictures.length]); });
    squares = plan(pictures[index], pictures[index]);
    // On load, start partway through the last picture rearranging into the
    // first, so the page opens on a picture forming, the same way as in the loop.
    if (!introDone) intro = moves[pictures.length - 1];
  }

  function drawBackground() {
    bg = document.createElement("canvas");
    bg.width = canvas.width; bg.height = canvas.height;
    var b = bg.getContext("2d");
    b.setTransform(dpr, 0, 0, dpr, 0, 0);
    b.fillStyle = "#030604"; b.fillRect(0, 0, W, H);
    b.fillStyle = "rgb(" + GREENS[0].join(",") + ")";
    for (var r = 0; r < rows; r++)
      for (var c = 0; c < cols; c++)
        roundRect(b, ox + c * pitch, oy + r * pitch, size, size, size * 0.26);
    var g = b.createRadialGradient(scx, scy, sw * 0.55, scx, scy, Math.max(W, H) * 0.8);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.85)");
    b.fillStyle = g; b.fillRect(0, 0, W, H);
    // A soft green light behind the group.
    var l = b.createRadialGradient(scx, scy, 0, scx, scy, sw * 0.8);
    l.addColorStop(0, "rgba(60, 220, 110, 0.10)"); l.addColorStop(1, "rgba(60, 220, 110, 0)");
    b.fillStyle = l; b.fillRect(0, 0, W, H);
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function mix(a, b, t) { return a + (b - a) * t; }

  function box(s) { // a cell's filled rectangle, in pixels
    var gap = pitch - size;
    return [ox + (s.col + s.x0) * pitch, oy + (s.row + s.y0) * pitch,
            Math.max(1, s.w * pitch - gap), Math.max(1, s.h * pitch - gap)];
  }

  // Where a moving square is at progress u: it travels sideways first, then up
  // or down, and always sits in a whole grid cell, so the light steps through
  // the grid one cell at a time rather than floating over it.
  function cellAt(s, u) {
    var sideways = s.from.col !== s.to.col, upDown = s.from.row !== s.to.row;
    var kx = !upDown ? ease(u) : ease(Math.min(1, u * 2));
    var ky = !sideways ? ease(u) : ease(Math.max(0, u * 2 - 1));
    return [Math.round(mix(s.from.col, s.to.col, kx)), Math.round(mix(s.from.row, s.to.row, ky))];
  }

  function fill(c, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")";
  }

  function draw(t) { // t: 0 = this picture, 1 = the next one
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(bg, 0, 0, W, H);
    var r = size * 0.26;
    for (var i = 0; i < squares.length; i++) {
      var s = squares[i];
      var u = Math.max(0, Math.min(1, (t - s.lag) / 0.65));
      if (u <= 0 || u >= 1) {                       // resting: its own (maybe partly filled) shape
        var q = u <= 0 ? s.from : s.to, rq = box(q);
        fill(GREENS[q.level], 1);
        roundRect(ctx, rq[0], rq[1], rq[2], rq[3], r);
        continue;
      }
      var ca = GREENS[s.from.level], cb = GREENS[s.to.level], k = ease(u);
      var c = [mix(ca[0], cb[0], k), mix(ca[1], cb[1], k), mix(ca[2], cb[2], k)];
      var here = cellAt(s, u);
      // A short fading trail in the cells it has just left.
      var tail = [[0.06, 0.4], [0.12, 0.18]];
      for (var j = 0; j < tail.length; j++) {
        var back = cellAt(s, Math.max(0, u - tail[j][0]));
        if (back[0] === here[0] && back[1] === here[1]) continue;
        fill(c, tail[j][1]);
        roundRect(ctx, ox + back[0] * pitch, oy + back[1] * pitch, size, size, r);
      }
      fill(c, 1);
      roundRect(ctx, ox + here[0] * pitch, oy + here[1] * pitch, size, size, r);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    if (!start0) start0 = now;
    var t = now - start0;
    if (intro) {
      if (t < MORPH * (1 - INTRO_FROM)) { squares = intro; draw(INTRO_FROM + t / MORPH); raf = running ? requestAnimationFrame(frame) : 0; return; }
      intro = null; introDone = true; start0 = now; t = 0;
      squares = plan(pictures[index], pictures[index]);
    }
    if (t >= HOLD + MORPH) {
      start0 = now; t = 0;
      index = (index + 1) % pictures.length;
      squares = plan(pictures[index], pictures[index]);
    }
    if (t < HOLD) {
      draw(1);
    } else {
      squares = moves[index];
      draw((t - HOLD) / MORPH);
    }
    raf = running ? requestAnimationFrame(frame) : 0;
  }

  function begin() {
    if (still.matches) { stop(); intro = null; introDone = true; squares = plan(pictures[index], pictures[index]); draw(1); return; }
    if (running || !visible || document.hidden) return;
    running = true; start0 = 0;
    squares = intro || plan(pictures[index], pictures[index]);
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  var resizeTimer, lastW = 0;
  window.addEventListener("resize", function () {
    // Phones resize the page when the address bar hides; ignore small height changes.
    if (Math.abs(hero.clientWidth - lastW) < 2 && Math.abs(hero.clientHeight - H) < 120) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { stop(); setup(); lastW = W; begin(); }, 200);
  });
  document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else begin(); });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) begin(); else stop();
    }).observe(hero);
  }
  if (still.addEventListener) still.addEventListener("change", function () { stop(); begin(); });

  setup(); lastW = W;
  begin();
  // The name's web font can move the stage a little when it arrives; fit again.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { stop(); setup(); lastW = W; begin(); });
})();
