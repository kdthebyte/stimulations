/* One human hand made of tiny particles. It reaches in from behind you (like your own hand) to touch the glowing nucleus:
   it gathers out of drifting dust as you scroll, the index finger slowly stretches out, it touches the light and blows apart at the big bang.
   Hand shape and skin weights: the WebXR "generic-hand" model (MIT, see assets/hands/LICENSE.txt).
   Smooth rigging: every particle follows the model's own finger bones with the model's own skin weights (four bones each, blended
   on the GPU), and every finger joint moves through a soft spring, so a finger never snaps from one pose to the next. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { LoopSubdivision } from 'three/addons/three-subdivide/LoopSubdivision.js';
import { clamp, lerp, smooth } from './common.js';
import { OUT_GLSL, SC, TH, premult, rnd4, surfaceSamples, evalSurface } from './pcloud.js';

const CHAINS = {
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  index: ['index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  middle: ['middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ring: ['ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  pinky: ['pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip']
};
const FING = ['thumb', 'index', 'middle', 'ring', 'pinky'];
const D = Math.PI / 180;

/* Poses: curl in degrees for the three joints of each finger (the thumb from its own base), and sideways spread.
   BASE is the shape the particles are laid on; every other pose is reached by turning the bones away from it. */
const BASE = { thumb: [8, 8, 8], index: [10, 12, 8], middle: [16, 20, 12], ring: [20, 24, 14], pinky: [24, 26, 16], spread: { index: -3, middle: 0, ring: 3, pinky: 7 } };
export const POSES = {
  relax: BASE,
  /* the index finger stretches out toward the light, the others fold softly */
  point: { thumb: [16, 20, 16], index: [0, 1, 0], middle: [38, 50, 28], ring: [46, 56, 32], pinky: [52, 60, 34], spread: { index: -2, middle: 0, ring: 2, pinky: 5 } },
  /* the moment of touching: the fingertip presses into the light */
  press: { thumb: [18, 22, 18], index: [-4, -2, 7], middle: [40, 52, 30], ring: [48, 58, 34], pinky: [54, 62, 36], spread: { index: -2, middle: 0, ring: 2, pinky: 5 } },
  /* the big bang: the whole hand opens wide in surprise */
  splay: { thumb: [-8, -8, -4], index: [-10, -6, -4], middle: [-10, -6, -4], ring: [-8, -6, -4], pinky: [-6, -6, -4], spread: { index: -10, middle: 0, ring: 9, pinky: 18 } }
};

/* Taubin smoothing: irons out lumps without shrinking the shape */
function taubin(g, iters, lam, mu) {
  const P = g.attributes.position.array, n = P.length / 3, I = g.index.array;
  const nb = Array.from({ length: n }, () => new Set());
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2];
    nb[a].add(b); nb[a].add(c); nb[b].add(a); nb[b].add(c); nb[c].add(a); nb[c].add(b);
  }
  const lists = nb.map((s) => Array.from(s));
  const tmp = new Float32Array(P.length);
  function step(f) {
    for (let i = 0; i < n; i++) {
      const L = lists[i]; let x = 0, y = 0, z = 0;
      for (let k = 0; k < L.length; k++) { const j = L[k] * 3; x += P[j]; y += P[j + 1]; z += P[j + 2]; }
      const m = L.length || 1, i3 = i * 3;
      tmp[i3] = P[i3] + f * (x / m - P[i3]); tmp[i3 + 1] = P[i3 + 1] + f * (y / m - P[i3 + 1]); tmp[i3 + 2] = P[i3 + 2] + f * (z / m - P[i3 + 2]);
    }
    P.set(tmp);
  }
  for (let k = 0; k < iters; k++) { step(lam); step(mu); }
  g.attributes.position.needsUpdate = true;
}

