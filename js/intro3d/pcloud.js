/* The shared look of the opening: everything is drawn as clouds of tiny particles.
   - TH.uLight: one theme switch for every material (dark theme = soft points of light, light theme = fine ink dust).
   - SC: one shared size scale, so a particle looks the same size in every scene.
   - premult(): "premultiplied over" blending, so the see-through canvas sits on the page's own animated background.
   - Cloud: a particle object with lighting, day/night, pulses, twinkle, an exploded view and an appear/disappear sweep.
   - surfaceSamples(): spreads particles evenly over mesh surfaces (with normals, colours and texture colours). */
import * as THREE from 'three';
import { disKey } from './common.js';

export const TH = { uLight: { value: 0 } };
export const SC = { uScale: { value: 800 }, uPR: { value: 1 } };

export function premult(m) {
  m.transparent = true; m.depthWrite = false; m.depthTest = true;
  m.blending = THREE.CustomBlending;
  m.blendEquation = THREE.AddEquation;
  m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
  m.blendSrcAlpha = THREE.OneFactor; m.blendDstAlpha = THREE.OneMinusSrcAlphaFactor;
  return m;
}

/* final colour of a particle. a = coverage (0..1).
   Dark theme: light that mostly adds up. Light theme: ink dots in the particle's own hue (white light becomes deep indigo),
   and dim particles get fainter, so shading still shows. */
export const OUT_GLSL = /* glsl */`
uniform float uLight;
vec4 pOut(vec3 col, float a, float glowA){
  if (uLight < 0.5) return vec4(col * a, clamp(a * glowA, 0.0, 1.0));
  vec3 c = max(col, vec3(0.0));
  float mx = max(max(c.r, c.g), c.b);
  vec3 hue = c / (mx + 1e-4);
  float sat = clamp((1.0 - min(min(hue.r, hue.g), hue.b)) * 1.5, 0.0, 1.0);
  vec3 ink = mix(vec3(0.13, 0.12, 0.3), hue * vec3(0.52, 0.44, 0.64), sat);
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float aa = clamp(a * (0.16 + 0.84 * min(1.0, lum * 1.3)), 0.0, 1.0);
  return vec4(ink * aa, aa);
}`;

