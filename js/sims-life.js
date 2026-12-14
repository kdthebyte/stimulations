/* Simulation · Botany and Zoology.
   Botany: how a leaf breathes, plants that warn each other through the air, and the fungal network under a forest.
   Zoology: bat sonar, the honeybee's waggle dance and a starling flock.
   Same shape as js/sims.js: each one is mount(root, api), and api.done() marks it complete.
   Uses the canvas helpers that js/sims-body.js adds to window.SIMKIT. */
(function () {
  var K = window.SIMKIT, M = window.SIM_MOUNT;
  if (!K || !M || !K.stageCanvas) return;
  var h = K.h, btn = K.btn, stageCanvas = K.stageCanvas, label = K.label;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function alive(el) { return document.body.contains(el); }
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function seeded(seed) { var s = seed >>> 0; return function () { s = (s + 0x6d2b79f5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function slider(min, max, val, aria) { return h('input', { type: 'range', min: String(min), max: String(max), value: String(val), 'aria-label': aria }); }
  function rr(x, X, Y, w, hh, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function pill(x, text, X, Y, align, dk, size) {
    x.font = '600 ' + (size || 11) + 'px Urbanist, system-ui, sans-serif';
    var w = x.measureText(text).width + 12, x0 = align === 'right' ? X - w : align === 'center' ? X - w / 2 : X;
    x.fillStyle = dk ? 'rgba(14,14,36,.72)' : 'rgba(255,255,255,.82)'; rr(x, x0, Y - 12, w, 17, 8); x.fill();
    x.fillStyle = dk ? 'rgba(236,234,255,.92)' : 'rgba(30,30,60,.88)'; x.textAlign = 'left'; x.fillText(text, x0 + 6, Y);
  }
  /* particles that walk along a list of points, then fade */
  function walk(list, dt) {
    for (var i = list.length - 1; i >= 0; i--) {
      var p = list[i], a = p.pts[p.i], b = p.pts[p.i + 1];
      if (!b) { list.splice(i, 1); continue; }
      var L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      p.f += p.sp * dt / L;
      while (p.f >= 1 && p.i < p.pts.length - 1) { p.f -= 1; p.i++; a = p.pts[p.i]; b = p.pts[p.i + 1]; if (!b) break; L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; }
      if (!b) { list.splice(i, 1); continue; }
      p.x = a[0] + (b[0] - a[0]) * p.f; p.y = a[1] + (b[1] - a[1]) * p.f;
      p.alpha = p.i === p.pts.length - 2 && p.fade ? 1 - p.f : Math.min(1, (p.i + p.f) * 3);
    }
  }

  /* ======================= BOTANY 1. How a leaf breathes ======================= */
  M.leaf = function (root, api) {
    var L = 1, Wt = 1, open = 1, parts = [], acc = {}, seen = {}, key = '', lay = null, rates = { PS: 0, RS: 0.22, TR: 0, net: 0 };
    var lIn = slider(0, 100, 100, 'Sunlight'), wIn = slider(0, 100, 100, 'Water in the soil'), lVal = h('b'), wVal = h('b');
    lIn.addEventListener('input', function () { L = +lIn.value / 100; ui(); });
    wIn.addEventListener('input', function () { Wt = +wIn.value / 100; ui(); });
    function preset(l, w) { return function () { L = l; Wt = w; lIn.value = String(l * 100); wIn.value = String(w * 100); ui(); }; }
    var narr = h('div', { class: 'narr', 'aria-live': 'polite' });
    var badge = h('div', { class: 'lf-net' });
    var MET = [['ps', '☀️ Photosynthesis (making sugar)'], ['rs', '🔥 Respiration (using sugar, always on)'], ['op', '👄 Stomata open'], ['tr', '💧 Water lost as vapour']];
    var bars = {}, meters = h('div', { class: 'lf-meters' }, MET.map(function (m) { var i = h('i'); bars[m[0]] = i; return h('div', { class: 'lf-m' }, [h('span', {}, [m[1]]), h('div', { class: 'bar' }, [i])]); }));
    function ui() {
      lVal.textContent = L < 0.03 ? '🌙 night' : L < 0.45 ? '☁️ dim' : '☀️ bright';
      wVal.textContent = Wt < 0.3 ? '🏜️ dry' : Wt < 0.6 ? 'a little dry' : '💧 wet';
      var k = L < 0.03 ? 'night' : Wt < 0.3 ? 'dry' : L < 0.45 ? 'dim' : 'day';
      seen[k] = true;
      if (k !== key) {
        key = k;
        narr.innerHTML = {
          day: '<b>Daytime.</b> The stomata, thousands of tiny mouths on the underside of the leaf, are open. Carbon dioxide (CO₂) flows in, and the palisade cells use sunlight to turn it and water into sugar, giving out oxygen (O₂). That is <b>photosynthesis</b>. Water vapour escapes too: the plant "sweats" (transpiration), which pulls more water up from the roots.',
          dim: '<b>Dim light.</b> Less light means less photosynthesis. The leaf also <b>respires</b> all the time, like you do: it burns a little sugar for energy, using oxygen and giving out CO₂. In dim light the two can almost balance out.',
          night: '<b>Night.</b> No light, so no photosynthesis. The leaf still respires, so now it takes in a little oxygen and gives out CO₂, just like you. Most stomata close to save water.',
          dry: '<b>Dry soil.</b> The two guard cells around each stoma lose water, go limp and close the opening. The leaf saves water, but CO₂ cannot get in either, so it makes very little sugar. That is why thirsty plants stop growing.'
        }[k];
      }
      if (seen.day && seen.night && seen.dry) api.done();
      cnv.kick();
    }
    function layout(W, H) {
      var R = seeded(7), o = { W: W, H: H, epiT: 74, paT: 86, paB: 150, spB: 232, epiB: 244 };
      o.pal = []; for (var x = 6; x < W - 20; x += 22) o.pal.push({ x: x, w: 18, ch: [0, 1, 2, 3, 4].map(function () { return [R(), R()]; }) });
      var n = W < 560 ? 3 : 5; o.st = [];
      o.vx = W * 0.4; o.vy = 186;
      for (var i = 0; i < n; i++) o.st.push({ x: Math.round(W * (0.1 + 0.8 * i / (n - 1))) });
      o.sp = [];
      for (var gy = 162; gy < 226; gy += 24) for (var gx = 12; gx < W - 10; gx += 30) {
        var cx = gx + (R() - 0.5) * 12, cy = gy + (R() - 0.5) * 8;
        if (R() < 0.18) continue;
        if (Math.hypot(cx - o.vx, cy - o.vy) < 30) continue;
        if (cy > 205 && o.st.some(function (s) { return Math.abs(s.x - cx) < 20; })) continue;
        o.sp.push({ x: cx, y: cy, r: 9 + R() * 4 });
      }
      return o;
    }
    function palPt() { var c = pick(lay.pal); return [c.x + c.w / 2 + rand(-4, 4), rand(lay.paT + 10, lay.paB - 8)]; }
    function cellPt() { if (Math.random() < 0.5) return palPt(); var c = pick(lay.sp); return [c.x, c.y]; }
    function nearAir(sx) { return [clamp(sx + rand(-40, 40), 8, lay.W - 8), rand(lay.paB + 8, lay.spB - 10)]; }
    function inPath(sx) { return [[sx + rand(-50, 50), lay.H + 6], [sx + rand(-2, 2), lay.epiB + 6], [sx + rand(-2, 2), lay.epiB - 14]]; }
    function outPath(sx) { return [[sx + rand(-2, 2), lay.epiB - 14], [sx + rand(-2, 2), lay.epiB + 6], [sx + rand(-70, 70), lay.H + 8]]; }
    function add(type, pts, sp, fade) { if (parts.length < 280) parts.push({ type: type, pts: pts, i: 0, f: 0, sp: sp || rand(45, 75), fade: fade, x: pts[0][0], y: pts[0][1], alpha: 0 }); }
    function spawn(type) {
      var s = pick(lay.st).x;
      if (type === 'co2in') add('co2', inPath(s).concat([nearAir(s), palPt()]), 0, true);
      else if (type === 'o2in') add('o2', inPath(s).concat([nearAir(s), cellPt()]), 0, true);
      else if (type === 'o2out') add('o2', [palPt(), nearAir(s)].concat(outPath(s)));
      else if (type === 'co2out') add('co2', [cellPt(), nearAir(s)].concat(outPath(s)));
      else if (type === 'h2o') add('h2o', [nearAir(s)].concat(outPath(s)), rand(55, 85));
      else if (type === 'sug') add('sug', [palPt(), [lay.vx + rand(-7, 7), lay.vy + rand(-7, 7)]], rand(22, 34), true);
    }
    function step(dt) {
      var tgt = clamp((Wt - 0.2) / 0.45, 0, 1) * (0.12 + 0.88 * L);
      open += (tgt - open) * (1 - Math.exp(-dt * 1.6));
      var PS = L * clamp(open * 1.3, 0, 1) * clamp(Wt * 1.5, 0.2, 1), RS = 0.22, net = PS - RS, TR = open * (0.35 + 0.65 * L);
      rates.PS = PS; rates.TR = TR; rates.net = net;
      var R = { co2in: net > 0 ? 10 * net : 0, o2out: net > 0 ? 10 * net : 0, o2in: net < 0 ? -10 * net * (0.25 + 0.75 * open) : 0, co2out: net < 0 ? -10 * net * (0.25 + 0.75 * open) : 0, h2o: 8 * TR, sug: 5 * PS };
      for (var k in R) { acc[k] = (acc[k] || 0) + R[k] * dt; while (acc[k] >= 1) { acc[k] -= 1; spawn(k); } }
      walk(parts, dt);
    }
    var COL = { co2: ['#7b8aa6', '#c3cde4'], o2: ['#0d9488', '#5eead4'], h2o: ['#2563eb', '#93c5fd'], sug: ['#d97706', '#fcd34d'] };
    var cnv = stageCanvas('sci-canvas lf-canvas', 'A cut-through view of a leaf. Sunlight falls on the top. Inside are tall palisade cells full of green chloroplasts and a spongy layer with air spaces. Tiny openings called stomata on the underside let carbon dioxide in and oxygen and water vapour out. A vein carries water in and sugar away.',
      function () { return 330; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), D = dk ? 1 : 0;
      if (!lay || lay.W !== W || lay.H !== H) { lay = layout(W, H); parts = []; }
      if (reduce && !dt) { for (var s0 = 0; s0 < 140; s0++) step(0.05); } else step(dt);
      x.clearRect(0, 0, W, H);
      /* sky, mixed from day to night */
      var day = L, sk = x.createLinearGradient(0, 0, 0, lay.epiT);
      sk.addColorStop(0, dk ? 'rgb(' + Math.round(8 + 20 * day) + ',' + Math.round(10 + 34 * day) + ',' + Math.round(26 + 50 * day) + ')' : 'rgb(' + Math.round(48 + 160 * day) + ',' + Math.round(54 + 176 * day) + ',' + Math.round(98 + 157 * day) + ')');
      sk.addColorStop(1, dk ? 'rgb(' + Math.round(14 + 26 * day) + ',' + Math.round(18 + 40 * day) + ',' + Math.round(40 + 50 * day) + ')' : 'rgb(' + Math.round(70 + 165 * day) + ',' + Math.round(76 + 170 * day) + ',' + Math.round(120 + 135 * day) + ')');
      x.fillStyle = sk; x.fillRect(0, 0, W, lay.epiT);
      var sx = W * 0.86;
      if (L > 0.03) {
        x.globalAlpha = 0.25 + 0.75 * L; x.fillStyle = '#ffd34d'; x.beginPath(); x.arc(sx, 30, 15, 0, Math.PI * 2); x.fill();
        x.globalAlpha = 0.18 * L; x.beginPath(); x.arc(sx, 30, 28, 0, Math.PI * 2); x.fill();
        x.strokeStyle = '#ffd34d'; x.lineWidth = 2; x.globalAlpha = 0.35 * L; x.setLineDash([6, 10]); x.lineDashOffset = reduce ? 0 : -t * 30;
        for (var r = 0; r < 6; r++) { x.beginPath(); x.moveTo(sx - 10 - r * 26, 44); x.lineTo(sx - 70 - r * 60, lay.epiT); x.stroke(); }
        x.setLineDash([]); x.globalAlpha = 1;
      } else {
        x.fillStyle = '#f4f1de'; x.beginPath(); x.arc(sx, 30, 13, 0, Math.PI * 2); x.fill();
        x.fillStyle = dk ? 'rgb(8,10,26)' : 'rgb(48,54,98)'; x.beginPath(); x.arc(sx + 6, 26, 12, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#fff'; [[0.1, 20], [0.24, 44], [0.4, 16], [0.55, 50], [0.68, 28]].forEach(function (s) { x.globalAlpha = 0.5 + 0.5 * Math.sin(t * 2 + s[0] * 20); x.fillRect(W * s[0], s[1], 2, 2); }); x.globalAlpha = 1;
      }
      /* under the leaf: the air its gases come and go through */
      x.fillStyle = dk ? '#101528' : '#eef3fb'; x.fillRect(0, lay.epiB, W, H - lay.epiB);
      /* inside the leaf */
      x.fillStyle = dk ? '#13281a' : '#ecf8e6'; x.fillRect(0, lay.epiT, W, lay.epiB - lay.epiT);
      var green = dk ? '#2f6b3b' : '#9fd99a', pal = dk ? '#2b5e36' : '#86cf83', chl = dk ? '#86ef9a' : '#2f9e44', edge = dk ? 'rgba(160,255,180,.25)' : 'rgba(30,110,50,.35)';
      x.fillStyle = dk ? '#3d7a44' : '#c8ebb5'; x.fillRect(0, lay.epiT, W, 12);
      x.fillStyle = dk ? 'rgba(200,255,220,.35)' : 'rgba(255,255,255,.8)'; x.fillRect(0, lay.epiT, W, 2);
      lay.pal.forEach(function (cc) {
        x.fillStyle = pal; x.strokeStyle = edge; x.lineWidth = 1; rr(x, cc.x, lay.paT + 2, cc.w, lay.paB - lay.paT - 4, 6); x.fill(); x.stroke();
        cc.ch.forEach(function (q) { x.fillStyle = chl; x.globalAlpha = 0.55 + 0.45 * L; x.beginPath(); x.ellipse(cc.x + 4 + q[0] * (cc.w - 8), lay.paT + 10 + q[1] * (lay.paB - lay.paT - 20), 3, 2.2, 0, 0, Math.PI * 2); x.fill(); });
        x.globalAlpha = 1;
      });
      lay.sp.forEach(function (sc) { x.fillStyle = green; x.strokeStyle = edge; x.beginPath(); x.arc(sc.x, sc.y, sc.r, 0, Math.PI * 2); x.fill(); x.stroke(); x.fillStyle = chl; x.globalAlpha = 0.4 + 0.3 * L; x.beginPath(); x.arc(sc.x - 2, sc.y + 1, 2, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1; });
      /* the vein: water in (xylem), sugar out (phloem) */
      x.fillStyle = dk ? '#4b5d2e' : '#e3efc4'; x.strokeStyle = edge; x.beginPath(); x.arc(lay.vx, lay.vy, 21, 0, Math.PI * 2); x.fill(); x.stroke();
      [[-7, -6], [0, -9], [7, -6]].forEach(function (q) { x.fillStyle = dk ? '#7fb3ff' : '#4f86e8'; x.beginPath(); x.arc(lay.vx + q[0], lay.vy + q[1], 3.4, 0, Math.PI * 2); x.fill(); });
      [[-6, 7], [1, 9], [8, 6]].forEach(function (q) { x.fillStyle = dk ? '#fcd34d' : '#e0a21b'; x.beginPath(); x.arc(lay.vx + q[0], lay.vy + q[1], 2.8, 0, Math.PI * 2); x.fill(); });
      /* lower skin with the stomata and their two guard cells */
      x.fillStyle = dk ? '#3d7a44' : '#c8ebb5'; x.fillRect(0, lay.epiB - 12, W, 12);
      lay.st.forEach(function (s) {
        var g = 2 + open * 6, y = lay.epiB - 6;
        x.fillStyle = dk ? '#13281a' : '#ecf8e6'; x.fillRect(s.x - g, lay.epiB - 12, g * 2, 12);
        [-1, 1].forEach(function (sd) {
          x.fillStyle = dk ? '#5fb36a' : '#6cc06a'; x.beginPath(); x.ellipse(s.x + sd * (g + 5), y, 6.5, 7.5, 0, 0, Math.PI * 2); x.fill();
          x.fillStyle = chl; x.beginPath(); x.arc(s.x + sd * (g + 5), y, 1.8, 0, Math.PI * 2); x.fill();
        });
      });
      /* the moving gases */
      parts.forEach(function (p) {
        x.globalAlpha = clamp(p.alpha, 0, 1); x.fillStyle = COL[p.type][D];
        if (p.type === 'sug') { x.fillRect(p.x - 2.3, p.y - 2.3, 4.6, 4.6); }
        else { x.beginPath(); x.arc(p.x, p.y, p.type === 'h2o' ? 2.2 : 2.8, 0, Math.PI * 2); x.fill(); }
      });
      x.globalAlpha = 1;
      /* labels */
      var fs = W < 560 ? 10 : 11, lx = W - 8;
      pill(x, W < 560 ? 'Waxy skin' : 'Waxy upper skin', lx, lay.epiT + 10, 'right', dk, fs);
      pill(x, W < 560 ? 'Palisade cells' : 'Palisade cells: most photosynthesis', lx, lay.paT + 30, 'right', dk, fs);
      pill(x, W < 560 ? 'Spongy layer' : 'Spongy layer with air spaces', lx, lay.paB + 34, 'right', dk, fs);
      pill(x, 'Vein', lay.vx + 26, lay.vy + 4, 'left', dk, fs);
      pill(x, W < 560 ? 'Stoma' : 'Stoma: a tiny mouth', lay.st[0].x + 16, lay.epiB + 20, 'left', dk, fs);
      /* legend */
      var lg = [['co2', 'CO₂'], ['o2', 'O₂'], ['h2o', 'water vapour'], ['sug', 'sugar']], gx = 10, gy = H - 10;
      x.font = '600 ' + fs + 'px Urbanist, system-ui, sans-serif'; x.textAlign = 'left';
      lg.forEach(function (g) { x.fillStyle = COL[g[0]][D]; x.beginPath(); x.arc(gx + 4, gy - 4, 4, 0, Math.PI * 2); x.fill(); x.fillStyle = dk ? 'rgba(236,234,255,.85)' : 'rgba(30,30,60,.8)'; x.fillText(g[1], gx + 11, gy); gx += x.measureText(g[1]).width + 26; });
      /* the meters and the overall balance */
      bars.ps.style.width = Math.round(rates.PS * 100) + '%'; bars.rs.style.width = Math.round(rates.RS / 0.9 * 100) + '%'; bars.op.style.width = Math.round(open * 100) + '%'; bars.tr.style.width = Math.round(rates.TR * 100) + '%';
      var nt = rates.net > 0.05 ? '🌿 Overall: giving out oxygen' : rates.net < -0.05 ? '🫁 Overall: taking in oxygen, like you' : '⚖️ Overall: about even';
      if (badge.textContent !== nt) { badge.textContent = nt; badge.className = 'lf-net ' + (rates.net > 0.05 ? 'good' : rates.net < -0.05 ? 'warn' : ''); }
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls lf-ctl' }, [
      h('label', { class: 'field' }, [h('span', {}, ['Sunlight: ', lVal]), lIn]),
      h('label', { class: 'field' }, [h('span', {}, ['Water in the soil: ', wVal]), wIn])
    ]));
    root.appendChild(h('div', { class: 'btns lf-pre' }, [btn('☀️ Sunny day', preset(1, 1), 'sm'), btn('🌙 Night', preset(0, 1), 'sm'), btn('🏜️ Hot and dry', preset(1, 0.12), 'sm'), btn('☁️ Cloudy', preset(0.3, 1), 'sm')]));
    root.appendChild(h('div', { class: 'lf-row' }, [meters, badge]));
    root.appendChild(narr);
    ui();
  };

  /* ======================= BOTANY 2. Alarm in the air ======================= */
  M.alarm = function (root, api) {
    var plants = [], scent = [], wasps = [], cat = { i: 1, bites: 0, para: 0, t: 0 }, wind = 0.45, show = true, aT = 0, stage = -1, windSign = 1, windChanged = false, waspDone = false, W0 = 0;
    var narr = h('div', { class: 'narr', 'aria-live': 'polite' });
    var wIn = slider(-100, 100, 45, 'Wind direction and strength'), wVal = h('b');
    wIn.addEventListener('input', function () { wind = +wIn.value / 100; var sg = wind > 0.08 ? 1 : wind < -0.08 ? -1 : 0; if (sg && sg !== windSign) { windChanged = true; windSign = sg; check(); } drawWind(); });
    function drawWind() { wVal.textContent = Math.abs(wind) < 0.08 ? 'calm' : wind > 0 ? 'blowing right →' : '← blowing left'; }
    var showBtn = btn('', function () { show = !show; showBtn.textContent = show ? '👃 Hide the scent' : '👃 Show the scent'; cnv.kick(); }, 'sm');
    showBtn.textContent = '👃 Hide the scent';
    var moveBtn = btn('🐛 Move the caterpillar', function () { place((cat.i + 1) % plants.length); }, 'sm');
    function setup(W, H) {
      var n = W < 560 ? 4 : 6, old = plants; plants = [];
      for (var i = 0; i < n; i++) {
        var R = seeded(31 + i * 7), px = W * (0.5 + (i - (n - 1) / 2) * (0.84 / (n - 1))), hgt = 108 + R() * 24, leaves = [];
        for (var k = 0; k < 5; k++) leaves.push({ y: 22 + k * (hgt - 30) / 4.2, side: k % 2 ? 1 : -1, len: 26 + R() * 10 - k * 2, ang: 0.35 + R() * 0.3 });
        plants.push({ x: px, base: H - 34, hgt: hgt, leaves: leaves, primed: old[i] ? old[i].primed : 0, sway: R() * 6 });
      }
      if (cat.i >= n) cat.i = 1;
    }
    function leafPos(p, k) { var lf = p.leaves[k], bx = p.x, by = p.base - lf.y; return { x: bx + lf.side * Math.cos(lf.ang) * lf.len * 0.55, y: by - Math.sin(lf.ang) * lf.len * 0.55 - 4 }; }
    function place(i) { cat = { i: i, bites: 0, para: 0, t: 0 }; wasps = []; aT = 0; stage = -1; cnv.kick(); }
    function check() { if (waspDone && windChanged) api.done(); }
    function say(n) {
      if (n === stage) return; stage = n;
      narr.innerHTML = [
        '🐛 <b>A caterpillar starts chewing a leaf.</b> The plant cannot run away, so it fights back with chemistry.',
        '💨 <b>The hurt plant gives off an alarm scent</b>, a cloud of chemicals carried by the wind. You know one of them: the fresh smell of cut grass is a plant\'s alarm.',
        '🛡️ <b>Plants downwind "smell" the alarm</b> and get their defences ready before any caterpillar reaches them: bitter chemicals and tougher leaves. Plants upwind get nothing. Try changing the wind.',
        '🐝 <b>The scent also calls bodyguards.</b> Tiny parasitic wasps follow it to the caterpillar and lay their eggs inside it, and it soon stops eating. Scientists showed this with corn plants and caterpillars in 1990.'
      ][n];
    }
    function step(dt, W, H) {
      aT += dt;
      var p = plants[cat.i], lp = leafPos(p, 2);
      if (cat.para < 1) { cat.bites = Math.min(7, cat.bites + dt * 0.9); }
      /* the hurt plant puffs out alarm scent */
      if (aT > 1.2 && cat.para < 1.5) { var nk = dt * 20; nk = Math.floor(nk) + (Math.random() < nk % 1 ? 1 : 0); for (var k = 0; k < nk; k++) scent.push({ x: lp.x + rand(-8, 8), y: lp.y + rand(-8, 8), vx: wind * 40, vy: -3, age: 0, life: rand(8, 12) }); }
      for (var i = scent.length - 1; i >= 0; i--) {
        var s = scent[i]; s.age += dt;
        s.vx += (wind * 72 - s.vx) * Math.min(1, dt * 1.5) + rand(-1, 1) * 34 * dt; s.vy += (-3 - s.vy) * dt + rand(-1, 1) * 26 * dt;
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.age > s.life || s.x < -20 || s.x > W + 20 || s.y < -20) { scent.splice(i, 1); continue; }
        plants.forEach(function (q, j) { if (j !== cat.i && Math.abs(s.x - q.x) < 36 && s.y > q.base - q.hgt - 10 && s.y < q.base) q.primed = Math.min(1, q.primed + 0.05 * dt * 6); });
      }
      plants.forEach(function (q, j) { if (j !== cat.i) q.primed = Math.max(0, q.primed - dt * 0.012); });
      /* wasps follow the scent to the caterpillar */
      if (aT > 5 && !wasps.length && cat.para < 1) for (var w = 0; w < 2; w++) wasps.push({ x: Math.abs(wind) < 0.08 ? W * (0.2 + 0.6 * Math.random()) : (wind > 0 ? W + 14 : -14), y: rand(30, 110), st: 0, t: 0, ph: Math.random() * 6 });
      wasps.forEach(function (ws, j) {
        ws.t += dt;
        var tx = lp.x + (j ? 9 : -9), ty = lp.y - 6;
        if (ws.st === 0) { var dx = tx - ws.x, dy = ty - ws.y, d = Math.hypot(dx, dy); if (d < 4) { ws.st = 1; ws.t = 0; } else { var sp = 85 * dt; ws.x += dx / d * Math.min(sp, d); ws.y += dy / d * Math.min(sp, d) + Math.sin(ws.t * 9 + ws.ph) * 0.8; } }
        else if (ws.st === 1) { ws.x = tx; ws.y = ty; if (ws.t > 1.8) { ws.st = 2; ws.t = 0; cat.para = Math.max(cat.para, 1); if (!waspDone) { waspDone = true; check(); } } }
        else { ws.y -= 60 * dt; ws.x += (j ? 40 : -40) * dt; }
      });
      if (cat.para >= 1) cat.para = Math.min(2, cat.para + dt * 0.25);
      var primedAny = plants.some(function (q, j) { return j !== cat.i && q.primed > 0.5; });
      say(cat.para >= 1 ? 3 : primedAny && aT > 5 ? 2 : aT > 2.2 ? 1 : 0);
    }
    var cnv = stageCanvas('sci-canvas drag al-canvas', 'A row of plants in a field. A caterpillar chews one of them. The plant gives off an invisible alarm scent, drawn here as pink specks, that the wind carries to its neighbours. The plants it reaches get their defences ready, and small wasps follow the scent to the caterpillar. Tap a plant to move the caterpillar there.',
      function () { return 300; }, draw);
    cnv.cv.addEventListener('click', function (e) { var r = cnv.cv.getBoundingClientRect(), mx = e.clientX - r.left, best = 0; plants.forEach(function (p, i) { if (Math.abs(p.x - mx) < Math.abs(plants[best].x - mx)) best = i; }); if (best !== cat.i) place(best); });
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      if (W !== W0 || !plants.length) { W0 = W; setup(W, H); }
      if (reduce && !dt) { for (var k0 = 0; k0 < 160; k0++) step(0.05, W, H); } else step(dt, W, H);
      x.clearRect(0, 0, W, H);
      var sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, dk ? '#101a33' : '#dcecff'); sky.addColorStop(1, dk ? '#172a2a' : '#f3f8ea'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
      x.fillStyle = dk ? '#2b2416' : '#c9a777'; x.fillRect(0, H - 34, W, 34);
      x.fillStyle = dk ? '#3b6b2f' : '#86b85a'; x.fillRect(0, H - 36, W, 4);
      /* wind arrows */
      if (Math.abs(wind) > 0.08) { x.strokeStyle = dk ? 'rgba(200,220,255,.35)' : 'rgba(60,80,120,.35)'; x.lineWidth = 1.5; for (var a = 0; a < 4; a++) { var ax = ((a * 0.27 + (reduce ? 0 : t * wind * 0.12)) % 1 + 1) % 1 * W, ay = 24 + a * 13, dir = wind > 0 ? 1 : -1; x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + dir * 26, ay); x.lineTo(ax + dir * 20, ay - 4); x.moveTo(ax + dir * 26, ay); x.lineTo(ax + dir * 20, ay + 4); x.stroke(); } }
      /* the plants */
      plants.forEach(function (p, i) {
        var sw = reduce ? 0 : Math.sin(t * 1.2 + p.sway) * 2 * (0.5 + Math.abs(wind)), top = p.base - p.hgt;
        var col = i === cat.i ? (dk ? '#5aa64a' : '#4f9a3e') : (dk ? 'rgb(' + Math.round(80 - 40 * p.primed) + ',' + Math.round(160 - 20 * p.primed) + ',' + Math.round(80 + 70 * p.primed) + ')' : 'rgb(' + Math.round(88 - 50 * p.primed) + ',' + Math.round(160 - 30 * p.primed) + ',' + Math.round(70 + 70 * p.primed) + ')');
        x.strokeStyle = dk ? '#4a7a3a' : '#4f7f35'; x.lineWidth = 3; x.beginPath(); x.moveTo(p.x, p.base); x.quadraticCurveTo(p.x + sw, p.base - p.hgt / 2, p.x + sw * 1.5, top); x.stroke();
        p.leaves.forEach(function (lf, k) {
          var by = p.base - lf.y, bx = p.x + sw * (lf.y / p.hgt) * 1.5;
          x.save(); x.translate(bx, by); x.rotate(-lf.side * (Math.PI / 2 - lf.ang)); x.fillStyle = col;
          x.beginPath(); x.ellipse(0, -lf.len * 0.55, lf.len * 0.28, lf.len * 0.55, 0, 0, Math.PI * 2); x.fill();
          if (i === cat.i && k === 2) { x.fillStyle = dk ? '#101a33' : '#e4f0fb'; for (var b = 0; b < Math.floor(cat.bites); b++) { x.beginPath(); x.arc(((b * 37) % 9) - 4, -lf.len * (0.25 + (b % 4) * 0.18), 2.6 + (b % 3), 0, Math.PI * 2); x.fill(); } }
          x.restore();
        });
        if (p.primed > 0.05 && i !== cat.i) { x.strokeStyle = 'rgba(45,212,191,' + (0.6 * p.primed) + ')'; x.lineWidth = 2; x.setLineDash([3, 4]); x.beginPath(); x.ellipse(p.x, top + p.hgt * 0.45, 40, p.hgt * 0.58, 0, 0, Math.PI * 2); x.stroke(); x.setLineDash([]); }
        if (p.primed > 0.55 && i !== cat.i) { x.font = '16px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.fillText('🛡️', p.x, top - 12); }
      });
      /* the scent */
      if (show) scent.forEach(function (s) {
        var a = Math.min(1, s.age * 2) * (1 - s.age / s.life);
        x.fillStyle = dk ? 'rgba(244,114,182,' + (0.18 * a) + ')' : 'rgba(219,39,119,' + (0.12 * a) + ')'; x.beginPath(); x.arc(s.x, s.y, 7, 0, Math.PI * 2); x.fill();
        x.fillStyle = dk ? 'rgba(249,168,212,' + (0.85 * a) + ')' : 'rgba(219,39,119,' + (0.7 * a) + ')'; x.beginPath(); x.arc(s.x, s.y, 2.8, 0, Math.PI * 2); x.fill();
      });
      /* the caterpillar */
      var lp = leafPos(plants[cat.i], 2), wig = reduce || cat.para >= 1.3 ? 0 : t * 7;
      for (var sg = 0; sg < 6; sg++) { x.fillStyle = sg === 0 ? (dk ? '#facc15' : '#ca8a04') : (sg % 2 ? '#84cc16' : '#65a30d'); x.beginPath(); x.arc(lp.x - 12 + sg * 4.5, lp.y + 10 + Math.sin(wig + sg) * 1.6, sg === 0 ? 3.6 : 3.2, 0, Math.PI * 2); x.fill(); }
      /* the wasps */
      wasps.forEach(function (ws) {
        var fl = reduce ? 0.5 : Math.abs(Math.sin(t * 40));
        x.save(); x.translate(ws.x, ws.y); x.scale(1.5, 1.5); x.translate(-ws.x, -ws.y);
        x.fillStyle = 'rgba(220,235,255,.75)'; x.beginPath(); x.ellipse(ws.x - 2, ws.y - 4, 4, 2 + fl * 2, -0.5, 0, Math.PI * 2); x.ellipse(ws.x + 2, ws.y - 4, 4, 2 + fl * 2, 0.5, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#1f1f1f'; x.beginPath(); x.ellipse(ws.x, ws.y, 6, 2.6, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#facc15'; x.fillRect(ws.x - 1.5, ws.y - 2.4, 1.6, 4.8); x.fillRect(ws.x + 2, ws.y - 2.2, 1.4, 4.4);
        x.restore();
      });
      var fs = W < 560 ? 10 : 11;
      pill(x, 'Tap a plant to move the caterpillar', 8, H - 12, 'left', dk, fs);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls' }, [h('label', { class: 'field al-wind' }, [h('span', {}, ['🌬️ Wind: ', wVal]), wIn]), moveBtn, showBtn]));
    root.appendChild(narr);
    drawWind();
  };

  /* ======================= BOTANY 3. The wood wide web ======================= */
  M.wwweb = function (root, api) {
    var TREES = [
      { name: 'Old oak', x: 0.17, hgt: 146, crown: 58, kind: 'oak', give: 'Up to about a fifth of the sugar it makes goes to its fungi.', get: 'Water and minerals such as phosphorus and nitrogen, gathered from far more soil than its own roots could reach.' },
      { name: 'Birch', x: 0.42, hgt: 122, crown: 40, kind: 'birch', give: 'Sugar from its leaves, all summer long.', get: 'Water and minerals. In 1997, Suzanne Simard\'s famous experiment tracked carbon moving between birch and fir trees through the soil.' },
      { name: 'Fir', x: 0.66, hgt: 140, crown: 46, kind: 'fir', give: 'Sugar, even in winter: firs keep their needles.', get: 'Water and minerals. One fir can be joined to many fungi, and one fungus to many trees.' },
      { name: 'Seedling', x: 0.87, hgt: 40, crown: 15, kind: 'seed', shade: true, give: 'Very little sugar: it grows in deep shade under the big trees.', get: 'Water and minerals from the fungus. Whether big trees actually feed it through the network is the big open question.' }
    ];
    var sel = -1, claim = false, picked = {}, net = null, parts = [], acc = {}, W0 = 0;
    var info = h('div', { class: 'ww-info', 'aria-live': 'polite' });
    var treeBtns = h('div', { class: 'btns' });
    var claimBtn = btn('', function () { claim = !claim; drawUI(); if (claim) { picked.claim = true; check(); } }, 'sm');
    function drawUI() {
      treeBtns.innerHTML = '';
      TREES.forEach(function (tr, i) { treeBtns.appendChild(btn((i === 3 ? '🌱 ' : i === 2 ? '🌲 ' : '🌳 ') + tr.name, function () { choose(i); }, 'sm' + (sel === i ? ' primary' : ''))); });
      claimBtn.textContent = claim ? '✕ Hide the big claim' : '🧪 The big claim: do big trees feed seedlings?';
      claimBtn.classList.toggle('primary', claim);
      var html = '';
      if (sel >= 0) { var T = TREES[sel]; html += '<h4>' + T.name + '</h4><p><b>🍬 Gives the fungus:</b> ' + T.give + '</p><p><b>💧 Gets back:</b> ' + T.get + '</p>'; }
      else html += '<p>Tap a tree (or a button) to see what it trades with the fungus under the ground.</p>';
      if (claim) html += '<div class="ww-claim"><b>🧪 What we know, honestly.</b> The trade between each tree and its fungi is proven: about 80% of plant species live in partnership with fungi like these. Experiments have also tracked some carbon moving from one tree to another through the soil. But in 2023, a review of the evidence by Justine Karst, Melanie Jones and Jason Hoeksema found that seedlings linked to big trees were as likely to do worse as better, and that stories of "mother trees" feeding their young go further than the field evidence. Scientists are still testing it.</div>';
      info.innerHTML = html;
      cnv.kick();
    }
    function choose(i) { sel = sel === i ? -1 : i; if (sel >= 0) { picked[sel] = true; check(); } drawUI(); }
    function check() { var n = Object.keys(picked).filter(function (k) { return k !== 'claim'; }).length; if (n >= 2 && picked.claim) api.done(); }
    function build(W, H) {
      var R = seeded(99), gY = Math.round(H * 0.48), o = { gY: gY, roots: [], links: [], ends: [] };
      TREES.forEach(function (tr, i) {
        var bx = W * tr.x, n = i === 3 ? 2 : 4, tips = [];
        for (var k = 0; k < n; k++) {
          var ang = (k + 0.5) / n * Math.PI * 0.9 + Math.PI * 0.05, len = (i === 3 ? 30 : 60) + R() * (i === 3 ? 10 : 40);
          var tip = [bx + Math.cos(ang) * len * (W < 560 ? 0.6 : 1) * (k < n / 2 ? 1 : 1), gY + Math.sin(ang) * len * 0.9 + 6];
          tip[0] = bx - Math.cos(ang) * len * (W < 560 ? 0.55 : 0.9);
          var mid = [(bx + tip[0]) / 2 + (R() - 0.5) * 10, (gY + tip[1]) / 2 + 6];
          o.roots.push({ tree: i, pts: [[bx, gY - 2], mid, tip] }); tips.push(tip);
        }
        tr.tips = tips;
      });
      /* fungal threads join the root tips of neighbouring trees, and reach out into the soil */
      function thread(a, b, tA, tB) {
        var pts = [], c1 = [(a[0] + b[0]) / 2 + (R() - 0.5) * 40, Math.max(a[1], b[1]) + 18 + R() * 40];
        for (var s = 0; s <= 14; s++) { var u = s / 14, x0 = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c1[0] + u * u * b[0], y0 = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c1[1] + u * u * b[1]; pts.push([x0 + Math.sin(u * 13 + R() * 3) * 2, y0 + Math.cos(u * 11) * 2]); }
        o.links.push({ a: tA, b: tB, pts: pts });
      }
      for (var i = 0; i < TREES.length - 1; i++) {
        var A = TREES[i], B = TREES[i + 1];
        thread(A.tips[A.tips.length - 1], B.tips[0], i, i + 1);
        thread(A.tips[A.tips.length - 2] || A.tips[0], B.tips[1] || B.tips[0], i, i + 1);
      }
      thread(TREES[0].tips[2], TREES[2].tips[1], 0, 2);
      TREES.forEach(function (tr, i) { tr.tips.forEach(function (tp) { for (var e = 0; e < 2; e++) { var end = [clamp(tp[0] + (R() - 0.5) * 90, 6, W - 6), clamp(tp[1] + 20 + R() * 60, gY + 20, H - 8)]; var pts = []; for (var s = 0; s <= 8; s++) { var u = s / 8; pts.push([tp[0] + (end[0] - tp[0]) * u + Math.sin(u * 9 + e) * 3, tp[1] + (end[1] - tp[1]) * u]); } o.ends.push({ tree: i, pts: pts }); } }); });
      return o;
    }
    function rootOf(i) { return net.roots.filter(function (r) { return r.tree === i; }); }
    function step(dt, W, H) {
      TREES.forEach(function (tr, i) {
        var bx = W * tr.x, top = net.gY - tr.hgt + tr.crown * 0.4, light = tr.shade ? 0.15 : 1, rate = (i === 3 ? 0.5 : 2.2) * light + 0.2;
        acc['s' + i] = (acc['s' + i] || 0) + rate * dt;
        while (acc['s' + i] >= 1) {
          acc['s' + i] -= 1;
          var r = pick(rootOf(i)), lk = net.links.filter(function (l) { return l.a === i || l.b === i; }), ln = pick(lk), seg = ln ? (ln.a === i ? ln.pts.slice(0, 7) : ln.pts.slice(8).reverse()) : [];
          parts.push({ type: 'sug', pts: [[bx + rand(-tr.crown * 0.4, tr.crown * 0.4), top], [bx, net.gY - 4]].concat(r.pts.slice(1)).concat(seg), i: 0, f: 0, sp: rand(40, 60), fade: true, x: bx, y: top, alpha: 0, tree: i });
        }
        acc['n' + i] = (acc['n' + i] || 0) + (i === 3 ? 0.9 : 2.2) * dt;
        while (acc['n' + i] >= 1) {
          acc['n' + i] -= 1;
          var ends = net.ends.filter(function (e) { return e.tree === i; }), e = pick(ends), rt = pick(rootOf(i)), tip = e.pts[0];
          var rp = rt.pts.slice().reverse();
          parts.push({ type: Math.random() < 0.6 ? 'h2o' : 'min', pts: e.pts.slice().reverse().concat([[tip[0], tip[1]]]).concat(rp.slice(1)).concat([[bx, net.gY - tr.hgt * 0.5]]), i: 0, f: 0, sp: rand(40, 60), fade: true, x: 0, y: 0, alpha: 0, tree: i });
        }
      });
      if (claim) {
        acc.c = (acc.c || 0) + 3 * dt;
        while (acc.c >= 1) {
          acc.c -= 1;
          var path = [[W * TREES[0].x, net.gY - 30], [W * TREES[0].x, net.gY]].concat(net.links[0].pts).concat(net.links[2].pts).concat(net.links[4].pts).concat([[W * TREES[3].x, net.gY - 6]]);
          parts.push({ type: 'claim', pts: path, i: 0, f: 0, sp: 70, fade: true, x: 0, y: 0, alpha: 0 });
        }
      }
      if (parts.length > 340) parts.splice(0, parts.length - 340);
      walk(parts, dt);
    }
    var COL = { sug: ['#d97706', '#fcd34d'], h2o: ['#2563eb', '#93c5fd'], min: ['#16a34a', '#86efac'], claim: ['#9333ea', '#d8b4fe'] };
    var cnv = stageCanvas('sci-canvas drag ww-canvas', 'A forest seen from the side, cut open below the ground. Four trees, from an old oak to a small seedling in the shade, have roots joined by fine white fungal threads. Sugar flows from the trees down into the fungus, and water and minerals flow from the fungus up into the trees. Tap a tree to see what it trades.',
      function (W) { return W < 560 ? 380 : 360; }, draw);
    cnv.cv.addEventListener('click', function (e) { var r = cnv.cv.getBoundingClientRect(), mx = e.clientX - r.left, best = 0; TREES.forEach(function (tr, i) { if (Math.abs(tr.x * cnv.W - mx) < Math.abs(TREES[best].x * cnv.W - mx)) best = i; }); choose(best); });
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), D = dk ? 1 : 0;
      if (W !== W0 || !net) { W0 = W; net = build(W, H); parts = []; }
      if (reduce && !dt) { for (var k0 = 0; k0 < 140; k0++) step(0.05, W, H); } else step(dt, W, H);
      var gY = net.gY;
      x.clearRect(0, 0, W, H);
      var sky = x.createLinearGradient(0, 0, 0, gY); sky.addColorStop(0, dk ? '#0f1a35' : '#cfe6ff'); sky.addColorStop(1, dk ? '#1a2d3a' : '#eef7ff'); x.fillStyle = sky; x.fillRect(0, 0, W, gY);
      var soil = x.createLinearGradient(0, gY, 0, H); soil.addColorStop(0, dk ? '#2e2416' : '#8a6a45'); soil.addColorStop(1, dk ? '#1a140c' : '#5e452b'); x.fillStyle = soil; x.fillRect(0, gY, W, H - gY);
      x.fillStyle = dk ? '#3b5d2a' : '#6fa04a'; x.fillRect(0, gY - 3, W, 5);
      x.fillStyle = '#ffd34d'; x.globalAlpha = 0.9; x.beginPath(); x.arc(W - 30, 26, 12, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
      /* fungal threads */
      var lit = function (i) { return sel < 0 || i === sel; };
      x.lineCap = 'round';
      net.ends.forEach(function (e) { x.strokeStyle = dk ? 'rgba(240,235,220,' + (lit(e.tree) ? 0.45 : 0.15) + ')' : 'rgba(255,250,235,' + (lit(e.tree) ? 0.7 : 0.25) + ')'; x.lineWidth = 1; x.beginPath(); e.pts.forEach(function (p, j) { if (j) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); });
      net.links.forEach(function (l) { var on = sel < 0 || l.a === sel || l.b === sel; x.strokeStyle = dk ? 'rgba(250,245,230,' + (on ? 0.7 : 0.2) + ')' : 'rgba(255,252,240,' + (on ? 0.95 : 0.35) + ')'; x.lineWidth = on ? 1.6 : 1; x.beginPath(); l.pts.forEach(function (p, j) { if (j) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); });
      /* roots */
      net.roots.forEach(function (r) { x.strokeStyle = dk ? 'rgba(170,120,70,' + (lit(r.tree) ? 0.95 : 0.4) + ')' : 'rgba(92,58,24,' + (lit(r.tree) ? 0.95 : 0.4) + ')'; x.lineWidth = r.tree === 3 ? 1.6 : 3; x.beginPath(); x.moveTo(r.pts[0][0], r.pts[0][1]); x.quadraticCurveTo(r.pts[1][0], r.pts[1][1], r.pts[2][0], r.pts[2][1]); x.stroke(); });
      /* trees */
      TREES.forEach(function (tr, i) {
        var bx = W * tr.x, top = gY - tr.hgt, on = lit(i), sw = reduce ? 0 : Math.sin(t * 0.8 + i) * 1.5;
        x.globalAlpha = on ? 1 : 0.45;
        x.fillStyle = dk ? '#5a4128' : '#7a5230'; x.fillRect(bx - (i === 3 ? 1.5 : 5), top + tr.crown * 0.6, i === 3 ? 3 : 10, gY - top - tr.crown * 0.6);
        if (tr.kind === 'fir') { x.fillStyle = dk ? '#2f6b45' : '#2f7a4a'; for (var f = 0; f < 3; f++) { x.beginPath(); x.moveTo(bx + sw, top + f * tr.crown * 0.45); x.lineTo(bx - tr.crown * (0.5 + f * 0.25), top + tr.crown * (0.75 + f * 0.45)); x.lineTo(bx + tr.crown * (0.5 + f * 0.25), top + tr.crown * (0.75 + f * 0.45)); x.closePath(); x.fill(); } }
        else { x.fillStyle = tr.kind === 'birch' ? (dk ? '#5c9a3e' : '#7cbf52') : tr.kind === 'seed' ? (dk ? '#6fbf5a' : '#5fae48') : (dk ? '#3f7a34' : '#4e9a3c'); [[0, 0, 1], [-0.45, 0.25, 0.7], [0.45, 0.22, 0.72], [0, -0.3, 0.7]].forEach(function (q) { x.beginPath(); x.arc(bx + q[0] * tr.crown + sw, top + tr.crown * 0.6 + q[1] * tr.crown, tr.crown * 0.55 * q[2], 0, Math.PI * 2); x.fill(); }); }
        if (tr.kind === 'birch') { x.fillStyle = '#f5f2ea'; x.fillRect(bx - 4, top + tr.crown * 0.7, 8, gY - top - tr.crown * 0.7); x.fillStyle = '#333'; for (var m = 0; m < 5; m++) x.fillRect(bx - 3, top + tr.crown + m * 14, 4, 2); }
        x.globalAlpha = 1;
        if (sel === i) { x.strokeStyle = dk ? '#fcd34d' : '#b45309'; x.lineWidth = 2; x.setLineDash([4, 4]); x.beginPath(); x.ellipse(bx, top + tr.hgt * 0.45, tr.crown * 0.9 + 6, tr.hgt * 0.55, 0, 0, Math.PI * 2); x.stroke(); x.setLineDash([]); }
        pill(x, tr.name, bx, top - 6, 'center', dk, W < 560 ? 9 : 10);
      });
      if (TREES[3].shade) { x.fillStyle = dk ? 'rgba(0,0,0,.25)' : 'rgba(20,40,30,.12)'; x.beginPath(); x.moveTo(W * TREES[2].x, gY - TREES[2].hgt * 0.6); x.lineTo(W * 0.98, gY); x.lineTo(W * 0.76, gY); x.closePath(); x.fill(); }
      /* what flows */
      parts.forEach(function (p) {
        if (sel >= 0 && p.tree !== undefined && p.tree !== sel) return;
        x.globalAlpha = clamp(p.alpha, 0, 1); x.fillStyle = COL[p.type][D];
        if (p.type === 'sug') x.fillRect(p.x - 2.6, p.y - 2.6, 5.2, 5.2); else { x.beginPath(); x.arc(p.x, p.y, p.type === 'claim' ? 3.4 : 2.8, 0, Math.PI * 2); x.fill(); }
      });
      x.globalAlpha = 1;
      if (claim) { x.font = '700 18px Urbanist, system-ui, sans-serif'; x.fillStyle = COL.claim[D]; x.textAlign = 'center'; x.fillText('?', W * 0.52, gY + 92 + Math.sin(t * 2) * 3); x.fillText('?', W * 0.77, gY + 70 + Math.cos(t * 2) * 3); }
      var fs = W < 560 ? 10 : 11, lg = [['sug', 'sugar (from the trees)'], ['h2o', 'water'], ['min', 'minerals']].concat(claim ? [['claim', 'shared? (debated)']] : []), gx = 8, gy = H - 8;
      x.font = '600 ' + fs + 'px Urbanist, system-ui, sans-serif'; x.textAlign = 'left';
      lg.forEach(function (g) { x.fillStyle = COL[g[0]][D]; x.beginPath(); x.arc(gx + 4, gy - 4, 4, 0, Math.PI * 2); x.fill(); x.fillStyle = 'rgba(255,250,235,.92)'; x.fillText(g[1], gx + 11, gy); gx += x.measureText(g[1]).width + 24; });
      pill(x, '🍄 Fungal threads', W - 8, H - 30, 'right', dk, fs);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls ww-ctl' }, [treeBtns, claimBtn]));
    root.appendChild(info);
    drawUI();
  };

  /* ======================= ZOOLOGY 1. Seeing with sound: bat sonar ======================= */
  M.bat = function (root, api) {
    var bat = { x: 60, y: 150, a: 0 }, moth = { x: 0, y: 0 }, chirps = [], echoes = [], seen = [], trees = [], lights = true, hunt = false, tC = 0, W0 = 0, H0 = 0, last = null, caught = 0, drag = false, got = { near: false, far: false, dark: false };
    var SND = 343, out = h('div', { class: 'narr bt-out', 'aria-live': 'polite', html: 'Drag the moth (or tap anywhere) and watch the echoes. <b>Each chirp is a question: "Is anything there?" Each echo is the answer.</b>' });
    var lightBtn = btn('', function () { lights = !lights; if (!lights) { got.dark = true; check(); } drawUI(); }, 'sm');
    var huntBtn = btn('', function () { hunt = !hunt; if (hunt) out.innerHTML = '🦇 <b>Hunting.</b> The bat flies at the moth, and the closer it gets, the faster it chirps, so the echoes update more often and it can follow every twist.'; drawUI(); }, 'sm');
    function drawUI() { lightBtn.textContent = lights ? '🌑 Lights off: see like a bat' : '💡 Lights on'; lightBtn.classList.toggle('primary', !lights); huntBtn.textContent = hunt ? '✋ Stop hunting' : '🦇 Let the bat hunt'; huntBtn.classList.toggle('primary', hunt); cnv.kick(); }
    function check() { if (got.near && got.far && got.dark) api.done(); }
    function pxm() { return (W0 - 90) / 6; }
    function setup(W, H) {
      W0 = W; H0 = H; bat.x = 60; bat.y = H * 0.5; moth.x = W * 0.62; moth.y = H * 0.38; trees = [];
      [[0.5, 0.3], [0.86, 0.1]].forEach(function (q) { var tx = W * q[0], pts = []; for (var y = H * q[1]; y < H - 10; y += 9) { pts.push([tx - 9, y]); pts.push([tx + 9, y]); } for (var b = 0; b < 6; b++) pts.push([tx + 12 + b * 8, H * q[1] + 40 + b * 5]); trees.push({ x: tx, top: H * q[1], pts: pts }); });
      chirps = []; echoes = []; seen = [];
    }
    function chirp() { chirps.push({ x: bat.x, y: bat.y, a: bat.a, r: 0, hit: {} }); }
    function step(dt) {
      var W = W0, H = H0, sp = Math.max(160, W * 0.36);
      var dm = Math.hypot(moth.x - bat.x, moth.y - bat.y);
      bat.a = Math.atan2(moth.y - bat.y, moth.x - bat.x) * (hunt ? 1 : 0.6);
      if (hunt) {
        var v = 70 * dt; bat.x += (moth.x - bat.x) / dm * v; bat.y += (moth.y - bat.y) / dm * v;
        if (dm < 16) { caught++; out.innerHTML = '🦇 <b>Caught it!</b> Near the end the bat chirps faster and faster (a "feeding buzz") to track every twist of the moth. Catches: ' + caught + '.'; moth.x = rand(W * 0.3, W - 30); moth.y = rand(30, H - 30); bat.x = 60; bat.y = H * 0.5; hunt = false; drawUI(); }
      }
      tC += dt; var gap = hunt ? 0.22 + 0.7 * clamp(dm / 400, 0, 1) : 1.1;
      if (tC > gap) { tC = 0; chirp(); }
      var targets = [{ x: moth.x, y: moth.y, moth: true, k: 'm' }];
      trees.forEach(function (tr, ti) { tr.pts.forEach(function (p, pi) { targets.push({ x: p[0], y: p[1], k: ti + '-' + pi }); }); });
      for (var i = chirps.length - 1; i >= 0; i--) {
        var c = chirps[i]; c.r += sp * dt;
        if (c.r > W * 1.3) { chirps.splice(i, 1); continue; }
        targets.forEach(function (tg) {
          if (c.hit[tg.k]) return;
          var d = Math.hypot(tg.x - c.x, tg.y - c.y), ang = Math.atan2(tg.y - c.y, tg.x - c.x) - c.a;
          ang = Math.atan2(Math.sin(ang), Math.cos(ang));
          if (c.r >= d) { c.hit[tg.k] = true; if (Math.abs(ang) < 0.75) echoes.push({ x: tg.x, y: tg.y, r: 0, moth: !!tg.moth, d0: d }); }
        });
      }
      for (var j = echoes.length - 1; j >= 0; j--) {
        var e = echoes[j]; e.r += sp * dt;
        var back = Math.hypot(bat.x - e.x, bat.y - e.y);
        if (e.r >= back) {
          echoes.splice(j, 1); seen.push({ x: e.x, y: e.y, life: 1, moth: e.moth });
          if (e.moth) {
            var m = e.d0 / pxm(), ms = 2 * m / SND * 1000;
            last = { m: m, ms: ms };
            if (!hunt) out.innerHTML = (lights ? '' : '🌑 <b>Lights off.</b> Now you only see what the bat hears: marks where echoes came back from. ') + '🔊 Echo from the moth came back after <b>' + ms.toFixed(1) + ' thousandths of a second</b> (ms), so it is <b>' + m.toFixed(1) + ' m</b> away. The bat works it out like this: distance = speed of sound (343 m a second) × time ÷ 2, because the sound went there <i>and</i> back.';
            if (m < 1.6) got.near = true; if (m > 3.8) got.far = true; check();
          }
        }
      }
      for (var k = seen.length - 1; k >= 0; k--) { seen[k].life -= dt / (seen[k].moth ? 1.6 : 3.2); if (seen[k].life <= 0) seen.splice(k, 1); }
      if (seen.length > 900) seen.splice(0, seen.length - 900);
    }
    var cnv = stageCanvas('sci-canvas drag bt-canvas', 'A bat at night sends out chirps of sound, drawn as rings. They bounce off a moth and two trees, and the echoes travel back to the bat, which works out how far away things are from how long the echoes take. Drag the moth to move it.',
      function (W) { return W < 560 ? 300 : 320; }, draw);
    function movePt(e) { var r = cnv.cv.getBoundingClientRect(); moth.x = clamp(e.clientX - r.left, bat.x + 30, W0 - 10); moth.y = clamp(e.clientY - r.top, 10, H0 - 10); cnv.kick(); }
    cnv.cv.addEventListener('pointerdown', function (e) { drag = true; cnv.cv.setPointerCapture(e.pointerId); movePt(e); });
    cnv.cv.addEventListener('pointermove', function (e) { if (drag) movePt(e); });
    cnv.cv.addEventListener('pointerup', function () { drag = false; });
    cnv.cv.tabIndex = 0;
    cnv.cv.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (!d) return; e.preventDefault(); moth.x = clamp(moth.x + d[0], bat.x + 30, W0 - 10); moth.y = clamp(moth.y + d[1], 10, H0 - 10); cnv.kick(); });
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      if (W !== W0 || H !== H0) setup(W, H);
      if (reduce && !dt) { for (var k0 = 0; k0 < 60; k0++) step(0.05); } else step(dt);
      x.clearRect(0, 0, W, H);
      var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, lights ? (dk ? '#0d1330' : '#25305c') : '#03040a'); g.addColorStop(1, lights ? (dk ? '#1a1f3d' : '#3c4a7a') : '#06070f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (lights) {
        x.fillStyle = '#f4f1de'; x.beginPath(); x.arc(W - 40, 34, 14, 0, Math.PI * 2); x.fill();
        trees.forEach(function (tr) { x.fillStyle = '#1d2438'; x.fillRect(tr.x - 9, tr.top, 18, H - tr.top); x.strokeStyle = '#1d2438'; x.lineWidth = 5; x.beginPath(); x.moveTo(tr.x + 9, tr.top + 40); x.lineTo(tr.x + 56, tr.top + 70); x.stroke(); });
        x.save(); x.translate(moth.x, moth.y); var fl = reduce ? 0.6 : 0.6 + 0.4 * Math.sin(t * 30);
        x.fillStyle = '#c9b48a'; x.beginPath(); x.moveTo(0, 0); x.lineTo(-9, -8 * fl); x.lineTo(-4, 2); x.closePath(); x.fill(); x.beginPath(); x.moveTo(0, 0); x.lineTo(9, -8 * fl); x.lineTo(4, 2); x.closePath(); x.fill();
        x.fillStyle = '#8a7650'; x.beginPath(); x.ellipse(0, 0, 2.2, 5, 0, 0, Math.PI * 2); x.fill(); x.restore();
      }
      /* what the bat "sees": the places echoes came from */
      seen.forEach(function (s) { x.fillStyle = s.moth ? 'rgba(255,200,90,' + s.life + ')' : 'rgba(140,200,255,' + (0.8 * s.life) + ')'; x.beginPath(); x.arc(s.x, s.y, s.moth ? 4 : 2.2, 0, Math.PI * 2); x.fill(); });
      /* chirps (a cone in front of the bat) and echoes */
      chirps.forEach(function (c) { x.strokeStyle = 'rgba(167,139,250,' + clamp(1 - c.r / (W * 1.1), 0, 1) * 0.9 + ')'; x.lineWidth = 2; x.beginPath(); x.arc(c.x, c.y, Math.max(1, c.r), c.a - 0.75, c.a + 0.75); x.stroke(); });
      echoes.forEach(function (e) { x.strokeStyle = e.moth ? 'rgba(255,200,90,.85)' : 'rgba(140,200,255,.22)'; x.lineWidth = e.moth ? 1.8 : 1; var ba = Math.atan2(bat.y - e.y, bat.x - e.x); x.beginPath(); x.arc(e.x, e.y, Math.max(1, e.r), ba - 0.5, ba + 0.5); x.stroke(); });
      x.font = '30px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.fillText('🦇', bat.x, bat.y + 10);
      var fs = W < 560 ? 10 : 11;
      pill(x, lights ? 'Sound slowed down about ' + Math.round(SND * pxm() / Math.max(160, W * 0.36)) + ' times' : 'Lights off: only the echoes', 8, H - 10, 'left', true, fs);
      if (last) pill(x, '🦟 ' + last.m.toFixed(1) + ' m · ' + last.ms.toFixed(1) + ' ms', W - 8, H - 10, 'right', true, fs);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls' }, [lightBtn, huntBtn]));
    root.appendChild(out);
    drawUI();
  };

  /* ======================= ZOOLOGY 2. The honeybee's waggle dance ======================= */
  M.bee = function (root, api) {
    var fl = { b: 60, d: 1.5 }, hour = 12, game = null, tries = 0, moved = 0, sunMoved = false, ph = 0;
    var hIn = slider(7, 18, 12, 'Time of day'), hVal = h('b');
    hIn.addEventListener('input', function () { hour = +hIn.value; sunMoved = true; ui(); check(); });
    var out = h('div', { class: 'narr', 'aria-live': 'polite' });
    var gameBtn = btn('🎯 Read a dance yourself', function () { game = { b: Math.round(rand(0, 359)), d: Math.round(rand(4, 35)) / 10 }; tries = 0; ui(); }, 'sm');
    function sunAz() { return 90 + (hour - 6) * 15; }
    function danceOf(f) { var a = ((f.b - sunAz()) % 360 + 540) % 360 - 180; return { a: a, sec: f.d }; }
    function check() { if ((moved >= 3 && sunMoved) || (game && game.win)) api.done(); }
    function ui() {
      hVal.textContent = (hour < 12 ? hour + ' am' : hour === 12 ? '12 noon' : (hour - 12) + ' pm');
      var f = game ? game : fl, D = danceOf(f), side = D.a > 1 ? 'to the right of' : D.a < -1 ? 'to the left of' : 'straight';
      if (game && !game.win) out.innerHTML = '🎯 <b>A forager is back.</b> Watch her waggle run: its angle from straight up is the angle from the sun, and its length tells the distance. <b>Tap the map where you think the flowers are.</b>' + (tries ? ' Tries: ' + tries + '.' : '');
      else if (!game) out.innerHTML = '🐝 The flowers are <b>' + f.d.toFixed(1) + ' km</b> away, <b>' + Math.abs(Math.round(D.a)) + '° ' + side + '</b> the sun. So the bee waggles <b>' + (Math.abs(D.a) < 2 ? 'straight up' : Math.abs(Math.round(D.a)) + '° ' + (D.a > 0 ? 'right' : 'left') + ' of straight up') + '</b> on the comb, for about <b>' + D.sec.toFixed(1) + ' seconds</b>. Up on the comb means "towards the sun". Drag the flowers, or change the time of day: the sun moves, so the dance turns too.';
      cnv.kick();
    }
    var lay = {};
    var cnv = stageCanvas('sci-canvas drag be-canvas', 'Left: honeybees on a honeycomb. One dances a figure of eight, waggling along a straight middle line. Right: a map with the hive, the sun\'s direction and a patch of flowers. The angle of the waggle line from straight up equals the angle between the sun and the flowers, and the length of the waggle shows the distance.',
      function (W) { return W < 560 ? 560 : 330; }, draw);
    function mapAt(e) {
      var r = cnv.cv.getBoundingClientRect(), mx = e.clientX - r.left - lay.hx, my = e.clientY - r.top - lay.hy, d = Math.hypot(mx, my) / lay.km;
      if (Math.abs(e.clientX - r.left - lay.mcx) > lay.mw / 2 + 4 || Math.abs(e.clientY - r.top - lay.mcy) > lay.mh / 2 + 4) return null;
      return { b: (Math.atan2(mx, -my) * 180 / Math.PI + 360) % 360, d: clamp(d, 0.2, 4) };
    }
    var dragging = false;
    cnv.cv.addEventListener('pointerdown', function (e) {
      var p = mapAt(e); if (!p) return;
      if (game && !game.win) {
        tries++;
        var da = Math.abs(((p.b - game.b) % 360 + 540) % 360 - 180), dd = Math.abs(p.d - game.d) / game.d;
        if (da < 30 && dd < 0.35) { game.win = true; game.guess = p; out.innerHTML = '🎉 <b>You read the dance!</b> You were ' + Math.round(da) + '° and ' + Math.abs(p.d - game.d).toFixed(1) + ' km off. Bees do this in the dark of the hive, by touch, following the dancer.'; check(); }
        else { game.guess = p; out.innerHTML = 'Not quite: you are ' + Math.round(da) + '° off in direction and ' + Math.abs(p.d - game.d).toFixed(1) + ' km off in distance. ' + (da >= 30 ? 'Check the angle of the waggle line from straight up, and remember up = the sun. ' : '') + (dd >= 0.35 ? 'Count how long the waggle lasts: about 1 second for each km.' : '') + ' Tries: ' + tries + '.'; }
        cnv.kick(); return;
      }
      if (game && game.win) game = null;
      dragging = true; cnv.cv.setPointerCapture(e.pointerId); fl = p; moved++; ui(); check();
    });
    cnv.cv.addEventListener('pointermove', function (e) { if (!dragging) return; var p = mapAt(e); if (p) { fl = p; ui(); } });
    cnv.cv.addEventListener('pointerup', function () { if (dragging) { dragging = false; moved++; check(); } });
    function hexes(x, x0, y0, w, hh, dk) {
      x.save(); x.beginPath(); x.rect(x0, y0, w, hh); x.clip();
      x.fillStyle = dk ? '#3b2a12' : '#f1c36a'; x.fillRect(x0, y0, w, hh);
      x.strokeStyle = dk ? 'rgba(255,200,120,.18)' : 'rgba(150,95,20,.35)'; x.lineWidth = 1.2;
      var r = 11, dx = r * Math.sqrt(3);
      for (var row = 0, y = y0; y < y0 + hh + r; row++, y += r * 1.5) for (var xx = x0 - (row % 2 ? dx / 2 : 0); xx < x0 + w + dx; xx += dx) { x.beginPath(); for (var k = 0; k < 6; k++) { var a = Math.PI / 6 + k * Math.PI / 3; if (k) x.lineTo(xx + r * Math.cos(a), y + r * Math.sin(a)); else x.moveTo(xx + r * Math.cos(a), y + r * Math.sin(a)); } x.closePath(); x.stroke(); }
      x.restore();
    }
    function beeAt(x, X, Y, ang, wig, s) {
      x.save(); x.translate(X, Y); x.rotate(ang); x.scale(s, s);
      x.fillStyle = 'rgba(230,240,255,.7)'; x.beginPath(); x.ellipse(-4, -5, 5, 3, -0.6 + wig, 0, Math.PI * 2); x.ellipse(-4, 5, 5, 3, 0.6 - wig, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#f2b705'; x.beginPath(); x.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#2b1d0e'; x.fillRect(-3, -4.4, 2, 8.8); x.fillRect(1.5, -4.2, 2, 8.4); x.beginPath(); x.arc(8, 0, 2.6, 0, Math.PI * 2); x.fill();
      x.restore();
    }
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), narrow = W < 560;
      x.clearRect(0, 0, W, H);
      var cw = narrow ? W - 16 : W * 0.48, chh = narrow ? 260 : H - 16, cx0 = 8, cy0 = 8;
      lay.mw = narrow ? W - 16 : W * 0.48 - 8; lay.mh = narrow ? H - chh - 24 : H - 16; lay.mcx = narrow ? W / 2 : W * 0.5 + 4 + lay.mw / 2; lay.mcy = narrow ? chh + 16 + lay.mh / 2 : H / 2;
      lay.hx = lay.mcx; lay.hy = lay.mcy; lay.km = Math.min(lay.mw, lay.mh) / 2 / 4.3;
      /* the comb and the dance */
      hexes(x, cx0, cy0, cw, chh, dk);
      var f = game ? game : fl, D = danceOf(f), ccx = cx0 + cw / 2, ccy = cy0 + chh / 2 + 8, run = 24 + D.sec * 26, th = D.a * Math.PI / 180;
      var ux = Math.sin(th), uy = -Math.cos(th), sx = ccx - ux * run / 2, sy = ccy - uy * run / 2, ex = ccx + ux * run / 2, ey = ccy + uy * run / 2;
      x.strokeStyle = dk ? 'rgba(255,240,200,.35)' : 'rgba(90,50,0,.35)'; x.setLineDash([4, 5]); x.lineWidth = 1.5; x.beginPath(); x.moveTo(sx, sy); x.lineTo(ex, ey); x.stroke(); x.setLineDash([]);
      x.strokeStyle = dk ? 'rgba(255,240,200,.6)' : 'rgba(90,50,0,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx0 + 22, cy0 + 50); x.lineTo(cx0 + 22, cy0 + 16); x.lineTo(cx0 + 17, cy0 + 23); x.moveTo(cx0 + 22, cy0 + 16); x.lineTo(cx0 + 27, cy0 + 23); x.stroke();
      pill(x, 'up = towards the sun ☀️', cx0 + 32, cy0 + 26, 'left', dk, narrow ? 10 : 11);
      if (Math.abs(D.a) > 2) { x.strokeStyle = '#e11d48'; x.lineWidth = 2; x.beginPath(); x.arc(ccx, ccy, 30, -Math.PI / 2, -Math.PI / 2 + th, th < 0); x.stroke(); x.strokeStyle = 'rgba(225,29,72,.6)'; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(ccx, ccy); x.lineTo(ccx, ccy - 44); x.stroke(); x.setLineDash([]); }
      var Tw = Math.max(0.6, D.sec), Tr = 1.3, T = Tw + Tr; ph = reduce ? Tw * 0.5 : (ph + dt) % (2 * T);
      var loop = ph >= T ? 1 : 0, q = ph % T, bx, by, ba, wig = 0;
      if (q < Tw) { var u = q / Tw; bx = sx + (ex - sx) * u; by = sy + (ey - sy) * u; var w = Math.sin(q * 40) * 4; bx += -uy * w; by += ux * w; ba = th - Math.PI / 2; wig = Math.sin(q * 40) * 0.3; }
      else { var v = (q - Tw) / Tr, side = loop ? 1 : -1, ang = Math.PI * v, mx = ccx, my = ccy, rad = run / 2; var px = Math.cos(ang) * rad, py = Math.sin(ang) * rad * 0.9 * side; bx = mx + ux * px - uy * py * -1; by = my + uy * px + ux * py * -1; ba = th - Math.PI / 2 + Math.PI + side * (ang - Math.PI / 2); }
      [[-50, -40, 0.6], [55, -30, 2.2], [-45, 48, -0.8], [50, 44, 3.6], [0, -70, 1.5], [0, 72, -1.6]].forEach(function (fb, i) { beeAt(x, ccx + fb[0] + Math.sin(t * 2 + i) * 1.5, ccy + fb[1], fb[2] + Math.sin(t + i) * 0.2, 0, 0.9); });
      beeAt(x, bx, by, ba, wig, 1.25);
      pill(x, q < Tw ? 'waggle run: ' + D.sec.toFixed(1) + ' s' : 'looping back', ccx, cy0 + chh - 12, 'center', dk, narrow ? 10 : 11);
      /* the map */
      var mx0 = lay.mcx - lay.mw / 2, my0 = lay.mcy - lay.mh / 2;
      x.fillStyle = dk ? '#14291c' : '#cfe8bf'; rr(x, mx0, my0, lay.mw, lay.mh, 10); x.fill();
      x.strokeStyle = dk ? 'rgba(255,255,255,.08)' : 'rgba(40,80,30,.12)'; x.lineWidth = 1;
      [1, 2, 3, 4].forEach(function (k) { x.beginPath(); x.arc(lay.hx, lay.hy, k * lay.km, 0, Math.PI * 2); x.stroke(); });
      x.fillStyle = dk ? 'rgba(236,234,255,.5)' : 'rgba(30,50,30,.55)'; x.font = '600 9px Urbanist, system-ui, sans-serif'; x.textAlign = 'left'; [1, 2, 3, 4].forEach(function (k) { if (k * lay.km < lay.mh / 2 - 6) x.fillText(k + ' km', lay.hx + 3, lay.hy - k * lay.km + 10); });
      x.fillStyle = dk ? 'rgba(236,234,255,.6)' : 'rgba(30,50,30,.6)'; x.font = '700 11px Urbanist, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('N', lay.hx, my0 + 14);
      var sa = sunAz() * Math.PI / 180, sr = Math.min(lay.mw, lay.mh) / 2 - 16, sunX = lay.hx + Math.sin(sa) * sr, sunY = lay.hy - Math.cos(sa) * sr;
      x.strokeStyle = '#f59e0b'; x.setLineDash([5, 5]); x.lineWidth = 1.5; x.beginPath(); x.moveTo(lay.hx, lay.hy); x.lineTo(sunX, sunY); x.stroke(); x.setLineDash([]);
      x.font = '20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText('☀️', sunX, sunY + 7);
      if (!game || game.win) {
        var fb2 = (game ? game : fl), fa = fb2.b * Math.PI / 180, fx = lay.hx + Math.sin(fa) * fb2.d * lay.km, fy = lay.hy - Math.cos(fa) * fb2.d * lay.km;
        x.strokeStyle = '#e11d48'; x.lineWidth = 2; x.beginPath(); x.moveTo(lay.hx, lay.hy); x.lineTo(fx, fy); x.stroke();
        var a0 = sa - Math.PI / 2, a1 = fa - Math.PI / 2, dA = ((a1 - a0) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
        x.strokeStyle = 'rgba(225,29,72,.75)'; x.beginPath(); x.arc(lay.hx, lay.hy, 26, a0, a0 + dA, dA < 0); x.stroke();
        x.fillText('🌸', fx, fy + 7);
      }
      if (game && game.guess) { var ga = game.guess.b * Math.PI / 180; x.fillText(game.win ? '✅' : '❌', lay.hx + Math.sin(ga) * game.guess.d * lay.km, lay.hy - Math.cos(ga) * game.guess.d * lay.km + 7); }
      x.font = '22px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.fillText('🏠', lay.hx, lay.hy + 8);
      pill(x, game && !game.win ? '🎯 Tap where the flowers are' : 'Drag the 🌸 flowers', mx0 + 8, my0 + lay.mh - 10, 'left', dk, narrow ? 10 : 11);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls' }, [h('label', { class: 'field be-time' }, [h('span', {}, ['🕒 Time of day: ', hVal]), hIn]), gameBtn]));
    root.appendChild(out);
    ui();
  };

  /* ======================= ZOOLOGY 3. A starling flock with no leader ======================= */
  M.flock = function (root, api) {
    var N = Math.min(140, Math.max(60, Math.round((root.clientWidth || 600) / 5))), birds = [], hawk = null, W0 = 0, H0 = 0, used = {}, sent = false;
    var S = { sep: 60, ali: 60, coh: 50 };
    var out = h('div', { class: 'narr', 'aria-live': 'polite', html: 'Each bird follows three simple rules, watching only its <b>7 nearest neighbours</b>. Nobody is in charge. Move the sliders and see what each rule does.' });
    function sl(key, name) {
      var i = slider(0, 100, S[key], name), v = h('b', {}, [S[key] + '%']);
      i.addEventListener('input', function () { S[key] = +i.value; v.textContent = i.value + '%'; used[key] = true; explain(key); check(); });
      return h('label', { class: 'field' }, [h('span', {}, [name + ': ', v]), i]);
    }
    function explain(k) {
      var lo = S[k] < 15;
      out.innerHTML = {
        sep: lo ? '<b>No "keep apart":</b> birds crash into each other and clump into tight balls.' : '<b>Keep apart:</b> each bird steers away from neighbours that get too close.',
        ali: lo ? '<b>No "match direction":</b> they still stay together, but buzz around like a swarm of gnats, with no shared heading.' : '<b>Match direction:</b> each bird turns to fly the same way as its neighbours. A turn ripples through the whole flock.',
        coh: lo ? '<b>No "stay together":</b> the flock breaks up into small groups that drift apart.' : '<b>Stay together:</b> each bird steers towards the middle of its neighbours, so nobody is left alone at the edge.'
      }[k];
    }
    function check() { if (sent && Object.keys(used).length >= 2) api.done(); }
    var hawkBtn = btn('🦅 Send a falcon', function () { hawk = { x: -30, y: H0 * 0.3, t: 0 }; sent = true; out.innerHTML = '🦅 <b>A falcon attacks!</b> Each bird only dodges away from it, yet the whole flock ripples and splits like a wave. Being in a big, moving cloud makes any one bird hard to catch.'; check(); }, 'sm primary');
    function seed(W, H) { birds = []; for (var i = 0; i < N; i++) { var a = rand(-0.5, 0.5); birds.push({ x: rand(W * 0.2, W * 0.8), y: rand(H * 0.2, H * 0.8), vx: Math.cos(a) * 90, vy: Math.sin(a) * 90 }); } }
    function step(dt) {
      var W = W0, H = H0, kN = 7;
      for (var i = 0; i < birds.length; i++) {
        var b = birds[i], best = [];
        for (var j = 0; j < birds.length; j++) { if (i === j) continue; var o = birds[j], d2 = (o.x - b.x) * (o.x - b.x) + (o.y - b.y) * (o.y - b.y); if (best.length < kN) { best.push([d2, o]); best.sort(function (p, q) { return p[0] - q[0]; }); } else if (d2 < best[kN - 1][0]) { best[kN - 1] = [d2, o]; best.sort(function (p, q) { return p[0] - q[0]; }); } }
        var ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0;
        best.forEach(function (p) { var o = p[1]; ax += o.vx; ay += o.vy; cx += o.x; cy += o.y; if (p[0] < 400) { var d = Math.sqrt(p[0]) + 0.01; sx += (b.x - o.x) / d * (20 - d); sy += (b.y - o.y) / d * (20 - d); } });
        var n = best.length || 1;
        b.ax = (ax / n - b.vx) * 1.6 * S.ali / 50 + (cx / n - b.x) * 0.9 * S.coh / 50 + sx * 5 * S.sep / 50;
        b.ay = (ay / n - b.vy) * 1.6 * S.ali / 50 + (cy / n - b.y) * 0.9 * S.coh / 50 + sy * 5 * S.sep / 50;
        var m = 50; if (b.x < m) b.ax += (m - b.x) * 6; if (b.x > W - m) b.ax -= (b.x - W + m) * 6; if (b.y < m) b.ay += (m - b.y) * 6; if (b.y > H - m) b.ay -= (b.y - H + m) * 6;
        if (hawk) { var hx = b.x - hawk.x, hy = b.y - hawk.y, hd = Math.hypot(hx, hy); if (hd < 110) { b.ax += hx / hd * 900 * (1 - hd / 110); b.ay += hy / hd * 900 * (1 - hd / 110); } }
        if (S.ali < 15) { b.ax += rand(-1, 1) * 260; b.ay += rand(-1, 1) * 260; }
      }
      birds.forEach(function (b) {
        b.vx += b.ax * dt; b.vy += b.ay * dt; var sp = Math.hypot(b.vx, b.vy), lo = 70, hi = 150;
        if (sp > hi) { b.vx *= hi / sp; b.vy *= hi / sp; } else if (sp < lo) { b.vx *= lo / (sp + 0.01); b.vy *= lo / (sp + 0.01); }
        b.x += b.vx * dt; b.y += b.vy * dt;
      });
      if (hawk) {
        hawk.t += dt; var mxs = 0, mys = 0; birds.forEach(function (b) { mxs += b.x; mys += b.y; }); mxs /= birds.length; mys /= birds.length;
        var tx = hawk.t < 6 ? mxs : W + 80, ty = hawk.t < 6 ? mys : -60, dd = Math.hypot(tx - hawk.x, ty - hawk.y) || 1;
        hawk.x += (tx - hawk.x) / dd * 170 * dt; hawk.y += (ty - hawk.y) / dd * 170 * dt;
        if (hawk.t > 9) hawk = null;
      }
    }
    var cnv = stageCanvas('sci-canvas fk-canvas', 'A flock of starlings at sunset, moving together like one cloud. Each bird follows three rules using only its nearest neighbours: keep apart, match direction, stay together.',
      function (W) { return W < 560 ? 300 : 340; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      if (W !== W0 || H !== H0) { W0 = W; H0 = H; seed(W, H); }
      if (reduce && !dt) { for (var k0 = 0; k0 < 60; k0++) step(0.03); } else step(Math.min(dt, 0.033));
      var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, dk ? '#1b1f45' : '#7aa7d8'); g.addColorStop(0.65, dk ? '#5a2f4f' : '#f2b38a'); g.addColorStop(1, dk ? '#8a4a3a' : '#f7d6a0'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = dk ? '#120f1c' : '#3a3248'; x.beginPath(); x.moveTo(0, H); for (var k = 0; k <= 12; k++) x.lineTo(W * k / 12, H - 14 - Math.sin(k * 1.7) * 6 - (k % 3) * 4); x.lineTo(W, H); x.fill();
      x.fillStyle = dk ? '#0b0b14' : '#1d1b26';
      birds.forEach(function (b) { var a = Math.atan2(b.vy, b.vx); x.save(); x.translate(b.x, b.y); x.rotate(a); x.beginPath(); x.moveTo(5, 0); x.lineTo(-4, 3); x.lineTo(-2, 0); x.lineTo(-4, -3); x.closePath(); x.fill(); x.restore(); });
      if (hawk) { x.font = '26px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.fillText('🦅', hawk.x, hawk.y + 9); }
      pill(x, N + ' birds, no leader', 8, H - 10, 'left', dk, W < 560 ? 10 : 11);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls fk-ctl' }, [sl('sep', '↔️ Keep apart'), sl('ali', '➡️ Match direction'), sl('coh', '🫂 Stay together')]));
    root.appendChild(h('div', { class: 'btns', style: 'margin-top:10px' }, [hawkBtn]));
    root.appendChild(out);
  };
})();