/* average each normal with its neighbours a few times: no more visible facets */
function smoothNormals(g, iters) {
  const N = g.attributes.normal.array, n = N.length / 3, I = g.index.array;
  const nb = Array.from({ length: n }, () => []);
  for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; nb[a].push(b, c); nb[b].push(a, c); nb[c].push(a, b); }
  const tmp = new Float32Array(N.length);
  for (let k = 0; k < iters; k++) {
    for (let i = 0; i < n; i++) {
      const L = nb[i], i3 = i * 3; let x = N[i3] * 2, y = N[i3 + 1] * 2, z = N[i3 + 2] * 2;
      for (let q = 0; q < L.length; q++) { const j = L[q] * 3; x += N[j]; y += N[j + 1]; z += N[j + 2]; }
      const l = Math.hypot(x, y, z) || 1; tmp[i3] = x / l; tmp[i3 + 1] = y / l; tmp[i3 + 2] = z / l;
    }
    N.set(tmp);
  }
  g.attributes.normal.needsUpdate = true;
}

/* turn one joint of a finger (and everything after it) around the joint's own axis */
const _ax = new THREE.Vector3(), _q = new THREE.Quaternion();
const AX_X = new THREE.Vector3(1, 0, 0), AX_Y = new THREE.Vector3(0, 1, 0);
function rotateChain(bones, chain, j, axisLocal, ang) {
  const joint = bones[chain[j]];
  _ax.copy(axisLocal).applyQuaternion(joint.quaternion).normalize();
  _q.setFromAxisAngle(_ax, ang);
  for (let k = j; k < chain.length; k++) {
    const b = bones[chain[k]];
    if (k > j) b.position.sub(joint.position).applyQuaternion(_q).add(joint.position);
    b.quaternion.premultiply(_q);
  }
}
/* bend every finger: curls in degrees per joint, spread in degrees (sideways) */
function bend(bones, pose) {
  for (const f of FING) {
    const chain = CHAINS[f], d = pose[f];
    if (!d) continue;
    const curls = Array.isArray(d) ? d : d.curl, spread = Array.isArray(d) ? (pose.spread && pose.spread[f]) : d.spread;
    const start = f === 'thumb' ? 0 : 1;
    if (f !== 'thumb' && spread) rotateChain(bones, chain, 1, AX_Y, spread * D);
    for (let i = 0; i < curls.length; i++) if (curls[i]) rotateChain(bones, chain, start + i, AX_X, -curls[i] * D);
  }
}

/* which part of the hand a bone belongs to: 0-4 = thumb..pinky, 5 = the palm (wrist and the finger bones inside the palm, which do not move) */
function partOf(name) {
  if (name === 'wrist' || (name.indexOf('metacarpal') >= 0 && name.indexOf('thumb') < 0)) return 5;
  for (let i = 0; i < FING.length; i++) if (name.indexOf(FING[i]) === 0) return i;
  return 5;
}

