/* Simulation · router, pages, theme and progress */
(function () {
  var h = window.h, SIMS = window.SIMS, SUBJ = window.SUBJECTS, THEORY = window.THEORY, COMPARE = window.COMPARE, PEOPLE = window.PEOPLE || [], KEY = 'sim-progress-v1';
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
  function peopleOf(sid, tid) { return PEOPLE.filter(function (x) { return x.subject === sid && (!tid || x.topic === tid); }); }
  /* subjects with skin: 'old' (literature, art) get the old-paper look */
  function isOld(sid) { var sb = subj(sid); return !!(sb && sb.skin === 'old'); }
  function skin(sid) { var on = isOld(sid); app.classList.toggle('skin-old', on); document.body.classList.toggle('skin-old', on); }
  function doneCount() { return SIMS.filter(function (s) { return prog.done[s.id]; }).length; }
  function quizCount() { return SIMS.filter(function (s) { return prog.quiz[s.id]; }).length; }

  function simCard(s) {
    var tp = topicOf(s);
    return h('a', { class: 'card sim-card fade-in' + (isOld(s.subject) ? ' old' : ''), href: '#/sim/' + s.id }, [
      h('div', { class: 'emoji' }, [s.human, h('small', {}, [s.join || 'vs']), s.computer]),
      h('h3', {}, [s.title]),
      h('p', {}, [s.blurb]),
      h('div', { class: 'meta' }, [tp ? h('span', { class: 'tag grey' }, [tp.icon + ' ' + tp.name]) : null, s.visual ? h('span', { class: 'tag' }, ['🎬 Visual story']) : null, prog.done[s.id] ? h('span', { class: 'tag done' }, ['✔ Done']) : h('span', { class: 'tag' }, ['Try it'])])
    ]);
  }
  /* a poet or an artist: a small card that opens their page */
  function personCard(p) {
    return h('a', { class: 'card person-card old fade-in', href: '#/person/' + p.id }, [
      h('div', { class: 'seal', 'aria-hidden': 'true' }, [p.mark]),
      h('div', { class: 'pc-body' }, [
        h('h3', {}, [p.name]), p.native ? h('div', p.lang ? { class: 'native', lang: p.lang } : { class: 'native' }, [p.native]) : null,
        h('div', { class: 'years' }, [p.years + ' · ' + p.place]),
        h('p', {}, [p.tl]),
        h('div', { class: 'meta' }, p.works.slice(0, 3).map(function (w) { return h('span', { class: 'tag' }, [w[0]]); }))
      ])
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
  /* the opening: the realistic 3D version (js/intro3d) when the browser can run it, the simple drawn one otherwise */
  var introState = 'idle';
  function onHome() { return !(location.hash.replace(/^#\/?/, '')); }
  function mountIntro() {
    var I3 = window.Intro3D;
    if (I3 && I3.ok) { I3.mount(introEl); return; }
    if ((I3 && !I3.ok) || introState === 'failed') { window.Intro.mount(introEl); return; }
    if (introState === 'loading') return;
    var gl2 = false; try { gl2 = !!document.createElement('canvas').getContext('webgl2'); } catch (e) {}
    if (!gl2 || !(window.HTMLScriptElement && 'noModule' in HTMLScriptElement.prototype)) { introState = 'failed'; window.Intro.mount(introEl); return; }
    introState = 'loading';
    introEl.className = 'intro intro3d stage'; introEl.innerHTML = '<div class="intro-pre"></div>';
    var s = document.createElement('script'); s.type = 'module'; s.src = 'js/intro3d/main.js';
    var timer = setTimeout(fail, 20000);
    function fail() { clearTimeout(timer); if (introState === 'loading') { introState = 'failed'; if (onHome()) window.Intro.mount(introEl); } }
    s.onerror = fail;
    window.addEventListener('intro3d-ready', function () { clearTimeout(timer); introState = 'ready'; if (onHome()) window.Intro3D.mount(introEl); }, { once: true });
    document.head.appendChild(s);
  }
  window.addEventListener('intro3d-failed', function () { introState = 'failed'; if (window.Intro3D) window.Intro3D.ok = false; if (onHome()) window.Intro.mount(introEl); });

  function home() {
    introEl.hidden = false;
    app.classList.add('after-intro');
    mountIntro();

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

    /* Round 7: science subjects (body, plants, animals, physics, maths) */
    if (subj('body') && subj('botany')) {
      var tags2 = function (sid) { var ns = simsOf(sid).length, nt = theoriesOf(sid).length; return h('div', { class: 'meta' }, [ns ? h('span', { class: 'tag' }, [ns + (ns > 1 ? ' simulations' : ' simulation')]) : null, nt ? h('span', { class: 'tag' }, [nt + (nt > 1 ? ' theories' : ' theory')]) : null]); };
      var sciCard = function (href, emo, title, text, sid) { return h('a', { class: 'card sim-card fade-in', href: href }, [h('div', { class: 'emoji' }, [emo]), h('h3', {}, [title]), h('p', {}, [text]), sid ? tags2(sid) : null]); };
      app.appendChild(h('section', { class: 'home-sec' }, [
        h('div', { class: 'page-head' }, [h('span', { class: 'eyebrow' }, ['🔬 Science']), h('h2', {}, ['Science you can touch']), h('p', { class: 'muted' }, ['Turn a 3D body, watch a leaf breathe, trick a Venus flytrap, hear how plants warn each other, and launch a cannonball into orbit. Every idea is linked to computers and security.'])]),
        h('div', { class: 'grid' }, [
          sciCard('#/sim/body3d', '🫀', 'Your body in 3D', 'Turn a see-through body all the way round. Watch blood flow through the heart and lungs, then see how your eyes and ears work.', 'body'),
          sciCard('#/sim/leaf', '🍃', 'How plants breathe', 'Thousands of tiny mouths on a leaf take in carbon dioxide, let out oxygen and lose water. Change the sunlight and the water and watch them.', null),
          sciCard('#/sims/botany/talk', '📡', 'Plants that talk', 'A bitten plant warns its neighbours with a smell in the air, and trees trade food with fungi underground: the "wood wide web".', 'botany'),
          sciCard('#/subject/zoology', '🦇', 'Animal super-senses', 'Bats that see with sound, bees that dance a map, and starlings that fly as one cloud with no leader.', 'zoology'),
          sciCard('#/subject/physics', '🪐', 'Physics', 'Why the Moon does not fall down, why the sky is blue and sunsets are red, and why a hammer and a feather fall together.', 'physics'),
          sciCard('#/subject/maths', '🔢', 'Maths', 'The Monty Hall puzzle that fools almost everyone, the golden spiral in a sunflower, and why doubling gets huge so fast.', 'maths'),
          /* a full-width card, so the grid above stays even */
          h('a', { class: 'card sim-card fade-in sci-wide', href: '#/sims/botany/move' }, [h('div', { class: 'emoji' }, ['🪤']),
            h('div', {}, [h('h3', {}, ['Plants that count, learn and move']), h('p', {}, ['A Venus flytrap that counts to five before it eats, a touch-me-not that learns a drop is harmless, and young sunflowers that follow the sun, even indoors.'])]),
            h('div', { class: 'meta' }, [h('span', { class: 'tag' }, ['🪤 Flytrap']), h('span', { class: 'tag' }, ['🌿 Touch-me-not']), h('span', { class: 'tag' }, ['🌻 Sunflowers'])])])
        ])
      ]));
    }

    if (subj('literature') && subj('art')) {
      app.appendChild(h('section', { class: 'home-sec' }, [
        h('div', { class: 'page-head' }, [h('span', { class: 'eyebrow' }, ['📜 Stories & art']), h('h2', {}, ['Old stories, great artists']), h('p', { class: 'muted' }, ['Step into famous plays and epics, then meet the poets and painters behind them: their lives, their works and the books they wrote.'])]),
        h('div', { class: 'grid' }, [
          h('a', { class: 'card sim-card old fade-in', href: '#/subject/literature' }, [h('div', { class: 'emoji' }, ['🎭']), h('h3', {}, ['Literature: plays & poets']), h('p', {}, ['The Merchant of Venice, Silappatikaram and Shakuntala as stories you play, plus Thiruvalluvar, Kalidasa, Bharati, Tagore and more.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [peopleOf('literature').length + ' poets']), h('span', { class: 'tag' }, [simsOf('literature').length + ' stories to play'])])]),
          h('a', { class: 'card sim-card old fade-in', href: '#/subject/art' }, [h('div', { class: 'emoji' }, ['🎨']), h('h3', {}, ['Art: painters & their tricks']), h('p', {}, ['Leonardo, Van Gogh, Hokusai, Raja Ravi Varma and more, with the tricks they used: perspective, dots of colour and opposite colours.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [peopleOf('art').length + ' artists']), h('span', { class: 'tag' }, [simsOf('art').length + ' things to try'])])]),
          subj('communication') ? h('a', { class: 'card sim-card fade-in', href: '#/subject/communication' }, [h('div', { class: 'emoji' }, ['💬']), h('h3', {}, ['Communication']), h('p', {}, ['Why a message changes as it travels, why text loses your tone, and how good listeners make people open up.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [simsOf('communication').length + ' simulations']), h('span', { class: 'tag' }, [theoriesOf('communication').length + ' theories'])])]) : null
        ])
      ]));
    }

    app.appendChild(h('div', { class: 'grid home-sec' }, [
      h('a', { class: 'card sim-card', href: '#/compare' }, [h('div', { class: 'emoji' }, ['⚖️']), h('h3', {}, ['Comparisons']), h('p', {}, ['Human body vs computer, your senses vs your phone\'s sensors, plants vs networks, a city vs a network, old stories vs modern life, and more.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [COMPARE.reduce(function (n, c) { return n + c.rows.length; }, 0) + ' comparisons'])])]),
      h('a', { class: 'card sim-card', href: '#/theory' }, [h('div', { class: 'emoji' }, ['📜']), h('h3', {}, ['Theories in plain words']), h('p', {}, ['From the CIA triad to Red Car Theory, the birthday puzzle, plants that count and the nine moods of Indian drama, each big idea with an everyday picture.']), h('div', { class: 'meta' }, [h('span', { class: 'tag' }, [THEORY.length + ' short explainers'])])])
    ]));
  }

  function subjectGrid() {
    var g = h('div', { class: 'subjects' });
    SUBJ.forEach(function (sb) {
      var ns = simsOf(sb.id).length, nt = theoriesOf(sb.id).length, np = peopleOf(sb.id).length;
      var tags = sb.ready ? [ns ? h('span', { class: 'tag' }, [ns + (ns > 1 ? ' simulations' : ' simulation')]) : null, nt ? h('span', { class: 'tag' }, [nt + (nt > 1 ? ' theories' : ' theory')]) : null, np ? h('span', { class: 'tag' }, [np + ' ' + (sb.peopleWord || 'people')]) : null] : [h('span', { class: 'tag grey' }, ['Coming soon'])];
      var card = h(sb.ready ? 'a' : 'div', { class: 'card subject fade-in' + (sb.ready ? '' : ' soon') + (sb.skin === 'old' ? ' old' : '') }, [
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
    skin(id);
    app.appendChild(head(sb.icon + ' Subject', sb.long || sb.name, sb.desc));
    if (!sb.ready) { app.appendChild(h('div', { class: 'card' }, [h('h3', {}, ['Coming soon']), h('p', { class: 'muted' }, ['Simulations for this subject are being made. Check back later.'])])); return; }
    sb.topics.forEach(function (t) {
      var ss = simsOf(id, t.id), ts = theoriesOf(id, t.id), cs = comparesOf(id, t.id), ps = peopleOf(id, t.id);
      if (!ss.length && !ts.length && !cs.length && !ps.length) return;
      app.appendChild(topicHead(t, ss.length + ts.length + ps.length, 'to explore'));
      if (ss.length) { var g = h('div', { class: 'grid' }); ss.forEach(function (s) { g.appendChild(simCard(s)); }); app.appendChild(g); }
      if (ps.length) { var pg = h('div', { class: 'people-grid' }); ps.forEach(function (x) { pg.appendChild(personCard(x)); }); app.appendChild(pg); }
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
    skin(sid);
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
    var sb = subj(s.subject), tp = topicOf(s), list = simsOf(s.subject), i = list.indexOf(s), nxt = list[i + 1], mh = s.metaHead || (sb && sb.metaHead) || ['Human / everyday', 'Computer'];
    skin(s.subject);
    app.appendChild(h('a', { class: 'back', href: '#/sims/' + s.subject + (tp ? '/' + tp.id : '') }, ['← ' + (sb ? sb.name : 'Simulations') + (tp ? ' · ' + tp.name : '')]));
    app.appendChild(h('div', { class: 'page-head fade-in' }, [h('span', { class: 'eyebrow' }, [s.human + ' ' + (s.join || 'vs') + ' ' + s.computer + ' · ' + (tp ? tp.name : '') + ' · ' + (i + 1) + '/' + list.length]), h('h1', {}, [s.title]), h('p', { class: 'muted' }, [s.blurb])]));
    var stage = h('div', { class: 'card stage fade-in' });
    var met = h('div', { class: 'metaphor' }, [h('div', { class: 'mh' }, [mh[0]]), h('div', { class: 'mh' }, [mh[1]])]);
    s.metaphor.forEach(function (m) { met.appendChild(h('div', {}, [m[0]])); met.appendChild(h('div', {}, [m[1]])); });

    var quiz = h('div', { class: 'quiz' }, [h('div', { class: 'q' }, ['✏️ Quick check: ' + s.quiz.q])]);
    var qo = h('div', { class: 'opts' }), qr = h('div', { class: 'res' });
    s.quiz.opts.forEach(function (o, j) {
      qo.appendChild(h('button', { class: 'opt', type: 'button', onclick: function (e) {
        [].forEach.call(qo.children, function (b) { b.classList.remove('right', 'wrong'); });
        if (j === s.quiz.a) { e.currentTarget.classList.add('right'); qr.innerHTML = '✔ <b>Correct.</b> ' + s.quiz.why; if (window.SFX) SFX.play('right'); if (!prog.quiz[s.id]) { prog.quiz[s.id] = true; save(); } }
        else { e.currentTarget.classList.add('wrong'); qr.innerHTML = '✘ Not quite, try again.'; if (window.SFX) SFX.play('wrong'); }
      } }, [o]));
    });
    quiz.appendChild(qo); quiz.appendChild(qr);

    app.appendChild(h('div', { class: 'sim-layout' }, [
      h('div', {}, [stage, h('div', { class: 'card', style: 'margin-top:20px' }, [quiz]),
        h('div', { class: 'btns', style: 'margin-top:20px' }, [nxt ? h('a', { class: 'btn primary', href: '#/sim/' + nxt.id }, ['Next: ' + nxt.title + ' →']) : h('a', { class: 'btn primary', href: theoriesOf(s.subject).length ? '#/theory/' + s.subject : '#/subject/' + s.subject }, [theoriesOf(s.subject).length ? 'All done! Read the theories →' : 'All done! Back to ' + (sb ? sb.name : 'the subject') + ' →'])])]),
      h('aside', { class: 'side' }, [
        h('div', { class: 'card' }, [h('h3', {}, ['🔁 The metaphor']), met]),
        h('div', { class: 'card takeaway' }, [h('h3', {}, ['💡 Remember']), h('ul', {}, s.takeaways.map(function (t) { return h('li', { html: t.replace(/`([^`]+)`/g, '<code>$1</code>') }); }))]),
        h('div', { class: 'card sec-note' }, [h('h3', {}, [s.noteTitle || '🛡️ Why it matters in security']), h('p', { html: s.security })])
      ])
    ]));
    window.SIM_MOUNT[s.id](stage, { done: function () { if (!prog.done[s.id]) { prog.done[s.id] = true; save(); toast('✔ Simulation complete: ' + s.title); if (window.SFX) SFX.play('done'); } } });
  }

  function compare(a, b) {
    var count = function (s, t) { return comparesOf(s, t).length; };
    var sid = subj(a) && count(a) ? a : null, tab = sid ? b : a;
    if (!sid) { var owner = COMPARE.find(function (c) { return c.id === tab; }); sid = owner ? owner.subject : firstWith(count); }
    var C = comparesOf(sid), cur = C.find(function (c) { return c.id === tab; }) || C[0];
    skin(sid);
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
    skin(sid);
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
    if (t.widget === 'toast') kids.push(toastWidget());
    var W = window.THEORY_WIDGETS && window.THEORY_WIDGETS[t.widget];
    if (W) kids.push(W(t));
    if (t.layers) kids.push(h('div', { class: 'layers' + (t.layers.some(function (l) { return String(l[0]).length > 3; }) ? ' long' : '') }, t.layers.map(function (l) { return h('div', {}, [h('b', {}, [l[0]]), h('span', {}, [l[1]]), h('span', { class: 'muted' }, [l[2]])]); })));
    if (t.points) kids.push(h('ul', { class: 'points' }, t.points.map(function (p) { return h('li', { html: p }); })));
    var dAttrs = { class: 'more' }; if (t.moreOpen) dAttrs.open = '';
    if (t.more) kids.push(h('details', dAttrs, [h('summary', {}, [t.moreTitle || 'In real security work']), h('p', { html: t.more })]));
    if (t.source) kids.push(h('p', { class: 'source', html: 'Source and credit: <a href="' + esc(t.source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t.source.text) + '</a>' }));
    return h('div', { class: 'card theory fade-in' + (t.widget === 'redcar' || t.widget === 'toast' || t.wide ? ' wide' : '') + (isOld(t.subject) ? ' old' : ''), id: 't-' + t.id, style: 'animation-delay:' + (i * 40) + 'ms' }, kids);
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

  /* Burnt Toast Theory: the toast burns, then two timelines run side by side (the imagined one and the real one) */
  function toastWidget() {
    var wrap = h('div', { class: 'toastw' });
    var cv = h('canvas', { class: 'tw-canvas', role: 'img', 'aria-label': 'A toaster burns a slice of toast. Then two timelines run side by side: an imagined one where you leave on time and a car runs a red light just as you reach the crossing, and the real one where you leave three minutes late and the road is clear.' });
    var btn = h('button', { class: 'btn sm primary', type: 'button' }, ['🍞 Make toast']);
    var note = h('p', { class: 'tw-note', 'aria-live': 'polite' });
    wrap.appendChild(cv); wrap.appendChild(h('div', { class: 'tw-row' }, [btn, note]));
    var ctx = cv.getContext('2d'), DPR = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 230, narrow = false;
    var start = -1, stage = -1, END = 9.2;
    var MSG = [
      'Press the button and watch what one burnt slice might change.',
      'The toast is starting to burn…',
      'Burnt! You make another slice and leave <b>3 minutes late</b>.',
      'Two timelines start: the one you live, and the one you will never see.',
      'In the imagined timeline, a car runs the red light just as you reach the crossing.',
      'In your real timeline, that car is long gone. The road is clear.',
      'Did the burnt toast save you? <b>Maybe. Nobody can know.</b> That is the point: it is a kinder way to see a small mishap.'
    ];
    function stageAt(x) { return x < 0 ? 0 : x < 1.9 ? 1 : x < 2.6 ? 2 : x < 4.95 ? 3 : x < 6.15 ? 4 : x < 8.4 ? 5 : 6; }
    function setStage(k) { if (k === stage) return; stage = k; note.innerHTML = MSG[k]; btn.textContent = k === 0 ? '🍞 Make toast' : '↺ Burn another slice'; }
    btn.addEventListener('click', function () { start = performance.now() / 1000; if (reduce) { start -= END; paint(); } });
    function size() {
      W = cv.clientWidth || 600; narrow = W < 540; H = narrow ? 300 : 230;
      cv.style.height = H + 'px';
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    function rr(x, y, w, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + hh, r); ctx.arcTo(x + w, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
    function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? 1 : a) + ')'; }
    function cl(v) { return Math.max(0, Math.min(1, v)); }
    function ease(v) { v = cl(v); return v * v * (3 - 2 * v); }
    var EMO = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    function toaster(cx, cy, k, x, dark) {
      var w = 124 * k, hh = 76 * k, top = cy - hh / 2, slotY = top + 9 * k;
      var brown = x < 0 ? 0 : cl(x / 1.9), lift = x < 1.9 ? 0 : ease((x - 1.9) / 0.3);
      var raw = [236, 207, 150], gold = [205, 140, 62], burnt = [58, 36, 24];
      var c = brown < 0.5 ? mix(raw, gold, brown * 2) : mix(gold, burnt, (brown - 0.5) * 2);
      /* the slice: hidden in the slot, then it pops up */
      var sw = 64 * k, sh = 66 * k, sx = cx - sw / 2, sy = slotY - 15 * k - lift * 40 * k;
      ctx.fillStyle = rgb(mix(c, [30, 18, 10], 0.35)); rr(sx, sy, sw, sh, 14 * k); ctx.fill();
      ctx.fillStyle = rgb(c); rr(sx + 4 * k, sy + 4 * k, sw - 8 * k, sh - 8 * k, 11 * k); ctx.fill();
      if (brown > 0.75) { ctx.fillStyle = 'rgba(20,10,5,' + (0.5 * (brown - 0.75) * 4) + ')'; for (var i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(sx + sw * (0.25 + 0.5 * ((i * 37) % 10) / 10), sy + 10 * k + (i * 13 % 30) * k * 0.8, (2 + i % 3) * k, 0, 7); ctx.fill(); } }
      /* glow inside the slot while it toasts */
      if (x > 0 && x < 2.1) {
        var gl = ctx.createRadialGradient(cx, slotY, 2, cx, slotY, 60 * k);
        gl.addColorStop(0, 'rgba(255,140,40,' + (0.55 * Math.min(1, x * 2) * (x < 1.9 ? 1 : (2.1 - x) * 5)) + ')'); gl.addColorStop(1, 'rgba(255,120,30,0)');
        ctx.fillStyle = gl; ctx.fillRect(cx - 70 * k, slotY - 60 * k, 140 * k, 120 * k);
      }
      /* the toaster body (brushed metal) */
      var g = ctx.createLinearGradient(0, top, 0, top + hh);
      if (dark) { g.addColorStop(0, '#8b92a4'); g.addColorStop(0.45, '#5b6273'); g.addColorStop(1, '#30343f'); }
      else { g.addColorStop(0, '#f4f6fa'); g.addColorStop(0.45, '#c9ced8'); g.addColorStop(1, '#8e95a3'); }
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 14 * k; ctx.shadowOffsetY = 6 * k;
      ctx.fillStyle = g; rr(cx - w / 2, top, w, hh, 18 * k); ctx.fill(); ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(cx - w / 2 + 10 * k, top + 5 * k, w - 20 * k, 4 * k, 2 * k); ctx.fill();
      ctx.fillStyle = dark ? '#121318' : '#2b2e36'; rr(cx - 36 * k, slotY - 3 * k, 72 * k, 7 * k, 3.5 * k); ctx.fill();
      ctx.fillStyle = dark ? '#2a2d36' : '#5c6270'; rr(cx + w / 2 - 2 * k, top + (x > 0 && x < 1.9 ? 44 : 22) * k, 9 * k, 7 * k, 2 * k); ctx.fill();
      ctx.fillStyle = dark ? '#262934' : '#6d7381'; ctx.beginPath(); ctx.arc(cx - w / 2 + 22 * k, top + hh - 22 * k, 7 * k, 0, 7); ctx.fill();
      /* smoke once it burns */
      var smoke = x < 0 ? 0 : cl((brown - 0.7) * 3.3) * (x < 4.5 ? 1 : cl(1 - (x - 4.5) / 1.5));
      if (smoke > 0) for (var j = 0; j < 6; j++) {
        var ph = (x * 0.55 + j / 6) % 1, px = cx + Math.sin(ph * 6 + j) * 8 * k + (j - 2.5) * 5 * k, py = sy - ph * 46 * k;
        ctx.fillStyle = 'rgba(' + (dark ? '200,200,210' : '90,90,100') + ',' + (0.32 * (1 - ph) * smoke) + ')';
        ctx.beginPath(); ctx.arc(px, py, (6 + ph * 12) * k, 0, 7); ctx.fill();
      }
    }
    function car(x, y, col, alpha, vertical, dashed) {
      ctx.save(); ctx.globalAlpha = alpha;
      ctx.translate(x, y); if (vertical) ctx.rotate(Math.PI / 2);
      ctx.fillStyle = col; rr(-15, -7.5, 30, 15, 5); ctx.fill();
      if (dashed) { ctx.setLineDash([3, 3]); ctx.strokeStyle = col; ctx.lineWidth = 1.5; rr(-18, -10, 36, 20, 7); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = 'rgba(20,28,45,.55)'; rr(2, -5.5, 7, 11, 2); ctx.fill(); rr(-12, -5, 5, 10, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,190,.95)'; ctx.fillRect(13, -6, 2, 3); ctx.fillRect(13, 3, 2, 3);
      ctx.restore();
    }
    function ring(x, y, k, col, a) { ctx.strokeStyle = col.replace('A', a); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 14 + k * 26, 0, 7); ctx.stroke(); }
    function paint() {
      var dark = window.simIsDark ? window.simIsDark() : false, now = performance.now() / 1000;
      var x = start < 0 ? -1 : now - start;
      if (x > END) x = END;
      setStage(stageAt(x));
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = dark ? '#14152a' : '#e8e9f1'; ctx.fillRect(0, 0, W, H);
      var ink = dark ? 'rgba(236,234,255,' : 'rgba(30,30,60,';
      /* layout */
      var tx, ty, tk, rx0, rx1, ry0, ry1;
      if (narrow) { tx = W / 2; ty = 62; tk = 0.72; rx0 = 14; rx1 = W - 14; ry0 = 118; ry1 = H - 10; }
      else { tx = 92; ty = H * 0.6; tk = 0.95; rx0 = 196; rx1 = W - 16; ry0 = 14; ry1 = H - 12; }
      if (!narrow) { ctx.strokeStyle = ink + '.1)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(180, 14); ctx.lineTo(180, H - 14); ctx.stroke(); }
      toaster(tx, ty, tk, x, dark);
      /* two timelines with one crossing */
      var y1 = ry0 + (ry1 - ry0) * 0.32, y2 = ry0 + (ry1 - ry0) * 0.8, xh = rx0 + 26, xw = rx1 - 22, xj = rx0 + (rx1 - rx0) * 0.56;
      ctx.fillStyle = dark ? '#22243c' : '#d3d5e2';
      rr(xj - 15, ry0, 30, ry1 - ry0, 6); ctx.fill();
      [y1, y2].forEach(function (y, li) {
        ctx.globalAlpha = li ? 1 : 0.55;
        ctx.fillStyle = dark ? '#262842' : '#cfd2e0'; rr(xh - 6, y - 11, xw - xh + 12, 22, 11); ctx.fill();
        ctx.strokeStyle = ink + '.35)'; ctx.setLineDash([10, 9]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xh + 14, y); ctx.lineTo(xw - 14, y); ctx.stroke(); ctx.setLineDash([]);
        ctx.globalAlpha = 1;
        ctx.font = (li ? '600 ' : 'italic 500 ') + (narrow ? 11 : 12) + 'px Urbanist, system-ui, sans-serif'; ctx.fillStyle = ink + (li ? '.9)' : '.6)');
        ctx.fillText(li ? 'Real: the toast burnt, you leave 3 minutes late' : 'Imagined: the toast was fine, you leave on time', xh - 4, y - 17);
        ctx.font = '16px ' + EMO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.globalAlpha = li ? 1 : 0.6; ctx.fillText('🏠', xh - 12, y + 1); ctx.fillText('🏢', xw + 10, y + 1); ctx.globalAlpha = 1;
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      });
      /* a little traffic light: green for you */
      ctx.fillStyle = dark ? '#0d0e18' : '#2b2e36'; rr(xj + 18, ry0 + 4, 12, 24, 4); ctx.fill();
      ctx.fillStyle = '#3a1418'; ctx.beginPath(); ctx.arc(xj + 24, ry0 + 10, 3.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#39e07a'; ctx.shadowColor = '#39e07a'; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(xj + 24, ry0 + 21, 3.3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
      /* where each car is: home -> crossing 2.35 s, crossing -> work 2.1 s */
      function along(dep, stopAtJ) {
        if (x < dep) return xh + 8;
        var u = x - dep;
        if (u < 2.35) return xh + 8 + (xj - xh - 8) * ease(u / 2.35) ;
        if (stopAtJ) return xj;
        return xj + (xw - 8 - xj) * ease((u - 2.35) / 2.1);
      }
      var ghostX = along(2.6, true), realX = along(3.8, false);
      var accent = dark ? '#a99cff' : '#6a5ae0';
      /* the car that runs the red light: crosses the imagined lane exactly when you would be there */
      var vy = (ry1 - ry0) / 0.75, cy = y1 + (x - 4.95) * vy;
      if (x > 4.3 && cy < ry1 + 30) car(xj, cy, '#e23b4e', 1, true, false);
      car(ghostX - 3, y1, accent, x >= 4.95 ? 0.35 : 0.6, false, true);
      car(realX, y2, accent, 1, false, false);
      ctx.font = '600 12px Urbanist, system-ui, sans-serif';
      if (x >= 4.95) {
        var k1 = cl((x - 4.95) / 1.1);
        if (k1 < 1) ring(xj, y1, k1, 'rgba(255,70,90,A)', 1 - k1);
        var nm = '⚠ Near miss (imagined)', nw = ctx.measureText(nm).width, nx = xj + 20 + nw > rx1 - 4 ? Math.max(rx0, rx1 - 4 - nw) : xj + 20;
        ctx.fillStyle = 'rgba(232,60,80,' + cl((x - 4.95) * 3) + ')'; ctx.fillText(nm, nx, y1 + 27);
      }
      if (x >= 6.15) {
        var k2 = cl((x - 6.15) / 1.1);
        if (k2 < 1) ring(xj, y2, k2, 'rgba(57,200,120,A)', 1 - k2);
        ctx.fillStyle = 'rgba(40,170,100,' + cl((x - 6.15) * 3) + ')'; ctx.fillText('✓ Road clear', xj - 92, y2 + 26);
      }
      if (x >= 8.4) {
        ctx.font = '600 15px Urbanist, system-ui, sans-serif'; ctx.fillStyle = ink + (0.75 * cl((x - 8.4) * 2)) + ')';
        ctx.fillText('?', xj + 22, y1 + 5);
      }
    }
    var last = 0;
    function frame(now) {
      if (!document.body.contains(cv)) return;
      if (cv.clientWidth && Math.abs(cv.clientWidth - W) > 1) size();
      if (now - last > 30) { last = now; paint(); }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(function () { size(); paint(); if (!reduce) requestAnimationFrame(frame); else window.addEventListener('resize', function () { if (document.body.contains(cv)) { size(); paint(); } }); });
    return wrap;
  }

  /* a poet's or an artist's page, laid out like a page from an old book */
  function person(id) {
    var p = PEOPLE.find(function (x) { return x.id === id; });
    if (!p) return notFound();
    var sb = subj(p.subject), tp = topicOf(p), list = peopleOf(p.subject, p.topic), i = list.indexOf(p), nxt = list[(i + 1) % list.length];
    skin(p.subject);
    app.appendChild(h('a', { class: 'back', href: '#/subject/' + p.subject }, ['← ' + (sb ? sb.name : 'Subject') + (tp ? ' · ' + tp.name : '')]));
    var folio = h('article', { class: 'card folio fade-in' });
    folio.appendChild(h('header', { class: 'folio-head' }, [
      h('div', { class: 'seal big', 'aria-hidden': 'true' }, [p.mark]),
      h('div', {}, [
        h('span', { class: 'eyebrow' }, [p.role]),
        h('h1', {}, [p.name]),
        p.native ? h('div', p.lang ? { class: 'native', lang: p.lang } : { class: 'native' }, [p.native]) : null,
        h('div', { class: 'years' }, [p.years + ' · ' + p.place])
      ])
    ]));
    folio.appendChild(h('p', { class: 'folio-tl drop' }, [p.tl]));
    if (p.quote) folio.appendChild(h('blockquote', { class: 'folio-quote' }, [
      p.quote.orig ? h('p', p.quote.lang ? { class: 'orig', lang: p.quote.lang } : { class: 'orig' }, [p.quote.orig]) : null,
      h('p', {}, [p.quote.text]),
      p.quote.by ? h('cite', {}, [p.quote.by]) : null
    ]));
    var cols = h('div', { class: 'folio-cols' });
    cols.appendChild(h('section', {}, [h('h2', {}, ['❦ Life']), h('ol', { class: 'life' }, p.life.map(function (e) { return h('li', {}, [h('b', {}, [e[0]]), h('span', { html: e[1] })]); }))]));
    var right = h('section', {}, [h('h2', {}, ['❦ ' + (p.worksTitle || 'Famous works')]), h('ul', { class: 'works' }, p.works.map(function (w) { return h('li', {}, [h('b', {}, [w[0]]), w[1] ? h('span', { class: 'yr' }, [w[1]]) : null, w[2] ? h('span', { class: 'muted', html: w[2] }) : null]); }))]);
    if (p.books && p.books.length) {
      right.appendChild(h('h2', {}, ['❦ ' + (p.booksTitle || 'Books & writings')]));
      right.appendChild(h('ul', { class: 'works' }, p.books.map(function (w) { return h('li', {}, [h('b', {}, [w[0]]), w[1] ? h('span', { class: 'yr' }, [w[1]]) : null, w[2] ? h('span', { class: 'muted', html: w[2] }) : null]); })));
    }
    cols.appendChild(right);
    folio.appendChild(cols);
    if (p.fact) folio.appendChild(h('div', { class: 'folio-fact' }, [h('b', {}, ['Did you know? ']), h('span', { html: p.fact })]));
    if (p.link) folio.appendChild(h('div', { class: 'btns', style: 'margin-top:16px' }, [h('a', { class: 'btn sm', href: p.link[1] }, [p.link[0]])]));
    if (p.source) folio.appendChild(h('p', { class: 'source', html: 'Source: <a href="' + esc(p.source.url) + '" target="_blank" rel="noopener noreferrer">' + esc(p.source.text) + '</a>' }));
    app.appendChild(folio);
    if (nxt && nxt !== p) app.appendChild(h('div', { class: 'btns', style: 'margin-top:20px' }, [h('a', { class: 'btn primary', href: '#/person/' + nxt.id }, ['Next: ' + nxt.name + ' →']), h('a', { class: 'btn', href: '#/subject/' + p.subject }, ['All ' + (sb && sb.peopleWord ? sb.peopleWord : 'people')])]));
  }

  function notFound() { app.appendChild(h('div', { class: 'card' }, [h('h2', {}, ['Page not found']), h('a', { class: 'btn', href: '#/' }, ['Go home'])])); }

  function route() {
    if (window.__simCleanup) window.__simCleanup();
    app.innerHTML = '';
    skin(null);
    var p = (location.hash.replace(/^#\/?/, '') || '').split('/');
    var isHome = !p[0];
    if (!isHome) { window.Intro.unmount(); if (window.Intro3D && window.Intro3D.unmount) window.Intro3D.unmount(); introEl.hidden = true; introEl.innerHTML = ''; app.classList.remove('after-intro'); }
    var nav = p[0] === 'sim' ? 'sims' : p[0] === 'subject' || p[0] === 'person' ? 'subjects' : (p[0] || 'home');
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-nav') === nav); });
    if (isHome) home();
    else if (p[0] === 'sims') sims(p[1], p[2]);
    else if (p[0] === 'subjects') subjects();
    else if (p[0] === 'subject') subject(p[1]);
    else if (p[0] === 'sim') sim(p[1]);
    else if (p[0] === 'compare') compare(p[1], p[2]);
    else if (p[0] === 'theory') theory(p[1], p[2]);
    else if (p[0] === 'person') person(p[1]);
    else notFound();
    window.scrollTo(0, 0);
    var s = p[0] === 'sim' && SIMS.find(function (x) { return x.id === p[1]; }), pp = p[0] === 'person' && PEOPLE.find(function (x) { return x.id === p[1]; });
    document.title = (s ? s.title + ' · ' : pp ? pp.name + ' · ' : '') + 'Simulation';
  }
  window.addEventListener('hashchange', route);
  route();
})();
