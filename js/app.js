/* Simulation · router, pages, theme and progress */
(function () {
  var h = window.h, SIMS = window.SIMS, SUBJ = window.SUBJECTS, THEORY = window.THEORY, COMPARE = window.COMPARE, KEY = 'sim-progress-v1';
  var app = document.getElementById('app'), introEl = document.getElementById('intro');
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var prog = load();

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { done: {}, quiz: {} }; } catch (e) { return { done: {}, quiz: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} }
  function toast(t) { var el = document.querySelector('.toast') || document.body.appendChild(h('div', { class: 'toast' })); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2600); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* theme */
  var root = document.documentElement;
  function current() { return root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  document.getElementById('themeBtn').addEventListener('click', function () {
    var t = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('sim-theme', t); } catch (e) {}
  });

  /* data helpers */
  function subj(id) { return SUBJ.find(function (s) { return s.id === id; }); }
  function topicOf(item) { var sb = subj(item.subject); return sb ? sb.topics.find(function (t) { return t.id === item.topic; }) : null; }
  function simsOf(sid, tid) { return SIMS.filter(function (x) { return x.subject === sid && (!tid || x.topic === tid); }); }
  function theoriesOf(sid, tid) { return THEORY.filter(function (x) { return x.subject === sid && (!tid || x.topic === tid); }); }
  function comparesOf(sid, tid) { return COMPARE.filter(function (x) { return x.subject === sid && (!tid || x.topic === tid); }); }
  function doneCount() { return SIMS.filter(function (s) { return prog.done[s.id]; }).length; }
  function quizCount() { return SIMS.filter(function (s) { return prog.quiz[s.id]; }).length; }

  function simCard(s) {
    var tp = topicOf(s);
    return h('a', { class: 'card sim-card fade-in', href: '#/sim/' + s.id }, [
      h('div', { class: 'emoji' }, [s.human, h('small', {}, ['vs']), s.computer]),
      h('h3', {}, [s.title]),
      h('p', {}, [s.blurb]),
      h('div', { class: 'meta' }, [tp ? h('span', { class: 'tag grey' }, [tp.icon + ' ' + tp.name]) : null, s.visual ? h('span', { class: 'tag' }, ['🎬 Visual story']) : null, prog.done[s.id] ? h('span', { class: 'tag done' }, ['✔ Done']) : h('span', { class: 'tag' }, ['Try it'])])
    ]);
  }
  function head(eyebrow, title, text) { return h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, [eyebrow]), h('h1', {}, [title]), h('p', { class: 'muted' }, [text])]); }

  /* subject tabs + topic chips, shared by Simulations, Theories and Compare */
  function subjectTabs(base, cur, countFn, unit) {
    var row = h('div', { class: 'subject-tabs', role: 'tablist' });
    SUBJ.forEach(function (sb) {
      var n = countFn(sb.id);
      if (n) row.appendChild(h('a', { href: '#/' + base + '/' + sb.id, class: sb.id === cur ? 'on' : '', role: 'tab', 'aria-selected': sb.id === cur ? 'true' : 'false' }, [sb.icon + ' ' + sb.name, h('small', {}, [n + ' ' + (n === 1 ? unit[0] : unit[1])])]));
      else row.appendChild(h('span', { class: 'soon', title: 'Coming soon' }, [sb.icon + ' ' + sb.name, h('small', {}, ['soon'])]));
    });
    return row;
  }
  function topicChips(base, sb, curTopic, countFn) {
    var row = h('div', { class: 'topic-chips' });
    row.appendChild(h('a', { href: '#/' + base + '/' + sb.id, class: curTopic ? '' : 'on' }, ['All']));
    sb.topics.forEach(function (t) { if (countFn(sb.id, t.id)) row.appendChild(h('a', { href: '#/' + base + '/' + sb.id + '/' + t.id, class: curTopic === t.id ? 'on' : '' }, [t.icon + ' ' + t.name])); });
    return row;
  }
  function topicHead(t, n, unit) { return h('div', { class: 'topic-head' }, [h('h2', {}, [t.icon + ' ' + t.name]), h('span', { class: 'count' }, [n + ' ' + unit])]); }
  function firstWith(countFn) { var s = SUBJ.find(function (x) { return countFn(x.id); }); return s ? s.id : SUBJ[0].id; }

  /* ---------- pages ---------- */
  function home() {
    introEl.hidden = false;
    app.classList.add('after-intro');
    window.Intro.mount(introEl);

    var ex = h('section', { class: 'home-sec', id: 'explore' }, [
      h('div', { class: 'page-head' }, [h('span', { class: 'eyebrow' }, ['🪐 Explore']), h('h2', {}, ['Choose a world to explore']), h('p', { class: 'muted' }, ['Every subject comes with simulations to play with, comparisons to everyday life, and short theories with pictures.'])]),
      subjectGrid()
    ]);
    app.appendChild(ex);

    var story = SIMS.find(function (x) { return x.id === 'internet'; });
    if (story && window.internetPreview) {
      app.appendChild(h('a', { class: 'card feature fade-in home-sec', href: '#/sim/internet' }, [
        h('div', {}, [h('span', { class: 'eyebrow' }, ['🎬 Visual story']), h('h2', {}, [story.title]), h('p', { class: 'muted' }, [story.blurb]), h('span', { class: 'btn primary' }, ['▶ Watch it'])]),
        h('div', { class: 'mini' }, [window.internetPreview()])
      ]));
    }

    var next = SIMS.find(function (s) { return !prog.done[s.id]; }) || SIMS[0];
    var start = h('section', { class: 'home-sec' }, [h('div', { class: 'page-head' }, [h('h2', {}, ['Start here']), h('p', { class: 'muted' }, ['Hands-on simulations. Each one ends with a 1-question check.'])])]);
    var g = h('div', { class: 'grid' }); SIMS.slice(0, 6).forEach(function (s) { g.appendChild(simCard(s)); }); start.appendChild(g);
    var pct = Math.round(doneCount() / SIMS.length * 100);
    start.appendChild(h('div', { class: 'stats' }, [
      h('div', { class: 'card stat' }, [h('b', {}, [doneCount() + ' / ' + SIMS.length]), h('span', {}, ['simulations done'])]),
      h('div', { class: 'card stat' }, [h('b', {}, [quizCount() + ' / ' + SIMS.length]), h('span', {}, ['quick checks passed'])]),
      h('div', { class: 'card stat', style: 'flex:1;min-width:200px' }, [h('b', {}, [pct + '%']), h('div', { class: 'bar', style: 'margin-top:6px' }, [h('i', { style: 'width:' + pct + '%' })])])
    ]));
    start.appendChild(h('div', { class: 'btns', style: 'margin-top:18px' }, [h('a', { class: 'btn primary', href: '#/sim/' + next.id }, [doneCount() ? 'Continue: ' + next.title : 'Start the first simulation']), h('a', { class: 'btn', href: '#/sims' }, ['All ' + SIMS.length + ' simulations →'])]));
    app.appendChild(start);

    app.appendChild(h('div', { class: 'grid home-sec' }, [
      h('a', { class: 'card sim-card', href: '#/compare' }, [h('div', { class: 'emoji' }, ['⚖️']), h('h3', {}, ['Comparisons']), h('p', {}, ['Human body vs computer, a city vs a network, home safety vs cyber security, and your tools as people.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [COMPARE.reduce(function (n, c) { return n + c.rows.length; }, 0) + ' comparisons'])])]),
      h('a', { class: 'card sim-card', href: '#/theory' }, [h('div', { class: 'emoji' }, ['📜']), h('h3', {}, ['Theories in plain words']), h('p', {}, ['From the CIA triad to Red Car Theory, each big idea with an everyday picture.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [THEORY.length + ' short explainers'])])])
    ]));
  }

  function subjectGrid() {
    var g = h('div', { class: 'subjects' });
    SUBJ.forEach(function (sb) {
      var ns = simsOf(sb.id).length, nt = theoriesOf(sb.id).length;
      var tags = sb.ready ? [ns ? h('span', { class: 'tag' }, [ns + (ns > 1 ? ' simulations' : ' simulation')]) : null, nt ? h('span', { class: 'tag' }, [nt + (nt > 1 ? ' theories' : ' theory')]) : null] : [h('span', { class: 'tag grey' }, ['Coming soon'])];
      var card = h(sb.ready ? 'a' : 'div', { class: 'card subject fade-in' + (sb.ready ? '' : ' soon') }, [
        h('div', { class: 'orb' }, [sb.icon]), h('h3', {}, [sb.long || sb.name]), h('p', {}, [sb.desc]), h('div', { class: 'meta' }, tags)
      ]);
      if (sb.ready) card.setAttribute('href', '#/subject/' + sb.id);
      g.appendChild(card);
    });
    return g;
  }

  function subjects() {
    app.appendChild(head('🪐 ' + SUBJ.length + ' worlds', 'Subjects', 'Every subject gets the same three things: simulations to play with, comparisons to everyday life, and short theories with pictures.'));
    app.appendChild(subjectGrid());
  }

  function subject(id) {
    var sb = subj(id);
    if (!sb) return notFound();
    app.appendChild(h('a', { class: 'back', href: '#/subjects' }, ['← All subjects']));
    app.appendChild(head(sb.icon + ' Subject', sb.long || sb.name, sb.desc));
    if (!sb.ready) { app.appendChild(h('div', { class: 'card' }, [h('h3', {}, ['Coming soon']), h('p', { class: 'muted' }, ['Simulations for this subject are being made. Check back later.'])])); return; }
    sb.topics.forEach(function (t) {
      var ss = simsOf(id, t.id), ts = theoriesOf(id, t.id), cs = comparesOf(id, t.id);
      if (!ss.length && !ts.length && !cs.length) return;
      app.appendChild(topicHead(t, ss.length + ts.length, 'to explore'));
      if (ss.length) { var g = h('div', { class: 'grid' }); ss.forEach(function (s) { g.appendChild(simCard(s)); }); app.appendChild(g); }
      if (ts.length) {
        if (ss.length) app.appendChild(h('h3', { class: 'muted', style: 'margin:24px 0 12px' }, ['Theories']));
        var tg = h('div', { class: 'theory-grid' }); ts.forEach(function (x, i) { tg.appendChild(theoryCard(x, i)); }); app.appendChild(tg);
      }
      if (cs.length) app.appendChild(h('div', { class: 'btns', style: 'margin-top:16px' }, cs.map(function (c) { return h('a', { class: 'btn sm', href: '#/compare/' + id + '/' + c.id }, ['⚖️ ' + c.title]); })));
    });
  }

  function sims(sid, tid) {
    var count = function (s, t) { return simsOf(s, t).length; };
    sid = subj(sid) && count(sid) ? sid : firstWith(count);
    var sb = subj(sid);
    if (tid && !count(sid, tid)) tid = null;
    app.appendChild(head('🎮 ' + doneCount() + ' of ' + SIMS.length + ' done', 'Simulations', 'Play with each idea. Pick a subject, then a topic. Start at the top if you\'re new.'));
    app.appendChild(subjectTabs('sims', sid, count, ['sim', 'sims']));
    app.appendChild(topicChips('sims', sb, tid, count));
    sb.topics.forEach(function (t) {
      if (tid && t.id !== tid) return;
      var list = simsOf(sid, t.id); if (!list.length) return;
      app.appendChild(topicHead(t, list.length, list.length > 1 ? 'simulations' : 'simulation'));
      var g = h('div', { class: 'grid' }); list.forEach(function (s) { g.appendChild(simCard(s)); }); app.appendChild(g);
    });
  }

  function sim(id) {
    var s = SIMS.find(function (x) { return x.id === id; });
    if (!s) return notFound();
    var sb = subj(s.subject), tp = topicOf(s), list = simsOf(s.subject), i = list.indexOf(s), nxt = list[i + 1];
    app.appendChild(h('a', { class: 'back', href: '#/sims/' + s.subject + (tp ? '/' + tp.id : '') }, ['← ' + (sb ? sb.name : 'Simulations') + (tp ? ' · ' + tp.name : '')]));
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, [s.human + ' vs ' + s.computer + ' · ' + (tp ? tp.name : '') + ' · ' + (i + 1) + '/' + list.length]), h('h1', {}, [s.title]), h('p', { class: 'muted' }, [s.blurb])]));
    var stage = h('div', { class: 'card stage fade-in' });
    var met = h('div', { class: 'metaphor' }, [h('div', { class: 'mh' }, ['Human / everyday']), h('div', { class: 'mh' }, ['Computer'])]);
    s.metaphor.forEach(function (m) { met.appendChild(h('div', {}, [m[0]])); met.appendChild(h('div', {}, [m[1]])); });

    var quiz = h('div', { class: 'quiz' }, [h('div', { class: 'q' }, ['✏️ Quick check: ' + s.quiz.q])]);
    var qo = h('div', { class: 'opts' }), qr = h('div', { class: 'res' });
    s.quiz.opts.forEach(function (o, j) {
      qo.appendChild(h('button', { class: 'opt', type: 'button', onclick: function (e) {
        [].forEach.call(qo.children, function (b) { b.classList.remove('right', 'wrong'); });
        if (j === s.quiz.a) { e.currentTarget.classList.add('right'); qr.innerHTML = '✔ <b>Correct.</b> ' + s.quiz.why; if (!prog.quiz[s.id]) { prog.quiz[s.id] = true; save(); } }
        else { e.currentTarget.classList.add('wrong'); qr.innerHTML = '✘ Not quite, try again.'; }
      } }, [o]));
    });
    quiz.appendChild(qo); quiz.appendChild(qr);

    app.appendChild(h('div', { class: 'sim-layout' }, [
      h('div', {}, [stage, h('div', { class: 'card', style: 'margin-top:20px' }, [quiz]),
        h('div', { class: 'btns', style: 'margin-top:20px' }, [nxt ? h('a', { class: 'btn primary', href: '#/sim/' + nxt.id }, ['Next: ' + nxt.title + ' →']) : h('a', { class: 'btn primary', href: '#/theory/' + s.subject }, ['All done! Read the theories →'])])]),
      h('aside', { class: 'side' }, [
        h('div', { class: 'card' }, [h('h3', {}, ['🔁 The metaphor']), met]),
        h('div', { class: 'card takeaway' }, [h('h3', {}, ['💡 Remember']), h('ul', {}, s.takeaways.map(function (t) { return h('li', { html: t.replace(/`([^`]+)`/g, '<code>$1</code>') }); }))]),
        h('div', { class: 'card sec-note' }, [h('h3', {}, ['🛡️ Why it matters in security']), h('p', {}, [s.security])])
      ])
    ]));
    window.SIM_MOUNT[s.id](stage, { done: function () { if (!prog.done[s.id]) { prog.done[s.id] = true; save(); toast('✔ Simulation complete: ' + s.title); } } });
  }

  function compare(a, b) {
    var count = function (s, t) { return comparesOf(s, t).length; };
    var sid = subj(a) && count(a) ? a : null, tab = sid ? b : a;
    if (!sid) { var owner = COMPARE.find(function (c) { return c.id === tab; }); sid = owner ? owner.subject : firstWith(count); }
    var C = comparesOf(sid), cur = C.find(function (c) { return c.id === tab; }) || C[0];
    app.appendChild(head('⚖️ Side by side', 'Comparisons', 'The same idea in two worlds. If you understand the left column, you already understand the right one.'));
    app.appendChild(subjectTabs('compare', sid, count, ['table', 'tables']));
    var tabs = h('div', { class: 'tabs' }), wrap = h('div', { class: 'card fade-in', style: 'padding:10px' });
    var search = h('input', { type: 'text', class: 'search', placeholder: 'Search, e.g. firewall, RAM, DNS…', 'aria-label': 'Search comparisons' });
    C.forEach(function (c) { tabs.appendChild(h('button', { type: 'button', class: c === cur ? 'on' : '', onclick: function () { location.hash = '#/compare/' + sid + '/' + c.id; } }, [c.title])); });
    function draw() {
      var q = search.value.trim().toLowerCase(), sets = q ? C : [cur], any = false;
      wrap.innerHTML = '';
      sets.forEach(function (c) {
        var rows = c.rows.filter(function (r) { return !q || r.join(' ').toLowerCase().indexOf(q) >= 0; });
        if (!rows.length) return; any = true;
        if (q) wrap.appendChild(h('h3', { style: 'margin:14px 16px 4px' }, [c.title]));
        var tb = h('tbody'); rows.forEach(function (r) { tb.appendChild(h('tr', {}, [h('td', {}, [r[0]]), h('td', {}, [h('b', {}, [r[1]])]), h('td', { class: 'muted' }, [r[2]])])); });
        wrap.appendChild(h('div', { class: 'table-wrap' }, [h('table', {}, [h('thead', {}, [h('tr', {}, c.cols.map(function (x) { return h('th', {}, [x]); }))]), tb])]));
      });
      if (!any) wrap.appendChild(h('p', { class: 'muted', style: 'padding:16px' }, ['Nothing found for "' + search.value + '".']));
      tabs.style.display = q ? 'none' : '';
    }
    search.addEventListener('input', draw);
    app.appendChild(search); app.appendChild(tabs); app.appendChild(wrap);
    draw();
  }

  function theory(sid, tid) {
    var count = function (s, t) { return theoriesOf(s, t).length; };
    sid = subj(sid) && count(sid) ? sid : firstWith(count);
    var sb = subj(sid);
    if (tid && !count(sid, tid)) tid = null;
    app.appendChild(head('📜 Plain words', 'Theories', 'The big ideas behind each subject, each with an everyday picture you can remember.'));
    app.appendChild(subjectTabs('theory', sid, count, ['theory', 'theories']));
    if (sb.topics.filter(function (t) { return count(sid, t.id); }).length > 1) app.appendChild(topicChips('theory', sb, tid, count));
    var k = 0;
    sb.topics.forEach(function (t) {
      if (tid && t.id !== tid) return;
      var list = theoriesOf(sid, t.id); if (!list.length) return;
      app.appendChild(topicHead(t, list.length, list.length > 1 ? 'theories' : 'theory'));
      var g = h('div', { class: 'theory-grid' }); list.forEach(function (x) { g.appendChild(theoryCard(x, k++)); }); app.appendChild(g);
    });
  }

  /* ---------- theory cards + their little visuals ---------- */
  function theoryCard(t, i) {
    var kids = [h('h3', {}, [h('span', {}, [t.icon]), t.title]), h('p', { class: 'tl' }, [t.tl])];
    if (t.pic) kids.push(h('div', { class: 'pic', html: t.pic }));
    if (t.widget === 'bits') kids.push(bitsWidget());
    if (t.widget === 'redcar') kids.push(redcarWidget());
    if (t.layers) kids.push(h('div', { class: 'layers' }, t.layers.map(function (l) { return h('div', {}, [h('b', {}, [l[0]]), h('span', {}, [l[1]]), h('span', { class: 'muted' }, [l[2]])]); })));
    if (t.points) kids.push(h('ul', { class: 'points' }, t.points.map(function (p) { return h('li', { html: p }); })));
    kids.push(h('details', { class: 'more' }, [h('summary', {}, [t.moreTitle || 'In real security work']), h('p', {}, [t.more])]));
    if (t.source) kids.push(h('p', { class: 'source', html: 'Source and credit: <a href="' + esc(t.source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.source.text) + '</a>' }));
    return h('div', { class: 'card theory fade-in' + (t.widget === 'redcar' ? ' wide' : ''), id: 't-' + t.id, style: 'animation-delay:' + (i * 40) + 'ms' }, kids);
  }

  function bitsWidget() {
    var v = 65, wrap = h('div'), row = h('div', { class: 'bits' }), out = h('div', { class: 'bits-out' });
    [7, 6, 5, 4, 3, 2, 1, 0].forEach(function (bit) {
      var b = h('button', { type: 'button', 'aria-label': 'Switch worth ' + (1 << bit) }, [h('b', {}, ['0']), h('small', {}, [String(1 << bit)])]);
      b.addEventListener('click', function () { v ^= (1 << bit); draw(); });
      row.appendChild(b);
    });
    function draw() {
      [].forEach.call(row.children, function (b, j) { var on = (v >> (7 - j)) & 1; b.classList.toggle('on', !!on); b.firstChild.textContent = on; });
      var ch = v >= 33 && v <= 126 ? String.fromCharCode(v) : v === 32 ? 'space' : '–';
      out.innerHTML = 'Switches <b>' + ('00000000' + v.toString(2)).slice(-8) + '</b> = number <b>' + v + '</b> = character <b>' + esc(ch) + '</b>';
    }
    draw(); wrap.appendChild(row); wrap.appendChild(out);
    return wrap;
  }

  function redcarWidget() {
    var wrap = h('div', { class: 'redcar' });
    var cv = h('canvas', { class: 'rc-canvas', role: 'img', 'aria-label': 'A three-lane road with cars driving past. Four of them are red.' });
    var btn = h('button', { class: 'btn sm primary', type: 'button' }, ['🚗 I just bought a red car']);
    var note = h('p', { class: 'rc-note' });
    wrap.appendChild(cv); wrap.appendChild(h('div', { class: 'rc-row' }, [btn, note]));
    var ctx = cv.getContext('2d'), DPR = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 170, focus = false, cars = [], REDS = 4;
    var palette = ['#9aa3b5', '#c9ced8', '#5d6b82', '#e8e4d8', '#3b4458', '#7c8aa0', '#b9c4a8', '#d9c7a3', '#f1f1f1', '#2d3142', '#8d99ae', '#6c757d', '#a7b8c9', '#cfc6b8'];
    var redIdx = []; while (redIdx.length < REDS) { var r = Math.floor(Math.random() * 18); if (redIdx.indexOf(r) < 0) redIdx.push(r); }
    for (var i = 0; i < 18; i++) {
      var lane = i % 3, k = Math.floor(i / 3);
      cars.push({ lane: lane, x: (k + Math.random() * 0.5) / 6, red: redIdx.indexOf(i) >= 0, color: palette[i % palette.length], speed: [0.045, 0.062, 0.05][lane], dir: lane === 2 ? -1 : 1 });
    }
    function setNote() {
      note.innerHTML = focus ? 'Now you see all <b>4 red cars</b>. Nothing on the road changed. Only your attention did.' : 'There are <b>4 red cars</b> on this road right now. Most people drive past without counting a single one.';
      btn.textContent = focus ? '↺ Forget about red cars' : '🚗 I just bought a red car';
    }
    btn.addEventListener('click', function () { focus = !focus; setNote(); if (reduce) paint(performance.now()); });
    setNote();
    function size() { W = cv.clientWidth || 600; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); }
    function rr(x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function paint(now) {
      var dark = window.simIsDark ? window.simIsDark() : false, t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = dark ? '#14152a' : '#e8e9f1'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = dark ? 'rgba(255,255,255,.22)' : 'rgba(60,60,90,.25)'; ctx.lineWidth = 2;
      ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(W, 14); ctx.moveTo(0, H - 14); ctx.lineTo(W, H - 14); ctx.stroke();
      ctx.setLineDash([18, 16]); ctx.beginPath(); ctx.moveTo(0, 61); ctx.lineTo(W, 61); ctx.moveTo(0, 109); ctx.lineTo(W, 109); ctx.stroke(); ctx.setLineDash([]);
      var track = W + 60;
      cars.forEach(function (c) {
        var y = [37, 85, 133][c.lane], x = c.x * track - 50;
        if (c.dir < 0) x = W - x;
        var dim = focus && !c.red;
        ctx.globalAlpha = dim ? 0.16 : 1;
        if (focus && c.red) {
          var pulse = 0.5 + 0.5 * Math.sin(t * 4);
          ctx.strokeStyle = 'rgba(255,80,100,' + (0.35 + 0.4 * pulse) + ')'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(x + 21, y, 34 + pulse * 3, 20 + pulse * 2, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.shadowColor = 'rgba(255,60,80,.9)'; ctx.shadowBlur = 16;
        }
        ctx.fillStyle = c.red ? '#e23b4e' : c.color; rr(x, y - 9, 42, 18, 6); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = 'rgba(30,40,60,.55)';
        var front = c.dir > 0 ? x + 28 : x + 7; rr(front, y - 7, 7, 14, 2); ctx.fill();
        var rear = c.dir > 0 ? x + 6 : x + 31; rr(rear, y - 6, 5, 12, 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,236,170,.9)';
        var hx = c.dir > 0 ? x + 41 : x + 1; ctx.fillRect(hx - 1, y - 7, 2, 3); ctx.fillRect(hx - 1, y + 4, 2, 3);
        ctx.globalAlpha = 1;
      });
    }
    var last = performance.now();
    function frame(now) {
      if (!document.body.contains(cv)) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (cv.clientWidth && Math.abs(cv.clientWidth - W) > 1) size();
      cars.forEach(function (c) { c.x += c.speed * dt; if (c.x > 1) c.x -= 1; });
      paint(now);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(function () { size(); if (reduce) paint(performance.now()); else requestAnimationFrame(frame); });
    return wrap;
  }

  function notFound() { app.appendChild(h('div', { class: 'card' }, [h('h2', {}, ['Page not found']), h('a', { class: 'btn', href: '#/' }, ['Go home'])])); }

  function route() {
    if (window.__simCleanup) window.__simCleanup();
    app.innerHTML = '';
    var p = (location.hash.replace(/^#\/?/, '') || '').split('/');
    var isHome = !p[0];
    if (!isHome) { window.Intro.unmount(); introEl.hidden = true; introEl.innerHTML = ''; app.classList.remove('after-intro'); }
    var nav = p[0] === 'sim' ? 'sims' : p[0] === 'subject' ? 'subjects' : (p[0] || 'home');
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === nav); });
    if (isHome) home();
    else if (p[0] === 'sims') sims(p[1], p[2]);
    else if (p[0] === 'subjects') subjects();
    else if (p[0] === 'subject') subject(p[1]);
    else if (p[0] === 'sim') sim(p[1]);
    else if (p[0] === 'compare') compare(p[1], p[2]);
    else if (p[0] === 'theory') theory(p[1], p[2]);
    else notFound();
    window.scrollTo(0, 0);
    var s = SIMS.find(function (x) { return x.id === p[1]; });
    document.title = (s ? s.title + ' · ' : '') + 'Simulation';
  }
  window.addEventListener('hashchange', route);
  route();
})();
