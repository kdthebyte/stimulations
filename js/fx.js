/* Simulation · living background and the glowing dot cursor.
   Background: a slowly changing gradient with soft radial lights and a waving shimmer of tiny lights,
   drawn by a small WebGL shader (falls back to a simple canvas gradient when WebGL is missing). */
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
  function themeChanged() { readTheme(); paintGrain(); drawBg(performance.now(), true); }
  new MutationObserver(themeChanged).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeChanged);

  /* ---------- background ---------- */
  var nb = document.getElementById('nebula');
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var gl = null, prog = null, U = {};
  var t0 = performance.now();

  var VS = 'attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes; uniform float uTime; uniform float uDark; uniform float uPx;',
    'float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
    'vec2 h22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }',
    'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);',
    '  return mix(mix(h12(i), h12(i + vec2(1., 0.)), f.x), mix(h12(i + vec2(0., 1.)), h12(i + vec2(1., 1.)), f.x), f.y); }',
    'float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + vec2(17.1, 9.2); a *= .5; } return s; }',
    'vec3 cyc(vec3 a, vec3 b, vec3 c, float t){ float k = fract(t) * 3.; vec3 r = mix(a, b, smoothstep(0., 1., k)); r = mix(r, c, smoothstep(1., 2., k)); return mix(r, a, smoothstep(2., 3., k)); }',
    'void main(){',
    '  vec2 frag = gl_FragCoord.xy; vec2 css = frag / uPx;',
    '  vec2 uv = frag / uRes; float asp = uRes.x / uRes.y; vec2 p = vec2(uv.x * asp, uv.y);',
    '  float t = uTime;',
    /* flowing gradient (domain-warped noise) */
    '  vec2 q = vec2(fbm(p * 1.3 + vec2(0., t * .03)), fbm(p * 1.3 + vec2(5.2, -t * .025)));',
    '  float n = fbm(p * 1.05 + q * 1.7 + vec2(t * .018, -t * .01));',
    '  float n2 = fbm(p * 0.8 - q.yx * 1.2 + vec2(-t * .012, t * .02) + 9.);',
    '  vec3 base, c1, c2, c3, shine;',
    '  if (uDark > .5) {',
    '    base = vec3(.010, .012, .035);',
    '    c1 = cyc(vec3(.13, .15, .48), vec3(.30, .10, .42), vec3(.05, .30, .38), t / 46.);',
    '    c2 = cyc(vec3(.36, .10, .34), vec3(.08, .22, .45), vec3(.20, .12, .48), t / 39. + .4);',
    '    c3 = cyc(vec3(.05, .32, .40), vec3(.28, .14, .50), vec3(.40, .12, .30), t / 53. + .7);',
    '    shine = vec3(.92, .94, 1.);',
    '  } else {',
    '    base = vec3(.975, .975, .995);',
    '    c1 = cyc(vec3(.84, .86, .99), vec3(.95, .86, .95), vec3(.84, .95, .97), t / 46.);',
    '    c2 = cyc(vec3(.98, .89, .86), vec3(.88, .90, 1.), vec3(.93, .87, .99), t / 39. + .4);',
    '    c3 = cyc(vec3(.85, .96, .95), vec3(.92, .88, 1.), vec3(.99, .92, .88), t / 53. + .7);',
    '    shine = vec3(1.);',
    '  }',
    '  vec3 col = base;',
    '  float a1 = smoothstep(.32, .82, n), a2 = smoothstep(.40, .86, n2), a3 = smoothstep(.45, .80, q.x);',
    '  if (uDark > .5) { col += c1 * a1 * .55 + c2 * a2 * .40 + c3 * a3 * .30; }',
    '  else { col = mix(col, c1, a1 * .75); col = mix(col, c2, a2 * .55); col = mix(col, c3, a3 * .45); }',
    /* radiant lights that drift around */
    '  for (int i = 0; i < 3; i++) {',
    '    float fi = float(i);',
    '    vec2 L = vec2((.5 + .38 * sin(t * (.045 + fi * .013) + fi * 2.1)) * asp, .5 + .36 * cos(t * (.037 + fi * .011) + fi * 1.3));',
    '    float r = .28 + .08 * sin(t * .05 + fi);',
    '    float g = exp(-dot(p - L, p - L) / (r * r));',
    '    vec3 gc = i == 0 ? c1 : i == 1 ? c2 : c3;',
    '    if (uDark > .5) col += gc * g * .55 + vec3(.05, .05, .09) * g; else col = mix(col, gc * 1.02, g * .5);',
    '  }',
    /* waving micro light shine: tiny lights that glint as soft waves pass over them */
    '  float S = 15.;',
    '  vec2 g = css / S; vec2 id = floor(g); vec2 f = fract(g);',
    '  vec2 o = .2 + .6 * h22(id); float r1 = h12(id + 7.7);',
    '  vec2 d = (f - o) * S; float d2 = dot(d, d);',
    '  vec2 cp = (id + o) * S;',
    '  float wf = fbm(cp * .0025 + vec2(t * .05, -t * .03));',
    '  float w1 = sin(dot(cp, vec2(.0058, .0027)) - t * .85 + wf * 4.);',
    '  float w2 = sin(dot(cp, vec2(-.0021, .0049)) - t * .55 + wf * 2.);',
    '  float wave = smoothstep(.35, 1., w1 * .62 + w2 * .38);',
    '  float tw = .5 + .5 * sin(t * (1.3 + 2.6 * r1) + r1 * 40.);',
    '  float on = step(.5, r1);',
    '  float amp = on * (.35 + .65 * h12(id + 3.1));',
    '  float inten = amp * (wave * (.25 + .75 * tw * tw) + .06 * tw);',
    '  float core = exp(-d2 / (.45 + .5 * h12(id + 1.7)));',
    '  float halo = exp(-d2 / 10.) * .22;',
    '  if (uDark > .5) col += shine * inten * (core * 1.1 + halo);',
    '  else { vec3 tint = mix(vec3(.72, .70, 1.), vec3(.66, .90, .95), h12(id + 9.4)); col = mix(col, tint, clamp(inten * halo * 2.6, 0., .55)); col = mix(col, shine, clamp(inten * core * 1.4, 0., 1.)); }',
    /* a soft wave of light sweeping slowly across */
    '  float sweep = sin(dot(p, vec2(1.6, .7)) * 2.2 - t * .35 + wf * 2.5);',
    '  col += (uDark > .5 ? vec3(.035, .04, .07) : vec3(.018, .016, .028)) * smoothstep(.6, 1., sweep);',
    '  col += (h12(frag + fract(t)) - .5) / 255.;',
    '  gl_FragColor = vec4(col, 1.);',
    '}'
  ].join('\n');

  function initGL() {
    try {
      gl = nb.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    } catch (e) { gl = null; }
    if (!gl) return false;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { throw new Error(gl.getShaderInfoLog(s)); } return s; }
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    } catch (e) { gl = null; return false; }
    gl.useProgram(prog);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['uRes', 'uTime', 'uDark', 'uPx'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
    nb.addEventListener('webglcontextlost', function (e) { e.preventDefault(); gl = null; fallbackInit(); }, false);
    return true;
  }

  /* fallback: the old soft gradient on a tiny 2D canvas */
  var nx = null, NW = 160, NH = 90;
  function fallbackInit() { nx = nb.getContext('2d'); sizeBg(); }
  function drawFallback(now) {
    if (!nx) return;
    var t = now / 1000, S = Math.max(NW, NH);
    nx.globalCompositeOperation = 'source-over';
    nx.fillStyle = dark ? '#03040c' : '#fbfbff'; nx.fillRect(0, 0, NW, NH);
    var cols = dark ? ['#2a2f8a', '#5a1f55', '#145566'] : ['#e9edfc', '#f6eef7', '#e5f2f6'];
    for (var i = 0; i < 3; i++) {
      var x = (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.03 + i * 2.1))) * NW, y = (0.25 + 0.5 * (0.5 + 0.5 * Math.cos(t * 0.025 + i * 1.3))) * NH;
      var g = nx.createRadialGradient(x, y, 0, x, y, S * 0.6);
      g.addColorStop(0, cols[i]); g.addColorStop(1, 'rgba(0,0,0,0)');
      nx.globalAlpha = dark ? 0.6 : 0.9; nx.fillStyle = g; nx.fillRect(0, 0, NW, NH);
    }
    nx.globalAlpha = 1;
  }

  var px = 1;
  function sizeBg() {
    if (gl) {
      px = Math.min(DPR, innerWidth < 700 ? 1.5 : 1.25);
      nb.width = Math.round(innerWidth * px); nb.height = Math.round(innerHeight * px);
      gl.viewport(0, 0, nb.width, nb.height);
    } else if (nx) {
      NW = innerWidth < 700 ? 110 : 160; NH = Math.max(60, Math.round(NW * innerHeight / Math.max(1, innerWidth)));
      nb.width = NW; nb.height = NH;
    }
  }
  function drawBg(now, force) {
    if (!force && root.classList.contains('intro-full')) return;
    if (gl) {
      gl.uniform2f(U.uRes, nb.width, nb.height);
      gl.uniform1f(U.uTime, (now - t0) / 1000 + 40);
      gl.uniform1f(U.uDark, dark ? 1 : 0);
      gl.uniform1f(U.uPx, px);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    } else drawFallback(now);
  }
  if (!initGL()) fallbackInit();

  /* ---------- grain: one small noise tile, repeated ---------- */
  var grain = document.getElementById('grain');
  function paintGrain() {
    var c = document.createElement('canvas'), S = 160; c.width = c.height = S;
    var x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, v = dark ? 255 : 0, max = dark ? 26 : 18;
    for (var i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = Math.random() * max; }
    x.putImageData(img, 0, 0);
    try { grain.style.backgroundImage = 'url(' + c.toDataURL('image/png') + ')'; } catch (e) {}
  }
  paintGrain();

  function resize() { sizeBg(); sizeTrail(); drawBg(performance.now(), true); }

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
    var c = dark || root.classList.contains('over-intro') ? '226,222,255' : accent.join(',');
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

  /* ---------- background loop (about 30 fps; nothing runs while the tab is hidden) ---------- */
  resize();
  addEventListener('resize', resize);
  if (reduce) return;
  var last = 0;
  function bg(t) {
    if (t - last > 33) { last = t; drawBg(t, false); }
    requestAnimationFrame(bg);
  }
  requestAnimationFrame(bg);
})();
