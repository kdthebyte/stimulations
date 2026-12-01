/* Scene 1 · a realistic laptop that comes apart (exploded view) and goes back together.
   Aluminium body, glass screen showing a desktop, keycaps, logic board with CPU, RAM and SSD,
   copper heat pipe and a spinning fan, battery. Labels name each part while it is apart. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeDissolve, addDissolve, sampleMeshes, keysFor, easeInOut, clamp, rng } from './common.js';

function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }

function screenTexture() {
  return canvasTex(1280, 800, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0b1240'); g.addColorStop(0.45, '#3a1b6b'); g.addColorStop(1, '#0d4a63');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.5) + ')'; x.fillRect(r() * w, r() * h * 0.7, 1.5, 1.5); }
    const glow = x.createRadialGradient(w * 0.72, h * 0.3, 0, w * 0.72, h * 0.3, w * 0.45);
    glow.addColorStop(0, 'rgba(255,170,220,0.35)'); glow.addColorStop(1, 'rgba(255,170,220,0)');
    x.fillStyle = glow; x.fillRect(0, 0, w, h);
    /* top bar */
    x.fillStyle = 'rgba(10,10,20,0.55)'; x.fillRect(0, 0, w, 30);
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.font = '600 16px sans-serif'; x.fillText('Simulation', 18, 21); x.fillText('09:41', w - 70, 21);
    /* code editor window */
    x.save(); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.fillStyle = 'rgba(16,18,30,0.94)'; rr(x, 70, 80, 640, 470, 14); x.fill(); x.restore();
    x.fillStyle = 'rgba(255,255,255,0.06)'; rr(x, 70, 80, 640, 34, 14); x.fill();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.fillStyle = c; x.beginPath(); x.arc(92 + i * 22, 97, 6.5, 0, 7); x.fill(); });
    x.font = '15px monospace';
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
    lines.forEach((ln, i) => { let X = 96; x.fillStyle = 'rgba(255,255,255,0.22)'; x.fillText(String(i + 1).padStart(2, ' '), 80, 146 + i * 28); X = 118; ln.forEach(([c, t]) => { x.fillStyle = c; x.fillText(t, X, 146 + i * 28); X += x.measureText(t).width; }); });
    /* chart window */
    x.save(); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 30; x.fillStyle = 'rgba(245,246,252,0.95)'; rr(x, 760, 150, 440, 300, 14); x.fill(); x.restore();
    x.fillStyle = '#1d1b33'; x.font = '600 18px sans-serif'; x.fillText('Network traffic', 786, 188);
    x.strokeStyle = '#5e4fd1'; x.lineWidth = 3; x.beginPath();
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