function posed(gltf, iters) {
  const mesh = gltf.scene.getObjectByProperty('isSkinnedMesh', true);
  const skel = mesh.skeleton.bones, bones = {};
  skel.forEach((b) => { bones[b.name] = b; });
  bend(bones, BASE);
  gltf.scene.updateMatrixWorld(true);

  /* bake the skinned shape into a plain geometry, and keep each corner's own skin weights */
  const src = mesh.geometry, n = src.attributes.position.count;
  const pos = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); v.toArray(pos, i * 3); }
  const sIdx = src.attributes.skinIndex, sW = src.attributes.skinWeight;
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(src.index.clone());

  /* a frame on the hand: x = pointing direction, y = back of the hand, origin = index fingertip */
  const wp = (name) => bones[name].getWorldPosition(new THREE.Vector3());
  const W = wp('wrist'), M = wp('middle-finger-phalanx-proximal'), I = wp('index-finger-phalanx-proximal'), P = wp('pinky-finger-phalanx-proximal');
  const tip = wp('index-finger-tip');
  const fwd = M.clone().sub(W).normalize();
  const side = I.clone().sub(P).normalize();
  const back = new THREE.Vector3().crossVectors(fwd, side).normalize();
  const backRef = new THREE.Vector3(0, 1, 0).applyQuaternion(bones.wrist.getWorldQuaternion(new THREE.Quaternion()));
  if (back.dot(backRef) < 0) back.negate();
  const zAx = new THREE.Vector3().crossVectors(fwd, back).normalize();
  const basis = new THREE.Matrix4().makeBasis(fwd, back, zAx).setPosition(tip), basisInv = basis.clone().invert();
  g.applyMatrix4(basisInv);
  const raw = { pos: pos.slice(), n, idx: sIdx, w: sW, part: skel.map((b) => partOf(b.name)) };

  g = mergeVertices(g, 1e-4);
  taubin(g, 18, 0.55, -0.58);
  g = LoopSubdivision.modify(g, iters, { split: false, preserveEdges: false });
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g = mergeVertices(g, 1e-4);
  taubin(g, 6, 0.5, -0.53);
  g.computeVertexNormals();
  smoothNormals(g, 5);
  g.computeBoundingSphere();
  const len = tip.distanceTo(W);
  return { geometry: g, length: len, raw, rig: makeRig(gltf.scene, skel, bones, basis, basisInv) };
}

/* The rig moved every frame: all 25 bones of the model, each one as "how far it has turned since the base pose", in the hand's frame */
function makeRig(scene, skel, bones, basis, basisInv) {
  return {
    scene, skel, bones, basis, basisInv,
    rest: skel.map((b) => ({ p: b.position.clone(), q: b.quaternion.clone() })),
    restInv: skel.map((b) => b.matrixWorld.clone().invert()),
    mats: skel.map(() => new THREE.Matrix4())
  };
}
function moveRig(rig, extra) {
  rig.skel.forEach((b, i) => { b.position.copy(rig.rest[i].p); b.quaternion.copy(rig.rest[i].q); });
  bend(rig.bones, extra);
  rig.scene.updateMatrixWorld(true);
  rig.skel.forEach((b, i) => { rig.mats[i].multiplyMatrices(rig.basisInv, b.matrixWorld).multiply(rig.restInv[i]).multiply(rig.basis); });
}

/* Give every particle the skin weights of the model corners nearest to it (only corners on the same finger, or the palm),
   so neighbouring fingers never pull on each other and every joint bends smoothly. */
