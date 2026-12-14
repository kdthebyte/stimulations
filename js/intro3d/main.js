/* Simulation · the 3D opening, made entirely of tiny particles.
   Scroll and a tiny glowing nucleus is built from dust, one particle hand reaches in from behind you and touches it, it bursts (the big bang),
   "Know the unknowns", and then five scenes flow into each other through particles:
   a laptop that comes apart and back together → a spiral galaxy → Earth and the internet → DNA → nerve cells.
   The canvas is see-through: the page's own moving background runs behind it, from the top of the page to the bottom. */
import * as THREE from 'three';
import { clamp, lerp, easeInOut, easeOut, smooth } from './common.js';
import { TH, SC, Glow, OUT_GLSL, premult, rnd4 } from './pcloud.js';
import { Orb } from './orb.js';
import { Hands } from './hands.js';
import { Particles } from './particles.js';
import { Computer } from './computer.js';
import { Galaxy } from './galaxy.js';
import { Earth } from './earth.js';
import { DNA } from './dna.js';
import { Brain } from './brain.js';

const BASE = new URL('../../', import.meta.url).href;
const SEEN = 'sim-intro-seen';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = Math.min(screen.width, screen.height) < 700 || matchMedia('(pointer: coarse)').matches;

const META = [
  { key: 'computer', title: 'Computers', line: 'Screen, keyboard, CPU, memory, storage and battery. Watch a laptop come apart and click back together.', link: '#/subject/computers', linkText: 'Explore computers', hold: 10.6, dir: [0.05, 0.46, 1], fit: 1.0 },
  { key: 'galaxy', title: 'The universe', line: 'A spiral galaxy like our Milky Way: hundreds of billions of stars, all turning around one centre.', link: '#/subject/physics', linkText: 'Explore physics', hold: 7.5, dir: [0, 0.3, 1], fit: 0.92 },
  { key: 'earth', title: 'The internet', line: 'Data races between cities as pulses of light in undersea cables, crossing the planet in a fraction of a second.', link: '#/sim/internet', linkText: 'Watch the story', hold: 8.5, dir: [0, 0.12, 1], fit: 1.0 },
  { key: 'dna', title: 'Life', line: 'DNA: a twisted ladder of four letters (A, T, G and C) that holds the instructions for every living thing.', link: '#/subject/botany', linkText: 'Explore plants', hold: 7, dir: [0, 0.08, 1], fit: 1.0 },
  { key: 'brain', title: 'You', line: 'Your brain has about 86 billion nerve cells, passing tiny electrical signals to each other right now.', link: '#/subject/body', linkText: 'Explore your body', hold: 7.5, dir: [0.1, 0.2, 1], fit: 0.95 }
];

function seen() { try { return sessionStorage.getItem(SEEN) === '1'; } catch (e) { return false; } }
function setSeen(v) { try { if (v) sessionStorage.setItem(SEEN, '1'); else sessionStorage.removeItem(SEEN); } catch (e) {} }
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

/* the shock wave of the big bang: a thin ring of dust */
function makeRing(n) {
  const pos = new Float32Array(n * 3), r = rnd4(n, 3);
  for (let i = 0; i < n; i++) {
    const a = (i + r[i * 4]) / n * Math.PI * 2, rr = 1 + (r[i * 4 + 1] - 0.5) * 0.12;
    pos[i * 3] = Math.cos(a) * rr; pos[i * 3 + 1] = Math.sin(a) * rr; pos[i * 3 + 2] = (r[i * 4 + 2] - 0.5) * 0.05;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(r, 4));
  const u = { uA: { value: 0 }, uSize: { value: 0.02 }, uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight };
  const pts = new THREE.Points(g, premult(new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: /* glsl */`
      uniform float uA; uniform float uSize; uniform float uScale; uniform float uPR; attribute vec4 aRnd; varying vec3 vC; varying float vA;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
        float px = uSize * (0.5 + aRnd.z) * uScale / max(0.05, -mv.z); gl_PointSize = clamp(px, 1.0, 6.0 * uPR);
        vC = vec3(0.75, 0.82, 1.0) * 1.5 * min(1.0, px); vA = uA * (0.4 + 0.6 * aRnd.w) * min(1.0, px * px * 1.5); }`,
    fragmentShader: /* glsl */`
      varying vec3 vC; varying float vA;
      ${OUT_GLSL}
      void main(){ vec2 c = gl_PointCoord - 0.5; gl_FragColor = pOut(vC, exp(-dot(c, c) * 12.0) * vA, 0.2); }`
  })));
  pts.frustumCulled = false; pts.u = u;
  return pts;
}