export class Computer {
  constructor(mobile) {
    this.name = 'computer';
    this.root = new THREE.Group();
    this.anchor = this.root;
    this.dis = makeDissolve({ dir: new THREE.Vector3(1, 0.25, 0.1), ext: 1.8, freq: 2.6, edge: new THREE.Color(1.0, 0.6, 0.28) });
    this.radius = 3.0;
    this.parts = [];
    this.labels = [];
    this.meshes = [];
    this.build(mobile);
    this.x = 0;
  }
  mat(o) { const m = new THREE.MeshPhysicalMaterial(o); addDissolve(m, this.dis); return m; }
  add(parent, geo, mat, pos, col, opt) {
    const m = new THREE.Mesh(geo, mat); m.position.copy(pos);
    if (opt && opt.rot) m.rotation.copy(opt.rot);
    parent.add(m);
    this.meshes.push({ mesh: m, color: col || mat.color, instances: opt && opt.instances, weight: opt && opt.weight });
    return m;
  }
  part(name, explode, rot) {
    const g = new THREE.Group(); g.userData = { explode: explode.multiplyScalar(0.8), rot: rot || new THREE.Euler(), name };
    this.parts.push(g);
    return g;
  }
  build(mobile) {
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const alu = this.mat({ color: '#8b8f95', metalness: 1, roughness: 0.42 });
    const aluDark = this.mat({ color: '#6f7379', metalness: 1, roughness: 0.45 });
    const black = this.mat({ color: '#0e0f11', metalness: 0, roughness: 0.6 });
    const plastic = this.mat({ color: '#18191c', metalness: 0, roughness: 0.45 });
    const glass = this.mat({ color: '#050507', metalness: 0, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 });
    const pad = this.mat({ color: '#8e9298', metalness: 0.6, roughness: 0.32, clearcoat: 0.5, clearcoatRoughness: 0.2 });
    const copper = this.mat({ color: '#c8773d', metalness: 1, roughness: 0.28 });
    const silver = this.mat({ color: '#d4d7dc', metalness: 1, roughness: 0.22 });
    const chip = this.mat({ color: '#121214', metalness: 0.1, roughness: 0.35 });
    const gold = this.mat({ color: '#d4a64a', metalness: 1, roughness: 0.3 });
    const pcb = this.mat({ map: pcbTexture(), color: '#ffffff', metalness: 0.2, roughness: 0.42 });
    const pcbCol = new THREE.Color('#1c4a3a');
    const bat = this.mat({ map: batteryTexture(), color: '#ffffff', metalness: 0.1, roughness: 0.5 });
    const screenMap = screenTexture();
    const screen = this.mat({ color: '#000000', emissive: '#ffffff', emissiveMap: screenMap, emissiveIntensity: 1.25, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 });
    const seg = mobile ? 3 : 5;

    const root = this.root;
    const base = new THREE.Group(); root.add(base);
    base.position.y = -0.35;

    /* bottom case */
    const pBottom = this.part('bottom', V(0, -1.15, 0.1), new THREE.Euler(0.05, 0, 0)); base.add(pBottom);
    this.add(pBottom, new RoundedBoxGeometry(3.1, 0.07, 2.15, seg, 0.035), alu, V(0, 0.035, 0));
    for (const sx of [-1.25, 1.25]) for (const sz of [-0.85, 0.85]) this.add(pBottom, new THREE.CylinderGeometry(0.07, 0.07, 0.02, 20), plastic, V(sx, -0.008, sz));

    /* battery */
    const pBat = this.part('battery', V(0, -0.62, 0.42)); base.add(pBat);
    this.add(pBat, new RoundedBoxGeometry(2.3, 0.055, 0.86, 2, 0.02), bat, V(0, 0.1, 0.48), new THREE.Color('#2a2c30'));
    this.labelAt(pBat, V(0, 0.14, 0.48), 'Battery', 'power to keep going');

    /* logic board with CPU, RAM, SSD */
    const pBoard = this.part('board', V(0, -0.06, -0.32)); base.add(pBoard);
    this.add(pBoard, new THREE.BoxGeometry(2.6, 0.02, 0.74), pcb, V(0, 0.09, -0.5), pcbCol);
    this.add(pBoard, new THREE.BoxGeometry(0.42, 0.02, 0.42), this.mat({ color: '#2d5a3d', roughness: 0.5 }), V(0.15, 0.11, -0.52), new THREE.Color('#2d5a3d'));
    this.add(pBoard, new RoundedBoxGeometry(0.3, 0.03, 0.3, 2, 0.008), silver, V(0.15, 0.135, -0.52));
    this.labelAt(pBoard, V(0.15, 0.16, -0.52), 'CPU', 'the brain');
    for (let i = 0; i < 4; i++) this.add(pBoard, new THREE.BoxGeometry(0.14, 0.02, 0.1), chip, V(-0.42 - (i % 2) * 0.17, 0.11, -0.66 + Math.floor(i / 2) * 0.24));
    this.labelAt(pBoard, V(-0.5, 0.13, -0.54), 'RAM', 'short-term memory');
    this.add(pBoard, new THREE.BoxGeometry(0.62, 0.012, 0.17), this.mat({ color: '#1f5240', roughness: 0.45 }), V(0.85, 0.105, -0.3), new THREE.Color('#1f5240'));
    this.add(pBoard, new THREE.BoxGeometry(0.2, 0.018, 0.13), chip, V(0.75, 0.118, -0.3));
    this.add(pBoard, new THREE.BoxGeometry(0.2, 0.018, 0.13), chip, V(1.0, 0.118, -0.3));
    this.add(pBoard, new THREE.BoxGeometry(0.06, 0.012, 0.12), gold, V(1.13, 0.105, -0.3));
    this.labelAt(pBoard, V(0.88, 0.13, -0.3), 'SSD', 'long-term memory');
    for (let i = 0; i < 6; i++) this.add(pBoard, new THREE.BoxGeometry(0.07, 0.03, 0.05), chip, V(0.55 + i * 0.09, 0.115, -0.75));
    this.add(pBoard, new THREE.BoxGeometry(0.14, 0.04, 0.1), silver, V(-1.12, 0.12, -0.6));
    this.add(pBoard, new THREE.BoxGeometry(0.14, 0.04, 0.1), silver, V(1.12, 0.12, -0.72));

    /* cooling: copper heat pipe, fins, fan */
    const pCool = this.part('cooling', V(0, 0.42, -0.2)); base.add(pCool);
    const pipe = new THREE.CatmullRomCurve3([V(0.15, 0.17, -0.52), V(-0.2, 0.18, -0.6), V(-0.7, 0.18, -0.8), V(-1.0, 0.18, -0.85)]);
    this.add(pCool, new THREE.TubeGeometry(pipe, 40, 0.028, 10), copper, V(0, 0, 0));
    this.add(pCool, new RoundedBoxGeometry(0.34, 0.02, 0.34, 2, 0.006), copper, V(0.15, 0.165, -0.52));
    for (let i = 0; i < 14; i++) this.add(pCool, new THREE.BoxGeometry(0.008, 0.07, 0.2), copper, V(-1.32 + i * 0.022, 0.16, -0.86), null, { weight: 0.6 });
    const fan = new THREE.Group(); fan.position.set(-0.85, 0.17, -0.55); pCool.add(fan);
    this.add(fan, new THREE.CylinderGeometry(0.25, 0.25, 0.012, 40), plastic, V(0, -0.03, 0));
    const ring = new THREE.TorusGeometry(0.245, 0.012, 8, 48); ring.rotateX(Math.PI / 2);
    this.add(fan, ring, plastic, V(0, 0.0, 0));
    const blades = new THREE.Group(); fan.add(blades); this.blades = blades;
    this.add(blades, new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), plastic, V(0, 0, 0));
    for (let i = 0; i < 11; i++) {
      const b = new THREE.BoxGeometry(0.16, 0.006, 0.045); b.translate(0.14, 0, 0); b.rotateX(0.5); b.rotateY(i / 11 * Math.PI * 2);
      this.add(blades, b, black, V(0, 0, 0));
    }
    this.labelAt(pCool, V(-0.85, 0.2, -0.55), 'Fan', 'keeps it cool');