const CLOUD_VERT = /* glsl */`
uniform float uTime; uniform float uDissolve; uniform float uScale; uniform float uPR; uniform float uSize; uniform float uFade; uniform float uX;
uniform vec3 uSun; uniform float uPulseFreq; uniform float uPulseSpeed; uniform float uPulseGain; uniform float uJitter; uniform float uEdge; uniform vec3 uEdgeCol;
uniform float uBack; uniform float uMaxPx;
#ifdef EXPLODE
attribute vec3 aPos2; attribute vec2 aDel;
float eio(float t){ t = clamp(t, 0.0, 1.0); return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }
#endif
#ifdef USE_NRM
attribute vec3 aNrm;
#endif
#ifdef USE_COL2
attribute vec3 aCol2;
#endif
#ifdef INNER
attribute float aIn; uniform float uInnerA;
#endif
attribute vec3 aCol; attribute vec3 aMisc; attribute vec4 aRnd;
varying vec3 vC; varying float vA;
void main(){
  float kind = aMisc.x, arc = aMisc.y, key = aMisc.z;
  vec3 p = position;
#ifdef EXPLODE
  if (uX > 0.0) p = mix(position, aPos2, eio((uX - aDel.x) / aDel.y));
#endif
  p += vec3(sin(uTime * 0.9 + aRnd.x * 50.0), cos(uTime * 0.8 + aRnd.y * 50.0), sin(uTime * 0.7 + aRnd.z * 50.0)) * uJitter;
  vec4 w = modelMatrix * vec4(p, 1.0);
  vec3 V = normalize(cameraPosition - w.xyz);
  vec3 cen = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
#ifdef USE_NRM
  vec3 n = normalize(mat3(modelMatrix) * aNrm + vec3(1e-5));
#else
  vec3 n = normalize(w.xyz - cen + vec3(1e-5));
#endif
#ifdef USE_COL2
  vec3 col2 = aCol2;
#else
  vec3 col2 = vec3(1.0, 0.82, 0.55);
#endif
  float fv = dot(n, V), lam = max(dot(n, uSun), 0.0), fr = 1.0 - abs(fv);
  vec3 col = aCol; float a = 1.0, big = 0.0;
  if (kind > 0.5 && kind < 1.5) {            /* 1: a lit surface */
    col = aCol * (0.24 + 0.9 * lam) + aCol * fr * fr * 0.45;
  } else if (kind > 1.5 && kind < 2.5) {     /* 2: Earth's ground, day and night */
    float sd = dot(n, uSun), day = smoothstep(-0.15, 0.22, sd);
    col = aCol * (0.05 + 1.1 * max(sd, 0.0)) * day + col2 * (1.0 - day) + aCol * 0.05;
    col += vec3(0.3, 0.55, 1.0) * pow(fr, 3.0) * smoothstep(-0.3, 0.4, sd) * 0.7;
  } else if (kind > 2.5 && kind < 3.5) {     /* 3: clouds */
    float sd = dot(n, uSun);
    col = aCol * (max(sd, 0.0) * 1.05 + 0.04); a = smoothstep(-0.25, 0.1, sd) * col2.x;
  } else if (kind > 3.5 && kind < 4.5) {     /* 4: thin atmosphere, glowing at the rim */
    float rim = pow(fr, 2.5);
    col = aCol * rim * (0.2 + smoothstep(-0.3, 0.5, dot(n, uSun)));
  } else if (kind > 4.5 && kind < 5.5) {     /* 5: a lit path with signals racing along it (arc = distance along it) */
    float h = fract(arc * uPulseFreq - uTime * uPulseSpeed);
    float pk = smoothstep(0.86, 0.985, h) * (1.0 - smoothstep(0.985, 1.0, h));
    col = aCol * (0.22 + 0.8 * lam + 0.45 * fr * fr) + col2 * pk * uPulseGain; big = pk * 0.6;
  } else if (kind > 5.5 && kind < 6.5) {     /* 6: a glowing route with packets (arc = route number + position along it) */
    float rid = floor(arc), t = fract(arc), sp = 0.22 + fract(rid * 0.37) * 0.25;
    float h = fract(t - uTime * sp - rid * 0.13);
    float pk = smoothstep(0.93, 1.0, h) * 3.5 + smoothstep(0.82, 1.0, h) * 0.6;
    col = aCol * 0.32 + col2 * pk; big = min(pk, 1.0);
  }                                          /* 0: plain light (screens, city lights) */
  if (kind < 3.5 || kind > 4.5) a *= mix(uBack, 1.0, smoothstep(-0.12, 0.16, fv));
#ifdef INNER
  a *= mix(1.0, mix(uInnerA, 1.0, smoothstep(0.02, 0.4, uX)), aIn);
#endif
  float k = key - uDissolve;
  float vis = smoothstep(0.0, 0.05, k) * uFade;
  float edge = (1.0 - smoothstep(0.0, 0.1, k)) * uEdge;
  float tw = 0.8 + 0.2 * sin(uTime * (1.2 + aRnd.y * 2.6) + aRnd.x * 70.0);
  vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv;
  float px = uSize * (0.55 + 1.1 * aRnd.z * aRnd.z) * (1.0 + 0.6 * big) * uScale / max(0.05, -mv.z);
  gl_PointSize = clamp(px, 1.0, uMaxPx * uPR);
  vC = col * tw + uEdgeCol * edge;
  vA = vis * a * min(1.0, px * px * 1.5);
  if (vA < 0.002) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const CLOUD_FRAG = /* glsl */`