function transferSkin(pts, n, raw, cell) {
  const inv = 1 / cell, grid = new Map(), P = raw.pos, NV = raw.n;
  const key = (x, y, z) => x + ',' + y + ',' + z;
  for (let v = 0; v < NV; v++) {
    const k = key(Math.floor(P[v * 3] * inv), Math.floor(P[v * 3 + 1] * inv), Math.floor(P[v * 3 + 2] * inv));
    let c = grid.get(k); if (!c) { c = []; grid.set(k, c); } c.push(v);
  }
  const nb = raw.part.length, dom = new Int8Array(NV);
  for (let v = 0; v < NV; v++) {
    let best = 0, bw = -1;
    for (let c = 0; c < 4; c++) { const w = raw.w.getComponent(v, c); if (w > bw) { bw = w; best = raw.idx.getComponent(v, c); } }
    dom[v] = raw.part[best];
  }
  const outI = new Float32Array(n * 4), outW = new Float32Array(n * 4), acc = new Float32Array(nb);
  const cand = [], cd = [];
  for (let i = 0; i < n; i++) {
    const x = pts[i * 3], y = pts[i * 3 + 1], z = pts[i * 3 + 2];
    const gx = Math.floor(x * inv), gy = Math.floor(y * inv), gz = Math.floor(z * inv);
    cand.length = 0; cd.length = 0;
    for (let rr = 1; rr <= 3 && cand.length < 4; rr++) {
      cand.length = 0; cd.length = 0;
      for (let a = -rr; a <= rr; a++) for (let b = -rr; b <= rr; b++) for (let c = -rr; c <= rr; c++) {
        const L = grid.get(key(gx + a, gy + b, gz + c)); if (!L) continue;
        for (let q = 0; q < L.length; q++) { const v = L[q], dx = P[v * 3] - x, dy = P[v * 3 + 1] - y, dz = P[v * 3 + 2] - z; cand.push(v); cd.push(dx * dx + dy * dy + dz * dz); }
      }
    }
    if (!cand.length) { outI[i * 4] = 0; outW[i * 4] = 1; continue; }
    let v0 = 0; for (let q = 1; q < cand.length; q++) if (cd[q] < cd[v0]) v0 = q;
    const f0 = dom[cand[v0]];
    /* the 5 nearest corners that are on the same finger (or the palm) */
    const pick = [];
    for (let q = 0; q < cand.length; q++) {
      const f = dom[cand[q]];
      if (!(f === f0 || f === 5 || f0 === 5)) continue;
      pick.push(q);
    }
    pick.sort((a, b) => cd[a] - cd[b]);
    const touched = [], eps = (cell * 0.15) * (cell * 0.15);
    for (let m = 0; m < Math.min(5, pick.length); m++) {
      const q = pick[m], v = cand[q], wv = 1 / (cd[q] + eps);
      for (let c = 0; c < 4; c++) {
        const w = raw.w.getComponent(v, c); if (w <= 0) continue;
        const bi = raw.idx.getComponent(v, c);
        if (!acc[bi]) touched.push(bi);
        acc[bi] += w * wv;
      }
    }
    touched.sort((a, b) => acc[b] - acc[a]);
    let sum = 0; for (let m = 0; m < Math.min(4, touched.length); m++) sum += acc[touched[m]];
    for (let m = 0; m < 4; m++) {
      const bi = m < touched.length ? touched[m] : 0;
      outI[i * 4 + m] = bi; outW[i * 4 + m] = m < touched.length && sum > 0 ? acc[bi] / sum : 0;
    }
    touched.forEach((bi) => { acc[bi] = 0; });
  }
  return { idx: outI, w: outW };
}