    /* top case: aluminium deck with keyboard well and glass trackpad */
    const pTop = this.part('top', V(0, 1.0, 0.05), new THREE.Euler(-0.05, 0, 0)); base.add(pTop);
    this.add(pTop, new RoundedBoxGeometry(3.1, 0.06, 2.15, seg, 0.03), alu, V(0, 0.2, 0));
    this.add(pTop, new THREE.BoxGeometry(2.66, 0.004, 1.06), black, V(0, 0.231, -0.32));
    this.add(pTop, new RoundedBoxGeometry(1.25, 0.008, 0.78, 2, 0.003), pad, V(0, 0.231, 0.6));
    this.add(pTop, new THREE.BoxGeometry(2.6, 0.002, 1.0), this.mat({ color: '#000', emissive: '#cfd6ff', emissiveIntensity: 0.18, roughness: 1 }), V(0, 0.234, -0.32), new THREE.Color('#9aa0c0'));

    /* keycaps (each one flies off on its own) */
    const pKeys = this.part('keys', V(0, 1.55, 0.1)); base.add(pKeys);
    const keyGeo = new RoundedBoxGeometry(0.165, 0.032, 0.165, 2, 0.022);
    const keyMat = this.mat({ color: '#121316', roughness: 0.62, metalness: 0 });
    const kr = rng(5), keys = [];
    const rows = [[14, 0], [14, 0], [13, 0.1], [12, 0.18], [11, 0.26]];
    rows.forEach(([n, off], ri) => { for (let i = 0; i < n; i++) keys.push({ x: -1.23 + off + i * 0.19 + (ri > 1 ? 0.05 : 0), z: -0.75 + ri * 0.2, w: 1 }); });
    keys.push({ x: 0, z: 0.25, w: 5.5 });
    [-1.0, -0.8, 0.8, 1.0].forEach((x0) => keys.push({ x: x0, z: 0.25, w: 1 }));
    this.keys = new THREE.InstancedMesh(keyGeo, keyMat, keys.length);
    this.keyData = keys.map((k) => ({ ...k, rx: (kr() - 0.5) * 0.9, rz: (kr() - 0.5) * 0.9, up: 0.2 + kr() * 0.42, dl: kr() * 0.3 }));
    pKeys.add(this.keys);
    this.keyMats = [];
    const m4 = new THREE.Matrix4();
    this.keyData.forEach((k, i) => { m4.compose(new THREE.Vector3(k.x, 0.255, k.z), new THREE.Quaternion(), new THREE.Vector3(k.w, 1, 1)); this.keys.setMatrixAt(i, m4); this.keyMats.push(m4.clone()); });
    this.meshes.push({ mesh: this.keys, color: new THREE.Color('#2a2b30'), instances: this.keyMats });
    this.labelAt(pKeys, V(0, 0.3, -0.35), 'Keyboard', 'input');

