/* Simulation · Physics and Maths.
   Physics: Newton's cannon (why the Moon and satellites do not fall down) and why the sky is blue.
   Maths: the Monty Hall puzzle and the golden angle in a sunflower.
   Same shape as js/sims.js: each one is mount(root, api), and api.done() marks it complete.
   Uses the canvas helpers that js/sims-body.js adds to window.SIMKIT. */
(function () {
  var K = window.SIMKIT, M = window.SIM_MOUNT;
  if (!K || !M || !K.stageCanvas) return;
  var h = K.h, btn = K.btn, stageCanvas = K.stageCanvas, label = K.label;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function slider(min, max, val, aria, step) { var o = { type: 'range', min: String(min), max: String(max), value: String(val), 'aria-label': aria }; if (step) o.step = String(step); return h('input', o); }
  var FONT = 'Urbanist, system-ui, sans-serif', EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  function n0(v) { return Math.round(v).toLocaleString('en'); }

  /* ======================= PHYSICS 1. Newton's cannon ======================= */
  M.cannon = function (root, api) {
    var RE = 6371, GM = 398600, HM = 300, v = 5, ball = null, trails = [], shots = 0, got = {}, warp = 900;
    var vIn = slider(1, 12, 5, 'Launch speed (kilometres a second)', 0.1), vVal = h('b');
    vIn.addEventListener('input', function () { v = +vIn.value; vVal.textContent = v.toFixed(1) + ' km/s'; });
    vVal.textContent = '5.0 km/s';
    var out = h('div', { class: 'narr', 'aria-live': 'polite', html: 'Imagine a cannon on a mountain so high it pokes out above the air, so nothing slows the ball down. Pick a speed and fire. <b>Gravity pulls every ball down. The question is whether the ground curves away fast enough.</b>' });
    function fire() {
      if (ball && !ball.done) trails.push(ball);
      var r0 = RE + HM, E = v * v / 2 - GM / r0, a = E < 0 ? -GM / (2 * E) : 0;
      /* big orbits take longer, so time runs faster for them: every full orbit lasts about 6 seconds on screen */
      warp = E < 0 && a > r0 * 0.9 ? clamp(2 * Math.PI * Math.sqrt(a * a * a / GM) / 6, 900, 40000) : 900;
      ball = { x: 0, y: r0, vx: v, vy: 0, t: 0, pts: [[0, r0]], done: false, v0: v, ang: 0, E: E };
      out.innerHTML = '🎯 Fired sideways at <b>' + v.toFixed(1) + ' km/s</b>. Watch where it goes…';
      shots++; cnv.kick();
    }
    function finish(kind, extra) {
      ball.done = kind; trails.push(ball); if (trails.length > 5) trails.shift();
      var msg = {
        crash: '💥 <b>It fell back to Earth</b> ' + extra + ' Faster means further, but it still falls.',
        orbit: '🛰️ <b>Orbit!</b> At about 7.7 km/s the ball still falls the whole time, but the Earth curves away beneath it just as fast, so it never lands. It is back where it started after about ' + extra + '. The International Space Station does exactly this, about 400 km up at roughly 7.7 km/s.',
        ellipse: '🪐 <b>A stretched orbit (an ellipse).</b> Faster than a circle but not fast enough to escape: the ball swings far out and falls back round, once every ' + extra + '. The Moon and the planets move on ellipses too.',
        escape: '🚀 <b>Escape!</b> Above about 11 km/s (from this height) gravity can never turn it round, and it leaves Earth for good. Spacecraft to the Moon and Mars must reach this speed.'
      }[kind];
      out.innerHTML = msg; got[kind === 'ellipse' ? 'orbit' : kind] = true;
      if (got.crash && got.orbit && got.escape) api.done();
    }
    function hhmm(s) { var m = Math.round(s / 60); return m < 120 ? m + ' minutes' : (m / 60).toFixed(1) + ' hours'; }
    function step(dt) {
      if (!ball || ball.done) return;
      /* an escaping ball slows down as it climbs, so speed time up the further out it gets */
      if (ball.E >= 0) warp = clamp(900 * Math.pow(Math.hypot(ball.x, ball.y) / (RE + HM), 1.5), 900, 40000);
      var sub = Math.ceil(dt * warp / 10), hdt = dt * warp / sub;
      for (var i = 0; i < sub; i++) {
        var r = Math.hypot(ball.x, ball.y), a = -GM / (r * r * r);
        ball.vx += a * ball.x * hdt; ball.vy += a * ball.y * hdt; ball.x += ball.vx * hdt; ball.y += ball.vy * hdt; ball.t += hdt;
        var ang = Math.atan2(ball.x, ball.y); if (ang < 0) ang += Math.PI * 2;
        if (ball.t > 60 && ball.ang > Math.PI * 1.5 && ang < Math.PI * 0.5) { ball.lapT = ball.t; }
        ball.ang = ang;
        r = Math.hypot(ball.x, ball.y);
        if (r <= RE) { var arc = Math.atan2(ball.x, ball.y); if (arc < 0) arc += Math.PI * 2; finish('crash', n0(arc * RE) + ' km away, after ' + hhmm(ball.t) + '.'); break; }
        if (ball.lapT) { finish(Math.abs(ball.v0 - Math.sqrt(GM / (RE + HM))) < 0.12 ? 'orbit' : 'ellipse', hhmm(ball.lapT)); break; }
        if (ball.E >= 0 && r > RE * 6) { finish('escape'); break; }
      }
      if (!ball.done || ball.pts.length < 2000) ball.pts.push([ball.x, ball.y]);
    }
    var cnv = stageCanvas('sci-canvas cn-canvas', 'The Earth seen from space with a very tall mountain on top and a cannon on its peak. Cannonballs fired slowly fall back to the ground; faster ones land further away; at about 7.7 kilometres a second a ball circles the whole Earth without landing; even faster ones fly away for good.',
      function (W) { return W < 560 ? 360 : 400; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      if (reduce && !dt) { for (var k0 = 0; k0 < 400 && ball && !ball.done; k0++) step(0.05); } else step(dt);
      x.clearRect(0, 0, W, H);
      x.fillStyle = dk ? '#04050e' : '#0b1030'; x.fillRect(0, 0, W, H);
      for (var s = 0; s < 70; s++) { x.fillStyle = 'rgba(255,255,255,' + (0.25 + (s % 5) * 0.12) + ')'; x.fillRect((s * 97) % W, (s * 57) % H, 1.4, 1.4); }
      /* zoom out far enough to show the biggest path so far */
      var far = RE * 1.5; trails.concat(ball ? [ball] : []).forEach(function (b) { b.pts.forEach(function (p) { var r = Math.hypot(p[0], p[1]); if (r > far) far = r; }); });
      var cx = W / 2, cy = H / 2 + 12, sc = Math.min(W, H) * 0.45 / Math.min(far, RE * 7);
      var g = x.createRadialGradient(cx - RE * sc * 0.3, cy - RE * sc * 0.3, RE * sc * 0.1, cx, cy, RE * sc);
      g.addColorStop(0, '#5aa0e6'); g.addColorStop(0.6, '#2b6cb0'); g.addColorStop(1, '#173a6b'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, RE * sc, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(110,170,90,.85)'; [[0.3, -0.4, 0.35], [-0.45, 0.1, 0.3], [0.1, 0.45, 0.28]].forEach(function (q) { x.beginPath(); x.ellipse(cx + q[0] * RE * sc, cy + q[1] * RE * sc, q[2] * RE * sc, q[2] * RE * sc * 0.6, q[0], 0, Math.PI * 2); x.fill(); });
      x.strokeStyle = 'rgba(140,200,255,.35)'; x.lineWidth = Math.max(2, 100 * sc); x.beginPath(); x.arc(cx, cy, (RE + 50) * sc, 0, Math.PI * 2); x.stroke();
      /* the mountain and the cannon */
      x.fillStyle = '#8b7a66'; x.beginPath(); x.moveTo(cx - 34, cy - RE * sc + 6); x.lineTo(cx, cy - (RE + HM) * sc); x.lineTo(cx + 34, cy - RE * sc + 6); x.closePath(); x.fill();
      x.fillStyle = '#f4f1de'; x.beginPath(); x.moveTo(cx - 7, cy - (RE + HM) * sc + 9); x.lineTo(cx, cy - (RE + HM) * sc); x.lineTo(cx + 7, cy - (RE + HM) * sc + 9); x.closePath(); x.fill();
      x.fillStyle = '#2d2d2d'; x.fillRect(cx - 4, cy - (RE + HM) * sc - 5, 16, 5);
      function path(b, a) { x.strokeStyle = a; x.lineWidth = 2; x.beginPath(); b.pts.forEach(function (p, i) { var X = cx + p[0] * sc, Y = cy - p[1] * sc; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.stroke(); }
      trails.forEach(function (b, i) { path(b, 'rgba(255,211,107,' + (0.2 + 0.12 * i) + ')'); });
      if (ball) { path(ball, '#ffd36b'); var last = ball.pts[ball.pts.length - 1]; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + last[0] * sc, cy - last[1] * sc, 3.5, 0, Math.PI * 2); x.fill(); }
      var fs = W < 560 ? 10 : 11;
      label(x, 'Mountain above the air (' + HM + ' km high, not to scale)', 10, 18, 'rgba(236,234,255,.8)', 'left', fs);
      label(x, 'Time sped up about ' + n0(warp) + ' times', 10, H - 10, 'rgba(236,234,255,.6)', 'left', fs);
      if (ball) label(x, 'Speed ' + ball.v0.toFixed(1) + ' km/s', W - 10, H - 10, '#ffd36b', 'right', fs);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls cn-ctl' }, [h('label', { class: 'field' }, [h('span', {}, ['🚀 Launch speed: ', vVal]), vIn]), btn('💥 Fire!', fire, 'primary')]));
    root.appendChild(h('div', { class: 'btns cn-pre' }, [['🏏 3 km/s', 3], ['✈️ 6 km/s', 6], ['🛰️ 7.7 km/s', 7.7], ['🪐 9.5 km/s', 9.5], ['🚀 11.5 km/s', 11.5]].map(function (p) { return btn(p[0], function () { v = p[1]; vIn.value = String(v); vVal.textContent = v.toFixed(1) + ' km/s'; fire(); }, 'sm'); })));
    root.appendChild(out);
  };

  /* ======================= PHYSICS 2. Why the sky is blue ======================= */
  M.sky = function (root, api) {
    var elev = 60, air = true, phot = [], acc = 0, got = {}, W0 = 0;
    var BANDS = [[410, [150, 90, 255]], [460, [70, 120, 255]], [530, [70, 210, 110]], [580, [250, 225, 70]], [610, [255, 160, 60]], [680, [240, 60, 50]]];
    var K0 = 0.0026;
    /* sky colours at the top (ZEN) and near the horizon (HOR), and the colour of the sun's disc, from high sun to sunset */
    var ZEN = [[0, [52, 118, 222]], [0.5, [72, 136, 222]], [0.85, [62, 88, 168]], [1, [44, 58, 128]]];
    var HOR = [[0, [168, 206, 246]], [0.4, [200, 216, 236]], [0.72, [246, 204, 152]], [1, [250, 128, 62]]];
    var SUNC = [[0, [255, 252, 238]], [0.4, [255, 242, 196]], [0.72, [255, 204, 112]], [1, [255, 122, 58]]];
    function lerp3(a, b, f) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * f; }); }
    function pal(st, f) { for (var i = 1; i < st.length; i++) if (f <= st[i][0]) return lerp3(st[i - 1][1], st[i][1], (f - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return st[st.length - 1][1]; }
    function rgb(c, m) { return 'rgb(' + c.map(function (v) { return Math.round(clamp(v * (m || 1), 0, 255)); }).join(',') + ')'; }
    function kOf(l) { return K0 * Math.pow(450 / l, 4); }
    var eIn = slider(2, 90, 60, 'Height of the sun in the sky (degrees)'), eVal = h('b');
    eIn.addEventListener('input', function () { elev = +eIn.value; ui(); });
    var airBtn = btn('', function () { air = !air; if (!air) got.noair = true; ui(); }, 'sm');
    var out = h('div', { class: 'narr', 'aria-live': 'polite' });
    var bars = h('div', { class: 'sk-bars' });
    function mix(scat, path) {
      var r = 0, g = 0, b = 0, tot = 0;
      BANDS.forEach(function (bd) { var k = kOf(bd[0]), w = scat ? k * Math.exp(-k * path * 0.55) : Math.exp(-k * path); r += bd[1][0] * w; g += bd[1][1] * w; b += bd[1][2] * w; tot += w; });
      return [r / tot, g / tot, b / tot];
    }
    function pathLen() { var s = Math.sin(elev * Math.PI / 180); return 110 / Math.max(0.03, s + 0.025); }
    function ui() {
      eVal.textContent = elev + '°' + (elev > 70 ? ' (midday)' : elev < 8 ? ' (sunset)' : '');
      airBtn.textContent = air ? '🌕 Take away the air (like the Moon)' : '🌍 Put the air back'; airBtn.classList.toggle('primary', !air);
      if (elev >= 50 && air) got.noon = true; if (elev <= 6 && air) got.sunset = true;
      if (got.noon && got.sunset && got.noair) api.done();
      var P = pathLen(), html = '';
      bars.innerHTML = '';
      BANDS.forEach(function (bd) {
        var k = kOf(bd[0]), keep = air ? Math.exp(-k * P) : 1, sc = air ? 1 - Math.exp(-k * 110) : 0;
        bars.appendChild(h('div', { class: 'sk-b' }, [h('span', { style: 'background:rgb(' + bd[1].join(',') + ')' }), h('i', { style: 'height:' + Math.round(keep * 100) + '%;background:rgb(' + bd[1].join(',') + ')' }), h('em', { style: 'height:' + Math.min(100, Math.round(sc * 100 / 0.3 * 0.9)) + '%;background:rgb(' + bd[1].join(',') + ')' })]));
      });
      if (!air) html = '🌕 <b>No air, no blue.</b> With nothing to bounce the light around, the sky is black even in the day, and the Sun is a white disc. That is exactly what astronauts on the Moon saw.';
      else if (elev > 35) html = '☀️ <b>Midday.</b> Sunlight is a mix of all colours. Air molecules are tiny, and they bounce short waves (blue and violet) around far more than long ones (red): about 5 times more for blue than red. That scattered blue light comes at you from every part of the sky, so the whole sky looks blue.';
      else if (elev > 10) html = '🌤️ <b>Afternoon.</b> The sunlight now crosses more air on its way to you, so more of its blue is scattered away before it arrives. The Sun starts to look yellow.';
      else html = '🌇 <b>Sunset.</b> Near the horizon the light crosses up to about 40 times more air. Almost all the blue is scattered out of the direct beam on the way, so what is left, and what reaches your eyes, is orange and red.';
      out.innerHTML = html;
      cnv.kick();
    }
    var cnv = stageCanvas('sci-canvas sk-canvas', 'A person standing on the ground under the sky. Sunlight, drawn as coloured specks, comes down through a layer of air. Blue specks bounce off in all directions far more often than red ones, filling the sky with blue. When the sun is low, its light crosses much more air, loses its blue, and looks orange and red.',
      function (W) { return W < 560 ? 300 : 330; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), ground = H - 44, top = ground - 150, ox = W * 0.32, oy = ground - 4;
      if (W !== W0) { W0 = W; phot = []; }
      var e = elev * Math.PI / 180, P = pathLen(), sunR = Math.min(W * 0.62, H * 0.85), sx = ox + Math.cos(e) * sunR, sy = oy - Math.sin(e) * sunR;
      sx = Math.min(sx, W - 20); if (sy < 22) sy = 22;
      /* tt runs from 0 (sun high, short path through the air) to 1 (sun on the horizon, about 13 times the path) */
      var tt = clamp(Math.log(P / 110) / Math.log(13), 0, 1), dim = dk ? 0.84 : 1;
      var gr = x.createLinearGradient(0, 0, 0, ground);
      if (air) { var zc = pal(ZEN, tt), hc = pal(HOR, tt); gr.addColorStop(0, rgb(zc, dim)); gr.addColorStop(0.6, rgb(lerp3(zc, hc, 0.4), dim)); gr.addColorStop(1, rgb(hc, dim)); }
      else { gr.addColorStop(0, '#000'); gr.addColorStop(1, '#05060c'); }
      x.fillStyle = gr; x.fillRect(0, 0, W, ground);
      if (air && tt > 0.55) { var gl = x.createRadialGradient(sx, sy, 10, sx, sy, W * 0.55), ga = (tt - 0.55) / 0.45; gl.addColorStop(0, 'rgba(255,150,70,' + (0.55 * ga).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(255,120,60,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, ground); }
      if (!air) for (var s = 0; s < 60; s++) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect((s * 131) % W, (s * 71) % ground, 1.3, 1.3); }
      /* the air layer */
      if (air) { x.strokeStyle = 'rgba(255,255,255,.35)'; x.setLineDash([4, 6]); x.beginPath(); x.moveTo(0, top); x.lineTo(W, top); x.stroke(); x.setLineDash([]); label(x, 'top of the air', W - 8, top - 6, 'rgba(255,255,255,.75)', 'right', 10); }
      /* the sun, coloured by what survives the trip */
      var sunCol = air ? rgb(pal(SUNC, tt)) : '#fff';
      x.fillStyle = sunCol; x.globalAlpha = 0.25; x.beginPath(); x.arc(sx, sy, 34, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(sx, sy, 17, 0, Math.PI * 2); x.fill();
      /* light specks: from the sun towards the person; in the air some bounce away (blue far more often) */
      if (!reduce) {
        acc += dt * 60;
        while (acc > 1) { acc -= 1; var bd = BANDS[Math.floor(Math.random() * BANDS.length)], jit = (Math.random() - 0.5) * 30; phot.push({ x: sx + jit * Math.sin(e), y: sy + jit * Math.cos(e), dx: ox - sx, dy: oy - sy, b: bd, sc: false, life: 0 }); }
        if (phot.length > 400) phot.splice(0, phot.length - 400);
        var ent = sy < top ? (top - sy) / Math.max(1, oy - sy) : 0, enx = sx + (ox - sx) * ent, eny = sy + (oy - sy) * ent, scale = P / Math.max(30, Math.hypot(ox - enx, oy - eny));
        for (var i = phot.length - 1; i >= 0; i--) {
          var p = phot[i], L = Math.hypot(p.dx, p.dy), stp = 240 * dt;
          p.x += p.dx / L * stp; p.y += p.dy / L * stp; p.life += dt;
          if (air && !p.sc && p.y > top && Math.random() < kOf(p.b[0]) * stp * scale) { p.sc = true; var a = Math.random() * Math.PI * 2; p.dx = Math.cos(a); p.dy = Math.sin(a); }
          if (p.y > ground || p.x < -10 || p.x > W + 10 || p.y < -10 || p.life > 4 || Math.hypot(p.x - ox, p.y - oy) < 6) { phot.splice(i, 1); continue; }
          x.fillStyle = 'rgb(' + p.b[1].join(',') + ')'; x.globalAlpha = p.sc ? 0.75 : 0.9; x.beginPath(); x.arc(p.x, p.y, p.sc ? 2.2 : 1.8, 0, Math.PI * 2); x.fill();
        }
        x.globalAlpha = 1;
      }
      /* ground and the person */
      x.fillStyle = dk ? '#1c2a1c' : '#3f6b35'; x.fillRect(0, ground, W, H - ground);
      x.font = '30px ' + EMO; x.textAlign = 'center'; x.fillText('🧍', ox, oy + 4);
      label(x, air ? 'Path through the air: ' + (P / 110).toFixed(1) + '× the midday path' : 'No air at all', 10, H - 16, '#fff', 'left', W < 560 ? 10 : 11);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls sk-ctl' }, [h('label', { class: 'field' }, [h('span', {}, ['☀️ Height of the sun: ', eVal]), eIn]), airBtn]));
    root.appendChild(h('div', { class: 'btns sk-pre' }, [btn('☀️ Midday', function () { elev = 75; eIn.value = '75'; ui(); }, 'sm'), btn('🌤️ Afternoon', function () { elev = 20; eIn.value = '20'; ui(); }, 'sm'), btn('🌇 Sunset', function () { elev = 3; eIn.value = '3'; ui(); }, 'sm')]));
    root.appendChild(h('div', { class: 'sk-chart' }, [h('div', { class: 'sk-legend' }, [h('b', {}, ['Colours left in the sunlight that reaches you']), h('span', { class: 'muted' }, ['Solid bars: the direct beam. Faint bars: how much of each colour the air scatters across the sky.'])]), bars]));
    root.appendChild(out);
    ui();
  };

  /* ======================= MATHS 1. The Monty Hall puzzle ======================= */
  M.monty = function (root, api) {
    var N = 3, car = 0, pick = -1, opened = [], phase = 'pick', stats = { stay: [0, 0], swap: [0, 0] }, manual = { stay: 0, swap: 0 }, autoRan = {};
    var doorsEl = h('div', { class: 'mh-doors' }), out = h('div', { class: 'narr', 'aria-live': 'polite' }), statEl = h('div', { class: 'mh-stats' }), acts = h('div', { class: 'btns mh-acts' });
    var sizeSw = h('div', { class: 'mode-switch', role: 'group', 'aria-label': 'Number of doors' });
    function setN(n) { N = n; reset(); drawSize(); }
    function drawSize() { sizeSw.innerHTML = ''; [3, 10, 100].forEach(function (n) { sizeSw.appendChild(h('button', { type: 'button', class: N === n ? 'on' : '', 'aria-pressed': N === n ? 'true' : 'false', onclick: function () { setN(n); } }, [n + ' doors'])); }); }
    function reset() { car = Math.floor(Math.random() * N); pick = -1; opened = []; phase = 'pick'; draw(); }
    function choose(i) {
      if (phase === 'pick') {
        pick = i; phase = 'decide';
        var keep = i === car ? (function () { var o; do { o = Math.floor(Math.random() * N); } while (o === i); return o; })() : car;
        opened = []; for (var d = 0; d < N; d++) if (d !== i && d !== keep) opened.push(d);
        draw();
      }
    }
    function decide(swap) {
      if (phase !== 'decide') return;
      if (swap) { for (var d = 0; d < N; d++) if (d !== pick && opened.indexOf(d) < 0) { pick = d; break; } }
      var win = pick === car, k = swap ? 'swap' : 'stay';
      stats[k][0]++; if (win) stats[k][1]++; manual[k]++;
      phase = 'done'; draw(win, swap);
      if (window.SFX) window.SFX.play(win ? 'right' : 'wrong');
      check();
    }
    function auto(swap) {
      var k = swap ? 'swap' : 'stay';
      for (var r = 0; r < 100; r++) { var c = Math.floor(Math.random() * N), p = Math.floor(Math.random() * N); stats[k][0]++; if ((p === c) !== swap) stats[k][1]++; }
      autoRan[k] = true; drawStats(); check();
      out.innerHTML = 'Played 100 quick rounds, always <b>' + (swap ? 'switching' : 'sticking') + '</b>. Look at the score below: ' + (swap ? 'switching wins about ' + Math.round((N - 1) / N * 100) + '% of the time.' : 'sticking only wins about ' + Math.round(100 / N) + '% of the time.');
    }
    function check() { if ((manual.stay && manual.swap) || (autoRan.stay && autoRan.swap)) api.done(); }
    function pct(a) { return a[0] ? Math.round(a[1] / a[0] * 100) + '%' : '–'; }
    function drawStats() {
      statEl.innerHTML = '';
      [['stay', '✋ Stick with your door'], ['swap', '🔁 Switch']].forEach(function (s) {
        var a = stats[s[0]];
        statEl.appendChild(h('div', { class: 'mh-stat' }, [h('span', {}, [s[1]]), h('b', {}, [pct(a)]), h('small', {}, [a[1] + ' wins in ' + a[0] + ' games']), h('div', { class: 'bar' }, [h('i', { style: 'width:' + (a[0] ? a[1] / a[0] * 100 : 0) + '%' })])]));
      });
    }
    function draw(win, swap) {
      doorsEl.className = 'mh-doors n' + N; doorsEl.innerHTML = '';
      for (var i = 0; i < N; i++) {
        var isOpen = opened.indexOf(i) >= 0 || phase === 'done', prize = i === car ? '🚗' : '🐐';
        var d = h('button', { type: 'button', class: 'mh-door' + (i === pick ? ' picked' : '') + (isOpen ? ' open' : '') + (phase === 'done' && i === car ? ' car' : ''), 'aria-label': 'Door ' + (i + 1) + (isOpen ? ', open: ' + (i === car ? 'car' : 'goat') : ''), 'data-sfx': 'off' }, [isOpen ? prize : (N > 10 ? '' : String(i + 1))]);
        d.addEventListener('click', (function (j) { return function () { if (window.SFX) window.SFX.play('pop'); choose(j); }; })(i));
        doorsEl.appendChild(d);
      }
      acts.innerHTML = '';
      if (phase === 'pick') out.innerHTML = 'Behind one door is a <b>car</b> 🚗, behind the others are <b>goats</b> 🐐. <b>Pick a door.</b>';
      else if (phase === 'decide') {
        out.innerHTML = 'You picked door ' + (pick + 1) + '. The host, who <b>knows</b> where the car is, opens ' + (N === 3 ? 'another door' : 'all the other doors but one') + ' to show ' + (N === 3 ? 'a goat' : (N - 2) + ' goats') + '. <b>Do you stick, or switch to the last closed door?</b>';
        acts.appendChild(btn('✋ Stick with door ' + (pick + 1), function () { decide(false); }, 'sm')); acts.appendChild(btn('🔁 Switch', function () { decide(true); }, 'sm primary'));
      } else {
        out.innerHTML = (win ? '🎉 <b>You won the car</b>' : '🐐 <b>A goat</b>') + ' by ' + (swap ? 'switching' : 'sticking') + '. ' + 'Your first pick had a 1 in ' + N + ' chance. The host never opens the car door, so all the other ' + (N - 1) + ' in ' + N + ' chance piles onto the one door he leaves shut. <b>Switching wins ' + (N - 1) + ' times out of ' + N + '.</b>';
        acts.appendChild(btn('▶ Play again', reset, 'sm primary'));
      }
      drawStats();
    }
    root.appendChild(h('div', { class: 'controls mh-top' }, [sizeSw]));
    root.appendChild(doorsEl); root.appendChild(acts); root.appendChild(out); root.appendChild(statEl);
    root.appendChild(h('div', { class: 'btns mh-auto' }, [btn('⚡ 100 rounds, always stick', function () { auto(false); }, 'sm'), btn('⚡ 100 rounds, always switch', function () { auto(true); }, 'sm')]));
    drawSize(); reset();
  };

  /* ======================= MATHS 2. The sunflower's golden angle ======================= */
  M.sunflower = function (root, api) {
    var GOLD = 137.50776, ang = GOLD, n = 400, grow = 0, spir = 0, tried = {}, W0 = 0;
    var aIn = slider(9000, 18000, Math.round(GOLD * 100), 'Turn between seeds (degrees)'), aVal = h('b');
    aIn.addEventListener('input', function () { ang = +aIn.value / 100; tried[Math.abs(ang - GOLD) < 0.05 ? 'gold' : 'other'] = true; ui(); });
    var nIn = slider(30, 800, 400, 'Number of seeds'), nVal = h('b');
    nIn.addEventListener('input', function () { n = +nIn.value; ui(); });
    var out = h('div', { class: 'narr', 'aria-live': 'polite' });
    var spSw = h('div', { class: 'mode-switch', role: 'group', 'aria-label': 'Colour the spirals' });
    function drawSp() { spSw.innerHTML = ''; [[0, 'No colours'], [21, '21 spirals'], [34, '34 spirals'], [55, '55 spirals']].forEach(function (s) { spSw.appendChild(h('button', { type: 'button', class: spir === s[0] ? 'on' : '', onclick: function () { spir = s[0]; if (s[0]) tried.spiral = true; drawSp(); ui(); } }, [s[1]])); }); }
    function simple(a) { var L = [[90, 'a quarter', '4th', 4], [120, 'a third', '3rd', 3], [180, 'a half', '2nd', 2], [144, 'two fifths', '5th', 5]]; for (var i = 0; i < L.length; i++) if (Math.abs(a - L[i][0]) < 0.3) return [L[i][1], L[i][2], L[i][3]]; return null; }
    function setA(a) { ang = a; aIn.value = String(Math.round(a * 100)); tried[Math.abs(a - GOLD) < 0.05 ? 'gold' : 'other'] = true; grow = 0; ui(); }
    function ui() {
      aVal.textContent = ang.toFixed(2) + '°'; nVal.textContent = n;
      var frac = ang / 360, s;
      if (Math.abs(ang - GOLD) < 0.05) s = '🌻 <b>The golden angle, 137.5°.</b> Each new seed turns 137.5° from the last, an awkward fraction of a turn that never repeats, so no two seeds ever line up and the head packs evenly with no gaps. Colour the spirals: you will count 21, 34 or 55 of them, all Fibonacci numbers.';
      else if (simple(ang)) { var sf = simple(ang); s = '📐 <b>' + ang.toFixed(0) + '° is a simple fraction of a turn</b> (' + sf[0] + '), so every ' + sf[1] + ' seed lands in the same direction again. The seeds line up in ' + sf[2] + ' straight spokes with big empty gaps between them: wasted space.'; }
      else if (Math.abs(ang - GOLD) < 1.5) s = '🤏 <b>Almost golden, but not quite.</b> Even a tiny change makes the seeds drift into spokes with gaps. Real sunflowers stay very close to the golden angle.';
      else s = 'Each new seed turns <b>' + ang.toFixed(1) + '°</b> from the one before. Look for gaps and spokes, then compare with the golden angle.';
      out.innerHTML = s;
      if (tried.gold && tried.other && tried.spiral) api.done();
      cnv.kick();
    }
    var cnv = stageCanvas('sci-canvas sf-canvas', 'Seeds in a sunflower head. Each new seed is placed a fixed turn from the one before, further out each time. At the golden angle of 137.5 degrees they pack evenly in crossing spirals; at simple angles they form straight spokes with gaps.',
      function (W) { return W < 560 ? 330 : 360; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      if (W !== W0) { W0 = W; grow = 0; }
      grow = reduce ? 1 : Math.min(1, grow + dt * 0.6);
      x.clearRect(0, 0, W, H);
      var cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.5 - 52, m = Math.max(1, Math.floor(n * (0.25 + 0.75 * grow))), cc = R / Math.sqrt(n), a = ang * Math.PI / 180;
      /* yellow petals round the head (34 of them, another Fibonacci number) */
      for (var q = 0; q < 34; q++) {
        var pa = q / 34 * Math.PI * 2 + (q % 2) * 0.09, pr = R + 12 + (q % 2 ? 14 : 20) * (0.6 + 0.4 * grow);
        x.save(); x.translate(cx + Math.cos(pa) * pr, cy + Math.sin(pa) * pr); x.rotate(pa);
        x.fillStyle = q % 2 ? (dk ? '#c98f12' : '#f2b705') : (dk ? '#e0a81a' : '#ffcd29');
        x.beginPath(); x.ellipse(0, 0, 21 * (0.6 + 0.4 * grow), 7.5, 0, 0, Math.PI * 2); x.fill(); x.restore();
      }
      x.fillStyle = dk ? '#2a1d0c' : '#f6e7c4'; x.beginPath(); x.arc(cx, cy, R + 12, 0, Math.PI * 2); x.fill();
      var COLS = ['#e8590c', '#f59f00', '#d6336c', '#7048e8', '#1c7ed6', '#0ca678', '#74b816'];
      var size = Math.max(1.6, cc * 0.42);
      for (var i = 1; i <= m; i++) {
        var r = cc * Math.sqrt(i), th = i * a, px = cx + r * Math.cos(th), py = cy + r * Math.sin(th);
        x.fillStyle = spir ? COLS[i % spir % COLS.length] : (dk ? 'rgb(' + (110 + (i % 7) * 6) + ',72,26)' : 'rgb(' + (92 + (i % 7) * 6) + ',58,22)');
        if (spir && (i % spir) % 2) x.globalAlpha = 0.45;
        x.beginPath(); x.arc(px, py, size, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
      }
      label(x, 'Turn: ' + ang.toFixed(2) + '°', 10, 18, dk ? 'rgba(236,234,255,.8)' : 'rgba(30,30,60,.75)', 'left', W < 560 ? 10 : 11);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls sf-ctl' }, [h('label', { class: 'field' }, [h('span', {}, ['🔄 Turn between seeds: ', aVal]), aIn]), h('label', { class: 'field' }, [h('span', {}, ['🌰 Seeds: ', nVal]), nIn])]));
    root.appendChild(h('div', { class: 'btns sf-pre' }, [btn('🌻 Golden angle (137.5°)', function () { setA(GOLD); }, 'sm primary'), btn('137.0°', function () { setA(137); }, 'sm'), btn('120° (a third)', function () { setA(120); }, 'sm'), btn('90° (a quarter)', function () { setA(90); }, 'sm'), btn('144° (two fifths)', function () { setA(144); }, 'sm')]));
    root.appendChild(h('div', { class: 'controls' }, [spSw]));
    root.appendChild(out);
    drawSp(); ui();
  };
})();
