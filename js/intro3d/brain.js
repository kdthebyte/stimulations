/* Scene 5 · you: living nerve cells (neurons) with branching dendrites and long axons.
   Tiny electrical signals race along the branches and spark where one cell meets the next. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeDissolve, addDissolve, sampleMeshes, keysFor, rng, NOISE_GLSL } from './common.js';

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
    this.dis = makeDissolve({ dir: new THREE.Vector3(-1, 0.3, 0.2), ext: 2.6, freq: 2.2, edge: new THREE.Color(0.7, 0.55, 1.0) });
    this.u = { uTime: { value: 0 } };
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
    const tissue = (base, glow) => {
      const m = new THREE.MeshPhysicalMaterial({ color: base, roughness: 0.4, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.8, sheenColor: new THREE.Color('#9fb4ff'), emissive: glow, emissiveIntensity: 0.3 });
      m.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = this.u.uTime;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aArc; varying float vArc;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvArc = aArc;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vArc;')
          .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            float w = fract(vArc * 0.9 - uTime * 0.55);
            float pulse = smoothstep(0.86, 0.985, w) * (1.0 - smoothstep(0.985, 1.0, w));
            totalEmissiveRadiance += vec3(1.0, 0.82, 0.55) * pulse * 5.0;`);
      };
      m.customProgramCacheKey = () => 'neuron';
      addDissolve(m, this.dis);
      return m;
    };
    this.tubeMesh = new THREE.Mesh(tg, tissue('#878bc9', '#1c1f5a'));
    const somaMat = new THREE.MeshPhysicalMaterial({ color: '#a99ddd', roughness: 0.4, clearcoat: 0.3, sheen: 0.6, sheenColor: new THREE.Color('#d8c8ff'), emissive: '#5844d8', emissiveIntensity: 0.25 });
    addDissolve(somaMat, this.dis);
    this.somaMesh = new THREE.Mesh(sgm, somaMat);
    this.root.add(this.tubeMesh, this.somaMesh);
    this.root.rotation.set(0.1, 0, 0.05);
  }
  samples(N) {
    if (!this._s) {
      this._s = sampleMeshes([{ mesh: this.tubeMesh, color: new THREE.Color(0.55, 0.6, 1.3) }, { mesh: this.somaMesh, color: new THREE.Color(1.1, 0.95, 1.6), weight: 2.5 }], N, this.root, rng(55));
      this._s.key = keysFor(this._s, this.dis);
    }
    return this._s;
  }
  reset() {}
  update(t, dt) { this.u.uTime.value = t; this.root.rotation.y += dt * 0.08; }
}
export { NOISE_GLSL };
