/* Shared helpers for the 3D opening: easing, seeded random, the dissolve effect (same noise in JS and GLSL). */
import * as THREE from 'three';

export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (t) => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
export const easeIn = (t) => { t = clamp(t, 0, 1); return t * t * t; };
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t, 0, 1)));

/* small seeded random so every visit builds the same objects */
export function rng(seed) {
  let a = seed >>> 0;
  const r = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.range = (a0, b0) => a0 + (b0 - a0) * r();
  r.gauss = () => { const u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  r.pick = (arr) => arr[Math.floor(r() * arr.length)];
  return r;
}

/* ---------- value noise, identical in JS and GLSL ---------- */
const fract = (x) => x - Math.floor(x);
function h13(x, y, z) {
  x = fract(x * 0.1031); y = fract(y * 0.1031); z = fract(z * 0.1031);
  const d = x * (z + 31.32) + y * (y + 31.32) + z * (x + 31.32);
  x += d; y += d; z += d;
  return fract((x + y) * z);
}
function vn3(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  let fx = x - ix, fy = y - iy, fz = z - iz;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const a = lerp(lerp(h13(ix, iy, iz), h13(ix + 1, iy, iz), fx), lerp(h13(ix, iy + 1, iz), h13(ix + 1, iy + 1, iz), fx), fy);
  const b = lerp(lerp(h13(ix, iy, iz + 1), h13(ix + 1, iy, iz + 1), fx), lerp(h13(ix, iy + 1, iz + 1), h13(ix + 1, iy + 1, iz + 1), fx), fy);
  return lerp(a, b, fz);
}
export function dnoise(x, y, z) { return 0.62 * vn3(x, y, z) + 0.38 * vn3(x * 2.7 + 11.3, y * 2.7 + 11.3, z * 2.7 + 11.3); }

export const NOISE_GLSL = /* glsl */`
float dh13(vec3 p){ p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float dvn3(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(dh13(i), dh13(i + vec3(1,0,0)), f.x), mix(dh13(i + vec3(0,1,0)), dh13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(dh13(i + vec3(0,0,1)), dh13(i + vec3(1,0,1)), f.x), mix(dh13(i + vec3(0,1,1)), dh13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float dnz(vec3 p){ return 0.62 * dvn3(p) + 0.38 * dvn3(p * 2.7 + 11.3); }
`;

/* ---------- the dissolve: a surface eaten away by a soft sweep with glowing edges ---------- */
/* key(p) is in about [0.07, 0.93]; a surface point is visible while key > uDissolve */
export function disKey(p, d) {
  const s = (p.x * d.dir.x + p.y * d.dir.y + p.z * d.dir.z) / d.ext * 0.5 + 0.5;
  return clamp(s, 0, 1) * 0.72 + dnoise(p.x * d.freq, p.y * d.freq, p.z * d.freq) * 0.28;
}
export const DISKEY_GLSL = NOISE_GLSL + /* glsl */`
float disKey(vec3 p, vec3 dir, float ext, float freq){ return clamp(dot(p, dir) / ext * 0.5 + 0.5, 0.0, 1.0) * 0.72 + dnz(p * freq) * 0.28; }
`;

/* one shared set of dissolve uniforms per scene */
export function makeDissolve(opts) {
  const o = Object.assign({ dir: new THREE.Vector3(1, 0, 0), ext: 2, freq: 3, edge: new THREE.Color(1.0, 0.62, 0.3), edgeK: 2.4 }, opts || {});
  const d = {
    dir: o.dir.clone().normalize(), ext: o.ext, freq: o.freq,
    u: {
      uDissolve: { value: -0.06 },
      uDisDir: { value: o.dir.clone().normalize() },
      uDisExt: { value: o.ext },
      uDisFreq: { value: o.freq },
      uInvRoot: { value: new THREE.Matrix4() },
      uEdgeCol: { value: o.edge.clone().multiplyScalar(o.edgeK) }
    }
  };
  return d;
}

/* patch a MeshStandard/Physical material so it can dissolve */
export function addDissolve(material, dis) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    if (prev) prev(shader, renderer);
    Object.assign(shader.uniforms, dis.u);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uInvRoot;\nvarying vec3 vDisPos;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 dWorld = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          dWorld = instanceMatrix * dWorld;
        #endif
        dWorld = modelMatrix * dWorld;
        vDisPos = (uInvRoot * dWorld).xyz;`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uDissolve; uniform vec3 uDisDir; uniform float uDisExt; uniform float uDisFreq; uniform vec3 uEdgeCol;\nvarying vec3 vDisPos;\n' + DISKEY_GLSL)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float dEdge = disKey(vDisPos, uDisDir, uDisExt, uDisFreq) - uDissolve;
        if (dEdge < 0.0) discard;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += uEdgeCol * (1.0 - smoothstep(0.0, 0.022, dEdge));`);
  };
  const prevKey = material.customProgramCacheKey;
  material.customProgramCacheKey = () => 'dis|' + (prevKey ? prevKey.call(material) : '') + (prev ? prev.toString() : '');
  return material;
}

