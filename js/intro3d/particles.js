/* The particle swarm that carries one scene into the next.
   Each particle leaves scene A exactly where (and when) A's surface dissolves, flies on a curved path,
   and lands where scene B's surface is appearing. Short light streaks trail behind fast particles. */
import * as THREE from 'three';

const COMMON = /* glsl */`
uniform mat4 uMatA; uniform mat4 uMatB;
uniform float uTime; uniform float uT0; uniform float uDdis; uniform float uT1; uniform float uDasm; uniform float uMinTravel;
uniform float uMode; uniform float uShowA; uniform float uHoldB; uniform float uSwirl; uniform float uNow; uniform float uDrift; uniform float uHeat;
attribute vec3 aA; attribute vec3 aB; attribute vec3 aCA; attribute vec3 aCB; attribute vec2 aK; attribute vec4 aR;
vec3 bez(vec3 a, vec3 c, vec3 b, float t){ float u = 1.0 - t; return u * u * a + 2.0 * u * t * c + t * t * b; }
void ppos(float tt, out vec3 wp, out float vis, out vec3 col, out float mid){
  vec3 pa = (uMatA * vec4(aA, 1.0)).xyz;
  vec3 pb = (uMatB * vec4(aB * (1.0 + uDrift * (0.4 + aR.w)), 1.0)).xyz;
  float d = uT0 + aK.x * uDdis;
  float a = max(uT1 + (1.0 - aK.y) * uDasm, d + uMinTravel * (0.8 + 0.4 * aR.x));
  float s = clamp((tt - d) / (a - d), 0.0, 1.0);
  float e = uMode > 0.5 ? 1.0 - pow(2.0, -8.0 * s) : (s < 0.5 ? 4.0 * s * s * s : 1.0 - pow(-2.0 * s + 2.0, 3.0) / 2.0);
  vec3 ab = pb - pa; float L = length(ab) + 1e-4;
  vec3 side = normalize(cross(ab / L + vec3(1e-3, 0.0, 0.0), normalize(vec3(aR.y - 0.5, 1.0, aR.z - 0.5))));
  vec3 c = (pa + pb) * 0.5 + side * L * (aR.w - 0.5) * uSwirl + vec3(0.0, L * 0.18 * (aR.x - 0.35) * uSwirl, 0.0);
  wp = uMode > 0.5 ? mix(pa, pb, e) : bez(pa, c, pb, e);
  mid = sin(3.14159 * e);
  float wob = uMode > 0.5 ? 0.0 : (0.02 + 0.03 * L) * mid;
  wp += vec3(sin(uNow * 1.3 + aR.x * 40.0), cos(uNow * 1.1 + aR.y * 40.0), sin(uNow * 0.9 + aR.z * 40.0)) * wob;
  if (tt < d) vis = uShowA;
  else if (tt > a) vis = uHoldB > 0.5 ? 1.0 : 1.0 - smoothstep(a, a + 0.5, tt);
  else vis = uShowA > 0.5 ? 1.0 : smoothstep(d, d + 0.1, tt);
  col = mix(aCA, aCB, smoothstep(0.2, 0.85, e));
  if (uMode > 0.5) { col *= mix(1.0 + uHeat * 3.0, 1.0, smoothstep(0.0, 0.6, e)); mid = 1.0 - e; }
  if (uHoldB > 0.5 && tt > a) wp += vec3(sin(uNow * 0.4 + aR.x * 30.0), cos(uNow * 0.33 + aR.y * 30.0), sin(uNow * 0.37 + aR.z * 30.0)) * 0.025;
}
`;

export class Particles {
  constructor(N) {
    this.N = N;
    const mk = (dup) => {
      const n = N * dup, g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      for (const [k, s] of [['aA', 3], ['aB', 3], ['aCA', 3], ['aCB', 3], ['aK', 2], ['aR', 4]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * s), s));
      if (dup === 2) { const t = new Float32Array(n); for (let i = 0; i < N; i++) t[i * 2 + 1] = 1; g.setAttribute('aTail', new THREE.BufferAttribute(t, 1)); }
      return g;
    };
    this.u = {
      uMatA: { value: new THREE.Matrix4() }, uMatB: { value: new THREE.Matrix4() },
      uTime: { value: 0 }, uT0: { value: 0 }, uDdis: { value: 1 }, uT1: { value: 1 }, uDasm: { value: 1 }, uMinTravel: { value: 1 },
      uMode: { value: 0 }, uShowA: { value: 0 }, uHoldB: { value: 0 }, uSwirl: { value: 0.6 }, uNow: { value: 0 }, uDrift: { value: 0 }, uHeat: { value: 0 },
      uSize: { value: 0.016 }, uScale: { value: 800 }, uAlpha: { value: 1 }, uTrail: { value: 0.05 }
    };
    const rnd = new Float32Array(N * 4);
    for (let i = 0; i < N * 4; i++) rnd[i] = Math.random();
    this.gp = mk(1); this.gl = mk(2);
    this.gp.attributes.aR.array.set(rnd);
    const r2 = this.gl.attributes.aR.array;
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { r2[i * 8 + k] = rnd[i * 4 + k]; r2[i * 8 + 4 + k] = rnd[i * 4 + k]; }

