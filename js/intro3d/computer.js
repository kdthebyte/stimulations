/* Scene 1 · a laptop made of tiny particles that comes apart (exploded view) and goes back together.
   Aluminium body, a screen showing a desktop, keycaps, logic board with CPU, RAM and SSD,
   copper heat pipe and a spinning fan, battery. Labels name each part while it is apart.
   The parts are real 3D shapes (never drawn); particles are spread over their surfaces, one cloud per part. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeDissolve, easeInOut, clamp, rng } from './common.js';
import { Cloud, surfaceSamples, evalSurface, keysOf, pickSamples, pixels } from './pcloud.js';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return pixels(c);
}
function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }

function screenTexture() {
  return canvasTex(1280, 800, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#2c3fb0'); g.addColorStop(0.45, '#7a3ac4'); g.addColorStop(1, '#1d8db0');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.5) + ')'; x.fillRect(r() * w, r() * h * 0.7, 1.5, 1.5); }
    const glow = x.createRadialGradient(w * 0.72, h * 0.3, 0, w * 0.72, h * 0.3, w * 0.45);
    glow.addColorStop(0, 'rgba(255,180,225,0.55)'); glow.addColorStop(1, 'rgba(255,180,225,0)');
    x.fillStyle = glow; x.fillRect(0, 0, w, h);
    /* top bar */
    x.fillStyle = 'rgba(10,10,20,0.55)'; x.fillRect(0, 0, w, 30);
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.font = '600 16px sans-serif'; x.fillText('Simulation', 18, 21); x.fillText('09:41', w - 70, 21);
    /* code editor window */
    x.save(); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.fillStyle = 'rgba(30,34,58,0.9)'; rr(x, 70, 80, 640, 470, 14); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,0.16)'; rr(x, 70, 80, 640, 34, 14); x.fill();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(92 + i * 22, 97, 6.5, 0, 7); x.fill(); });
    x.font = 'bold 22px monospace';
    const lines = [
      [['#c792ea', 'def '], ['#82aaff', 'scan'], ['#ddd', '(host):']],
      [['#ddd', '    ports = '], ['#f78c6c', '[22, 80, 443]']],
      [['#c792ea', '    for '], ['#ddd', 'p '], ['#c792ea', 'in '], ['#ddd', 'ports:']],
      [['#ddd', '        state = '], ['#82aaff', 'probe'], ['#ddd', '(host, p)']],
      [['#c792ea', '        if '], ['#ddd', 'state == '], ['#c3e88d', '"open"'], ['#ddd', ':']],
      [['#82aaff', '            print'], ['#ddd', '('], ['#c3e88d', 'f"{p} is open"'], ['#ddd', ')']],
      [['#546e7a', '# know the unknowns']],
      [['#ddd', 'scan('], ['#c3e88d', '"10.0.0.7"'], ['#ddd', ')']],
      [],
      [['#89ddff', '$ '], ['#ddd', 'python scan.py']],
      [['#c3e88d', '22 is open']], [['#c3e88d', '443 is open']], [['#ddd', '▍']]
    ];
    lines.forEach((ln, i) => { let X = 96; x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillText(String(i + 1).padStart(2, ' '), 80, 150 + i * 30); X = 122; ln.forEach(([c, t]) => { x.fillStyle = c; x.fillText(t, X, 150 + i * 30); X += x.measureText(t).width; }); });
    /* chart window */
    x.save(); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.fillStyle = 'rgba(245,246,252,0.95)'; rr(x, 760, 150, 440, 300, 14); x.fill(); x.restore();
    x.fillStyle = '#1d1b33'; x.font = '600 18px sans-serif'; x.fillText('Network traffic', 786, 188);
    x.strokeStyle = '#5e4fd1'; x.lineWidth = 7; x.beginPath();
    for (let i = 0; i <= 40; i++) { const X = 786 + i * 9.6, Y = 400 - 90 * (0.5 + 0.5 * Math.sin(i * 0.45)) * (0.6 + 0.4 * Math.sin(i * 0.13)) - 20; if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }
    x.stroke();
    x.fillStyle = 'rgba(94,79,209,0.12)'; x.lineTo(1170, 420); x.lineTo(786, 420); x.closePath(); x.fill();
    /* dock */
    x.fillStyle = 'rgba(255,255,255,0.18)'; rr(x, w / 2 - 210, h - 70, 420, 56, 18); x.fill();
    ['#5e4fd1', '#28c840', '#ff9f0a', '#0a84ff', '#ff375f', '#64d2ff'].forEach((c, i) => { x.fillStyle = c; rr(x, w / 2 - 190 + i * 66, h - 62, 42, 42, 10); x.fill(); });
  });
}
function pcbTexture() {
  return canvasTex(1024, 320, (x, w, h) => {
    x.fillStyle = '#0d2a22'; x.fillRect(0, 0, w, h);
    const r = rng(11);
    x.lineCap = 'round';
    for (let i = 0; i < 260; i++) {
      x.strokeStyle = r() < 0.75 ? 'rgba(40,110,80,0.75)' : 'rgba(205,160,70,0.8)';
      x.lineWidth = r() < 0.8 ? 1.3 : 2.6;
      let X = r() * w, Y = r() * h; x.beginPath(); x.moveTo(X, Y);
      for (let k = 0; k < 4; k++) { if (r() < 0.5) X += (r() - 0.5) * 220; else Y += (r() - 0.5) * 140; x.lineTo(X, Y); }
      x.stroke();
    }
    for (let i = 0; i < 420; i++) { x.fillStyle = r() < 0.6 ? '#c9a24a' : '#7fa592'; x.beginPath(); x.arc(r() * w, r() * h, r() * 2 + 1, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(235,240,235,0.75)'; x.font = '11px monospace';
    for (let i = 0; i < 40; i++) x.fillText(['C' + (100 + i), 'R' + (20 + i), 'U' + i, 'L' + i][i % 4], r() * w, r() * h);
  });
}
function batteryTexture() {
  return canvasTex(512, 200, (x, w, h) => {
    x.fillStyle = '#26282c'; x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(255,255,255,0.06)'; x.lineWidth = 2; [w / 3, 2 * w / 3].forEach((X) => { x.beginPath(); x.moveTo(X, 0); x.lineTo(X, h); x.stroke(); });
    x.fillStyle = 'rgba(255,255,255,0.55)'; x.font = '600 20px sans-serif'; x.fillText('Li-ion  11.4 V  60 Wh', 150, 112);
    x.font = '12px sans-serif'; x.fillStyle = 'rgba(255,255,255,0.3)'; x.fillText('Do not puncture or heat', 178, 138);
  });
}

/* a closed rounded rectangle in the XZ plane: the path for the bright edge lines that make the outline easy to read */
function rrectTube(w, d, r, tube) {
  const pts = [], n = 5, hx = w / 2 - r, hz = d / 2 - r;
  [[hx, hz, 0], [-hx, hz, 0.5], [-hx, -hz, 1], [hx, -hz, 1.5]].forEach(([cx, cz, a0]) => {
    for (let k = 0; k <= n; k++) { const a = (a0 + k / n * 0.5) * Math.PI; pts.push(new THREE.Vector3(cx + Math.cos(a) * r, 0, cz + Math.sin(a) * r)); }
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.2), 240, tube, 6, true);
}

const HIDDEN = new THREE.MeshBasicMaterial({ visible: false });
const c3 = (hex, k) => { const c = new THREE.Color(hex); return [c.r * (k || 1), c.g * (k || 1), c.b * (k || 1)]; };

export class Computer {
  constructor(mobile) {
    this.name = 'computer';
    this.root = new THREE.Group();
    this.anchor = this.root;
    this.dis = makeDissolve({ dir: new THREE.Vector3(1, 0.25, 0.1), ext: 1.8, freq: 2.6 });
    this.radius = 2.5;
    this.parts = [];
    this.labels = [];
    this.meshes = [];
    this.su = { uDissolve: { value: -0.06 }, uTime: { value: 0 }, uX: { value: 0 } };
    this.build(mobile);
    this.particles(mobile ? 48000 : 115000);
    this.x = 0;
  }
  /* a surface description: display colour (or a picture), how it is lit, how many particles it gets */
  mat(o) { return Object.assign({ col: [1, 1, 1], kind: 1, weight: 1 }, o); }
  add(parent, geo, mat, pos, col, opt) {
    const m = new THREE.Mesh(geo, HIDDEN); m.position.copy(pos);
    if (opt && opt.rot) m.rotation.copy(opt.rot);
    parent.add(m);
    this.meshes.push({ mesh: m, col: col || mat.col, tex: col ? null : mat.tex, texMul: mat.texMul, kind: mat.kind, instances: opt && opt.instances, weight: (mat.weight || 1) * ((opt && opt.weight) || 1) });
    return m;
  }
  part(name, explode, rot, inner) {
    const g = new THREE.Group(); g.userData = { explode: explode.multiplyScalar(0.8), rot: rot || new THREE.Euler(), name, inner: !!inner };
    this.parts.push(g);
    return g;
  }
  build(mobile) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const alu = this.mat({ col: [0.76, 0.79, 0.86], weight: 0.75 });
    const aluDark = this.mat({ col: [0.6, 0.62, 0.68] });
    const black = this.mat({ col: [0.3, 0.31, 0.36] });
    const plastic = this.mat({ col: [0.36, 0.37, 0.42] });
    const glass = this.mat({ col: [0.26, 0.27, 0.33], weight: 0.6 });
    const pad = this.mat({ col: [0.66, 0.69, 0.76] });
    const copper = this.mat({ col: [1.0, 0.56, 0.28], weight: 1.3 });
    const silver = this.mat({ col: [0.86, 0.88, 0.93], weight: 1.3 });
    const chip = this.mat({ col: [0.36, 0.36, 0.42], weight: 1.3 });
    const gold = this.mat({ col: [0.98, 0.76, 0.32], weight: 1.3 });
    const pcb = this.mat({ tex: pcbTexture(), texMul: 1.5, weight: 1.4 });
    const pcbCol = [0.18, 0.5, 0.38];
    const bat = this.mat({ tex: batteryTexture(), texMul: 1.6, weight: 1.1 });
    const screen = this.mat({ tex: screenTexture(), texMul: 1.0, kind: 0, weight: 3.4 });
    const seg = mobile ? 3 : 5;
    const edge = this.mat({ col: [0.95, 0.97, 1.0], weight: 2.6 }), edgeLit = this.mat({ col: [0.72, 0.78, 1.0], kind: 0, weight: 2.2 });

    const root = this.root;
    const base = new THREE.Group(); root.add(base);
    base.position.y = -0.35;

    /* bottom case */
    const pBottom = this.part('bottom', V(0, -1.15, 0.1), new THREE.Euler(0.05, 0, 0)); base.add(pBottom);
    this.add(pBottom, new RoundedBoxGeometry(3.1, 0.07, 2.15, seg, 0.035), alu, V(0, 0.035, 0));
    this.add(pBottom, rrectTube(3.1, 2.15, 0.08, 0.009), edge, V(0, 0.05, 0));
    for (const sx of [-1.25, 1.25]) for (const sz of [-0.85, 0.85]) this.add(pBottom, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), plastic, V(sx, -0.008, sz));

    /* battery */
    const pBat = this.part('battery', V(0, -0.62, 0.42), null, true); base.add(pBat);
    this.add(pBat, new RoundedBoxGeometry(2.3, 0.055, 0.86, 2, 0.02), bat, V(0, 0.1, 0.48));
    this.labelAt(pBat, V(0, 0.14, 0.48), 'Battery', 'power to keep going', [0.25, 1], 46);

    /* logic board with CPU, RAM, SSD */
    const pBoard = this.part('board', V(0, -0.06, -0.32), null, true); base.add(pBoard);
    this.add(pBoard, new THREE.BoxGeometry(2.6, 0.02, 0.74), pcb, V(0, 0.09, -0.5));
    this.add(pBoard, new THREE.BoxGeometry(0.42, 0.02, 0.42), this.mat({ col: [0.25, 0.55, 0.38] }), V(0.15, 0.11, -0.52), pcbCol);
    this.add(pBoard, new RoundedBoxGeometry(0.3, 0.03, 0.3, 2, 0.008), silver, V(0.15, 0.135, -0.52));
    this.labelAt(pBoard, V(0.15, 0.16, -0.52), 'CPU', 'the brain', [1, 0.15], 70);
    for (let i = 0; i < 4; i++) this.add(pBoard, new THREE.BoxGeometry(0.14, 0.02, 0.1), chip, V(-0.42 - (i % 2) * 0.17, 0.11, -0.66 + Math.floor(i / 2) * 0.24));
    this.labelAt(pBoard, V(-0.5, 0.13, -0.54), 'RAM', 'short-term memory', [-1, 0.25], 56);
    this.add(pBoard, new THREE.BoxGeometry(0.62, 0.012, 0.17), this.mat({ col: [0.2, 0.5, 0.38] }), V(0.85, 0.105, -0.3));
    this.add(pBoard, new THREE.BoxGeometry(0.2, 0.018, 0.13), chip, V(0.75, 0.118, -0.3));
    this.add(pBoard, new THREE.BoxGeometry(0.2, 0.018, 0.13), chip, V(1.0, 0.118, -0.3));
    this.add(pBoard, new THREE.BoxGeometry(0.06, 0.012, 0.12), gold, V(1.13, 0.105, -0.3));
    this.labelAt(pBoard, V(0.88, 0.13, -0.3), 'SSD', 'long-term memory', [1, 0.35], 44);
    for (let i = 0; i < 6; i++) this.add(pBoard, new THREE.BoxGeometry(0.07, 0.03, 0.05), chip, V(0.55 + i * 0.09, 0.115, -0.75));
    this.add(pBoard, new THREE.BoxGeometry(0.14, 0.04, 0.1), silver, V(-1.12, 0.12, -0.6));
    this.add(pBoard, new THREE.BoxGeometry(0.14, 0.04, 0.1), silver, V(1.12, 0.12, -0.72));

    /* cooling: copper heat pipe, fins, fan */
    const pCool = this.part('cooling', V(0, 0.42, -0.2), null, true); base.add(pCool);
    const pipe = new THREE.CatmullRomCurve3([V(0.15, 0.17, -0.52), V(-0.2, 0.18, -0.6), V(-0.7, 0.18, -0.8), V(-1.0, 0.18, -0.85)]);
    this.add(pCool, new THREE.TubeGeometry(pipe, 40, 0.028, 10), copper, V(0, 0, 0));
    this.add(pCool, new RoundedBoxGeometry(0.34, 0.02, 0.34, 2, 0.006), copper, V(0.15, 0.165, -0.52));
    for (let i = 0; i < 14; i++) this.add(pCool, new THREE.BoxGeometry(0.008, 0.07, 0.2), copper, V(-1.32 + i * 0.022, 0.16, -0.86), null, { weight: 0.6 });
    const fan = new THREE.Group(); fan.position.set(-0.85, 0.17, -0.55); pCool.add(fan);
    this.add(fan, new THREE.CylinderGeometry(0.25, 0.25, 0.012, 40), plastic, V(0, -0.03, 0));
    const ring = new THREE.TorusGeometry(0.245, 0.012, 8, 48); ring.rotateX(Math.PI / 2);
    this.add(fan, ring, plastic, V(0, 0.0, 0), null, { weight: 1.6 });
    const blades = new THREE.Group(); fan.add(blades); this.blades = blades;
    blades.userData = { inner: true };
    this.add(blades, new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), plastic, V(0, 0, 0));
    for (let i = 0; i < 11; i++) {
      const b = new THREE.BoxGeometry(0.16, 0.006, 0.045); b.translate(0.14, 0, 0); b.rotateX(0.5); b.rotateY(i / 11 * Math.PI * 2);
      this.add(blades, b, black, V(0, 0, 0), null, { weight: 1.6 });
    }
    this.labelAt(pCool, V(-0.85, 0.2, -0.55), 'Fan', 'keeps it cool', [-1, -0.35], 50);

    /* top case: aluminium deck, a softly backlit keyboard and a glass trackpad */
    const pTop = this.part('top', V(0, 1.0, 0.05), new THREE.Euler(-0.05, 0, 0)); base.add(pTop);
    this.add(pTop, new RoundedBoxGeometry(3.1, 0.06, 2.15, seg, 0.03), alu, V(0, 0.2, 0));
    this.add(pTop, new RoundedBoxGeometry(1.25, 0.008, 0.78, 2, 0.003), pad, V(0, 0.231, 0.6));
    this.add(pTop, rrectTube(3.08, 2.13, 0.08, 0.009), edge, V(0, 0.226, 0));
    this.add(pTop, rrectTube(1.25, 0.78, 0.05, 0.006), edge, V(0, 0.237, 0.6), null, { weight: 0.8 });
    this.add(pTop, new THREE.PlaneGeometry(2.6, 1.0).rotateX(-Math.PI / 2), this.mat({ col: [0.42, 0.46, 0.8], kind: 0, weight: 0.45 }), V(0, 0.234, -0.32));

    /* keycaps (each one flies off on its own) */
    const pKeys = this.part('keys', V(0, 1.55, 0.1)); base.add(pKeys);
    const keyGeo = new RoundedBoxGeometry(0.165, 0.032, 0.165, 2, 0.022);
    const kr = rng(5), keys = [];
    const rows = [[14, 0], [14, 0], [13, 0.1], [12, 0.18], [11, 0.26]];
    rows.forEach(([n, off], ri) => { for (let i = 0; i < n; i++) keys.push({ x: -1.23 + off + i * 0.19 + (ri > 1 ? 0.05 : 0), z: -0.75 + ri * 0.2, w: 1 }); });
    keys.push({ x: 0, z: 0.25, w: 5.5 });
    [-1.0, -0.8, 0.8, 1.0].forEach((x0) => keys.push({ x: x0, z: 0.25, w: 1 }));
    this.keys = new THREE.InstancedMesh(keyGeo, HIDDEN, keys.length);
    this.keyData = keys.map((k) => ({ ...k, rx: (kr() - 0.5) * 0.9, rz: (kr() - 0.5) * 0.9, up: 0.2 + kr() * 0.42, dl: kr() * 0.3 }));
    pKeys.add(this.keys);
    this.keyMats = [];
    const m4 = new THREE.Matrix4();
    this.keyData.forEach((k, i) => { m4.compose(new THREE.Vector3(k.x, 0.255, k.z), new THREE.Quaternion(), new THREE.Vector3(k.w, 1, 1)); this.keys.setMatrixAt(i, m4); this.keyMats.push(m4.clone()); });
    this.meshes.push({ mesh: this.keys, col: [0.5, 0.52, 0.6], kind: 1, instances: this.keyMats, weight: 1.25 });
    this.labelAt(pKeys, V(0, 0.3, -0.35), 'Keyboard', 'input', [1, -0.25], 90);

    /* lid: hinge at the back, opened 108 degrees */
    const lid = new THREE.Group(); lid.position.set(0, 0.23, -1.06); lid.rotation.x = -1.885; base.add(lid);
    this.lid = lid;
    const pCover = this.part('cover', V(0, 0.42, 0)); lid.add(pCover);
    this.add(pCover, new RoundedBoxGeometry(3.1, 0.045, 2.1, seg, 0.022), alu, V(0, 0.02, 1.05));
    this.add(pCover, rrectTube(3.1, 2.1, 0.08, 0.009), edge, V(0, 0.01, 1.05));
    const pPanel = this.part('panel', V(0, -0.62, 0.04)); lid.add(pPanel);
    this.add(pPanel, new RoundedBoxGeometry(3.04, 0.02, 2.04, 2, 0.008), glass, V(0, -0.012, 1.05));
    const sc = new THREE.PlaneGeometry(2.86, 1.79); sc.rotateX(Math.PI / 2);
    this.add(pPanel, sc, screen, V(0, -0.0235, 1.08));
    this.add(pPanel, rrectTube(2.88, 1.81, 0.012, 0.006), edgeLit, V(0, -0.026, 1.08));
    this.labelAt(pPanel, V(0, -0.05, 1.08), 'Screen', 'shows you the result', [0.5, -1], 60);
    this.add(lid, new THREE.CylinderGeometry(0.05, 0.05, 2.6, 16).rotateZ(Math.PI / 2), aluDark, V(0, 0, 0));

    for (const p of this.parts) p.userData.home = p.position.clone();
    this.root.rotation.set(0.0, -0.5, 0);
  }
  labelAt(parent, pos, title, sub, dir, dist) {
    const o = new THREE.Object3D(); o.position.copy(pos); parent.add(o);
    this.labels.push({ o, title, sub, dir, dist });
  }
  /* cover every surface with particles, then give each part its own cloud (so it moves with the part) */
  particles(N) {
    const owners = [...this.parts, this.blades, this.lid];
    const ownerOf = (o) => { while (o && owners.indexOf(o) < 0) o = o.parent; return o ? owners.indexOf(o) : -1; };
    this.meshes.forEach((m) => { m.tag = ownerOf(m.mesh); });
    const rot0 = this.root.rotation.clone(); this.root.rotation.set(0, 0, 0);
    this.apply(0, true);
    const S = surfaceSamples(this.meshes, N, this.root, rng(21));
    const P0 = new Float32Array(N * 3), N0 = new Float32Array(N * 3), P1 = new Float32Array(N * 3);
    evalSurface(S, this.root, P0, N0);
    this.key = keysOf(P0, this.dis);
    const keysOwner = this.parts.findIndex((p) => p.userData.name === 'keys');
    const rel = (o) => { this.root.updateMatrixWorld(true); return new THREE.Matrix4().copy(this.root.matrixWorld).invert().multiply(o.matrixWorld); };
    const inv0 = owners.map((o) => rel(o).invert());
    this.apply(1, true);
    evalSurface(S, this.root, P1, null);
    const invK1 = rel(owners[keysOwner]).invert();
    this.apply(0, true);
    this.root.rotation.copy(rot0);
    /* per owner */
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    this.clouds = [];
    owners.forEach((o, oi) => {
      const idx = []; for (let i = 0; i < N; i++) if (S.tag[i] === oi) idx.push(i);
      if (!idx.length) return;
      const n = idx.length, pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3), kind = new Float32Array(n), key = new Float32Array(n);
      nm.getNormalMatrix(inv0[oi]);
      const isKeys = oi === keysOwner, pos2 = isKeys ? new Float32Array(n * 3) : null, del = isKeys ? new Float32Array(n * 2) : null;
      idx.forEach((i, j) => {
        v.fromArray(P0, i * 3).applyMatrix4(inv0[oi]).toArray(pos, j * 3);
        v.fromArray(N0, i * 3).applyMatrix3(nm).normalize().toArray(nrm, j * 3);
        col[j * 3] = S.col[i * 3]; col[j * 3 + 1] = S.col[i * 3 + 1]; col[j * 3 + 2] = S.col[i * 3 + 2];
        kind[j] = S.kind[i]; key[j] = this.key[i];
        if (isKeys) {
          v.fromArray(P1, i * 3).applyMatrix4(invK1).toArray(pos2, j * 3);
          const kd = this.keyData[S.ri[i * 3 + 2]];
          del[j * 2] = kd.dl * 0.4; del[j * 2 + 1] = 0.7;
        }
      });
      const inner = o.userData && o.userData.inner ? new Float32Array(n).fill(1) : null;
      const cl = new Cloud({ pos, nrm, col, kind, key, inner, pos2, del }, { shared: this.su, size: 0.0155, back: 0.3, innerA: 0.2, edgeCol: [1.0, 0.62, 0.3], jitter: 0.0012, seed: 30 + oi, maxPx: 5 });
      o.add(cl.points);
      this.clouds.push(cl);
    });
    /* colours for the swarm: about how bright each particle looks */
    this.src = { pos: P0, col: S.col, key: this.key, kind: S.kind };
  }
  samples(N) {
    if (!this._s) {
      const s = this.src;
      this._s = pickSamples(N, s, rng(9), (j, c) => { const k = s.kind[j] > 0.5 ? 0.78 : 1; c[0] = s.col[j * 3] * k; c[1] = s.col[j * 3 + 1] * k; c[2] = s.col[j * 3 + 2] * k; });
    }
    return this._s;
  }
  setDissolve(v) { this.su.uDissolve.value = v; }
  reset() { this.x = 0; this.apply(0); this.su.uX.value = 0; }
  apply(x, withKeys) {
    this.x = x;
    for (const p of this.parts) {
      const d = p.userData, k = clamp((x - (d.name === 'keys' ? 0.08 : 0)) / 0.92, 0, 1), e = easeInOut(k);
      p.position.copy(d.home).addScaledVector(d.explode, e);
      p.rotation.set(d.rot.x * e, d.rot.y * e, d.rot.z * e);
    }
    if (withKeys && this.keys) {
      const q = new THREE.Quaternion(), e3 = new THREE.Euler();
      this.keyData.forEach((k, i) => {
        const e = easeInOut(clamp((x - k.dl * 0.4) / 0.7, 0, 1));
        e3.set(k.rx * e, 0, k.rz * e); q.setFromEuler(e3);
        this.keyMats[i].compose(new THREE.Vector3(k.x * (1 + 0.12 * e), 0.255 + k.up * e, k.z * (1 + 0.15 * e)), q, new THREE.Vector3(k.w, 1, 1));
      });
    }
  }
  /* local time since the laptop finished assembling */
  update(t, dt, local) {
    if (this.blades) this.blades.rotation.y += dt * (6 + 30 * this.x);
    const x = local < 0 ? 0 : local < 1.2 ? 0 : local < 3.4 ? (local - 1.2) / 2.2 : local < 7.6 ? 1 : local < 9.8 ? 1 - (local - 7.6) / 2.2 : 0;
    const ex = easeInOut(x);
    this.apply(ex);
    this.su.uX.value = ex; this.su.uTime.value = t;
    this.root.rotation.y = -0.42 + Math.sin(t * 0.16) * 0.22;
    this.root.rotation.x = 0.04 * Math.sin(t * 0.23);
    return x;
  }
}
