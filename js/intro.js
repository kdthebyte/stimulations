/* Simulation · opening scene (a glowing nucleus, a hand made of particles, a big bang)
   followed by a showcase of 5 particle animations: computer, internet, universe, life, human body. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TAU = Math.PI * 2, SEEN = 'sim-intro-seen';
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function easeInOut(t) { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOut(t) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function seen() { try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
  function setSeen(v) { try { if (v) sessionStorage.setItem(SEEN, '1'); else sessionStorage.removeItem(SEEN); } catch (e) {} }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function isDark() { return window.simIsDark ? window.simIsDark() : true; }

  /* ---------- turning little drawings into point clouds ---------- */
  function sample(w, h, draw, count, edgeShare, o) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineCap = 'round'; x.lineJoin = 'round';
    draw(x);
    var d = x.getImageData(0, 0, w, h).data, edge = [], fill = [];
    function on(i, j) { return i >= 0 && j >= 0 && i < w && j < h && d[(j * w + i) * 4 + 3] > 110; }
    for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) {
      if (!on(i, j)) continue;
      if (!on(i - 2, j) || !on(i + 2, j) || !on(i, j - 2) || !on(i, j + 2)) edge.push(i, j); else fill.push(i, j);
    }
    o = o || { x: w / 2, y: h / 2, s: Math.max(w, h) / 2 };
    var nE = Math.round(count * edgeShare); if (!fill.length) nE = count; if (!edge.length) nE = 0;
    var out = [];
    for (var k = 0; k < count; k++) {
      var arr = k < nE ? edge : fill, q = Math.floor(Math.random() * arr.length / 2) * 2;
      out.push([(arr[q] + Math.random() - 0.5 - o.x) / o.s, (arr[q + 1] + Math.random() - 0.5 - o.y) / o.s]);
    }
    return out;
  }
  function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
  function line(x, pts, lw) { x.lineWidth = lw; x.beginPath(); x.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) x.lineTo(pts[i], pts[i + 1]); x.stroke(); }

  /* ---------- the shapes ---------- */
  function drawChip(x) {
    x.lineWidth = 6; rr(x, 155, 120, 90, 90, 10); x.stroke(); rr(x, 182, 147, 36, 36, 5); x.fill();
    for (var i = 0; i < 5; i++) {
      var a = 170 + i * 15, b = 135 + i * 15;
      line(x, [a, 118, a, 102], 5); line(x, [a, 212, a, 228], 5); line(x, [153, b, 137, b], 5); line(x, [247, b, 263, b], 5);
    }
  }
  function buildComputer(N) {
    var O = { x: 200, y: 165, s: 200 };
    var parts = [
      { share: 0.31, edge: 0.9, rot: -0.16, dx: -0.3, dy: -0.2, draw: function (x) { x.lineWidth = 8; rr(x, 70, 22, 260, 170, 16); x.stroke(); x.beginPath(); x.arc(200, 34, 3, 0, TAU); x.fill(); } },
      { share: 0.21, edge: 0.5, chip: true, draw: function (x) { [[0, 120], [16, 92], [16, 140], [32, 70], [32, 112], [16, 64], [0, 104], [0, 46]].forEach(function (l, i) { rr(x, 98 + l[0], 48 + i * 17, l[1], 7, 3.5); x.fill(); }); } },
      { share: 0.12, edge: 0.6, rot: 0.55, dx: 0.66, dy: -0.04, draw: function (x) { rr(x, 188, 192, 24, 34, 4); x.fill(); rr(x, 140, 224, 120, 10, 5); x.fill(); } },
      { share: 0.36, edge: 0.55, rot: 0.06, dx: 0.18, dy: 0.22, draw: function (x) {
        x.lineWidth = 6; x.beginPath(); x.moveTo(62, 250); x.lineTo(338, 250); x.lineTo(372, 306); x.lineTo(28, 306); x.closePath(); x.stroke();
        for (var r = 0; r < 3; r++) { var y = 258 + r * 11, x0 = 70 - r * 9, x1 = 330 + r * 9, n = 13, st = (x1 - x0) / n; for (var k = 0; k < n; k++) { rr(x, x0 + k * st + 2, y, st - 5, 7, 2); x.fill(); } }
        rr(x, 150, 292, 100, 7, 3); x.fill();
      } }
    ];
    var counts = parts.map(function (p) { return Math.round(N * p.share); });
    counts[3] += N - counts.reduce(function (a, b) { return a + b; }, 0);
    var A = [], D = [], centres = [];
    parts.forEach(function (p, pi) {
      var pts = sample(400, 320, p.draw, counts[pi], p.edge, O);
      var chip = p.chip ? sample(400, 320, drawChip, counts[pi], 0.7, O) : null;
      var cx = 0, cy = 0; pts.forEach(function (q) { cx += q[0]; cy += q[1]; }); cx /= pts.length; cy /= pts.length;
      var dcx = 0, dcy = 0;
      pts.forEach(function (q, k) {
        A.push(q);
        var dq;
        if (chip) dq = [chip[k][0] * 0.95 + 0.04, chip[k][1] * 0.95 + 0.02];
        else { var c = Math.cos(p.rot), s = Math.sin(p.rot), x = q[0] - cx, y = q[1] - cy; dq = [cx + x * c - y * s + p.dx + gauss() * 0.01, cy + x * s + y * c + p.dy + gauss() * 0.01]; }
        D.push(dq); dcx += dq[0]; dcy += dq[1];
      });
      centres.push([dcx / pts.length, dcy / pts.length]);
    });
    return { A: A, D: D, centres: centres };
  }
  function buildGlobe(N) {
    var nS = Math.round(N * 0.7), P = [], i;
    for (i = 0; i < nS; i++) { var y = 1 - 2 * (i + 0.5) / nS, r = Math.sqrt(1 - y * y), th = i * 2.399963; P.push({ x: Math.cos(th) * r, y: y, z: Math.sin(th) * r, arc: -1, t: 0 }); }
    var cities = [];
    for (i = 0; i < 9; i++) { var u = rnd(-0.7, 0.7), a = i * 0.7 + rnd(-0.2, 0.2), q = Math.sqrt(1 - u * u); cities.push([Math.cos(a) * q, u, Math.sin(a) * q]); }
    var pairs = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [0, 3], [2, 5], [4, 7]];
    for (i = 0; i < N - nS; i++) {
      var pr = pairs[i % pairs.length], A = cities[pr[0]], B = cities[pr[1]], t = Math.random();
      var x = A[0] + (B[0] - A[0]) * t, yy = A[1] + (B[1] - A[1]) * t, z = A[2] + (B[2] - A[2]) * t, L = Math.sqrt(x * x + yy * yy + z * z) || 1, lift = 1 + 0.26 * Math.sin(Math.PI * t);
      P.push({ x: x / L * lift, y: yy / L * lift, z: z / L * lift, arc: i % pairs.length, t: t });
    }
    return P;
  }
  function buildGalaxy(N) {
    var P = [];
    for (var i = 0; i < N; i++) {
      var k = Math.random();
      if (k < 0.17) P.push({ r: Math.abs(gauss()) * 0.09, th: rnd(0, TAU), z: gauss() * 0.05, core: true });
      else if (k < 0.25) P.push({ r: rnd(0.1, 1.05), th: rnd(0, TAU), z: gauss() * 0.06, core: false });
      else { var arm = i % 2, r = 0.07 + 0.93 * Math.pow(Math.random(), 0.75); P.push({ r: r + gauss() * 0.02, th: arm * Math.PI + r * 7.2 + gauss() * 0.3 * (1.25 - 0.6 * r), z: gauss() * 0.025, core: false }); }
    }
    return P;
  }
  function buildDNA(N) {
    var P = [];
    for (var i = 0; i < N; i++) {
      if (Math.random() < 0.66) P.push({ y: rnd(-1, 1), s: i % 2, rung: -1, u: 0 });
      else { var k = Math.floor(Math.random() * 16); P.push({ y: -1 + (k + 0.5) * 2 / 16, s: 0, rung: k, u: Math.random() }); }
    }
    return P;
  }
  function drawHeart(x) {
    x.beginPath();
    for (var i = 0; i <= 200; i++) {
      var t = i / 200 * TAU, X = 16 * Math.pow(Math.sin(t), 3), Y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      if (i) x.lineTo(200 + X * 11, 196 - Y * 11); else x.moveTo(200 + X * 11, 196 - Y * 11);
    }
    x.closePath(); x.fill();
  }
  function drawHand(x) {
    line(x, [250, 152, 480, 216], 84);
    x.beginPath(); x.moveTo(120, 92); x.lineTo(196, 78); x.lineTo(252, 104); x.lineTo(262, 170); x.lineTo(214, 206); x.lineTo(150, 204); x.lineTo(118, 170); x.closePath(); x.fill();
    line(x, [22, 108, 78, 100], 22);
    line(x, [74, 100, 140, 104], 27);
    line(x, [176, 92, 136, 80, 106, 86], 22);
    line(x, [128, 128, 98, 132, 94, 148, 126, 152], 24);
    line(x, [134, 158, 110, 164, 110, 180, 140, 180], 22);
    line(x, [146, 186, 126, 192, 130, 204, 156, 202], 18);
  }

  var SCENES = [
    { key: 'computer', title: 'Computers', line: 'A screen, a keyboard and a tiny brain called the CPU, all working together.', link: '#/subject/computers', linkText: 'Explore computers', dur: 9.5 },
    { key: 'globe', title: 'The internet', line: 'Messages cut into packets, flying around the world in a blink.', link: '#/sim/internet', linkText: 'Watch the story', dur: 8 },
    { key: 'galaxy', title: 'The universe', line: 'Billions of stars held together by gravity, slowly turning.', link: '#/subject/physics', linkText: 'Explore physics', dur: 8.5 },
    { key: 'dna', title: 'Life', line: 'A twisted ladder of code inside every living cell.', link: '#/subject/botany', linkText: 'Explore plants', dur: 8 },
    { key: 'heart', title: 'The human body', line: 'A pump that beats about 100,000 times a day.', link: '#/subject/body', linkText: 'Explore your body', dur: 7.5 }
  ];

  function sprite(rgb, ink) {
    var c = document.createElement('canvas'), S = 32; c.width = c.height = S;
    var x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    if (ink) { g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(0.34, 'rgba(' + rgb + ',0.92)'); g.addColorStop(0.55, 'rgba(' + rgb + ',0.22)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); }
    else { g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.16, 'rgba(' + rgb + ',0.95)'); g.addColorStop(0.42, 'rgba(' + rgb + ',0.26)'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); }
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    return c;
  }

  var current = null;
  function unmount() { if (current) { current(); current = null; } }

  function mount(sec) {
    unmount();
    var alive = true, raf = 0, offs = [], timers = [];
    function on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); offs.push(function () { t.removeEventListener(ev, fn, opt); }); }
    function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
    var first = !seen() && !reduce;

    sec.innerHTML = '';
    sec.className = 'intro' + (first ? ' stage' : ' lit');
    sec.appendChild(el('div', 'stage-bg'));
    var cv = el('canvas', 'intro-canvas'); cv.setAttribute('aria-hidden', 'true'); sec.appendChild(cv);
    var ctx = cv.getContext('2d');
    var hint = el('div', 'intro-hint', '<span>Scroll or tap to begin</span><i aria-hidden="true"></i>'); sec.appendChild(hint);
    var skip = el('button', 'intro-skip', 'Skip intro'); skip.type = 'button'; sec.appendChild(skip);
    var hero = el('div', 'intro-hero',
      '<span class="eyebrow">✦ Simulation</span>' +
      '<h1>Know the <em>unknowns</em></h1>' +
      '<p class="lead">Watch ideas come alive. Visual simulations, everyday comparisons and simple theories that explain computers, the internet and more, for anyone, starting from zero.</p>' +
      '<div class="btns"><button type="button" class="btn primary" data-explore>Start exploring ↓</button><a class="btn" href="#/sim/internet">▶ How the internet works</a></div>' +
      '<button type="button" class="intro-replay">↺ Replay the big bang</button>');
    sec.appendChild(hero);
    var cap = el('div', 'show-cap', '<div class="sc-num"></div><div class="sc-title"></div><div class="sc-line"></div><a class="sc-link"></a><div class="sc-dots"></div>');
    sec.appendChild(cap);
    var capNum = cap.querySelector('.sc-num'), capTitle = cap.querySelector('.sc-title'), capLine = cap.querySelector('.sc-line'), capLink = cap.querySelector('.sc-link'), capDots = cap.querySelector('.sc-dots');
    SCENES.forEach(function (s, j) { var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show ' + s.title); b.addEventListener('click', function () { setScene(j, performance.now()); if (reduce) renderStatic(); }); capDots.appendChild(b); });
    var labels = el('div', 'sc-labels'); sec.appendChild(labels);
    var LBL = ['Screen', 'CPU · the brain', 'Stand', 'Keyboard'].map(function (t) { var e = el('span', '', t); labels.appendChild(e); return e; });

    hero.querySelector('[data-explore]').addEventListener('click', function () { var t = document.getElementById('explore'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
    hero.querySelector('.intro-replay').addEventListener('click', function () { setSeen(false); window.scrollTo(0, 0); mount(sec); });

    /* sizes and layout */
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2), handScale = 1, FL = { cx: 0, cy: 0, sz: 100 };
    function finalLayout() { return FL; }
    function measureLayout() {
      if (W >= 900) return { cx: W * 0.71, cy: H * 0.43, sz: Math.min(W * 0.2, H * 0.28) };
      /* phones and tablets: the shape sits between the top bar and the caption, and the caption sits just above the hero text */
      var bar = document.querySelector('.top'), top = (bar ? bar.offsetTop + bar.offsetHeight : 64) + 12;
      var capTop = hero.offsetTop - cap.offsetHeight - 12, avail = Math.max(150, capTop - 10 - top);
      var sz = Math.min(W * 0.36, avail / 2.15);
      sec.style.setProperty('--cap-top', Math.max(top + 2.15 * sz, capTop) + 'px');
      return { cx: W / 2, cy: top + avail / 2, sz: sz };
    }
    function resize() {
      W = sec.clientWidth; H = sec.clientHeight;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      handScale = clamp(Math.min(W, H) / 440 * 1.15, 0.75, 2.2);
      applyLayout();
      if (reduce) renderStatic();
    }
    function applyLayout() {
      FL = measureLayout();
      sec.style.setProperty('--cx', FL.cx + 'px'); sec.style.setProperty('--cy', FL.cy + 'px'); sec.style.setProperty('--sz', FL.sz + 'px');
    }

    /* particles */
    var N = innerWidth < 700 ? 900 : 1700;
    var X = new Float32Array(N), Y = new Float32Array(N), VX = new Float32Array(N), VY = new Float32Array(N);
    var TX = new Float32Array(N), TY = new Float32Array(N), TB = new Float32Array(N), TS = new Float32Array(N);
    var K = new Float32Array(N), SZ = new Float32Array(N), PH = new Float32Array(N), C = new Uint8Array(N);
    for (var i = 0; i < N; i++) {
      K[i] = rnd(0.014, 0.034); SZ[i] = rnd(6, 11); PH[i] = rnd(0, TAU);
      var r = Math.random(); C[i] = r < 0.46 ? 0 : r < 0.7 ? 1 : r < 0.85 ? 2 : 3; TB[i] = 1; TS[i] = 1;
    }
    var GLOW = ['242,240,255', '185,174,255', '244,178,212', '159,230,242'].map(function (c) { return sprite(c, false); });
    var INK = ['48,44,130', '106,90,205', '176,80,138', '47,127,143'].map(function (c) { return sprite(c, true); });
    var WARM = ['255,241,220', '255,217,168', '255,236,210', '255,226,190'].map(function (c) { return sprite(c, false); });
    var SH = { comp: buildComputer(N), globe: buildGlobe(N), galaxy: buildGalaxy(N), dna: buildDNA(N), heart: sample(400, 400, drawHeart, N, 0.6, { x: 200, y: 200, s: 200 }), hand: first ? sample(440, 280, drawHand, N, 0.62, { x: 12, y: 107, s: 1 }) : null };

    /* phases: idle → reach → implode → bang → show */
    var phase = first ? 'idle' : 'show', start = performance.now(), reachAt = 0, implodeAt = 0, bangAt = 0, gatherAt = 0, sceneAt = 0, scene = 0, layFrom = null, layAt = 0, pausedAt = 0;
    var REACH = 2400, IMPLODE = 380, FREE = 750;

    function lock(v) { document.documentElement.classList.toggle('intro-lock', v); document.body.classList.toggle('intro-active', v); }
    function scatter() { for (var i = 0; i < N; i++) { X[i] = rnd(0, W); Y[i] = rnd(0, H); VX[i] = VY[i] = 0; } }
    var capH = 0;
    function updateCap() {
      var s = SCENES[scene];
      capNum.textContent = '0' + (scene + 1) + ' / 0' + SCENES.length; capTitle.textContent = s.title; capLine.textContent = s.line;
      capLink.textContent = s.linkText + ' →'; capLink.href = s.link;
      [].forEach.call(capDots.children, function (b, j) { b.classList.toggle('on', j === scene); });
      if (W && W < 900 && cap.offsetHeight !== capH) { capH = cap.offsetHeight; applyLayout(); }
    }
    function setScene(j, now) {
      scene = (j + SCENES.length) % SCENES.length; sceneAt = now; updateCap();
      if (!reduce) for (var i = 0; i < N; i++) { VX[i] += gauss() * 1.3; VY[i] += gauss() * 1.3; }
    }
    function startShow(now, fromBang) {
      phase = 'show'; gatherAt = now; layAt = now;
      layFrom = fromBang ? { cx: W / 2, cy: H / 2, sz: finalLayout().sz * 0.5 } : null;
      scene = 0; sceneAt = now; updateCap();
    }
    function reveal() { sec.classList.remove('stage'); sec.classList.add('lit'); }

    function trigger(e) {
      if (phase !== 'idle') return;
      if (e && e.target && e.target.closest && e.target.closest('.intro-skip')) return;
      phase = 'reach'; reachAt = performance.now();
      hint.classList.remove('on'); skip.classList.add('gone');
      for (var i = 0; i < N; i++) { X[i] = W + rnd(20, W * 0.35); Y[i] = rnd(H * 0.35, H * 1.25); VX[i] = VY[i] = 0; }
    }
    function doBang(now) {
      phase = 'bang'; bangAt = now; setSeen(true);
      var nx = W / 2, ny = H / 2;
      for (var i = 0; i < N; i++) {
        var a = Math.random() * TAU, sp = 2 + 24 * Math.pow(Math.random(), 1.7);
        X[i] = nx + gauss() * 2; Y[i] = ny + gauss() * 2; VX[i] = Math.cos(a) * sp; VY[i] = Math.sin(a) * sp;
      }
      later(reveal, 250);
      later(function () { lock(false); }, 800);
    }
    function skipIntro() {
      if (phase === 'show') return;
      setSeen(true); lock(false); reveal(); scatter(); startShow(performance.now(), false);
    }

    /* layout used for the targets right now */
    function layout(now) {
      var f = finalLayout();
      if (!layFrom) return f;
      var k = easeInOut((now - layAt) / 1500);
      if (k >= 1) { layFrom = null; return f; }
      return { cx: layFrom.cx + (f.cx - layFrom.cx) * k, cy: layFrom.cy + (f.cy - layFrom.cy) * k, sz: layFrom.sz + (f.sz - layFrom.sz) * k };
    }

    /* targets for each phase / scene (normalised, then mapped to screen) */
    function poseComputer(st, t) {
      var dis = st > 3.4 && st < 6.4, src = dis ? SH.comp.D : SH.comp.A;
      for (var i = 0; i < N; i++) { var q = src[i]; TX[i] = q[0] + (dis ? Math.sin(t * 1.4 + PH[i]) * 0.006 : 0); TY[i] = q[1] + (dis ? Math.cos(t * 1.2 + PH[i]) * 0.006 : 0); TB[i] = 1; TS[i] = 1; }
      return dis;
    }
    function poseGlobe(st, t) {
      var ry = t * 0.3, tl = 0.42, cy = Math.cos(ry), sy = Math.sin(ry), ct = Math.cos(tl), stl = Math.sin(tl), pk = (t * 0.32) % 1;
      for (var i = 0; i < N; i++) {
        var p = SH.globe[i], x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy, y2 = p.y * ct - z1 * stl, z2 = p.y * stl + z1 * ct, f = 3.4 / (3.4 - z2), depth = clamp((z2 + 1.3) / 2.6, 0, 1);
        TX[i] = x1 * f * 0.86; TY[i] = y2 * f * 0.86; TB[i] = 0.22 + 0.78 * depth; TS[i] = 0.8 + 0.4 * depth;
        if (p.arc >= 0) { TB[i] = 0.5 + 0.6 * depth; if (Math.abs(p.t - ((pk + p.arc * 0.17) % 1)) < 0.045) { TB[i] = 1.6; TS[i] = 1.7; } }
      }
    }
    function poseGalaxy(st, t) {
      var tilt = 0.8, ct = Math.cos(tilt), stt = Math.sin(tilt), rz = -0.42, cz = Math.cos(rz), sz = Math.sin(rz);
      for (var i = 0; i < N; i++) {
        var g = SH.galaxy[i], ph = g.th + t * 0.15 + st * 0.06 / (0.3 + g.r), x = g.r * Math.cos(ph), y = g.r * Math.sin(ph), y2 = y * ct - g.z * stt;
        TX[i] = (x * cz - y2 * sz) * 0.98; TY[i] = (x * sz + y2 * cz) * 0.98;
        TB[i] = g.core ? 1.25 : 0.45 + 0.6 * (1 - Math.min(1, g.r)); TS[i] = g.core ? 1.25 : 0.85;
      }
    }
    function poseDNA(st, t) {
      var rot = 0.45, c = Math.cos(rot), s = Math.sin(rot), R = 0.32;
      for (var i = 0; i < N; i++) {
        var d = SH.dna[i], x, z, y = d.y * 0.95;
        if (d.rung < 0) { var ph = d.y * 7 + t * 0.9 + d.s * Math.PI; x = R * Math.cos(ph); z = R * Math.sin(ph); }
        else { var p0 = d.y * 7 + t * 0.9, ax = R * Math.cos(p0), az = R * Math.sin(p0); x = ax - 2 * ax * d.u; z = az - 2 * az * d.u; }
        var f = 3 / (3 - z), X2 = x * f, Y2 = y * f, depth = (z / R + 1) / 2;
        TX[i] = X2 * c - Y2 * s; TY[i] = X2 * s + Y2 * c;
        TB[i] = d.rung < 0 ? 0.45 + 0.6 * depth : 0.3 + 0.35 * depth; TS[i] = 0.75 + 0.45 * depth;
      }
    }
    function poseHeart(st, t) {
      var p = t % 1, beat = Math.exp(-Math.pow((p - 0.08) / 0.05, 2)) + 0.55 * Math.exp(-Math.pow((p - 0.3) / 0.06, 2)), k = 1 + 0.075 * beat;
      for (var i = 0; i < N; i++) { var q = SH.heart[i]; TX[i] = q[0] * k * 0.95; TY[i] = q[1] * k * 0.95 + 0.04; TB[i] = 0.75 + 0.35 * beat; TS[i] = 1; }
    }
    var labelsOn = false;
    function targets(now) {
      var t = now / 1000, i;
      if (phase === 'reach') {
        var e = easeOut((now - reachAt) / REACH), ox = W * 0.55 * (1 - e), oy = H * 0.45 * (1 - e), rot = 0.42 - 0.17 * e, c = Math.cos(rot), s = Math.sin(rot), fx = W / 2 + 7 + ox, fy = H / 2 + 5 + oy;
        for (i = 0; i < N; i++) { var hp = SH.hand[i], x = hp[0] * handScale, y = hp[1] * handScale; TX[i] = fx + x * c - y * s + Math.sin(t * 1.3 + PH[i]) * 1.2; TY[i] = fy + x * s + y * c + Math.cos(t * 1.1 + PH[i]) * 1.2; TB[i] = 1; TS[i] = 1; }
        return;
      }
      if (phase === 'implode') { for (i = 0; i < N; i++) { TX[i] = W / 2; TY[i] = H / 2; } return; }
      if (phase !== 'show') return;
      var st = t - sceneAt / 1000, key = SCENES[scene].key, dis = false;
      if (key === 'computer') dis = poseComputer(st, t);
      else if (key === 'globe') poseGlobe(st, t);
      else if (key === 'galaxy') poseGalaxy(st, t);
      else if (key === 'dna') poseDNA(st, t);
      else poseHeart(st, t);
      var L = layout(now);
      for (i = 0; i < N; i++) { TX[i] = L.cx + TX[i] * L.sz; TY[i] = L.cy + TY[i] * L.sz; }
      var want = dis && !layFrom;
      if (want !== labelsOn) { labelsOn = want; labels.classList.toggle('on', want); }
      if (want) SH.comp.centres.forEach(function (q, j) { var lx = L.cx + q[0] * L.sz, ly = L.cy + q[1] * L.sz + (j === 1 ? L.sz * 0.36 : j === 3 ? L.sz * 0.02 : j === 2 ? -L.sz * 0.2 : -L.sz * 0.12); LBL[j].style.transform = 'translate(' + lx.toFixed(0) + 'px,' + ly.toFixed(0) + 'px) translate(-50%,-50%)'; });
    }

    function physics(now, f) {
      var i;
      if (phase === 'idle') return;
      if (phase === 'bang') { var dr = Math.pow(0.93, f); for (i = 0; i < N; i++) { X[i] += VX[i] * f; Y[i] += VY[i] * f; VX[i] *= dr; VY[i] *= dr; } return; }
      var kMul = phase === 'implode' ? 4 : phase === 'show' && now - gatherAt < 1800 ? 0.3 + 0.7 * (now - gatherAt) / 1800 : 1;
      var steps = Math.max(1, Math.min(3, Math.round(f)));
      for (var s = 0; s < steps; s++) for (i = 0; i < N; i++) {
        VX[i] = VX[i] * 0.8 + (TX[i] - X[i]) * K[i] * kMul; VY[i] = VY[i] * 0.8 + (TY[i] - Y[i]) * K[i] * kMul;
        X[i] += VX[i]; Y[i] += VY[i];
      }
    }

    function drawNucleus(t, boost) {
      var x = W / 2, y = H / 2, pr = (1 + 0.14 * Math.sin(t * 2.2)) * boost, R = 46 * pr;
      ctx.globalCompositeOperation = 'lighter';
      var g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.07, 'rgba(226,220,255,0.8)'); g.addColorStop(0.3, 'rgba(150,135,255,0.2)'); g.addColorStop(1, 'rgba(120,100,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.fill();
      for (var i = 0; i < 3; i++) {
        var a = t * (0.9 + i * 0.35) + i * 2.1, r = (12 + i * 7) * boost;
        ctx.fillStyle = 'rgba(230,226,255,0.55)'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.62, 0.9, 0, TAU); ctx.fill();
      }
    }
    function drawFlash(now) {
      var ft = (now - bangAt) / 1000; if (ft > 1.5) return;
      var x = W / 2, y = H / 2, M = Math.max(W, H), a = Math.max(0, 1 - ft / 1.5), R = M * (0.08 + ft * 1.25);
      ctx.globalCompositeOperation = 'source-over';
      var g = ctx.createRadialGradient(x, y, 0, x, y, R);
      g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.35, 'rgba(232,226,255,' + (a * 0.55) + ')'); g.addColorStop(1, 'rgba(210,200,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,' + (a * 0.7) + ')'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, ft * M * 0.85, 0, TAU); ctx.stroke();
    }
    function draw(now) {
      var t = now / 1000;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      var darkMode = phase !== 'show' || (bangAt && now - bangAt < 700) ? true : isDark();
      if (phase !== 'idle') {
        var set = phase === 'reach' || phase === 'implode' ? WARM : darkMode ? GLOW : INK;
        var fade = phase === 'reach' ? clamp((now - reachAt) / 900, 0, 1) : 1, sMul = darkMode ? 1 : 0.55;
        ctx.globalCompositeOperation = darkMode ? 'lighter' : 'source-over';
        for (var i = 0; i < N; i++) {
          var a = TB[i] * fade * (0.78 + 0.22 * Math.sin(t * 2.1 + PH[i]));
          if (a < 0.02) continue;
          ctx.globalAlpha = a > 1 ? 1 : a;
          var s = SZ[i] * TS[i] * sMul;
          ctx.drawImage(set[C[i]], X[i] - s / 2, Y[i] - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
      }
      if (phase === 'idle' || phase === 'reach') drawNucleus(t, 1);
      if (phase === 'implode') drawNucleus(t, 1 + 1.4 * clamp((now - implodeAt) / IMPLODE, 0, 1));
      if (bangAt) drawFlash(now);
      ctx.globalCompositeOperation = 'source-over';
    }

    var last = performance.now(), running = false, visible = true;
    function frame(now) {
      if (!alive) return;
      var f = clamp((now - last) / 16.7, 0.2, 3); last = now;
      if (phase === 'idle' && now - start > 1200 && !hint.classList.contains('on')) hint.classList.add('on');
      if (phase === 'reach' && now - reachAt > REACH) { phase = 'implode'; implodeAt = now; }
      else if (phase === 'implode' && now - implodeAt > IMPLODE) doBang(now);
      else if (phase === 'bang' && now - bangAt > FREE) startShow(now, true);
      else if (phase === 'show' && now - sceneAt > SCENES[scene].dur * 1000) setScene(scene + 1, now);
      targets(now); physics(now, f); draw(now);
      if (visible) raf = requestAnimationFrame(frame); else running = false;
    }
    function run() { if (running || !alive || reduce) return; running = true; last = performance.now(); if (pausedAt) { sceneAt += last - pausedAt; pausedAt = 0; } raf = requestAnimationFrame(frame); }

    function renderStatic() {
      if (!W) return;
      phase = 'show'; layFrom = null; var now = performance.now(); sceneAt = now - 1000;
      targets(now);
      for (var i = 0; i < N; i++) { X[i] = TX[i]; Y[i] = TY[i]; }
      draw(now);
    }

    /* wiring */
    updateCap(); resize();
    on(window, 'resize', resize);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (alive) resize(); });
    if (first) {
      if (window.scrollY > 0) window.scrollTo(0, 0);
      lock(true);
      on(sec, 'pointerdown', trigger);
      on(window, 'wheel', function (e) { if (document.documentElement.classList.contains('intro-lock')) { e.preventDefault(); if (e.deltaY > 0) trigger(e); } }, { passive: false });
      on(window, 'touchmove', function (e) { if (document.documentElement.classList.contains('intro-lock')) { e.preventDefault(); trigger(e); } }, { passive: false });
      on(window, 'keydown', function (e) { if (document.documentElement.classList.contains('intro-lock') && ['ArrowDown', 'PageDown', ' ', 'Spacebar', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); trigger(e); } });
      skip.addEventListener('click', skipIntro);
    } else {
      lock(false); scatter(); startShow(performance.now(), false);
    }
    if (reduce) { setScene(0, performance.now()); renderStatic(); }
    var themeObs = new MutationObserver(function () { if (reduce) renderStatic(); });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (en) {
      visible = en[0].isIntersecting;
      if (visible) run(); else pausedAt = performance.now();
    }) : null;
    if (io) io.observe(sec);
    on(document, 'visibilitychange', function () { if (document.hidden) { visible = false; pausedAt = performance.now(); } else { visible = true; run(); } });
    run();

    current = function () {
      alive = false; cancelAnimationFrame(raf); offs.forEach(function (f) { f(); }); timers.forEach(clearTimeout);
      if (io) io.disconnect(); themeObs.disconnect(); lock(false);
    };
  }

  window.Intro = { mount: mount, unmount: unmount };
})();
