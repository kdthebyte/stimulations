/* Simulation · living background (slow nebula gradient + grain + faint stars) and the glowing dot cursor */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var dark = false, accent = [106, 90, 205];

  function readTheme() {
    var cs = getComputedStyle(root);
    dark = (cs.getPropertyValue('color-scheme') || '').indexOf('dark') >= 0;
    var m = cs.getPropertyValue('--accent').trim().match(/^#([0-9a-f]{6})$/i);
    if (m) { var n = parseInt(m[1], 16); accent = [n >> 16, (n >> 8) & 255, n & 255]; }
    root.classList.toggle('is-dark', dark);
  }
  readTheme();
  window.simIsDark = function () { return dark; };
  function themeChanged() { readTheme(); paintGrain(); drawNebula(performance.now()); drawStars(performance.now()); }
  new MutationObserver(themeChanged).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeChanged);

  /* ---------- nebula: drawn tiny, stretched by CSS, so it stays smooth and cheap ---------- */
  var nb = document.getElementById('nebula'), nx = nb.getContext('2d');
  var NW = 160, NH = 90;
  var DARK = { base: '#03040c', blobs: [
    ['#2a2f8a', '#0f4f62', '#3d2373'], ['#5a1f55', '#1f2a78', '#0b4555'], ['#145566', '#33236f', '#5e2458'],
    ['#1f2470', '#4a2066', '#124a5c'], ['#402070', '#122f70', '#1d5f6a']
  ] };
  var LIGHT = { base: '#fdfdff', blobs: [
    ['#e9edfc', '#f3ecfa', '#e6f3f4'], ['#f6eef7', '#e8eefc', '#f1f0ff'], ['#e5f2f6', '#f4effb', '#eef0fd'],
    ['#efeefe', '#e7f1fb', '#f8f0f4'], ['#f2f5ff', '#ece8fb', '#e9f5f1']
  ] };
  var orbit = [
    [0.18, 0.22, 0.20, 0.16, 0.62, 0.031, 0.024, 0.0], [0.82, 0.30, 0.18, 0.22, 0.58, 0.022, 0.029, 1.7],
    [0.55, 0.78, 0.25, 0.14, 0.66, 0.027, 0.019, 3.1], [0.10, 0.85, 0.16, 0.18, 0.50, 0.019, 0.033, 4.4],
    [0.62, 0.45, 0.22, 0.20, 0.45, 0.035, 0.021, 5.6]
  ];
  function hex(c) { var n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  var PAL = { dark: DARK.blobs.map(function (b) { return b.map(hex); }), light: LIGHT.blobs.map(function (b) { return b.map(hex); }) };
  function mixColor(cols, t) {
    var n = cols.length, f = ((t % n) + n) % n, i = Math.floor(f), k = f - i, a = cols[i], b = cols[(i + 1) % n];
    k = (1 - Math.cos(k * Math.PI)) / 2;
    return [Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), Math.round(a[2] + (b[2] - a[2]) * k)];
  }
  function sizeNebula() {
    NW = innerWidth < 700 ? 110 : 160;
    NH = Math.max(60, Math.round(NW * innerHeight / Math.max(1, innerWidth)));
    nb.width = NW; nb.height = NH;
  }
  function drawNebula(now) {
    var t = now / 1000, set = dark ? DARK : LIGHT, pal = dark ? PAL.dark : PAL.light;
    nx.globalCompositeOperation = 'source-over';
    nx.fillStyle = set.base; nx.fillRect(0, 0, NW, NH);
    nx.globalCompositeOperation = dark ? 'screen' : 'source-over';
    var S = Math.max(NW, NH);
    for (var i = 0; i < orbit.length; i++) {
      var o = orbit[i];
      var x = (o[0] + o[2] * Math.sin(t * o[5] + o[7])) * NW;
      var y = (o[1] + o[3] * Math.cos(t * o[6] + o[7] * 1.3)) * NH;
      var r = o[4] * S * (1 + 0.12 * Math.sin(t * 0.05 + i));
      var c = mixColor(pal[i], t / 38 + i * 0.7);
      var g = nx.createRadialGradient(x, y, 0, x, y, r);
      var a = dark ? 0.5 : 0.95;
      g.addColorStop(0, 'rgba(' + c + ',' + a + ')');
      g.addColorStop(0.55, 'rgba(' + c + ',' + (a * 0.45) + ')');
      g.addColorStop(1, 'rgba(' + c + ',0)');
      nx.fillStyle = g; nx.fillRect(0, 0, NW, NH);
    }
    nx.globalCompositeOperation = 'source-over';
  }

  /* ---------- grain: one small noise tile, repeated ---------- */
  var grain = document.getElementById('grain');
  function paintGrain() {
    var c = document.createElement('canvas'), S = 160; c.width = c.height = S;
    var x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, v = dark ? 255 : 0, max = dark ? 30 : 22;
    for (var i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = Math.random() * max; }
    x.putImageData(img, 0, 0);
    try { grain.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')'; } catch (e) {}
  }
  paintGrain();

  /* ---------- a few faint stars (dark theme only) ---------- */
  var sc = document.getElementById('stars'), sx = sc.getContext('2d'), stars = [], W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
  function sizeStars() {
    W = innerWidth; H = innerHeight;
    sc.width = W * DPR; sc.height = H * DPR; sx.setTransform(DPR, 0, 0, DPR, 0, 0);
    stars = [];
    var n = Math.min(90, Math.round(W * H / 16000));
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 0.9 + 0.25, p: Math.random() * 6.28, s: Math.random() * 0.5 + 0.2 });
  }
  function drawStars(t) {
    sx.clearRect(0, 0, W, H);
    if (!dark) return;
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i], a = 0.18 + 0.42 * (0.5 + 0.5 * Math.sin(s.p + t * 0.0007 * s.s));
      sx.fillStyle = 'rgba(236,234,255,' + a.toFixed(3) + ')';
      sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
    }
  }

  function resize() { sizeNebula(); sizeStars(); sizeTrail(); drawNebula(performance.now()); drawStars(performance.now()); }

  /* ---------- glowing dot cursor + a few micro particles ---------- */
  var tc = document.getElementById('trail'), tx = tc.getContext('2d');
  function sizeTrail() { tc.width = innerWidth * DPR; tc.height = innerHeight * DPR; tx.setTransform(DPR, 0, 0, DPR, 0, 0); }
  var useDot = !reduce && matchMedia('(pointer: fine)').matches && matchMedia('(hover: hover)').matches;
  var dot, halo, mx = -100, my = -100, hx = -100, hy = -100, shown = false, parts = [], travel = 0, lastX = null, lastY = null, cursorAwake = false;
  if (useDot) {
    halo = document.createElement('div'); halo.className = 'cursor-halo'; halo.setAttribute('aria-hidden', 'true');
    dot = document.createElement('div'); dot.className = 'cursor-dot'; dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(halo); document.body.appendChild(dot);
    root.classList.add('dot-cursor');
    var HOVER = 'a, button, select, label, summary, input, textarea, [role="button"], .spot, .toggle, .opt';
    addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (!shown) { shown = true; hx = mx; hy = my; lastX = mx; lastY = my; dot.classList.add('on'); halo.classList.add('on'); }
      var t = e.target && e.target.closest ? e.target.closest(HOVER) : null;
      halo.classList.toggle('hover', !!t); dot.classList.toggle('hover', !!t);
      if (lastX !== null) {
        var dx = mx - lastX, dy = my - lastY, dist = Math.sqrt(dx * dx + dy * dy);
        travel += dist;
        if (travel > 34 && parts.length < 10) {
          travel = 0;
          var ang = Math.random() * 6.283, sp = 0.05 + Math.random() * 0.18;
          parts.push({ x: mx + (Math.random() - 0.5) * 6, y: my + (Math.random() - 0.5) * 6, vx: Math.cos(ang) * sp - dx * 0.004, vy: Math.sin(ang) * sp - dy * 0.004 - 0.05, life: 1, r: 0.7 + Math.random() * 1.1 });
        }
      }
      lastX = mx; lastY = my;
      wake();
    }, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { shown = false; dot.classList.remove('on'); halo.classList.remove('on'); lastX = null; });
    addEventListener('pointerdown', function () { dot.classList.add('press'); halo.classList.add('press'); });
    addEventListener('pointerup', function () { dot.classList.remove('press'); halo.classList.remove('press'); });
  }
  function wake() { if (!cursorAwake) { cursorAwake = true; prevC = performance.now(); requestAnimationFrame(cursorFrame); } }
  var prevC = 0;
  function cursorFrame(t) {
    var dt = Math.min(50, t - prevC); prevC = t;
    var k = 1 - Math.pow(1 - 0.2, dt / 16.7);
    hx += (mx - hx) * k; hy += (my - hy) * k;
    halo.style.transform = 'translate3d(' + hx.toFixed(1) + 'px,' + hy.toFixed(1) + 'px,0)';
    tx.clearRect(0, 0, innerWidth, innerHeight);
    var c = dark ? '226,222,255' : accent.join(',');
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.life -= dt / 1100;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.x += p.vx * dt / 16.7; p.y += p.vy * dt / 16.7; p.vx *= 0.985; p.vy *= 0.985;
      var a = p.life * (dark ? 0.85 : 0.7);
      tx.fillStyle = 'rgba(' + c + ',' + (a * 0.18).toFixed(3) + ')';
      tx.beginPath(); tx.arc(p.x, p.y, p.r * 3.2, 0, 6.283); tx.fill();
      tx.fillStyle = 'rgba(' + c + ',' + a.toFixed(3) + ')';
      tx.beginPath(); tx.arc(p.x, p.y, p.r, 0, 6.283); tx.fill();
    }
    var settled = Math.abs(mx - hx) < 0.3 && Math.abs(my - hy) < 0.3;
    if (parts.length || !settled) requestAnimationFrame(cursorFrame);
    else { cursorAwake = false; tx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* ---------- background loop (about 20 fps; nothing runs while the tab is hidden) ---------- */
  resize();
  addEventListener('resize', resize);
  if (reduce) return;
  var last = 0;
  function bg(t) {
    if (t - last > 48) { last = t; drawNebula(t); if (dark) drawStars(t); }
    requestAnimationFrame(bg);
  }
  requestAnimationFrame(bg);
})();
