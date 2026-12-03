/* Scene 4 · life: a DNA double helix built atom by atom, every atom a tiny ball of particles in the usual chemistry colours
   (carbon grey, oxygen red, nitrogen blue, phosphorus orange), with major and minor grooves like real B-DNA. */
import * as THREE from 'three';
import { makeDissolve, rng } from './common.js';
import { Cloud, keysOf, pickSamples } from './pcloud.js';

const EL = {
  C: { r: 0.15, c: [0.66, 0.69, 0.76] }, O: { r: 0.14, c: [1.0, 0.36, 0.3] }, N: { r: 0.145, c: [0.38, 0.56, 1.0] }, P: { r: 0.19, c: [1.0, 0.62, 0.22] }, H: { r: 0.09, c: [0.93, 0.93, 0.98] }
};

export class DNA {
  constructor(mobile) {
    this.name = 'dna';
    this.root = new THREE.Group();
    this.helix = new THREE.Group(); this.root.add(this.helix); this.anchor = this.helix;
    this.root.rotation.set(0.15, 0, -0.42);
    this.dis = makeDissolve({ dir: new THREE.Vector3(0, 1, 0), ext: 3.4, freq: 2.4 });
    this.mobile = mobile; this.ready = false;
    this.radius = Math.hypot((mobile ? 16 : 20) * 0.3 / 2, 1.35) * 1.08;
  }
  /* the heavy part: atoms and their particles (run once, in the background) */
  build() {
    if (this.ready) return;
    const mobile = this.mobile;
    const atoms = [];
    const r = rng(31);
    const BP = mobile ? 16 : 20, rise = 0.3, twist = 2 * Math.PI / 10.5, R = 1.0, groove = 2.45;
    const y0 = -BP * rise / 2;
    const push = (el, x, y, z) => atoms.push({ el, p: new THREE.Vector3(x, y, z) });
    const cyl = (rad, th, y) => new THREE.Vector3(Math.cos(th) * rad, y, Math.sin(th) * rad);
    for (let i = 0; i < BP; i++) {
      const th = i * twist, y = y0 + i * rise;
      const purine1 = r() < 0.5;
      for (let s = 0; s < 2; s++) {
        const a = th + s * groove, yy = y + (s ? 0.04 : -0.04);
        /* phosphate */
        const P = cyl(R, a, yy); push('P', P.x, P.y, P.z);
        const O1 = cyl(R + 0.2, a + 0.1, yy + 0.08), O2 = cyl(R + 0.2, a - 0.1, yy - 0.08);
        push('O', O1.x, O1.y, O1.z); push('O', O2.x, O2.y, O2.z);
        const O3 = cyl(R - 0.05, a + 0.2 * (s ? -1 : 1), yy + 0.14 * (s ? -1 : 1)); push('O', O3.x, O3.y, O3.z);
        /* sugar ring */
        const sc = cyl(R - 0.3, a + 0.16 * (s ? -1 : 1), yy);
        for (let k = 0; k < 5; k++) {
          const q = k / 5 * Math.PI * 2, rad = 0.17;
          const off = new THREE.Vector3(Math.cos(q) * rad, Math.sin(q) * rad * 0.8, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), -a);
          const pp = sc.clone().add(off); push(k === 2 ? 'O' : 'C', pp.x, pp.y, pp.z);
        }
      }
      /* the base pair: two flat rings meeting near the axis, joined by hydrogen bonds */
      const s1 = cyl(R - 0.42, th + 0.16, y), s2 = cyl(R - 0.42, th + groove - 0.16, y);
      const mid = s1.clone().lerp(s2, 0.5), dir = s2.clone().sub(s1).normalize(), nrm = new THREE.Vector3(0, 1, 0), side = new THREE.Vector3().crossVectors(dir, nrm);
      const ring = (center, n, rad, rot) => {
        for (let k = 0; k < n; k++) {
          const q = k / n * Math.PI * 2 + rot;
          const pp = center.clone().addScaledVector(dir, Math.cos(q) * rad).addScaledVector(side, Math.sin(q) * rad);
          push(k % 3 === 1 ? 'N' : 'C', pp.x, pp.y, pp.z);
        }
      };
      const big1 = purine1;
      const c1 = s1.clone().lerp(mid, big1 ? 0.45 : 0.55), c2 = s2.clone().lerp(mid, big1 ? 0.55 : 0.45);
      ring(c1, 6, 0.2, 0.3); ring(c2, 6, 0.2, 0.9);
      const extra = big1 ? s1.clone().lerp(mid, 0.1) : s2.clone().lerp(mid, 0.1);
      ring(extra, 5, 0.16, 0.2);
      const o1 = c1.clone().addScaledVector(side, 0.3), o2 = c2.clone().addScaledVector(side, -0.3);
      push('O', o1.x, o1.y, o1.z); push('O', o2.x, o2.y, o2.z);
      for (let k = 0; k < 3; k++) { const hp = mid.clone().addScaledVector(side, (k - 1) * 0.16); push('H', hp.x, hp.y, hp.z); }
    }
    this.atoms = atoms;
    /* particles on every atom's surface, more on bigger atoms */
    const N = mobile ? 26000 : 60000;
    let total = 0; const cum = atoms.map((at) => (total += EL[at.el].r * EL[at.el].r));
    const pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3), col = new Float32Array(N * 3), v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const x = r() * total; let lo = 0, hi = atoms.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < x) lo = mid + 1; else hi = mid; }
      const at = atoms[lo], e = EL[at.el];
      const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      v.set(Math.cos(th) * s, u, Math.sin(th) * s);
      v.toArray(nrm, i * 3);
      v.multiplyScalar(e.r).add(at.p).toArray(pos, i * 3);
      col[i * 3] = e.c[0]; col[i * 3 + 1] = e.c[1]; col[i * 3 + 2] = e.c[2];
    }
    this.src = { pos, col, key: keysOf(pos, this.dis) };
    this.cloud = new Cloud({ pos, nrm, col, kind: 1, key: this.src.key }, { size: 0.02, back: 0.3, edgeCol: [0.5, 1.0, 0.75], jitter: 0.002, seed: 11, maxPx: 5 });
    this.helix.add(this.cloud.points);
    this.ready = true;
  }
  samples(N) { return pickSamples(N, this.src, rng(17), (j, c) => { c[0] = this.src.col[j * 3] * 0.85; c[1] = this.src.col[j * 3 + 1] * 0.85; c[2] = this.src.col[j * 3 + 2] * 0.85; }); }
  setDissolve(v) { if (this.cloud) this.cloud.u.uDissolve.value = v; }
  reset() {}
  update(t, dt) { if (this.cloud) this.cloud.u.uTime.value = t; this.helix.rotation.y += dt * 0.32; }
}