/* ---------- one shared engine (renderer, scenes, assets) for the whole visit ---------- */
let E = null;
async function engine() {
  if (E) return E;
  const canvas = document.createElement('canvas');
  canvas.className = 'intro-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', alpha: true, premultipliedAlpha: true });
  if (!renderer.capabilities.isWebGL2) throw new Error('webgl2');
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 600);
  camera.position.set(0, 0.5, 6.2);

  const N = mobile ? 12000 : 30000;
  const orb = new Orb(mobile ? 4000 : 9000);
  const hands = new Hands(mobile ? 15000 : 34000); hands.iters = 1;
  const particles = new Particles(N, mobile ? 1 : 2);
  const scenes = [new Computer(mobile), new Galaxy(mobile ? 32000 : 80000), new Earth(mobile), new DNA(mobile), new Brain(mobile)];
  scene.add(orb.group, hands.group, particles.group);
  scenes.forEach((s) => { s.root.visible = false; scene.add(s.root); });

  /* big bang extras: a flash of light and a shock-wave ring of dust */
  const flash = new Glow([1.0, 0.98, 0.95], { intensity: 1, glowA: 0.5, power: 0.8, inkA: 0.4 });
  flash.mesh.visible = false; scene.add(flash.mesh);
  const ring = makeRing(mobile ? 900 : 1800);
  ring.visible = false; scene.add(ring);

  const assets = hands.load(BASE + 'assets/hands/');
  E = { renderer, scene, camera, orb, hands, particles, scenes, flash, ring, N, assets, canvas, building: false };
  await assets;
  return E;
}
/* the other scenes are built one by one in the background, right after the opening appears */
function buildRest() {
  if (E.building) return;
  E.building = true;
  const [, galaxy, earth, dna, brain] = E.scenes;
  const jobs = [() => galaxy.build(), () => earth.load(BASE + 'assets/earth/'), () => dna.build(), () => brain.build()];
  let k = 0;
  const next = () => { if (k >= jobs.length) return; const job = jobs[k++]; Promise.resolve().then(job).catch((e) => console.warn('intro3d', e)).then(() => { window.dispatchEvent(new Event('intro3d-built')); setTimeout(next, 50); }); };
  setTimeout(next, 150);
}

/* ---------- the opening on the page ---------- */
let current = null;
export function unmount() { if (current) { current(); current = null; } }

