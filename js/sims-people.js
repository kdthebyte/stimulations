/* Simulation · the simulations for Communication, Literature and Art.
   Same shape as js/sims.js: each one is mount(root, api), and api.done() marks it complete.
   Uses the helpers js/sims.js shares as window.SIMKIT (h, btn, rnd, shuffle, later). */
(function () {
  var K = window.SIMKIT, M = window.SIM_MOUNT;
  if (!K || !M) return;
  var h = K.h, btn = K.btn, rnd = K.rnd, shuffle = K.shuffle, later = K.later;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function alive(el) { return document.body.contains(el); }
  function dark() { return window.simIsDark ? window.simIsDark() : false; }
  function pick(a) { return a[rnd(a.length)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
  /* size a canvas to its CSS width and a fixed CSS height; returns the CSS width */
  function sizeCanvas(cv, H) {
    var DPR = Math.min(window.devicePixelRatio || 1, 2), W = cv.clientWidth || 600;
    cv.style.height = H + 'px'; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.getContext('2d').setTransform(DPR, 0, 0, DPR, 0, 0);
    return W;
  }
  /* call fn when the window is resized or the theme changes, until el leaves the page */
  function watch(el, fn) {
    var w = -1, mo = null;
    function rs() { if (!alive(el)) { stop(); return; } if (Math.abs((el.clientWidth || 0) - w) > 1) { w = el.clientWidth; fn(); } }
    function stop() { window.removeEventListener('resize', rs); if (mo) mo.disconnect(); }
    window.addEventListener('resize', rs);
    if (window.MutationObserver) { mo = new MutationObserver(function () { if (!alive(el)) { stop(); return; } fn(); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); }
    requestAnimationFrame(function () { w = el.clientWidth; fn(); });
  }

  /* a story told in scenes, with choices (the anklet and the ring) */
  function story(root, scenes, first, total) {
    var prog = h('div', { class: 'st-prog', 'aria-hidden': 'true' }), box = h('div', { class: 'st' });
    root.appendChild(prog); root.appendChild(box);
    function go(id) {
      var sc = scenes[id];
      prog.innerHTML = '';
      for (var i = 1; i <= total; i++) prog.appendChild(h('i', { class: i < sc.n ? 'past' : i === sc.n ? 'on' : '' }));
      prog.appendChild(h('span', {}, ['Scene ' + sc.n + ' of ' + total]));
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'st-scene fade-in' }, [
        h('div', { class: 'st-art ' + (sc.bg || ''), 'aria-hidden': 'true' }, [h('span', {}, [sc.art])]),
        h('div', { class: 'st-txt' }, [h('span', { class: 'st-place' }, [sc.place]), h('h3', {}, [sc.title]), h('p', { html: sc.text })])
      ]));
      var row = h('div', { class: 'controls' });
      if (sc.build) sc.build(box, row, go);
      (sc.choices || []).forEach(function (c) { row.appendChild(btn(c[0], function () { go(c[1]); }, c[2] || '')); });
      if (sc.next) row.appendChild(btn(sc.nextLabel || 'Next →', function () { go(sc.next); }, 'primary'));
      box.appendChild(row);
      var top = prog.getBoundingClientRect().top;
      if (top < 70) window.scrollBy(0, top - 90);
    }
    go(first);
    return go;
  }

  /* ======================= COMMUNICATION ======================= */

  /* ---------- the whisper chain ---------- */
  M.whisper = function (root, api) {
    var MSG = [['Meet'], ['Priya', ['Maria', 'Riya', 'Sophia']], ['at'], ['the'], ['blue', ['new', 'two', 'green']], ['gate', ['eight', 'date', 'plate']], ['at'], ['four', ['door', 'floor', 'five']], ['on'], ['Monday', ['Sunday', 'one day', 'Friday']], ['and'], ['bring', ['ring', 'sing', 'bin']], ['the'], ['red', ['bread', 'bed', 'read']], ['file', ['fire', 'smile', 'tile']]];
    var PEOPLE = [['🧑', 'Asha'], ['👨', 'Ravi'], ['👵', 'Lakshmi'], ['🧔', 'Imran'], ['👩', 'Neha'], ['🧒', 'Kiran']];
    var KEYS = MSG.filter(function (w) { return w[1]; }).length;
    var noise = 40, repeat = false, busy = false, runs = 0;

    function sentence(toks) {
      var p = h('p', { class: 'wh-say' });
      toks.forEach(function (t, i) {
        var key = !!MSG[i][1], cls = !key ? '' : t.bad ? 'wh-bad' : !t.ok ? 'wh-off' : t.fix ? 'wh-fix' : 'wh-key';
        if (cls) { var a = { class: cls }; if (!t.ok) a.title = 'It was "' + MSG[i][0] + '"'; p.appendChild(h('span', a, [t.w])); }
        else p.appendChild(document.createTextNode(t.w));
        p.appendChild(document.createTextNode(i === toks.length - 1 ? '.' : ' '));
      });
      return p;
    }
    var nVal = h('b'), slider = h('input', { type: 'range', min: '0', max: '100', value: String(noise), 'aria-label': 'Noise' });
    function label() { nVal.textContent = noise === 0 ? 'silent room' : noise < 20 ? 'quiet room' : noise < 45 ? 'busy café' : noise < 70 ? 'loud party' : 'rock concert'; }
    slider.addEventListener('input', function () { noise = +slider.value; label(); });
    var rb = h('input', { type: 'checkbox' });
    rb.addEventListener('change', function () { repeat = rb.checked; });
    var go = btn('▶ Pass it on', function () { run(); }, 'primary');
    var clock = h('span', { class: 'wh-clock' }, ['⏱ 0 s']);
    var chain = h('ol', { class: 'wh-chain' });
    var rows = PEOPLE.map(function (p) {
      var bub = h('div', { class: 'wh-bub empty' }, ['…']), li = h('li', { class: 'wh-p' }, [h('div', { class: 'wh-who' }, [h('span', { class: 'big' }, [p[0]]), h('b', {}, [p[1]])]), bub]);
      chain.appendChild(li); return { li: li, bub: bub };
    });
    var res = h('div', { class: 'wh-res' });
    var narr = h('div', { class: 'narr', html: 'Six friends pass your message along, one whisper at a time. Set the noise, then press <b>Pass it on</b>.' });

    function run() {
      if (busy) return;
      busy = true; go.disabled = true; slider.disabled = true; rb.disabled = true; runs++;
      var rep = repeat, per = rep ? 7 : 3, secs = 0, hop = 0, caught = 0, made = 0;
      var cur = MSG.map(function (w) { return { w: w[0], ok: true }; });
      rows.forEach(function (r) { r.bub.className = 'wh-bub empty'; r.bub.textContent = '…'; r.li.classList.remove('on'); });
      res.innerHTML = ''; clock.textContent = '⏱ 0 s';
      narr.innerHTML = rep ? 'Passing it on. Each listener repeats it back, so the speaker can catch mistakes…' : 'Passing it on…';
      function step() {
        if (!alive(root)) return;
        var p = noise / 100 * 0.22;
        cur = cur.map(function (t, i) {
          var alts = MSG[i][1], n = { w: t.w, ok: t.ok };
          if (alts && Math.random() < p) {
            made++;
            if (rep && Math.random() < 0.92) { n.fix = true; caught++; }
            else { n.w = pick(alts.filter(function (a) { return a !== t.w; })); n.ok = false; n.bad = true; }
          }
          return n;
        });
        secs += per; clock.textContent = '⏱ ' + secs + ' s';
        var r = rows[hop];
        r.bub.className = 'wh-bub'; r.bub.innerHTML = ''; r.bub.appendChild(sentence(cur));
        if (rep) r.bub.appendChild(h('small', { class: 'wh-chk' }, [cur.some(function (t) { return t.fix; }) ? '↺ repeated back: a slip was caught and fixed' : '↺ repeated back: all clear']));
        r.li.classList.add('on');
        hop++;
        if (hop < rows.length) later(step, reduce ? 120 : rep ? 1000 : 600); else finish();
      }
      function finish() {
        busy = false; go.disabled = false; slider.disabled = false; rb.disabled = false; go.textContent = '↻ Pass it on again';
        var ok = 0;
        cur.forEach(function (t, i) {
          if (!MSG[i][1]) return;
          if (t.ok) ok++;
          res.appendChild(h('span', { class: 'chip ' + (t.ok ? 'wh-good' : 'wh-wrong') }, [t.ok ? '✓ ' + MSG[i][0] : '✗ ' + MSG[i][0] + ' → ' + t.w]));
        });
        var base = rows.length * 3;
        if (noise === 0) narr.innerHTML = '<b>All ' + KEYS + ' details arrived.</b> With no noise, nothing bends the message. Real rooms and real lines are never that quiet, so turn the noise up.';
        else if (!rep) narr.innerHTML = '<b>' + ok + ' of ' + KEYS + ' details arrived right</b> after six hand-offs (' + secs + ' s). ' + (ok === KEYS ? 'Lucky this time! Turn the noise up and try again.' : 'Each whisper had a small chance of bending a word, nobody noticed, and the mistakes piled up. Now tick <b>repeat it back</b> and try again.');
        else narr.innerHTML = '<b>' + ok + ' of ' + KEYS + ' details arrived right</b>, and ' + caught + ' of ' + made + ' slips were caught on the way. But it took <b>' + secs + ' s</b> instead of ' + base + ' s. Networks make the same trade: TCP checks and resends (slower, reliable), UDP just sends (faster, but bits can go missing).';
        if (rep || runs >= 2) api.done();
      }
      later(step, reduce ? 80 : 350);
    }

    root.appendChild(h('div', { class: 'wh-src' }, [h('span', { class: 'lbl' }, ['📝 Your message']), sentence(MSG.map(function (w) { return { w: w[0], ok: true }; }))]));
    root.appendChild(h('div', { class: 'wh-ctrl' }, [
      h('label', { class: 'field wh-noise' }, [h('span', {}, ['🎉 Noise: ', nVal]), slider]),
      h('label', { class: 'check' }, [rb, '🔁 Each person repeats it back before passing it on']),
      h('div', { class: 'wh-go' }, [go, clock])
    ]));
    root.appendChild(chain); root.appendChild(res); root.appendChild(narr);
    label();
  };

  /* ---------- pick the right channel ---------- */
  M.channel = function (root, api) {
    var LANES = ['Words', 'Tone of voice', 'Face & body', 'Instant replies', 'Saved record'];
    var CH = [
      ['face', '🧑‍🤝‍🧑', 'Face to face', [2, 2, 2, 2, 0]],
      ['video', '📹', 'Video call', [2, 2, 1, 2, 0]],
      ['phone', '📞', 'Phone call', [2, 2, 0, 2, 0]],
      ['voice', '🎙️', 'Voice note', [2, 2, 0, 0, 1]],
      ['chat', '💬', 'Chat message', [2, 0, 0, 1, 2]],
      ['email', '✉️', 'Email', [2, 0, 0, 0, 2]]
    ];
    var SC = [
      { ic: '😔', name: 'Sad news', task: 'Tell a close friend you cannot come to their wedding, and that you are truly sorry.', needs: [1, 2, 3], why: 'Feelings travel in your tone and your face, and your friend needs to be able to answer you.',
        out: { face: [2, 'They can see how sorry you are. A hug, and they invite you to the reception instead.'], video: [2, 'They see your face and hear your voice. "Thank you for calling. It means a lot."'], phone: [2, 'Your voice carries the sorry. They are sad, but they understand.'], voice: [1, 'They hear that you mean it, but they cannot answer back. Later they send: "ok…"'], chat: [0, '"Can\'t make it, sorry." Without your voice it reads as cold, and they reply "Fine."'], email: [0, 'A formal email about a wedding feels like a business letter. They feel hurt.'] } },
      { ic: '📍', name: 'Exact details', task: 'Send a new teammate the interview address: Gate 3, Block C, 4th floor, Room 417, at 9:30. Ask for Anita.', needs: [4], why: 'Numbers and names need a written copy that can be read again at the gate.',
        out: { face: [1, 'They nod… and by tomorrow cannot remember if it was room 417 or 471.'], video: [1, 'Clear on the call, but nothing to look at tomorrow. At 9:20: "Which block was it?"'], phone: [0, 'They scribble it on their hand while walking. Gate 3 becomes Gate 8.'], voice: [1, 'They can replay it, but finding "4th floor" in a one-minute recording at the gate is slow.'], chat: [2, 'They copy the address into maps and check it again at the gate. On time!'], email: [2, 'Clear, saved and easy to search. They arrive on time.'] } },
      { ic: '🚨', name: 'Urgent', task: 'The office server just went down, and you need your teammate\'s help right now.', needs: [3], why: 'Urgent means it has to interrupt them and get an answer at once.',
        out: { face: [2, 'They sit at the next desk, so you walk over. Fastest of all.'], video: [1, 'It works, but sending a meeting link and waiting for them to join takes minutes you do not have.'], phone: [2, 'It rings, they pick up, and they are on it in thirty seconds.'], voice: [0, 'They listen to it forty minutes later, after lunch.'], chat: [1, 'They see it when they next look at chat. Maybe in a minute, maybe in an hour.'], email: [0, 'It lands under thirty newsletters. They read it tomorrow.'] } }
    ];
    var cur = 0, solved = [false, false, false], picked = [null, null, null];
    var tabs = h('div', { class: 'mode-switch ch-tabs', role: 'tablist' }), task = h('div', { class: 'ch-task' }), picks = h('div', { class: 'ch-picks' });
    var carry = h('div', { class: 'ch-carry' }), out = h('div', { class: 'ch-out', 'aria-live': 'polite' }), narr = h('div', { class: 'narr' });
    var chBtns = CH.map(function (c, j) {
      var b = h('button', { type: 'button', class: 'ch-btn' }, [h('span', { class: 'big' }, [c[1]]), h('b', {}, [c[2]])]);
      b.addEventListener('click', function () { choose(j); }); picks.appendChild(b); return b;
    });
    function draw() {
      tabs.innerHTML = '';
      SC.forEach(function (s, i) { tabs.appendChild(h('button', { type: 'button', class: i === cur ? 'on' : '', role: 'tab', 'aria-selected': i === cur ? 'true' : 'false', onclick: function () { cur = i; draw(); } }, [s.ic + ' ' + s.name + (solved[i] ? ' ✓' : '')])); });
      var s = SC[cur], j = picked[cur];
      task.innerHTML = '';
      task.appendChild(h('span', { class: 'lbl' }, ['Your message']));
      task.appendChild(h('p', {}, [s.task]));
      task.appendChild(h('div', { class: 'ch-needs' }, [h('span', {}, ['It needs:'])].concat(s.needs.map(function (n) { return h('span', { class: 'tag' }, [LANES[n]]); }))));
      chBtns.forEach(function (b, k) { b.classList.toggle('on', k === j); });
      carry.innerHTML = ''; out.innerHTML = '';
      if (j == null) carry.appendChild(h('p', { class: 'muted small', style: 'margin:0' }, ['Pick a channel to see what it can carry.']));
      else {
        var c = CH[j];
        carry.appendChild(h('span', { class: 'lbl' }, [c[1] + ' ' + c[2] + ' carries']));
        LANES.forEach(function (l, n) {
          var v = c[3][n], need = s.needs.indexOf(n) >= 0;
          carry.appendChild(h('div', { class: 'ch-lane' + (need ? ' need' : '') + (need && v === 0 ? ' miss' : '') }, [h('span', {}, [l]), h('i', { class: 'ch-lv l' + v }, [h('em'), h('em'), h('em')]), h('small', {}, [v === 2 ? 'yes' : v === 1 ? 'a little' : 'no'])]));
        });
        var o = s.out[c[0]];
        out.appendChild(h('div', { class: 'ch-res g' + o[0] }, [h('b', {}, [o[0] === 2 ? '✔ Great fit' : o[0] === 1 ? '〜 It works, just about' : '✘ Poor fit']), h('p', {}, [o[1]])]));
      }
      var n = solved.filter(Boolean).length;
      narr.innerHTML = n === 3 ? '<b>All three solved.</b> Rich channels (face, video, phone) for feelings, written ones for details, and ones that interrupt for anything urgent. Many people use two: a call for the feeling, then a message with the facts.' : '<b>' + n + ' of 3 solved.</b> ' + s.why + (n && solved[cur] ? ' Now try another tab.' : '');
    }
    function choose(j) {
      picked[cur] = j;
      if (SC[cur].out[CH[j][0]][0] === 2 && !solved[cur]) { solved[cur] = true; if (solved.every(Boolean)) api.done(); }
      draw();
    }
    root.appendChild(tabs);
    root.appendChild(h('div', { class: 'ch-grid' }, [h('div', {}, [task, picks]), h('div', {}, [carry, out])]));
    root.appendChild(narr);
    draw();
  };

  /* ---------- active listening ---------- */
  M.listen = function (root, api) {
    var NAME = 'Kavya';
    var R = [
      { says: 'I didn\'t get the job. I really thought this was the one…', opts: [
        ['Oh no, I\'m so sorry. You were really hoping for this one, weren\'t you?', 25, 25, 'You named the feeling', 'Yeah… I\'d already pictured myself working there.', 2],
        ['Just apply to ten more. There are loads of jobs out there.', -5, -10, 'You jumped straight to fixing it', '…Yeah. I guess.', 0],
        ['Ugh, I got rejected four times last year. Let me tell you about the worst one…', -10, -15, 'You turned the talk to yourself', '(' + NAME + ' goes quiet while you talk.)', 0],
        ['Hmm? Sorry, what? I was reading something.', -20, -20, 'You were not really listening', 'Never mind. It\'s nothing.', 0]
      ] },
      { says: 'I keep thinking I messed up the last question in the interview.', opts: [
        ['So you think one answer cost you the job? What did they ask?', 20, 25, 'You checked you understood, then asked an open question', 'They asked why I\'m switching careers, and I just froze…', 2],
        ['At least you got to the final round!', -5, -5, '"At least…" brushes the feeling aside', 'I suppose…', 0],
        ['Was it a hard question?', 5, 0, 'A closed question: easy to answer in one word', 'Yes.', 1],
        ['You should practise with an interview coach.', -5, -10, 'Advice before they asked for it', 'Maybe.', 0]
      ] },
      { says: 'Honestly, I\'m starting to wonder if switching careers was a mistake.', opts: [
        ['That\'s a big worry, and it makes sense after a "no". What would help most right now: talking it through, or making a plan for the next one?', 25, 25, 'You made the feeling OK, then let them choose', 'Talking, I think. And maybe a plan tomorrow. Thanks for really listening.', 2],
        ['Don\'t be silly, you\'ll definitely get the next one!', -5, -5, 'A promise you cannot keep', 'You can\'t know that.', 0],
        ['Anyway, do you want to get some food?', -15, -15, 'You changed the subject', 'Sure, whatever.', 0],
        ['I could look over your CV this weekend if you like.', 10, 5, 'A kind offer, but a little early', 'Thanks… maybe.', 1]
      ] }
    ];
    var trust, open, round, picks;
    var face = h('div', { class: 'ls-face', 'aria-hidden': 'true' }), mood = h('small');
    var mT = h('div', { class: 'meter' }, [h('i')]), mO = h('div', { class: 'meter' }, [h('i')]), vT = h('b'), vO = h('b');
    var chat = h('div', { class: 'ls-chat', 'aria-live': 'polite' }), opts = h('div', { class: 'ls-opts' }), narr = h('div', { class: 'narr' });
    function meters() {
      [[mT, vT, trust], [mO, vO, open]].forEach(function (m) { var i = m[0].firstChild; i.style.width = m[2] + '%'; i.style.background = m[2] >= 60 ? 'var(--good)' : m[2] >= 35 ? 'var(--warn)' : 'var(--bad)'; m[1].textContent = m[2] + '%'; });
      var f = open < 20 ? ['😶', 'has gone quiet'] : open < 40 ? ['😞', 'feels low'] : open < 60 ? ['😕', 'is unsure about talking'] : open < 80 ? ['🙂', 'feels heard'] : ['😌', 'feels really heard'];
      face.textContent = f[0]; mood.textContent = NAME + ' ' + f[1];
    }
    function say(you, text) { chat.appendChild(h('div', { class: 'msg' + (you ? ' r' : '') }, [h('span', { class: 'flag' }, [you ? 'You' : NAME]), h('div', {}, [text])])); }
    function ask() {
      opts.innerHTML = '';
      say(false, R[round].says);
      shuffle(R[round].opts.slice()).forEach(function (o) { opts.appendChild(h('button', { type: 'button', class: 'opt', onclick: function () { reply(o); } }, [o[0]])); });
      narr.innerHTML = 'Round ' + (round + 1) + ' of 3. What would you say?';
    }
    function reply(o) {
      opts.innerHTML = '';
      say(true, o[0]);
      trust = clamp(trust + o[1], 0, 100); open = clamp(open + o[2], 0, 100); picks.push(o);
      chat.appendChild(h('div', { class: 'ls-tech g' + o[5] }, [(o[5] === 2 ? '✔ ' : o[5] === 1 ? '〜 ' : '✘ ') + o[3]]));
      later(function () {
        if (!alive(root)) return;
        say(false, o[4]); meters(); round++;
        if (round < R.length) opts.appendChild(btn('Next →', ask, 'primary sm')); else end();
      }, reduce ? 50 : 700);
    }
    function end() {
      var best = picks.filter(function (p) { return p[5] === 2; }).length;
      narr.innerHTML = '<b>' + (best === 3 ? 'You are a great listener.' : best >= 1 ? 'A good start.' : 'A tough talk!') + '</b> Trust ' + trust + '%, opening up ' + open + '%. What works: <b>name the feeling</b>, <b>check you understood</b>, <b>ask open questions</b>, and <b>let them choose</b> before you give advice.';
      opts.appendChild(btn('↺ Talk again', start, 'sm'));
      api.done();
    }
    function start() { trust = 40; open = 30; round = 0; picks = []; chat.innerHTML = ''; meters(); ask(); }
    root.appendChild(h('div', { class: 'ls-top' }, [
      h('div', { class: 'ls-friend' }, [face, h('div', {}, [h('b', {}, [NAME + ', your friend']), mood])]),
      h('div', { class: 'ls-meters' }, [h('div', {}, [h('span', {}, ['🤝 Trust in you ', vT]), mT]), h('div', {}, [h('span', {}, ['💬 Opens up ', vO]), mO])])
    ]));
    root.appendChild(chat); root.appendChild(opts); root.appendChild(narr);
    start();
  };

  /* ======================= LITERATURE ======================= */

  /* ---------- The Merchant of Venice: the caskets, then the court ---------- */
  M.caskets = function (root, api) {
    var C = [
      { id: 'gold', name: 'Gold', says: 'Who chooseth me shall gain what many men desire.', inside: '💀', got: 'A skull, with a rolled-up scroll in its eye', verse: 'All that glisters is not gold;\nOften have you heard that told.', who: 'The Prince of Morocco chose gold and lost. He judged by the shine.' },
      { id: 'silver', name: 'Silver', says: 'Who chooseth me shall get as much as he deserves.', inside: '🤪', got: 'The portrait of a blinking idiot', verse: 'Did I deserve no more than a fool\'s head?', who: 'The Prince of Arragon chose silver. He was sure he deserved the best, and got a fool\'s portrait.' },
      { id: 'lead', name: 'Lead', says: 'Who chooseth me must give and hazard all he hath.', inside: '🖼️', got: 'Portia\'s portrait!', verse: 'So may the outward shows be least themselves:\nThe world is still deceived with ornament.', who: 'Bassanio said these words before he chose. He did not trust the shiny caskets, picked plain lead, and won Portia.' }
    ];
    var row = h('div', { class: 'mv-row' }), note = h('div', { class: 'mv-scroll', 'aria-live': 'polite' }), ctl = h('div', { class: 'controls' });
    var narr = h('div', { class: 'narr', html: 'In Belmont, Portia\'s late father left a test. Whoever picks the casket that holds her portrait may marry her. You are <b>Bassanio</b>. Read the words on each casket, then choose.' });
    C.forEach(function (c) {
      var b = h('button', { type: 'button', class: 'mv-casket ' + c.id, 'aria-label': c.name + ' casket. It says: ' + c.says }, [
        h('span', { class: 'mv-box', 'aria-hidden': 'true' }, [h('span', { class: 'mv-in' }, [c.inside]), h('span', { class: 'mv-body' }, [h('span', { class: 'mv-lock' })]), h('span', { class: 'mv-lid' })]),
        h('b', {}, [c.name]), h('i', {}, ['"' + c.says + '"'])
      ]);
      b.addEventListener('click', function () {
        b.classList.add('open');
        note.innerHTML = '';
        note.appendChild(h('div', { class: 'mv-note ' + c.id }, [h('b', {}, [c.inside + ' ' + c.got]), h('p', { class: 'mv-verse' }, [c.verse]), h('p', { class: 'muted small' }, [c.who])]));
        if (c.id === 'lead') {
          narr.innerHTML = '<b>Bassanio wins Portia.</b> Then a letter arrives: Antonio, the friend who borrowed money so Bassanio could come to Belmont, has lost his ships at sea. His deadly bond with Shylock is due.';
          ctl.innerHTML = ''; ctl.appendChild(btn('⚖️ Go to the court in Venice →', court, 'primary'));
        } else narr.innerHTML = '<b>Wrong casket.</b> In the play, a suitor who chooses wrongly must leave at once and promise never to marry. Try another one.';
      });
      row.appendChild(b);
    });
    root.appendChild(row); root.appendChild(note); root.appendChild(narr); root.appendChild(ctl);

    function court() {
      root.innerHTML = '';
      var danger = 85, tried = 0, finished = false;
      var meter = h('div', { class: 'meter' }, [h('i')]);
      function upd() { var i = meter.firstChild; i.style.width = danger + '%'; i.style.background = danger > 50 ? 'var(--bad)' : 'var(--good)'; }
      var bond = h('div', { class: 'mv-bond' }, [h('span', { class: 'lbl' }, ['📜 The bond']), h('p', { html: 'Three thousand ducats, to be repaid in three months. If not, "let the forfeit be nominated for <span class="mv-flesh">an equal pound of your fair flesh</span>, to be cut off and taken in what part of your body pleaseth me."' })]);
      var log = h('div', { class: 'msgs mv-log', 'aria-live': 'polite' });
      var narr2 = h('div', { class: 'narr', html: 'Antonio cannot pay. Shylock demands his pound of flesh, and the law of Venice says a bond must be kept. You are <b>Portia</b>, disguised as a young lawyer. How do you save Antonio?' });
      var A = [
        ['mercy', '🕊️ Ask Shylock for mercy', ['Portia', 'The quality of mercy is not strain\'d; it droppeth as the gentle rain from heaven upon the place beneath.'], ['Shylock', 'My deeds upon my head! I crave the law, the penalty and forfeit of my bond.'], 'Mercy cannot be forced. Shylock refuses.'],
        ['money', '💰 Offer three times the money', ['Portia', 'Shylock, there\'s thrice thy money offer\'d thee.'], ['Shylock', 'An oath, an oath, I have an oath in heaven: shall I lay perjury upon my soul? No, not for Venice.'], 'He does not want money. He wants the bond kept, word for word.'],
        ['bond', '📜 Read the bond, word by word', ['Portia', 'Tarry a little; there is something else. This bond doth give thee here no jot of blood; the words expressly are "a pound of flesh".'], ['Shylock', 'Is that the law?'], '']
      ];
      var btns = h('div', { class: 'controls' });
      A.forEach(function (a) {
        var b = btn(a[1], function () {
          if (finished) return;
          b.disabled = true; tried++;
          log.appendChild(h('div', { class: 'msg' }, [h('span', { class: 'flag' }, [a[2][0]]), h('div', {}, [a[2][1]])]));
          later(function () {
            if (!alive(root)) return;
            log.appendChild(h('div', { class: 'msg r' }, [h('span', { class: 'flag' }, [a[3][0]]), h('div', {}, [a[3][1]])]));
            if (a[0] === 'bond') win();
            else { danger = Math.min(98, danger + 6); upd(); narr2.innerHTML = '<b>' + a[4] + '</b> Shylock sharpens his knife. Try something else.'; }
          }, reduce ? 50 : 800);
        }, 'sm');
        btns.appendChild(b);
      });
      function win() {
        finished = true; danger = 4; upd(); bond.classList.add('read');
        bond.appendChild(h('p', { class: 'mv-gap' }, ['🩸 Flesh, yes. But not one word about blood.']));
        [].forEach.call(btns.querySelectorAll('button'), function (b) { b.disabled = true; });
        narr2.innerHTML = '<b>Antonio is saved' + (tried === 1 ? ', at the first try' : '') + '.</b> The bond gives flesh but no blood, so Shylock cannot take it without breaking the bond himself. Words mean exactly what they say, nothing more. The court then punishes Shylock very harshly. Many readers and directors today find that ending cruel, and the play is often discussed as a story about prejudice.';
        api.done();
      }
      root.appendChild(h('div', { class: 'mv-cast' }, [['👑', 'The Duke', 'judge of the court'], ['🧔', 'Shylock', 'the moneylender'], ['🧑', 'Antonio', 'the merchant'], ['👩‍⚖️', 'You: Portia', 'disguised as a lawyer']].map(function (p) { return h('div', { class: 'who' }, [h('div', { class: 'big' }, [p[0]]), h('b', {}, [p[1]]), h('small', {}, [p[2]])]); })));
      root.appendChild(bond);
      root.appendChild(h('div', { class: 'mv-danger' }, [h('span', {}, ['🔪 Danger to Antonio']), meter]));
      root.appendChild(btns); root.appendChild(log); root.appendChild(narr2);
      upd();
    }
  };

  /* ---------- Silappatikaram: the anklet trial ---------- */
  /* the anklet taken from Kovalan; breaking it spills rubies */
  function ankletCanvas(cv, onDone) {
    var ctx = cv.getContext('2d'), W = 600, H = 230, gems = [], broken = false, t0 = 0, last = 0, acc = 0, said = false;
    function resize() { W = sizeCanvas(cv, H); draw(performance.now()); }
    function spawn() {
      var cx = W / 2, cy = 92;
      for (var i = 0; i < 26; i++) gems.push({ x: cx + (Math.random() - 0.5) * 30, y: cy + 30, vx: (Math.random() - 0.5) * 320, vy: -(140 + Math.random() * 260), r: 5 + Math.random() * 2.5, a: Math.random() * 6, va: (Math.random() - 0.5) * 8 });
      gems.push({ x: cx - 10, y: cy + 10, vx: -170, vy: -560, r: 7, a: 0, va: 6, fly: true });
    }
    function physics(dt) {
      var floor = H - 30;
      gems.forEach(function (g) {
        g.vy += 900 * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.a += g.va * dt;
        if (g.fly) return;
        if (g.y > floor - g.r) { g.y = floor - g.r; g.vy *= -0.36; g.vx *= 0.72; g.va *= 0.6; if (Math.abs(g.vy) < 35) g.vy = 0; }
        if (g.x < g.r) { g.x = g.r; g.vx *= -0.5; } if (g.x > W - g.r) { g.x = W - g.r; g.vx *= -0.5; }
      });
    }
    function ring(x, cx, cy, rx, ry, a0, a1, dx, rot) {
      x.save(); x.translate(cx + dx, cy); x.rotate(rot);
      var g = x.createLinearGradient(-rx, -ry, rx, ry); g.addColorStop(0, '#fff0b3'); g.addColorStop(0.35, '#d9a521'); g.addColorStop(0.6, '#fbe29a'); g.addColorStop(1, '#9c6c10');
      x.strokeStyle = g; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.ellipse(0, 0, rx, ry, 0, a0, a1); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.45)'; x.lineWidth = 2; x.beginPath(); x.ellipse(0, -2, rx, ry, 0, a0 + 0.1, a1 - 0.1); x.stroke();
      for (var k = 0; k < 9; k++) {
        var a = 0.25 * Math.PI + k / 8 * 0.5 * Math.PI; if (a < a0 || a > a1) continue;
        var bx = Math.cos(a) * rx, by = Math.sin(a) * ry + 11;
        x.fillStyle = '#c99417'; x.beginPath(); x.arc(bx, by, 5, 0, 7); x.fill();
        x.fillStyle = '#6b4708'; x.beginPath(); x.arc(bx, by + 2, 1.6, 0, 7); x.fill();
      }
      x.restore();
    }
    function gem(x, g) {
      x.save(); x.translate(g.x, g.y); x.rotate(g.a);
      var gr = x.createLinearGradient(-g.r, -g.r, g.r, g.r); gr.addColorStop(0, '#ff7a93'); gr.addColorStop(0.5, '#d21f45'); gr.addColorStop(1, '#7a0a22');
      x.fillStyle = gr; x.beginPath(); x.moveTo(0, -g.r); x.lineTo(g.r * 0.85, 0); x.lineTo(0, g.r); x.lineTo(-g.r * 0.85, 0); x.closePath(); x.fill();
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(-g.r * 0.25, -g.r * 0.35, g.r * 0.22, 0, 7); x.fill();
      x.restore();
    }
    function draw(now) {
      var x = ctx, dk = dark(), cx = W / 2, cy = 92, rx = Math.min(118, W * 0.26), ry = rx * 0.42;
      x.clearRect(0, 0, W, H);
      x.fillStyle = dk ? 'rgba(255,230,190,.07)' : 'rgba(120,80,30,.09)'; x.fillRect(0, H - 30, W, 30);
      var t = broken ? (now - t0) / 1000 : 0, o = broken ? ease(t / 0.3) : 0;
      if (!broken) { ring(x, cx, cy, rx, ry, 0, Math.PI * 2, 0, 0); }
      else { ring(x, cx, cy, rx, ry, Math.PI * 0.5, Math.PI * 1.5, -o * 34, -o * 0.25); ring(x, cx, cy, rx, ry, -Math.PI * 0.5, Math.PI * 0.5, o * 34, o * 0.25); }
      gems.forEach(function (g) { if (g.y > -20) gem(x, g); });
      x.textAlign = 'center'; x.fillStyle = dk ? 'rgba(240,225,200,.8)' : 'rgba(70,45,20,.8)'; x.font = '600 13px Urbanist, system-ui, sans-serif';
      if (!broken) x.fillText('The anklet taken from Kovalan', cx, H - 10);
      else if (t > 1.6) { x.font = '700 16px Urbanist, system-ui, sans-serif'; x.fillStyle = dk ? '#ff8aa0' : '#a3102f'; x.fillText('Rubies! (மாணிக்கம்)', cx, 30); }
    }
    function frame(now) {
      if (!alive(cv)) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now; acc += dt;
      while (acc > 1 / 120) { physics(1 / 120); acc -= 1 / 120; }
      draw(now);
      var t = (now - t0) / 1000;
      if (t > 1.6 && !said) { said = true; onDone(); }
      if (t < 4) requestAnimationFrame(frame);
    }
    watch(cv, resize);
    return {
      smash: function () {
        if (broken) return; broken = true; t0 = performance.now(); last = t0; spawn();
        if (reduce) { for (var i = 0; i < 480; i++) physics(1 / 120); t0 -= 5000; draw(performance.now()); said = true; onDone(); }
        else requestAnimationFrame(frame);
      }
    };
  }

  M.anklet = function (root, api) {
    function reveal(box, row, after) {
      var claims = h('div', { class: 'ak-claims' }, [
        h('div', { class: 'ak-claim q' }, [h('span', { class: 'big' }, ['👑']), h('div', {}, [h('b', {}, ['The king']), h('p', {}, ['"My queen\'s anklet has pearls inside."'])])]),
        h('div', { class: 'ak-claim k' }, [h('span', { class: 'big' }, ['👩']), h('div', {}, [h('b', {}, ['Kannagi']), h('p', {}, ['"Mine has rubies inside."'])])])
      ]);
      var cv = h('canvas', { class: 'ak-canvas', role: 'img', 'aria-label': 'The gold anklet taken from Kovalan. When it is broken open, red rubies spill out.' });
      box.appendChild(claims); box.appendChild(cv);
      var a = ankletCanvas(cv, function () { claims.classList.add('done'); after(); });
      var hit = btn('🔨 Break the anklet open', function () { hit.disabled = true; a.smash(); }, 'primary');
      row.appendChild(hit);
    }
    var go = story(root, {
      puhar: { n: 1, place: 'Puhar, a busy port where the Kaveri meets the sea', title: 'A rich young couple', art: '🌊⛵🏙️', bg: 'sea', text: 'Kovalan, the son of a wealthy merchant, marries the gentle Kannagi. Later he falls in love with Madhavi, a brilliant dancer, and spends all his wealth on her.', next: 'back' },
      back: { n: 2, place: 'Puhar', title: 'Starting again', art: '💔🤝', bg: 'dawn', text: 'Kovalan comes home with nothing. Kannagi forgives him and gives him one of her precious anklets (<i>silambu</i>, the "chilambu" in the epic\'s name) to sell. They walk to Madurai, the Pandya capital, to start a new life.', next: 'market' },
      market: { n: 3, place: 'The market of Madurai', title: 'The goldsmith\'s chance', art: '🛕💰', bg: 'gold', text: 'Kovalan shows the anklet to the royal goldsmith. The goldsmith has secretly stolen the queen\'s anklet, and this one looks just like it. He sees a way to hide his own crime.', next: 'court' },
      court: { n: 4, place: 'The Pandya court', title: '"I have caught the thief!"', art: '👑⚖️', bg: 'court', text: 'The goldsmith rushes to King Nedunchezhiyan: "The man who stole the queen\'s anklet is in the city!" <b>You are the king.</b> What do you do?', choices: [['⚔️ Punish him at once', 'kill'], ['🔍 Ask for proof first', 'proof', 'primary']] },
      kill: { n: 5, place: 'Madurai', title: 'No questions asked', art: '⚔️🌑', bg: 'night', text: 'The king believes the goldsmith and orders the guards to kill the stranger and bring back the anklet. Kovalan dies without a trial. <b>This is what happens in the epic.</b>', next: 'storm' },
      storm: { n: 6, place: 'The Pandya court', title: 'Kannagi storms in', art: '👩🔥', bg: 'fire', text: 'Kannagi hears the news and storms into the court with her other anklet in her hand. "<span lang="ta">தேரா மன்னா!</span>" (O king who did not look into it!), she cries. The anklet taken from Kovalan is brought in.', build: function (box, row, go) { reveal(box, row, function () { row.appendChild(btn('Next →', function () { go('end'); }, 'primary')); }); } },
      proof: { n: 5, place: 'The Pandya court', title: 'Evidence first', art: '🔍📜', bg: 'court', text: 'You send for the anklet and for the stranger. Kovalan says: "It belongs to my wife, Kannagi." Everyone knows the queen\'s anklet holds pearls. If this one holds something else, the goldsmith is lying.', build: function (box, row, go) { reveal(box, row, function () { row.appendChild(btn('Your verdict →', function () { go('verdict'); }, 'primary')); }); } },
      verdict: { n: 6, place: 'Your version of the story', title: 'Kovalan walks free', art: '🙏⚖️', bg: 'dawn', text: 'Rubies! The anklet is Kannagi\'s, so Kovalan is innocent and the goldsmith is the real thief. One question saved a life. <b>But in the epic, the king never asked.</b>', next: 'end', nextLabel: 'What happens in the epic →' },
      end: { n: 7, place: 'Madurai', title: '"Am I a king? I am the thief!"', art: '👑💥🔥', bg: 'fire', text: 'In the epic, Kannagi breaks the anklet and a ruby flies up and strikes the king\'s face. He cries "<span lang="ta">யானோ அரசன்? யானே கள்வன்!</span>" (Am I a king? I am the thief!) and dies on his throne, and the queen soon after. Kannagi\'s grief and fury set Madurai ablaze. In Tamil Nadu, Kerala and Sri Lanka she is still honoured as the goddess Pattini.',
        build: function (box) {
          box.appendChild(h('div', { class: 'ak-lessons' }, [h('b', {}, ['The three lessons the poet Ilango Adigal gives at the start of the epic']), h('ol', {}, [h('li', {}, ['A ruler who breaks justice is destroyed by justice itself.']), h('li', {}, ['A woman of true virtue is honoured even by the great.']), h('li', {}, ['Our past deeds come back to us.'])])]));
          api.done();
        } }
    }, 'puhar', 7);
    return go;
  };

  /* ---------- Shakuntala and the lost ring ---------- */
  M.ring = function (root, api) {
    function sink(box) {
      box.appendChild(h('div', { class: 'rg-pool' + (reduce ? ' still' : ''), 'aria-hidden': 'true' }, [h('span', { class: 'rg-hand' }, ['🤚']), h('span', { class: 'rg-sink' }, ['💍']), h('i', { class: 'rg-rip' }), h('i', { class: 'rg-rip two' })]));
    }
    function courtBuild(box, row, go) {
      var log = h('div', { class: 'msgs rg-log', 'aria-live': 'polite' }), tried = 0;
      var T = [
        ['🗣️ Remind him of their story', 'Something you know', '"Remember the little fawn that would not drink from your hand, only from mine?" The king listens politely. "Sweet words. I remember none of it."', 'A secret only works if the other side still remembers it.'],
        ['🧓 Let the hermits vouch for her', 'Someone who vouches', 'Kanva\'s pupils tell the king she is his wife, and leave her at the court. But the king will not accept a wife he cannot remember.', 'A voucher only works if the other side trusts it.'],
        ['💍 Show him the ring', 'Something you have', 'She reaches for the ring… and her finger is bare. "The ring is gone!" It lies at the bottom of the holy pool.', 'A key only works while you still have it.']
      ];
      var b = h('div', { class: 'controls' });
      T.forEach(function (t) {
        var bt = btn(t[0], function () {
          bt.disabled = true; tried++;
          log.appendChild(h('div', { class: 'msg' }, [h('span', { class: 'flag' }, [t[1]]), h('div', {}, [t[2]]), h('small', { class: 'rg-why' }, ['✘ ' + t[3]])]));
          if (tried === T.length) {
            log.appendChild(h('div', { class: 'msg r' }, [h('div', {}, ['Every way has failed. Heartbroken, Shakuntala is carried up into the sky by a shining figure.'])]));
            row.appendChild(btn('Meanwhile… →', function () { go('fish'); }, 'primary'));
          }
        }, 'sm');
        b.appendChild(bt);
      });
      box.appendChild(b); box.appendChild(log);
    }
    function fishBuild(box, row, go) {
      var pool = h('div', { class: 'rg-water', 'aria-hidden': 'true' }, [h('span', { class: 'rg-fish' }, ['🐟']), h('span', { class: 'rg-found' }, ['💍']), h('span', { class: 'rg-spark' }, ['✨'])]);
      var c = btn('🎣 Catch the fish', function () {
        c.disabled = true; pool.classList.add('caught');
        later(function () { if (!alive(pool)) return; pool.classList.add('ring'); row.appendChild(btn('Take the ring to the king →', function () { go('remember'); }, 'primary')); }, reduce ? 50 : 1300);
      }, 'primary');
      box.appendChild(pool); row.appendChild(c);
    }
    story(root, {
      meet: { n: 1, place: 'The forest hermitage of the sage Kanva', title: 'A king meets Shakuntala', art: '🌿🦌🏹', bg: 'forest', text: 'King Dushyanta is out hunting when he comes to a peaceful hermitage. There he meets Shakuntala, the sage Kanva\'s foster daughter, watering the young trees. They fall in love and marry in secret.', next: 'gift' },
      gift: { n: 2, place: 'The hermitage', title: 'The signet ring', art: '💍👑', bg: 'gold', text: 'The king must return to his capital. He slips his signet ring, engraved with his name, onto Shakuntala\'s finger and promises to send for her.', next: 'curse' },
      curse: { n: 3, place: 'The hermitage gate', title: 'The curse', art: '⚡🧙', bg: 'storm', text: 'Lost in dreams of the king, Shakuntala does not hear the short-tempered sage Durvasa calling at the gate. He curses her: "The one you are thinking of will forget you." Her friends beg him, and he softens the curse: <b>the king will remember when he sees a token he gave her.</b>', next: 'river' },
      river: { n: 4, place: 'On the way to the palace', title: 'A ring slips away', art: '🌊', bg: 'water', text: 'Shakuntala sets out for the king\'s court. At a holy pool she playfully trails her hand in the water, and the ring slips off her finger without her noticing.', build: sink, next: 'court' },
      court: { n: 5, place: 'The royal court', title: '"I do not know you."', art: '👑❔', bg: 'court', text: 'Because of the curse, the king looks at Shakuntala and feels nothing. <b>Help her prove who she is.</b> Try every way.', build: courtBuild },
      fish: { n: 6, place: 'Some time later, by the river', title: 'The fisherman\'s catch', art: '🎣', bg: 'water', text: 'A fisherman cuts open a big fish and finds a gold ring inside, with the king\'s name on it. The guards think he stole it and drag him to the palace.', build: fishBuild },
      remember: { n: 7, place: 'The palace', title: 'He remembers everything', art: '💍✨😢', bg: 'gold', text: 'The moment the king sees the ring, the curse breaks. He remembers Shakuntala and is filled with sorrow. He rewards the fisherman and searches for her everywhere.', next: 'reunion' },
      reunion: { n: 8, place: 'A heavenly hermitage', title: 'Together again', art: '👑👩👦🦁', bg: 'dawn', text: 'Years later, the king meets a fearless boy playing with a lion cub. The boy is his son, Bharata. Shakuntala forgives him, and the family is together at last.',
        build: function (box) {
          box.appendChild(h('div', { class: 'rg-factors' }, [
            h('div', { class: 'no' }, [h('b', {}, ['🗣️ Something you know']), h('span', {}, ['Her story: failed, because his memory was gone.'])]),
            h('div', { class: 'no' }, [h('b', {}, ['🧓 Someone who vouches']), h('span', {}, ['The hermits: failed, because he did not trust them.'])]),
            h('div', { class: 'yes' }, [h('b', {}, ['💍 Something you have']), h('span', {}, ['The ring: worked, once it was found.'])])
          ]));
          api.done();
        } }
    }, 'meet', 8);
  };

  /* ======================= ART ======================= */

  /* ---------- one-point perspective: drag the vanishing point ---------- */
  M.perspective = function (root, api) {
    var cv = h('canvas', { class: 'pv-canvas', tabindex: '0', role: 'img', 'aria-label': 'A hall drawn in one-point perspective, with a tiled floor, paintings, windows and three people. Drag the glowing dot (the vanishing point), or move it with the arrow keys.' });
    var ctx = cv.getContext('2d'), W = 600, H = 360, vp = { u: 0.66, v: 0.42 }, depth = 3.2, guides = true, moved = 0, drag = false, anim = 0;
    var narr = h('div', { class: 'narr' });
    var gBtn = btn('📏 Guide lines: on', function () { guides = !guides; gBtn.textContent = '📏 Guide lines: ' + (guides ? 'on' : 'off'); draw(); }, 'sm');
    var lsBtn = btn('🍽️ Centre it, like The Last Supper', function () { glide(0.5, 0.36); }, 'sm');
    var dIn = h('input', { type: 'range', min: '20', max: '60', value: String(depth * 10), 'aria-label': 'Depth of the hall' });
    dIn.addEventListener('input', function () { depth = +dIn.value / 10; draw(); });

    function pal(dk) {
      return dk ? { wall: '#3b3024', wallR: '#30271d', ceil: '#2a2219', back: '#463829', tA: '#5d4b37', tB: '#221a13', line: 'rgba(240,220,180,.35)', frame: '#c9a35c', pic: ['#5c7f9e', '#7b9a5c', '#a0603e'], sky: ['#41607f', '#7d95ab'], hill: '#3d5a3a', guide: '#ff9a6b', ink: 'rgba(240,225,200,.85)', people: ['#b0583f', '#5d86a8', '#c99a3c'] }
        : { wall: '#efe2c6', wallR: '#e4d3b2', ceil: '#e0cfaa', back: '#f4e9d2', tA: '#f3e8d0', tB: '#9a6a3e', line: 'rgba(90,60,25,.35)', frame: '#b8893b', pic: ['#6d95b8', '#8daa63', '#c0704a'], sky: ['#8ebfe3', '#eaf2f3'], hill: '#7a9a5d', guide: '#c0392b', ink: 'rgba(70,45,20,.85)', people: ['#9b3d2e', '#2f5d7c', '#b07d1c'] };
    }
    function draw() {
      var x = ctx, dk = dark(), c = pal(dk), m = 10, x0 = m, y0 = m, x1 = W - m, y1 = H - m, fw = x1 - x0, fh = y1 - y0;
      var vx = x0 + vp.u * fw, vy = y0 + vp.v * fh;
      function P(px, py, z) { return [vx + (px - vx) / z, vy + (py - vy) / z]; }
      function quad(a, b, cc, d, fill, stroke) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.lineTo(cc[0], cc[1]); x.lineTo(d[0], d[1]); x.closePath(); if (fill) { x.fillStyle = fill; x.fill(); } if (stroke) { x.strokeStyle = stroke; x.lineWidth = 1; x.stroke(); } }
      x.clearRect(0, 0, W, H);
      var D = depth, b00 = P(x0, y0, D), b10 = P(x1, y0, D), b11 = P(x1, y1, D), b01 = P(x0, y1, D);
      quad([x0, y0], [x1, y0], b10, b00, c.ceil);
      quad([x0, y0], b00, b01, [x0, y1], c.wall);
      quad([x1, y0], b10, b11, [x1, y1], c.wallR);
      quad(b00, b10, b11, b01, c.back);
      /* floor tiles, square in real life */
      var N = 10, dz = 1 / (N * 0.85), z = 1, row = 0;
      while (z < D - 1e-6) {
        var z2 = Math.min(D, z + dz);
        for (var i = 0; i < N; i++) {
          var xa = x0 + i * fw / N, xb = x0 + (i + 1) * fw / N;
          quad(P(xa, y1, z), P(xb, y1, z), P(xb, y1, z2), P(xa, y1, z2), (i + row) % 2 ? c.tB : c.tA);
        }
        z = z2; row++;
      }
      /* ceiling beams */
      x.strokeStyle = c.line; x.lineWidth = 1.2;
      for (z = 1 + dz * 2; z < D; z += dz * 2) { var p1 = P(x0, y0, z), p2 = P(x1, y0, z); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p2[0], p2[1]); x.stroke(); }
      /* paintings on the left wall, windows on the right */
      [[1.35, 1.75], [2.2, 2.55], [3.0, 3.3]].forEach(function (r, k) {
        if (r[1] > D - 0.05) return;
        var ya = y0 + fh * 0.26, yb = y0 + fh * 0.52;
        quad(P(x0, ya, r[0]), P(x0, ya, r[1]), P(x0, yb, r[1]), P(x0, yb, r[0]), c.frame);
        var ia = r[0] + 0.04, ib = r[1] - 0.04, yi = (yb - ya) * 0.12;
        quad(P(x0, ya + yi, ia), P(x0, ya + yi, ib), P(x0, yb - yi, ib), P(x0, yb - yi, ia), c.pic[k % 3]);
        var wa = y0 + fh * 0.2, wb = y0 + fh * 0.6;
        quad(P(x1, wa, r[0]), P(x1, wa, r[1]), P(x1, wb, r[1]), P(x1, wb, r[0]), c.sky[0], c.line);
        var mz = (r[0] + r[1]) / 2, q1 = P(x1, wa, mz), q2 = P(x1, wb, mz); x.strokeStyle = c.frame; x.lineWidth = 1.5; x.beginPath(); x.moveTo(q1[0], q1[1]); x.lineTo(q2[0], q2[1]); x.stroke();
      });
      /* three windows in the back wall, like the room in The Last Supper */
      var bw = b10[0] - b00[0], bh = b01[1] - b00[1];
      [[0.39, 0.22, 0.22, 0.4], [0.12, 0.24, 0.12, 0.34], [0.76, 0.24, 0.12, 0.34]].forEach(function (wn) {
        var wx = b00[0] + bw * wn[0], wy = b00[1] + bh * wn[1], ww = bw * wn[2], wh = bh * wn[3];
        var g = x.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, c.sky[0]); g.addColorStop(1, c.sky[1]);
        x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = c.hill; x.beginPath(); x.moveTo(wx, wy + wh); x.quadraticCurveTo(wx + ww * 0.4, wy + wh * 0.62, wx + ww, wy + wh * 0.8); x.lineTo(wx + ww, wy + wh); x.fill();
        x.strokeStyle = c.frame; x.lineWidth = Math.max(1, bw * 0.008); x.strokeRect(wx, wy, ww, wh);
      });
      /* three people, all the same height in real life */
      [[0.3, 2.65, 2], [0.62, 1.85, 1], [0.42, 1.22, 0]].forEach(function (f) {
        if (f[1] > D - 0.1) return;
        var fx = x0 + f[0] * fw, ph = fh * 0.46, feet = P(fx, y1, f[1]), head = P(fx, y1 - ph, f[1]), s = 1 / f[1], bwid = fw * 0.05 * s, hr = fw * 0.022 * s;
        x.fillStyle = 'rgba(0,0,0,.16)'; x.beginPath(); x.ellipse(feet[0], feet[1], bwid * 0.9, bwid * 0.22, 0, 0, 7); x.fill();
        x.fillStyle = c.people[f[2]];
        x.beginPath(); x.moveTo(feet[0] - bwid * 0.75, feet[1]); x.lineTo(feet[0] + bwid * 0.75, feet[1]); x.lineTo(head[0] + bwid * 0.4, head[1] + hr * 2.4); x.lineTo(head[0] - bwid * 0.4, head[1] + hr * 2.4); x.closePath(); x.fill();
        x.fillStyle = dk ? '#d8b48f' : '#e0b48a'; x.beginPath(); x.arc(head[0], head[1] + hr, hr, 0, 7); x.fill();
      });
      /* guides */
      if (guides) {
        x.save(); x.setLineDash([5, 6]); x.lineWidth = 1.2; x.strokeStyle = c.guide; x.globalAlpha = 0.65;
        x.beginPath(); x.moveTo(x0, vy); x.lineTo(x1, vy); x.stroke();
        var pts = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]];
        for (var k = 2; k < N; k += 2) pts.push([x0 + k * fw / N, y1]);
        pts.forEach(function (p) { x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(vx, vy); x.stroke(); });
        x.restore();
        x.fillStyle = c.guide; x.font = '600 12px Urbanist, system-ui, sans-serif'; x.textAlign = 'left';
        x.fillText('horizon line = your eye height', x0 + 8, vy - 7);
      }
      /* the vanishing point handle */
      var gl = x.createRadialGradient(vx, vy, 0, vx, vy, 22); gl.addColorStop(0, dk ? 'rgba(255,170,120,.75)' : 'rgba(192,57,43,.5)'); gl.addColorStop(1, 'rgba(192,57,43,0)');
      x.fillStyle = gl; x.beginPath(); x.arc(vx, vy, 22, 0, 7); x.fill();
      x.fillStyle = c.guide; x.beginPath(); x.arc(vx, vy, 6, 0, 7); x.fill();
      x.strokeStyle = c.guide; x.lineWidth = 1.5; x.beginPath(); x.arc(vx, vy, 11, 0, 7); x.stroke();
      if (guides) { x.fillStyle = c.ink; x.font = '700 12px Urbanist, system-ui, sans-serif'; x.textAlign = vp.u > 0.7 ? 'right' : 'left'; x.fillText('vanishing point', vx + (vp.u > 0.7 ? -16 : 16), vy + 22); }
      x.strokeStyle = c.frame; x.lineWidth = 3; x.strokeRect(x0, y0, fw, fh);
    }
    function talk(ls) {
      if (ls) { narr.innerHTML = '<b>Centred, like The Last Supper.</b> Leonardo put the vanishing point just behind Jesus\' head, so every line in the room (the ceiling, the walls, the windows) leads your eye to him.'; return; }
      var u = vp.u, v = vp.v, t = [];
      t.push(u < 0.42 ? 'The vanishing point is on the left, so you see more of the <b>right</b> wall: you are standing near the left wall.' : u > 0.58 ? 'The vanishing point is on the right, so you see more of the <b>left</b> wall: you are standing near the right wall.' : 'The vanishing point is in the middle: you are standing in the centre of the hall.');
      t.push(v < 0.33 ? 'The horizon is high, as if you stood on a chair, so you see lots of floor.' : v > 0.62 ? 'The horizon is low, like a small child\'s eye height, so you see lots of ceiling.' : 'The horizon is at a normal eye height.');
      narr.innerHTML = t.join(' ') + ' The three people are the same height in real life. Only their distance changes their size.';
    }
    function setVP(px, py) {
      var nu = clamp((px - 10) / (W - 20), 0.08, 0.92), nv = clamp((py - 10) / (H - 20), 0.12, 0.88);
      moved += Math.hypot((nu - vp.u) * W, (nv - vp.v) * H); vp.u = nu; vp.v = nv; anim++;
      draw(); talk();
      if (moved > 120) api.done();
    }
    function glide(u, v) {
      var u0 = vp.u, v0 = vp.v, t0 = performance.now(), id = ++anim;
      function f(now) {
        if (id !== anim || !alive(cv)) return;
        var k = reduce ? 1 : ease((now - t0) / 800);
        vp.u = u0 + (u - u0) * k; vp.v = v0 + (v - v0) * k; draw();
        if (k < 1) requestAnimationFrame(f); else { talk(true); api.done(); }
      }
      requestAnimationFrame(f);
    }
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    cv.addEventListener('pointerdown', function (e) { drag = true; try { cv.setPointerCapture(e.pointerId); } catch (er) {} var p = pos(e); setVP(p[0], p[1]); });
    cv.addEventListener('pointermove', function (e) { if (!drag) return; var p = pos(e); setVP(p[0], p[1]); });
    cv.addEventListener('pointerup', function () { drag = false; });
    cv.addEventListener('pointercancel', function () { drag = false; });
    cv.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!k) return; e.preventDefault();
      setVP(10 + vp.u * (W - 20) + k[0] * 16, 10 + vp.v * (H - 20) + k[1] * 16);
    });
    root.appendChild(cv);
    root.appendChild(h('div', { class: 'controls' }, [gBtn, lsBtn, h('label', { class: 'field pv-depth' }, [h('span', {}, ['↕ Depth of the hall']), dIn])]));
    root.appendChild(narr);
    watch(cv, function () { var w = cv.clientWidth || 600; H = w < 520 ? 270 : w < 760 ? 330 : 380; W = sizeCanvas(cv, H); draw(); });
    talk();
  };

  /* ---------- Seurat's dots and a screen's pixels ---------- */
  M.dots = function (root, api) {
    var PAL = [[250, 248, 238, 'white'], [250, 222, 90, 'yellow'], [246, 160, 50, 'orange'], [222, 72, 48, 'red'], [176, 58, 120, 'crimson'], [106, 78, 168, 'violet'], [46, 88, 186, 'blue'], [96, 168, 222, 'sky blue'], [150, 200, 80, 'yellow-green'], [62, 150, 72, 'green'], [28, 92, 64, 'deep green'], [38, 40, 74, 'night blue']];
    var cv = h('canvas', { class: 'dt-canvas', role: 'img', 'aria-label': 'A sunny riverside park with a tree, a sailboat and a woman with a red parasol, shown smooth, as dots of pure paint, or as red, green and blue screen pixels. Tap the picture to inspect one dot.' });
    var ctx = cv.getContext('2d'), src = document.createElement('canvas'), sx = src.getContext('2d'), tiny = document.createElement('canvas'), tx = tiny.getContext('2d');
    var W = 600, H = 340, size = 12, mode = 'dots', did = { size: false, mode: false }, data = null, grid = null, cols = 0, rows = 0, queued = false;
    var narr = h('div', { class: 'narr' }), info = h('div', { class: 'dt-info', 'aria-live': 'polite' }, ['Tap the picture to look at one dot.']);
    var sVal = h('b'), sIn = h('input', { type: 'range', min: '2', max: '24', value: String(size), 'aria-label': 'Dot size' });
    sIn.addEventListener('input', function () { size = +sIn.value; did.size = true; check(); later(function () {}, 0); queue(); });
    var modes = h('div', { class: 'mode-switch' });
    var MODES = [['pic', '🖼️ The scene'], ['dots', '🎨 Seurat\'s dots'], ['rgb', '🖥️ Screen pixels']];
    function drawModes() { modes.innerHTML = ''; MODES.forEach(function (m) { modes.appendChild(h('button', { type: 'button', class: mode === m[0] ? 'on' : '', onclick: function () { if (mode !== m[0]) { mode = m[0]; did.mode = true; check(); drawModes(); queue(); } } }, [m[1]])); }); }
    var sq = btn('😑 Squint', function () { cv.classList.toggle('squint'); sq.classList.toggle('primary'); }, 'sm');
    function check() { if (did.size && did.mode) api.done(); }

    function ell(x, a, b, rx, ry) { x.beginPath(); x.ellipse(a, b, rx, ry, 0, 0, 7); x.fill(); }
    function scene(x, W, H) {
      var hz = H * 0.44, i;
      var g = x.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#4f8fd8'); g.addColorStop(0.65, '#9cc8ef'); g.addColorStop(1, '#f3e2b0'); x.fillStyle = g; x.fillRect(0, 0, W, hz + 2);
      var sxp = W * 0.8, syp = H * 0.17, sr = Math.min(W, H) * 0.07, sg = x.createRadialGradient(sxp, syp, 0, sxp, syp, sr * 3);
      sg.addColorStop(0, 'rgba(255,250,215,1)'); sg.addColorStop(0.3, 'rgba(255,214,90,.95)'); sg.addColorStop(1, 'rgba(255,214,90,0)'); x.fillStyle = sg; x.fillRect(sxp - sr * 3, syp - sr * 3, sr * 6, sr * 6);
      x.fillStyle = 'rgba(255,255,255,.88)'; [[0.18, 0.14, 1], [0.27, 0.11, 0.75], [0.52, 0.22, 0.9], [0.6, 0.2, 0.6]].forEach(function (c) { ell(x, W * c[0], H * c[1], W * 0.07 * c[2], H * 0.035 * c[2]); });
      x.fillStyle = '#2f6e45'; for (i = 0; i < 30; i++) { x.beginPath(); x.arc(i / 29 * W, hz, H * (0.035 + ((i * 37) % 11) / 11 * 0.035), Math.PI, 0); x.fill(); }
      x.fillStyle = '#3d8a50'; x.fillRect(0, hz - 1, W, H * 0.03);
      var rg = x.createLinearGradient(0, hz + H * 0.02, 0, H * 0.7); rg.addColorStop(0, '#62a6cc'); rg.addColorStop(1, '#2f6f9e'); x.fillStyle = rg; x.fillRect(0, hz + H * 0.025, W, H * 0.7 - hz);
      x.fillStyle = 'rgba(255,240,190,.8)'; for (i = 0; i < 46; i++) x.fillRect(((i * 97) % 100) / 100 * W, hz + H * 0.05 + ((i * 53) % 100) / 100 * H * 0.17, W * 0.03, 2);
      var bx = W * 0.58, by = H * 0.6;
      x.fillStyle = '#8a4b2a'; x.beginPath(); x.moveTo(bx - W * 0.05, by); x.lineTo(bx + W * 0.05, by); x.lineTo(bx + W * 0.035, by + H * 0.035); x.lineTo(bx - W * 0.035, by + H * 0.035); x.fill();
      x.fillStyle = '#fbf6ea'; x.beginPath(); x.moveTo(bx + 2, by - H * 0.22); x.lineTo(bx + 2, by - 2); x.lineTo(bx + W * 0.05, by - 2); x.fill();
      x.fillStyle = '#e8553e'; x.beginPath(); x.moveTo(bx - 2, by - H * 0.18); x.lineTo(bx - 2, by - 2); x.lineTo(bx - W * 0.032, by - 2); x.fill();
      var gg = x.createLinearGradient(0, H * 0.64, 0, H); gg.addColorStop(0, '#8cc45a'); gg.addColorStop(1, '#3f8a3a'); x.fillStyle = gg;
      x.beginPath(); x.moveTo(0, H * 0.67); x.quadraticCurveTo(W * 0.5, H * 0.61, W, H * 0.7); x.lineTo(W, H); x.lineTo(0, H); x.fill();
      x.fillStyle = 'rgba(236,228,110,.6)'; ell(x, W * 0.6, H * 0.86, W * 0.2, H * 0.06);
      x.fillStyle = 'rgba(20,60,80,.45)'; ell(x, W * 0.22, H * 0.9, W * 0.18, H * 0.05);
      x.fillStyle = '#5a3a22'; x.fillRect(W * 0.165, H * 0.3, W * 0.024, H * 0.6);
      x.fillStyle = '#24603a'; [[0.12, 0.27, 0.09], [0.2, 0.2, 0.1], [0.27, 0.3, 0.08], [0.16, 0.38, 0.08], [0.24, 0.4, 0.07]].forEach(function (c) { x.beginPath(); x.arc(W * c[0], H * c[1], H * c[2] * 1.3, 0, 7); x.fill(); });
      x.fillStyle = '#4f9a45'; [[0.19, 0.17, 0.06], [0.26, 0.26, 0.05], [0.13, 0.24, 0.045]].forEach(function (c) { x.beginPath(); x.arc(W * c[0], H * c[1], H * c[2] * 1.3, 0, 7); x.fill(); });
      var px = W * 0.8, py = H * 0.92, s = H * 0.0042;
      x.fillStyle = '#2a2e4a'; x.beginPath(); x.moveTo(px - 18 * s, py); x.quadraticCurveTo(px - 10 * s, py - 30 * s, px - 5 * s, py - 46 * s); x.lineTo(px + 5 * s, py - 46 * s); x.quadraticCurveTo(px + 12 * s, py - 30 * s, px + 22 * s, py); x.fill();
      x.fillStyle = '#e3b48c'; x.beginPath(); x.arc(px, py - 52 * s, 6 * s, 0, 7); x.fill();
      x.strokeStyle = '#3a2a1a'; x.lineWidth = Math.max(1, s * 1.2); x.beginPath(); x.moveTo(px + 6 * s, py - 40 * s); x.lineTo(px + 10 * s, py - 70 * s); x.stroke();
      x.fillStyle = '#d9473a'; x.beginPath(); x.ellipse(px + 10 * s, py - 70 * s, 24 * s, 12 * s, 0, Math.PI, 0); x.fill();
      [['#f3d23a', 0], ['#e0533c', 1], ['#ffffff', 2]].forEach(function (f) { x.fillStyle = f[0]; for (var k = 0; k < 14; k++) { var a = (k * 7 + f[1] * 3) % 23 / 23, b = (k * 11 + f[1] * 5) % 17 / 17; x.beginPath(); x.arc(W * (0.32 + a * 0.4), H * (0.76 + b * 0.2), Math.max(1.5, H * 0.007), 0, 7); x.fill(); } });
    }
    function sample(i, j, s) {
      var r = 0, g = 0, b = 0, n = 0, step = Math.max(1, Math.floor(s / 2));
      for (var yy = j * s + step / 2; yy < Math.min(H, (j + 1) * s); yy += step) for (var xx = i * s + step / 2; xx < Math.min(W, (i + 1) * s); xx += step) { var o = ((yy | 0) * W + (xx | 0)) * 4; r += data[o]; g += data[o + 1]; b += data[o + 2]; n++; }
      if (!n) { var o2 = (Math.min(H - 1, j * s) * W + Math.min(W - 1, i * s)) * 4; return [data[o2], data[o2 + 1], data[o2 + 2]]; }
      return [r / n, g / n, b / n];
    }
    function hash(i, j) { var v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); }
    function build() {
      var s = size; cols = Math.ceil(W / s); rows = Math.ceil(H / s);
      grid = { c: new Array(cols * rows), p: new Uint8Array(cols * rows) };
      var err = new Float32Array((cols + 2) * (rows + 1) * 3);
      for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
        var c = sample(i, j, s), k = j * cols + i; grid.c[k] = c;
        var e = ((j * (cols + 2)) + i + 1) * 3, r = c[0] + err[e], g = c[1] + err[e + 1], b = c[2] + err[e + 2], best = 0, bd = 1e9;
        for (var q = 0; q < PAL.length; q++) { var dr = r - PAL[q][0], dg = g - PAL[q][1], db = b - PAL[q][2], d = dr * dr * 0.3 + dg * dg * 0.59 + db * db * 0.11; if (d < bd) { bd = d; best = q; } }
        grid.p[k] = best;
        var er = r - PAL[best][0], eg = g - PAL[best][1], eb = b - PAL[best][2];
        [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]].forEach(function (w) { var t = (((j + w[1]) * (cols + 2)) + i + 1 + w[0]) * 3; if (t + 2 < err.length) { err[t] += er * w[2] / 16; err[t + 1] += eg * w[2] / 16; err[t + 2] += eb * w[2] / 16; } });
      }
    }
    function render() {
      queued = false;
      var x = ctx, s = size;
      x.clearRect(0, 0, W, H);
      if (mode === 'pic') { scene(x, W, H); talk(); return; }
      build();
      if (mode === 'dots') {
        if (s < 5) {
          tiny.width = cols; tiny.height = rows; var im = tx.createImageData(cols, rows);
          for (var k = 0; k < cols * rows; k++) { var p = PAL[grid.p[k]]; im.data[k * 4] = p[0]; im.data[k * 4 + 1] = p[1]; im.data[k * 4 + 2] = p[2]; im.data[k * 4 + 3] = 255; }
          tx.putImageData(im, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(tiny, 0, 0, cols * s, rows * s); x.imageSmoothingEnabled = true;
        } else {
          x.fillStyle = '#efe6d2'; x.fillRect(0, 0, W, H);
          var paths = PAL.map(function () { return new Path2D(); });
          for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
            var q = grid.p[j * cols + i], hx = hash(i, j), hy = hash(j, i), cx = (i + 0.5 + (hx - 0.5) * 0.36) * s, cy = (j + 0.5 + (hy - 0.5) * 0.36) * s, rr = s * (0.5 + hx * 0.12);
            paths[q].moveTo(cx + rr, cy); paths[q].arc(cx, cy, rr, 0, Math.PI * 2);
          }
          paths.forEach(function (pp, q) { x.fillStyle = 'rgb(' + PAL[q][0] + ',' + PAL[q][1] + ',' + PAL[q][2] + ')'; x.fill(pp); });
        }
      } else {
        var a = clamp((s - 3) / 7, 0, 1);
        tiny.width = cols; tiny.height = rows; var im2 = tx.createImageData(cols, rows);
        for (var k2 = 0; k2 < cols * rows; k2++) { var c2 = grid.c[k2]; im2.data[k2 * 4] = c2[0]; im2.data[k2 * 4 + 1] = c2[1]; im2.data[k2 * 4 + 2] = c2[2]; im2.data[k2 * 4 + 3] = 255; }
        tx.putImageData(im2, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(tiny, 0, 0, cols * s, rows * s); x.imageSmoothingEnabled = true;
        if (a > 0) {
          /* zoomed in: a dark screen, a soft glow of each pixel's mixed colour, and its three bright lights on top */
          x.globalAlpha = a; x.fillStyle = '#05060a'; x.fillRect(0, 0, W, H);
          x.globalAlpha = a * 0.42; x.imageSmoothingEnabled = false; x.drawImage(tiny, 0, 0, cols * s, rows * s); x.imageSmoothingEnabled = true;
          x.globalAlpha = a; x.globalCompositeOperation = 'lighter';
          var bw = s / 3, gap = Math.max(0.5, s * 0.05);
          [0, 1, 2].forEach(function (ch) {
            for (var jj = 0; jj < rows; jj++) for (var ii = 0; ii < cols; ii++) {
              var v = Math.round(255 * Math.pow(grid.c[jj * cols + ii][ch] / 255, 0.6)); if (v < 10) continue;
              x.fillStyle = ch === 0 ? 'rgb(' + v + ',0,0)' : ch === 1 ? 'rgb(0,' + v + ',0)' : 'rgb(0,0,' + v + ')';
              x.fillRect(ii * s + ch * bw + gap / 2, jj * s + gap, bw - gap, s - gap * 2);
            }
          });
          x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
        }
      }
      talk();
    }
    function queue() { sVal.textContent = size + ' px'; if (!queued) { queued = true; requestAnimationFrame(render); } }
    function talk() {
      var s = size, t;
      if (mode === 'pic') t = 'This is the scene, painted smoothly. Now switch to <b>Seurat\'s dots</b> to repaint it with only 12 pure colours.';
      else if (mode === 'dots') t = s >= 11 ? 'Up close you see separate dots of pure colour, side by side. There is no mixed green on this palette: the greens you see come from green dots sitting next to yellow and blue ones. Make the dots smaller, or squint.' : s >= 6 ? 'Smaller dots start to blend. Your eye does the mixing, not the brush. Painters call this <b>optical mixing</b>.' : 'At this size your eye mixes the dots into smooth colours, as if you had stepped back from Seurat\'s canvas.';
      else t = s >= 11 ? 'Every pixel is three tiny lights: <b>red, green and blue</b>. There is no yellow light at all: yellow is red and green glowing together. Tap a pixel to read its numbers.' : s >= 6 ? 'Smaller pixels: the three lights start to melt into one colour.' : 'At real screen size you cannot see the three lights, only the colour they make together. A phone packs hundreds of pixels into every inch.';
      narr.innerHTML = t;
    }
    cv.addEventListener('click', function (e) {
      var r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
      if (mode === 'pic' || !grid) { info.textContent = 'Switch to dots or pixels, then tap the picture to look at one of them.'; return; }
      var i = clamp(Math.floor(px / size), 0, cols - 1), j = clamp(Math.floor(py / size), 0, rows - 1), k = j * cols + i;
      info.innerHTML = '';
      if (mode === 'dots') { var p = PAL[grid.p[k]]; info.appendChild(h('i', { class: 'dt-sw', style: 'background:rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')' })); info.appendChild(h('span', { html: 'This dot is pure <b>' + p[3] + '</b>, straight from the tube. Nothing is mixed on the palette.' })); }
      else { var c = grid.c[k].map(Math.round); info.appendChild(h('i', { class: 'dt-sw', style: 'background:rgb(' + c.join(',') + ')' })); info.appendChild(h('span', { html: 'This pixel: <b class="r">red ' + c[0] + '</b> · <b class="g">green ' + c[1] + '</b> · <b class="b">blue ' + c[2] + '</b> (each from 0 to 255). Together they glow as this colour.' })); }
    });
    root.appendChild(cv);
    root.appendChild(h('div', { class: 'controls' }, [modes, sq]));
    root.appendChild(h('label', { class: 'field dt-size' }, [h('span', {}, ['● Dot size: ', sVal]), sIn]));
    root.appendChild(info); root.appendChild(narr);
    drawModes();
    watch(cv, function () {
      var w = cv.clientWidth || 600; H = Math.round(clamp(w * 0.56, 220, 400)); W = sizeCanvas(cv, H);
      src.width = W; src.height = H; scene(sx, W, H); data = sx.getImageData(0, 0, W, H).data; queue();
    });
  };
})();
