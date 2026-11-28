/* Simulation · calm universe background + pixel-outline cursor trail */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var starRGB = '235,232,255', accentRGB = '169,156,255', isDark = true;

  function readTheme() {
    var cs = getComputedStyle(root);
    starRGB = (cs.getPropertyValue('--star') || '235,232,255').trim();
    var a = cs.getPropertyValue('--accent').trim();
    var m = a.match(/^#([0-9a-f]{6})$/i);
    if (m) { var n = parseInt(m[1], 16); accentRGB = (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255); }
    isDark = (cs.getPropertyValue('color-scheme') || '').indexOf('dark') >= 0;
  }
  readTheme();
  new MutationObserver(function () { readTheme(); if (reduce) drawStars(0); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { readTheme(); });

  /* ---------- stars ---------- */
  var sc = document.getElementById('stars'), sx = sc.getContext('2d');
  var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2), stars = [], shoot = null, nextShoot = 6000;
  function size() {
    W = innerWidth; H = innerHeight;
    [sc, tc].forEach(function (c) { c.width = W * DPR; c.height = H * DPR; c.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0); });
    var n = Math.min(240, Math.round(W * H / 7000));
    stars = [];
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .25, p: Math.random() * 6.28, s: Math.random() * .6 + .2, d: Math.random() * .5 + .1 });
    if (reduce) drawStars(0);
  }
  function drawStars(t) {
    sx.clearRect(0, 0, W, H);
    var base = isDark ? 1 : .45;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduce) { s.y -= s.d * .06; s.x += s.d * .02; if (s.y < -2) { s.y = H + 2; s.x = Math.random() * W; } if (s.x > W + 2) s.x = -2; }
      var a = base * (.35 + .65 * (.5 + .5 * Math.sin(s.p + t * .0006 * s.s)));
      sx.fillStyle = 'rgba(' + starRGB + ',' + a.toFixed(3) + ')';
      sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
      if (s.r > 1.35 && isDark) { sx.fillStyle = 'rgba(' + starRGB + ',' + (a * .12).toFixed(3) + ')'; sx.beginPath(); sx.arc(s.x, s.y, s.r * 4, 0, 6.283); sx.fill(); }
    }
    if (!reduce && isDark) {
      if (!shoot && t > nextShoot) { shoot = { x: Math.random() * W * .7, y: Math.random() * H * .4, l: 0 }; nextShoot = t + 9000 + Math.random() * 9000; }
      if (shoot) {
        shoot.l += 1; var len = 90, k = shoot.l / 60;
        var x = shoot.x + shoot.l * 6, y = shoot.y + shoot.l * 2.4;
        var g = sx.createLinearGradient(x, y, x - len, y - len * .4);
        g.addColorStop(0, 'rgba(' + starRGB + ',' + (.7 * (1 - k)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + starRGB + ',0)');
        sx.strokeStyle = g; sx.lineWidth = 1.2; sx.beginPath(); sx.moveTo(x, y); sx.lineTo(x - len, y - len * .4); sx.stroke();
        if (shoot.l > 60) shoot = null;
      }
    }
  }

  /* ---------- cursor trail ---------- */
  var tc = document.getElementById('trail'), tx = tc.getContext('2d');
  var CELL = 14, cells = {}, active = false, cur = null, follow = null;
  var trailOn = !reduce && matchMedia('(pointer: fine)').matches;
  function addCell(x, y) {
    var cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), k = cx + ',' + cy;
    cells[k] = { x: cx * CELL, y: cy * CELL, life: 1 };
  }
  if (trailOn) {
    var last = null;
    addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var p = { x: e.clientX, y: e.clientY };
      if (last) {
        var dx = p.x - last.x, dy = p.y - last.y, steps = Math.min(30, Math.ceil(Math.hypot(dx, dy) / (CELL * .7)));
        for (var i = 1; i <= steps; i++) addCell(last.x + dx * i / steps, last.y + dy * i / steps);
      } else addCell(p.x, p.y);
      last = p; cur = p; if (!follow) follow = { x: p.x, y: p.y };
      active = true;
    }, { passive: true });
    document.addEventListener('mouseleave', function () { cur = null; last = null; });
  }
  function drawTrail(dt) {
    tx.clearRect(0, 0, W, H);
    var any = false;
    tx.lineWidth = 1;
    for (var k in cells) {
      var c = cells[k];
      c.life -= dt / 650;
      if (c.life <= 0) { delete cells[k]; continue; }
      any = true;
      tx.strokeStyle = 'rgba(' + accentRGB + ',' + (c.life * .5).toFixed(3) + ')';
      var inset = (1 - c.life) * 3;
      tx.strokeRect(c.x + .5 + inset, c.y + .5 + inset, CELL - 1 - inset * 2, CELL - 1 - inset * 2);
    }
    if (cur && follow) {
      follow.x += (cur.x - follow.x) * .18; follow.y += (cur.y - follow.y) * .18;
      var fx = Math.round(follow.x / CELL) * CELL - CELL * 1.5, fy = Math.round(follow.y / CELL) * CELL - CELL * 1.5;
      tx.strokeStyle = 'rgba(' + accentRGB + ',.55)';
      tx.lineWidth = 1.5;
      var L = CELL * 3, q = 7;
      tx.beginPath();
      tx.moveTo(fx, fy + q); tx.lineTo(fx, fy); tx.lineTo(fx + q, fy);
      tx.moveTo(fx + L - q, fy); tx.lineTo(fx + L, fy); tx.lineTo(fx + L, fy + q);
      tx.moveTo(fx + L, fy + L - q); tx.lineTo(fx + L, fy + L); tx.lineTo(fx + L - q, fy + L);
      tx.moveTo(fx + q, fy + L); tx.lineTo(fx, fy + L); tx.lineTo(fx, fy + L - q);
      tx.stroke();
      any = true;
    }
    active = any;
  }

  /* ---------- loop (about 30 fps, pauses when hidden) ---------- */
  size(); addEventListener('resize', size);
  if (reduce) return;
  var prev = 0, acc = 0;
  function frame(t) {
    var dt = Math.min(100, t - prev); prev = t; acc += dt;
    if (acc >= 33) { drawStars(t); if (trailOn && (active || cur)) drawTrail(acc); acc = 0; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