/* sample points on a list of meshes (positions in the root's space), area-weighted */
export function sampleMeshes(list, N, root, r) {
  /* list: [{ mesh, color: THREE.Color, weight?, instances?: Matrix4[] }] */
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const items = [];
  let total = 0;
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tC = new THREE.Vector3();
  for (const it of list) {
    const g = it.mesh.geometry;
    const pos = g.attributes.position, idx = g.index;
    const rel = new THREE.Matrix4().multiplyMatrices(inv, it.mesh.matrixWorld);
    const tris = idx ? idx.count / 3 : pos.count / 3;
    const cum = new Float32Array(tris);
    let area = 0;
    for (let t = 0; t < tris; t++) {
      const a = idx ? idx.getX(t * 3) : t * 3, b = idx ? idx.getX(t * 3 + 1) : t * 3 + 1, c = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      tA.fromBufferAttribute(pos, a); tB.fromBufferAttribute(pos, b); tC.fromBufferAttribute(pos, c);
      area += tB.sub(tA).cross(tC.sub(tA)).length() * 0.5;
      cum[t] = area;
    }
    const insts = it.instances || null;
    const scaleArea = it.areaScale || 1;
    const w = area * scaleArea * (insts ? insts.length : 1) * (it.weight || 1);
    total += w;
    items.push({ it, rel, cum, area, w, idx, pos, insts });
  }
  const out = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3) };
  const p = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    let x = r() * total, k = 0;
    while (k < items.length - 1 && x > items[k].w) { x -= items[k].w; k++; }
    const m = items[k];
    const y = r() * m.area;
    let lo = 0, hi = m.cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (m.cum[mid] < y) lo = mid + 1; else hi = mid; }
    const t = lo;
    const a = m.idx ? m.idx.getX(t * 3) : t * 3, b = m.idx ? m.idx.getX(t * 3 + 1) : t * 3 + 1, c = m.idx ? m.idx.getX(t * 3 + 2) : t * 3 + 2;
    let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
    tA.fromBufferAttribute(m.pos, a); tB.fromBufferAttribute(m.pos, b); tC.fromBufferAttribute(m.pos, c);
    p.copy(tA).addScaledVector(tB.sub(tA), u).addScaledVector(tC.sub(tA), v);
    if (m.insts) p.applyMatrix4(m.insts[Math.floor(r() * m.insts.length)]);
    p.applyMatrix4(m.rel);
    out.pos[i * 3] = p.x; out.pos[i * 3 + 1] = p.y; out.pos[i * 3 + 2] = p.z;
    const cc = m.it.color;
    out.col[i * 3] = cc.r; out.col[i * 3 + 1] = cc.g; out.col[i * 3 + 2] = cc.b;
  }
  return out;
}

/* keys for a sample set using a scene's dissolve settings */
export function keysFor(samples, dis) {
  const N = samples.pos.length / 3, k = new Float32Array(N), v = new THREE.Vector3();
  for (let i = 0; i < N; i++) { v.fromArray(samples.pos, i * 3); k[i] = disKey(v, dis); }
  return k;
}

/* soft round sprite texture */
export function glowTexture(size = 128, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  (stops || [[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,255,255,0.55)'], [0.5, 'rgba(255,255,255,0.12)'], [1, 'rgba(255,255,255,0)']]).forEach((s) => g.addColorStop(s[0], s[1]));
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
