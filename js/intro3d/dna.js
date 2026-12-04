/* Scene 4 · life: the DNA double helix as most people know it, made of tiny particles.
   Two twisting backbones (sugar and phosphate, with a bead for every phosphate), joined by base pairs like the rungs
   of a twisted ladder: A pairs with T, G pairs with C, each letter in its own colour. Real B-DNA proportions:
   about 10.5 base pairs per turn, with a wide (major) and a narrow (minor) groove. */
import * as THREE from 'three';
import { makeDissolve, rng } from './common.js';
import { Cloud, keysOf, pickSamples, surfaceSamples, evalSurface } from './pcloud.js';

/* colours of the four letters and the backbone */
export const BASE_COL = { A: [0.36, 0.96, 0.52], T: [1.0, 0.4, 0.48], G: [1.0, 0.8, 0.3], C: [0.42, 0.66, 1.0] };
const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
const BACKBONE = [0.78, 0.8, 1.0], PHOSPHATE = [1.0, 0.78, 0.5];

export class DNA {
  constructor(mobile) {
    this.name = 'dna';
    this.root = new THREE.Group();
    this.helix = new THREE.Group(); this.root.add(this.helix); this.anchor = this.helix;
    this.root.rotation.set(0.15, 0, -0.42);
    this.dis = makeDissolve({ dir: new THREE.Vector3(0, 1, 0), ext: 3.4, freq: 2.4 });
    this.mobile = mobile; this.ready = false;
    this.BP = mobile ? 16 : 20; this.rise = 0.3; this.R = 1.0;
    this.radius = Math.hypot(this.BP * this.rise / 2, 1.35) * 1.08;
    this.twist = 2 * Math.PI / 10.5; this.groove = 2.45; this.y0 = -this.BP * this.rise / 2 + this.rise / 2;
    /* labels: one sits on the middle of a rung (it turns with the helix); the other slides along whichever
       backbone is passing the right-hand edge, so its dot is always on a strand */
    this.labels = [];
    const i0 = Math.round(this.BP * 0.68), mid = this.at(i0, 0, this.R * 0.92).lerp(this.at(i0, 1, this.R * 0.92), 0.5);
    this.label(this.helix, mid, 'Base pairs', 'A–T and G–C, the letters of the code', [1, -0.28], 112);
    this.lBack = this.label(this.root, this.at(4, 0, this.R), 'Backbone', 'sugar and phosphate', [1, 0.3], 40);
    this.bk = null;
  }
  at(t, s, rad) { const a = t * this.twist + s * this.groove; return new THREE.Vector3(Math.cos(a) * rad, this.y0 + t * this.rise + (s ? 0.04 : -0.04), Math.sin(a) * rad); }
  label(parent, pos, title, sub, dir, dist) { const o = new THREE.Object3D(); o.position.copy(pos); parent.add(o); this.labels.push({ o, title, sub, dir, dist }); return o; }
  /* the heavy part: shapes and their particles (run once, in the background) */
  build() {
    if (this.ready) return;
    const mobile = this.mobile, r = rng(31);
    const BP = this.BP, R = this.R, at = (t, s, rad) => this.at(t, s, rad);
    const meshes = [];
    /* two backbones: smooth tubes following the helix */
    for (let s = 0; s < 2; s++) {
      const pts = [];
      for (let k = 0; k <= (BP + 0.4) * 12; k++) pts.push(at(-0.7 + k / 12, s, R));
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), BP * 24, 0.075, mobile ? 8 : 10, false);
      meshes.push({ mesh: new THREE.Mesh(tube), col: BACKBONE, kind: 1, weight: 1.0 });
    }
    /* a bead for every phosphate */
    const bead = new THREE.SphereGeometry(0.13, 14, 10), beadM = [];
    for (let i = 0; i < BP; i++) for (let s = 0; s < 2; s++) beadM.push(new THREE.Matrix4().makeTranslation(at(i, s, R * 1.02)));
    meshes.push({ mesh: new THREE.Mesh(bead), col: PHOSPHATE, kind: 1, weight: 1.25, instances: beadM });
    /* base pairs: two half-rungs per step, a small gap in the middle for the hydrogen bonds */
    const rung = new THREE.CylinderGeometry(0.062, 0.062, 1, 12, 1, false), halves = { A: [], T: [], G: [], C: [] }, bonds = [];
    const up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    this.seq = [];
    for (let i = 0; i < BP; i++) {
      const b1 = 'ATGC'[Math.floor(r() * 4)], b2 = PAIR[b1];
      this.seq.push(b1 + b2);
      const p1 = at(i, 0, R * 0.92), p2 = at(i, 1, R * 0.92), mid = p1.clone().lerp(p2, 0.5), d = p2.clone().sub(p1), L = d.length();
      d.normalize(); q.setFromUnitVectors(up, d);
      const half = L / 2 - 0.05;
      [[p1, b1, 1], [p2, b2, -1]].forEach(([p, b, sg]) => {
        const c = p.clone().addScaledVector(d, sg * half / 2);
        halves[b].push(new THREE.Matrix4().compose(c, q, new THREE.Vector3(1, half, 1)));
      });
      const nb = b1 === 'G' || b1 === 'C' ? 3 : 2;
      for (let k = 0; k < nb; k++) {
        const side = new THREE.Vector3().crossVectors(d, up).normalize();
        bonds.push(new THREE.Matrix4().makeTranslation(mid.clone().addScaledVector(side, (k - (nb - 1) / 2) * 0.07)));
      }
    }
    for (const b of 'ATGC') if (halves[b].length) meshes.push({ mesh: new THREE.Mesh(rung), col: BASE_COL[b], kind: 1, weight: 1.7, instances: halves[b] });
    meshes.push({ mesh: new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 4)), col: [1, 1, 1], kind: 0, weight: 4, instances: bonds });
    /* spread the particles over all of it */
    const holder = new THREE.Group();
    meshes.forEach((m) => holder.add(m.mesh));
    const N = mobile ? 30000 : 72000;
    const S = surfaceSamples(meshes, N, holder, rng(77));
    const pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3);
    evalSurface(S, holder, pos, nrm);
    meshes.forEach((m) => m.mesh.geometry.dispose());
    this.src = { pos, col: S.col, key: keysOf(pos, this.dis) };
    this.cloud = new Cloud({ pos, nrm, col: S.col, kind: S.kind, key: this.src.key }, { size: 0.0145, back: 0.4, edgeCol: [0.5, 1.0, 0.75], jitter: 0.001, seed: 11, maxPx: 5 });
    this.helix.add(this.cloud.points);
    this.ready = true;
  }
  samples(N) { return pickSamples(N, this.src, rng(17), (j, c) => { c[0] = this.src.col[j * 3] * 0.85; c[1] = this.src.col[j * 3 + 1] * 0.85; c[2] = this.src.col[j * 3 + 2] * 0.85; }); }
  setDissolve(v) { if (this.cloud) this.cloud.u.uDissolve.value = v; }
  reset() { this.bk = null; }
  update(t, dt) {
    if (this.cloud) this.cloud.u.uTime.value = t;
    this.helix.rotation.y += dt * 0.32;
    /* the backbone label: the strand point that faces right (a little toward us) right now.
       Pick the strand and turn once per visit, low on the helix, then let it glide up as the helix turns. */
    const psi = 0.35, th = this.helix.rotation.y, tw = this.twist, lo = this.mobile ? 1.5 : 2.5;
    if (!this.bk) {
      let best = null;
      for (let s = 0; s < 2; s++) {
        const base = th + psi - s * this.groove, k = Math.ceil((lo * tw - base) / (2 * Math.PI)), t = (base + 2 * Math.PI * k) / tw;
        if (!best || t < best.t) best = { s, k, t };
      }
      this.bk = best;
    }
    const t1 = (th + psi - this.bk.s * this.groove + 2 * Math.PI * this.bk.k) / tw;
    this.lBack.position.set(Math.cos(psi) * this.R * 1.04, this.y0 + t1 * this.rise + (this.bk.s ? 0.04 : -0.04), Math.sin(psi) * this.R * 1.04);
  }
}
