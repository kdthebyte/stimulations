/* Simulation · Plants that sense and move.
   The Venus flytrap that counts touches, the touch-me-not (mimosa) that learns to ignore a harmless drop,
   and young sunflowers that follow the sun with an inner clock.
   Same shape as js/sims.js: each one is mount(root, api), and api.done() marks it complete.
   Uses the canvas helpers that js/sims-body.js adds to window.SIMKIT. */
(function () {
  var K = window.SIMKIT, M = window.SIM_MOUNT;
  if (!K || !M || !K.stageCanvas) return;
  var h = K.h, btn = K.btn, stageCanvas = K.stageCanvas, label = K.label, every = K.every;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
  function sfx(n, o) { if (window.SFX) window.SFX.play(n, o); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function mixc(a, b, k) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(lerp(a[i], b[i], clamp(k, 0, 1))); }).join(',') + ')'; }
  var FONT = 'Urbanist, system-ui, sans-serif', EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  function rr(x, X, Y, w, hh, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function pill(x, text, X, Y, align, dk, size) {
    x.font = '600 ' + (size || 11) + 'px ' + FONT;
    var w = x.measureText(text).width + 12, x0 = align === 'right' ? X - w : align === 'center' ? X - w / 2 : X;
    x.fillStyle = dk ? 'rgba(14,14,36,.74)' : 'rgba(255,255,255,.86)'; rr(x, x0, Y - 12, w, 17, 8); x.fill();
    x.fillStyle = dk ? 'rgba(236,234,255,.94)' : 'rgba(30,30,60,.9)'; x.textAlign = 'left'; x.fillText(text, x0 + 6, Y);
  }
  function emoji(x, ch, X, Y, size, rot) { x.save(); x.translate(X, Y); if (rot) x.rotate(rot); x.font = size + 'px ' + EMO; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 0, 0); x.restore(); }

  /* ======================= 1. The Venus flytrap that counts ======================= */
  M.flytrap = function (root, api) {
    var MEM = 20, OPEN = 54 * Math.PI / 180, SNAP = 6 * Math.PI / 180, SEAL = 0.5 * Math.PI / 180, DEPTH = 0.86;
    /* the camera looks down at the trap from the front and a little to one side, so both lobes open like the pages of a book */
    var TILT = 58 * Math.PI / 180, YAW = 26 * Math.PI / 180, CY = Math.cos(YAW), SYW = Math.sin(YAW), CT = Math.cos(TILT), STL = Math.sin(TILT);
    /* trigger hairs on each lobe: [position along the midrib, distance out from it]; 0-2 on the left lobe, 3-5 on the right */
    var HAIRS = [[-0.42, 0.36], [0.42, 0.36], [0, 0.62]];
    var T = 0, got = {}, lay = { cx: 300, cy: 200, S: 150 }, vis = OPEN, st = null, meals = 0, lastHair = -1;
    function fresh() { return { phase: 'open', count: 0, lastAt: -99, target: OPEN, bug: null, drop: null, clock: 0, clockMax: 0, unit: '', husk: false, flash: {}, jig: 0, nextAt: 0 }; }
    st = fresh();

    var out = h('div', { class: 'narr', 'aria-live': 'polite' });
    var memEl = h('div', { class: 'ft-mem', 'aria-hidden': 'true' }, [h('span', {}, ['Memory of the first touch']), h('div', { class: 'bar' }, [h('i')]), h('b', {}, [''])]);
    var ladder = h('div', { class: 'ft-ladder', role: 'list', 'aria-label': 'What the trap does after each touch' });
    var STEPS = [[1, '1 touch', 'remember it for about 20 s'], [2, '2 touches', 'snap shut'], [3, '3 to 4', 'seal tight'], [5, '5 touches', 'start digesting']];
    STEPS.forEach(function (s) { ladder.appendChild(h('div', { class: 'ft-step', role: 'listitem', 'data-n': String(s[0]) }, [h('b', {}, [s[1]]), h('span', {}, [s[2]])])); });

    var SAY = {
      intro: '👆 Tap one of the little <b>trigger hairs</b> inside the trap (the thin spikes). <b>One touch does nothing.</b> The trap only shuts if a second touch comes within about 20 seconds.',
      one: '1️⃣ <b>One touch.</b> An electrical signal ran across the trap, but one touch could just be a raindrop or a speck of dust, so it waits. It remembers this touch for about 20 seconds. Touch a hair again before then!',
      rain1: '💧 <b>A raindrop hit a hair.</b> One touch, so the trap only starts counting. If nothing else touches it within about 20 seconds, it forgets.',
      bug1: '🐜 <b>It brushed a trigger hair.</b> One touch: the trap starts counting and waits for a second one…',
      forget: '⏳ <b>About 20 seconds passed with no second touch, so the trap forgot.</b> The count is back to 0. This is how it ignores raindrops and dust and saves its energy.',
      antsnap: '💥 <b>Two touches: SNAP!</b> The trap shut in about a tenth of a second, one of the fastest movements of any plant. The teeth cross like the bars of a cage. The ant keeps struggling, and the trap keeps counting…',
      gnatsnap: '💥 <b>Two touches: SNAP!</b> But this gnat is very small…',
      escape: '🦟 <b>The gnat squeezed out between the teeth.</b> The gaps are there for a reason: digesting such a tiny meal would cost more energy than it gives. With nothing struggling inside, the trap does not seal, and it reopens in about 12 hours.',
      emptysnap: '👆 <b>You fooled it!</b> Two touches within 20 seconds, so it snapped, but there is nothing inside. With nothing struggling, it never seals or digests, and it reopens in about 12 hours. Each snap costs energy, and a trap can only close a few times in its life.',
      rainsnap: '🌧️ <b>Two raindrops close together fooled it: a false alarm.</b> The two-touch rule stops most mistakes, but not all. With nothing struggling inside, it reopens in about 12 hours.',
      digest: '🧪 <b>Touch 5: digest!</b> After about five touches the glands inside the trap start making digestive juices, and the trap becomes a stomach. Digestion takes about 10 days. (You are seeing through the leaf.)',
      opening: '🌅 <b>The trap is opening again.</b> It reopens slowly, by growing, which is why every snap costs it so much.',
      husk: '🍽️ <b>About 10 days later the trap is open again.</b> Only the empty shell of the ant is left, and the rain will wash it away. A trap can catch only a few meals before it withers, and new traps grow in its place.',
      ready: '✅ <b>Ready again.</b> Try the ant (a proper meal), a tiny gnat, two quick raindrops, or tap the hairs yourself.'
    };
    function say(k, n) { out.innerHTML = k === 'seal' ? '🔒 <b>Touch ' + n + ':</b> the prey is still struggling, so it must be food. The edges press together and the teeth lock: the trap is sealing itself shut, like a stomach.' : SAY[k]; }
    function check() { if (got.forget && got.snap && got.digest) api.done(); }

    function touch(i, src) {
      if (st.phase !== 'open') return;
      st.flash[i] = T; lastHair = i;
      if (st.count >= 1 && T - st.lastAt <= MEM) { st.count = 2; snap(src); }
      else { st.count = 1; st.lastAt = T; say(src === 'rain' ? 'rain1' : src === 'bug' ? 'bug1' : 'one'); }
      ui();
    }
    function snap(src) {
      st.phase = 'shut'; st.target = SNAP; got.snap = true; sfx('snap');
      if (st.bug) { st.bug.walking = false; st.bug.inside = true; st.nextAt = T + (st.bug.kind === 'ant' ? 1.3 : 1.5); say(st.bug.kind === 'ant' ? 'antsnap' : 'gnatsnap'); }
      else { say(src === 'rain' ? 'rainsnap' : 'emptysnap'); wait(12, 'hour'); }
      check();
    }
    function wait(n, unit) { st.phase = unit === 'day' ? 'digest' : 'wait'; st.clock = 0; st.clockMax = n; st.unit = unit; }
    function reopen() { st.husk = st.unit === 'day'; st.phase = 'reopen'; st.target = OPEN; st.nextAt = T + (reduce ? 0.2 : 2.8); st.unit = ''; st.count = 0; if (!st.husk) st.bug = null; say('opening'); ui(); }

    function tick() {
      T += 0.1;
      if (st.phase === 'open') {
        if (st.count === 1 && T - st.lastAt > MEM) { st.count = 0; got.forget = true; say('forget'); check(); }
        if (st.drop) { st.drop.k += 0.1 / 0.55; if (st.drop.k >= 1) { var hi = st.drop.hair; st.drop = null; touch(hi, 'rain'); } }
        if (st.bug && st.bug.walking) walk(0.1);
      } else if (st.phase === 'shut' && st.bug) {
        if (st.bug.kind === 'ant' && T >= st.nextAt) {
          st.count++; st.jig = 1; st.nextAt = T + 1.3; sfx('pop');
          if (st.count >= 3) st.target = SEAL;
          if (st.count >= 5) { wait(10, 'day'); got.digest = true; meals++; say('digest'); check(); } else say('seal', st.count);
        } else if (st.bug.kind === 'gnat') {
          if (!st.bug.out && T >= st.nextAt) { st.bug.out = true; st.bug.k = 0; say('escape'); }
          if (st.bug.out) { st.bug.k += 0.1 / 1.8; if (st.bug.k >= 1) { st.bug = null; wait(12, 'hour'); } }
        }
      } else if (st.phase === 'wait' || st.phase === 'digest') {
        st.clock += 0.1 * (st.unit === 'day' ? 10 / 9 : 12 / 4);
        if (st.clock >= st.clockMax) reopen();
      } else if (st.phase === 'reopen' && T >= st.nextAt) {
        st.phase = 'open'; st.bug = null; say(st.husk ? 'husk' : 'ready');
      }
      ui();
      cnv.kick();
    }
    /* insects walk on the far lobe, from the rim to two trigger hairs */
    function walk(dt) {
      var b = st.bug, wp = b.path[b.i];
      if (!wp) { b.walking = false; return; }
      var dx = wp.p[0] - b.u, dy = wp.p[1] - b.v, d = Math.hypot(dx, dy), step = reduce ? 9 : b.sp * dt;
      if (reduce) { b.acc = (b.acc || 0) + dt; if (b.acc < 0.9) return; b.acc = 0; }
      if (d <= step) { b.u = wp.p[0]; b.v = wp.p[1]; b.i++; if (wp.hair != null) touch(wp.hair, 'bug'); }
      else { b.u += dx / d * step; b.v += dy / d * step; b.dir = Math.atan2(dy, dx); }
    }
    function sendBug(kind) {
      if (st.phase !== 'open' || st.bug || st.drop) return;
      var ant = kind === 'ant';
      st.count = 0;
      st.bug = { kind: kind, u: ant ? 0.86 : -0.86, v: 0.5, i: 0, sp: ant ? 0.3 : 0.42, walking: true, dir: 0,
        path: ant ? [{ p: [0.6, 0.45] }, { p: HAIRS[1], hair: 4 }, { p: [0.18, 0.56] }, { p: HAIRS[2], hair: 5 }]
          : [{ p: [-0.62, 0.45] }, { p: HAIRS[0], hair: 3 }, { p: [-0.2, 0.56] }, { p: HAIRS[2], hair: 5 }] };
      out.innerHTML = ant ? '🐜 <b>An ant walks onto the trap</b>, drawn by the sweet nectar on its red surface…' : '🦟 <b>A tiny gnat lands on the trap</b>…';
      ui(); cnv.kick();
    }
    function rain() {
      if (st.phase !== 'open' || st.bug || st.drop) return;
      var i = Math.floor(Math.random() * 6);
      if (reduce) touch(i, 'rain'); else st.drop = { hair: i, k: 0 };
      sfx('pop');
    }

    /* ---- the 3D shape: each lobe is half a disc hinged on the midrib (the z axis, pointing at you) ---- */
    function dirOf(R, phi) { return [R ? Math.sin(phi) : -Math.sin(phi), Math.cos(phi), 0]; }
    function P(u, v, R, phi) { var d = dirOf(R, phi); return [d[0] * v * DEPTH, d[1] * v * DEPTH, u]; }
    function inner(R, phi) { return [R ? -Math.cos(phi) : Math.cos(phi), Math.sin(phi), 0]; }
    function rot(p) { return [p[0] * CY + p[2] * SYW, p[1], -p[0] * SYW + p[2] * CY]; }
    function faceVis(R, phi) { var n = rot(inner(R, phi)); return n[1] * STL + n[2] * CT > 0.03; }
    function proj(p) { var q = rot(p); return [lay.cx + q[0] * lay.S, lay.cy - (q[1] * CT - q[2] * STL) * lay.S]; }
    function add(a, b, k) { return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
    /* the lobes are shallow bowls when open and swell into a plump pouch when shut; a = round the rim, t = 0 at the midrib to 1 at the rim */
    function bulgeOf(phi) { return lerp(0.07, 0.36, 1 - clamp(phi / OPEN, 0, 1)); }
    function SP(a, t, R, phi, B) { var sa = Math.sin(a), v = t * sa, d = dirOf(R, phi), n = inner(R, phi), b = B * Math.sin(Math.PI * t) * sa; return [d[0] * v * DEPTH - n[0] * b, d[1] * v * DEPTH - n[1] * b, Math.cos(a)]; }
    function SUV(u, v, R, phi) { var sa = Math.sqrt(Math.max(1e-6, 1 - u * u)); return SP(Math.acos(clamp(u, -1, 1)), clamp(v / sa, 0, 1), R, phi, bulgeOf(phi)); }
    function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
    function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function hairTip(i, phi) { var R = i >= 3, hp = HAIRS[i % 3]; return proj(add(SUV(hp[0], hp[1], R, phi), inner(R, phi), 0.15)); }

    var LIGHT = (function () { var l = [-0.35, 0.85, 0.4], m = Math.hypot(l[0], l[1], l[2]); return [l[0] / m, l[1] / m, l[2] / m]; })();
    function drawLobe(x, front, phi, dk, alpha) {
      var NA = 20, NT = 7, B = bulgeOf(phi), grid = [], i, j, nIn = inner(front, phi), view = [0, STL, CT], quads = [];
      for (j = 0; j <= NT; j++) { var row = []; for (i = 0; i <= NA; i++) row.push(SP(Math.PI * i / NA, j / NT, front, phi, B)); grid.push(row); }
      for (j = 0; j < NT; j++) for (i = 0; i < NA; i++) {
        var p00 = grid[j][i], p10 = grid[j][i + 1], p01 = grid[j + 1][i], p11 = grid[j + 1][i + 1];
        var nn = cross(sub(p11, p00), sub(p01, p10)), nl = Math.hypot(nn[0], nn[1], nn[2]) || 1;
        nn = [nn[0] / nl, nn[1] / nl, nn[2] / nl]; if (dot(nn, nIn) < 0) nn = [-nn[0], -nn[1], -nn[2]];
        var c = [(p00[0] + p11[0]) / 2, (p00[1] + p11[1]) / 2, (p00[2] + p11[2]) / 2];
        quads.push({ p: [p00, p10, p11, p01], z: rot(c)[2] - rot(c)[1] * 0.001, n: nn, t: (j + 0.5) / NT });
      }
      quads.sort(function (a, b) { return a.z - b.z; });
      var inVis = faceVis(front, phi);
      x.globalAlpha = alpha == null ? 1 : alpha; x.lineJoin = 'round';
      quads.forEach(function (q) {
        var rn = rot(q.n), seeIn = rn[1] * STL + rn[2] * CT > 0, side = seeIn ? q.n : [-q.n[0], -q.n[1], -q.n[2]];
        var lit = 0.62 + 0.38 * Math.max(0, dot(rot(side), LIGHT)), col;
        if (seeIn) col = mixc([110, 16, 32], [232, 115, 90], q.t * q.t * 0.9 + 0.1);
        else col = mixc([44, 99, 39], [128, 182, 86], q.t);
        col = col.replace(/\d+/g, function (v) { return String(Math.round(+v * lit)); });
        var pp = q.p.map(proj);
        x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 1;
        x.beginPath(); x.moveTo(pp[0][0], pp[0][1]); x.lineTo(pp[1][0], pp[1][1]); x.lineTo(pp[2][0], pp[2][1]); x.lineTo(pp[3][0], pp[3][1]); x.closePath(); x.fill(); x.stroke();
      });
      /* the green rim */
      var pts = grid[NT].map(proj);
      x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (i = 1; i < pts.length; i++) x.lineTo(pts[i][0], pts[i][1]);
      x.strokeStyle = '#9fd36b'; x.lineWidth = 2.4; x.stroke();
      x.globalAlpha = 1;
      /* the teeth: stiff hairs along the edge; when the trap shuts they cross like the bars of a cage */
      var nt = 15, d = dirOf(front, phi), nI = inner(front, phi), shut = 1 - clamp(phi / OPEN, 0, 1);
      /* the midrib: the hinge the two lobes swing on */
      if (inVis && phi > 0.25) { var m0 = proj([0, 0, -1]), m1 = proj([0, 0, 1]); x.strokeStyle = 'rgba(80,20,20,.55)'; x.lineWidth = 2; x.beginPath(); x.moveTo(m0[0], m0[1]); x.lineTo(m1[0], m1[1]); x.stroke(); }
      x.strokeStyle = dk ? '#b6dd7d' : '#8fc25a'; x.lineWidth = 1.7; x.lineCap = 'round';
      for (i = 0; i < nt; i++) {
        var a2 = Math.PI * (0.05 + 0.9 * (i + (front ? 0.25 : 0.75)) / nt), base = P(Math.cos(a2), Math.sin(a2), front, phi);
        var outv = [d[0] * Math.sin(a2), d[1] * Math.sin(a2), Math.cos(a2)];
        var tip = add(add(base, outv, 0.3), nI, 0.12 * shut);
        var b2 = proj(base), t2 = proj(tip);
        x.beginPath(); x.moveTo(b2[0], b2[1]); x.lineTo(t2[0], t2[1]); x.stroke();
      }
      return inVis;
    }
    function drawHairs(x, front, phi) {
      for (var k = 0; k < 3; k++) {
        var i = (front ? 3 : 0) + k, hp = HAIRS[k], b = proj(SUV(hp[0], hp[1], front, phi)), tp = hairTip(i, phi), fl = st.flash[i] != null ? T - st.flash[i] : 9;
        if (fl < 0.8) { x.fillStyle = 'rgba(255,226,120,' + (0.55 * (1 - fl / 0.8)).toFixed(3) + ')'; x.beginPath(); x.arc(tp[0], tp[1], 14, 0, Math.PI * 2); x.fill(); }
        x.strokeStyle = '#f7e6bd'; x.lineWidth = 2; x.beginPath(); x.moveTo(b[0], b[1]); x.lineTo(tp[0], tp[1]); x.stroke();
        x.fillStyle = '#fff6dc'; x.beginPath(); x.arc(tp[0], tp[1], 2.6, 0, Math.PI * 2); x.fill();
        if (st.phase === 'open' && st.count === 1 && lastHair === i) {
          var left = clamp((MEM - (T - st.lastAt)) / MEM, 0, 1);
          x.strokeStyle = '#ffd36b'; x.lineWidth = 2.5; x.beginPath(); x.arc(tp[0], tp[1], 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); x.stroke();
        }
      }
    }
    function bugAt(b, phi) { return proj(add(SUV(b.u, b.v, true, phi), inner(true, phi), 0.03)); }

    var cnv = stageCanvas('sci-canvas drag ft-canvas', 'A Venus flytrap seen from the front and above: two red lobes like an open clam, stiff teeth around the edges, and three tiny trigger hairs on each lobe. One touch on a hair does nothing; a second touch within about 20 seconds snaps the trap shut, and more touches from struggling prey seal it and start digestion.',
      function (W) { return W < 560 ? 360 : 390; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      lay.S = Math.min(W * (W < 560 ? 0.36 : 0.32), H * 0.4); lay.cx = W * 0.5; lay.cy = H * 0.6;
      if (reduce || !dt) vis = st.target; else vis += (st.target - vis) * Math.min(1, dt * (st.target < vis ? 16 : 1.2));
      if (dt) st.jig *= Math.exp(-dt * 3);
      var phi = Math.max(0, vis + (reduce ? 0 : Math.sin(t * 38) * 0.025 * st.jig));
      x.clearRect(0, 0, W, H);
      var bg = x.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, dk ? '#0c1712' : '#eef6e8'); bg.addColorStop(1, dk ? '#15261a' : '#d6e8cb'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      /* boggy ground, moss and two small traps further back */
      x.fillStyle = dk ? '#1d3320' : '#a9cf8f'; x.beginPath(); x.ellipse(W * 0.5, H + 30, W * 0.7, 70, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = dk ? 'rgba(150,200,120,.25)' : 'rgba(70,120,50,.25)'; for (var s = 0; s < 40; s++) { x.beginPath(); x.arc((s * 83) % W, H - 8 - (s * 37) % 26, 2, 0, Math.PI * 2); x.fill(); }
      [[0.12, 0.8, 0.5], [0.88, 0.76, 0.6]].forEach(function (q) {
        var X = W * q[0], Y = H * q[1], r = lay.S * 0.28 * q[2] * 2;
        x.strokeStyle = dk ? '#3d6b33' : '#6aa04c'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, H - 6); x.quadraticCurveTo(X + 6, Y + r, X, Y + r * 0.4); x.stroke();
        x.fillStyle = dk ? '#7a2a2a' : '#c0574a'; x.beginPath(); x.ellipse(X, Y, r * 0.75, r * 0.4, 0, Math.PI, 0); x.fill();
        x.fillStyle = dk ? '#3f7a34' : '#7fb85d'; x.beginPath(); x.ellipse(X, Y + 2, r * 0.75, r * 0.32, 0, 0, Math.PI); x.fill();
      });
      /* the leaf stalk: a flat green blade that joins the near end of the midrib */
      var e0 = proj([0, -0.02, 0.98]), el = proj([-0.16, -0.05, 1.5]), er = proj([0.16, -0.05, 1.5]);
      x.fillStyle = dk ? '#3c7a30' : '#5d9b43';
      x.beginPath(); x.moveTo(e0[0] - 5, e0[1]); x.quadraticCurveTo(el[0] - 14, el[1], W * 0.5 + lay.S * 0.62, H + 4); x.lineTo(W * 0.5 + lay.S * 0.95, H + 4); x.quadraticCurveTo(er[0] + 16, er[1], e0[0] + 6, e0[1] + 2); x.closePath(); x.fill();

      var digest = st.phase === 'digest', b = st.bug;
      var backIn = drawLobe(x, true, phi, dk);
      if (backIn && phi > 0.3) drawHairs(x, true, phi);
      /* the empty shell left after a meal */
      if (st.husk && phi > 0.3) { var hp = bugAt({ u: 0.05, v: 0.5 }, phi); x.save(); x.globalAlpha = 0.5; try { x.filter = 'grayscale(1)'; } catch (e) {} emoji(x, '🐜', hp[0], hp[1], 20, 0.4); x.restore(); }
      /* the insect, on the far lobe while the trap is open, inside it once it shuts */
      if (b && !b.out && !b.inside) { var bp = bugAt(b, phi); emoji(x, b.kind === 'ant' ? '🐜' : '🦟', bp[0], bp[1] - 4, b.kind === 'ant' ? 22 : 13, (b.dir || 0) + Math.PI / 2); }
      var frontIn = drawLobe(x, false, phi, dk);
      if (frontIn && phi > 0.3) drawHairs(x, false, phi);
      /* while it digests we look through the leaf: the ant fades as the juices work */
      if (b && !b.out && b.inside && digest) {
        var ip = proj([0, 0.3, 0.05]), win = x.createRadialGradient(ip[0], ip[1], 4, ip[0], ip[1], lay.S * 0.42);
        win.addColorStop(0, 'rgba(255,214,170,.55)'); win.addColorStop(1, 'rgba(255,214,170,0)'); x.fillStyle = win; x.beginPath(); x.arc(ip[0], ip[1], lay.S * 0.42, 0, Math.PI * 2); x.fill();
        x.save(); x.globalAlpha = clamp(1 - st.clock / 10, 0.15, 1) * 0.85; emoji(x, '🐜', ip[0], ip[1] - 2, 22, 0.5); x.restore();
        for (var j = 0; j < 9; j++) { var a = j * 0.7 + t * 0.6, rr2 = 18 + 10 * Math.sin(t * 1.3 + j); x.fillStyle = 'rgba(255,190,90,' + (0.35 + 0.25 * Math.sin(t * 2 + j)).toFixed(3) + ')'; x.beginPath(); x.arc(ip[0] + Math.cos(a) * rr2, ip[1] - 4 + Math.sin(a) * rr2 * 0.5, 3, 0, Math.PI * 2); x.fill(); }
      }
      /* a raindrop falling onto a hair */
      if (st.drop) { var tp = hairTip(st.drop.hair, phi), k = st.drop.k, y = lerp(-10, tp[1], k * k); x.fillStyle = '#7ec8f5'; x.beginPath(); x.moveTo(tp[0], y - 9); x.quadraticCurveTo(tp[0] + 5, y, tp[0], y + 3); x.quadraticCurveTo(tp[0] - 5, y, tp[0], y - 9); x.fill(); }
      /* the gnat squeezing out between the teeth */
      if (b && b.out) { var top = proj(P(0, 1.05, true, phi)), k2 = b.k; emoji(x, '🦟', top[0] + Math.sin(k2 * 18) * 6 + k2 * 90, top[1] - 6 - k2 * 120, 13, 0); }
      /* labels */
      var fs = W < 560 ? 10 : 11;
      pill(x, 'Touches counted: ' + st.count, W - 10, 22, 'right', dk, fs);
      if (st.phase === 'wait' || digest) pill(x, '🕒 ' + (st.unit === 'day' ? 'Day ' + Math.min(10, Math.ceil(st.clock + 0.01)) + ' of about 10' : Math.min(12, Math.ceil(st.clock + 0.01)) + ' of about 12 hours'), 10, 22, 'left', dk, fs);
      else if (digest === false && st.phase === 'open' && !b && !st.drop && st.count === 0) pill(x, '👆 Tap a trigger hair (the thin spikes)', 10, 22, 'left', dk, fs);
      if (digest) pill(x, 'Seeing through the leaf', 10, 44, 'left', dk, fs);
      if (phi > 0.6 && W >= 420) {
        var ht = hairTip(5, phi), th = proj(P(Math.cos(0.3 * Math.PI) * 1.3, Math.sin(0.3 * Math.PI) * 1.3, true, phi));
        pill(x, 'trigger hair', ht[0] + 26, ht[1] - 18, 'left', dk, fs);
        pill(x, 'teeth', th[0] + 10, th[1] - 4, 'left', dk, fs);
        x.strokeStyle = dk ? 'rgba(255,255,255,.55)' : 'rgba(40,20,20,.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(ht[0] + 4, ht[1] - 3); x.lineTo(ht[0] + 26, ht[1] - 14); x.stroke();
      }
    }
    cnv.cv.addEventListener('pointerdown', function (e) {
      if (st.phase !== 'open') return;
      var r = cnv.cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, best = -1, bd = e.pointerType === 'touch' ? 30 : 22;
      for (var i = 0; i < 6; i++) { if (!faceVis(i >= 3, vis)) continue; var tp = hairTip(i, vis), d = Math.hypot(tp[0] - mx, tp[1] - my); if (d < bd) { bd = d; best = i; } }
      if (best >= 0) { touch(best, 'you'); cnv.kick(); }
    });

    var bRain = btn('💧 A raindrop', rain, 'sm'), bAnt = btn('🐜 Let an ant in', function () { sendBug('ant'); }, 'sm primary'), bGnat = btn('🦟 A tiny gnat', function () { sendBug('gnat'); }, 'sm');
    var bSkip = btn('⏩ Wait 20 seconds', function () { if (st.phase === 'open' && st.count === 1) { st.lastAt = T - MEM - 0.05; tick(); } }, 'sm');
    var bNew = btn('↺ A new trap', function () { st = fresh(); vis = OPEN; lastHair = -1; say('intro'); ui(); cnv.kick(); }, 'sm');
    function ui() {
      var busy = st.phase !== 'open' || !!st.bug || !!st.drop;
      bRain.disabled = busy; bAnt.disabled = busy; bGnat.disabled = busy; bSkip.disabled = !(st.phase === 'open' && st.count === 1);
      [].forEach.call(ladder.children, function (el) { el.classList.toggle('on', st.count >= +el.getAttribute('data-n')); });
      var showMem = st.phase === 'open' && st.count === 1, left = clamp(MEM - (T - st.lastAt), 0, MEM);
      memEl.classList.toggle('on', showMem);
      memEl.querySelector('i').style.width = (showMem ? left / MEM * 100 : 0) + '%';
      memEl.querySelector('b').textContent = showMem ? Math.ceil(left) + ' s left' : 'no touch to remember';
    }
    root.appendChild(cnv.cv);
    root.appendChild(ladder);
    root.appendChild(memEl);
    root.appendChild(h('div', { class: 'btns ft-btns' }, [bAnt, bGnat, bRain, bSkip, bNew]));
    root.appendChild(out);
    say('intro'); ui();
    every(tick, 100);
  };

  /* ======================= 2. The touch-me-not that learns (Mimosa pudica) ======================= */
  M.mimosa = function (root, api) {
    var DUR = reduce ? 0.001 : 1, HOLD = reduce ? 2.5 : 5.5, got = {}, drops = 0, hist = [], month = false, dropT = -9, lastAmp = 1, W0 = 0;
    var NODES = [[0.22, -1, 1], [0.38, 1, 1], [0.54, -1, 0.94], [0.7, 1, 0.86], [0.84, -1, 0.76]];
    var leaves = NODES.map(function (d) { return { h: d[0], side: d[1], sc: d[2], ev: [], hit: null }; });
    function now() { return performance.now() / 1000; }
    function foldAt(lf, i, n, t) {
      var f = 0;
      lf.ev.forEach(function (e) {
        var dl = (e.kind === 'tip' ? (n - 1 - i) * 0.07 : i * 0.015) * DUR, cl = clamp((t - e.t0 - dl) / (0.45 * DUR), 0, 1), op = clamp((t - e.t0 - e.hold) / (3 * DUR), 0, 1);
        f = Math.max(f, e.amp * ease(cl) * (1 - ease(op)));
      });
      return f;
    }
    function droopAt(lf, t) {
      var f = 0;
      lf.ev.forEach(function (e) {
        var dl = (e.kind === 'tip' ? 0.8 : 0.25) * DUR, cl = clamp((t - e.t0 - dl) / (0.6 * DUR), 0, 1), op = clamp((t - e.t0 - e.hold - 0.4 * DUR) / (3 * DUR), 0, 1);
        f = Math.max(f, e.amp * ease(cl) * (1 - ease(op)));
      });
      return f;
    }
    function prune(t) { leaves.forEach(function (lf) { lf.ev = lf.ev.filter(function (e) { return t < e.t0 + e.hold + 4.5 * DUR; }); }); }
    function all(amp, delay) { var t = now() + delay; leaves.forEach(function (lf, j) { lf.ev.push({ t0: t + j * 0.12 * DUR, amp: amp, kind: 'all', hold: HOLD }); }); }
    var out = h('div', { class: 'narr', 'aria-live': 'polite' });
    var bars = h('div', { class: 'mm-bars', 'aria-label': 'How much the leaves folded after each drop' });
    function drawBars() {
      bars.innerHTML = '';
      if (!hist.length) { bars.appendChild(h('span', { class: 'muted' }, ['Each drop will add a bar here: how much the leaves folded.'])); return; }
      hist.slice(-14).forEach(function (a, i) {
        var n = hist.length - Math.min(14, hist.length) + i + 1;
        bars.appendChild(h('div', { class: 'mm-bar' + (a.month ? ' month' : '') }, [h('i', { style: 'height:' + Math.max(3, Math.round(a.v * 100)) + '%' }), h('small', {}, [a.month ? '28d' : '#' + n])]));
      });
    }
    function check() { if (got.learned && got.shake) api.done(); }
    function dropPot() {
      drops++; dropT = now();
      var amp = month ? 0.04 : Math.exp(-(drops - 1) / 2.2);
      lastAmp = amp; all(amp, 0.32 * DUR);
      hist.push({ v: amp, month: month }); drawBars();
      setTimeout(function () { sfx('thud'); }, reduce ? 0 : 300);
      var pct = Math.round(amp * 100);
      if (month) { out.innerHTML = '📅 <b>28 days later, drop it again: it still stays open.</b> In the 2014 experiment the plants remembered the lesson for at least 28 days, much longer than bees remember things. They have no brain, so this memory must be stored in their cells in some other way, which scientists are still working out.'; month = false; got.month = true; }
      else if (drops === 1) out.innerHTML = '📦 <b>The pot drops about 15 cm onto soft foam.</b> The plant cannot tell this from an animal brushing past, so every leaf folds. Folding costs it, though: a folded leaf cannot catch sunlight to make food. Drop it again.';
      else if (amp > 0.12) out.innerHTML = '📦 <b>Drop ' + drops + ': it folds less (' + pct + '%).</b> The fall never hurts it, so it is starting to treat the drop as harmless. Keep dropping.';
      else { out.innerHTML = '🧠 <b>Drop ' + drops + ': it has learned!</b> The leaves stay open (' + pct + '%), because the drop is harmless. Scientists call this <b>habituation</b>: getting used to something that does not matter. But is it just tired? Try shaking it.'; got.learned = true; }
      ui(); check(); cnv.kick();
    }
    function shake() {
      all(1, 0); sfx('rustle');
      if (got.learned) { got.shake = true; out.innerHTML = '🤚 <b>Shaken instead: every leaf folds at once!</b> So it was not tired or worn out. It learned to ignore one harmless thing, the drop, and still reacts to anything new. Now try "Wait a month".'; }
      else out.innerHTML = '🤚 <b>Shaken: it folds.</b> Of course: it has not learned anything yet. First drop the pot several times, then shake it to test what it learned.';
      ui(); check(); cnv.kick();
    }
    function wait() { if (!got.learned) return; month = true; out.innerHTML = '📅 <b>A month passes</b> (28 days) with no drops. Does it still remember? Drop the pot and see.'; ui(); }
    function fresh() { drops = 0; hist = []; month = false; lastAmp = 1; leaves.forEach(function (lf) { lf.ev = []; }); got.learned = false; drawBars(); out.innerHTML = '🌱 <b>A touch-me-not plant.</b> Tap a leaf to touch it, or drop the pot. Its leaves fold when something disturbs it. Can it learn that a harmless drop is nothing to fear?'; ui(); cnv.kick(); }
    var bDrop = btn('📦 Drop the pot', dropPot, 'sm primary'), bShake = btn('🤚 Shake it instead', shake, 'sm'), bWait = btn('📅 Wait a month', wait, 'sm'), bNew = btn('🌱 A new plant', fresh, 'sm');
    function ui() { bWait.disabled = !got.learned || month; bWait.classList.toggle('primary', !!(got.learned && got.shake && !month && !got.month)); }

    var cnv = stageCanvas('sci-canvas drag mm-canvas', 'A touch-me-not (mimosa) plant in a pot on soft foam. Each leaf is a stalk with two feathery rows of small leaflets. When the plant is touched or dropped, the leaflets fold up in pairs and the leaf droops, then slowly opens again. After many harmless drops, it stops folding.',
      function (W) { return W < 560 ? 380 : 380; }, draw);
    function draw(c, tt, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark(), t = now();
      prune(t);
      x.clearRect(0, 0, W, H);
      var bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, dk ? '#141322' : '#f6f2e9'); bg.addColorStop(1, dk ? '#1c1a2c' : '#ebe4d6'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
      /* the drop: the pot falls the last 15 cm and settles */
      var since = t - dropT, lift = 0;
      if (!reduce && since < 0.6) { if (since < 0.3) { var k = since / 0.3; lift = 42 * (1 - k * k); } else lift = -4 * Math.sin((since - 0.3) / 0.3 * Math.PI); }
      var cx = W * 0.5, foamY = H - 30, potH = 56, potW = 70, potTop = foamY - potH - lift;
      /* the ruler and the foam */
      var rx = cx + potW * 0.5 + 34;
      x.strokeStyle = dk ? 'rgba(236,234,255,.4)' : 'rgba(30,30,60,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(rx, foamY); x.lineTo(rx, foamY - 44); x.stroke();
      for (var q = 0; q <= 3; q++) { x.beginPath(); x.moveTo(rx - 4, foamY - q * 14.7); x.lineTo(rx + 4, foamY - q * 14.7); x.stroke(); }
      label(x, '15 cm drop', rx + 8, foamY - 38, dk ? 'rgba(236,234,255,.75)' : 'rgba(30,30,60,.7)', 'left', 10);
      x.fillStyle = dk ? '#6b6340' : '#f1d98a'; rr(x, cx - 120, foamY, 240, 16, 5); x.fill();
      label(x, 'soft foam', cx - 112, foamY + 12, dk ? 'rgba(20,20,20,.8)' : 'rgba(80,60,10,.8)', 'left', 10);
      /* the pot */
      x.fillStyle = '#c0703f'; x.beginPath(); x.moveTo(cx - potW / 2, potTop); x.lineTo(cx + potW / 2, potTop); x.lineTo(cx + potW * 0.38, potTop + potH); x.lineTo(cx - potW * 0.38, potTop + potH); x.closePath(); x.fill();
      x.fillStyle = '#d98852'; rr(x, cx - potW / 2 - 5, potTop - 4, potW + 10, 13, 4); x.fill();
      x.fillStyle = '#5a3b22'; x.beginPath(); x.ellipse(cx, potTop + 1, potW / 2 - 2, 4, 0, 0, Math.PI * 2); x.fill();
      /* the stem */
      var stemTop = Math.max(26, potTop - H * 0.62), sx = function (f) { return cx + Math.sin(f * 3) * 6; };
      x.strokeStyle = dk ? '#7c5a3a' : '#8a5a36'; x.lineWidth = 5; x.lineCap = 'round';
      x.beginPath(); x.moveTo(cx, potTop); x.quadraticCurveTo(cx + 10, (potTop + stemTop) / 2, sx(1), stemTop); x.stroke();
      /* a pink pom-pom flower at the top */
      var fx = sx(1), fy = stemTop - 8;
      for (var p = 0; p < 26; p++) { var a = p / 26 * Math.PI * 2; x.strokeStyle = 'rgba(236,120,190,.9)'; x.lineWidth = 1.3; x.beginPath(); x.moveTo(fx, fy); x.lineTo(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11); x.stroke(); x.fillStyle = '#f6c1e2'; x.beginPath(); x.arc(fx + Math.cos(a) * 11, fy + Math.sin(a) * 11, 1.4, 0, Math.PI * 2); x.fill(); }
      /* the leaves */
      var L = Math.min(H * 0.2, W * 0.22), LQ = Math.min(H * 0.24, W * 0.25), N = 11;
      leaves.forEach(function (lf) {
        var by = potTop + (stemTop - potTop) * lf.h, bx = cx + (lf.h > 0.5 ? Math.sin(lf.h * 3) * 6 : 4), side = lf.side, sc = lf.sc;
        var dr = droopAt(lf, t), a0 = side < 0 ? -Math.PI * 0.8 : -Math.PI * 0.2, th = a0 + side * dr * 0.95;
        var qx = bx + Math.cos(th) * L * sc, qy = by + Math.sin(th) * L * sc;
        x.strokeStyle = dk ? '#6aa84f' : '#4f8a3a'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(bx, by); x.lineTo(qx, qy); x.stroke();
        x.fillStyle = dk ? '#88c46a' : '#6aa84f'; x.beginPath(); x.ellipse(bx + Math.cos(th) * 5, by + Math.sin(th) * 5, 5, 3.4, th, 0, Math.PI * 2); x.fill();
        var avg = 0; for (var i = 0; i < N; i++) avg += foldAt(lf, i, N, t); avg /= N;
        var spread = 0.3 - 0.22 * avg;
        lf.hit = [qx, qy, []];
        [-1, 1].forEach(function (pp) {
          var pa = th + pp * spread, ex = qx + Math.cos(pa) * LQ * sc, ey = qy + Math.sin(pa) * LQ * sc;
          lf.hit[2].push([(qx + ex) / 2, (qy + ey) / 2], [ex, ey]);
          x.strokeStyle = dk ? '#6aa84f' : '#4f8a3a'; x.lineWidth = 1.6; x.beginPath(); x.moveTo(qx, qy); x.lineTo(ex, ey); x.stroke();
          for (var i2 = 0; i2 < N; i2++) {
            var s = 0.1 + 0.86 * i2 / (N - 1), px = qx + (ex - qx) * s, py = qy + (ey - qy) * s, f = foldAt(lf, i2, N, t);
            var ll = LQ * sc * 0.15 * (1 - 0.3 * Math.abs(s - 0.45)), open = lerp(1.32, 0.16, f);
            x.fillStyle = mixc(dk ? [120, 190, 95] : [98, 170, 72], dk ? [80, 130, 70] : [70, 120, 55], f);
            [-1, 1].forEach(function (sd) { var la = pa + sd * open, mx = px + Math.cos(la) * ll * 0.5, my = py + Math.sin(la) * ll * 0.5; x.beginPath(); x.ellipse(mx, my, ll * 0.5, ll * 0.19, la, 0, Math.PI * 2); x.fill(); });
          }
        });
      });
      var fs = W < 560 ? 10 : 11;
      pill(x, 'Drops so far: ' + drops, W - 10, 22, 'right', dk, fs);
      pill(x, '👆 Tap a leaf to touch it', 10, 22, 'left', dk, fs);
      if (reduce) return;
      /* keep the stage moving while anything is still folding or opening */
    }
    cnv.cv.addEventListener('pointerdown', function (e) {
      var r = cnv.cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, best = null, bd = e.pointerType === 'touch' ? 60 : 46;
      leaves.forEach(function (lf) { if (!lf.hit) return; [[lf.hit[0], lf.hit[1]]].concat(lf.hit[2]).forEach(function (p) { var d = Math.hypot(p[0] - mx, p[1] - my); if (d < bd) { bd = d; best = lf; } }); });
      if (!best) return;
      best.ev.push({ t0: now(), amp: 1, kind: 'tip', hold: HOLD }); sfx('rustle');
      out.innerHTML = '👆 <b>Touched!</b> The leaflets fold up pair by pair as an electrical signal travels along the leaf, and then the whole leaf droops. Small joints at the base of each leaflet (called <b>pulvini</b>) suddenly let water out of their cells, so they go limp. It opens again a few minutes later.';
      cnv.kick();
    });
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'btns mm-btns' }, [bDrop, bShake, bWait, bNew]));
    root.appendChild(h('div', { class: 'mm-chart' }, [h('div', { class: 'mm-head' }, [h('b', {}, ['How much it folded after each drop']), h('span', { class: 'muted' }, ['Taller bar = more folding'])]), bars]));
    root.appendChild(out);
    fresh();
    if (reduce) every(function () { cnv.kick(); }, 400);
  };

  /* ======================= 3. Sunflowers that follow the sun ======================= */
  M.suntrack = function (root, api) {
    var hr = 6.5, playing = !reduce, lamp = false, lampDays = 0, west = false, heater = false, got = {}, bees = [], visits = 0, lastVisits = null, bucket = '', W0 = 0;
    var tIn = h('input', { type: 'range', min: '0', max: '96', step: '1', value: String(Math.round(hr * 4)), 'aria-label': 'Time of day' }), tVal = h('b');
    tIn.addEventListener('input', function () { hr = +tIn.value / 4; playing = false; ui(); cnv.kick(); });
    var out = h('div', { class: 'narr', 'aria-live': 'polite' });
    var bPlay = btn('', function () { playing = !playing; ui(); }, 'sm');
    var bLamp = btn('', function () { lamp = !lamp; lampDays = 0; if (lamp) { got.lamp = true; hr = 6; playing = !reduce; } ui(); talk(true); check(); }, 'sm');
    var bWest = btn('', function () { west = !west; if (!west) heater = false; got.west = got.west || west; visits = 0; lastVisits = null; ui(); talk(true); }, 'sm');
    var bHeat = btn('', function () { heater = !heater; visits = 0; lastVisits = null; ui(); talk(true); }, 'sm');
    function check() { if (got.night && got.lamp) api.done(); }
    function clock(hh) { var h24 = ((hh % 24) + 24) % 24, H = Math.floor(h24), m = Math.floor((h24 - H) * 60 / 15) * 15, am = H < 12, h12 = H % 12 === 0 ? 12 : H % 12; return h12 + ':' + (m < 10 ? '0' : '') + m + (am ? ' am' : ' pm'); }
    /* -1 = the young plant faces east (left), +1 = it faces west (right) */
    function swing(hh) {
      var h24 = ((hh % 24) + 24) % 24;
      if (h24 >= 6 && h24 <= 18) return -1 + 2 * ease((h24 - 6) / 12);
      var k = h24 > 18 ? (h24 - 18) / 12 : (h24 + 6) / 12; return 1 - 2 * ease(k);
    }
    function amp() { return lamp ? Math.exp(-lampDays / 2.2) : 1; }
    function sunUp(hh) { var h24 = ((hh % 24) + 24) % 24; return h24 > 6 && h24 < 18 ? Math.sin(Math.PI * (h24 - 6) / 12) : 0; }
    function warmth(hh) {
      var h24 = ((hh % 24) + 24) % 24, air = 15 + 9 * clamp(Math.sin(Math.PI * (h24 - 8) / 14), 0, 1);
      if (lamp) return air;
      var a = Math.PI * (h24 - 6) / 12, sd = [-Math.cos(a), Math.sin(a)], n = west ? [0.94, 0.33] : [-0.94, 0.33];
      var on = h24 > 6 && h24 < 18 ? Math.max(0, sd[0] * n[0] + sd[1] * n[1]) : 0;
      return air + 9 * on * Math.min(1, sunUp(hh) * 2.5) + (heater && west && h24 > 6 && h24 < 14 ? 7 : 0);
    }
    function talk(force) {
      var h24 = ((hr % 24) + 24) % 24, b;
      if (lamp) b = 'lamp' + Math.min(4, Math.floor(lampDays));
      else if (h24 >= 18.5 || h24 < 5) b = 'night'; else if (h24 < 8.5) b = 'dawn'; else if (h24 < 12) b = 'morning'; else if (h24 < 15.5) b = 'noon'; else b = 'evening';
      if (b === bucket && !force) return;
      bucket = b;
      if (b === 'night') { got.night = true; check(); }
      var big = west ? (heater ? ' The big flower now faces west, but a heater warms its face in the morning, and the bees come back.' : ' The big flower is turned to face west, so the morning sun reaches only its back: its face stays cool, and far fewer bees visit.') : ' The big flower faces east all day: the morning sun warms its face quickly, and warm flowers get far more bee visits.';
      var T = {
        dawn: '🌅 <b>Dawn.</b> The young plant is already facing east, waiting for the sun. It turned back during the night, before the sun came up. How did it know? It has an inner clock.' + big,
        morning: '☀️ <b>Morning.</b> The <b>east side</b> of the young stem grows faster than the west side, so the stem bends and the bud tilts west, following the sun across the sky.' + big,
        noon: '🌞 <b>Midday.</b> Still turning: the east side keeps growing faster, a tiny bit every hour.' + big,
        evening: '🌇 <b>Sunset.</b> By evening the young plant faces west, where the sun goes down.' + big,
        night: '🌙 <b>Night.</b> Now the <b>west side</b> of the stem grows faster, so the bud swings back to face east before dawn. The sun is not even up: the plant is following its inner clock.',
        lamp0: '💡 <b>Indoors under a steady lamp.</b> The light never moves now. Watch the young plant: does it keep turning?',
        lamp1: '💡 <b>Day 2 under the steady lamp.</b> It still swings east by day and back at night, with no moving sun to follow. Its inner clock keeps time on its own, a bit like an alarm clock in a dark room.',
        lamp2: '💡 <b>Day 3.</b> The swings are getting smaller. Without the real sun to keep the clock in step, the movement fades after a few days.',
        lamp3: '💡 <b>Day 4.</b> Almost still. Scientists did this exact test in 2016: the plants kept swinging for a few days under a steady light. Go back outside to see it follow the sun again.',
        lamp4: '💡 <b>Many days under the lamp.</b> The swinging has faded away. Go back outside to see it follow the sun again.'
      };
      out.innerHTML = T[b];
    }
    function ui() {
      tIn.value = String(Math.round((((hr % 24) + 24) % 24) * 4));
      tVal.textContent = clock(hr) + (lamp ? ' (day ' + (Math.floor(lampDays) + 1) + ' under the lamp)' : '');
      bPlay.textContent = playing ? '⏸️ Pause' : '▶️ Play the day'; bPlay.classList.toggle('primary', !playing);
      bLamp.textContent = lamp ? '☀️ Back outside' : '💡 Move indoors: a steady lamp'; bLamp.classList.toggle('primary', !!(!lamp && got.night && !got.lamp));
      bWest.textContent = west ? '🧭 Turn it back to face east' : '🧭 Turn the big flower to face west';
      bHeat.textContent = heater ? '🔥 Heater off' : '🔥 Warm its face with a heater'; bHeat.hidden = !west || lamp; bWest.hidden = lamp;
    }

    var cnv = stageCanvas('sci-canvas sun-canvas', 'A young sunflower and a grown-up sunflower in a field. The sun moves from east (left) to west (right). The young plant\'s bud follows the sun during the day and swings back to the east at night. The grown-up flower faces east all day, and bees visit it when its face is warm.',
      function (W) { return W < 560 ? 380 : 380; }, draw);
    function draw(c, t, dt) {
      var x = c.ctx, W = c.W, H = c.H, dk = dark();
      if (playing && dt) {
        var before = hr; hr += dt * 1.6;
        if (Math.floor(before / 24) !== Math.floor(hr / 24)) { if (lamp) lampDays++; lastVisits = visits; visits = 0; }
        if (Math.floor(before * 4) !== Math.floor(hr * 4)) ui();
        talk(false);
      }
      var h24 = ((hr % 24) + 24) % 24, gy = H - 62, up = sunUp(hr);
      x.clearRect(0, 0, W, H);
      /* the sky (or the room, under the lamp) */
      var sky = x.createLinearGradient(0, 0, 0, gy);
      if (lamp) { sky.addColorStop(0, dk ? '#232236' : '#e9e6f2'); sky.addColorStop(1, dk ? '#2d2b44' : '#d9d5e8'); }
      else {
        var day = clamp(up * 2.2, 0, 1), dusk = clamp(1 - Math.abs(up - 0.12) / 0.2, 0, 1) * (h24 > 5 && h24 < 19 ? 1 : 0);
        sky.addColorStop(0, mixc([12, 16, 48], [86, 160, 228], day)); sky.addColorStop(1, mixc(mixc2([22, 28, 70], [170, 214, 245], day), [246, 170, 110], dusk * 0.8));
      }
      x.fillStyle = sky; x.fillRect(0, 0, W, gy);
      if (!lamp && up < 0.1) { for (var s = 0; s < 50; s++) { x.fillStyle = 'rgba(255,255,255,' + (0.3 + (s % 4) * 0.15) * (1 - up * 10) + ')'; x.fillRect((s * 113) % W, (s * 47) % (gy - 20), 1.4, 1.4); } }
      /* the sun moves on an arc from east (left) to west (right); the moon at night */
      var cxs = W / 2, R = W * 0.42, Ry = gy * 0.78;
      if (lamp) {
        x.strokeStyle = dk ? '#777' : '#888'; x.lineWidth = 2; x.beginPath(); x.moveTo(W * 0.5, 0); x.lineTo(W * 0.5, 22); x.stroke();
        x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(W * 0.5, 30, 11, 0, Math.PI * 2); x.fill();
        var cone = x.createRadialGradient(W * 0.5, 30, 5, W * 0.5, 30, gy); cone.addColorStop(0, 'rgba(255,240,190,.45)'); cone.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = cone; x.fillRect(0, 0, W, gy);
      } else if (h24 > 5.6 && h24 < 18.4) {
        var a = Math.PI * (h24 - 6) / 12, sx = cxs - Math.cos(a) * R, sy = gy - Math.sin(a) * Ry;
        var glow = x.createRadialGradient(sx, sy, 4, sx, sy, 46); glow.addColorStop(0, 'rgba(255,236,150,.9)'); glow.addColorStop(1, 'rgba(255,200,100,0)'); x.fillStyle = glow; x.beginPath(); x.arc(sx, sy, 46, 0, Math.PI * 2); x.fill();
        x.fillStyle = up < 0.2 ? '#ffb15e' : '#fff1a8'; x.beginPath(); x.arc(sx, sy, 15, 0, Math.PI * 2); x.fill();
      } else {
        var a2 = Math.PI * (((h24 - 18 + 24) % 24) / 12), mx = cxs - Math.cos(a2) * R, my = gy - Math.sin(a2) * Ry * 0.9;
        var mg = x.createRadialGradient(mx, my, 2, mx, my, 30); mg.addColorStop(0, 'rgba(232,236,255,.5)'); mg.addColorStop(1, 'rgba(232,236,255,0)'); x.fillStyle = mg; x.beginPath(); x.arc(mx, my, 30, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#e8ecff'; x.beginPath(); x.arc(mx, my, 10, 0, Math.PI * 2); x.fill();
      }
      /* ground */
      x.fillStyle = lamp ? (dk ? '#3b2f28' : '#a98a6c') : (dk ? '#1f3a1f' : '#6fa95a'); x.fillRect(0, gy, W, H - gy);
      var fs = W < 560 ? 10 : 11;
      if (!lamp) { label(x, '⬅ East (sunrise)', 10, gy + 20, dk ? 'rgba(236,234,255,.85)' : 'rgba(20,40,20,.85)', 'left', fs); label(x, 'West (sunset) ➡', W - 10, gy + 20, dk ? 'rgba(236,234,255,.85)' : 'rgba(20,40,20,.85)', 'right', fs); }
      else label(x, 'Indoors: the light never moves', W / 2, gy + 20, dk ? 'rgba(236,234,255,.85)' : 'rgba(40,30,20,.85)', 'center', fs);

      /* the young plant: the side of the stem that grows faster glows */
      var yx = W * (W < 560 ? 0.3 : 0.32), sh = Math.min(H * 0.42, 170), sw = swing(hr) * amp(), tipX = yx + sw * sh * 0.32, tipY = gy - sh, grow = (h24 >= 6 && h24 < 18) ? -1 : 1;
      x.strokeStyle = dk ? '#5f9e45' : '#4b8a35'; x.lineWidth = 7; x.lineCap = 'round';
      x.beginPath(); x.moveTo(yx, gy); x.quadraticCurveTo(yx, gy - sh * 0.62, tipX, tipY); x.stroke();
      /* the growing side: little moving dashes */
      if (!lamp || amp() > 0.08) {
        x.save(); x.strokeStyle = 'rgba(255,226,120,.95)'; x.lineWidth = 2.4; x.setLineDash([5, 6]); x.lineDashOffset = reduce ? 0 : -t * 18;
        x.beginPath(); x.moveTo(yx + grow * 4.5, gy - 4); x.quadraticCurveTo(yx + grow * 4.5, gy - sh * 0.62, tipX + grow * 4.5, tipY + 8); x.stroke(); x.restore();
        pill(x, grow < 0 ? 'East side growing faster' : 'West side growing faster', clamp(tipX, 90, W - 90), tipY - 30, 'center', dk, fs);
      }
      /* leaves on the young stem */
      [[0.35, -1], [0.55, 1]].forEach(function (lv) { var py = gy - sh * lv[0], px = yx + sw * sh * 0.32 * lv[0] * lv[0]; x.fillStyle = dk ? '#6fb34f' : '#5ea043'; x.beginPath(); x.ellipse(px + lv[1] * 16, py, 16, 7, lv[1] * -0.4, 0, Math.PI * 2); x.fill(); });
      /* the bud, tilted towards where it is facing */
      x.save(); x.translate(tipX, tipY); x.rotate(sw * 1.0);
      x.fillStyle = dk ? '#7cbf55' : '#5c9e3f'; for (var b = 0; b < 10; b++) { var ba = b / 10 * Math.PI * 2; x.beginPath(); x.moveTo(Math.cos(ba) * 7, Math.sin(ba) * 7 - 6); x.lineTo(Math.cos(ba + 0.3) * 15, Math.sin(ba + 0.3) * 15 - 6); x.lineTo(Math.cos(ba + 0.6) * 7, Math.sin(ba + 0.6) * 7 - 6); x.fill(); }
      x.fillStyle = dk ? '#4e8f35' : '#3f7a2b'; x.beginPath(); x.arc(0, -6, 9, 0, Math.PI * 2); x.fill();
      x.restore();
      pill(x, 'Young plant (still growing)', yx, gy + 40, 'center', dk, fs);

      /* the grown-up flower faces east all day (or west, if you turn it) */
      var mxp = W * (W < 560 ? 0.72 : 0.7), mh = Math.min(H * 0.5, 200), hx = mxp + (west ? 10 : -10), hy = gy - mh, face = west ? 1 : -1, warm = warmth(hr);
      x.strokeStyle = dk ? '#5f9e45' : '#4b8a35'; x.lineWidth = 9; x.beginPath(); x.moveTo(mxp, gy); x.quadraticCurveTo(mxp, gy - mh * 0.7, hx - face * 4, hy + 10); x.stroke();
      [[0.3, -1], [0.45, 1], [0.6, -1]].forEach(function (lv) { var py = gy - mh * lv[0]; x.fillStyle = dk ? '#6fb34f' : '#5ea043'; x.beginPath(); x.ellipse(mxp + lv[1] * 22, py, 22, 9, lv[1] * -0.35, 0, Math.PI * 2); x.fill(); });
      /* the head seen from the side: the back is green, the face has yellow petals */
      x.save(); x.translate(hx, hy); x.rotate(face * -0.25);
      x.fillStyle = dk ? '#3f7a2b' : '#4f8a35'; x.beginPath(); x.ellipse(-face * 3, 0, 12, 34, 0, 0, Math.PI * 2); x.fill();
      for (var pt = 0; pt < 14; pt++) { var pa = -Math.PI / 2 + (pt + 0.5) / 14 * Math.PI; x.fillStyle = pt % 2 ? '#f2b705' : '#ffcd29'; x.beginPath(); x.ellipse(face * 6 + face * Math.cos(pa) * 10, Math.sin(pa) * 40, 13, 5, pa * 0.4 * face, 0, Math.PI * 2); x.fill(); }
      x.fillStyle = '#5a3613'; x.beginPath(); x.ellipse(face * 8, 0, 9, 30, 0, 0, Math.PI * 2); x.fill();
      x.restore();
      var hot = clamp((warm - 18) / 12, 0, 1);
      pill(x, '🌡️ Face ' + Math.round(warm) + '°C', hx + face * 34, hy - 46, face < 0 ? 'right' : 'left', dk, fs);
      pill(x, 'Grown-up flower (stopped growing)', mxp, gy + 40, 'center', dk, fs);
      /* bees come to a warm face in the daytime */
      if (!reduce && dt && !lamp && h24 > 7 && h24 < 17) { var rate = 2.2 * Math.pow(hot, 2); if (Math.random() < rate * dt) bees.push({ x: face < 0 ? -20 : W + 20, y: hy - 60 + Math.random() * 100, t: 0, sx: 0, sy: 0, arrived: false }); }
      for (var i = bees.length - 1; i >= 0; i--) {
        var be = bees[i], tx = hx + face * 22, ty = hy + (i % 5 - 2) * 9;
        if (!be.arrived) { var dx = tx - be.x, dy = ty - be.y, d = Math.hypot(dx, dy); if (d < 6) { be.arrived = true; visits++; } else { be.x += dx / d * 150 * dt; be.y += dy / d * 150 * dt + Math.sin(t * 9 + i) * 0.8; } }
        else { be.t += dt; if (be.t > 1.4) { be.x += 160 * dt * face; be.y -= 40 * dt; } }
        if (be.t > 3) { bees.splice(i, 1); continue; }
        emoji(x, '🐝', be.x, be.y, 15, 0);
      }
      pill(x, '🐝 Bee visits today: ' + visits + (lastVisits != null ? '  (yesterday ' + lastVisits + ')' : ''), W - 10, 22, 'right', dk, fs);
      pill(x, '🕒 ' + clock(hr), 10, 22, 'left', dk, fs);
    }
    function mixc2(a, b, k) { return [0, 1, 2].map(function (i) { return lerp(a[i], b[i], clamp(k, 0, 1)); }); }
    root.appendChild(cnv.cv);
    root.appendChild(h('div', { class: 'controls sun-ctl' }, [h('label', { class: 'field' }, [h('span', {}, ['🕒 Time of day: ', tVal]), tIn]), bPlay]));
    root.appendChild(h('div', { class: 'btns sun-btns' }, [bLamp, bWest, bHeat]));
    root.appendChild(out);
    root.appendChild(h('p', { class: 'sun-fact muted' }, ['In the 2016 study, east-facing flower heads warmed up faster in the morning and got about 5 times more visits from bees and other pollinators than heads turned to face west. Warming the west-facing heads with a heater brought the visitors back.']));
    ui(); talk(true);
    if (reduce) every(function () { cnv.kick(); }, 500);
  };
})();