    /* lid: hinge at the back, opened 108 degrees */
    const lid = new THREE.Group(); lid.position.set(0, 0.23, -1.06); lid.rotation.x = -1.885; base.add(lid);
    this.lid = lid;
    const pCover = this.part('cover', V(0, 0.42, 0)); lid.add(pCover);
    this.add(pCover, new RoundedBoxGeometry(3.1, 0.045, 2.1, seg, 0.022), alu, V(0, 0.02, 1.05));
    const pPanel = this.part('panel', V(0, -0.62, 0.04)); lid.add(pPanel);
    this.add(pPanel, new RoundedBoxGeometry(3.04, 0.02, 2.04, 2, 0.008), glass, V(0, -0.012, 1.05), new THREE.Color('#15161b'));
    const sc = new THREE.PlaneGeometry(2.86, 1.79); sc.rotateX(Math.PI / 2);
    this.add(pPanel, sc, screen, V(0, -0.0235, 1.08), new THREE.Color(0.35, 0.3, 0.75), { weight: 1.4 });
    this.labelAt(pPanel, V(0, -0.05, 1.08), 'Screen', 'shows you the result');
    this.add(lid, new THREE.CylinderGeometry(0.05, 0.05, 2.6, 16).rotateZ(Math.PI / 2), aluDark, V(0, 0, 0));

    for (const p of this.parts) p.userData.home = p.position.clone();
    this.root.rotation.set(0.0, -0.5, 0);
  }
  labelAt(parent, pos, title, sub) {
    const o = new THREE.Object3D(); o.position.copy(pos); parent.add(o);
    this.labels.push({ o, title, sub });
  }
  samples(N) {
    if (!this._s) { this._s = sampleMeshes(this.meshes, N, this.root, rng(21)); this._s.key = keysFor(this._s, this.dis); }
    return this._s;
  }
  reset() { this.x = 0; this.apply(0); }
  apply(x) {
    this.x = x;
    for (const p of this.parts) {
      const d = p.userData, k = clamp((x - (d.name === 'keys' ? 0.08 : 0)) / 0.92, 0, 1), e = easeInOut(k);
      p.position.copy(d.home).addScaledVector(d.explode, e);
      p.rotation.set(d.rot.x * e, d.rot.y * e, d.rot.z * e);
    }
    if (this.keys) {
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler();
      this.keyData.forEach((k, i) => {
        const e = easeInOut(clamp((x - k.dl * 0.4) / 0.7, 0, 1));
        e3.set(k.rx * e, 0, k.rz * e); q.setFromEuler(e3);
        m.compose(new THREE.Vector3(k.x * (1 + 0.12 * e), 0.255 + k.up * e, k.z * (1 + 0.15 * e)), q, new THREE.Vector3(k.w, 1, 1));
        this.keys.setMatrixAt(i, m);
      });
      this.keys.instanceMatrix.needsUpdate = true;
    }
  }
  /* local time since the laptop finished assembling */
  update(t, dt, local) {
    if (this.blades) this.blades.rotation.y += dt * (6 + 30 * this.x);
    const x = local < 0 ? 0 : local < 1.2 ? 0 : local < 3.4 ? (local - 1.2) / 2.2 : local < 7.6 ? 1 : local < 9.8 ? 1 - (local - 7.6) / 2.2 : 0;
    this.apply(easeInOut(x));
    this.root.rotation.y = -0.42 + Math.sin(t * 0.16) * 0.22;
    this.root.rotation.x = 0.04 * Math.sin(t * 0.23);
    return x;
  }
}