const HAND_VERT = (nb) => /* glsl */`
uniform float uTime; uniform float uScale; uniform float uPR; uniform float uSize; uniform float uHandLen;
uniform float uForm; uniform float uBlow; uniform float uFade; uniform float uGlow; uniform float uOrbR; uniform vec3 uOrbPos;
uniform mat4 uBones[${nb}];
attribute vec3 aNrm; attribute vec4 aRnd; attribute vec4 aSkI; attribute vec4 aSkW;
varying vec3 vC; varying float vA;
void main(){
  float L = uHandLen;
  /* smooth skinning: each particle follows up to four bones of the hand, with the model's own weights */
  mat4 sk = uBones[int(aSkI.x + 0.5)] * aSkW.x + uBones[int(aSkI.y + 0.5)] * aSkW.y + uBones[int(aSkI.z + 0.5)] * aSkW.z + uBones[int(aSkI.w + 0.5)] * aSkW.w;
  vec3 p = (sk * vec4(position, 1.0)).xyz;
  vec3 nl = normalize(mat3(sk) * aNrm + vec3(1e-5));
  vec3 rd = normalize(vec3(aRnd.x - 0.5, aRnd.y - 0.5, aRnd.z - 0.5) + 1e-4);
  /* past the wrist the hand thins out into drifting dust (the arm stays behind you) */
  float wr = 1.0 - smoothstep(-L * 1.3, -L * 0.82, position.x);
  float sway = 0.5 + 0.5 * sin(uTime * (0.5 + aRnd.y) + aRnd.x * 40.0);
  p += rd * L * wr * wr * (0.12 + 0.5 * aRnd.w) * (0.4 + 0.6 * sway) + vec3(-1.0, 0.0, 0.0) * L * wr * 0.3 * aRnd.w;
  /* a few particles lift off the skin and float away, so the hand looks alive */
  float lift = step(0.968, aRnd.w), ph = fract(uTime * (0.06 + 0.1 * aRnd.x) + aRnd.y);
  p += (nl * 0.6 + rd * 0.4) * L * lift * ph * 0.3;
  /* gathering: the particles fly in from a loose cloud as the hand forms */
  float f = clamp(uForm * 1.15 - aRnd.y * 0.15, 0.0, 1.0), lf = (1.0 - f) * (1.0 - f);
  p += rd * L * lf * (1.0 + 2.2 * aRnd.w) + vec3(-L * 1.2, -L * 0.3, 0.0) * lf;
  p += vec3(sin(uTime * 1.1 + aRnd.x * 60.0), cos(uTime * 0.9 + aRnd.y * 60.0), sin(uTime * 1.3 + aRnd.z * 60.0)) * L * 0.003;
  vec4 w = modelMatrix * vec4(p, 1.0);
  /* the big bang: the particles are blown outward, away from the nucleus */
  vec3 away = w.xyz - uOrbPos; float dl = length(away) + 1e-4;
  float b = uBlow * (0.55 + 1.6 * aRnd.x);
  w.xyz += (away / dl * 0.8 + rd * 0.55) * b * 2.2 + vec3(0.0, 0.25, 0.0) * b * b;
  vec3 V = normalize(cameraPosition - w.xyz);
  vec3 n = normalize(mat3(modelMatrix) * nl + vec3(1e-5));
  float fv = dot(n, V);
  float lam = max(dot(n, normalize(vec3(-0.35, 0.8, 0.5))), 0.0);
  float rim = pow(1.0 - abs(fv), 2.2);
  float dO = max(length(w.xyz - uOrbPos) - uOrbR, 0.0);
  float near = exp(-dO * 2.2) * uGlow;
  /* light from the nucleus falls on the side of the hand that faces it */
  float toward = max(dot(n, normalize(uOrbPos - w.xyz)), 0.0);
  vec3 col = vec3(0.62, 0.68, 0.96) * (0.3 + 0.62 * lam) + vec3(0.8, 0.84, 1.0) * rim * 0.85
           + vec3(1.0, 0.74, 0.5) * near * (0.6 + 1.2 * toward) + vec3(1.0, 0.95, 0.9) * exp(-dO * 9.0) * uGlow * 1.2;
  col *= 0.85 + 0.3 * aRnd.z;
  float facing = mix(0.32, 1.0, smoothstep(-0.15, 0.2, fv));
  float tw = 0.84 + 0.16 * sin(uTime * (1.4 + aRnd.y * 2.2) + aRnd.x * 70.0);
  float vis = uFade * facing * (1.0 - wr * 0.7) * smoothstep(0.0, 0.3, f) * (1.0 - smoothstep(0.25, 1.0, uBlow * (0.45 + aRnd.y)));
  vec4 mv = viewMatrix * w; gl_Position = projectionMatrix * mv;
  float px = uSize * (0.55 + 1.1 * aRnd.z * aRnd.z) * (1.0 + lift * 0.6) * uScale / max(0.05, -mv.z);
  gl_PointSize = clamp(px, 1.0, 6.0 * uPR);
  vC = col * tw;
  vA = vis * min(1.0, px * px * 1.5);
  if (vA < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const HAND_FRAG = /* glsl */`
