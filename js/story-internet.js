/* Simulation · visual story: How the internet works */
(function () {
  var h = window.h, NS = 'http://www.w3.org/2000/svg';
  function s(tag, attrs, kids) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs || {}) e.setAttribute(k, attrs[k]);
    (kids || []).forEach(function (c) { e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var N = {
    L: { x: 95, y: 330, ic: '💻', t: 'You', sub: '192.168.1.5' },
    W: { x: 220, y: 330, ic: '📶', t: 'Wi-Fi router', sub: 'your home' },
    I: { x: 355, y: 330, ic: '🏢', t: 'Internet provider', sub: 'ISP' },
    D: { x: 355, y: 120, ic: '📒', t: 'DNS', sub: 'phonebook' },
    R1: { x: 490, y: 205, ic: '🔀', t: 'Router', sub: '' },
    R2: { x: 495, y: 405, ic: '🔀', t: 'Router', sub: '' },
    R3: { x: 705, y: 140, ic: '🔀', t: 'Router', sub: '' },
    R4: { x: 715, y: 370, ic: '🔀', t: 'Router', sub: '' },
    S: { x: 835, y: 255, ic: '🗄️', t: 'Website server', sub: '203.0.113.10' }
  };
  var EDGES = [['W', 'I'], ['I', 'D'], ['I', 'R1'], ['I', 'R2'], ['R1', 'R3'], ['R1', 'R4'], ['R2', 'R4'], ['R3', 'S'], ['R4', 'S']];
  var ROUTES = [['I', 'R1', 'R3', 'S'], ['I', 'R2', 'R4', 'S'], ['I', 'R1', 'R4', 'S']];
  var COLORS = ['#7b6cf6', '#a46ff0', '#d77bc0', '#f09a86', '#f2c26b', '#5fbfc4'];
  var PAGE = { x: 40, y: 60, w: 156, h: 112 };

  function build(withPackets) {
    var svg = s('svg', { viewBox: '0 0 900 470', role: 'img', 'aria-label': 'Diagram of how a web page travels across the internet' });
    // ocean band
    var ocean = s('g', { class: 'svg-node', 'data-k': 'ocean' });
    for (var i = 0; i < 5; i++) {
      var x0 = 585;
      ocean.appendChild(s('path', { d: 'M ' + (x0 + (i % 2) * 20) + ' ' + (25 + i * 95) + ' c 10 15 -10 30 0 45 s -10 30 0 45', class: 'svg-wave' }));
    }
    ocean.appendChild(s('text', { x: 600, y: 462, 'text-anchor': 'middle', class: 'svg-small' }, ['🌊 undersea cable']));
    svg.appendChild(ocean);
    // edges
    EDGES.forEach(function (e) { var a = N[e[0]], b = N[e[1]]; svg.appendChild(s('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: 'svg-line', 'data-e': e[0] + '-' + e[1] })); });
    // wifi arcs
    var wifi = s('g', {});
    [1, 2, 3].forEach(function (k) { wifi.appendChild(s('path', { d: 'M ' + (157 - k * 9) + ' ' + (318 - k * 7) + ' q ' + (k * 9) + ' ' + (k * 9 + 4) + ' 0 ' + (k * 14 + 22), class: 'svg-wifi d' + k, transform: 'rotate(180 157 330)' })); });
    svg.appendChild(wifi);
    // nodes
    Object.keys(N).forEach(function (k) {
      var n = N[k], g = s('g', { class: 'svg-node', 'data-n': k });
      g.appendChild(s('circle', { cx: n.x, cy: n.y, r: 44, class: 'svg-glow' }));
      g.appendChild(s('rect', { x: n.x - 30, y: n.y - 30, width: 60, height: 60, rx: 18, class: 'svg-card' }));
      g.appendChild(s('text', { x: n.x, y: n.y + 11, 'text-anchor': 'middle', 'font-size': 30 }, [n.ic]));
      g.appendChild(s('text', { x: n.x, y: n.y + 52, 'text-anchor': 'middle', class: 'svg-label' }, [n.t]));
      if (n.sub) g.appendChild(s('text', { x: n.x, y: n.y + 67, 'text-anchor': 'middle', class: 'svg-small' }, [n.sub]));
      svg.appendChild(g);
    });
    // web page frame
    var page = s('g', { class: 'svg-node', 'data-k': 'page' });
    page.appendChild(s('rect', { x: PAGE.x - 6, y: PAGE.y - 26, width: PAGE.w + 12, height: PAGE.h + 32, rx: 12, class: 'svg-card' }));
    page.appendChild(s('text', { x: PAGE.x + 2, y: PAGE.y - 9, class: 'svg-small' }, ['🌐 cats.example']));
    for (var t = 0; t < 6; t++) page.appendChild(s('rect', { x: PAGE.x + (t % 3) * 52, y: PAGE.y + Math.floor(t / 3) * 56, width: 50, height: 54, rx: 6, fill: 'none', stroke: 'currentColor', 'stroke-opacity': .2, 'stroke-dasharray': '4 4' }));
    page.style.color = 'var(--ink-3)';
    svg.appendChild(page);
    // speech bubble + dns token
    var bubble = s('g', { class: 'svg-node', 'data-k': 'bubble', opacity: 0 });
    bubble.appendChild(s('rect', { x: 40, y: 225, width: 150, height: 40, rx: 14, class: 'svg-card' }));
    bubble.appendChild(s('text', { x: 115, y: 251, 'text-anchor': 'middle', class: 'svg-label' }, ['“cats.example?”']));
    svg.appendChild(bubble);
    var token = s('g', { opacity: 0, 'data-k': 'token' });
    token.appendChild(s('rect', { x: -58, y: -15, width: 116, height: 30, rx: 15, fill: 'var(--accent-2)' }));
    var tokT = s('text', { x: 0, y: 5, 'text-anchor': 'middle', fill: '#fff', 'font-size': 13, 'font-family': 'var(--mono)' }, ['cats.example?']);
    token.appendChild(tokT);
    svg.appendChild(token);
    var pk = [];
    if (withPackets) for (var p = 0; p < 6; p++) {
      var g = s('g', { class: 'pkt', opacity: 0 });
      g.appendChild(s('rect', { x: -12, y: -12, width: 24, height: 24, rx: 6, fill: COLORS[p] }));
      g.appendChild(s('text', { x: 0, y: 5, 'text-anchor': 'middle' }, [String(p + 1)]));
      svg.appendChild(g); pk.push({ el: g, rect: g.firstChild, x: N.L.x, y: N.L.y });
    }
    return { svg: svg, pk: pk, token: token, tokT: tokT, bubble: bubble };
  }
  window.internetPreview = function () { var b = build(false); return b.svg; };

  var SCENES = [
    { t: 'You ask for a web page', p: 'You type a website name and press Enter.', like: 'Like writing to a library: "please send me the book about cats."', nodes: ['L'] },
    { t: 'It is cut into small packets', p: 'Data never travels in one big piece. It is split into small numbered packets.', like: 'Like cutting a long letter into numbered postcards.', nodes: ['L'] },
    { t: 'Wi-Fi carries them to your router', p: 'Radio waves carry the packets to your router, which sends them to your internet provider.', like: 'Like your voice carrying across a room to the front door.', nodes: ['L', 'W', 'I'], edges: ['W-I'] },
    { t: 'The phonebook finds the address', p: 'Computers need a number, not a name. DNS answers: cats.example lives at 203.0.113.10.', like: 'Like looking up a friend’s name in your contacts to get their number.', nodes: ['I', 'D'], edges: ['I-D'] },
    { t: 'Packets take different roads', p: 'Routers pass each packet along. Packets can take different paths, even under the ocean.', like: 'Like cars choosing different streets to reach the same house.', nodes: ['I', 'R1', 'R2', 'R3', 'R4', 'S', 'ocean'], edges: ['I-R1', 'I-R2', 'R1-R3', 'R1-R4', 'R2-R4', 'R3-S', 'R4-S'] },
    { t: 'The server sends the page back', p: 'The website’s server reads the request and sends the page back as new packets.', like: 'Like the library posting the book back, page by page.', nodes: ['S', 'R1', 'R2', 'R3', 'R4', 'I', 'W', 'L', 'ocean'], edges: ['I-R1', 'I-R2', 'R1-R3', 'R1-R4', 'R2-R4', 'R3-S', 'R4-S', 'W-I'] },
    { t: 'Your computer rebuilds the page', p: 'Packets arrive in any order. The numbers tell your computer where each piece goes. All of this takes about a fifth of a second.', like: 'Like a jigsaw: each piece is numbered, so the picture always comes out right.', nodes: ['L', 'page'] }
  ];

  window.SIM_MOUNT.internet = function (root, api) {
    var b = build(true), svg = b.svg, cur = -1, token = 0, playing = false, playT = null;
    var num = h('div', { class: 'num' }), ttl = h('h3'), txt = h('p'), like = h('p', { class: 'like' });
    var dots = h('div', { class: 'sdots' });
    SCENES.forEach(function (sc, i) { dots.appendChild(h('button', { type: 'button', 'aria-label': 'Step ' + (i + 1), onclick: function () { stop(); go(i); } }, [String(i + 1)])); });
    var playB = h('button', { class: 'btn primary', type: 'button', onclick: function () { playing ? stop() : play(); } }, ['▶ Play the story']);
    var prevB = h('button', { class: 'btn sm', type: 'button', onclick: function () { stop(); go(Math.max(0, cur - 1)); } }, ['◀']);
    var nextB = h('button', { class: 'btn sm', type: 'button', onclick: function () { stop(); go(Math.min(SCENES.length - 1, cur + 1)); } }, ['▶']);
    root.appendChild(h('div', { class: 'story' }, [h('div', { class: 'story-scroll' }, [svg]), h('p', { class: 'swipe muted small' }, ['← swipe the picture →']), h('div', { class: 'cap' }, [num, h('div', {}, [ttl, txt, like])]), h('div', { class: 'controls' }, [playB, prevB, nextB, dots])]));

    function place(p, x, y, o) { p.x = x; p.y = y; p.el.setAttribute('transform', 'translate(' + x + ' ' + y + ')'); if (o != null) p.el.setAttribute('opacity', o); }
    function near(k, j) { var n = N[k]; return [n.x + ((j % 3) - 1) * 26, n.y - 50 + Math.floor(j / 3) * 26 - 10]; }
    function slot(j) { return [PAGE.x + (j % 3) * 52 + 25, PAGE.y + Math.floor(j / 3) * 56 + 27]; }
    function fly(p, pts, dur, delay, tk, cb) {
      var segs = [], total = 0, from = [p.x, p.y];
      pts.forEach(function (q) { var d = Math.hypot(q[0] - from[0], q[1] - from[1]); segs.push([from, q, d]); total += d; from = q; });
      var start = null;
      function f(t) {
        if (tk !== token) return;
        if (start === null) start = t + delay;
        var k = Math.max(0, Math.min(1, (t - start) / dur));
        var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, dist = e * total, i = 0;
        while (i < segs.length - 1 && dist > segs[i][2]) { dist -= segs[i][2]; i++; }
        var sg = segs[i], r = sg[2] ? Math.min(1, dist / sg[2]) : 1;
        place(p, sg[0][0] + (sg[1][0] - sg[0][0]) * r, sg[0][1] + (sg[1][1] - sg[0][1]) * r);
        if (k < 1) requestAnimationFrame(f); else if (cb) cb();
      }
      requestAnimationFrame(f);
    }
    function size(p, big) {
      var w = big ? 48 : 24, hh = big ? 52 : 24;
      p.rect.setAttribute('x', -w / 2); p.rect.setAttribute('y', -hh / 2); p.rect.setAttribute('width', w); p.rect.setAttribute('height', hh);
    }
    function pts(keys) { return keys.map(function (k) { return [N[k].x, N[k].y]; }); }
    function highlight(sc) {
      svg.querySelectorAll('[data-n],[data-k="ocean"],[data-k="page"]').forEach(function (g) { var k = g.getAttribute('data-n') || g.getAttribute('data-k'); var on = sc.nodes.indexOf(k) >= 0; g.classList.toggle('dim', !on); });
      svg.querySelectorAll('[data-e]').forEach(function (l) { l.classList.toggle('on', (sc.edges || []).indexOf(l.getAttribute('data-e')) >= 0); });
      svg.querySelectorAll('.svg-wifi').forEach(function (w) { w.classList.toggle('on', cur === 2); });
    }
    function wait(ms, tk, cb) { setTimeout(function () { if (tk === token) cb(); }, ms); }
    function sceneDone() { if (cur === SCENES.length - 1) api.done(); if (playing) { playT = setTimeout(function () { if (playing) { if (cur < SCENES.length - 1) go(cur + 1); else stop(); } }, 1900); } }

    function go(i) {
      cur = i; var tk = ++token, sc = SCENES[i];
      num.textContent = i + 1; ttl.textContent = sc.t; txt.textContent = sc.p; like.textContent = sc.like;
      [].forEach.call(dots.children, function (d, j) { d.className = j === i ? 'on' : ''; });
      highlight(sc);
      b.bubble.setAttribute('opacity', i === 0 ? 1 : 0); b.token.setAttribute('opacity', 0);
      var P = b.pk;
      P.forEach(function (p) { size(p, false); });
      if (i === 0) { P.forEach(function (p) { place(p, N.L.x, N.L.y, 0); }); wait(1200, tk, sceneDone); }
      else if (i === 1) {
        P.forEach(function (p, j) { place(p, N.L.x, N.L.y, 1); fly(p, [near('L', j)], 700, j * 120, tk, j === 5 ? sceneDone : null); });
      } else if (i === 2) {
        P.forEach(function (p, j) { var a = near('L', j); place(p, a[0], a[1], 1); fly(p, [[N.W.x, N.W.y], near('I', j)], 1600, j * 140, tk, j === 5 ? sceneDone : null); });
      } else if (i === 3) {
        P.forEach(function (p, j) { var a = near('I', j); place(p, a[0], a[1], 1); });
        var tok = { el: b.token, rect: null, x: N.I.x, y: N.I.y };
        b.tokT.textContent = 'cats.example?'; place(tok, N.I.x, N.I.y - 30, 1);
        fly(tok, [[N.D.x, N.D.y + 45]], 900, 200, tk, function () {
          b.tokT.textContent = '203.0.113.10';
          wait(700, tk, function () { fly(tok, [[N.I.x, N.I.y - 30]], 900, 0, tk, function () { b.token.setAttribute('opacity', 0); sceneDone(); }); });
        });
      } else if (i === 4) {
        P.forEach(function (p, j) { var a = near('I', j); place(p, a[0], a[1], 1); var r = ROUTES[j % 3]; fly(p, pts(r.slice(1, -1)).concat([near('S', j)]), 2600, j * 260, tk, j === 5 ? sceneDone : null); });
      } else if (i === 5) {
        var order = [3, 0, 5, 1, 4, 2];
        P.forEach(function (p, j) { var a = near('S', j); place(p, a[0], a[1], 1); });
        order.forEach(function (j, n) { var r = ROUTES[(j + 1) % 3].slice().reverse(); fly(P[j], pts(r.slice(1)).concat(pts(['W']), [near('L', n)]), 3000, n * 280, tk, n === 5 ? sceneDone : null); });
      } else if (i === 6) {
        var arr = [3, 0, 5, 1, 4, 2];
        arr.forEach(function (j, n) { var a = near('L', n); place(P[j], a[0], a[1], 1); });
        arr.forEach(function (j, n) { fly(P[j], [slot(j)], 800, 300 + n * 380, tk, function () { size(P[j], true); if (n === 5) sceneDone(); }); });
      }
    }
    function play() { playing = true; playB.textContent = '❚❚ Pause'; go(cur >= SCENES.length - 1 || cur < 0 ? 0 : cur + 1); }
    function stop() { playing = false; clearTimeout(playT); playB.textContent = '▶ Play the story'; }
    go(0);
  };
})();
