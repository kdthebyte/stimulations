/* Simulation · the human body: the 3D body (js/body3d.js, loaded only when you open it), how the eye focuses, and how the ear hears.
   Same shape as js/sims.js: each one is mount(root, api), and api.done() marks it complete. */
(function () {
  var K = window.SIMKIT, M = window.SIM_MOUNT;
  if (!K || !M) return;
  var h = K.h, btn = K.btn;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function alive(el) { return document.body.contains(el); }
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  var FONT = 'Urbanist, system-ui, sans-serif';
  /* a canvas that keeps its size in step with the page and redraws every frame while it is on screen */
  function stageCanvas(cls, label, heightFn, draw) {
    var cv = h('canvas', { class: cls, role: 'img', 'aria-label': label });
    var o = { cv: cv, ctx: cv.getContext('2d'), W: 600, H: 300 };
    function size() {
      var DPR = Math.min(window.devicePixelRatio || 1, 2);
      o.W = cv.clientWidth || 600; o.H = heightFn(o.W);
      cv.style.height = o.H + 'px'; cv.width = Math.round(o.W * DPR); cv.height = Math.round(o.H * DPR);
      o.ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    var last = 0, t = 0;
    function frame(now) {
      if (!alive(cv)) return;
      if (cv.clientWidth && Math.abs(cv.clientWidth - o.W) > 1) size();
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; t += dt;
      draw(o, t, dt);
      if (!reduce) requestAnimationFrame(frame);
    }
    o.kick = function () { if (reduce && alive(cv)) { size(); draw(o, t, 0); } };
    requestAnimationFrame(function () { size(); requestAnimationFrame(frame); });
    window.addEventListener('resize', function rs() { if (!alive(cv)) { window.removeEventListener('resize', rs); return; } if (reduce) o.kick(); });
    return o;
  }
  function label(x, text, X, Y, col, align, size) { x.fillStyle = col; x.font = '600 ' + (size || 11) + 'px ' + FONT; x.textAlign = align || 'center'; x.fillText(text, X, Y); }
  /* shared with the other science simulations (js/sims-life.js, js/sims-physics.js) */
  K.stageCanvas = stageCanvas; K.label = label;

  /* ======================= 1. The 3D body (three.js, loaded on demand) ======================= */
  M.body3d = function (root, api) {
    var load = h('div', { class: 'b3-load' }, [h('span', { class: 'b3-spin', 'aria-hidden': 'true' }), h('span', {}, ['Building the body out of particles…'])]);
    root.appendChild(load);
    var ok = false; try { ok = !!document.createElement('canvas').getContext('webgl2'); } catch (e) {}
    function fail(msg) {
      load.innerHTML = '';
      load.classList.add('err');
      load.appendChild(h('p', {}, [msg]));
      load.appendChild(h('p', { class: 'muted' }, ['You can still learn how the senses work: ']));
      load.appendChild(h('div', { class: 'btns' }, [h('a', { class: 'btn sm', href: '#/sim/eye' }, ['👁️ How the eye focuses']), h('a', { class: 'btn sm', href: '#/sim/ear' }, ['👂 How the ear hears'])]));
    }
    if (!ok) { fail('This 3D body needs WebGL 2 (the 3D graphics part of a web browser), and this browser has it switched off. Try an up-to-date Chrome, Edge, Firefox or Safari.'); return; }
    import(new URL('js/body3d.js', document.baseURI).href)
      .then(function (m) { if (alive(root)) return m.mount(root, api); })
      .then(function () { if (load.parentNode) load.parentNode.removeChild(load); })
      .catch(function (e) { if (window.console) console.warn(e); fail('The 3D body could not load. Check your connection and refresh the page.'); });
  };

  /* ======================= 2. How the eye focuses (and a camera) ======================= */
  M.eye = function (root, api) {
    /* eye types: E = how far off the eye is (dioptres; minus = too strong, plus = too weak), maxA = how much extra focus the lens can add, G = the glasses that fix it */
    var TYPES = {
      normal: { name: '👁️ Healthy eye', E: 0, maxA: 8, G: 0 },
      short: { name: '🔭 Short-sighted', E: -2.5, maxA: 8, G: -2.5 },
      long: { name: '📖 Long-sighted', E: 2, maxA: 4, G: 2 },
      older: { name: '🧓 Older eye (40+)', E: 0, maxA: 1, G: 2.5 }
    };
    var type = 'normal', glasses = false, u = 3, seen = { near: false, far: false, fixed: false };
    var narr = h('div', { class: 'narr', 'aria-live': 'polite' });
    var view = h('div', { class: 'ey-view', 'aria-hidden': 'true' }, [h('span', { class: 'ey-flower' }, ['🌼']), h('b', {}, ['E']), h('b', { class: 's2' }, ['F P']), h('b', { class: 's3' }, ['T O Z'])]);
    var viewNote = h('small', {}, ['']);
    var typeRow = h('div', { class: 'mode-switch ey-types', role: 'group', 'aria-label': 'Type of eye' });
    var gBtn = btn('', function () { glasses = !glasses; drawUI(); update(); }, 'sm');
    var uVal = h('b', {}, ['']);
    var uIn = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'How far away the flower is' });
    function uFrom(v) { return 0.08 * Math.pow(6 / 0.08, v / 1000); }
    function vFrom(uu) { return Math.round(Math.log(uu / 0.08) / Math.log(6 / 0.08) * 1000); }
    uIn.value = String(vFrom(u));
    uIn.addEventListener('input', function () { u = uFrom(+uIn.value); update(); });
    function drawUI() {
      typeRow.innerHTML = '';
      Object.keys(TYPES).forEach(function (k) { typeRow.appendChild(h('button', { type: 'button', class: type === k ? 'on' : '', 'aria-pressed': type === k ? 'true' : 'false', onclick: function () { type = k; glasses = false; drawUI(); update(); } }, [TYPES[k].name])); });
      var T = TYPES[type];
      gBtn.disabled = !T.G;
      gBtn.textContent = !T.G ? '👓 No glasses needed' : glasses ? '👓 Take the glasses off' : (type === 'older' ? '👓 Put on reading glasses' : '👓 Put on glasses');
      gBtn.classList.toggle('primary', glasses);
    }
    /* the optics: how much extra focus the lens needs (Areq), how much it gives (A) and what is left over (D: blur) */
    function optics() {
      var T = TYPES[type], G = glasses ? T.G : 0, Areq = 1 / u + T.E - G, A = clamp(Areq, 0, T.maxA);
      return { T: T, G: G, Areq: Areq, A: A, D: Areq - A };
    }
    function dist(uu) { return uu < 1 ? Math.round(uu * 100) + ' cm' : (Math.round(uu * 10) / 10) + ' m'; }
    function update() {
      var o = optics(), sharp = Math.abs(o.D) < 0.25, blur = Math.min(10, Math.abs(o.D) * 2.6);
      uVal.textContent = dist(u);
      view.style.filter = blur > 0.3 ? 'blur(' + blur.toFixed(1) + 'px)' : 'none';
      viewNote.textContent = sharp ? 'Sharp' : 'Blurry';
      viewNote.className = sharp ? 'ok' : 'bad';
      var s;
      if (sharp) {
        s = o.A < 0.3 ? '<b>Sharp.</b> The flower is ' + dist(u) + ' away. The lens is relaxed and thin: far-away things need almost no extra focus.'
          : '<b>Sharp.</b> The flower is ' + dist(u) + ' away, so tiny muscles around the lens squeeze and it gets rounder, bending the light more. It is using ' + o.A.toFixed(1) + ' of the ' + o.T.maxA + ' units of extra focus this eye has.';
        if (glasses) s += ' The glasses add the bit of focus the eye gets wrong.';
        s += ' The picture lands on the retina upside down, and your brain turns it the right way up.';
      } else if (o.D < 0) {
        s = '<b>Blurry.</b> The light comes to a point <b>in front of</b> the retina. ';
        if (type === 'short') s += 'This eyeball is a little too long, so far things look blurry (short sight, also called myopia). Glasses with a concave lens (thinner in the middle) spread the light a little to fix it.';
        else if (type === 'older' && glasses) s += 'Reading glasses make far things blurry. That is why people look over the top of them.';
        else s += 'The lens is already as flat as it can go.';
      } else {
        s = '<b>Blurry.</b> The light would come to a point <b>behind</b> the retina: the lens cannot get round enough. ';
        if (type === 'long') s += 'This eyeball is a little too short, so the lens must work even for far things, and close things go blurry (long sight, also called hyperopia). A convex lens (thicker in the middle) adds the missing focus.';
        else if (type === 'older') s += 'After about 40 the lens gets stiffer and cannot round up for close things, so people hold their phone further away (presbyopia, Greek for "old eye"). Reading glasses help.';
        else s += 'Even a young eye cannot focus on things closer than about 10 to 12 cm.';
      }
      narr.innerHTML = s;
      if (sharp && u < 0.4) seen.near = true;
      if (sharp && u > 2) seen.far = true;
      if (sharp && glasses) seen.fixed = true;
      if (seen.near && seen.far && seen.fixed) api.done();
      cnv.kick();
    }
    var cnv = stageCanvas('ey-canvas', 'Side view of an eye and a camera looking at a flower. Light rays bend in the clear front of the eye and in the lens and meet on the retina at the back, upside down. The lens gets rounder for close things. Below, a camera focuses by sliding its lens instead.',
      function (W) { return W < 560 ? 350 : 380; }, draw);
    function draw(c, t) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), o = optics();
      var ink = dk ? 'rgba(236,234,255,.85)' : 'rgba(30,30,60,.8)', faint = dk ? 'rgba(236,234,255,.45)' : 'rgba(30,30,60,.45)';
      var ray = dk ? '#ffd36b' : '#d48a00';
      x.clearRect(0, 0, W, H);
      var eyeH = Math.round(H * 0.66), y0 = eyeH * 0.5 + 6;
      var rE = Math.min(96, eyeH * 0.36, W * (W < 560 ? 0.24 : 0.2)), xE = W - rE - Math.max(46, W * 0.1), xL = xE - rE * 0.55, xR = xE + rE * 0.93, a = rE * 0.32;
      /* where the flower stands: further left when it is further away */
      var k = Math.log(u / 0.08) / Math.log(6 / 0.08), xMin = 26, xMax = xL - rE * 0.75 - 38, xo = xMax - k * (xMax - xMin);
      var hObj = Math.min(52, eyeH * 0.22);
      /* the eyeball */
      x.fillStyle = dk ? 'rgba(160,180,255,.07)' : 'rgba(80,100,180,.06)'; x.strokeStyle = faint; x.lineWidth = 1.6;
      x.beginPath(); x.arc(xE, y0, rE, 0, Math.PI * 2); x.fill(); x.stroke();
      /* the retina (the back wall) and the optic nerve leaving it */
      x.strokeStyle = dk ? '#ff7b9c' : '#c2185b'; x.lineWidth = 4;
      x.beginPath(); x.arc(xE, y0, rE - 3, -0.95, 0.95); x.stroke();
      x.strokeStyle = dk ? 'rgba(255,214,120,.8)' : 'rgba(180,120,20,.85)'; x.lineWidth = 9; x.lineCap = 'round';
      var nx = xE + rE * 0.88, ny = y0 + rE * 0.48;
      x.beginPath(); x.moveTo(nx, ny); x.quadraticCurveTo(xE + rE * 1.2, y0 + rE * 0.62, W - 8, y0 + rE * 0.74); x.stroke(); x.lineCap = 'butt';
      /* the cornea: the clear bulge at the front */
      x.strokeStyle = dk ? 'rgba(150,220,255,.9)' : 'rgba(20,120,190,.9)'; x.lineWidth = 2.5;
      x.beginPath(); x.ellipse(xE - rE * 0.93, y0, rE * 0.16, rE * 0.42, 0, Math.PI * 0.5, Math.PI * 1.5); x.stroke();
      /* the iris (coloured ring) with the pupil gap */
      x.strokeStyle = dk ? '#6fa8ff' : '#2a64c4'; x.lineWidth = 5;
      x.beginPath(); x.moveTo(xL - 3, y0 - rE * 0.62); x.lineTo(xL - 3, y0 - a * 1.05); x.moveTo(xL - 3, y0 + a * 1.05); x.lineTo(xL - 3, y0 + rE * 0.62); x.stroke();
      /* the lens: rounder when it works harder */
      var lw = 5 + o.A * 1.7;
      x.fillStyle = dk ? 'rgba(200,230,255,.28)' : 'rgba(80,150,220,.22)'; x.strokeStyle = dk ? 'rgba(200,230,255,.9)' : 'rgba(40,90,160,.9)'; x.lineWidth = 1.5;
      x.beginPath(); x.ellipse(xL + 4, y0, lw, a, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      /* the ciliary muscles that squeeze it */
      var tense = clamp(o.A / 4, 0, 1);
      x.fillStyle = 'rgba(' + Math.round(200 + 55 * tense) + ',' + Math.round(140 - 60 * tense) + ',' + Math.round(150 - 80 * tense) + ',' + (dk ? 0.75 : 0.8) + ')';
      [-1, 1].forEach(function (sd) { x.beginPath(); x.ellipse(xL + 4, y0 + sd * (a + 9 - tense * 2), 7, 5 + tense * 2, 0, 0, Math.PI * 2); x.fill(); });
      /* glasses in front of the eye */
      if (glasses && o.G) {
        var gx = xE - rE * 1.32, gh = rE * 0.62, bulge = o.G > 0 ? 7 : -5;
        x.fillStyle = dk ? 'rgba(180,255,220,.18)' : 'rgba(40,160,120,.15)'; x.strokeStyle = dk ? '#7df0c0' : '#1a8a63'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(gx - 6, y0 - gh); x.quadraticCurveTo(gx - 6 - bulge * 2, y0, gx - 6, y0 + gh); x.lineTo(gx + 6, y0 + gh); x.quadraticCurveTo(gx + 6 + bulge * 2, y0, gx + 6, y0 - gh); x.closePath(); x.fill(); x.stroke();
      }
      /* the flower */
      x.strokeStyle = dk ? '#7fd17f' : '#3f8f3f'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(xo, y0); x.lineTo(xo, y0 - hObj + 8); x.stroke();
      x.font = Math.round(hObj * 0.5) + 'px ' + EMO; x.textAlign = 'center'; x.fillText('🌼', xo, y0 - hObj + 10);
      x.strokeStyle = faint; x.setLineDash([3, 5]); x.lineWidth = 1; x.beginPath(); x.moveTo(8, y0); x.lineTo(xR, y0); x.stroke(); x.setLineDash([]);
      /* light rays from the top of the flower, through the lens, to where they meet */
      var dR = xR - (xL + 4), shift = o.D * 12, fx = xL + 4 + dR + shift, fy = y0 + a * 0.46;
      var flick = reduce ? 1 : 0.85 + 0.15 * Math.sin(t * 3);
      x.lineWidth = 1.6; x.strokeStyle = ray; x.globalAlpha = 0.9 * flick;
      [-1, 0, 1].forEach(function (s) {
        var ly = y0 + s * a * 0.8, ox = xo, oy = y0 - hObj + 4;
        x.beginPath(); x.moveTo(ox, oy); x.lineTo(xL + 4, ly);
        if (fx <= xR - 2) { x.lineTo(fx, fy); var ex = xR - 2, ey = fy + (fy - ly) / (fx - xL - 4) * (ex - fx); x.lineTo(ex, ey); }
        else { var ex2 = xR - 2, ey2 = ly + (fy - ly) * (ex2 - xL - 4) / (fx - xL - 4); x.lineTo(ex2, ey2); }
        x.stroke();
      });
      x.globalAlpha = 1;
      /* the picture on the retina: upside down, sharp or smeared */
      var sharp = Math.abs(o.D) < 0.25;
      x.save(); x.translate(xR - 4, fy); x.rotate(Math.PI);
      x.globalAlpha = sharp ? 1 : 0.45; x.font = (sharp ? 18 : 22) + 'px ' + EMO; x.textAlign = 'center'; x.fillText('🌼', 0, 7); x.restore(); x.globalAlpha = 1;
      if (!sharp) { x.fillStyle = 'rgba(255,200,80,.25)'; x.beginPath(); x.ellipse(xR - 4, fy, 6, Math.min(26, 6 + Math.abs(o.D) * 6), 0, 0, Math.PI * 2); x.fill(); }
      /* labels */
      var fs = W < 560 ? 10 : 11;
      label(x, 'Cornea', xE - rE * 1.05, y0 - rE * 0.62, ink, 'right', fs);
      label(x, 'Lens', xL + 16, y0 + a + 18, ink, 'left', fs);
      label(x, 'Retina', xR + 6, y0 - rE * 0.66, dk ? '#ff9db5' : '#c2185b', 'left', fs);
      label(x, 'Optic nerve → brain', W - 8, y0 + rE * 0.74 + 18, ink, 'right', fs);
      label(x, 'Iris', xL - 9, y0 - rE * 0.4, ink, 'right', fs);
      label(x, '👁️ Your eye: changes the SHAPE of its lens', 10, 16, ink, 'left', fs + 1);
      if (glasses && o.G) label(x, o.G < 0 ? 'Concave lens' : 'Convex lens', xE - rE * 1.32, y0 + rE * 0.62 + 16, dk ? '#7df0c0' : '#1a8a63', 'center', fs);
      /* ---- the camera ---- */
      var cy = eyeH + (H - eyeH) * 0.52, ch = (H - eyeH) * 0.5, cx1 = xR + 2, cx0 = xE - rE * 0.3;
      var f = 0.05, vmm = f * u / (u - f) * 1000, mm = Math.max(0, vmm - 50), off = Math.min(rE * 0.55, mm * 2.2);
      x.strokeStyle = faint; x.setLineDash([3, 5]); x.lineWidth = 1; x.beginPath(); x.moveTo(8, eyeH + 2); x.lineTo(W - 8, eyeH + 2); x.stroke(); x.setLineDash([]);
      x.fillStyle = dk ? 'rgba(255,255,255,.06)' : 'rgba(30,30,60,.05)'; x.strokeStyle = faint; x.lineWidth = 1.5;
      x.beginPath(); x.rect(cx0, cy - ch * 0.7, cx1 - cx0, ch * 1.4); x.fill(); x.stroke();
      x.fillStyle = dk ? '#ff7b9c' : '#c2185b'; x.fillRect(cx1 - 5, cy - ch * 0.55, 4, ch * 1.1);
      var lx = cx0 - 6 - off;
      x.fillStyle = dk ? 'rgba(255,255,255,.1)' : 'rgba(30,30,60,.08)'; x.fillRect(lx - 8, cy - ch * 0.62, cx0 - lx + 8, ch * 1.24);
      x.fillStyle = dk ? 'rgba(200,230,255,.3)' : 'rgba(80,150,220,.25)'; x.strokeStyle = dk ? 'rgba(200,230,255,.9)' : 'rgba(40,90,160,.9)';
      x.beginPath(); x.ellipse(lx, cy, 6, ch * 0.5, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.font = '15px ' + EMO; x.textAlign = 'center'; x.fillText('🌼', xo, cy - ch * 0.35 + 5);
      x.strokeStyle = ray; x.globalAlpha = 0.85 * flick; x.lineWidth = 1.4;
      [-1, 1].forEach(function (s) { x.beginPath(); x.moveTo(xo + 8, cy - ch * 0.35); x.lineTo(lx, cy + s * ch * 0.4); x.lineTo(cx1 - 5, cy + ch * 0.18); x.stroke(); });
      x.globalAlpha = 1;
      label(x, '📷 A camera: keeps its lens the same and SLIDES it', 10, eyeH + 18, ink, 'left', fs + 1);
      label(x, 'Lens moved ' + (mm < 0.95 ? mm.toFixed(1) : Math.round(mm)) + ' mm forward', lx - 12, cy + ch * 0.62 + 4, ink, 'right', fs);
      label(x, 'Sensor', cx1 + 4, cy + 4, dk ? '#ff9db5' : '#c2185b', 'left', fs);
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'ey-row' }, [
      h('div', { class: 'ey-ctl' }, [
        typeRow,
        h('label', { class: 'field' }, [h('span', {}, ['🌼 Flower distance: ', uVal]), uIn]),
        h('div', { class: 'btns' }, [btn('📱 Phone distance (30 cm)', function () { u = 0.3; uIn.value = String(vFrom(u)); update(); }, 'sm'), btn('🌳 Far away (6 m)', function () { u = 6; uIn.value = String(vFrom(u)); update(); }, 'sm'), gBtn])
      ]),
      h('div', { class: 'ey-seen' }, [h('span', { class: 'ey-cap' }, ['What you see']), h('div', { class: 'ey-paper' }, [view]), viewNote])
    ]));
    root.appendChild(narr);
    drawUI(); update();
  };

  /* ======================= 3. How the ear hears ======================= */
  M.ear = function (root, api) {
    var f = 262, loud = 0.6, tried = {}, actx = null;
    var PRE = [[15, '🐘 Elephant rumble'], [60, '🥁 Bass drum'], [200, '🗣️ A voice'], [262, '🎹 Middle C'], [4000, '🐦 Bird song'], [17400, '📱 "Teen" ringtone'], [30000, '🐕 Dog whistle']];
    var fVal = h('b', {}, ['']), fIn = h('input', { type: 'range', min: '0', max: '1000', value: '0', 'aria-label': 'Pitch of the sound (hertz)' });
    var LO = 10, HI = 40000;
    function fFrom(v) { return LO * Math.pow(HI / LO, v / 1000); }
    function vFrom(ff) { return Math.round(Math.log(ff / LO) / Math.log(HI / LO) * 1000); }
    fIn.addEventListener('input', function () { setF(fFrom(+fIn.value), true); });
    var lIn = h('input', { type: 'range', min: '0', max: '100', value: '60', 'aria-label': 'Loudness' });
    lIn.addEventListener('input', function () { loud = +lIn.value / 100; cnv.kick(); });
    var narr = h('div', { class: 'narr', 'aria-live': 'polite' });
    var playBtn = btn('🔊 Hear it (1 second)', play, 'sm primary');
    var pre = h('div', { class: 'btns ea-pre' }, PRE.map(function (p) { return btn(p[1], function () { setF(p[0]); }, 'sm'); }));
    /* where along the cochlea a pitch is picked up (Greenwood's formula for the human ear): 0 = the base (start), 1 = the tip */
    function place(ff) { var x = Math.log10(ff / 165.4 + 0.88) / 2.1; return 1 - clamp(x, 0, 1); }
    function heard(ff) { return ff >= 20 && ff <= 20000; }
    function fmt(ff) { return ff >= 1000 ? (Math.round(ff / 100) / 10).toLocaleString('en') + ' kHz' : Math.round(ff) + ' Hz'; }
    function setF(ff, fromSlider) {
      f = ff; if (!fromSlider) fIn.value = String(vFrom(ff));
      fVal.textContent = Math.round(ff).toLocaleString('en') + ' Hz';
      var key = ff < 20 ? 'under' : ff > 20000 ? 'over' : ff < 300 ? 'low' : ff > 3000 ? 'high' : 'mid';
      tried[key] = true;
      var s;
      if (ff < 20) s = '<b>Too low for human ears</b> (below 20 Hz: infrasound). Your eardrum barely moves it and no hair cells answer. Elephants rumble this low to talk to each other several kilometres away.';
      else if (ff > 20000) s = '<b>Too high for human ears</b> (above 20,000 Hz: ultrasound). Dogs hear up to about 45,000 Hz, and bats use sounds above 100,000 Hz to find insects in the dark.';
      else {
        var p = place(ff);
        s = '<b>' + fmt(ff) + '</b> makes the fluid in the cochlea ripple. The ripple peaks <b>' + (p < 0.4 ? 'near the start (the base)' : p < 0.7 ? 'in the middle' : 'deep inside, near the tip') + '</b>, where ' + (p < 0.4 ? 'the stiff, narrow part answers high notes' : p < 0.7 ? 'the middle answers middle notes' : 'the wide, floppy part answers low notes') + '. The hair cells there fire, and the hearing nerve tells your brain which spot it was: that spot <b>is</b> the pitch you hear.';
        if (ff > 15000) s += ' Many adults cannot hear this any more: the hair cells for the highest notes, at the very start, wear out first.';
      }
      narr.innerHTML = s;
      if (tried.low && tried.high && Object.keys(tried).length >= 3) api.done();
      cnv.kick();
    }
    function play() {
      if (window.SFX && !window.SFX.isOn()) { narr.innerHTML = '🔇 Sounds are switched off. Turn them on with the speaker button at the top of the page.'; return; }
      if (f > 20000) { narr.innerHTML = 'Your speakers cannot make a sound this high, and your ears could not hear it anyway. A dog would!'; return; }
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      if (!actx) { try { actx = new AC(); } catch (e) { return; } }
      if (actx.state === 'suspended') actx.resume();
      var t0 = actx.currentTime + 0.02, o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = Math.max(15, f);
      var vol = 0.02 + 0.1 * loud * (f > 8000 ? 0.45 : 1);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.08); g.gain.setValueAtTime(vol, t0 + 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.1);
      o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + 1.15);
    }
    var cnv = stageCanvas('ea-canvas', 'An ear drawn from the side: sound waves travel down the ear canal and shake the eardrum, which rocks three tiny bones. They push on the cochlea, shown unrolled as a long tube. The ripple inside it peaks at one spot, near the start for high notes and near the tip for low notes, and the hair cells there send a signal to the brain.',
      function (W) { return W < 560 ? 330 : 236; }, draw);
    function draw(c, t) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), narrow = W < 560;
      var ink = dk ? 'rgba(236,234,255,.85)' : 'rgba(30,30,60,.8)', faint = dk ? 'rgba(236,234,255,.4)' : 'rgba(30,30,60,.4)';
      var wave = dk ? '#7cc8ff' : '#1f6fb2', hot = dk ? '#ffd36b' : '#d48a00';
      x.clearRect(0, 0, W, H);
      var on = heard(f), amp = (on ? 1 : f < 20 ? 0.25 : 0.12) * (0.25 + 0.75 * loud);
      var vis = Math.log(Math.max(15, Math.min(f, 40000)) / 15) / Math.log(40000 / 15), speed = 1.2 + vis * 3.5, ph = t * speed * Math.PI * 2;
      /* layout: one row on wide screens, two rows on narrow ones */
      var rowY = narrow ? 82 : 100, canalX0 = 54, drumX = narrow ? W * 0.5 : W * 0.3, ossX1 = narrow ? W * 0.7 : W * 0.42;
      var coX0 = narrow ? 30 : W * 0.47, coX1 = W - (narrow ? 22 : 30), coY = narrow ? 206 : rowY;
      /* the speaker */
      x.font = '26px ' + EMO; x.textAlign = 'center'; x.fillText('🔈', 24, rowY + 9);
      /* the ear canal */
      x.strokeStyle = faint; x.lineWidth = 1.5;
      x.beginPath(); x.moveTo(canalX0, rowY - 34); x.quadraticCurveTo(canalX0 + 20, rowY - 20, canalX0 + 34, rowY - 18); x.lineTo(drumX, rowY - 18); x.moveTo(canalX0, rowY + 34); x.quadraticCurveTo(canalX0 + 20, rowY + 20, canalX0 + 34, rowY + 18); x.lineTo(drumX, rowY + 18); x.stroke();
      /* sound waves: rings of squeezed air travelling to the eardrum */
      var lam = 46 - vis * 36;
      x.strokeStyle = wave; x.lineWidth = 2;
      for (var wx = 40 + ((t * 60) % lam); wx < drumX - 4; wx += lam) {
        var aa = Math.min(1, (wx - 40) / 30) * amp;
        x.globalAlpha = 0.25 + 0.6 * aa; x.beginPath(); x.arc(wx - 18, rowY, 18 + 0 * aa, -0.7, 0.7); x.stroke();
      }
      x.globalAlpha = 1;
      /* the eardrum */
      var dsp = reduce ? 0 : Math.sin(ph) * 5 * amp;
      x.strokeStyle = dk ? '#ffb3c6' : '#c2185b'; x.lineWidth = 3;
      x.beginPath(); x.moveTo(drumX, rowY - 22); x.quadraticCurveTo(drumX + 8 + dsp, rowY, drumX, rowY + 22); x.stroke();
      /* the three little bones: hammer, anvil, stirrup */
      var r1 = dsp * 0.06, bx = drumX + 4, bw = (ossX1 - bx) / 3;
      x.fillStyle = dk ? '#e9d8b5' : '#a67c3d';
      x.save(); x.translate(bx + bw * 0.5, rowY - 4); x.rotate(r1); x.beginPath(); x.ellipse(0, 0, bw * 0.55, 6, 0.5, 0, Math.PI * 2); x.fill(); x.restore();
      x.save(); x.translate(bx + bw * 1.4, rowY - 6); x.rotate(-r1); x.beginPath(); x.ellipse(0, 0, bw * 0.45, 7, -0.3, 0, Math.PI * 2); x.fill(); x.restore();
      x.save(); x.translate(bx + bw * 2.3 + dsp * 0.4, rowY); x.beginPath(); x.moveTo(-bw * 0.4, -6); x.lineTo(bw * 0.5, -10); x.lineTo(bw * 0.5, 10); x.lineTo(-bw * 0.4, 6); x.closePath(); x.fill(); x.restore();
      var fs = narrow ? 10 : 11;
      label(x, 'Ear canal', (canalX0 + drumX) / 2, rowY - 26, ink, 'center', fs);
      label(x, 'Eardrum', drumX - 4, rowY + 40, dk ? '#ffb3c6' : '#c2185b', 'right', fs);
      label(x, '3 tiny bones', (drumX + ossX1) / 2 + 6, rowY - 24, ink, 'center', fs);
      label(x, 'push 20× harder', drumX + 8, rowY + 40, faint, 'left', fs - 1);
      /* the cochlea, unrolled: a tube of fluid with the hair cells along its middle */
      if (narrow) {
        x.strokeStyle = faint; x.setLineDash([3, 4]); x.lineWidth = 1.2; x.beginPath(); x.moveTo(ossX1 + 8, rowY + 4); x.quadraticCurveTo(ossX1 + 30, coY - 40, coX0 + 4, coY - 18); x.stroke(); x.setLineDash([]);
      }
      var tubeH0 = 30, tubeH1 = 16;
      x.fillStyle = dk ? 'rgba(120,160,255,.10)' : 'rgba(40,90,180,.07)'; x.strokeStyle = faint; x.lineWidth = 1.4;
      x.beginPath(); x.moveTo(coX0, coY - tubeH0); x.lineTo(coX1, coY - tubeH1); x.quadraticCurveTo(coX1 + 14, coY, coX1, coY + tubeH1); x.lineTo(coX0, coY + tubeH0); x.closePath(); x.fill(); x.stroke();
      var pk = on ? place(f) : -1, N = Math.max(40, Math.round((coX1 - coX0) / 7));
      x.lineWidth = 2; x.strokeStyle = dk ? 'rgba(255,255,255,.75)' : 'rgba(30,30,60,.7)'; x.beginPath();
      for (var i = 0; i <= 120; i++) {
        var q = i / 120, X = coX0 + q * (coX1 - coX0), env = 0;
        if (pk >= 0) env = q <= pk ? Math.pow(q / Math.max(0.02, pk), 2.2) : Math.exp(-Math.pow((q - pk) / 0.035, 2));
        var Y = coY + (reduce ? env * 0.7 : Math.sin(ph - q * 26) * env) * 13 * amp;
        if (i) x.lineTo(X, Y); else x.moveTo(X, Y);
      }
      x.stroke();
      for (var j = 0; j < N; j++) {
        var qq = (j + 0.5) / N, hx = coX0 + qq * (coX1 - coX0), act = pk >= 0 ? Math.exp(-Math.pow((qq - pk) / 0.03, 2)) * amp : 0;
        x.fillStyle = act > 0.15 ? hot : (dk ? 'rgba(255,255,255,.25)' : 'rgba(30,30,60,.25)');
        x.beginPath(); x.arc(hx, coY, 1.6 + act * 3, 0, Math.PI * 2); x.fill();
      }
      /* the signal to the brain from the busy spot */
      if (pk >= 0) {
        var sx = coX0 + pk * (coX1 - coX0), by = coY + 74, bx = clamp(sx, coX0 + 80, coX1 - 80);
        x.strokeStyle = hot; x.lineWidth = 2; x.setLineDash([4, 4]); x.lineDashOffset = -t * 30;
        x.beginPath(); x.moveTo(sx, coY + 6); x.quadraticCurveTo(sx, by - 14, bx, by - 14); x.stroke(); x.setLineDash([]);
        label(x, '⚡ hearing nerve → 🧠 brain', bx, by, hot, 'center', fs);
      }
      label(x, '🐌 Cochlea, unrolled', coX0 + 2, coY - tubeH0 - 22, ink, 'left', fs + 1);
      label(x, 'start: high notes', coX0 + 2, coY - tubeH0 - 6, faint, 'left', fs);
      label(x, 'tip: low notes', coX1, coY - tubeH1 - 6, faint, 'right', fs);
      /* the pitch scale under the tube */
      [[20000, '20k'], [4000, '4k'], [1000, '1k'], [250, '250'], [50, '50']].forEach(function (m) { var pq = place(m[0]), qx = coX0 + pq * (coX1 - coX0); label(x, m[1] + (m[0] === 20000 ? ' Hz' : ''), qx + (m[0] === 20000 ? 10 : 0), coY + tubeH0 - pq * (tubeH0 - tubeH1) + 13, faint, 'center', fs - 2); });
    }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls ea-ctl' }, [
      h('label', { class: 'field' }, [h('span', {}, ['🎵 Pitch: ', fVal]), fIn]),
      h('label', { class: 'field ea-loud' }, [h('span', {}, ['🔉 Loudness']), lIn]),
      playBtn
    ]));
    root.appendChild(pre);
    root.appendChild(narr);
    root.appendChild(h('div', { class: 'ea-vs' }, [
      h('div', {}, [h('b', {}, ['👂 Your cochlea']), h('span', {}, ['Splits a sound into its notes by place, like a piano keyboard in reverse: each spot answers one pitch.'])]),
      h('div', {}, [h('b', {}, ['🎙️ A microphone']), h('span', {}, ['One thin membrane shakes for every note at once. A chip splits the notes apart later with maths (a Fourier transform).'])])
    ]));
    setF(f);
    /* stop the sound player when you leave the page */
    var chk = setInterval(function () { if (!alive(root)) { clearInterval(chk); if (actx && actx.close) actx.close(); } }, 1500);
  };
})();
