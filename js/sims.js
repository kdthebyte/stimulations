/* Simulation · the interactive simulations. Each one is mount(root, api). api.done() marks it complete. */
(function () {
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'html') e.innerHTML = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  function btn(label, fn, cls) { return h('button', { class: 'btn ' + (cls || ''), type: 'button', onclick: fn }, [label]); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var timers = [];
  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function every(fn, ms) { var t = setInterval(fn, ms); timers.push(t); return t; }
  window.__simCleanup = function () { timers.forEach(function (t) { clearTimeout(t); clearInterval(t); }); timers = []; };

  var M = {};

  /* ---------- 1. Brain vs CPU ---------- */
  M.brain = function (root, api) {
    var apps = [['🌐', 'Browser'], ['🖼️', 'Photos'], ['🎵', 'Music'], ['📝', 'Notes'], ['🎮', 'Game'], ['✉️', 'Mail'], ['🎬', 'Video editor']];
    var RAM_SIZE = 3, ram = [], cpu = null, actions = 0, evicted = false, busy = false;
    var disk = h('div', { class: 'slots' }), ramEl = h('div', { class: 'slots' }), cpuEl = h('div', { class: 'slots' });
    var narr = h('div', { class: 'narr', html: 'Click an app below to "think about it". Watch where it comes from.' });
    var log = h('div', { class: 'timeline' });
    var ramSize = h('select', { 'aria-label': 'RAM size' }, [3, 4, 5].map(function (n) { return h('option', { value: n }, [n + ' slots of RAM']); }));
    ramSize.addEventListener('change', function () { RAM_SIZE = +ramSize.value; while (ram.length > RAM_SIZE) ram.shift(); draw(); });

    function draw() {
      disk.innerHTML = ''; ramEl.innerHTML = ''; cpuEl.innerHTML = '';
      apps.forEach(function (a) { disk.appendChild(h('span', { class: 'chip' + (ram.indexOf(a[1]) >= 0 ? ' cold' : '') }, [a[0] + ' ' + a[1]])); });
      ram.forEach(function (n) { var a = apps.find(function (x) { return x[1] === n; }); ramEl.appendChild(h('span', { class: 'chip' + (n === cpu ? ' hot' : '') }, [a[0] + ' ' + n])); });
      for (var i = ram.length; i < RAM_SIZE; i++) ramEl.appendChild(h('span', { class: 'chip cold' }, ['empty']));
      if (cpu) { var a = apps.find(function (x) { return x[1] === cpu; }); cpuEl.appendChild(h('span', { class: 'chip hot' }, ['⚡ working on ' + a[0] + ' ' + cpu])); }
    }
    function addLog(t) { log.insertBefore(h('div', {}, [t]), log.firstChild); }
    function open(name) {
      if (busy) return; actions++;
      var idx = ram.indexOf(name);
      if (idx >= 0) {
        ram.splice(idx, 1); ram.push(name); cpu = name; draw();
        narr.innerHTML = '<b>Instant!</b> ' + name + ' was already in RAM, like a fact you are holding in your head. The CPU grabbed it in nanoseconds.';
        addLog('RAM hit   ' + name + '  ~0.0001 ms');
      } else {
        busy = true; cpu = null; draw();
        narr.innerHTML = '<b>Hmm, let me remember…</b> ' + name + ' is only in storage (long-term memory). Loading it into RAM takes much longer.';
        later(function () {
          var gone = null;
          if (ram.length >= RAM_SIZE) { gone = ram.shift(); evicted = true; }
          ram.push(name); cpu = name; busy = false; draw();
          narr.innerHTML = '<b>Loaded from disk.</b> ' + name + ' is now in RAM and the CPU is working on it.' + (gone ? ' RAM was full, so <b>' + gone + '</b> was pushed out, like forgetting the oldest thing when you try to hold too much in your head.' : '');
          addLog('DISK load ' + name + '  ~0.1 ms (1000x slower)' + (gone ? '  · pushed out ' + gone : ''));
          if (actions >= 5 && evicted) api.done();
        }, 1100);
      }
      if (actions >= 5 && evicted) api.done();
    }
    function lane(title, sub, speed, slots) { return h('div', { class: 'lane' }, [h('h4', {}, [title]), h('div', { class: 'sub' }, [sub]), slots, h('div', { class: 'speed' }, [speed])]); }

    root.appendChild(h('div', { class: 'lanes' }, [
      lane('💾 Storage', 'long-term memory', 'big · permanent · slow', disk),
      lane('🧠 RAM', 'what you hold in mind', 'small · temporary · fast', ramEl),
      lane('⚡ CPU', 'your attention', 'tiny · fastest', cpuEl)
    ]));
    root.appendChild(h('div', { class: 'controls' }, apps.map(function (a) { return btn(a[0] + ' ' + a[1], function () { open(a[1]); }, 'sm'); }).concat([ramSize, btn('↻ Restart computer', function () { ram = []; cpu = null; draw(); narr.innerHTML = '<b>Restarted.</b> RAM is empty again, like waking up after sleep. Your apps are still safe in storage.'; addLog('RESTART   RAM wiped'); }, 'sm')])));
    root.appendChild(narr); root.appendChild(log);
    draw();
  };

  /* ---------- 2. OS manager ---------- */
  M.manager = function (root, api) {
    var kinds = [
      { icon: '🎵', name: 'Music', work: 3, pri: 1 }, { icon: '🌐', name: 'Browser tab', work: 4, pri: 1 },
      { icon: '🎬', name: 'Video render', work: 12, pri: 0 }, { icon: '🛡️', name: 'Virus scan', work: 8, pri: 0 },
      { icon: '🖱️', name: 'Mouse click', work: 1, pri: 2 }
    ];
    var cores = 2, workers = [], queue = [], finished = 0, idn = 0;
    var desk = h('div', { class: 'desk' }), qEl = h('div', { class: 'queue' });
    var narr = h('div', { class: 'narr', html: 'Add some jobs. The manager (operating system) gives each one to a free worker (CPU core).' });
    var stat = h('div', { class: 'score' });
    function setCores(n) { cores = n; while (workers.length < n) workers.push(null); while (workers.length > n) { var w = workers.pop(); if (w) queue.unshift(w); } draw(); }
    function add(k) {
      var job = { id: ++idn, icon: k.icon, name: k.name, work: k.work, left: k.work, pri: k.pri };
      if (k.pri === 2) {
        var free = workers.indexOf(null);
        if (free < 0) {
          var low = 0; workers.forEach(function (w, i) { if (w.pri < workers[low].pri) low = i; });
          queue.unshift(workers[low]); workers[low] = job;
          narr.innerHTML = '<b>Interrupt!</b> You clicked the mouse. The manager told a worker "drop that, this is urgent" and put the ' + queue[0].name + ' back in the tray. That\'s why your mouse never freezes even when the PC is busy.';
        } else { workers[free] = job; narr.innerHTML = '<b>Mouse click</b> handled straight away by a free worker.'; }
      } else { queue.push(job); }
      draw();
    }
    function tick() {
      workers.forEach(function (w, i) {
        if (!w) return;
        w.left--;
        if (w.left <= 0) { finished++; workers[i] = null; if (finished >= 5) api.done(); }
      });
      for (var i = 0; i < workers.length; i++) {
        if (!workers[i] && queue.length) {
          queue.sort(function (a, b) { return b.pri - a.pri; });
          workers[i] = queue.shift();
        }
      }
      if (queue.length > cores * 2) narr.innerHTML = '<b>The tray is overflowing.</b> ' + queue.length + ' jobs are waiting. Your computer feels slow. Try adding more workers (cores).';
      draw();
    }
    function draw() {
      desk.innerHTML = '';
      workers.forEach(function (w, i) {
        var pct = w ? Math.round((1 - w.left / w.work) * 100) : 0;
        desk.appendChild(h('div', { class: 'worker' }, [h('div', { class: 'big' }, [w ? '🧑‍💻' : '😴']), h('b', {}, ['Core ' + (i + 1)]), h('div', { class: 'job' }, [w ? w.icon + ' ' + w.name : 'free']), h('div', { class: 'bar' }, [h('i', { style: 'width:' + pct + '%' })])]));
      });
      qEl.innerHTML = '';
      if (!queue.length) qEl.appendChild(h('span', { class: 'muted small' }, ['Tray is empty']));
      queue.forEach(function (j) { qEl.appendChild(h('span', { class: 'chip' }, [j.icon + ' ' + j.name])); });
      var busy = workers.filter(Boolean).length;
      stat.innerHTML = '<span>CPU use <b>' + Math.round(busy / cores * 100) + '%</b></span><span>Waiting <b>' + queue.length + '</b></span><span>Finished <b>' + finished + '</b></span>';
    }
    var coreSel = h('select', { 'aria-label': 'Number of cores' }, [1, 2, 4].map(function (n) { return h('option', { value: n }, [n + (n > 1 ? ' cores' : ' core')]); }));
    coreSel.value = '2'; coreSel.addEventListener('change', function () { setCores(+coreSel.value); });
    root.appendChild(h('p', { class: 'muted small' }, ['👩‍💼 Manager = operating system · 🧑‍💻 workers = CPU cores · tray = waiting processes']));
    root.appendChild(desk);
    root.appendChild(h('div', { class: 'small muted', style: 'margin-top:12px;font-weight:600' }, ['📥 Job tray (run queue)']));
    root.appendChild(qEl);
    root.appendChild(h('div', { class: 'controls' }, kinds.map(function (k) { return btn('+ ' + k.icon + ' ' + k.name, function () { add(k); }, 'sm'); }).concat([coreSel])));
    root.appendChild(stat); root.appendChild(narr);
    setCores(2);
    every(tick, 600);
  };

  /* ---------- 3. IP & DNS ---------- */
  M.address = function (root, api) {
    var nodes = {
      you: { x: 10, y: 55, ic: '💻', b: 'You', s: '192.168.1.5' },
      router: { x: 33, y: 55, ic: '🏤', b: 'Home router', s: 'post office' },
      dns: { x: 33, y: 20, ic: '📒', b: 'DNS', s: 'phonebook' },
      net: { x: 60, y: 55, ic: '🌍', b: 'Internet', s: 'roads' },
      site: { x: 88, y: 28, ic: '🏢', b: 'Real server', s: '203.0.113.10' },
      evil: { x: 88, y: 78, ic: '🦹', b: 'Fake server', s: '198.51.100.66' }
    };
    var wires = [['you', 'router'], ['router', 'dns'], ['router', 'net'], ['net', 'site'], ['net', 'evil']];
    var net = h('div', { class: 'net' });
    var svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">' + wires.map(function (w) { var a = nodes[w[0]], b = nodes[w[1]]; return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="currentColor" stroke-opacity=".25" stroke-width="2" stroke-dasharray="6 6" vector-effect="non-scaling-stroke"/>'; }).join('') + '</svg>';
    net.innerHTML = svg; net.style.color = 'var(--ink-3)';
    var els = {};
    Object.keys(nodes).forEach(function (k) { var n = nodes[k]; els[k] = h('div', { class: 'node', style: 'left:' + n.x + '%;top:' + n.y + '%' }, [h('div', { class: 'ic' }, [n.ic]), h('b', {}, [n.b]), h('small', {}, [n.s])]); net.appendChild(els[k]); });
    var pkt = h('div', { class: 'packet', style: 'left:10%;top:55%;opacity:0' }, ['✉️']); net.appendChild(pkt);
    var narr = h('div', { class: 'narr', html: 'Pick a website and press <b>Visit</b>. Your computer knows the name, but needs the number.' });
    var site = h('select', { 'aria-label': 'Website' }, ['example.com', 'shop.example', 'bank.example'].map(function (s) { return h('option', {}, [s]); }));
    var poison = h('input', { type: 'checkbox' });
    var go = btn('▶ Visit website', run, 'primary');
    function move(k, cb) { var n = nodes[k]; pkt.style.left = n.x + '%'; pkt.style.top = n.y + '%'; Object.keys(els).forEach(function (x) { els[x].classList.toggle('lit', x === k); }); later(cb, 950); }
    function run() {
      go.disabled = true; var name = site.value, bad = poison.checked;
      var ip = bad ? nodes.evil.s : nodes.site.s, target = bad ? 'evil' : 'site';
      pkt.style.transition = 'none'; pkt.style.left = '10%'; pkt.style.top = '55%'; pkt.style.opacity = 1; pkt.textContent = '❓'; void pkt.offsetWidth; pkt.style.transition = '';
      narr.innerHTML = '<b>Step 1.</b> "Where does <code>' + name + '</code> live?" Your laptop asks the router.';
      move('router', function () {
        narr.innerHTML = '<b>Step 2.</b> The router asks the <b>DNS phonebook</b>: "What\'s the address for ' + name + '?"';
        move('dns', function () {
          pkt.textContent = '📇';
          narr.innerHTML = bad ? '<b>Step 3.</b> 😈 The phonebook was <b>poisoned</b>! It answers <code>' + ip + '</code>, the attacker\'s house.' : '<b>Step 3.</b> DNS answers: "' + name + ' lives at <code>' + ip + '</code>." Like finding a name in your contacts.';
          move('router', function () {
            pkt.textContent = '✉️';
            narr.innerHTML = '<b>Step 4.</b> Now the letter has a real address: <code>To: ' + ip + ' : 443</code>. Port 443 is the "flat number" for secure websites.';
            move('net', function () {
              narr.innerHTML = '<b>Step 5.</b> Routers across the internet pass it along, like post offices between cities.';
              move(target, function () {
                pkt.textContent = bad ? '💀' : '📄';
                narr.innerHTML = bad ? '<b>Oops.</b> You reached a fake copy of ' + name + '. It looks real, but any password you type goes to the attacker. HTTPS certificate warnings help catch this. Untick the box and try again.' : '<b>Delivered!</b> The server sends the web page back the same way. All of this took less than a second.';
                move('you', function () { go.disabled = false; Object.keys(els).forEach(function (x) { els[x].classList.remove('lit'); }); api.done(); });
              });
            });
          });
        });
      });
    }
    root.appendChild(net);
    root.appendChild(h('div', { class: 'controls' }, [site, go, h('label', { class: 'check' }, [poison, '😈 Poison the phonebook (DNS spoofing)'])]));
    root.appendChild(narr);
  };

  /* ---------- 4. TCP handshake ---------- */
  M.handshake = function (root, api) {
    var mode = 'tcp', step = 0, script = [];
    var msgs = h('div', { class: 'msgs' });
    var narr = h('div', { class: 'narr' });
    var lossy = h('input', { type: 'checkbox' });
    var A = h('div', { class: 'who' }, [h('div', { class: 'big' }, ['🙋']), h('b', {}, ['You (client)']), h('small', {}, ['your browser'])]);
    var B = h('div', { class: 'who' }, [h('div', { class: 'big' }, ['🏢']), h('b', {}, ['Website (server)']), h('small', {}, ['port 443'])]);
    function build() {
      var bad = lossy.checked;
      if (mode === 'tcp') {
        script = [
          ['r', 'SYN', 'Hello? Can you hear me?', 'You start the call. <b>SYN</b> = "synchronise", just asking if anyone is there.'],
          ['l', 'SYN-ACK', 'Yes, I hear you! Can you hear me?', 'The server answers and asks back. <b>SYN-ACK</b> = "I got your hello, here is mine".'],
          ['r', 'ACK', 'Yes! Let\'s talk.', '<b>ACK</b> = "acknowledged". That\'s the <b>3-way handshake</b>. The line is open.'],
          ['r', 'DATA', 'Please send me the homepage.', 'Now the real conversation starts.'],
          ['l', 'DATA 1/2', 'Here is part 1 of the page…', 'Big things are split into numbered pieces, like numbered pages of a letter.']
        ];
        if (bad) script.push(['l', 'DATA 2/2', 'Here is part 2…', 'The bad line ate part 2!', true], ['r', 'ACK 1', 'I got part 1 but not part 2. Say that again?', 'TCP notices the missing number and asks again. That is <b>retransmission</b>.'], ['l', 'DATA 2/2', 'Sure, here is part 2 again.', 'Nothing is lost. That\'s why TCP is used for web pages, email and file downloads.']);
        else script.push(['l', 'DATA 2/2', 'Here is part 2.', 'All pieces arrived.']);
        script.push(['r', 'ACK', 'Got everything, thanks!', 'You confirm you got it all.'], ['r', 'FIN', 'Bye!', '<b>FIN</b> = finish. Polite callers say goodbye.'], ['l', 'FIN-ACK', 'Bye!', 'Call ended cleanly. 🎉']);
      } else {
        script = [];
        for (var i = 1; i <= 6; i++) script.push(['l', 'UDP', 'Video frame ' + i, i === 1 ? 'No hello, no handshake. The server just starts <b>shouting</b> frames at you.' : 'Shouting the next frame…', bad && (i === 3 || i === 5)]);
        script.push(['l', 'UDP', 'Video frame 7…', bad ? 'Frames 3 and 5 were lost and <b>nobody asked again</b>. The video glitched for a split second. For a live call, that\'s better than freezing to wait.' : 'No checks, no goodbyes. Fast and simple. Used for video calls, games and DNS.']);
      }
    }
    function reset() { step = 0; msgs.innerHTML = ''; build(); narr.innerHTML = mode === 'tcp' ? 'TCP is like a <b>phone call</b>: first make sure the other person is there. Press <b>Next</b>.' : 'UDP is like a <b>loudspeaker</b>: just talk and hope people hear. Press <b>Next</b>.'; nextB.disabled = false; }
    function next() {
      if (step >= script.length) return;
      var s = script[step++];
      msgs.appendChild(h('div', { class: 'msg ' + (s[0] === 'l' ? '' : 'r') + (s[4] ? ' lost' : '') }, [h('span', { class: 'flag' }, [s[0] === 'r' ? s[1] + ' →' : '← ' + s[1]]), h('div', {}, [(s[4] ? '💨 ' : '') + s[2]])]));
      while (msgs.children.length > 6) msgs.removeChild(msgs.firstChild);
      narr.innerHTML = s[3];
      if (step >= script.length) { nextB.disabled = true; api.done(); }
    }
    var tcpB = h('button', { type: 'button', class: 'on', onclick: function () { mode = 'tcp'; tcpB.className = 'on'; udpB.className = ''; reset(); } }, ['📞 TCP']);
    var udpB = h('button', { type: 'button', onclick: function () { mode = 'udp'; udpB.className = 'on'; tcpB.className = ''; reset(); } }, ['📢 UDP']);
    var nextB = btn('Next ▶', next, 'primary');
    lossy.addEventListener('change', reset);
    root.appendChild(h('div', { class: 'controls', style: 'margin:0 0 16px' }, [h('div', { class: 'mode-switch' }, [tcpB, udpB]), h('label', { class: 'check' }, [lossy, '📶 Bad line (lose some messages)'])]));
    root.appendChild(h('div', { class: 'call' }, [A, msgs, B]));
    root.appendChild(h('div', { class: 'controls' }, [nextB, btn('↺ Start over', reset, 'sm')]));
    root.appendChild(narr);
    reset();
  };

  /* ---------- 5. Firewall ---------- */
  M.firewall = function (root, api) {
    var ports = [[80, 'Web (HTTP)'], [443, 'Secure web (HTTPS)'], [22, 'SSH remote login'], [23, 'Telnet (old, no encryption)'], [3389, 'RDP remote desktop'], [445, 'SMB file sharing']];
    var allow = {}, officeOnly = h('input', { type: 'checkbox' });
    var OFFICE = '198.51.100.7';
    var visitors = [
      [443, '203.0.113.21', '🛍️ Customer', true], [443, '203.0.113.88', '🛍️ Customer', true], [80, '203.0.113.40', '🛍️ Customer (old link)', true],
      [443, '192.0.2.14', '🛍️ Customer', true], [22, OFFICE, '👩‍💻 Your admin', true],
      [23, '192.0.2.200', '🦹 Telnet password guesser', false], [3389, '192.0.2.77', '🦹 RDP brute force', false], [445, '192.0.2.99', '🐛 Worm (like WannaCry)', false],
      [22, '192.0.2.150', '🦹 SSH password guesser', false], [443, '203.0.113.9', '🛍️ Customer', true], [3389, '192.0.2.31', '🦹 Ransomware gang', false], [80, '203.0.113.64', '🛍️ Customer', true]
    ];
    var outside = h('div', { class: 'list' }), inside = h('div', { class: 'list' }), blocked = h('div', { class: 'list' });
    var guard = h('div', { class: 'guard' }, [h('div', { class: 'big' }, ['💂']), h('b', { class: 'small' }, ['Firewall']), h('small', {}, ['default: deny'])]);
    var score = h('div', { class: 'score' });
    var narr = h('div', { class: 'narr', html: '<b>Your mission:</b> you run an online shop. Let customers reach the website and let your admin log in, but keep every attacker out. All doors start <b>closed</b> (default deny). Open only what you need, then press <b>Open the gate</b>.' });
    var rules = h('div', { class: 'rules' });
    ports.forEach(function (p) {
      var t = h('button', { class: 'toggle', type: 'button', 'aria-label': 'Allow port ' + p[0], onclick: function () { allow[p[0]] = !allow[p[0]]; t.classList.toggle('on', !!allow[p[0]]); } });
      rules.appendChild(h('div', { class: 'rule' }, [h('span', {}, [h('b', { class: 'mono' }, [String(p[0])]), ' ' + p[1]]), t]));
    });
    var run = btn('🚪 Open the gate', go, 'primary');
    function decide(v) {
      if (!allow[v[0]]) return false;
      if (v[0] === 22 && officeOnly.checked && v[1] !== OFFICE) return false;
      return true;
    }
    function go() {
      run.disabled = true; outside.innerHTML = ''; inside.innerHTML = ''; blocked.innerHTML = '';
      var list = shuffle(visitors.slice()), s = { happy: 0, stopped: 0, breach: 0, angry: 0 };
      list.forEach(function (v) { outside.appendChild(h('div', { class: 'pk' }, [h('span', {}, [v[2]]), h('span', { class: 'mono' }, [':' + v[0]])])); });
      var i = 0;
      (function nextV() {
        if (i >= list.length) {
          run.disabled = false;
          var msg;
          if (!s.breach && !s.angry) { msg = '<b>Perfect!</b> Every customer got in and every attacker was stopped. That is the idea of <b>least privilege</b>: open only what the business needs.'; api.done(); }
          else if (s.breach) msg = '<b>' + s.breach + ' attacker(s) got in.</b> Look at the red ones inside. Which doors did they use? Close the risky ones, or limit SSH to the office.';
          else msg = '<b>No attackers got in, but ' + s.angry + ' good visitor(s) were turned away.</b> A firewall that blocks customers loses the business money. Which doors do they need?';
          narr.innerHTML = msg; return;
        }
        var v = list[i++], ok = decide(v);
        outside.removeChild(outside.firstChild);
        guard.classList.add('nod'); later(function () { guard.classList.remove('nod'); }, 200);
        var row = h('div', { class: 'pk ' + (v[3] ? 'ok' : 'no') }, [h('span', {}, [v[2]]), h('span', { class: 'mono' }, [':' + v[0]])]);
        (ok ? inside : blocked).appendChild(row);
        if (ok && v[3]) s.happy++; else if (!ok && !v[3]) s.stopped++; else if (ok && !v[3]) s.breach++; else s.angry++;
        score.innerHTML = '<span>😊 Customers served <b>' + s.happy + '</b></span><span>🛡️ Attacks stopped <b>' + s.stopped + '</b></span><span>🚨 Break-ins <b>' + s.breach + '</b></span><span>😠 Turned away <b>' + s.angry + '</b></span>';
        later(nextV, 380);
      })();
    }
    root.appendChild(h('div', { class: 'fw' }, [
      h('div', { class: 'zone' }, [h('h4', {}, ['🌍 Outside (internet)']), outside]),
      guard,
      h('div', { class: 'zone' }, [h('h4', {}, ['🏢 Let in']), inside, h('h4', { style: 'margin-top:12px' }, ['⛔ Turned away']), blocked])
    ]));
    root.appendChild(h('div', { class: 'small muted', style: 'margin-top:16px;font-weight:600' }, ['Guard\'s rule list: green = allow']));
    root.appendChild(rules);
    root.appendChild(h('div', { class: 'controls' }, [run, h('label', { class: 'check' }, [officeOnly, 'Only allow SSH from the office IP ' + OFFICE])]));
    root.appendChild(score); root.appendChild(narr);
  };

  /* ---------- 6. Encryption ---------- */
  M.lockbox = function (root, api) {
    var A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', cracked = false, opened = false;
    function caesar(t, k) { return t.toUpperCase().replace(/[A-Z]/g, function (c) { return A[(A.indexOf(c) + k) % 26]; }); }
    var input = h('input', { type: 'text', value: 'MEET ME AT NOON', maxlength: '40', 'aria-label': 'Secret message' });
    var shift = h('input', { type: 'range', min: '1', max: '25', value: '3', 'aria-label': 'Key' });
    var kl = h('b', {}, ['3']);
    var plain = h('div', { class: 'box' }), out = h('div', { class: 'box' }), wheel = h('div', { class: 'wheel' });
    var crackOut = h('div', { class: 'timeline', style: 'max-height:160px' });
    function draw() {
      var k = +shift.value; kl.textContent = k;
      plain.innerHTML = '<span class="lbl">📝 Plain text (anyone can read)</span>' + esc(input.value.toUpperCase());
      out.innerHTML = '<span class="lbl">🔒 Cipher text (scrambled)</span>' + esc(caesar(input.value, k));
      wheel.innerHTML = A.split('').map(function (c, i) { return '<span>' + c + '<i>' + A[(i + k) % 26] + '</i></span>'; }).join('');
    }
    function esc(s) { return s.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
    input.addEventListener('input', draw); shift.addEventListener('input', draw);
    function crack() {
      crackOut.innerHTML = ''; var c = caesar(input.value, +shift.value), i = 1;
      (function n() {
        if (i > 25) { crackOut.insertBefore(h('div', {}, ['✅ Only 25 keys to try. A computer does this in a microsecond. That is why real encryption (AES) has about 340,000,000,000,000,000,000,000,000,000,000,000,000 possible keys.']), crackOut.firstChild); cracked = true; check(); return; }
        var guess = caesar(c, 26 - i);
        crackOut.insertBefore(h('div', { style: guess === input.value.toUpperCase() ? 'color:var(--good);font-weight:600' : '' }, ['key ' + String(i).padStart(2, ' ') + ' → ' + guess + (guess === input.value.toUpperCase() ? '   ← found it!' : '')]), crackOut.firstChild);
        i++; later(n, 70);
      })();
    }
    // Part B
    var stepsB = [
      ['🙋 → 🧑', '🔓', 'You make a padlock and give the <b>open padlock</b> (your public key) to your friend. You keep the only key (your private key) at home. It\'s fine if the whole world sees the open padlock.'],
      ['🧑', '🔒', 'Your friend puts the message in a box and <b>snaps your padlock shut</b>. Now even your friend cannot open it again!'],
      ['🕵️', '🔒', 'An eavesdropper grabs the box on the way. They have the open-padlock design too, but <b>no key</b>. They cannot open it.'],
      ['🙋', '📬', 'The box reaches you. You open it with your <b>private key</b>. Only you could. That is asymmetric (public-key) encryption, used by HTTPS every day.']
    ];
    var sB = 0, lock = h('div', { class: 'lockbox' }, ['📦']);
    var people = h('div', { class: 'keys' }, [
      h('div', { class: 'who' }, [h('div', { class: 'big' }, ['🙋']), h('b', {}, ['You']), h('small', {}, ['own the private key 🗝️'])]),
      h('div', { class: 'who' }, [lock, h('b', {}, ['The box']), h('small', {}, ['travels over the internet'])]),
      h('div', { class: 'who' }, [h('div', { class: 'big' }, ['🧑']), h('b', {}, ['Your friend']), h('small', {}, ['has your open padlock 🔓'])])
    ]);
    var narrB = h('div', { class: 'narr', html: 'How can a stranger send you a secret if you\'ve never met to share a key? Press <b>Next</b>.' });
    var nextB = btn('Next ▶', function () {
      if (sB >= stepsB.length) { sB = 0; lock.textContent = '📦'; narrB.innerHTML = 'Press <b>Next</b> to play again.'; return; }
      var s = stepsB[sB++]; lock.textContent = s[1]; narrB.innerHTML = '<b>' + s[0] + '</b> ' + s[2];
      if (sB === stepsB.length) { opened = true; check(); }
    }, 'primary');
    function check() { if (cracked && opened) api.done(); }

    root.appendChild(h('h3', {}, ['Part 1 · The secret code (symmetric key)']));
    root.appendChild(h('p', { class: 'muted small' }, ['Like the codes kids pass in class: shift every letter by a secret number. Both people need the same number (the key).']));
    root.appendChild(h('div', { class: 'controls', style: 'margin:0 0 12px' }, [input]));
    root.appendChild(h('div', { class: 'field' }, [h('span', {}, ['Secret key (shift) = ', kl]), shift]));
    root.appendChild(wheel);
    root.appendChild(h('div', { class: 'cipher-row', style: 'margin-top:14px' }, [plain, h('div', { class: 'arrow', style: 'font-size:1.4rem' }, ['➜']), out]));
    root.appendChild(h('div', { class: 'controls' }, [btn('🕵️ Try to crack it', crack, 'sm')]));
    root.appendChild(crackOut);
    root.appendChild(h('h3', { style: 'margin-top:26px' }, ['Part 2 · The open padlock (public & private key)']));
    root.appendChild(people);
    root.appendChild(h('div', { class: 'controls' }, [nextB]));
    root.appendChild(narrB);
    draw();
  };

  /* ---------- 7. Password ---------- */
  M.password = function (root, api) {
    var common = ['password', '123456', '12345678', 'qwerty', 'letmein', 'admin', 'iloveyou', 'welcome', 'monkey', 'dragon', 'football', 'abc123', 'password1', 'sunshine', 'princess', '111111', 'qwerty123'];
    var inp = h('input', { type: 'text', placeholder: 'Type a pretend password (never your real one)', autocomplete: 'off', spellcheck: 'false', 'aria-label': 'Password to test' });
    var meter = h('i'), crackT = h('div', { class: 'crack' }, ['—']), desc = h('p', { class: 'muted small' }), dial = h('div', { class: 'lockdial' }), checks = h('div', { class: 'checks' });
    var narr = h('div', { class: 'narr', html: 'A thief with a gaming PC can try about <b>10 billion</b> combinations per second on a stolen password list. Type something and see how long your "lock" lasts.' });
    function fmt(sec) {
      if (sec < 1) return 'instantly';
      var u = [['years', 31536000], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]];
      if (sec > 31536000 * 1e9) return 'billions of years';
      if (sec > 31536000 * 1e6) return Math.round(sec / 31536000 / 1e6) + ' million years';
      for (var i = 0; i < u.length; i++) if (sec >= u[i][1]) return Math.round(sec / u[i][1]).toLocaleString() + ' ' + u[i][0];
    }
    function rate() {
      var p = inp.value, pool = 0, has = { lower: /[a-z]/.test(p), upper: /[A-Z]/.test(p), digit: /[0-9]/.test(p), sym: /[^a-zA-Z0-9]/.test(p), long: p.length >= 12 };
      if (has.lower) pool += 26; if (has.upper) pool += 26; if (has.digit) pool += 10; if (has.sym) pool += 33;
      var isCommon = common.indexOf(p.toLowerCase()) >= 0 || /^(.)\1+$/.test(p) || /^(0123|1234|abcd|qwer)/i.test(p);
      var bits = p.length ? p.length * Math.log2(pool || 1) : 0;
      if (isCommon) bits = Math.min(bits, 10);
      var secs = Math.pow(2, bits) / 2 / 1e10;
      var pct = Math.min(100, bits / 90 * 100);
      meter.style.width = pct + '%';
      meter.style.background = bits < 40 ? 'var(--bad)' : bits < 60 ? 'var(--warn)' : 'var(--good)';
      crackT.textContent = p ? 'Cracked in ' + fmt(secs) : '—';
      desc.innerHTML = p ? 'Like a lock with <b>' + p.length + ' dials</b>, each with <b>' + pool + ' symbols</b>. ' + (isCommon ? '<b style="color:var(--bad)">But it\'s on every thief\'s "try first" list, so length doesn\'t save it.</b>' : '') : '';
      dial.innerHTML = '';
      p.split('').slice(0, 24).forEach(function () { dial.appendChild(h('span', {}, ['•'])); });
      checks.innerHTML = [['long', '12+ characters (more dials)'], ['lower', 'lowercase a–z'], ['upper', 'UPPERCASE A–Z'], ['digit', 'numbers 0–9'], ['sym', 'symbols !@#']].map(function (c) { return '<span class="' + (has[c[0]] ? 'y' : '') + '">' + (has[c[0]] ? '✔' : '○') + ' ' + c[1] + '</span>'; }).join('') + '<span class="' + (p && !isCommon ? 'y' : '') + '">' + (p && !isCommon ? '✔' : '○') + ' not a common password</span>';
      if (secs > 31536000 * 100 && !isCommon) { narr.innerHTML = '<b>Strong lock!</b> A thief would need over a century. Now add 2FA, and use a password manager so every site gets a different one.'; api.done(); }
      else if (p) narr.innerHTML = bits < 40 ? '<b>Weak.</b> Try making it longer. Four random words like <code>purple-tiger-cloud-river</code> are long and easy to remember.' : '<b>Getting there.</b> Add a few more characters. Each one multiplies the work for the thief.';
    }
    inp.addEventListener('input', rate);
    root.appendChild(inp);
    root.appendChild(h('div', { class: 'meter' }, [meter]));
    root.appendChild(crackT); root.appendChild(desc); root.appendChild(dial); root.appendChild(checks);
    root.appendChild(h('div', { class: 'controls' }, ['P@ss1!', 'qwerty123', 'sunflower', 'correct-horse-battery-staple'].map(function (s) { return btn('Try "' + s + '"', function () { inp.value = s; rate(); }, 'sm'); })));
    root.appendChild(narr);
    inp.style.width = '100%';
  };

  /* ---------- 8. Phishing ---------- */
  M.conartist = function (root, api) {
    var spots = {
      from: ['Sender address', 'It says "PayPal" but the real address is <code>paypa1-support.co</code>. A "1" instead of "l", and not paypal.com.'],
      reply: ['Reply-To is different', 'Replies go to a free webmail address. Real companies reply from their own domain.'],
      hello: ['Generic greeting', '"Dear Customer". Your real bank knows your name.'],
      urgent: ['Urgency and threat', '"24 hours or permanently closed". Con artists rush you so you don\'t stop to think.'],
      grammar: ['Spelling mistakes', '"you\'re details", "kindly". Sloppy writing is a common sign.'],
      link: ['Look-alike link', 'The button text says Verify, but hovering shows <code>http://paypa1-verify.co/login.php</code>. No HTTPS, wrong domain. This is the fake login page.'],
      attach: ['Dangerous attachment', '<code>Account_Form.pdf.exe</code> is a program pretending to be a PDF (double extension). Opening it runs malware.']
    };
    var total = Object.keys(spots).length, found = {};
    var list = h('div', { class: 'flags-found' });
    var cnt = h('b', {}, ['0']);
    function S(key, text) { return '<span class="spot" data-k="' + key + '">' + text + '</span>'; }
    var mail = h('div', { class: 'mail', html:
      '<div class="mail-h"><div><b>From:</b> ' + S('from', 'PayPal Security &lt;service@paypa1-support.co&gt;') + '</div>' +
      '<div><b>Reply-To:</b> ' + S('reply', 'paypal.help.desk@freemail.example') + '</div>' +
      '<div><b>Subject:</b> ⚠️ Unusual sign-in activity on your account</div></div>' +
      '<div class="mail-b"><p>' + S('hello', 'Dear Customer,') + '</p>' +
      '<p>We noticed a suspicious login to your account from a new device. ' + S('urgent', 'If you do not verify within 24 hours your account will be permanently closed') + ' and funds will be held.</p>' +
      '<p>' + S('grammar', 'Kindly confirm you\'re details') + ' using the secure button below:</p>' +
      '<span class="spot fake-btn" data-k="link" title="http://paypa1-verify.co/login.php">Verify my account</span>' +
      '<p>📎 ' + S('attach', 'Account_Form.pdf.exe') + ' (240 KB)</p>' +
      '<p class="muted small">PayPal Security Team · This is an automated message.</p></div>' });
    mail.addEventListener('click', function (e) {
      var s = e.target.closest('.spot'); if (!s) return;
      var k = s.getAttribute('data-k'); if (found[k]) return;
      found[k] = true; s.classList.add('found');
      list.insertBefore(h('div', { class: 'flag-item', html: '🚩 <b>' + spots[k][0] + ':</b> ' + spots[k][1] }), list.firstChild);
      var n = Object.keys(found).length; cnt.textContent = n;
      if (n === total) { narr.innerHTML = '<b>You found all ' + total + ' red flags!</b> In a SOC you\'d now block the sender domain, remove the email from every inbox and check if anyone clicked.'; api.done(); }
      else narr.innerHTML = 'Good catch. Keep looking…';
    });
    var narr = h('div', { class: 'narr', html: 'A con artist dressed up as PayPal. <b>Click every suspicious thing</b> you can find. Tip: hover over the button.' });
    root.appendChild(mail);
    root.appendChild(h('div', { class: 'controls' }, [h('span', { class: 'tag' }, [cnt, ' / ' + total + ' red flags found']), btn('Show me the rest', function () { mail.querySelectorAll('.spot:not(.found)').forEach(function (s) { s.click(); }); }, 'sm')]));
    root.appendChild(narr); root.appendChild(list);
  };

  /* ---------- 9. Outbreak ---------- */
  M.outbreak = function (root, api) {
    var COLS = 16, ROWS = 12, N = COLS * ROWS, cells = [], state = [], age = [], loop = null;
    var town = h('div', { class: 'town' });
    for (var i = 0; i < N; i++) { var c = h('i'); cells.push(c); town.appendChild(c); }
    var vac = h('input', { type: 'range', min: '0', max: '90', step: '10', value: '30', 'aria-label': 'Percent patched' });
    var vl = h('b', {}, ['30%']);
    var iso = h('input', { type: 'checkbox' });
    var stats = h('div', { class: 'score' });
    var narr = h('div', { class: 'narr', html: 'Each square is a computer in an office. Choose how many are <b>patched</b>, then release the worm.' });
    var runB = btn('🐛 Release the worm', start, 'primary');
    vac.addEventListener('input', function () { vl.textContent = vac.value + '%'; seed(); });
    function seed() {
      if (loop) { clearInterval(loop); loop = null; runB.disabled = false; }
      var p = +vac.value / 100;
      for (var i = 0; i < N; i++) { state[i] = Math.random() < p ? 'vac' : ''; age[i] = 0; }
      draw();
    }
    function draw() { for (var i = 0; i < N; i++) cells[i].className = state[i]; var inf = count('inf') + count('cured'); stats.innerHTML = '<span>🖥️ Computers <b>' + N + '</b></span><span>💉 Patched <b>' + count('vac') + '</b></span><span>🦠 Ever infected <b>' + inf + '</b></span><span>🧯 Isolated <b>' + count('cured') + '</b></span>'; }
    function count(s) { return state.filter(function (x) { return x === s; }).length; }
    function start() {
      seed(); runB.disabled = true;
      var z; do { z = rnd(N); } while (state[z] === 'vac');
      state[z] = 'inf'; draw();
      var t = 0, still = 0;
      loop = every(function () {
        t++; var nxt = state.slice(), spread = 0;
        for (var i = 0; i < N; i++) {
          if (state[i] !== 'inf') continue;
          age[i]++;
          var r = Math.floor(i / COLS), c = i % COLS, nb = [];
          if (r > 0) nb.push(i - COLS); if (r < ROWS - 1) nb.push(i + COLS); if (c > 0) nb.push(i - 1); if (c < COLS - 1) nb.push(i + 1);
          if (Math.random() < 0.15) nb.push(rnd(N)); // email / shared drive jump
          nb.forEach(function (j) { if (state[j] === '' && nxt[j] === '' && Math.random() < 0.6) { nxt[j] = 'inf'; spread++; } });
          if (iso.checked && age[i] >= 2) nxt[i] = 'cured';
        }
        state = nxt; draw();
        var active = count('inf');
        still = spread ? 0 : still + 1;
        if (!active || still >= 4 || t > 80) {
          clearInterval(loop); loop = null; runB.disabled = false;
          var hit = count('inf') + count('cured'), pct = Math.round(hit / N * 100);
          narr.innerHTML = '<b>Outbreak over: ' + pct + '% of the office was infected.</b> ' + (pct > 50 ? 'Ouch. Try patching more machines, or turn on isolation.' : pct > 15 ? 'Better. Patching plus fast isolation together work best.' : 'Great defence! Patched machines act like a firebreak, and isolation cuts off the rest.');
          api.done();
        } else narr.innerHTML = 'Tick ' + t + ': the worm is jumping to unpatched neighbours… <b>' + active + '</b> actively infected.';
      }, 260);
    }
    root.appendChild(h('div', { class: 'legend' }, [h('span', { style: '--c:var(--accent-soft)' }, ['Unpatched']), h('span', { style: '--c:var(--good)' }, ['Patched (vaccinated)']), h('span', { style: '--c:var(--bad)' }, ['Infected']), h('span', { style: '--c:var(--ink-3)' }, ['Isolated'])]));
    root.appendChild(town);
    root.appendChild(h('div', { class: 'sliders' }, [h('div', { class: 'field' }, [h('span', {}, ['💉 Computers patched: ', vl]), vac]), h('div', { class: 'field' }, [h('span', {}, ['🧯 Quarantine']), h('label', { class: 'check' }, [iso, 'EDR isolates infected PCs quickly'])])]));
    root.appendChild(h('div', { class: 'controls' }, [runB, btn('↺ New office', seed, 'sm')]));
    root.appendChild(stats); root.appendChild(narr);
    seed();
  };

  /* ---------- 10. SOC triage ---------- */
  M.triage = function (root, api) {
    var A = ['🚨 Escalate', '🔎 Investigate more', '✅ Close (false positive / noise)'];
    var alerts = [
      { sev: 'Medium', src: 'Wazuh · sshd', t: '520 failed SSH logins for "admin" from 203.0.113.50 in 2 minutes, then 1 successful login.', patient: 'Like a stranger trying 520 keys on the front door, and then the door opened.', a: 0, why: 'A brute force that ends in success means someone may be inside. Escalate now with the IP, user and times.' },
      { sev: 'Low', src: 'Wazuh · sshd', t: '3 failed logins for user "sandeep" from 10.0.0.15 (office network), then success 1 minute later.', patient: 'Like someone fumbling their own keys at their own door.', a: 2, why: 'A known user, a known office IP and only 3 tries looks like a mistyped password. Close it with a short note.' },
      { sev: 'High', src: 'Sysmon · process', t: 'WINWORD.EXE started powershell.exe -enc JABjAGwAaQBlAG4AdAA… on FIN-PC-07.', patient: 'Like a letter that suddenly starts giving orders to your staff.', a: 0, why: 'Word should never launch encoded PowerShell. This is a classic malicious-macro pattern. Escalate and isolate the PC.' },
      { sev: 'Medium', src: 'Antivirus', t: 'EICAR test file detected on IT-LAPTOP-02. IT ticket #4411 says "testing AV today".', patient: 'Like a fire drill: the alarm is real, but the fire isn\'t.', a: 2, why: 'EICAR is a harmless test file, and there is a ticket for the test. Close as expected activity and link the ticket.' },
      { sev: 'Medium', src: 'Azure AD', t: 'User "priya" signed in from Mumbai at 09:02 and from São Paulo at 09:20.', patient: 'Like one patient seen in two hospitals on different continents 18 minutes apart.', a: 1, why: '"Impossible travel" can be an attacker, or just a VPN. Check if priya uses a VPN and what she did after sign-in before deciding.' },
      { sev: 'Low', src: 'Firewall', t: 'Port scan from 192.0.2.77 against the web server. All probes blocked.', patient: 'Like someone rattling door handles on the whole street. Every door stayed locked.', a: 2, why: 'Internet-facing servers are scanned all day. It was blocked and nothing got through. Close it as noise (and maybe block the IP).' },
      { sev: 'High', src: 'Web server', t: '40 requests with  \' OR 1=1 --  in the URL. The server answered 200 OK with very large responses.', patient: 'Like a visitor whispering a trick phrase and the clerk handing over every file.', a: 0, why: 'SQL injection attempts are common, but 200 OK with big responses suggests it WORKED and data left. Escalate.' }
    ];
    var box = h('div', { class: 'alerts' }), answered = 0, right = 0;
    var sc = h('div', { class: 'score' });
    function upd() { sc.innerHTML = '<span>Triaged <b>' + answered + ' / ' + alerts.length + '</b></span><span>Correct <b>' + right + '</b></span>'; }
    alerts.forEach(function (al, i) {
      var card = h('div', { class: 'alert', style: 'animation-delay:' + (i * 60) + 'ms' });
      var opts = h('div', { class: 'opts' });
      A.forEach(function (lbl, j) {
        opts.appendChild(btn(lbl, function () {
          if (card.dataset.done) return; card.dataset.done = 1; answered++;
          var ok = j === al.a; if (ok) right++;
          card.classList.add(ok ? 'right' : 'wrong');
          opts.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
          card.appendChild(h('p', { class: 'why', html: (ok ? '✔ <b>Right.</b> ' : '✘ <b>Best answer: ' + A[al.a] + '.</b> ') + al.why }));
          upd();
          if (answered === alerts.length) { narr.innerHTML = '<b>Shift complete: ' + right + ' / ' + alerts.length + ' correct.</b> ' + (right >= 6 ? 'You think like a SOC analyst already!' : 'Read the explanations and try again. The key question is always: "Is this normal for this user and this machine?"'); api.done(); }
        }, 'sm'));
      });
      card.appendChild(h('div', { class: 'head' }, [h('span', {}, ['#' + (1001 + i) + ' · ' + al.src]), h('span', {}, ['severity: ' + al.sev])]));
      card.appendChild(h('p', {}, [al.t]));
      card.appendChild(h('p', { class: 'muted small', style: 'margin-top:-4px' }, ['🏥 ' + al.patient]));
      card.appendChild(opts);
      box.appendChild(card);
    });
    var narr = h('div', { class: 'narr', html: 'Your shift starts. For each alert, decide like a triage nurse: emergency, needs a closer look, or nothing to worry about.' });
    root.appendChild(narr); root.appendChild(sc); root.appendChild(h('div', { style: 'height:12px' })); root.appendChild(box);
    root.appendChild(h('div', { class: 'controls' }, [btn('↺ New shift', function () { root.innerHTML = ''; M.triage(root, api); }, 'sm')]));
    upd();
  };

  window.SIM_MOUNT = M;
  window.h = h;
  /* shared helpers for the simulations kept in other files (sims-people.js) */
  window.SIMKIT = { h: h, btn: btn, rnd: rnd, shuffle: shuffle, later: later, every: every };
})();
