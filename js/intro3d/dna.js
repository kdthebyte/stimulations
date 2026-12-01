/* Scene 4 · life: a DNA double helix built atom by atom (glossy spheres in the usual chemistry colours:
   carbon grey, oxygen red, nitrogen blue, phosphorus orange), with major and minor grooves like real B-DNA. */
import * as THREE from 'three';
import { makeDissolve, addDissolve, keysFor, rng } from './common.js';

const EL = {
  C: { r: 0.15, c: '#8c8f96' }, O: { r: 0.14, c: '#e0453a' }, N: { r: 0.145, c: '#3d6df2' }, P: { r: 0.19, c: '#f08c1e' }, H: { r: 0.09, c: '#e8e8ee' }
};

export class DNA {
  constructor(mobile) {
    this.name = 'dna';
    this.root = new THREE.Group();
    this.helix = new THREE.Group(); this.root.add(this.helix); this.anchor = this.helix;
    this.root.rotation.set(0.15, 0, -0.42);
    this.dis = makeDissolve({ dir: new THREE.Vector3(0, 1, 0), ext: 3.4, freq: 2.4, edge: new THREE.Color(0.5, 1.0, 0.75) });
    const atoms = [];
    const r = rng(31);
    const BP = mobile ? 16 : 20, rise = 0.3, twist = 2 * Math.PI / 10.5, R = 1.0, groove = 2.45;
    this.radius = Math.hypot(BP * rise / 2, 1.35) * 1.08;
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
    const geo = new THREE.SphereGeometry(1, mobile ? 18 : 28, mobile ? 12 : 18);
    const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.26, metalness: 0.0, clearcoat: 0.7, clearcoatRoughness: 0.12, sheen: 0.2, sheenColor: new THREE.Color('#ffffff') });
    addDissolve(mat, this.dis);
    this.mesh = new THREE.InstancedMesh(geo, mat, atoms.length);
    const m = new THREE.Matrix4(), col = new THREE.Color();
    this.mats = [];
    atoms.forEach((a, i) => {
      const e = EL[a.el];
      m.compose(a.p, new THREE.Quaternion(), new THREE.Vector3(e.r, e.r, e.r));
      this.mesh.setMatrixAt(i, m); this.mats.push(m.clone());
      this.mesh.setColorAt(i, col.set(e.c));
    });
    this.helix.add(this.mesh);
  }
  samples(N) {
    const out = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3) };
    const r = rng(17), v = new THREE.Vector3(), c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const a = this.atoms[Math.floor(r() * this.atoms.length)], e = EL[a.el];
      const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      v.set(Math.cos(th) * s, u, Math.sin(th) * s).multiplyScalar(e.r).add(a.p);
      v.toArray(out.pos, i * 3);
      c.set(e.c); out.col[i * 3] = c.r * 1.3; out.col[i * 3 + 1] = c.g * 1.3; out.col[i * 3 + 2] = c.b * 1.3;
    }
    out.key = keysFor(out, this.dis);
    return out;
  }
  reset() {}
  update(t, dt) { this.helix.rotation.y += dt * 0.32; }
}
