/* Shared helpers for the 3D opening: easing, seeded random, and the noise that sets the order in which particles appear and leave. */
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

/* ---------- the appear/disappear sweep: a soft front with a little noise ---------- */
/* key(p) is in about [0.07, 0.93]; a particle is visible while key > uDissolve */
export function disKey(p, d) {
  const s = (p.x * d.dir.x + p.y * d.dir.y + p.z * d.dir.z) / d.ext * 0.5 + 0.5;
  return clamp(s, 0, 1) * 0.72 + dnoise(p.x * d.freq, p.y * d.freq, p.z * d.freq) * 0.28;
}

/* the sweep settings of one scene: its direction, size and noise scale */
export function makeDissolve(opts) {
  const o = Object.assign({ dir: new THREE.Vector3(1, 0, 0), ext: 2, freq: 3 }, opts || {});
  return { dir: o.dir.clone().normalize(), ext: o.ext, freq: o.freq };
}
