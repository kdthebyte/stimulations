/* Scene 5 · you: one nerve cell (neuron) drawn the way a biology book shows it, made of tiny particles.
   Dendrites catch signals and pass them to the cell body (with its nucleus). The axon, wrapped in myelin with small
   gaps between the wraps, carries the signal away to the axon terminals, which hand it on to the next cell.
   Bright sparks travel that whole way: from the dendrite tips, through the cell body, along the axon, to the terminals. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeDissolve, rng } from './common.js';
import { Cloud, surfaceSamples, evalSurface, keysOf, pickSamples } from './pcloud.js';

/* a tube along a curve whose radius is rad(t); aArc holds how far along the signal's path each ring is (arcAt(t)) */
function profileTube(curve, segs, rad, arcAt, radial) {
  const pts = curve.getSpacedPoints(segs), frames = curve.computeFrenetFrames(segs, false);
  const pos = [], nor = [], arc = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, R = rad(t), A = arcAt(t);
    const P = pts[i], N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a);
      const nx = cx * N.x + sx * B.x, ny = cx * N.y + sx * B.y, nz = cx * N.z + sx * B.z;
      pos.push(P.x + nx * R, P.y + ny * R, P.z + nz * R); nor.push(nx, ny, nz); arc.push(A);
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('aArc', new THREE.Float32BufferAttribute(arc, 1));
  g.setIndex(idx);
  return g;
}
/* a round blob (cell body, nucleus, terminal knob) carrying one arc value */
function blob(r, detail, centre, arcV, shape) {
  const g = new THREE.IcosahedronGeometry(r, detail), pa = g.attributes.position, v = new THREE.Vector3();
  if (shape) for (let q = 0; q < pa.count; q++) { v.fromBufferAttribute(pa, q); shape(v); pa.setXYZ(q, v.x, v.y, v.z); }
  g.deleteAttribute('uv'); g.computeVertexNormals(); g.translate(centre.x, centre.y, centre.z);
  g.setAttribute('aArc', new THREE.BufferAttribute(new Float32Array(pa.count).fill(arcV), 1));
  return g;
}

