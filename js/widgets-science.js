/* Simulation · small visuals for the science theory cards (body, physics, maths, plants).
   Same shape as js/widgets.js: each widget is a function that returns one element, used by a theory card with `widget: '<name>'`. */
(function () {
  var h = window.h, W = window.THEORY_WIDGETS || (window.THEORY_WIDGETS = {});
  if (!h) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function alive(el) { return document.body.contains(el); }
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function button(label, fn, cls) { var b = h('button', { class: 'btn sm ' + (cls || ''), type: 'button' }, [label]); b.addEventListener('click', fn); return b; }
  function canvas(cls, H, label) {
    var cv = h('canvas', { class: cls, role: 'img', 'aria-label': label });
    var o = { cv: cv, ctx: cv.getContext('2d'), W: 0, H: H, DPR: Math.min(window.devicePixelRatio || 1, 2) };
    o.size = function () { o.W = cv.clientWidth || 600; cv.style.height = o.H + 'px'; cv.width = Math.round(o.W * o.DPR); cv.height = Math.round(o.H * o.DPR); o.ctx.setTransform(o.DPR, 0, 0, o.DPR, 0, 0); };
    o.loop = function (draw) {
      function frame(now) { if (!alive(cv)) return; if (cv.clientWidth && Math.abs(cv.clientWidth - o.W) > 1) o.size(); draw(now); requestAnimationFrame(frame); }
      requestAnimationFrame(function () { o.size(); draw(performance.now()); requestAnimationFrame(frame); });
    };
    return o;
  }
  var FONT = 'Urbanist, system-ui, sans-serif';

  /* ---------- Find your blind spot: a cross and a dot (or a line with a gap) ---------- */
  W.blindspot = function () {
    var wrap = h('div', { class: 'bs' }), lineOn = false, flip = false;
    var board = h('div', { class: 'bs-board', role: 'img', 'aria-label': 'A plus sign on one side and a red dot on the other, for finding your blind spot.' }, [h('i', { class: 'bs-line' }), h('span', { class: 'bs-cross' }, ['✚']), h('span', { class: 'bs-dot' })]);
    var note = h('p', { class: 'bs-note', 'aria-live': 'polite' });
    var b1 = button('〰️ Line with a gap', function () { lineOn = !lineOn; draw(); });
    var b2 = button('🔁 Test the other eye', function () { flip = !flip; draw(); });
    function draw() {
      board.classList.toggle('flip', flip); board.classList.toggle('line', lineOn);
      b1.textContent = lineOn ? '🔴 Back to the dot' : '〰️ Line with a gap'; b1.classList.toggle('primary', lineOn);
      note.innerHTML = (flip ? 'Cover your <b>right</b> eye and stare at the ✚ with your left eye.' : 'Cover your <b>left</b> eye and stare at the ✚ with your right eye.') + ' Move slowly closer or further away. ' +
        (lineOn ? 'When the gap falls in your blind spot, the line looks <b>unbroken</b>: your brain painted the missing piece.' : 'At one distance the red dot simply <b>disappears</b>.');
    }
    draw();
    wrap.appendChild(board); wrap.appendChild(h('div', { class: 'bs-row' }, [b1, b2])); wrap.appendChild(note);
    return wrap;
  };

  /* ---------- The birthday puzzle: how many people before two share a birthday? ---------- */
  W.birthday = function () {
    var wrap = h('div', { class: 'bd' }), n = 23, room = null;
    var nIn = h('input', { type: 'range', min: '2', max: '80', value: '23', 'aria-label': 'People in the room' });
    var out = h('div', { class: 'bd-out', 'aria-live': 'polite' }), grid = h('div', { class: 'bd-grid', 'aria-hidden': 'true' });
    var run = button('🎲 Fill a room at random', function () { fill(); }, 'primary');
    nIn.addEventListener('input', function () { n = +nIn.value; room = null; draw(); });
    function chance(k) { var p = 1; for (var i = 0; i < k; i++) p *= (365 - i) / 365; return 1 - p; }
    function fill() { room = []; for (var i = 0; i < n; i++) room.push(Math.floor(Math.random() * 365)); draw(); }
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    function dayName(d) { var m = 0; while (d >= DAYS[m]) { d -= DAYS[m]; m++; } return (d + 1) + ' ' + MON[m]; }
    function draw() {
      var p = chance(n), pct = p * 100;
      var txt = '<b>' + n + ' people:</b> a <b>' + (pct > 99.9 ? '99.9' : pct < 0.5 ? pct.toFixed(1) : Math.round(pct)) + '%</b> chance that at least two share a birthday.';
      grid.innerHTML = '';
      if (room) {
        var count = {}; room.forEach(function (d) { count[d] = (count[d] || 0) + 1; });
        var shared = Object.keys(count).filter(function (d) { return count[d] > 1; });
        room.forEach(function (d) { grid.appendChild(h('span', { class: count[d] > 1 ? 'hit' : '' }, [dayName(d)])); });
        txt += shared.length ? ' This room: <b>' + shared.map(function (d) { return dayName(+d); }).join(', ') + '</b> ' + (shared.length > 1 ? 'are' : 'is') + ' shared. 🎉' : ' This room: no shared birthday this time. Try again!';
      }
      out.innerHTML = txt;
      bar.style.width = pct + '%';
    }
    var bar = h('i');
    wrap.appendChild(h('label', { class: 'field' }, [h('span', {}, ['👥 People in the room']), nIn]));
    wrap.appendChild(h('div', { class: 'bar bd-bar' }, [bar]));
    wrap.appendChild(out); wrap.appendChild(run); wrap.appendChild(grid);
    draw();
    return wrap;
  };

  /* ---------- Rice on a chessboard: doubling 64 times ---------- */
  W.chess = function () {
    var wrap = h('div', { class: 'cb' }), k = 0, timer = 0;
    var board = h('div', { class: 'cb-board', 'aria-hidden': 'true' });
    for (var i = 0; i < 64; i++) board.appendChild(h('span', { class: ((Math.floor(i / 8) + i) % 2) ? 'dk' : '' }));
    var out = h('div', { class: 'cb-out', 'aria-live': 'polite' });
    var step = button('➕ Next square', function () { stop(); go(k + 1); }, 'primary');
    var all = button('⏩ Fill the board', function () { stop(); if (k >= 64) k = 0; timer = setInterval(function () { if (!alive(wrap) || k >= 64) { stop(); return; } go(k + 1); }, reduce ? 0 : 90); });
    var reset = button('↺ Start again', function () { stop(); go(0); });
    function stop() { clearInterval(timer); timer = 0; }
    var BI = typeof BigInt === 'function';
    function big(e) { return BI ? BigInt(2) ** BigInt(e) : Math.pow(2, e); }
    function minus1(b) { return BI ? b - BigInt(1) : b - 1; }
    function fmt(b) { return b.toLocaleString('en'); }
    function size(b) {
      /* about 30 grains of rice weigh a gram (rough guide) */
      var g = Number(b) / 30;
      if (g < 1000) return 'about ' + Math.max(1, Math.round(g)) + ' g of rice';
      if (g < 1e6) return 'about ' + Math.round(g / 1000).toLocaleString('en') + ' kg of rice';
      var t = g / 1e6;
      if (t < 1e6) return 'about ' + Math.round(t).toLocaleString('en') + ' tonnes of rice';
      return 'about ' + Math.round(t / 1e9).toLocaleString('en') + ' billion tonnes of rice, hundreds of years of all the rice the world grows';
    }
    function go(n) {
      k = clamp(n, 0, 64);
      [].forEach.call(board.children, function (c, i) { c.classList.toggle('on', i < k); c.style.setProperty('--f', i < k ? String(Math.min(1, (i + 1) / 64 * 1.6)) : '0'); });
      if (!k) { out.innerHTML = 'Square 1 gets 1 grain. Each square after gets <b>double</b> the one before. Press the button.'; return; }
      var on = big(k - 1), total = minus1(big(k));
      out.innerHTML = 'Square <b>' + k + '</b> gets <b>' + fmt(on) + '</b> grains. Total so far: <b>' + fmt(total) + '</b>, ' + size(total) + '.' + (k === 64 ? ' That is 2<sup>64</sup> − 1, more than 18 billion billion grains.' : '');
    }
    go(0);
    wrap.appendChild(board); wrap.appendChild(h('div', { class: 'cb-side' }, [out, h('div', { class: 'btns' }, [step, all, reset])]));
    return wrap;
  };

  /* ---------- The hammer and the feather: drop them with and without air ---------- */
  W.drop = function () {
    var wrap = h('div', { class: 'dp' }), air = true, t0 = -1;
    var c = canvas('dp-canvas', 230, 'A hammer and a feather dropped side by side. With air, the feather drifts down slowly. With no air, as on the Moon, they land together.');
    var bA = button('🌍 Drop on Earth (with air)', function () { air = true; t0 = performance.now(); sync(); }, 'primary');
    var bB = button('🌕 Drop on the Moon (no air)', function () { air = false; t0 = performance.now(); sync(); });
    var note = h('p', { class: 'dp-note', 'aria-live': 'polite' }, ['Pick where to drop them.']);
    function sync() { bA.classList.toggle('primary', air); bB.classList.toggle('primary', !air); note.innerHTML = air ? 'With air, the feather is slowed by air pushing on its big, light surface. The hammer barely notices the air.' : 'With no air, nothing slows the feather. Gravity speeds up everything the same, so they land <b>together</b>, as astronaut David Scott showed on the Moon in 1971.'; }
    function draw(now) {
      var x = c.ctx, Wd = c.W, H = c.H, dk = dark(), top = 34, floor = H - 26, t = t0 < 0 ? 0 : (now - t0) / 1000;
      x.clearRect(0, 0, Wd, H);
      x.fillStyle = air ? (dk ? '#13203a' : '#e3eefc') : (dk ? '#0b0b12' : '#2b2b36'); x.fillRect(0, 0, Wd, H);
      x.fillStyle = air ? (dk ? '#2c4a2c' : '#9ccf8f') : '#8f8f9a'; x.fillRect(0, floor, Wd, H - floor);
      var g = air ? 9.8 : 1.62, scale = (floor - top) / 1.6;
      /* the hammer: plain falling (y = ½gt²); the feather with air: falls slowly and sways */
      var yh = Math.min(1.6, 0.5 * g * t * t), yf;
      if (air) yf = Math.min(1.6, 0.32 * t); else yf = yh;
      var sway = air && yf < 1.6 ? Math.sin(t * 3) * 18 : 0;
      x.font = '34px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center';
      x.fillText('🔨', Wd * 0.38, top + yh * scale);
      x.save(); x.translate(Wd * 0.62 + sway, top + yf * scale); x.rotate(air ? Math.sin(t * 3) * 0.4 : 0); x.fillText('🪶', 0, 0); x.restore();
      x.fillStyle = air ? (dk ? 'rgba(236,234,255,.8)' : 'rgba(30,30,60,.75)') : 'rgba(255,255,255,.8)'; x.font = '600 12px ' + FONT; x.textAlign = 'left';
      x.fillText(air ? 'Earth, with air' : 'The Moon: no air, weaker gravity', 10, 18);
    }
    sync();
    wrap.appendChild(c.cv); wrap.appendChild(h('div', { class: 'btns dp-row' }, [bA, bB])); wrap.appendChild(note);
    c.loop(draw);
    return wrap;
  };

  /* ---------- Roots that find water: tap the soil to add water, or crack the pipe ---------- */
  W.roots = function () {
    var wrap = h('div', { class: 'rt' }), wet = [], crack = false, root = null, done = false;
    var c = canvas('rt-canvas sci-canvas drag', 250, 'A cut-away view of soil with a seedling at the top. Its root grows down. Tap the soil to add a wet patch: if it is close to the root tip, the root bends towards it; if it is far away, the root keeps growing straight down. A pipe crosses the soil; roots only grow into it if it has a crack that lets damp air out.');
    var note = h('p', { class: 'rt-note', 'aria-live': 'polite' }, ['Tap the soil to add a wet patch, then grow a root.']);
    var bGrow = button('🌱 Grow a new root', function () { grow(); }, 'primary');
    var bCrack = button('🔧 Crack the pipe', function () { crack = !crack; bCrack.textContent = crack ? '🔧 Fix the pipe' : '🔧 Crack the pipe'; note.textContent = crack ? 'The pipe now has a crack: damp air leaks out around it. Grow a root and see where it goes.' : 'The pipe is whole again: no damp air escapes, so roots cannot sense the water inside.'; });
    /* the pipe runs right under the seedling, and its crack is close enough for the root cap to sense */
    function lay() { var Wd = c.W, H = c.H; return { top: 40, pipeY: H * 0.74, px0: Math.max(0, Wd * 0.42 - 90), cx: Wd * 0.42 + 40 }; }
    function grow() { var L = lay(); root = { pts: [[c.W * 0.42, L.top]], dir: Math.PI / 2, t: 0, end: '', bent: 0 }; done = false; note.textContent = 'Growing…'; if (reduce) { while (!root.end) step(0.05); } }
    function step(dt) {
      var L = lay(), tip = root.pts[root.pts.length - 1], sp = 34 * dt, gx = 0, gy = 1, reach = 78;
      var srcs = wet.slice(); if (crack) srcs.push({ x: L.cx, y: L.pipeY, crack: true });
      srcs.forEach(function (w) { var dx = w.x - tip[0], dy = w.y - tip[1], d = Math.hypot(dx, dy); if (d < reach && d > 1) { var k = 2.6 * (1 - d / reach); gx += dx / d * k; gy += dy / d * k; } });
      var want = Math.atan2(gy, gx), diff = Math.atan2(Math.sin(want - root.dir), Math.cos(want - root.dir));
      root.dir += clamp(diff, -1.6 * dt, 1.6 * dt);
      var nx = tip[0] + Math.cos(root.dir) * sp, ny = tip[1] + Math.sin(root.dir) * sp;
      root.pts.push([nx, ny]); root.bent = Math.max(root.bent, Math.abs(nx - root.pts[0][0]));
      srcs.forEach(function (w) { if (!root.end && Math.hypot(w.x - nx, w.y - ny) < (w.crack ? 9 : 14)) root.end = w.crack ? 'crack' : 'wet'; });
      if (!root.end && !crack && ny > L.pipeY - 7 && nx > L.px0) root.end = 'pipe';
      if (!root.end && (ny > c.H - 8 || nx < 6 || nx > c.W - 6 || root.pts.length > 900)) root.end = 'deep';
      if (root.end && !done) { done = true; note.textContent = {
        wet: 'The root bent towards the wet patch. It was close enough for the root cap to sense the damp soil.',
        crack: 'The root grew into the crack, following the damp air that leaks out. This is how roots get into drains.',
        pipe: 'The root reached the pipe but could not get in. It cannot sense the water inside an unbroken pipe, so it just grows around it. Now crack the pipe and grow a new root.',
        deep: root.bent > 14 ? 'The root felt some damp soil on the way and bent a little, then gravity took over again.' : 'The root grew straight down. Any water was too far away to sense, so gravity won.' }[root.end]; }
    }
    c.cv.addEventListener('pointerdown', function (e) {
      var r = c.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (y < lay().top + 8) return;
      wet.push({ x: x, y: y }); if (wet.length > 3) wet.shift();
      note.textContent = 'Wet patch added. Now grow a root (patches far from the root will not be noticed).';
    });
    var lastNow = 0, acc = 0;
    function draw(now) {
      var x = c.ctx, Wd = c.W, H = c.H, dk = dark(), L = lay(), dt = lastNow ? Math.min(0.1, (now - lastNow) / 1000) : 0;
      lastNow = now;
      /* grow in real time, in small fixed steps, so the root looks the same on slow and fast screens */
      if (root && !root.end && !reduce) { acc += dt; while (acc >= 1 / 60 && !root.end) { step(1 / 60); acc -= 1 / 60; } } else acc = 0;
      x.clearRect(0, 0, Wd, H);
      x.fillStyle = dk ? '#16233a' : '#dcecfb'; x.fillRect(0, 0, Wd, L.top);
      var g = x.createLinearGradient(0, L.top, 0, H); g.addColorStop(0, dk ? '#4a3524' : '#9c7651'); g.addColorStop(1, dk ? '#2e2016' : '#6f5036'); x.fillStyle = g; x.fillRect(0, L.top, Wd, H - L.top);
      x.fillStyle = dk ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; for (var i = 0; i < 90; i++) { x.beginPath(); x.arc((i * 97) % Wd, L.top + 6 + (i * 53) % (H - L.top - 8), 1.6 + (i % 3) * 0.6, 0, Math.PI * 2); x.fill(); }
      /* wet patches */
      wet.forEach(function (w) { var rg = x.createRadialGradient(w.x, w.y, 2, w.x, w.y, 30); rg.addColorStop(0, 'rgba(90,170,255,.8)'); rg.addColorStop(1, 'rgba(90,170,255,0)'); x.fillStyle = rg; x.beginPath(); x.arc(w.x, w.y, 30, 0, Math.PI * 2); x.fill(); });
      /* the pipe, with an optional crack leaking damp air */
      x.fillStyle = dk ? '#8a8f99' : '#b7bcc6'; x.fillRect(L.px0, L.pipeY - 7, Wd - L.px0, 14); x.fillStyle = dk ? '#6c717a' : '#9aa0aa'; x.fillRect(L.px0, L.pipeY + 3, Wd - L.px0, 4);
      if (crack) { var cg = x.createRadialGradient(L.cx, L.pipeY, 2, L.cx, L.pipeY, 26); cg.addColorStop(0, 'rgba(120,190,255,.75)'); cg.addColorStop(1, 'rgba(120,190,255,0)'); x.fillStyle = cg; x.beginPath(); x.arc(L.cx, L.pipeY, 26, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(L.cx - 6, L.pipeY - 7); x.lineTo(L.cx - 1, L.pipeY - 1); x.lineTo(L.cx + 5, L.pipeY - 6); x.stroke(); }
      x.font = '600 11px ' + FONT; x.textAlign = 'right'; x.fillStyle = dk ? 'rgba(236,234,255,.85)' : 'rgba(30,30,40,.85)'; x.fillText(crack ? 'pipe with a crack' : 'water pipe (unbroken)', Wd - 8, L.pipeY - 12);
      /* the seedling */
      var sx = Wd * 0.42;
      x.strokeStyle = '#4f8a3a'; x.lineWidth = 3; x.beginPath(); x.moveTo(sx, L.top); x.lineTo(sx, L.top - 18); x.stroke();
      x.fillStyle = '#6aa84f'; x.beginPath(); x.ellipse(sx - 9, L.top - 20, 9, 4, -0.4, 0, Math.PI * 2); x.fill(); x.beginPath(); x.ellipse(sx + 9, L.top - 20, 9, 4, 0.4, 0, Math.PI * 2); x.fill();
      if (root) {
        x.strokeStyle = dk ? '#f1e3c8' : '#f7ecd6'; x.lineCap = 'round'; x.lineJoin = 'round';
        var n = root.pts.length;
        for (var k = 1; k < n; k++) { x.lineWidth = 2 + 3 * (1 - k / n); x.beginPath(); x.moveTo(root.pts[k - 1][0], root.pts[k - 1][1]); x.lineTo(root.pts[k][0], root.pts[k][1]); x.stroke(); }
        var tip = root.pts[n - 1];
        x.lineWidth = 1; for (k = Math.max(1, n - 60); k < n - 6; k += 4) { var p0 = root.pts[k], a = root.dir + Math.PI / 2; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p0[0] + Math.cos(a) * 5 * (k % 8 ? 1 : -1), p0[1] + Math.sin(a) * 5 * (k % 8 ? 1 : -1)); x.stroke(); }
        x.fillStyle = '#d9b98a'; x.beginPath(); x.arc(tip[0], tip[1], 3.4, 0, Math.PI * 2); x.fill();
        x.font = '600 10px ' + FONT; x.textAlign = 'left'; x.fillStyle = dk ? 'rgba(255,240,210,.9)' : 'rgba(255,250,240,.95)'; if (!root.end || root.end === 'wet') x.fillText('root cap', tip[0] + 7, tip[1] + 3);
      }
      x.font = '600 11px ' + FONT; x.textAlign = 'left'; x.fillStyle = dk ? 'rgba(236,234,255,.85)' : 'rgba(30,30,60,.8)';
      if (Wd < 480) { x.fillText('Tap the soil', 8, 15); x.fillText('to add water', 8, 30); } else x.fillText('Tap the soil to add water · not to scale', 8, 16);
    }
    wrap.appendChild(c.cv); wrap.appendChild(h('div', { class: 'btns rt-row' }, [bGrow, bCrack])); wrap.appendChild(note);
    c.loop(draw);
    return wrap;
  };

  /* ---------- Flowers that hear bees: play a sound, watch the petals shake and the nectar sweeten ---------- */
  W.buzz = function () {
    var wrap = h('div', { class: 'bz' }), jar = false, timer = null;
    var NS = 'http://www.w3.org/2000/svg';
    function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
    var svg = el('svg', { viewBox: '0 0 200 170', class: 'bz-svg', role: 'img', 'aria-label': 'A yellow evening primrose flower with four bowl-shaped petals, seen from above.' });
    var petals = el('g', { class: 'bz-petals' });
    for (var i = 0; i < 4; i++) { var p = el('path', { d: 'M100 85 C 70 60, 62 22, 100 14 C 138 22, 130 60, 100 85 Z', transform: 'rotate(' + (i * 90 + 45) + ' 100 85)', class: 'bz-petal' }); petals.appendChild(p); }
    svg.appendChild(petals);
    svg.appendChild(el('circle', { cx: 100, cy: 85, r: 9, class: 'bz-heart' }));
    var st = el('path', { d: 'M100 70 V100 M85 85 H115', class: 'bz-stigma' }); svg.appendChild(st);
    var jarG = el('g', { class: 'bz-jar' }); jarG.appendChild(el('path', { d: 'M30 160 V60 C30 18 170 18 170 60 V160 Z' })); jarG.appendChild(el('path', { d: 'M48 70 C50 46 70 34 92 32', class: 'bz-shine' })); svg.appendChild(jarG);
    var meter = h('div', { class: 'bz-meter' }, [h('span', {}, ['🍯 Nectar sweetness']), h('div', { class: 'bar' }, [h('i')]), h('b', {}, ['100%'])]);
    var clock = h('div', { class: 'bz-clock' }, ['⏱️ 0:00']);
    var note = h('p', { class: 'bz-note', 'aria-live': 'polite' }, ['Play a sound to the flower.']);
    function setSweet(v) { meter.querySelector('i').style.width = ((v - 100) / 25 * 100) + '%'; meter.querySelector('b').textContent = Math.round(v) + '%'; }
    function play(kind) {
      clearInterval(timer); setSweet(100); clock.textContent = '⏱️ 0:00';
      var off = window.SFX && !window.SFX.isOn(), heard = kind !== 'high' && !jar;
      if (kind === 'bee' && window.SFX) window.SFX.play('buzz'); if (kind === 'low' && window.SFX) window.SFX.play('hum');
      svg.classList.remove('shake'); void svg.getBoundingClientRect(); if (heard) svg.classList.add('shake');
      var t0 = performance.now(), dur = reduce ? 1 : 3000;
      timer = setInterval(function () {
        if (!alive(wrap)) { clearInterval(timer); return; }
        var k = Math.min(1, (performance.now() - t0) / dur), sec = Math.round(k * 180);
        clock.textContent = '⏱️ ' + Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2) + (k >= 1 ? ' later' : '');
        if (heard) setSweet(100 + 20 * k);
        if (k >= 1) { clearInterval(timer); svg.classList.remove('shake'); }
      }, reduce ? 50 : 60);
      note.innerHTML = (jar && kind !== 'high' ? '🫙 <b>The jar blocks the sound</b>, so the petals stay still and the nectar does not change.'
        : kind === 'bee' ? '🐝 <b>A bee\'s buzz.</b> The petals shake with the sound, and about three minutes later the nectar is about 20% sweeter.'
        : kind === 'low' ? '🎵 <b>A low hum</b> sweeping from 1,000 down to 50 hertz: the same range as a bee\'s wings. The petals shake, and the nectar gets sweeter too.'
        : '🦇 <b>A very high sound (35,000 hertz).</b> Nothing happens: it is far too high to shake the petals. You cannot hear it either, because human ears stop at about 20,000 hertz.') + (off && kind !== 'high' ? ' <span class="muted">(Sounds are off: turn them on with the speaker button at the top.)</span>' : '');
    }
    var bJar = button('🫙 Put a glass jar over it', function () { jar = !jar; wrap.classList.toggle('jar', jar); bJar.textContent = jar ? '🫙 Take the jar off' : '🫙 Put a glass jar over it'; });
    wrap.appendChild(h('div', { class: 'bz-stage' }, [svg, h('div', { class: 'bz-side' }, [meter, clock])]));
    var bBee = button('🐝 Play a bee\'s buzz', function () { play('bee'); }, 'primary'), bLow = button('🎵 Play a low hum', function () { play('low'); }), bHigh = button('🦇 A very high sound', function () { play('high'); });
    /* these play their own sound instead of the usual click */
    bBee.setAttribute('data-sfx', 'off'); bLow.setAttribute('data-sfx', 'off');
    wrap.appendChild(h('div', { class: 'btns bz-row' }, [bBee, bLow, bHigh, bJar]));
    wrap.appendChild(note);
    setSweet(100);
    return wrap;
  };
})();