    this.points = new THREE.Points(this.gp, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: COMMON + /* glsl */`
        uniform float uSize; uniform float uScale; uniform float uAlpha;
        varying vec3 vCol; varying float vA;
        void main(){
          vec3 wp; float vis; vec3 col; float mid;
          ppos(uTime, wp, vis, col, mid);
          vec4 mv = viewMatrix * vec4(wp, 1.0);
          gl_Position = projectionMatrix * mv;
          float sz = uSize * (0.3 + 1.7 * aR.z * aR.z * aR.z * aR.z) * (1.0 + mid * 0.5);
          float px = sz * uScale / max(0.05, -mv.z);
          gl_PointSize = clamp(px, 1.0, 40.0);
          float dim = min(1.0, px / 1.0);
          vCol = col * (1.0 + mid * 1.3) * dim; vA = vis * uAlpha;
          if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vCol; varying float vA;
        void main(){ vec2 c = gl_PointCoord - 0.5; float a = exp(-dot(c, c) * 16.0); gl_FragColor = vec4(vCol * a * vA, 1.0); }`
    }));
    this.lines = new THREE.LineSegments(this.gl, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: COMMON + /* glsl */`
        uniform float uAlpha; uniform float uTrail; attribute float aTail;
        varying vec3 vCol; varying float vA;
        void main(){
          vec3 wp; float vis; vec3 col; float mid;
          ppos(uTime - aTail * uTrail, wp, vis, col, mid);
          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
          vCol = col * (0.6 + mid); vA = vis * uAlpha * (1.0 - aTail) * mid;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vCol; varying float vA;
        void main(){ gl_FragColor = vec4(vCol * vA * 0.55, 1.0); }`
    }));
    this.points.frustumCulled = false; this.lines.frustumCulled = false;
    this.group = new THREE.Group();
    this.group.add(this.lines, this.points);
    this.start = 0; this.active = false; this.end = 0;
  }

  /* A, B: { pos, col, key } in their roots' local space; mats are live matrices (copied each frame) */
  set(A, B, o) {
    const N = this.N;
    const ia = Array.from({ length: N }, (_, i) => i), ib = ia.slice();
    if (A.key) ia.sort((x, y) => A.key[x] - A.key[y]);
    if (B.key) ib.sort((x, y) => B.key[y] - B.key[x]);
    const P = this.gp.attributes, Q = this.gl.attributes;
    const aA = P.aA.array, aB = P.aB.array, cA = P.aCA.array, cB = P.aCB.array, kk = P.aK.array;
    for (let r = 0; r < N; r++) {
      const i = ia[r], j = ib[r];
      aA[r * 3] = A.pos[i * 3]; aA[r * 3 + 1] = A.pos[i * 3 + 1]; aA[r * 3 + 2] = A.pos[i * 3 + 2];
      aB[r * 3] = B.pos[j * 3]; aB[r * 3 + 1] = B.pos[j * 3 + 1]; aB[r * 3 + 2] = B.pos[j * 3 + 2];
      cA[r * 3] = A.col[i * 3]; cA[r * 3 + 1] = A.col[i * 3 + 1]; cA[r * 3 + 2] = A.col[i * 3 + 2];
      cB[r * 3] = B.col[j * 3]; cB[r * 3 + 1] = B.col[j * 3 + 1]; cB[r * 3 + 2] = B.col[j * 3 + 2];
      kk[r * 2] = A.key ? A.key[i] : 0; kk[r * 2 + 1] = B.key ? B.key[j] : 1;
    }
    for (const k of ['aA', 'aB', 'aCA', 'aCB', 'aK']) {
      const src = P[k].array, dst = Q[k].array, s = P[k].itemSize;
      for (let i = 0; i < N; i++) for (let c = 0; c < s; c++) { const v = src[i * s + c]; dst[i * 2 * s + c] = v; dst[(i * 2 + 1) * s + c] = v; }
      P[k].needsUpdate = true; Q[k].needsUpdate = true;
    }
    const u = this.u;
    u.uT0.value = o.T0 ?? 0; u.uDdis.value = o.Ddis ?? 1.2; u.uT1.value = o.T1 ?? 1.6; u.uDasm.value = o.Dasm ?? 1.4; u.uMinTravel.value = o.minTravel ?? 1.0;
    u.uMode.value = o.mode === 'burst' ? 1 : 0; u.uShowA.value = o.showA ? 1 : 0; u.uHoldB.value = o.holdB ? 1 : 0;
    u.uSwirl.value = o.swirl ?? 0.6; u.uDrift.value = 0; u.uHeat.value = o.heat ?? 0; u.uTrail.value = o.trail ?? 0.05;
    this.matA = o.matA; this.matB = o.matB;
    this.start = o.now; this.active = true;
    this.end = (o.T1 ?? 1.6) + (o.Dasm ?? 1.4) + (o.minTravel ?? 1) + 1.2;
    this.hold = !!o.holdB;
    this.group.visible = true;
  }
  update(now) {
    if (!this.active) { this.group.visible = false; return; }
    const t = now - this.start;
    this.u.uTime.value = t; this.u.uNow.value = now;
    if (this.matA) this.u.uMatA.value.copy(this.matA);
    if (this.matB) this.u.uMatB.value.copy(this.matB);
    if (!this.hold && t > this.end) { this.active = false; this.group.visible = false; }
  }
  setScale(h, fov) { this.u.uScale.value = h / (2 * Math.tan(fov * Math.PI / 360)); }
  stop() { this.active = false; this.group.visible = false; }
}