export class Brain {
  constructor(mobile) {
    this.name = 'brain';
    this.root = new THREE.Group();
    this.anchor = this.root;
    this.radius = 2.55;
    this.dis = makeDissolve({ dir: new THREE.Vector3(-1, 0.3, 0.2), ext: 2.6, freq: 2.2 });
    this.mobile = mobile; this.ready = false;
    this.root.rotation.set(0.12, 0, 0.02);
    this.labels = [];
    const lab = (title, sub, dir, dist) => { const o = new THREE.Object3D(); this.root.add(o); this.labels.push({ o, title, sub, dir, dist }); return o; };
    this.lDend = lab('Dendrites', 'catch signals from other cells', [-0.3, 1], 52);
    this.lSoma = lab('Cell body', 'its nucleus runs the cell', [0.3, -1], 98);
    this.lAxon = lab('Axon', 'carries the signal away', [-0.2, 1], 40);
    this.lMyel = lab('Myelin', 'insulation that speeds it up', [0.25, -1], 40);
    this.lTerm = lab('Axon terminals', 'pass it on to the next cell', [0.2, 1], 42);
  }
  /* the heavy part: growing the cell and covering it with particles (run once, in the background) */
  build() {
    if (this.ready) return;
    const mobile = this.mobile, r = rng(101), radial = mobile ? 7 : 9;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const randDir = () => V(r.gauss(), r.gauss(), r.gauss()).normalize();
    const C = V(-1.3, 0.34, 0);          /* the cell body */
    const DM = 1.3;                       /* signals start at the dendrite tips and reach the cell body at this arc */
    const dend = [], axon = [], myel = [], term = [], soma = [], nuc = [], knobs = [];

    /* dendrites: branching, tapering trees; arc grows toward the cell body so the sparks run inward */
    const branch = (start, dir, len, r0, depth, s0, lag) => {
      const pts = [start.clone()]; let p = start.clone(); const d = dir.clone();
      for (let k = 0; k < 4; k++) { d.add(randDir().multiplyScalar(0.36)).normalize(); p = p.clone().addScaledVector(d, len / 4); pts.push(p); }
      const curve = new THREE.CatmullRomCurve3(pts), r1 = Math.max(0.007, r0 * 0.42);
      dend.push(profileTube(curve, depth > 0 ? 18 : 12, (t) => r0 + (r1 - r0) * Math.pow(t, 0.8), (t) => DM - lag - (s0 + t * len), radial));
      if (depth > 0) {
        const kids = 2 + (r() < 0.45 ? 1 : 0);
        for (let c = 0; c < kids; c++) {
          const t = 0.4 + r() * 0.5;
          branch(curve.getPointAt(t), curve.getTangentAt(t).add(randDir().multiplyScalar(0.85)).normalize(), len * (0.5 + r() * 0.25), r0 * 0.55, depth - 1, s0 + len * t, lag);
        }
      }
      return curve;
    };
    const nD = 7;
    for (let k = 0; k < nD; k++) {
      const a = (78 + k * (204 / (nD - 1)) + (r() - 0.5) * 14) * Math.PI / 180;
      const dir = V(Math.cos(a), Math.sin(a) * 0.92, (r() - 0.5) * 0.8).normalize();
      const cv = branch(C.clone().addScaledVector(dir, 0.24), dir, 0.58 + r() * 0.28, 0.075, 2, 0, (k * 0.37) % 1 * 1.4);
      if (k === 5) this.lDend.position.copy(cv.getPointAt(0.62));
    }

    /* cell body: a soft, slightly pear-shaped blob that narrows into the axon hillock, with the nucleus inside */
    soma.push(blob(0.31, mobile ? 3 : 4, C, DM, (v) => {
      const s = 1 + 0.05 * Math.sin(v.x * 13) * Math.cos(v.y * 11) + 0.04 * Math.sin(v.z * 15);
      v.multiplyScalar(s); v.z *= 0.86; if (v.x > 0) v.x *= 1.22;
    }));
    nuc.push(blob(0.12, 3, C.clone().add(V(-0.04, 0.03, 0.09)), DM));
    this.lSoma.position.copy(C).add(V(-0.06, 0.29, 0.05));

    /* axon hillock and axon: one long cable that wanders gently down to the right */
    const hill = new THREE.CatmullRomCurve3([C.clone().add(V(0.12, -0.01, 0)), C.clone().add(V(0.36, -0.05, 0)), C.clone().add(V(0.6, -0.1, 0.01))]);
    axon.push(profileTube(hill, 12, (t) => 0.13 + (0.045 - 0.13) * Math.pow(t, 0.7), (t) => DM + t * 0.35, radial));
    const ax = new THREE.CatmullRomCurve3([C.clone().add(V(0.58, -0.1, 0.01)), V(-0.1, 0.12, 0.08), V(0.65, -0.08, -0.05), V(1.42, -0.3, 0.05), V(2.02, -0.44, 0)]);
    const L = ax.getLength(), a0 = DM + 0.35;
    axon.push(profileTube(ax, mobile ? 70 : 110, () => 0.043, (t) => a0 + t * L, radial));

    /* myelin: five sausage-shaped wraps, with bare gaps (nodes) between them */
    const u0 = 0.07, u1 = 0.93, gap = 0.034, nM = 5, segU = (u1 - u0 - gap * (nM - 1)) / nM;
    for (let m = 0; m < nM; m++) {
      const s = u0 + m * (segU + gap), e = s + segU, pts = [];
      for (let k = 0; k <= 8; k++) pts.push(ax.getPointAt(s + (e - s) * k / 8));
      const sub = new THREE.CatmullRomCurve3(pts);
      myel.push(profileTube(sub, 26, (t) => 0.098 * (0.42 + 0.58 * Math.pow(Math.sin(Math.PI * t), 0.32)), (t) => a0 + (s + (e - s) * t) * L, radial + 3));
      if (m === 2) { const q = ax.getPointAt((s + e) / 2), up = V(0, 1, 0); this.lMyel.position.copy(q).addScaledVector(up, 0.09); }
      if (m === 0) this.lAxon.position.copy(ax.getPointAt(e + gap / 2));
    }

    /* axon terminals: short branches ending in round knobs, where the signal jumps to the next cell */
    const end = ax.getPointAt(1), et = ax.getTangentAt(1), aE = a0 + L;
    for (let k = 0; k < 5; k++) {
      const len = 0.28 + r() * 0.16, d = et.clone().add(V(0, (k - 2) * 0.42, (r() - 0.5) * 0.7)).normalize();
      const pts = [end.clone()]; let p = end.clone();
      for (let s = 0; s < 3; s++) { d.add(randDir().multiplyScalar(0.3)).normalize(); p = p.clone().addScaledVector(d, len / 3); pts.push(p); }
      const cv = new THREE.CatmullRomCurve3(pts);
      term.push(profileTube(cv, 12, (t) => 0.032 - 0.016 * t, (t) => aE + t * len, radial));
      const tip = cv.getPointAt(1);
      knobs.push(blob(0.048, 2, tip.clone().addScaledVector(cv.getTangentAt(1), 0.03), aE + len + 0.02));
      if (k === 1) this.lTerm.position.copy(tip);
    }

    /* the shapes are never drawn: particles are spread over them (the cable parts carry the travelling signals) */
    const holder = new THREE.Group(), mk = (list) => { const m = new THREE.Mesh(mergeGeometries(list, false)); holder.add(m); return m; };
    const mDend = mk(dend), mAxon = mk(axon), mMyel = mk(myel), mTerm = mk(term), mSoma = mk(soma), mNuc = mk(nuc), mKnob = mk(knobs);
    const N = mobile ? 34000 : 82000;
    const S = surfaceSamples([
      { mesh: mDend, col: [0.5, 0.58, 1.0], kind: 5, arcAttr: 'aArc', weight: 1.55 },
      { mesh: mAxon, col: [0.5, 0.62, 1.0], kind: 5, arcAttr: 'aArc', weight: 1.7 },
      { mesh: mMyel, col: [1.0, 0.86, 0.6], kind: 5, arcAttr: 'aArc', weight: 0.95 },
      { mesh: mTerm, col: [0.56, 0.78, 1.0], kind: 5, arcAttr: 'aArc', weight: 1.8 },
      { mesh: mKnob, col: [0.62, 0.94, 1.0], kind: 5, arcAttr: 'aArc', weight: 1.5 },
      { mesh: mSoma, col: [0.84, 0.72, 1.0], kind: 1, weight: 1.15 },
      { mesh: mNuc, col: [1.0, 0.52, 0.82], kind: 0, weight: 2.4 }
    ], N, holder, rng(55));
    const pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3);
    evalSurface(S, holder, pos, nrm);
    holder.children.forEach((m) => m.geometry.dispose());
    this.src = { pos, col: S.col, key: keysOf(pos, this.dis) };
    this.cloud = new Cloud({ pos, nrm, col: S.col, kind: S.kind, arc: S.arc, key: this.src.key },
      { size: 0.0128, back: 0.4, edgeCol: [0.7, 0.55, 1.0], pulseFreq: 0.62, pulseSpeed: 0.62, pulseGain: 1.15, jitter: 0.0012, seed: 23, maxPx: 5 });
    this.root.add(this.cloud.points);
    this.ready = true;
  }
  samples(N) {
    if (!this._s) this._s = pickSamples(N, this.src, rng(56), (j, c) => { c[0] = this.src.col[j * 3] * 0.85; c[1] = this.src.col[j * 3 + 1] * 0.85; c[2] = this.src.col[j * 3 + 2] * 0.85; });
    return this._s;
  }
  setDissolve(v) { if (this.cloud) this.cloud.u.uDissolve.value = v; }
  reset() { this.root.rotation.y = 0; }
  /* a gentle sway (not a full turn), so the cell keeps the textbook view that makes it easy to read */
  update(t, dt) { if (this.cloud) this.cloud.u.uTime.value = t; this.root.rotation.y = Math.sin(t * 0.22) * 0.32; }
}