varying vec3 vC; varying float vA;
${OUT_GLSL}
void main(){ vec2 c = gl_PointCoord - 0.5; float g = exp(-dot(c, c) * 12.0); gl_FragColor = pOut(vC, g * vA, 0.2); }`;

/* cover the posed hand with particles: positions and normals in the hand's own frame, plus the bones and weights that move them */
function handCloud(geometry, n, seed, raw, len) {
  const holder = new THREE.Object3D(), mesh = new THREE.Mesh(geometry);
  holder.add(mesh);
  let s = seed;
  const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const S = surfaceSamples([{ mesh, col: [1, 1, 1] }], n, holder, r);
  const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3);
  evalSurface(S, holder, pos, nrm);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aNrm', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd4(n, seed), 4));
  const sk = transferSkin(pos, n, raw, len / 16);
  g.setAttribute('aSkI', new THREE.BufferAttribute(sk.idx, 4));
  g.setAttribute('aSkW', new THREE.BufferAttribute(sk.w, 4));
  return g;
}

/* soft springs for every joint: the base joints answer quickly, the fingertips follow a moment later (like a real hand) */
const OMEGA = [8.5, 7.0, 5.6];
function spring(st, target, dt, w) {
  const a = w * w * (target - st.x) - 2 * w * st.v;
  st.v += a * dt; st.x += st.v * dt;
  return st.x;
}
/* slow, gentle "alive" motion: two slow waves that never repeat exactly */
const wave = (t, f, ph) => 0.6 * Math.sin(t * f + ph) + 0.4 * Math.sin(t * f * 1.73 + ph * 2.1 + 1.3);

export class Hands {
  constructor(count) {
    this.group = new THREE.Group();
    this.ready = false;
    this.count = count || 30000;
    this.u = {
      uTime: { value: 0 }, uSize: { value: 0.0085 }, uHandLen: { value: 0.19 },
      uForm: { value: 1 }, uBlow: { value: 0 }, uFade: { value: 1 }, uGlow: { value: 0 }, uOrbR: { value: 0.1 }, uOrbPos: { value: new THREE.Vector3() },
      uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight
    };
    this.hand = null;
    this.len = 0.19;
    this.iters = 2;
    this.js = {}; this._t = -1;
    this.q0 = new THREE.Quaternion(); this.q1 = new THREE.Quaternion(); this.qs = new THREE.Quaternion();
  }
  async load(base) {
    const gltf = await new GLTFLoader().loadAsync(base + 'right.glb');
    const H = posed(gltf, this.iters);
    this.len = H.length; this.u.uHandLen.value = H.length;
    this.rig = H.rig;
    const mat = premult(new THREE.ShaderMaterial({ uniforms: Object.assign({ uBones: { value: this.rig.mats } }, this.u), vertexShader: HAND_VERT(this.rig.mats.length), fragmentShader: HAND_FRAG }));
    this.hand = new THREE.Points(handCloud(H.geometry, this.count, 5678, H.raw, H.length), mat);
    this.hand.frustumCulled = false;
    H.geometry.dispose();
    this.group.add(this.hand);
    this.ready = true;
    this.animate(0, 0, 0, 0);
    return this;
  }
  /* Place the hand so its index fingertip ends `cfg.gap` away from the nucleus.
     k: 0..1 how far along its path it is. It starts behind you (low, close to the camera, off the screen),
     rises on a soft curve and turns slowly until it points at the light. */
  place(orbPos, orbR, k, t, cfg) {
    if (!this.ready) return;
    const S = cfg.scale, s = S / this.len, dir = cfg.dir;
    const end = orbPos.clone().addScaledVector(dir, orbR + cfg.gap + (cfg.pull || 0));
    const start = end.clone().addScaledVector(dir, S * 1.7).addScaledVector(cfg.from, S);
    const ctrl = start.clone().lerp(end, 0.6).addScaledVector(cfg.arc, S);
    const u = clamp(k, 0, 1), iu = 1 - u;
    const p = start.multiplyScalar(iu * iu).addScaledVector(ctrl, 2 * iu * u).addScaledVector(end, u * u);
    /* breathing: a slow drift that settles down as the finger nears the light */
    const calm = 1 - 0.8 * smooth((u - 0.6) / 0.4);
    p.x += wave(t, 0.55, 0.3) * 0.02 * S * calm; p.y += wave(t, 0.47, 1.9) * 0.025 * S * calm; p.z += wave(t, 0.39, 4.1) * 0.015 * S * calm;
    this.hand.position.copy(p);
    this.hand.scale.setScalar(s);
    /* orientation: the end pose points straight at the light, back of the hand up; on the way in it is tilted and turned a little */
    this._frame(this.q1, dir.clone().negate(), cfg.up);
    this.qs.setFromEuler(new THREE.Euler(cfg.roll0 || 0.5, cfg.yaw0 || -0.35, cfg.pitch0 || 0.3));
    this.q0.copy(this.q1).multiply(this.qs);
    const qa = new THREE.Quaternion().slerpQuaternions(this.q0, this.q1, smooth(u * 1.1));
    const wob = new THREE.Quaternion().setFromEuler(new THREE.Euler(wave(t, 0.5, 2.0) * 0.04 * calm, wave(t, 0.43, 0.7) * 0.035 * calm, wave(t, 0.61, 5.0) * 0.05 * calm));
    this.hand.quaternion.copy(qa).multiply(wob);
  }
  /* a frame whose x axis points along `pointing` and whose y axis (the back of the hand) is as close as possible to `upHint` */
  _frame(out, pointing, upHint) {
    const x = pointing.clone().normalize();
    const y = upHint.clone().sub(x.clone().multiplyScalar(upHint.dot(x))).normalize();
    const z = new THREE.Vector3().crossVectors(x, y);
    return out.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }
  /* living fingers. reach: 0 relaxed .. 1 index finger stretched out; touch: 0..1 the moment of touching; blow: 0..1 the big bang */
  animate(t, reach, touch, blow) {
    if (!this.ready) return;
    const dt = this._t < 0 ? 0 : clamp(t - this._t, 0, 0.05); this._t = t;
    const P = POSES, out = {}, js = this.js, spreadOut = {};
    const r = smooth(reach), c = smooth(touch), b = smooth(blow * 1.6);
    FING.forEach((f, i) => {
      const curl = [], o = js[f] || (js[f] = { c: [{ x: BASE[f][0], v: 0 }, { x: BASE[f][1], v: 0 }, { x: BASE[f][2], v: 0 }], s: { x: BASE.spread[f] || 0, v: 0 } });
      for (let j = 0; j < 3; j++) {
        let target = lerp(P.relax[f][j], P.point[f][j], r);
        target = lerp(target, P.press[f][j], c);
        target = lerp(target, P.splay[f][j], b);
        /* gentle life: each finger drifts a few degrees on its own slow wave; the tip joints follow the base a moment later */
        const life = (f === 'index' ? 1.2 + 1.8 * (1 - r) : 2.4) * (1 - 0.7 * c) * (1 - b);
        target += life * wave(t - j * 0.18, 0.62 + i * 0.07, i * 1.7);
        const x = dt > 0 ? spring(o.c[j], target, dt, OMEGA[j] * (b > 0 ? 1.6 : 1)) : (o.c[j].x = target);
        curl.push(x - BASE[f][j]);
      }
      let st = lerp(P.relax.spread[f] || 0, P.point.spread[f] || 0, r);
      st = lerp(st, P.splay.spread[f] || 0, b) + (f === 'thumb' ? 0 : 1.2 * wave(t, 0.4, i * 2.3) * (1 - c));
      const sx = dt > 0 ? spring(o.s, st, dt, 6.0) : (o.s.x = st);
      spreadOut[f] = sx - (BASE.spread[f] || 0);
      out[f] = curl;
    });
    out.spread = spreadOut;
    moveRig(this.rig, out);
  }
  /* glow: light from the nucleus; form: 0 = loose dust, 1 = a whole hand; blow: 0..1 blown apart; fade: overall */
  update(t, orbPos, orbR, glow, form, blow, fade) {
    const u = this.u;
    u.uTime.value = t; u.uOrbPos.value.copy(orbPos); u.uOrbR.value = orbR;
    u.uGlow.value = glow; u.uForm.value = form; u.uBlow.value = blow; u.uFade.value = fade;
  }
}