export async function mount(sec) {
  unmount();
  let alive = true;
  const offs = [];
  const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); offs.push(() => t.removeEventListener(ev, fn, opt)); };
  const first = !seen() && !reduce;

  sec.innerHTML = '';
  sec.className = 'intro intro3d' + (first ? ' stage' : ' lit');
  const pre = el('div', 'intro-pre'); sec.appendChild(pre);
  const hint = el('div', 'intro-hint', '<span>' + (mobile ? 'Swipe up or tap' : 'Scroll') + ' to build the light</span><i aria-hidden="true"></i>'); sec.appendChild(hint);
  const meter = el('div', 'intro-meter', '<i></i>'); sec.appendChild(meter);
  const skip = el('button', 'intro-skip', 'Skip intro'); skip.type = 'button'; sec.appendChild(skip);
  const title = el('div', 'intro-title', '<span>Know the <em>unknowns</em>.</span>'); sec.appendChild(title);
  const flashEl = el('div', 'intro-flash'); sec.appendChild(flashEl);
  const hero = el('div', 'intro-hero',
    '<span class="eyebrow">✦ Simulation</span>' +
    '<h1>Know the <em>unknowns</em></h1>' +
    '<p class="lead">Realistic simulations that show how computers, the universe, life and your own mind really work. Everyday comparisons and simple theories, for anyone, starting from zero.</p>' +
    '<div class="btns"><button type="button" class="btn primary" data-explore>Start exploring ↓</button><a class="btn" href="#/sim/internet">▶ How the internet works</a></div>' +
    '<button type="button" class="intro-replay">↺ Replay the big bang</button>');
  sec.appendChild(hero);
  const cap = el('div', 'show-cap', '<div class="sc-num"></div><div class="sc-title"></div><div class="sc-line"></div><a class="sc-link"></a><div class="sc-dots"></div>');
  sec.appendChild(cap);
  const capNum = cap.querySelector('.sc-num'), capTitle = cap.querySelector('.sc-title'), capLine = cap.querySelector('.sc-line'), capLink = cap.querySelector('.sc-link'), capDots = cap.querySelector('.sc-dots');
  const labelsBox = el('div', 'sc-labels'); sec.appendChild(labelsBox);
  const SVGNS = 'http://www.w3.org/2000/svg';
  const leaderSvg = document.createElementNS(SVGNS, 'svg'); leaderSvg.setAttribute('class', 'sc-leaders'); leaderSvg.setAttribute('aria-hidden', 'true'); labelsBox.appendChild(leaderSvg);
  hero.querySelector('[data-explore]').addEventListener('click', () => { const t = document.getElementById('explore'); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });
  hero.querySelector('.intro-replay').addEventListener('click', () => { setSeen(false); window.scrollTo(0, 0); mount(sec); });

  let eng;
  try { eng = await engine(); } catch (err) { if (alive) { sec.innerHTML = ''; window.Intro3D.ok = false; window.dispatchEvent(new Event('intro3d-failed')); } return; }
  if (!alive) return;
  const { renderer, scene, camera, orb, hands, particles, scenes, flash, ring, N, canvas } = eng;
  sec.insertBefore(canvas, sec.firstChild);
  const [computer, galaxy, earth] = scenes;
  /* short labels for every scene (the laptop's parts, the galaxy's core, Earth's day and night side, DNA, nerve cells) */
  const labelSets = scenes.map((s) => (s.labels || []).map((l) => {
    const e = el('span', '', '<b>' + l.title + '</b><i> ' + l.sub + '</i>'); e.hidden = true; labelsBox.appendChild(e);
    const line = document.createElementNS(SVGNS, 'line'), dot = document.createElementNS(SVGNS, 'circle'); dot.setAttribute('r', '2.5');
    line.style.display = dot.style.display = 'none'; leaderSvg.appendChild(line); leaderSvg.appendChild(dot);
    return { l, e, line, dot, w: 0, h: 0 };
  }));
  META.forEach((m, j) => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Show ' + m.title); b.addEventListener('click', () => jump(j)); capDots.appendChild(b); });
  buildRest();

  /* ---- sizes, layout and camera framing ---- */
  let W = 1, H = 1, PR = 1;
  const baseFov = 35;
  let lay = { sx: 0, sy: 0, availW: 1, availH: 1 };
  function measure() {
    if (W >= 900) return { sx: W * 0.2, sy: -H * 0.045, availW: W * 0.5, availH: H * 0.7 };
    const bar = document.querySelector('.top'), top = (bar ? bar.offsetTop + bar.offsetHeight : 64) + 10;
    const capTop = hero.offsetTop - cap.offsetHeight - 14;
    const avail = Math.max(140, capTop - top);
    sec.style.setProperty('--cap-top', capTop + 'px');
    return { sx: 0, sy: top + avail / 2 - H / 2, availW: W * 0.9, availH: avail * 0.96 };
  }
  function resize() {
    W = sec.clientWidth || innerWidth; H = sec.clientHeight || innerHeight;
    PR = Math.min(window.devicePixelRatio || 1, mobile ? 1.6 : 1.5);
    renderer.setPixelRatio(PR); renderer.setSize(W, H, false);
    lay = measure();
    SC.uScale.value = H * PR / (2 * Math.tan(baseFov * Math.PI / 360)); SC.uPR.value = PR;
    if (reduce) renderStatic();
  }
  function setView(sx, sy) {
    const fw = W + 2 * Math.abs(sx), fh = H + 2 * Math.abs(sy);
    camera.aspect = fw / fh;
    camera.fov = 2 * Math.atan(Math.tan(baseFov * Math.PI / 360) * fh / H) * 180 / Math.PI;
    camera.setViewOffset(fw, fh, Math.abs(sx) - sx, Math.abs(sy) - sy, W, H);
    camera.updateProjectionMatrix();
  }
  function fitDist(radius, fit) {
    const t = Math.tan(baseFov * Math.PI / 360);
    const th = Math.min(Math.atan(t * lay.availH / H), Math.atan(t * lay.availW / H));
    return radius / Math.sin(th) * (fit || 1);
  }
  function scenePose(i) {
    const m = META[i], s = scenes[i];
    const d = new THREE.Vector3(...m.dir).normalize().multiplyScalar(fitDist(s.radius, m.fit));
    return { pos: d, target: new THREE.Vector3(0, 0, 0) };
  }
  function preludePose() {
    const asp = W / H, d = asp < 1 ? 6.2 / Math.max(0.55, asp) * 0.82 : 6.2;
    return { pos: new THREE.Vector3(0, 0.55, d), target: new THREE.Vector3(0, 0, 0) };
  }

  /* ---- state ---- */
  let phase = first ? 'idle' : 'show';
  let p = 0, pS = 0, pV = 0, auto = false;
  const ORIGIN = new THREE.Vector3(0, 0, 0), handCfg = { dir: new THREE.Vector3(), up: new THREE.Vector3(), from: new THREE.Vector3(), arc: new THREE.Vector3(), scale: 1.6, gap: 0.012, pull: 0 };
  let tTouch = 0, tBang = 0;
  let cur = -1, nxt = -1, trStart = 0, holdStart = 0, inTransition = false, queued = -1, fromCloud = false;
  let debugHold = false, debugLocal = -1, debugRate = 1;
  let camFrom = null, camTo = null, camT0 = 0, camDur = 1, viewFrom = { sx: 0, sy: 0 }, viewBlend = first ? 0 : 1;
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
  let clock0 = performance.now() / 1000, last = clock0, running = false, visible = true, raf = 0;
  const TR = { T0: 0, Ddis: 1.25, T1: 1.55, Dasm: 1.55, minTravel: 1.0 };
  const identity = new THREE.Matrix4();

  function lock(v) { document.documentElement.classList.toggle('intro-lock', v); document.body.classList.toggle('intro-active', v); }
  function reveal() { sec.classList.remove('stage'); sec.classList.add('lit'); }
  function updateCap(i) {
    const m = META[i];
    capNum.textContent = '0' + (i + 1) + ' / 0' + META.length; capTitle.textContent = m.title; capLine.textContent = m.line;
    capLink.textContent = m.linkText + ' →'; capLink.href = m.link;
    [].forEach.call(capDots.children, (b, j) => b.classList.toggle('on', j === i));
    if (W < 900) lay = measure();
  }
  function setDis(s, v) { if (s.setDissolve) s.setDissolve(v); else s.dis.u.uDissolve.value = v; }
  function nowS() { return performance.now() / 1000 - clock0; }
  function theme() { TH.uLight.value = window.simIsDark && !window.simIsDark() ? 1 : 0; }

  /* the cloud of dust left by the big bang (or a fresh one when the intro is skipped) */
  function cloudSamples(fromBurst) {
    const out = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3), key: null };
    const P = particles.g.attributes, aB = P.aB.array, aR = P.aR.array, drift = particles.u.uDrift.value;
    for (let i = 0; i < N; i++) {
      if (fromBurst) {
        const f = 1 + drift * (0.4 + aR[i * 4 + 3]);
        out.pos[i * 3] = aB[i * 3] * f; out.pos[i * 3 + 1] = aB[i * 3 + 1] * f; out.pos[i * 3 + 2] = aB[i * 3 + 2] * f;
        out.col[i * 3] = P.aCB.array[i * 3]; out.col[i * 3 + 1] = P.aCB.array[i * 3 + 1]; out.col[i * 3 + 2] = P.aCB.array[i * 3 + 2];
      } else {
        cloudPoint(out.pos, i);
        const c = dustColor(); out.col[i * 3] = c[0]; out.col[i * 3 + 1] = c[1]; out.col[i * 3 + 2] = c[2];
      }
    }
    return out;
  }
  /* where the dust settles after the bang: clumps and filaments (like the cosmic web) in a thin haze */
  let web = null;
  function cloudPoint(out, i) {
    if (!web) {
      web = [];
      for (let c = 0; c < 46; c++) {
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = 1.6 + 4.6 * Math.pow(Math.random(), 1.2);
        const d = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
        web.push({ x: Math.cos(th) * s * r, y: u * r * 0.7, z: Math.sin(th) * s * r * 0.9, d, len: 0.4 + Math.random() * 1.3, w: 0.05 + Math.random() * 0.16 });
      }
    }
    const g = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15;
    if (Math.random() < 0.72) {
      const c = web[(Math.random() * web.length) | 0], t = g() * c.len;
      out[i * 3] = c.x + c.d.x * t + g() * c.w; out[i * 3 + 1] = c.y + c.d.y * t + g() * c.w; out[i * 3 + 2] = c.z + c.d.z * t + g() * c.w;
    } else {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), r = 1.3 + 5.2 * Math.pow(Math.random(), 1.6);
      out[i * 3] = Math.cos(th) * s * r; out[i * 3 + 1] = u * r * 0.72; out[i * 3 + 2] = Math.sin(th) * s * r * 0.9;
    }
  }
  function dustColor() {
    const k = Math.random(), b = 0.55 + 0.6 * Math.random();
    const c = k < 0.5 ? [0.96, 0.94, 0.9] : k < 0.78 ? [0.72, 0.8, 1.0] : k < 0.92 ? [1.0, 0.8, 0.56] : [0.84, 0.66, 1.0];
    return [c[0] * b, c[1] * b, c[2] * b];
  }

  /* start the move from scene `from` (index or -1 for the dust cloud) to scene `to` */
  function go(to, now) {
    const from = cur;
    const B = scenes[to];
    if (B.ready === false) { queued = to; return; }
    inTransition = true; nxt = to; trStart = now; fromCloud = from < 0;
    if (B.reset) B.reset();
    B.root.updateMatrixWorld(true);
    const A = from >= 0 ? scenes[from] : null;
    if (A) A.root.updateMatrixWorld(true);
    const sa = A ? A.samples(N) : cloudSamples(!!tBang && phase === 'show' && !skipped);
    const sb = B.samples(N);
    particles.set(sa, sb, {
      now, matA: A ? A.anchor.matrixWorld : identity, matB: B.anchor.matrixWorld,
      T0: TR.T0, Ddis: A ? TR.Ddis : 0.6, T1: A ? TR.T1 : 0.9, Dasm: TR.Dasm, minTravel: A ? TR.minTravel : 1.3,
      showA: !A, swirl: A ? 0.55 : 0.35, trail: 0.045
    });
    setDis(B, 1.06); B.root.visible = true;
    camFrom = { pos: camera.position.clone(), target: camTgt.clone() };
    camTo = scenePose(to); camT0 = now; camDur = (A ? TR.T1 : 0.9) + TR.Dasm + 0.4;
    viewFrom = { sx: lay.sx * viewBlend, sy: lay.sy * viewBlend };
    updateCap(to);
  }
  function finishTransition(now) {
    if (cur >= 0 && cur !== nxt) { scenes[cur].root.visible = false; setDis(scenes[cur], -0.06); }
    cur = nxt; nxt = -1; inTransition = false; holdStart = now;
    setDis(scenes[cur], -0.06);
  }
  function jump(j) {
    if (phase !== 'show') return;
    if (reduce) { cur = j; renderStatic(); updateCap(j); return; }
    if (inTransition) { queued = j; return; }
    if (j !== cur) go(j, nowS());
  }

  /* ---- input during the prelude ---- */
  function addP(dp) { if (phase !== 'idle') return; p = clamp(p + dp, 0, 1); if (dp > 0) hint.classList.remove('on'); }
  function startAuto() { if (phase === 'idle') { auto = true; hint.classList.remove('on'); } }
  let skipped = false;
  function skipIntro() {
    if (phase === 'show') return;
    skipped = true; setSeen(true); lock(false); reveal(); hint.classList.remove('on'); title.classList.remove('on');
    phase = 'show'; hands.group.visible = false; orb.group.visible = false; flash.mesh.visible = false; ring.visible = false;
    go(0, nowS());
  }
  if (first) {
    /* if the page was scrolled while the opening was loading, bring the opening back into view before locking */
    if (window.scrollY > 0) window.scrollTo(0, 0);
    lock(true);
    let ty = null;
    on(window, 'wheel', (e) => { if (document.documentElement.classList.contains('intro-lock')) { e.preventDefault(); addP(e.deltaY * (e.deltaMode === 1 ? 33 : 1) / 1700); } }, { passive: false });
    on(window, 'touchstart', (e) => { ty = e.touches[0].clientY; }, { passive: true });
    on(window, 'touchmove', (e) => { if (document.documentElement.classList.contains('intro-lock')) { e.preventDefault(); if (ty != null) { const y = e.touches[0].clientY; addP((ty - y) / 620); ty = y; } } }, { passive: false });
    on(window, 'keydown', (e) => {
      if (!document.documentElement.classList.contains('intro-lock')) return;
      if (['ArrowDown', 'PageDown', ' ', 'Spacebar'].indexOf(e.key) >= 0) { e.preventDefault(); addP(0.12); }
      else if (['ArrowUp', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); addP(-0.12); }
      else if (e.key === 'Enter') { e.preventDefault(); startAuto(); }
    });
    on(sec, 'click', (e) => { if (e.target.closest && e.target.closest('button, a')) return; startAuto(); });
    skip.addEventListener('click', skipIntro);
    setTimeout(() => { if (alive && phase === 'idle' && p < 0.02) hint.classList.add('on'); }, 1400);
  } else {
    lock(false);
    hands.group.visible = false; orb.group.visible = false;
  }

  /* ---- per-frame ---- */
  function frame() {
    if (!alive) return;
    const tAbs = performance.now() / 1000, raw = tAbs - last; last = tAbs;
    if (debugRate !== 1) clock0 += raw * (1 - debugRate);
    const dt = Math.min(0.05, raw * debugRate), now = tAbs - clock0;
    step(now, dt);
    renderer.render(scene, camera);
    if (pre.parentNode) pre.remove();
    if (visible) raf = requestAnimationFrame(frame); else running = false;
  }
  function run() { if (running || !alive || reduce) return; running = true; last = performance.now() / 1000; raf = requestAnimationFrame(frame); }

  function step(now, dt) {
    theme();
    /* prelude: the nucleus is built from dust as you scroll, one hand reaches in from behind you */
    if (phase === 'idle' || phase === 'touch' || phase === 'bang') {
      if (phase === 'idle') {
        if (auto) p = Math.min(1, p + dt / 5.5);
        /* a soft spring follows the scroll: every flick of the wheel becomes one smooth glide, never a jump */
        const wS = 4.2, acc = wS * wS * (p - pS) - 2 * wS * pV;
        pV += acc * dt; pS += pV * dt;
        if (pS < 0) { pS = 0; pV = Math.max(0, pV); }
        if (pS > 1) { pS = 1; pV = Math.min(0, pV); }
        meter.firstChild.style.transform = 'scaleY(' + pS.toFixed(3) + ')';
        meter.classList.toggle('on', pS > 0.01);
        if (pS > 0.985 && p >= 1) { phase = 'touch'; tTouch = now; meter.classList.remove('on'); skip.classList.add('gone'); if (window.SFX) window.SFX.play('touch'); }
      }
      const pose = preludePose();
      camera.position.copy(pose.pos); camTgt.copy(pose.target); camera.lookAt(camTgt);
      setView(0, 0);
      const asp = W / H, halfW = Math.tan(baseFov * Math.PI / 360) * pose.pos.z * asp, portrait = asp < 0.9;
      const Rf = Math.min(0.66, halfW * 0.3);
      /* the nucleus grows steadily with the scroll (and shrinks again if you scroll back) */
      const grow = clamp(pS / 0.8, 0, 1), g = 0.5 * grow + 0.5 * smooth(grow);
      let R = lerp(0.035, Rf, g), energy = (0.85 + 0.25 * g) * (1 + 0.22 * Math.sin(now * 2.3) * (1 - g));
      /* the hand: from behind you (lower right on wide screens, from below on tall ones), pointing at the light */
      if (portrait) { handCfg.dir.set(0.42, -0.84, 0.34); handCfg.up.set(0, 0.25, 1); handCfg.from.set(0.2, -0.9, 0.55); handCfg.arc.set(-0.12, 0.08, 0); }
      else { handCfg.dir.set(0.76, -0.33, 0.56); handCfg.up.set(0, 0.75, 1); handCfg.from.set(0.35, -0.6, 0.7); handCfg.arc.set(0, 0.2, 0); }
      handCfg.dir.normalize();
      handCfg.scale = portrait ? Math.min(1.9, Math.max(1.2, halfW * 1.05)) : Math.min(2.1, Math.max(1.4, halfW * 0.62));
      const form = smooth((pS - 0.16) / 0.42), reach = smooth((pS - 0.5) / 0.38);
      const kA = clamp((pS - 0.16) / 0.8, 0, 1), approach = kA * kA * kA * (kA * (kA * 6 - 15) + 10);
      let fade = 1, glow = smooth((pS - 0.55) / 0.45), blow = 0, touchK = 0, feed = 1;
      handCfg.gap = 0.012; handCfg.pull = 0;
      if (phase === 'touch') {
        const k = clamp((now - tTouch) / 0.95, 0, 1);
        touchK = smooth(k); feed = 1 - k;
        orb.touch(now - tTouch, handCfg.dir, handCfg.dir.clone().negate());
        energy = 1 + 1.4 * k * k; R = Rf * (1 + 0.06 * Math.sin(k * 30) * k); glow = 1 + k;
        handCfg.gap = lerp(0.012, -0.012, touchK);
        if (k >= 1) bang(now);
      }
      if (phase === 'bang') {
        const k = now - tBang;
        touchK = 1; feed = 0;
        handCfg.pull = easeOut(clamp(k / 1.6, 0, 1)) * halfW * 0.25; fade = clamp(1 - k / 2.4, 0, 1); glow = Math.max(0, 1.6 - k * 2.5);
        blow = easeOut(clamp(k / 2.0, 0, 1));
        orb.group.visible = false;
        const fk = clamp(k / 0.9, 0, 1);
        flash.mesh.visible = fk < 1 && TH.uLight.value < 0.5; flash.face(camera);
        flash.mesh.scale.setScalar(lerp(1.5, 22, easeOut(fk))); flash.u.uI.value = (1 - fk) * 1.2;
        const rk = clamp(k / 1.5, 0, 1);
        ring.visible = rk < 1; ring.scale.setScalar(lerp(0.4, 11, easeOut(rk))); ring.u.uA.value = (1 - rk) * 0.9; ring.lookAt(camera.position);
        particles.u.uDrift.value += dt * 0.035;
        if (k > 0.7 && !title.classList.contains('on')) title.classList.add('on');
        if (k > 3.1) startShowFromBang(now);
      }
      orb.update(now, R, energy, clamp(1 - g * 1.4, 0, 1), camera, pS, feed);
      hands.group.visible = form > 0.001 && fade > 0.001;
      hands.place(ORIGIN, R, approach, now, handCfg);
      if (hands.group.visible) hands.animate(now, reach, touchK, blow);
      hands.update(now, ORIGIN, R, glow * energy, form, blow, fade);
      particles.update(now);
      return;
    }

    /* the show: five scenes connected by particles */
    if (tBang && now - tBang < 6) { flash.mesh.visible = false; ring.visible = false; }
    if (cur < 0 && !inTransition) go(0, now);
    if (inTransition) {
      const t = now - trStart, A = cur >= 0 ? scenes[cur] : null, B = scenes[nxt];
      if (A) setDis(A, lerp(-0.06, 1.06, clamp((t - TR.T0) / TR.Ddis, 0, 1)));
      const t1 = A ? TR.T1 : 0.9;
      setDis(B, lerp(1.06, -0.06, clamp((t - t1) / TR.Dasm, 0, 1)));
      if (A && t > TR.T0 + TR.Ddis + 0.05) { A.root.visible = false; }
      if (t > t1 + TR.Dasm + 0.05) finishTransition(now);
    } else if (cur >= 0) {
      const local = now - holdStart;
      if (local > META[cur].hold && !debugHold) {
        const to = queued >= 0 ? queued : (cur + 1) % scenes.length;
        queued = -1;
        if (scenes[to].ready === false) { if (local > META[cur].hold + 6) go((to + 1) % scenes.length, now); }
        else go(to, now);
      } else if (queued >= 0 && queued !== cur) { const q = queued; queued = -1; go(q, now); }
    }
    /* animate visible scenes */
    let wantLabels = -1;
    scenes.forEach((s, i) => {
      if (!s.root.visible) return;
      const assembling = inTransition && i === nxt;
      const leaving = inTransition && i === cur;
      const local = i === cur && !inTransition ? (debugLocal >= 0 ? debugLocal : now - holdStart) : -1;
      if (s === galaxy) s.update(now, dt, local, assembling || leaving, camera);
      if (s === computer) { const x = s.update(now, dt, local); if (i === cur && !inTransition && x > 0.82) wantLabels = i; }
      else if (s !== galaxy) s.update(now, dt, local);
      if (s !== computer && i === cur && !inTransition && local > 1.2 && local < META[i].hold - 0.4 && labelSets[i].length) wantLabels = i;
      s.root.updateMatrixWorld(true);
    });
    labelsOn(wantLabels);
    /* camera */
    if (camTo) {
      const k = easeInOut((now - camT0) / camDur);
      camPos.lerpVectors(camFrom.pos, camTo.pos, k); camTgt.lerpVectors(camFrom.target, camTo.target, k);
      const vb = viewBlend < 1 ? (viewBlend = Math.min(1, viewBlend + dt / 2.2)) : 1;
      setView(lerp(viewFrom.sx, lay.sx, easeInOut(vb)), lerp(viewFrom.sy, lay.sy, easeInOut(vb)));
      const sway = new THREE.Vector3(Math.sin(now * 0.11) * 0.25, Math.sin(now * 0.07) * 0.12, 0);
      const zf = cur === 0 && !inTransition ? 1 + 0.26 * computer.x : 1;
      camera.position.copy(camTgt).addScaledVector(camPos.sub(camTgt), zf).add(sway);
      camera.lookAt(camTgt);
    }
    particles.update(now);
    if (labelScene >= 0) placeLabels();
  }

  function bang(now) {
    phase = 'bang'; tBang = now; setSeen(true);
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), key0 = new Float32Array(N);
    const bpos = new Float32Array(N * 3), bcol = new Float32Array(N * 3);
    const R = orb.radius;
    for (let i = 0; i < N; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), r0 = Math.cbrt(Math.random()) * R;
      pos[i * 3] = Math.cos(th) * s * r0; pos[i * 3 + 1] = u * r0; pos[i * 3 + 2] = Math.sin(th) * s * r0;
      col[i * 3] = 1.6; col[i * 3 + 1] = 1.5; col[i * 3 + 2] = 1.4; key0[i] = Math.random();
      cloudPoint(bpos, i);
      const c = dustColor(); bcol[i * 3] = c[0]; bcol[i * 3 + 1] = c[1]; bcol[i * 3 + 2] = c[2];
    }
    particles.set({ pos, col, key: key0 }, { pos: bpos, col: bcol, key: null }, { now, matA: identity, matB: identity, T0: 0, Ddis: 0.06, T1: 0, Dasm: 0, minTravel: 2.4, mode: 'burst', holdB: true, showA: false, heat: 1, trail: 0.07 });
    particles.u.uDrift.value = 0;
    if (window.SFX) window.SFX.play('bang');
    flashEl.classList.add('on'); setTimeout(() => flashEl.classList.remove('on'), 60);
    setTimeout(() => { if (alive) { lock(false); } }, 900);
  }
  function startShowFromBang(now) {
    phase = 'show';
    reveal();
    title.classList.remove('on');
    hands.group.visible = false;
    go(0, now);
  }

  /* labels: one set per scene, only the current scene's set is shown */
  let labelScene = -1;
  function labelsOn(i) {
    if (i === labelScene) return;
    if (labelScene >= 0) labelSets[labelScene].forEach((L) => { L.e.hidden = true; L.line.style.display = L.dot.style.display = 'none'; });
    labelScene = i;
    if (i >= 0) labelSets[i].forEach((L) => { L.e.hidden = false; L.line.style.display = L.dot.style.display = ''; });
    labelsBox.classList.remove('on');
    if (i >= 0) { void labelsBox.offsetWidth; labelsBox.classList.add('on'); }
  }
  const lv = new THREE.Vector3(), lv2 = new THREE.Vector3(), rightV = new THREE.Vector3(), lc = new THREE.Vector3(), lvd = new THREE.Vector3();
  let lW = 0, lKeep = -1;
  function placeLabels() {
    const sc = scenes[labelScene], set = labelSets[labelScene];
    if (lW !== W) { labelSets.forEach((st) => st.forEach((L) => { L.w = 0; })); lW = W; lKeep = -1; }
    /* narrow screens: short labels in two columns beside the picture, so they never cover it */
    const side = W < 900;
    let cx = W / 2, half = 0;
    if (side) {
      sc.root.getWorldPosition(lv); lv2.copy(lv); lv.project(camera); cx = (lv.x * 0.5 + 0.5) * W;
      rightV.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(sc.radius * 0.62);
      lv2.add(rightV).project(camera); half = Math.abs((lv2.x * 0.5 + 0.5) * W - cx);
    }
    sc.root.getWorldPosition(lc);
    lv.copy(lc).project(camera);
    const lcx = (lv.x * 0.5 + 0.5) * W, lcy = (-lv.y * 0.5 + 0.5) * H, items = [];
    /* wide screens: keep labels clear of the headline and text on the left */
    if (!side && lKeep < 0) { lKeep = 0; hero.querySelectorAll('h1, p').forEach((e) => { lKeep = Math.max(lKeep, e.getBoundingClientRect().right + 18); }); lKeep = Math.min(lKeep, W * 0.5); }
    set.forEach((L, i) => {
      L.l.o.getWorldPosition(lv);
      /* a label on a globe hides while its spot is on the far side */
      let show = true;
      if (L.l.surf) { lvd.subVectors(camera.position, lv).normalize(); show = lv2.subVectors(lv, lc).normalize().dot(lvd) > 0.15; }
      L.e.style.visibility = L.line.style.visibility = L.dot.style.visibility = show ? '' : 'hidden';
      if (!show) return;
      lv.project(camera);
      const ax = (lv.x * 0.5 + 0.5) * W, ay = (-lv.y * 0.5 + 0.5) * H;
      if (!L.w) { L.w = L.e.offsetWidth; L.h = L.e.offsetHeight; }
      const w = L.w || 120, h = L.h || 22;
      if (side) { const sd = ax < cx ? -1 : 1; items.push({ i, ax, ay, w, h, sd, x: sd < 0 ? Math.max(10 + w / 2, cx - half - 14 - w / 2) : Math.min(W - 10 - w / 2, cx + half + 14 + w / 2), y: ay }); }
      else {
        /* wide screens: each label sits a short way from its point, in the direction the scene asks for
           ('out' = away from the middle of the picture), so it points at the part without covering it */
        let dx = 0, dy = -1;
        if (L.l.dir === 'out') { const ox = ax - lcx, oy = ay - lcy, ol = Math.hypot(ox, oy); if (ol > 24) { dx = ox / ol; dy = oy / ol; } }
        else if (L.l.dir) { const dl = Math.hypot(L.l.dir[0], L.l.dir[1]) || 1; dx = L.l.dir[0] / dl; dy = L.l.dir[1] / dl; }
        const D = L.l.dist || 26, px = ax + dx * D, py = ay + dy * D, hor = Math.abs(dx) > 0.55 ? Math.sign(dx) : 0;
        items.push({ i, ax, ay, w, h, sd: 0, hor, x: hor ? px + hor * w / 2 : px, y: hor ? py : py + Math.sign(dy || -1) * h / 2 });
      }
    });
    /* nudge labels apart so none of them overlap */
    for (let pass = 0; pass < 10; pass++) {
      items.sort((a, b) => a.y - b.y);
      for (let a = 0; a < items.length; a++) for (let b = a + 1; b < items.length; b++) {
        const A = items[a], B = items[b];
        const ox = (A.w + B.w) / 2 + 10 - Math.abs(A.x - B.x), oy = (A.h + B.h) / 2 + 5 - (B.y - A.y);
        if (ox > 0 && oy > 0) { A.y -= oy / 2; B.y += oy / 2; }
      }
    }
    const top = W < 900 ? 70 : 84;
    items.forEach((it) => {
      const x = clamp(it.x, it.w / 2 + 8 + (side ? 0 : Math.max(0, lKeep)), W - it.w / 2 - 8), y = clamp(it.y, top + it.h / 2, H - it.h / 2 - 8);
      set[it.i].e.style.transform = 'translate(' + (x - it.w / 2).toFixed(0) + 'px,' + (y - it.h / 2).toFixed(0) + 'px)';
      const ex = it.sd < 0 || it.hor < 0 ? x + it.w / 2 : it.sd > 0 || it.hor > 0 ? x - it.w / 2 : x;
      const ey = it.sd || it.hor ? y : y < it.ay ? y + it.h / 2 : y - it.h / 2, L = set[it.i];
      L.line.setAttribute('x1', it.ax.toFixed(1)); L.line.setAttribute('y1', it.ay.toFixed(1)); L.line.setAttribute('x2', ex.toFixed(1)); L.line.setAttribute('y2', ey.toFixed(1));
      L.dot.setAttribute('cx', it.ax.toFixed(1)); L.dot.setAttribute('cy', it.ay.toFixed(1));
    });
  }

  function renderStatic() {
    if (!W) return;
    phase = 'show'; reveal();
    const i = cur < 0 ? 0 : cur;
    cur = i;
    scenes.forEach((s, k) => { s.root.visible = k === i; setDis(s, -0.06); });
    if (scenes[i].ready === false) { scenes[i].root.visible = false; }
    hands.group.visible = false; orb.group.visible = false; particles.stop(); flash.mesh.visible = false; ring.visible = false;
    const pose = scenePose(i);
    camera.position.copy(pose.pos); camTgt.copy(pose.target); camera.lookAt(camTgt);
    setView(lay.sx, lay.sy);
    theme();
    if (scenes[i].ready !== false) scenes[i].update(0, 0, -1, true, camera);
    scenes.forEach((s) => s.root.updateMatrixWorld(true));
    renderer.render(scene, camera);
    if (pre.parentNode) pre.remove();
    /* still pictures keep their labels (the laptop is shown closed, so it has none) */
    labelsOn(i > 0 && scenes[i].ready !== false && labelSets[i].length ? i : -1);
    if (labelScene >= 0) placeLabels();
  }

  /* ---- wiring ---- */
  resize();
  on(window, 'resize', resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (alive) resize(); });
  if (!first) { reveal(); }
  updateCap(0);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((en) => {
    const e0 = en[en.length - 1];
    visible = e0.isIntersecting;
    if (visible) run();
  }, { threshold: [0, 0.05] }) : null;
  /* the particles change look with the theme: points of light (dark) or fine ink (light) */
  const themeObs = new MutationObserver(() => { if (reduce) renderStatic(); });
  if (reduce) on(window, 'intro3d-built', () => renderStatic());
  themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
  if (io) io.observe(sec);
  if (/[?&]debug\b/.test(location.search)) window.__intro = { skip: () => skipIntro(), jump: (j) => jump(j), hold: (v) => { debugHold = !!v; }, local: (v) => { debugLocal = v; }, pre: (v) => { if (phase === 'idle') { p = v; pS = v; pV = 0; hint.classList.remove('on'); } }, rate: (v) => { debugRate = v; }, parts: { hands, orb, scenes, camera }, state: () => ({ phase, cur, nxt, inTransition, pS }) };
  const onScroll = () => { document.body.classList.toggle('over-intro', window.scrollY < sec.offsetHeight - 70); };
  on(window, 'scroll', onScroll, { passive: true }); onScroll();
  on(document, 'visibilitychange', () => { if (document.hidden) visible = false; else { visible = true; run(); } });
  if (reduce) { renderStatic(); }
  else run();

  current = () => {
    alive = false; cancelAnimationFrame(raf); offs.forEach((f) => f());
    if (io) io.disconnect(); themeObs.disconnect(); lock(false);
    document.body.classList.remove('over-intro');
    scenes.forEach((s) => { s.root.visible = false; });
    particles.stop();
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
  };
}

window.Intro3D = { ok: true, mount, unmount };
window.dispatchEvent(new Event('intro3d-ready'));