uniform float uGain; uniform float uGlowA;
varying vec3 vC; varying float vA;
${OUT_GLSL}
void main(){
  vec2 c = gl_PointCoord - 0.5; float g = exp(-dot(c, c) * 12.0);
  gl_FragColor = pOut(vC * uGain, g * vA, uGlowA);
}`;

export const SUN = new THREE.Vector3(-0.55, 0.55, 0.65).normalize();

/* a cheap list of seeded random numbers for particle attributes */
export function rnd4(n, seed) {
  const a = new Float32Array(n * 4); let s = ((seed || 1) * 2654435761) >>> 0 || 1;
  for (let i = 0; i < n * 4; i++) { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; a[i] = s / 4294967296; }
  return a;
}

/* data: { pos, col, kind (array or number), key, arc?, nrm?, col2?, pos2? + del?, inner?, rnd? }
   opts.shared: uniforms to share with other clouds of the same scene (uDissolve, uTime, uX, uFade ...) */
export class Cloud {
  constructor(data, opts) {
    const o = Object.assign({ size: 0.011, gain: 1, glowA: 0.22, jitter: 0.0015, edge: 0.9, edgeCol: [0.55, 0.7, 1.0], pulseFreq: 1, pulseSpeed: 0.3, pulseGain: 1.7, sun: SUN, seed: 1, back: 1, innerA: 0.25, maxPx: 7 }, opts || {});
    const n = data.pos.length / 3; this.n = n;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(data.pos, 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(data.col, 3));
    const defines = {};
    if (data.pos2) { g.setAttribute('aPos2', new THREE.BufferAttribute(data.pos2, 3)); g.setAttribute('aDel', new THREE.BufferAttribute(data.del, 2)); defines.EXPLODE = ''; }
    if (data.nrm) { g.setAttribute('aNrm', new THREE.BufferAttribute(data.nrm, 3)); defines.USE_NRM = ''; }
    if (data.col2) { g.setAttribute('aCol2', new THREE.BufferAttribute(data.col2, 3)); defines.USE_COL2 = ''; }
    if (data.inner) { g.setAttribute('aIn', new THREE.BufferAttribute(data.inner, 1)); defines.INNER = ''; }
    const misc = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      misc[i * 3] = typeof data.kind === 'number' ? data.kind : data.kind[i];
      misc[i * 3 + 1] = data.arc ? data.arc[i] : 0;
      misc[i * 3 + 2] = data.key[i];
    }
    g.setAttribute('aMisc', new THREE.BufferAttribute(misc, 3));
    g.setAttribute('aRnd', new THREE.BufferAttribute(data.rnd || rnd4(n, o.seed), 4));
    this.u = Object.assign({
      uTime: { value: 0 }, uDissolve: { value: -0.06 }, uSize: { value: o.size }, uFade: { value: 1 }, uX: { value: 0 },
      uSun: { value: o.sun.clone() }, uPulseFreq: { value: o.pulseFreq }, uPulseSpeed: { value: o.pulseSpeed }, uPulseGain: { value: o.pulseGain }, uJitter: { value: o.jitter },
      uEdge: { value: o.edge }, uEdgeCol: { value: new THREE.Vector3(...o.edgeCol) }, uGain: { value: o.gain }, uGlowA: { value: o.glowA },
      uBack: { value: o.back }, uInnerA: { value: o.innerA }, uMaxPx: { value: o.maxPx },
      uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight
    }, o.shared || {});
    this.points = new THREE.Points(g, premult(new THREE.ShaderMaterial({ uniforms: this.u, defines, vertexShader: CLOUD_VERT, fragmentShader: CLOUD_FRAG })));
    this.points.frustumCulled = false;
    this.data = data;
  }
}

/* keys (the order in which particles appear and leave) for a set of positions */
export function keysOf(pos, dis) {
  const n = pos.length / 3, k = new Float32Array(n), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromArray(pos, i * 3); k[i] = disKey(v, dis); }
  return k;
}

/* pick N particles of a cloud (seeded) for the morphing swarm: { pos, col, key }.
   filter(j) can skip particles (for example the atmosphere), colFn(j, out) sets the colour. */
export function pickSamples(N, src, r, colFn, filter) {
  const n = src.pos.length / 3, out = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3), key: new Float32Array(N) };
  const c = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    let j = Math.floor(r() * n), tries = 0;
    while (filter && !filter(j) && tries++ < 40) j = Math.floor(r() * n);
    out.pos[i * 3] = src.pos[j * 3]; out.pos[i * 3 + 1] = src.pos[j * 3 + 1]; out.pos[i * 3 + 2] = src.pos[j * 3 + 2];
    if (colFn) colFn(j, c); else { c[0] = src.col[j * 3]; c[1] = src.col[j * 3 + 1]; c[2] = src.col[j * 3 + 2]; }
    out.col[i * 3] = c[0]; out.col[i * 3 + 1] = c[1]; out.col[i * 3 + 2] = c[2];
    out.key[i] = src.key[j];
  }
  return out;
}

/* read an image or canvas into RGBA bytes (for colour lookups) */
export function pixels(img, w, h) {
  const c = document.createElement('canvas'); c.width = w || img.width; c.height = h || img.height;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
  return { data: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
}
export function texAt(t, u, v, out) {
  u -= Math.floor(u);
  const x = Math.min(t.w - 1, Math.max(0, Math.floor(u * t.w))), y = Math.min(t.h - 1, Math.max(0, Math.floor((1 - v) * t.h)));
  const k = (y * t.w + x) * 4;
  out[0] = t.data[k] / 255; out[1] = t.data[k + 1] / 255; out[2] = t.data[k + 2] / 255;
  return out;
}

/* how much a matrix scales surface area (about) */
const _s = new THREE.Vector3(), _p = new THREE.Vector3(), _q = new THREE.Quaternion();
function areaScale(m) { m.decompose(_p, _q, _s); const x = Math.abs(_s.x), y = Math.abs(_s.y), z = Math.abs(_s.z); return (x * y + y * z + x * z) / 3; }

/* Spread N particles over mesh surfaces, by area.
   list: [{ mesh, col: [r,g,b] (display colour), tex?: pixels(), texMul?, kind?, weight?, instances?: Matrix4[], arcAttr?: name, tag? }]
   Returns a sampler; evalSurface() fills positions and normals (in root space) for the meshes' current poses. */
export function surfaceSamples(list, N, root, r) {
  const items = [], tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3();
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  let total = 0;
  for (const it of list) {
    const g = it.mesh.geometry, pos = g.attributes.position, idx = g.index;
    const tris = idx ? idx.count / 3 : pos.count / 3, cum = new Float32Array(tris);
    let area = 0;
    for (let t = 0; t < tris; t++) {
      const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      tA.fromBufferAttribute(pos, a); tB.fromBufferAttribute(pos, b); tC.fromBufferAttribute(pos, c);
      area += tB.sub(tA).cross(tC.sub(tA)).length() * 0.5; cum[t] = area;
    }
    const sc = areaScale(new THREE.Matrix4().multiplyMatrices(inv, it.mesh.matrixWorld));
    let icum = null, isum = 1;
    if (it.instances) { icum = new Float32Array(it.instances.length); isum = 0; it.instances.forEach((M, j) => { isum += areaScale(M); icum[j] = isum; }); }
    const w = area * sc * isum * (it.weight || 1);
    total += w; items.push({ it, cum, area, w, icum, isum });
  }
  const S = { list, items, N, ri: new Int32Array(N * 3), rf: new Float32Array(N * 2), col: new Float32Array(N * 3), kind: new Float32Array(N), arc: new Float32Array(N), tag: new Int16Array(N) };
  const c = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    let x = r() * total, k = 0;
    while (k < items.length - 1 && x > items[k].w) { x -= items[k].w; k++; }
    const m = items[k], y = r() * m.area;
    let lo = 0, hi = m.cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (m.cum[mid] < y) lo = mid + 1; else hi = mid; }
    let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    let inst = 0;
    if (m.icum) { const z = r() * m.isum; let a0 = 0, b0 = m.icum.length - 1; while (a0 < b0) { const mid = (a0 + b0) >> 1; if (m.icum[mid] < z) a0 = mid + 1; else b0 = mid; } inst = a0; }
    S.ri[i * 3] = k; S.ri[i * 3 + 1] = lo; S.ri[i * 3 + 2] = inst; S.rf[i * 2] = u; S.rf[i * 2 + 1] = v;
    const it = m.it, g = it.mesh.geometry, idx = g.index;
    const a = idx ? idx.getX(lo * 3) : lo * 3, b = idx ? idx.getX(lo * 3 + 1) : lo * 3 + 1, cc = idx ? idx.getX(lo * 3 + 2) : lo * 3 + 2;
    if (it.tex && g.attributes.uv) {
      const uv = g.attributes.uv;
      const U = uv.getX(a) + (uv.getX(b) - uv.getX(a)) * u + (uv.getX(cc) - uv.getX(a)) * v;
      const W = uv.getY(a) + (uv.getY(b) - uv.getY(a)) * u + (uv.getY(cc) - uv.getY(a)) * v;
      texAt(it.tex, U, W, c);
      const m2 = it.texMul || 1; c[0] *= m2; c[1] *= m2; c[2] *= m2;
    } else { c[0] = it.col[0]; c[1] = it.col[1]; c[2] = it.col[2]; }
    S.col[i * 3] = c[0]; S.col[i * 3 + 1] = c[1]; S.col[i * 3 + 2] = c[2];
    S.kind[i] = it.kind == null ? 1 : it.kind;
    S.tag[i] = it.tag == null ? 0 : it.tag;
    if (it.arcAttr && g.attributes[it.arcAttr]) {
      const A = g.attributes[it.arcAttr];
      S.arc[i] = A.getX(a) + (A.getX(b) - A.getX(a)) * u + (A.getX(cc) - A.getX(a)) * v;
    }
  }
  return S;
}
export function evalSurface(S, root, pos, nrm) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const rels = S.list.map((it) => new THREE.Matrix4().multiplyMatrices(inv, it.mesh.matrixWorld));
  const nm = rels.map((m) => new THREE.Matrix3().getNormalMatrix(m));
  const p = new THREE.Vector3(), n = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  const nA = new THREE.Vector3(), nB = new THREE.Vector3(), nC = new THREE.Vector3(), im = new THREE.Matrix3();
  for (let i = 0; i < S.N; i++) {
    const k = S.ri[i * 3], t = S.ri[i * 3 + 1], inst = S.ri[i * 3 + 2], u = S.rf[i * 2], v = S.rf[i * 2 + 1];
    const it = S.list[k], g = it.mesh.geometry, P = g.attributes.position, N = g.attributes.normal, idx = g.index;
    const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
    A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b); C.fromBufferAttribute(P, c);
    p.copy(A).addScaledVector(B.sub(A), u).addScaledVector(C.sub(A), v);
    if (N) { nA.fromBufferAttribute(N, a); nB.fromBufferAttribute(N, b); nC.fromBufferAttribute(N, c); n.copy(nA).addScaledVector(nB.sub(nA), u).addScaledVector(nC.sub(nA), v); }
    else { A.fromBufferAttribute(P, a); B.fromBufferAttribute(P, b).sub(A); C.fromBufferAttribute(P, c).sub(A); n.crossVectors(B, C); }
    if (it.instances) { const M = it.instances[inst]; p.applyMatrix4(M); n.applyMatrix3(im.getNormalMatrix(M)); }
    p.applyMatrix4(rels[k]); n.applyMatrix3(nm[k]).normalize();
    pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
    if (nrm) { nrm[i * 3] = n.x; nrm[i * 3 + 1] = n.y; nrm[i * 3 + 2] = n.z; }
  }
}

/* a soft round glow that always faces the camera (halo, flash, galaxy core).
   Light theme: a faint wash of the glow's own hue instead of light. */
export class Glow {
  constructor(color, opts) {
    const o = Object.assign({ intensity: 1, glowA: 0.25, power: 1.0, inkA: 0.42 }, opts || {});
    this.u = { uCol: { value: new THREE.Vector3(...color) }, uI: { value: o.intensity }, uGlowA: { value: o.glowA }, uPow: { value: o.power }, uInkA: { value: o.inkA }, uLight: TH.uLight };
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), premult(new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */`
        uniform vec3 uCol; uniform float uI; uniform float uGlowA; uniform float uPow; uniform float uInkA; varying vec2 vU;
        ${OUT_GLSL}
        void main(){
          float d = length(vU - 0.5) * 2.0; if (d > 1.0) discard;
          float f = pow(1.0 - d, 2.2) * 0.75 + exp(-d * d * 9.0) * 0.6;
          f = pow(f, uPow);
          gl_FragColor = uLight < 0.5 ? pOut(uCol * uI, f, uGlowA) : pOut(uCol, f * uInkA * min(uI, 1.5), 1.0);
        }`
    })));
    this.mesh.frustumCulled = false;
  }
  face(camera) { this.mesh.quaternion.copy(camera.quaternion); }
}
