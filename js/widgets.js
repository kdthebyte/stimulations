/* Simulation · small visuals for theory cards. Each widget is a function that returns one element.
   A theory card shows one when its content entry has `widget: '<name>'` (see app.js theoryCard). */
(function () {
  var h = window.h, W = {};
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function alive(el) { return document.body.contains(el); }
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  function canvas(cls, H, label) {
    var cv = h('canvas', { class: cls, role: 'img', 'aria-label': label });
    var o = { cv: cv, ctx: cv.getContext('2d'), W: 0, H: H, DPR: Math.min(window.devicePixelRatio || 1, 2) };
    o.size = function () { o.W = cv.clientWidth || 600; cv.style.height = o.H + 'px'; cv.width = Math.round(o.W * o.DPR); cv.height = Math.round(o.H * o.DPR); o.ctx.setTransform(o.DPR, 0, 0, o.DPR, 0, 0); };
    /* draw(now) every frame while on screen; with reduced motion, only when asked */
    o.loop = function (draw) {
      function frame(now) { if (!alive(cv)) return; if (cv.clientWidth && Math.abs(cv.clientWidth - o.W) > 1) o.size(); draw(now); requestAnimationFrame(frame); }
      requestAnimationFrame(function () { o.size(); draw(performance.now()); if (!reduce) requestAnimationFrame(frame); });
      if (reduce) window.addEventListener('resize', function () { if (alive(cv)) { o.size(); draw(performance.now()); } });
    };
    return o;
  }
  function rr(x, X, Y, w, hh, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + hh, r); x.arcTo(X + w, Y + hh, X, Y + hh, r); x.arcTo(X, Y + hh, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  /* ---------- White bear: two 20-second rounds, with and without a replacement thought ---------- */
  W.whitebear = function () {
    var SECS = 20, round = 0, left = 0, timer = null, counts = [null, null];
    var wrap = h('div', { class: 'wb' });
    var clock = h('div', { class: 'wb-clock' }, [h('b', {}, [String(SECS)]), h('small', {}, ['seconds'])]);
    var bear = h('button', { class: 'wb-bear', type: 'button', disabled: '' }, [h('span', { class: 'wb-emo' }, ['🐻‍❄️']), h('small', {}, ['A bear popped up!'])]);
    var tally = h('div', { class: 'wb-tally', 'aria-live': 'polite' }, ['0']);
    var go = h('button', { class: 'btn sm primary', type: 'button' }, ['▶ Round 1: don\'t think of a white bear']);
    var note = h('p', { class: 'wb-note', 'aria-live': 'polite', html: 'Press start, then keep the white bear out of your head for ' + SECS + ' seconds. Press the bear every time it sneaks in. Be honest!' });
    var bars = h('div', { class: 'wb-bars' });
    var field = h('div', { class: 'wb-field' }, [clock, bear, tally]);
    wrap.appendChild(field); wrap.appendChild(h('div', { class: 'wb-row' }, [go, note])); wrap.appendChild(bars);
    var n = 0;
    bear.addEventListener('click', function () {
      if (!timer) return;
      n++; tally.textContent = String(n);
      var f = h('span', { class: 'wb-float', 'aria-hidden': 'true' }, ['🐻‍❄️']);
      f.style.left = (20 + Math.random() * 60) + '%'; field.appendChild(f);
      setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1400);
    });
    function drawBars() {
      bars.innerHTML = '';
      var mx = Math.max(1, counts[0] || 0, counts[1] || 0);
      [['Round 1: just "don\'t"', counts[0]], ['Round 2: switch to a red car', counts[1]]].forEach(function (r, i) {
        if (r[1] == null) return;
        bars.appendChild(h('div', { class: 'wb-bar' + (i ? ' two' : '') }, [h('span', {}, [r[0]]), h('i', { style: 'width:' + Math.max(4, r[1] / mx * 100) + '%' }), h('b', {}, [r[1] + (r[1] === 1 ? ' bear' : ' bears')])]));
      });
    }
    function finish() {
      clearInterval(timer); timer = null; bear.disabled = true; field.classList.remove('on');
      counts[round] = n; drawBars();
      if (round === 0) {
        note.innerHTML = 'Time! The bear came back <b>' + n + (n === 1 ? ' time' : ' times') + '</b>. Trying not to think of it keeps a part of your mind checking for it. Now try the trick from Wegner\'s later study.';
        go.textContent = '▶ Round 2: whenever the bear comes, picture a red car instead'; round = 1;
      } else {
        var a = counts[0], b = counts[1];
        note.innerHTML = b < a ? 'Fewer bears (<b>' + b + '</b> instead of <b>' + a + '</b>). Giving your mind something else to hold works better than "don\'t".' : b === a ? 'The same number both times. For many people the red car helps more with time: the bear fades faster when the mind has somewhere else to go.' : 'More bears this time! That can happen: the first round "primed" the bear. In Wegner\'s studies, people who had pushed a thought away first often had it bounce back even more.';
        go.textContent = '↺ Start again'; round = 2;
      }
      go.disabled = false;
    }
    go.addEventListener('click', function () {
      if (round === 2) { round = 0; counts = [null, null]; drawBars(); go.textContent = '▶ Round 1: don\'t think of a white bear'; note.innerHTML = 'Press start, then keep the white bear out of your head for ' + SECS + ' seconds.'; tally.textContent = '0'; clock.firstChild.textContent = String(SECS); return; }
      n = 0; tally.textContent = '0'; left = SECS; clock.firstChild.textContent = String(left);
      bear.disabled = false; go.disabled = true; field.classList.add('on');
      note.innerHTML = round === 0 ? '<b>Don\'t think of a white bear.</b> Press the bear each time it appears.' : '<b>Whenever the bear appears, picture a shiny red car instead</b>, and still press the bear.';
      timer = setInterval(function () {
        if (!alive(wrap)) { clearInterval(timer); timer = null; return; }
        left--; clock.firstChild.textContent = String(left);
        if (left <= 0) finish();
      }, 1000);
      bear.focus();
    });
    return wrap;
  };

  /* ---------- Zeigarnik: open loops circling in your head until you close them ---------- */
  W.loops = function () {
    var tasks = ['Reply to Anu', 'Finish lab 3', 'Pay the phone bill', 'Book the bus ticket', 'Return the library book'];
    var wrap = h('div', { class: 'lp' }), head = h('div', { class: 'lp-head', 'aria-hidden': 'true' }), paper = h('div', { class: 'lp-paper', 'aria-hidden': 'true' }, [h('b', {}, ['📝 Paper'])]);
    var list = h('div', { class: 'lp-list' }), meter = h('div', { class: 'lp-meter' }, [h('span', {}, ['Mind load']), h('i'), h('b')]);
    var bubbles = tasks.map(function (t, i) {
      var b = h('span', { class: 'lp-bub', style: 'animation-delay:' + (-i * 1.7) + 's;--r:' + (34 + (i % 3) * 9) + 'px' }, [t]);
      b.style.setProperty('--a0', (i * 72) + 'deg'); head.appendChild(b); return b;
    });
    var state = tasks.map(function () { return 0; }); /* 0 open, 1 done, 2 written down */
    function upd() {
      var open = state.filter(function (s) { return s === 0; }).length, pct = open / tasks.length * 100;
      meter.querySelector('i').style.width = pct + '%'; meter.querySelector('b').textContent = open + ' open loop' + (open === 1 ? '' : 's');
      head.classList.toggle('calm', open === 0);
    }
    tasks.forEach(function (t, i) {
      var cb = h('input', { type: 'checkbox', id: 'lp-' + i + '-' + Math.random().toString(36).slice(2, 6) });
      cb.addEventListener('change', function () {
        if (cb.checked) { state[i] = 1; bubbles[i].classList.add('done'); } else { state[i] = 0; bubbles[i].classList.remove('done', 'paper'); paper.classList.remove('on'); }
        upd();
      });
      list.appendChild(h('label', { for: cb.id }, [cb, ' ' + t]));
    });
    var write = h('button', { class: 'btn sm', type: 'button' }, ['📝 Write the rest on paper']);
    write.addEventListener('click', function () { state.forEach(function (s, i) { if (s === 0) { state[i] = 2; bubbles[i].classList.add('paper'); } }); paper.classList.add('on'); upd(); });
    wrap.appendChild(h('div', { class: 'lp-scene' }, [head, paper]));
    wrap.appendChild(h('div', { class: 'lp-side' }, [meter, list, write, h('p', { class: 'muted small' }, ['Tick a task to close its loop. Writing a loop down also lets your mind stop circling it, and you still will not forget it.'])]));
    upd();
    return wrap;
  };

  /* ---------- Spotlight effect: how many people are really looking at you ---------- */
  W.spotlight = function () {
    var wrap = h('div', { class: 'sp' }), feels = true, k = 1, kTo = 1, last = performance.now();
    var c = canvas('sp-canvas', 250, 'A room of 20 people around you. In "how it feels", all of them stare at you. In "how it is", only about a quarter look; the rest look at their phones, each other or the board.');
    var b1 = h('button', { class: 'btn sm primary', type: 'button' }, ['😳 How it feels']), b2 = h('button', { class: 'btn sm', type: 'button' }, ['🙂 How it really is']);
    var note = h('p', { class: 'sp-note', 'aria-live': 'polite' });
    function set(f) {
      feels = f; kTo = f ? 1 : 0; b1.className = 'btn sm' + (f ? ' primary' : ''); b2.className = 'btn sm' + (f ? '' : ' primary');
      note.innerHTML = f ? 'You walk in wearing the "embarrassing" T-shirt. <b>It feels like the whole room is staring.</b> The T-shirt students guessed about half noticed.' : 'In the real study, <b>only about a quarter noticed.</b> Everyone else was busy with their own phone, friends and worries.';
      if (reduce) { k = kTo; draw(performance.now()); }
    }
    b1.addEventListener('click', function () { set(true); }); b2.addEventListener('click', function () { set(false); });
    var R = Math.random, people = [];
    for (var i = 0; i < 20; i++) {
      var row = i < 7 ? 0 : i < 14 ? 1 : 2, col = row === 2 ? i - 14 : i - row * 7, n = row === 2 ? 6 : 7;
      people.push({ u: (col + 0.5) / n, row: row, looks: [1, 5, 9, 12, 16].indexOf(i) >= 0, what: ['phone', 'friend', 'board', 'phone', 'friend'][i % 5], hue: [205, 330, 28, 160, 260, 45][i % 6], ph: R() * 6 });
    }
    function draw(now) {
      var x = c.ctx, Wd = c.W, H = c.H, t = now / 1000, dk = dark();
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      k += (kTo - k) * Math.min(1, dt * 4);
      x.clearRect(0, 0, Wd, H);
      x.fillStyle = dk ? '#14152a' : '#e8e9f1'; x.fillRect(0, 0, Wd, H);
      /* the board at the back */
      x.fillStyle = dk ? '#232542' : '#cfd3e2'; rr(x, Wd * 0.3, 10, Wd * 0.4, 22, 6); x.fill();
      x.fillStyle = dk ? 'rgba(255,255,255,.5)' : 'rgba(40,40,70,.5)'; x.font = '600 11px Urbanist, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('board', Wd * 0.5, 25);
      var you = { x: Wd * 0.5, y: H - 34 };
      /* spotlight cone */
      var g = x.createRadialGradient(you.x, you.y, 4, you.x, you.y, 90 + 40 * k);
      g.addColorStop(0, 'rgba(255,214,120,' + (0.18 + 0.32 * k) + ')'); g.addColorStop(1, 'rgba(255,214,120,0)');
      x.fillStyle = g; x.beginPath(); x.arc(you.x, you.y, 130, 0, 7); x.fill();
      people.forEach(function (p) {
        var px = 30 + p.u * (Wd - 60), py = 58 + p.row * 46 + (p.row === 2 ? 0 : 0);
        if (p.row === 2 && Math.abs(px - you.x) < 70) px += px < you.x ? -40 : 40;
        var look = p.looks ? 1 : k;   /* 0..1 how much this person looks at you */
        /* gaze target when not looking at you */
        var tx, ty;
        if (p.what === 'phone') { tx = px + 3; ty = py + 18; }
        else if (p.what === 'board') { tx = Wd * 0.5; ty = 18; }
        else { tx = px + (p.u < 0.5 ? 40 : -40); ty = py; }
        var gx = tx + (you.x - tx) * look, gy = ty + (you.y - ty) * look;
        /* gaze line */
        if (look > 0.5) { x.strokeStyle = 'rgba(255,190,90,' + (0.12 + 0.25 * (look - 0.5)) + ')'; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(you.x, you.y - 10); x.stroke(); }
        /* head */
        x.fillStyle = 'hsl(' + p.hue + ',45%,' + (dk ? 62 : 58) + '%)'; x.beginPath(); x.arc(px, py, 12, 0, 7); x.fill();
        var dx = gx - px, dy = gy - py, dl = Math.hypot(dx, dy) || 1;
        x.fillStyle = '#fff'; [-4, 4].forEach(function (o) { x.beginPath(); x.arc(px + o, py - 2, 3.2, 0, 7); x.fill(); });
        x.fillStyle = '#1d1b33'; [-4, 4].forEach(function (o) { x.beginPath(); x.arc(px + o + dx / dl * 1.6, py - 2 + dy / dl * 1.6, 1.6, 0, 7); x.fill(); });
        if (p.what === 'phone' && look < 0.5) { x.fillStyle = dk ? '#7ad7ff' : '#3a7bd5'; rr(x, px - 4, py + 13, 8, 11, 2); x.fill(); }
      });
      /* you */
      x.font = '30px ' + EMO; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(k > 0.5 ? '😳' : '🙂', you.x, you.y - 6);
      x.fillStyle = '#e23b4e'; rr(x, you.x - 16, you.y + 12, 32, 16, 5); x.fill();
      x.font = '11px ' + EMO; x.fillText('🎤', you.x, you.y + 20);
      x.textBaseline = 'alphabetic';
      var lookers = people.filter(function (p) { return p.looks; }).length, shown = Math.round(lookers + (people.length - lookers) * k);
      x.font = '600 12px Urbanist, system-ui, sans-serif'; x.textAlign = 'left'; x.fillStyle = dk ? 'rgba(236,234,255,.85)' : 'rgba(30,30,60,.8)';
      x.fillText('Looking at you: ' + shown + ' of ' + people.length, 12, H - 10);
    }
    wrap.appendChild(c.cv); wrap.appendChild(h('div', { class: 'sp-row' }, [b1, b2, note]));
    set(true); c.loop(draw);
    return wrap;
  };

  /* ---------- Big rocks first: the jar ---------- */
  W.jar = function () {
    var wrap = h('div', { class: 'jar' }), mode = null, t0 = 0;
    var c = canvas('jar-canvas', 280, 'A glass jar. Filled with sand and pebbles first, the three big rocks (health, family, learning) do not fit. Filled with the big rocks first, the pebbles and sand flow into the gaps and everything fits.');
    var bA = h('button', { class: 'btn sm', type: 'button' }, ['⏳ Sand and pebbles first']), bB = h('button', { class: 'btn sm primary', type: 'button' }, ['🪨 Big rocks first']);
    var note = h('p', { class: 'jar-note', 'aria-live': 'polite', html: 'Pick an order to fill the jar.' });
    var ROCKS = ['Health', 'Family', 'Learning'], PEB = 16;
    var pebSeed = []; for (var i = 0; i < PEB; i++) pebSeed.push({ a: Math.random(), b: Math.random(), r: 8 + Math.random() * 4 });
    function start(m) { mode = m; t0 = performance.now(); bA.className = 'btn sm' + (m === 'sand' ? ' primary' : ''); bB.className = 'btn sm' + (m === 'rocks' ? ' primary' : ''); note.innerHTML = m === 'sand' ? 'Sand first (scrolling, notifications), then pebbles (errands)…' : 'Big rocks first (health, family, learning)…'; if (reduce) { t0 -= 10000; draw(performance.now()); } }
    bA.addEventListener('click', function () { start('sand'); }); bB.addEventListener('click', function () { start('rocks'); });
    function draw(now) {
      var x = c.ctx, Wd = c.W, H = c.H, dk = dark(), t = mode ? (now - t0) / 1000 : 0;
      x.clearRect(0, 0, Wd, H); x.fillStyle = dk ? '#14152a' : '#e8e9f1'; x.fillRect(0, 0, Wd, H);
      var jw = Math.min(210, Math.max(160, Wd * 0.42)), jh = 200, jx = Wd * 0.5 - jw / 2, jy = H - 18 - jh, floor = H - 18;
      /* table */
      x.fillStyle = dk ? '#2a2c48' : '#cfd2e0'; x.fillRect(0, floor, Wd, 18);
      var inner = { l: jx + 8, r: jx + jw - 8, b: floor - 8, t: jy + 26 };
      var sandCol = dk ? '#c9a86a' : '#d9b97a', pebCol = dk ? '#8d93a8' : '#9aa0b3', rockCol = dk ? '#6c7088' : '#7d8296';
      var rockR = Math.min(38, jw * 0.2);
      var done = false;
      if (mode) {
        var sandTop, rocks = [], pebs = [];
        if (mode === 'sand') {
          var ks = ease(t / 1.4), level = 0.6 * ks;
          sandTop = inner.b - (inner.b - inner.t) * level;
          pebSeed.forEach(function (p, i) { var kk = ease((t - 1.5 - i * 0.05) / 0.6); if (kk <= 0) return; var tx = inner.l + 12 + p.a * (inner.r - inner.l - 24), ty = sandTop - 6 - p.b * 26; pebs.push({ x: tx, y: jy - 30 + (ty - jy + 30) * kk, r: p.r }); });
          var pebTop = sandTop - 34;
          ROCKS.forEach(function (name, i) {
            var kk = ease((t - 2.8 - i * 0.55) / 0.7); if (kk <= 0) return;
            if (i === 0) rocks.push({ x: Wd / 2, y: jy - 40 + (pebTop - rockR + 18 - jy + 40) * kk, name: name, out: false });
            else { var side = i === 1 ? -1 : 1, tx = Wd / 2 + side * (jw / 2 + rockR + 26), ty = floor - rockR; rocks.push({ x: Wd / 2 + (tx - Wd / 2) * kk, y: jy - 40 + (ty - jy + 40) * kk - Math.sin(kk * Math.PI) * 40, name: name, out: kk > 0.6 }); }
          });
          done = t > 4.4;
          if (done) note.innerHTML = '<b>The big rocks do not fit.</b> Health and Family are left outside the jar, while scrolling and errands filled it. That is a week where the small stuff went in first.';
        } else {
          var spots = [[-0.52, 0.0], [0.52, 0.0], [0, 1.55]];
          ROCKS.forEach(function (name, i) { var kk = ease((t - i * 0.45) / 0.7); if (kk <= 0) return; var tx = Wd / 2 + spots[i][0] * rockR * 2, ty = inner.b - rockR - spots[i][1] * rockR; rocks.push({ x: tx, y: jy - 40 + (ty - jy + 40) * kk, name: name }); });
          pebSeed.forEach(function (p, i) {
            var kk = ease((t - 1.6 - i * 0.04) / 0.6); if (kk <= 0) return;
            var gx = [inner.l + 10, inner.r - 10, Wd / 2, inner.l + 22, inner.r - 22][i % 5] + (p.a - 0.5) * 16, gy = [inner.b - 12, inner.b - 12, inner.b - 10, inner.b - rockR * 2 - 6, inner.b - rockR * 2 - 6][i % 5] - Math.floor(i / 5) * 20 - p.b * 8;
            pebs.push({ x: gx, y: jy - 30 + (gy - jy + 30) * kk, r: p.r * 0.9 });
          });
          var ks2 = ease((t - 2.6) / 1.2); sandTop = inner.b - (inner.b - inner.t) * 0.9 * ks2;
          done = t > 3.9;
          if (done) note.innerHTML = '<b>Everything fits.</b> The pebbles and sand flowed into the gaps around the big rocks. Same jar, same stuff, different order.';
        }
        /* sand (behind), with grain */
        if (sandTop < inner.b) {
          x.save(); rr(x, inner.l, inner.t - 20, inner.r - inner.l, inner.b - inner.t + 20, 18); x.clip();
          x.fillStyle = sandCol; x.fillRect(inner.l, sandTop, inner.r - inner.l, inner.b - sandTop);
          x.fillStyle = 'rgba(120,90,40,.35)'; for (var g = 0; g < 120; g++) { var gx2 = inner.l + ((g * 53) % 97) / 97 * (inner.r - inner.l), gy2 = sandTop + ((g * 31) % 89) / 89 * (inner.b - sandTop); x.fillRect(gx2, gy2, 1.5, 1.5); }
          x.restore();
        }
        pebs.forEach(function (p) { x.fillStyle = pebCol; x.beginPath(); x.ellipse(p.x, p.y, p.r, p.r * 0.8, 0.3, 0, 7); x.fill(); });
        rocks.forEach(function (r) {
          x.fillStyle = rockCol; x.beginPath(); x.ellipse(r.x, r.y, rockR, rockR * 0.86, 0.2, 0, 7); x.fill();
          x.fillStyle = 'rgba(255,255,255,.12)'; x.beginPath(); x.ellipse(r.x - rockR * 0.3, r.y - rockR * 0.35, rockR * 0.35, rockR * 0.2, -0.4, 0, 7); x.fill();
          x.fillStyle = '#fff'; x.font = '700 12px Urbanist, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText(r.name, r.x, r.y + 4);
          if (r.out) { x.fillStyle = '#e23b4e'; x.font = '700 11px Urbanist, system-ui, sans-serif'; x.fillText('does not fit', r.x, r.y - rockR - 6); }
        });
      } else {
        x.fillStyle = dk ? 'rgba(236,234,255,.6)' : 'rgba(30,30,60,.55)'; x.font = '600 12px Urbanist, system-ui, sans-serif'; x.textAlign = 'center'; x.fillText('An empty jar:', Wd / 2, jy + jh / 2 - 4); x.fillText('your week', Wd / 2, jy + jh / 2 + 12);
      }
      /* the glass */
      x.strokeStyle = dk ? 'rgba(200,210,255,.55)' : 'rgba(60,70,110,.5)'; x.lineWidth = 3;
      rr(x, jx, jy + 18, jw, jh - 18, 22); x.stroke();
      x.fillStyle = dk ? 'rgba(200,210,255,.06)' : 'rgba(255,255,255,.35)'; rr(x, jx, jy + 18, jw, jh - 18, 22); x.fill();
      x.fillStyle = dk ? '#3a3d5e' : '#b9bdcc'; rr(x, jx + 14, jy + 6, jw - 28, 14, 5); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(jx + 16, jy + 40); x.lineTo(jx + 16, jy + jh - 30); x.stroke();
    }
    wrap.appendChild(c.cv); wrap.appendChild(h('div', { class: 'jar-row' }, [bA, bB, note]));
    c.loop(draw);
    return wrap;
  };

  /* ---------- Words, tone and face (Mehrabian): what a listener believes ---------- */
  W.mixed = function () {
    var OPT = {
      words: [['😊', '"I\'m happy for you!"', 1], ['😐', '"Okay."', 0], ['😠', '"I\'m really upset."', -1]],
      tone: [['🎶', 'Warm, bright voice', 1], ['➖', 'Flat, tired voice', 0], ['⚡', 'Sharp, cold voice', -1]],
      face: [['😊', 'Smiling', 1], ['😐', 'Blank', 0], ['😠', 'Frowning', -1]]
    };
    var sel = { words: 0, tone: 2, face: 2 };
    var wrap = h('div', { class: 'mx' }), res = h('div', { class: 'mx-res', 'aria-live': 'polite' });
    var rows = h('div', { class: 'mx-rows' });
    [['words', 'Words', '7%'], ['tone', 'Tone of voice', '38%'], ['face', 'Face', '55%']].forEach(function (r) {
      var line = h('div', { class: 'mx-line' }, [h('span', { class: 'mx-lab' }, [r[1], h('small', {}, [r[2]])])]);
      OPT[r[0]].forEach(function (o, j) {
        var b = h('button', { type: 'button', class: 'mx-opt' }, [h('span', {}, [o[0]]), ' ' + o[1]]);
        b.addEventListener('click', function () { sel[r[0]] = j; draw(); });
        line.appendChild(b);
      });
      rows.appendChild(line);
    });
    function draw() {
      [].forEach.call(rows.children, function (line, i) { var key = ['words', 'tone', 'face'][i]; [].forEach.call(line.querySelectorAll('.mx-opt'), function (b, j) { b.classList.toggle('on', sel[key] === j); }); });
      var w = OPT.words[sel.words][2], t = OPT.tone[sel.tone][2], f = OPT.face[sel.face][2];
      var score = 0.07 * w + 0.38 * t + 0.55 * f, agree = w === t && t === f;
      var feel = score > 0.3 ? ['🙂', 'You seem pleased'] : score < -0.3 ? ['😟', 'You seem upset'] : ['🤨', 'You seem unsure, or hiding something'];
      res.innerHTML = '';
      res.appendChild(h('div', { class: 'mx-face', 'aria-hidden': 'true' }, [feel[0]]));
      res.appendChild(h('div', { class: 'mx-txt' }, [
        h('b', {}, [agree ? 'Clear message: words, tone and face agree.' : 'Mixed signals!']),
        h('p', {}, [agree ? 'The listener believes you: ' + feel[1].toLowerCase() + '.' : 'The listener trusts your tone and face more than your words. They think: "' + feel[1] + '."']),
        h('div', { class: 'mx-meter' }, [h('span', {}, ['upset']), h('i', {}, [h('em', { style: 'left:' + ((score + 1) / 2 * 100) + '%' })]), h('span', {}, ['pleased'])])
      ]));
    }
    wrap.appendChild(rows); wrap.appendChild(res);
    wrap.appendChild(h('p', { class: 'muted small' }, ['The percentages come from Mehrabian\'s narrow tests about feelings, when the signals disagree. They are not a rule for all communication.']));
    draw();
    return wrap;
  };

  /* ---------- Johari window: feedback and sharing grow the open pane ---------- */
  W.johari = function () {
    var wrap = h('div', { class: 'jh' }), fb = 30, sh = 30;
    var grid = h('div', { class: 'jh-grid' });
    var panes = [
      ['Open', 'Known to you and to others', 'Your name, your job, that you love cricket.'],
      ['Blind spot', 'Others see it, you do not', 'You interrupt when excited. You look stern when you concentrate.'],
      ['Hidden', 'You know it, others do not', 'You are nervous about the new role. You have a great idea you have not shared.'],
      ['Unknown', 'Nobody knows yet', 'You might be a brilliant teacher. You have not tried yet.']
    ].map(function (p, i) { var d = h('div', { class: 'jh-p p' + i }, [h('b', {}, [p[0]]), h('small', {}, [p[1]]), h('span', {}, [p[2]])]); grid.appendChild(d); return d; });
    function slider(label, v, fn) {
      var r = h('input', { type: 'range', min: '0', max: '100', value: String(v), 'aria-label': label });
      r.addEventListener('input', function () { fn(+r.value); draw(); });
      return h('label', { class: 'jh-s' }, [h('span', {}, [label]), r]);
    }
    function draw() {
      var x = 30 + fb * 0.5, y = 30 + sh * 0.5;
      grid.style.gridTemplateColumns = x + '% ' + (100 - x) + '%'; grid.style.gridTemplateRows = y + '% ' + (100 - y) + '%';
      panes[0].style.setProperty('--glow', ((x * y) / 100 / 80).toFixed(2));
    }
    wrap.appendChild(h('div', { class: 'jh-wrap' }, [
      h('div', { class: 'jh-top' }, [h('span', {}, ['Known to you']), h('span', {}, ['Not known to you'])]),
      h('div', { class: 'jh-mid' }, [h('div', { class: 'jh-left' }, [h('span', {}, ['Known to others']), h('span', {}, ['Not known to others'])]), grid])
    ]));
    wrap.appendChild(h('div', { class: 'jh-ctrl' }, [slider('👂 Ask for feedback', fb, function (v) { fb = v; }), slider('💬 Share about yourself', sh, function (v) { sh = v; })]));
    draw();
    return wrap;
  };

  /* ---------- Navarasa: nine moods with examples from the stories on this site ---------- */
  W.navarasa = function () {
    var R = [
      ['😍', 'Shringara', 'Love and beauty', 'Dushyanta first sees Shakuntala watering the plants in the hermitage garden.'],
      ['😄', 'Hasya', 'Laughter', 'In The Merchant of Venice, the clown Launcelot Gobbo argues out loud with his own conscience about running away from his master.'],
      ['😢', 'Karuna', 'Compassion and sorrow', 'Kannagi hears that Kovalan has been put to death in Madurai.'],
      ['😠', 'Raudra', 'Fury', 'Kannagi storms into the Pandya court with her anklet, and her anger sets Madurai ablaze.'],
      ['🦁', 'Veera', 'Courage', 'Portia walks into a court full of powerful men, disguised as a young lawyer, to save Antonio.'],
      ['😨', 'Bhayanaka', 'Fear', 'Antonio waits while Shylock sharpens his knife to cut a pound of his flesh.'],
      ['🤢', 'Bibhatsa', 'Disgust', 'The bond itself: a pound of a man\'s flesh written down as payment for a loan.'],
      ['😲', 'Adbhuta', 'Wonder', 'A fisherman cuts open a fish and finds the king\'s lost ring inside.'],
      ['😌', 'Shanta', 'Peace', 'At the end of Shakuntala, the family is reunited in a calm, heavenly hermitage.']
    ];
    var wrap = h('div', { class: 'nv' }), grid = h('div', { class: 'nv-grid', role: 'list' }), out = h('div', { class: 'nv-out', 'aria-live': 'polite' });
    var btns = R.map(function (r, i) {
      var b = h('button', { type: 'button', class: 'nv-tile', role: 'listitem' }, [h('span', { class: 'nv-e' }, [r[0]]), h('b', {}, [r[1]]), h('small', {}, [r[2]])]);
      b.addEventListener('click', function () { show(i); });
      grid.appendChild(b); return b;
    });
    function show(i) {
      btns.forEach(function (b, j) { b.classList.toggle('on', i === j); });
      var r = R[i];
      out.innerHTML = '';
      out.appendChild(h('div', { class: 'nv-big', 'aria-hidden': 'true' }, [r[0]]));
      out.appendChild(h('div', {}, [h('b', {}, [r[1] + ' · ' + r[2]]), h('p', {}, ['In the stories on this site: ' + r[3]])]));
    }
    wrap.appendChild(grid); wrap.appendChild(out); show(0);
    return wrap;
  };

  /* ---------- Hero's journey: a circle of 12 steps, for an epic and for a career change ---------- */
  W.journey = function () {
    var STEPS = ['Ordinary world', 'Call to adventure', 'Refusal of the call', 'Meeting the mentor', 'Crossing the threshold', 'Tests, allies, enemies', 'Approach', 'The ordeal', 'The reward', 'The road back', 'The final test', 'Return with the treasure'];
    var TRACK = {
      epic: ['Prince Rama lives happily in Ayodhya.', 'The sage Vishwamitra asks for young Rama\'s help against demons who attack his rituals.', 'King Dasharatha at first refuses to send his young son away.', 'Vishwamitra trains Rama and Lakshmana and gives them divine weapons.', 'Rama, Sita and Lakshmana leave Ayodhya for fourteen years of exile in the forest.', 'Demons in the forest; Sita is taken by Ravana; Rama finds friends in Hanuman and Sugriva.', 'The vanara army builds a bridge across the sea to Lanka.', 'The great battle. Lakshmana falls, and Hanuman flies to fetch a healing herb.', 'Ravana is defeated and Sita is free.', 'They fly home towards Ayodhya in the Pushpaka.', 'Rama must arrive as the fourteen years end: Bharata has vowed to give up his life if he is late. Hanuman races ahead with the news.', 'Rama is crowned. "Rama Rajya" becomes a name for fair and just rule.'],
      career: ['A steady job, say video editing. Comfortable, but something is missing.', 'You get curious about how attackers break in and how defenders stop them.', '"I\'m not from IT. Maybe I\'m too late to start."', 'A teacher, a course, a community, or a friend already working in security.', 'You sign up for a certification and build your first home lab.', 'Linux, networking, tools like Nmap and Wireshark; classmates who help; days of feeling lost.', 'You prepare for exams and interviews, and build a CV and small projects.', 'The exam, the rejections, the interview where your mind goes blank.', 'Your first offer: a SOC or VAPT role.', 'Learning the real job: alerts, tickets, shifts.', 'Your first real incident, handled calmly.', 'You help the next beginner who thinks "I\'m not from IT".']
    };
    var track = 'career', cur = 0, NS = 'http://www.w3.org/2000/svg';
    var wrap = h('div', { class: 'jn' });
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 300 300'); svg.setAttribute('class', 'jn-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'A circle of twelve steps of the hero\'s journey');
    function el(t, a) { var e = document.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); svg.appendChild(e); return e; }
    el('circle', { cx: 150, cy: 150, r: 110, class: 'jn-ring' });
    el('line', { x1: 30, y1: 150, x2: 270, y2: 150, class: 'jn-axis' });
    var lab1 = el('text', { x: 150, y: 138, class: 'jn-zone' }); lab1.textContent = 'Known world';
    var lab2 = el('text', { x: 150, y: 170, class: 'jn-zone' }); lab2.textContent = 'Unknown world';
    var dots = STEPS.map(function (s, i) {
      var a = -Math.PI / 2 + i / STEPS.length * Math.PI * 2, x = 150 + Math.cos(a) * 110, y = 150 + Math.sin(a) * 110;
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'jn-dot'); g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', (i + 1) + '. ' + s);
      var c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 13); g.appendChild(c);
      var t = document.createElementNS(NS, 'text'); t.setAttribute('x', x); t.setAttribute('y', y + 4); t.textContent = String(i + 1); g.appendChild(t);
      g.addEventListener('click', function () { cur = i; draw(); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cur = i; draw(); } });
      svg.appendChild(g); return g;
    });
    var out = h('div', { class: 'jn-out', 'aria-live': 'polite' });
    var tabs = h('div', { class: 'jn-tabs' }), bE = h('button', { type: 'button', class: 'btn sm' }, ['🏹 An epic: the Ramayana']), bC = h('button', { type: 'button', class: 'btn sm' }, ['💼 A career change']);
    bE.addEventListener('click', function () { track = 'epic'; draw(); }); bC.addEventListener('click', function () { track = 'career'; draw(); });
    tabs.appendChild(bC); tabs.appendChild(bE);
    var prev = h('button', { type: 'button', class: 'btn sm' }, ['←']), next = h('button', { type: 'button', class: 'btn sm primary' }, ['Next step →']);
    prev.addEventListener('click', function () { cur = (cur + 11) % 12; draw(); }); next.addEventListener('click', function () { cur = (cur + 1) % 12; draw(); });
    function draw() {
      dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); d.classList.toggle('past', i < cur); });
      bE.classList.toggle('primary', track === 'epic'); bC.classList.toggle('primary', track === 'career');
      out.innerHTML = '';
      out.appendChild(h('span', { class: 'eyebrow' }, ['Step ' + (cur + 1) + ' of 12 · ' + (cur < 5 ? 'Departure' : cur < 9 ? 'Initiation' : 'Return')]));
      out.appendChild(h('h4', {}, [STEPS[cur]]));
      out.appendChild(h('p', {}, [TRACK[track][cur]]));
      out.appendChild(h('div', { class: 'btns' }, [prev, next]));
    }
    wrap.appendChild(svg); wrap.appendChild(h('div', { class: 'jn-side' }, [tabs, out]));
    draw();
    return wrap;
  };

  /* ---------- Colour wheel: tap a colour to find its opposite ---------- */
  W.wheel = function () {
    var C = [['Red', '#e23b30'], ['Red-orange', '#ec5f26'], ['Orange', '#f3901f'], ['Yellow-orange', '#f8b81d'], ['Yellow', '#f5dd27'], ['Yellow-green', '#9ccb3b'], ['Green', '#2fa84f'], ['Blue-green', '#13958f'], ['Blue', '#2c62b5'], ['Blue-violet', '#4f3fa0'], ['Violet', '#7b3a9a'], ['Red-violet', '#b23a7a']];
    var EX = {
      0: 'Van Gogh\'s <i>The Night Café</i> (1888): red walls and a green billiard table. He wrote that he wanted to express "the terrible passions of humanity by means of red and green".',
      1: 'The "teal and orange" look of film posters: warm faces against cool backgrounds.',
      2: 'Van Gogh\'s <i>The Starry Night</i> (1889): glowing yellow-orange stars and moon against a deep blue sky.',
      3: 'Impressionist painters often painted shadows violet-blue next to golden sunlight.',
      4: 'Van Gogh\'s <i>Café Terrace at Night</i> (1888): a yellow café under a violet-blue night sky.',
      5: 'Spring gardens: magenta blossoms against fresh yellow-green leaves.'
    };
    var cur = 8, NS = 'http://www.w3.org/2000/svg', wrap = h('div', { class: 'cw' });
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 240 240'); svg.setAttribute('class', 'cw-svg'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'A painter\'s colour wheel with twelve colours');
    var segs = C.map(function (c, i) {
      var a0 = (i - 0.5) / 12 * Math.PI * 2 - Math.PI / 2, a1 = (i + 0.5) / 12 * Math.PI * 2 - Math.PI / 2, R1 = 110, R0 = 52;
      var p = 'M' + (120 + Math.cos(a0) * R0) + ',' + (120 + Math.sin(a0) * R0) + ' L' + (120 + Math.cos(a0) * R1) + ',' + (120 + Math.sin(a0) * R1) + ' A' + R1 + ',' + R1 + ' 0 0 1 ' + (120 + Math.cos(a1) * R1) + ',' + (120 + Math.sin(a1) * R1) + ' L' + (120 + Math.cos(a1) * R0) + ',' + (120 + Math.sin(a1) * R0) + ' A' + R0 + ',' + R0 + ' 0 0 0 ' + (120 + Math.cos(a0) * R0) + ',' + (120 + Math.sin(a0) * R0) + 'Z';
      var e = document.createElementNS(NS, 'path'); e.setAttribute('d', p); e.setAttribute('fill', c[1]); e.setAttribute('class', 'cw-seg'); e.setAttribute('tabindex', '0'); e.setAttribute('role', 'button'); e.setAttribute('aria-label', c[0]);
      e.addEventListener('click', function () { cur = i; draw(); });
      e.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); cur = i; draw(); } });
      svg.appendChild(e); return e;
    });
    var line = document.createElementNS(NS, 'line'); line.setAttribute('class', 'cw-line'); svg.appendChild(line);
    var out = h('div', { class: 'cw-out', 'aria-live': 'polite' });
    function hex(s) { var n = parseInt(s.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
    function draw() {
      var j = (cur + 6) % 12;
      segs.forEach(function (s, i) { s.classList.toggle('on', i === cur || i === j); s.classList.toggle('dim', i !== cur && i !== j); });
      var a = (cur / 12) * Math.PI * 2 - Math.PI / 2;
      line.setAttribute('x1', 120 + Math.cos(a) * 80); line.setAttribute('y1', 120 + Math.sin(a) * 80); line.setAttribute('x2', 120 - Math.cos(a) * 80); line.setAttribute('y2', 120 - Math.sin(a) * 80);
      var A = hex(C[cur][1]), B = hex(C[j][1]), m = A.map(function (v, k) { return Math.round((v + B[k]) / 2 * 0.62 + 40); });
      out.innerHTML = '';
      out.appendChild(h('div', { class: 'cw-pair' }, [h('div', { class: 'cw-sw', style: 'background:' + C[cur][1] }, [C[cur][0]]), h('div', { class: 'cw-sw', style: 'background:' + C[j][1] }, [C[j][0]])]));
      out.appendChild(h('p', {}, [h('b', {}, ['Side by side: ']), 'each one makes the other look brighter.']));
      out.appendChild(h('div', { class: 'cw-mix' }, [h('i', { style: 'background:rgb(' + m.join(',') + ')' }), h('span', {}, [h('b', {}, ['Mixed together: ']), 'a dull grey-brown.'])]));
      out.appendChild(h('p', { class: 'cw-ex', html: '🖼️ ' + EX[Math.min(cur, j)] }));
    }
    wrap.appendChild(svg); wrap.appendChild(out); draw();
    return wrap;
  };

  window.THEORY_WIDGETS = W;
})();
