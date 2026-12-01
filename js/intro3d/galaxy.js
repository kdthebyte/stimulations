/* Scene 2 · a spiral galaxy of real-looking stars: warm old stars in the bulge, blue young stars along the arms,
   pink star-forming clouds, dark dust lanes, and stars near the centre turning faster than the ones far out. */
import * as THREE from 'three';
import { NOISE_GLSL, dnoise, rng, clamp, glowTexture } from './common.js';

const R = 3.0;
const GKEY_GLSL = NOISE_GLSL + /* glsl */`
float gKey(vec3 p){ return clamp(1.0 - length(p.xz) / ${R.toFixed(1)}, 0.0, 1.0) * 0.72 + dnz(p * 2.2) * 0.28; }
`;
function gKey(x, y, z) { return clamp(1 - Math.hypot(x, z) / R, 0, 1) * 0.72 + dnoise(x * 2.2, y * 2.2, z * 2.2) * 0.28; }

export class Galaxy {
  constructor(count) {
    this.name = 'galaxy';
    this.root = new THREE.Group();
    this.tilt = new THREE.Group(); this.root.add(this.tilt); this.anchor = this.tilt;
    this.tilt.rotation.set(0.52, 0, 0.18);
    this.radius = 3.0;
    this.u = { uDissolve: { value: -0.06 }, uSpin: { value: 0 }, uScale: { value: 800 }, uPR: { value: 1 } };
    this.dis = { u: this.u };
    const r = rng(42);
    const n = count;
    const P = new Float32Array(n * 3), C = new Float32Array(n * 3), S = new Float32Array(n);
    const pitch = Math.tan(13 * Math.PI / 180);
    for (let i = 0; i < n; i++) {
      const k = r();
      let x, y, z, c, s;
      if (k < 0.17) { /* bulge */
        const rr = Math.abs(r.gauss()) * 0.34, th = r() * Math.PI * 2, ph = Math.acos(r() * 2 - 1);
        x = rr * Math.sin(ph) * Math.cos(th); z = rr * Math.sin(ph) * Math.sin(th); y = rr * Math.cos(ph) * 0.55;
        const w = r(); c = [1.0, 0.82 + w * 0.12, 0.6 + w * 0.22]; s = 0.9 + r() * 1.4;
      } else if (k < 0.8) { /* spiral arms */
        const arm = r() < 0.5 ? 0 : 1, rr = 0.3 + Math.min(R - 0.3, -Math.log(1 - r() * 0.97) * 0.95);
        const th = arm * Math.PI + Math.log(rr / 0.3) / pitch * 0.42 + r.gauss() * (0.16 + 0.1 * rr / R);
        const sc = r.gauss() * 0.07 * (0.6 + rr / R);
        x = Math.cos(th) * rr + sc; z = Math.sin(th) * rr + sc * 0.6; y = r.gauss() * 0.045 * (1.2 - rr / R * 0.6);
        const young = r() < 0.62;
        c = young ? [0.66 + r() * 0.14, 0.76 + r() * 0.1, 1.0] : [1.0, 0.9, 0.78];
        s = young ? 0.7 + r() * 1.1 : 0.6 + r() * 0.8;
        if (r() < 0.035) { c = [1.0, 0.42, 0.62]; s = 1.8 + r() * 1.6; }
      } else { /* disc between the arms */
        const rr = 0.3 + Math.min(R, -Math.log(1 - r() * 0.98) * 1.05), th = r() * Math.PI * 2;
        x = Math.cos(th) * rr; z = Math.sin(th) * rr; y = r.gauss() * 0.06;
        c = [1.0, 0.88, 0.74]; s = 0.45 + r() * 0.6;
      }
      P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z;
      C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2]; S[i] = s;
    }
    this.P = P; this.C = C;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(C, 3));
    g.setAttribute('aSize', new THREE.BufferAttribute(S, 1));
    this.stars = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: GKEY_GLSL + /* glsl */`
        uniform float uDissolve; uniform float uSpin; uniform float uScale; uniform float uPR;
        attribute vec3 aCol; attribute float aSize; varying vec3 vC; varying float vA;
        void main(){
          vec3 p = position; float rr = length(p.xz);
          float a = uSpin * 0.55 / (rr + 0.35); float cs = cos(a), sn = sin(a);
          p.xz = mat2(cs, sn, -sn, cs) * p.xz;
          float k = gKey(position) - uDissolve;
          vA = smoothstep(0.0, 0.05, k);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float px = 0.012 * aSize * uScale / max(0.1, -mv.z);
          gl_PointSize = clamp(px, 1.0, 9.0 * uPR);
          float edge = 1.0 - smoothstep(0.0, 0.08, k);
          vC = aCol * (0.55 + 0.6 * aSize) * min(1.0, px) * (1.0 + edge * 3.0);
          if (vA < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vC; varying float vA;
        void main(){ vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c, c) * 18.0); gl_FragColor = vec4(vC * a * vA, 1.0); }`
    }));
    this.stars.frustumCulled = false;
    this.tilt.add(this.stars);

    /* dust lanes: dark, soft clouds along the inner edge of the arms */
    const dn = Math.round(n * 0.09), DP = new Float32Array(dn * 3);
    for (let i = 0; i < dn; i++) {
      const arm = i % 2, rr = 0.45 + Math.min(R - 0.4, -Math.log(1 - r() * 0.95) * 1.0);
      const th = arm * Math.PI + Math.log(rr / 0.3) / pitch * 0.42 - 0.2 + r.gauss() * 0.1;
      DP[i * 3] = Math.cos(th) * rr; DP[i * 3 + 1] = r.gauss() * 0.02; DP[i * 3 + 2] = Math.sin(th) * rr;
    }
    const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(DP, 3));
    this.dust = new THREE.Points(dg, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: GKEY_GLSL + /* glsl */`
        uniform float uDissolve; uniform float uSpin; uniform float uScale; varying float vA;
        void main(){
          vec3 p = position; float rr = length(p.xz);
          float a = uSpin * 0.55 / (rr + 0.35); float cs = cos(a), sn = sin(a);
          p.xz = mat2(cs, sn, -sn, cs) * p.xz;
          vA = smoothstep(0.0, 0.05, gKey(position) - uDissolve) * 0.22;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = clamp(0.09 * uScale / max(0.1, -mv.z), 2.0, 40.0);
        }`,
      fragmentShader: /* glsl */`
        varying float vA;
        void main(){ vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c, c) * 10.0) * vA; gl_FragColor = vec4(0.012, 0.008, 0.006, a); }`
    }));
    this.dust.frustumCulled = false;
    this.tilt.add(this.dust);

    /* the bright, unresolved glow of the core */
    this.core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(128, [[0, 'rgba(255,240,215,1)'], [0.18, 'rgba(255,225,185,0.55)'], [0.45, 'rgba(255,200,160,0.12)'], [1, 'rgba(255,190,150,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.core.scale.set(2.4, 2.4, 1);
    this.tilt.add(this.core);
    this.spin = 0;
  }
  setScale(h, fov, pr) { this.u.uScale.value = h / (2 * Math.tan(fov * Math.PI / 360)); this.u.uPR.value = pr; }
  samples(N) {
    /* a subset of the stars at the current spin, in the root's space */
    const out = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3), key: new Float32Array(N) };
    const total = this.P.length / 3, r = rng(9);
    const v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const j = Math.floor(r() * total);
      const x = this.P[j * 3], y = this.P[j * 3 + 1], z = this.P[j * 3 + 2], rr = Math.hypot(x, z);
      const a = this.spin * 0.55 / (rr + 0.35), cs = Math.cos(a), sn = Math.sin(a);
      v.set(cs * x - sn * z, y, sn * x + cs * z);
      v.toArray(out.pos, i * 3);
      out.col[i * 3] = this.C[j * 3] * 1.2; out.col[i * 3 + 1] = this.C[j * 3 + 1] * 1.2; out.col[i * 3 + 2] = this.C[j * 3 + 2] * 1.2;
      out.key[i] = gKey(x, y, z);
    }
    return out;
  }
  reset() { this.spin = 0; this.u.uSpin.value = 0; }
  setDissolve(v) { this.u.uDissolve.value = v; this.core.material.opacity = clamp(1 - (v + 0.06) * 1.2, 0, 1); }
  update(t, dt, local, frozen) {
    if (!frozen) this.spin += dt * 0.32;
    this.u.uSpin.value = this.spin;
    this.root.rotation.y = t * 0.03;
  }
}
