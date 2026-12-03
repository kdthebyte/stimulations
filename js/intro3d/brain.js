/* Scene 5 · you: living nerve cells (neurons) made of tiny particles, with branching dendrites and long axons.
   Electrical signals race along the branches as bright sparks of light. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeDissolve, rng } from './common.js';
import { Cloud, surfaceSamples, evalSurface, keysOf, pickSamples } from './pcloud.js';

/* a tube whose radius shrinks along the curve; carries the distance from the cell body for the signals */
function taperTube(curve, segs, r0, r1, arc0, arcLen, radial) {
  const pts = curve.getSpacedPoints(segs), frames = curve.computeFrenetFrames(segs, false);
  const pos = [], nor = [], arc = [], idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, rad = r0 + (r1 - r0) * Math.pow(t, 0.8);
    const P = pts[i], N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = j / radial * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a);
      const nx = cx * N.x + sx * B.x, ny = cx * N.y + sx * B.y, nz = cx * N.z + sx * B.z;
      pos.push(P.x + nx * rad, P.y + ny * rad, P.z + nz * rad); nor.push(nx, ny, nz); arc.push(arc0 + t * arcLen);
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

export class Brain {
  constructor(mobile) {
    this.name = 'brain';
    this.root = new THREE.Group();
    this.anchor = this.root;
    this.radius = 2.5;
    this.dis = makeDissolve({ dir: new THREE.Vector3(-1, 0.3, 0.2), ext: 2.6, freq: 2.2 });
    this.mobile = mobile; this.ready = false;
    this.root.rotation.set(0.1, 0, 0.05);
  }
  /* the heavy part: growing the cells and covering them with particles (run once, in the background) */
  build() {
    if (this.ready) return;
    const mobile = this.mobile;
    const r = rng(101);
    const tubes = [], somas = [];
    const radial = mobile ? 6 : 8;
    const cells = [];
    const n = mobile ? 6 : 8;
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + r() * 0.5, rad = 0.9 + r() * 1.2;
      cells.push(new THREE.Vector3(Math.cos(a) * rad, (r() - 0.5) * 1.9, Math.sin(a) * rad * 0.8 + (r() - 0.5) * 0.6));
    }
    this.cells = cells;
    const v = (x, y, z) => new THREE.Vector3(x, y, z);
    const randDir = () => v(r.gauss(), r.gauss(), r.gauss()).normalize();
    const branch = (start, dir, len, r0, depth, arc0) => {
      const pts = [start.clone()];
      let p = start.clone(), d = dir.clone();
      const steps = 4;
      for (let k = 0; k < steps; k++) { d.add(randDir().multiplyScalar(0.45)).normalize(); p = p.clone().addScaledVector(d, len / steps); pts.push(p); }
      const curve = new THREE.CatmullRomCurve3(pts);
      const r1 = Math.max(0.006, r0 * 0.45);
      tubes.push(taperTube(curve, depth > 0 ? 18 : 12, r0, r1, arc0, len, radial));
      if (depth > 0) {
        const kids = 2 + (r() < 0.4 ? 1 : 0);
        for (let c = 0; c < kids; c++) {
          const t = 0.45 + r() * 0.5, at = curve.getPoint(t), tan = curve.getTangent(t);
          branch(at, tan.clone().add(randDir().multiplyScalar(0.9)).normalize(), len * (0.5 + r() * 0.25), r0 * 0.55, depth - 1, arc0 + len * t);
        }
      }
    };
    cells.forEach((c, i) => {
      const dendrites = 5 + Math.floor(r() * 3);
      for (let k = 0; k < dendrites; k++) branch(c, randDir(), 0.45 + r() * 0.35, 0.05, 2, 0);
      /* the axon: a long cable toward a neighbouring cell */
      const target = cells[(i + 1 + Math.floor(r() * 2)) % n];
      const mid = c.clone().lerp(target, 0.5).add(randDir().multiplyScalar(0.5));
      const ax = new THREE.CatmullRomCurve3([c.clone(), c.clone().lerp(mid, 0.5).add(randDir().multiplyScalar(0.15)), mid, mid.clone().lerp(target, 0.7)]);
      const L = ax.getLength();
      tubes.push(taperTube(ax, 48, 0.035, 0.018, 0, L, radial));
      const end = ax.getPoint(1), et = ax.getTangent(1);
      for (let k = 0; k < 4; k++) branch(end, et.clone().add(randDir()).normalize(), 0.22 + r() * 0.15, 0.016, 0, L);
      /* the cell body */
      const sg = new THREE.IcosahedronGeometry(0.17 + r() * 0.05, mobile ? 3 : 4);
      const pa = sg.attributes.position, tv = new THREE.Vector3();
      for (let q = 0; q < pa.count; q++) { tv.fromBufferAttribute(pa, q); const s = 1 + 0.07 * Math.sin(tv.x * 9 + i) * Math.cos(tv.y * 7) + 0.05 * Math.sin(tv.z * 11 + i); tv.multiplyScalar(s); tv.y *= 1.3; pa.setXYZ(q, tv.x, tv.y, tv.z); }
      sg.computeVertexNormals(); sg.translate(c.x, c.y, c.z);
      const arc = new Float32Array(pa.count); sg.setAttribute('aArc', new THREE.BufferAttribute(arc, 1));
      somas.push(sg);
    });
    const tg = mergeGeometries(tubes, false), sgm = mergeGeometries(somas, false);
    /* the shapes are never drawn: particles are spread over them (branches get the travelling signals) */
    const tubeMesh = new THREE.Mesh(tg), somaMesh = new THREE.Mesh(sgm), holder = new THREE.Group();
    holder.add(tubeMesh, somaMesh);
    const N = mobile ? 30000 : 70000;
    const S = surfaceSamples([
      { mesh: tubeMesh, col: [0.52, 0.58, 1.0], kind: 5, arcAttr: 'aArc', weight: 1.6 },
      { mesh: somaMesh, col: [0.86, 0.74, 1.0], kind: 1, weight: 1.0 }
    ], N, holder, rng(55));
    const pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3);
    evalSurface(S, holder, pos, nrm);
    tg.dispose(); sgm.dispose();
    this.src = { pos, col: S.col, key: keysOf(pos, this.dis) };
    this.cloud = new Cloud({ pos, nrm, col: S.col, kind: S.kind, arc: S.arc, key: this.src.key },
      { size: 0.0135, back: 0.45, edgeCol: [0.7, 0.55, 1.0], pulseFreq: 0.9, pulseSpeed: 0.55, jitter: 0.0015, seed: 23, maxPx: 5 });
    this.root.add(this.cloud.points);
    this.ready = true;
  }
  samples(N) {
    if (!this._s) this._s = pickSamples(N, this.src, rng(56), (j, c) => { c[0] = this.src.col[j * 3] * 0.85; c[1] = this.src.col[j * 3 + 1] * 0.85; c[2] = this.src.col[j * 3 + 2] * 0.85; });
    return this._s;
  }
  setDissolve(v) { if (this.cloud) this.cloud.u.uDissolve.value = v; }
  reset() {}
  update(t, dt) { if (this.cloud) this.cloud.u.uTime.value = t; this.root.rotation.y += dt * 0.08; }
}
