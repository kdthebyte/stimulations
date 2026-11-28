/* Simulation · router, pages, theme and progress */
(function () {
  var h = window.h, SIMS = window.SIMS, KEY = 'sim-progress-v1';
  var app = document.getElementById('app');
  var prog = load();

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { done: {}, quiz: {} }; } catch (e) { return { done: {}, quiz: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} }
  function toast(t) { var el = document.querySelector('.toast') || document.body.appendChild(h('div', { class: 'toast' })); el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2600); }

  /* theme */
  var root = document.documentElement;
  function current() { return root.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); }
  document.getElementById('themeBtn').addEventListener('click', function () {
    var t = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('sim-theme', t); } catch (e) {}
  });

  /* helpers */
  function doneCount() { return SIMS.filter(function (s) { return prog.done[s.id]; }).length; }
  function quizCount() { return SIMS.filter(function (s) { return prog.quiz[s.id]; }).length; }
  function simCard(s) {
    return h('a', { class: 'card sim-card fade-in', href: '#/sim/' + s.id }, [
      h('div', { class: 'emoji' }, [s.human, h('small', {}, ['vs']), s.computer]),
      h('h3', {}, [s.title]),
      h('p', {}, [s.blurb]),
      h('div', { class: 'meta' }, [h('span', { class: 'tag grey' }, [s.level]), s.visual ? h('span', { class: 'tag' }, ['🎬 Visual story']) : null, prog.done[s.id] ? h('span', { class: 'tag done' }, ['✔ Done']) : h('span', { class: 'tag' }, ['Try it'])])
    ]);
  }

  /* pages */
  function home() {
    var rot = h('div', { class: 'card hero-rot' });
    var dots = h('div', { class: 'dots' }, SIMS.map(function () { return h('i'); }));
    var idx = 0;
    function show() {
      var s = SIMS[idx], m = s.metaphor[0];
      rot.innerHTML = '';
      var pair = h('div', { class: 'pair fade-in' }, [
        h('div', { class: 'pair-side' }, [h('div', { class: 'big' }, [s.human]), h('b', {}, [m[0]]), h('span', { class: 'muted small' }, ['human / everyday'])]),
        h('div', { class: 'pair-eq' }, ['≈']),
        h('div', { class: 'pair-side' }, [h('div', { class: 'big' }, [s.computer]), h('b', {}, [m[1]]), h('span', { class: 'muted small' }, ['computer / cyber'])])
      ]);
      rot.appendChild(pair); rot.appendChild(dots);
      [].forEach.call(dots.children, function (d, i) { d.className = i === idx ? 'on' : ''; });
    }
    show();
    var iv = setInterval(function () { if (!document.body.contains(rot)) return clearInterval(iv); idx = (idx + 1) % SIMS.length; show(); }, 3200);

    var pct = Math.round(doneCount() / SIMS.length * 100);
    var next = SIMS.find(function (s) { return !prog.done[s.id]; }) || SIMS[0];
    app.appendChild(h('section', { class: 'hero' }, [
      h('div', { class: 'fade-in' }, [
        h('span', { class: 'eyebrow' }, ['✦ Learn by seeing']),
        h('h1', { html: 'See how things work, <span class="grad">not just read about it.</span>' }),
        h('p', { class: 'lead' }, ['Visual simulations, side-by-side comparisons and simple theories for everyone. Every idea is shown as something you already know: your brain, your home, a phone call, a security guard. Starting with computers and the internet, with the human body, physics and biology on the way.']),
        h('div', { class: 'btns' }, [h('a', { class: 'btn primary', href: '#/sim/' + next.id }, [doneCount() ? 'Continue: ' + next.title : 'Start the first simulation']), h('a', { class: 'btn', href: '#/compare' }, ['See comparisons'])]),
        h('div', { class: 'stats' }, [
          h('div', { class: 'card stat' }, [h('b', {}, [doneCount() + ' / ' + SIMS.length]), h('span', {}, ['simulations done'])]),
          h('div', { class: 'card stat' }, [h('b', {}, [quizCount() + ' / ' + SIMS.length]), h('span', {}, ['quick checks passed'])]),
          h('div', { class: 'card stat', style: 'flex:1;min-width:180px' }, [h('b', {}, [pct + '%']), h('div', { class: 'bar', style: 'margin-top:6px' }, [h('i', { style: 'width:' + pct + '%' })])])
        ])
      ]),
      rot
    ]));
    var story = SIMS.find(function (x) { return x.id === 'internet'; });
    if (story && window.internetPreview) {
      app.appendChild(h('a', { class: 'card feature fade-in', href: '#/sim/internet' }, [
        h('div', {}, [h('span', { class: 'eyebrow' }, ['🎬 Visual story']), h('h2', {}, [story.title]), h('p', { class: 'muted' }, [story.blurb]), h('span', { class: 'btn primary' }, ['▶ Watch it'])]),
        h('div', { class: 'mini' }, [window.internetPreview()])
      ]));
    }
    app.appendChild(h('div', { class: 'page-head' }, [h('h2', {}, ['Subjects']), h('p', { class: 'muted' }, ['Pick a world to explore. More are being added.'])]));
    app.appendChild(subjectGrid());
    app.appendChild(h('div', { class: 'page-head', style: 'margin-top:46px' }, [h('h2', {}, ['Start here']), h('p', { class: 'muted' }, ['Hands-on simulations. Each one ends with a 1-question check.'])]));
    var g = h('div', { class: 'grid' }); SIMS.slice(0, 6).forEach(function (s) { g.appendChild(simCard(s)); }); app.appendChild(g);
    app.appendChild(h('div', { class: 'btns', style: 'margin:18px 0 40px' }, [h('a', { class: 'btn', href: '#/sims' }, ['All ' + SIMS.length + ' simulations →'])]));
    app.appendChild(h('div', { class: 'grid' }, [
      h('a', { class: 'card sim-card', href: '#/compare' }, [h('div', { class: 'emoji' }, ['⚖️']), h('h3', {}, ['Comparison tables']), h('p', {}, ['Human body vs computer, a city vs a network, home safety vs cyber security, and your tools as people.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [window.COMPARE.reduce(function (n, c) { return n + c.rows.length; }, 0) + ' comparisons'])])]),
      h('a', { class: 'card sim-card', href: '#/theory' }, [h('div', { class: 'emoji' }, ['📜']), h('h3', {}, ['Theory in plain words']), h('p', {}, ['The CIA triad, OSI model, defense in depth, incident response and more, each with an everyday picture.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [window.THEORY.length + ' short explainers'])])])
    ]));
  }

  function subjectGrid() {
    var g = h('div', { class: 'subjects' });
    window.SUBJECTS.forEach(function (sb) {
      var n = SIMS.filter(function (x) { return x.subject === sb.id; }).length;
      g.appendChild(h(sb.ready ? 'a' : 'div', { class: 'card subject fade-in' + (sb.ready ? '' : ' soon'), href: sb.ready ? '#/subject/' + sb.id : null }, [
        h('div', { class: 'orb' }, [sb.icon]), h('h3', {}, [sb.name]), h('p', {}, [sb.desc]),
        h('div', { class: 'meta' }, [sb.ready ? h('span', { class: 'tag' }, [n + ' simulations']) : h('span', { class: 'tag grey' }, ['Coming soon'])])
      ]));
    });
    [].forEach.call(g.querySelectorAll('[href="null"]'), function (e) { e.removeAttribute('href'); });
    return g;
  }

  function subjects() {
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, ['🪐 ' + window.SUBJECTS.length + ' worlds']), h('h1', {}, ['Subjects']), h('p', { class: 'muted' }, ['Every subject gets the same three things: simulations to play with, comparisons to everyday life, and short theories with pictures.'])]));
    app.appendChild(subjectGrid());
  }

  function subject(id) {
    var sb = window.SUBJECTS.find(function (x) { return x.id === id; });
    if (!sb) return notFound();
    app.appendChild(h('a', { class: 'back', href: '#/subjects' }, ['← All subjects']));
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, [sb.icon + ' Subject']), h('h1', {}, [sb.name]), h('p', { class: 'muted' }, [sb.desc])]));
    if (!sb.ready) { app.appendChild(h('div', { class: 'card' }, [h('h3', {}, ['Coming soon']), h('p', { class: 'muted' }, ['Simulations for this subject are being made. Check back later.'])])); return; }
    simsBy(SIMS.filter(function (x) { return x.subject === id; }));
    var nc = window.COMPARE.filter(function (c) { return c.subject === id; }).length, nt = window.THEORY.filter(function (t) { return t.subject === id; }).length;
    app.appendChild(h('div', { class: 'btns', style: 'margin-top:30px' }, [h('a', { class: 'btn', href: '#/compare' }, ['⚖️ ' + nc + ' comparison tables']), h('a', { class: 'btn', href: '#/theory' }, ['📜 ' + nt + ' theories'])]));
  }

  function simsBy(list) {
    var levels = []; list.forEach(function (s) { if (levels.indexOf(s.level) < 0) levels.push(s.level); });
    levels.forEach(function (l) {
      app.appendChild(h('h3', { class: 'muted', style: 'margin:28px 0 12px' }, [l]));
      var g = h('div', { class: 'grid' }); list.filter(function (s) { return s.level === l; }).forEach(function (s) { g.appendChild(simCard(s)); }); app.appendChild(g);
    });
  }

  function sims() {
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, ['🎮 ' + doneCount() + ' of ' + SIMS.length + ' done']), h('h1', {}, ['Simulations']), h('p', { class: 'muted' }, ['Play with each idea. Start at the top if you\'re new: each subject goes from the basics to the real-world job.'])]));
    window.SUBJECTS.filter(function (sb) { return sb.ready; }).forEach(function (sb) {
      app.appendChild(h('h2', { style: 'margin-top:30px' }, [sb.icon + ' ' + sb.name]));
      simsBy(SIMS.filter(function (x) { return x.subject === sb.id; }));
    });
  }

  function sim(id) {
    var s = SIMS.find(function (x) { return x.id === id; });
    if (!s) return notFound();
    var i = SIMS.indexOf(s), nxt = SIMS[i + 1];
    var sbj = window.SUBJECTS.find(function (x) { return x.id === s.subject; });
    app.appendChild(h('a', { class: 'back', href: sbj ? '#/subject/' + sbj.id : '#/sims' }, ['← ' + (sbj ? sbj.short : 'All simulations')]));
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, [s.human + ' vs ' + s.computer + ' · ' + s.level + ' · ' + (i + 1) + '/' + SIMS.length]), h('h1', {}, [s.title]), h('p', { class: 'muted' }, [s.blurb])]));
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
        h('div', { class: 'btns', style: 'margin-top:20px' }, [nxt ? h('a', { class: 'btn primary', href: '#/sim/' + nxt.id }, ['Next: ' + nxt.title + ' →']) : h('a', { class: 'btn primary', href: '#/compare' }, ['All done! See the comparison tables →'])])]),
      h('aside', { class: 'side' }, [
        h('div', { class: 'card' }, [h('h3', {}, ['🔁 The metaphor']), met]),
        h('div', { class: 'card takeaway' }, [h('h3', {}, ['💡 Remember']), h('ul', {}, s.takeaways.map(function (t) { return h('li', { html: t.replace(/`([^`]+)`/g, '<code>$1</code>') }); }))]),
        h('div', { class: 'card sec-note' }, [h('h3', {}, ['🛡️ Why it matters in security']), h('p', {}, [s.security])])
      ])
    ]));
    window.SIM_MOUNT[s.id](stage, { done: function () { if (!prog.done[s.id]) { prog.done[s.id] = true; save(); toast('✔ Simulation complete: ' + s.title); } } });
  }

  function compare(tab) {
    var C = window.COMPARE, cur = C.find(function (c) { return c.id === tab; }) || C[0];
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, ['📊 Side by side']), h('h1', {}, ['Comparisons']), h('p', { class: 'muted' }, ['The same idea in two worlds. If you understand the left column, you already understand the right one.'])]));
    var tabs = h('div', { class: 'tabs' }), wrap = h('div', { class: 'card fade-in', style: 'padding:10px' });
    var search = h('input', { type: 'text', class: 'search', placeholder: 'Search, e.g. firewall, RAM, DNS…', 'aria-label': 'Search comparisons' });
    C.forEach(function (c) { tabs.appendChild(h('button', { type: 'button', class: c === cur ? 'on' : '', onclick: function () { location.hash = '#/compare/' + c.id; } }, [c.title])); });
    function draw() {
      var q = search.value.trim().toLowerCase();
      var sets = q ? C : [cur];
      wrap.innerHTML = '';
      var any = false;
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

  function theory() {
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, ['📚 Plain English']), h('h1', {}, ['Theory']), h('p', { class: 'muted' }, ['The big ideas every SOC analyst and pentester uses, each with an everyday picture you can remember.'])]));
    var g = h('div', { class: 'theory-grid' });
    window.THEORY.forEach(function (t, i) {
      var kids = [h('h3', {}, [h('span', {}, [t.icon]), t.title]), h('p', { class: 'tl' }, [t.tl])];
      if (t.pic) kids.push(h('div', { class: 'pic', html: t.pic }));
      if (t.layers) kids.push(h('div', { class: 'layers' }, t.layers.map(function (l) { return h('div', {}, [h('b', {}, [l[0]]), h('span', {}, [l[1]]), h('span', { class: 'muted' }, [l[2]])]); })));
      kids.push(h('details', { class: 'more' }, [h('summary', {}, ['In real security work']), h('p', {}, [t.more])]));
      g.appendChild(h('div', { class: 'card theory fade-in', id: 't-' + t.id, style: 'animation-delay:' + (i * 40) + 'ms' }, kids));
    });
    app.appendChild(g);
  }

  function notFound() { app.appendChild(h('div', { class: 'card' }, [h('h2', {}, ['Page not found']), h('a', { class: 'btn', href: '#/' }, ['Go home'])])); }

  function route() {
    if (window.__simCleanup) window.__simCleanup();
    app.innerHTML = '';
    var p = (location.hash.replace(/^#\/?/, '') || '').split('/');
    var nav = p[0] === 'sim' ? 'sims' : p[0] === 'subject' ? 'subjects' : (p[0] || 'home');
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === nav); });
    if (!p[0]) home();
    else if (p[0] === 'sims') sims();
    else if (p[0] === 'subjects') subjects();
    else if (p[0] === 'subject') subject(p[1]);
    else if (p[0] === 'sim') sim(p[1]);
    else if (p[0] === 'compare') compare(p[1]);
    else if (p[0] === 'theory') theory();
    else notFound();
    window.scrollTo(0, 0);
    var s = SIMS.find(function (x) { return x.id === p[1]; });
    document.title = (s ? s.title + ' · ' : '') + 'Simulation';
  }
  window.addEventListener('hashchange', route);
  route();
})();
