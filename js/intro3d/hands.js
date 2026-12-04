/* Two human hands (Creation-of-Adam pose) made of tiny particles, reaching for the glowing nucleus.
   They gather out of drifting dust as you scroll, glow where the nucleus lights them, and blow apart at the big bang.
   Hand shapes: WebXR "generic-hand" models (MIT, see assets/hands/LICENSE.txt), posed here, smoothed, then covered in particles. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { LoopSubdivision } from 'three/addons/three-subdivide/LoopSubdivision.js';
import { clamp, easeInOut, easeOut, lerp } from './common.js';
import { OUT_GLSL, SC, TH, premult, rnd4, surfaceSamples, evalSurface } from './pcloud.js';

const CHAINS = {
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  index: ['index-finger-metacarpal', 'index-finger-phalanx-proximal', 'index-finger-phalanx-intermediate', 'index-finger-phalanx-distal', 'index-finger-tip'],
  middle: ['middle-finger-metacarpal', 'middle-finger-phalanx-proximal', 'middle-finger-phalanx-intermediate', 'middle-finger-phalanx-distal', 'middle-finger-tip'],
  ring: ['ring-finger-metacarpal', 'ring-finger-phalanx-proximal', 'ring-finger-phalanx-intermediate', 'ring-finger-phalanx-distal', 'ring-finger-tip'],
  pinky: ['pinky-finger-metacarpal', 'pinky-finger-phalanx-proximal', 'pinky-finger-phalanx-intermediate', 'pinky-finger-phalanx-distal', 'pinky-finger-tip']
};
const D = Math.PI / 180;

/* curl angles in degrees for each joint after the metacarpal (thumb: from its metacarpal) */
export const POSES = {
  reach: { /* the giving hand: index finger stretched out, the rest gently curled */
    thumb: [10, 6, 8], index: [2, 3, 2], middle: [14, 20, 10], ring: [22, 28, 14], pinky: [30, 32, 16],
    spread: { index: -4, middle: 0, ring: 4, pinky: 9 }
  },
  limp: { /* the receiving hand: relaxed, fingers drooping */
    thumb: [6, 6, 8], index: [12, 16, 10], middle: [20, 28, 16], ring: [26, 34, 18], pinky: [32, 38, 20],
    spread: { index: -3, middle: 0, ring: 3, pinky: 7 }
  }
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
function bend(bones, pose, flip) {
  const sgn = flip ? -1 : 1;
  for (const f of Object.keys(CHAINS)) {
    const chain = CHAINS[f], d = pose[f];
    if (!d) continue;
    const curls = Array.isArray(d) ? d : d.curl, spread = Array.isArray(d) ? (pose.spread && pose.spread[f]) : d.spread;
    const start = f === 'thumb' ? 0 : 1;
    if (f !== 'thumb' && spread) rotateChain(bones, chain, 1, AX_Y, sgn * spread * D);
    for (let i = 0; i < curls.length; i++) if (curls[i]) rotateChain(bones, chain, start + i, AX_X, -curls[i] * D);
  }
}

function posed(gltf, pose, flip, iters) {
  const mesh = gltf.scene.getObjectByProperty('isSkinnedMesh', true);
  const bones = {};
  mesh.skeleton.bones.forEach((b) => { bones[b.name] = b; });
  bend(bones, pose, flip);
  gltf.scene.updateMatrixWorld(true);

  /* bake the skinned shape into a plain geometry */
  const src = mesh.geometry, n = src.attributes.position.count;
  const pos = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { mesh.getVertexPosition(i, v); v.applyMatrix4(mesh.matrixWorld); v.toArray(pos, i * 3); }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(src.index.clone());

  /* a frame on the hand: x = pointing direction, y = back of the hand, origin = index fingertip */
  const wp = (name) => bones[name].getWorldPosition(new THREE.Vector3());
  const W = wp('wrist'), M = wp('middle-finger-phalanx-proximal'), I = wp('index-finger-phalanx-proximal'), P = wp('pinky-finger-phalanx-proximal');
  const tip = wp('index-finger-tip');
  const fwd = M.clone().sub(W).normalize();
  let side = I.clone().sub(P).normalize();
  let back = new THREE.Vector3().crossVectors(fwd, side).normalize();
  const backRef = new THREE.Vector3(0, 1, 0).applyQuaternion(bones.wrist.getWorldQuaternion(new THREE.Quaternion()));
  if (back.dot(backRef) < 0) back.negate();
  const zAx = new THREE.Vector3().crossVectors(fwd, back).normalize();
  const basis = new THREE.Matrix4().makeBasis(fwd, back, zAx).setPosition(tip), basisInv = basis.clone().invert();
  g.applyMatrix4(basisInv);

  g = mergeVertices(g, 1e-4);
  const n0 = g.attributes.position.count;
  taubin(g, 18, 0.55, -0.58);
  g = LoopSubdivision.modify(g, iters, { split: false, preserveEdges: false });
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g = mergeVertices(g, 1e-4);
  taubin(g, 6, 0.5, -0.53);
  g.computeVertexNormals();
  smoothNormals(g, 5);
  if (window.HAND_DEBUG) console.log('hand verts', n, '->', n0, '->', g.attributes.position.count, 'tris', g.index ? g.index.count / 3 : -1);
  g.computeBoundingSphere();
  const len = tip.distanceTo(W);
  return { geometry: g, length: len, rig: makeRig(gltf.scene, bones, basis, basisInv, flip) };
}

/* A light rig for moving the fingers every frame.
   Each finger bone becomes one segment; every particle follows its nearest one or two segments (simple skinning on the GPU). */
function makeRig(scene, bones, basis, basisInv, flip) {
  const rest = {};
  for (const n of Object.keys(bones)) rest[n] = { p: bones[n].position.clone(), q: bones[n].quaternion.clone() };
  const at = (n) => bones[n].getWorldPosition(new THREE.Vector3()).applyMatrix4(basisInv);
  const segs = [];
  for (const f of Object.keys(CHAINS)) {
    const ch = CHAINS[f];
    for (let k = 0; k < ch.length - 1; k++) segs.push({ bone: bones[ch[k]], a: at(ch[k]), b: at(ch[k + 1]) });
  }
  segs.push({ bone: bones.wrist, a: at('wrist'), b: at('middle-finger-metacarpal') });
  segs.forEach((sg) => { sg.restInv = sg.bone.matrixWorld.clone().invert(); });
  return { scene, bones, rest, segs, basis, basisInv, flip, mats: segs.map(() => new THREE.Matrix4()) };
}
/* pose the rig: the fixed pose plus extra bends, then one matrix per segment (rest shape -> moved shape, in the hand's frame) */
function moveRig(rig, extra) {
  const B = rig.bones;
  for (const n of Object.keys(rig.rest)) { B[n].position.copy(rig.rest[n].p); B[n].quaternion.copy(rig.rest[n].q); }
  bend(B, extra, rig.flip);
  rig.scene.updateMatrixWorld(true);
  rig.segs.forEach((sg, i) => { rig.mats[i].multiplyMatrices(rig.basisInv, sg.bone.matrixWorld).multiply(sg.restInv).multiply(rig.basis); });
}
/* which segments each particle follows: the nearest one, blended with the second nearest near joints and between fingers */
function skinOf(pos, segs, n, R) {
  const bone = new Float32Array(n * 2), bw = new Float32Array(n);
  const p = new THREE.Vector3(), ab = new THREE.Vector3(), ap = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    p.fromArray(pos, i * 3);
    let d1 = 1e9, d2 = 1e9, i1 = 0, i2 = 0;
    for (let k = 0; k < segs.length; k++) {
      const sg = segs[k];
      ab.subVectors(sg.b, sg.a); ap.subVectors(p, sg.a);
      const t = Math.max(0, Math.min(1, ap.dot(ab) / Math.max(1e-9, ab.lengthSq())));
      const d = ap.addScaledVector(ab, -t).length();
      if (d < d1) { d2 = d1; i2 = i1; d1 = d; i1 = k; } else if (d < d2) { d2 = d; i2 = k; }
    }
    bone[i * 2] = i1; bone[i * 2 + 1] = i2; bw[i] = 0.5 * Math.max(0, 1 - (d2 - d1) / R);
  }
  return { bone, bw };
}

const HAND_VERT = (nb) => /* glsl */`
uniform float uTime; uniform float uScale; uniform float uPR; uniform float uSize; uniform float uHandLen;
uniform float uForm; uniform float uBlow; uniform float uFade; uniform float uGlow; uniform float uOrbR; uniform vec3 uOrbPos;
uniform mat4 uBones[${nb}];
attribute vec3 aNrm; attribute vec4 aRnd; attribute vec2 aBone; attribute float aBW;
varying vec3 vC; varying float vA;
void main(){
  float L = uHandLen;
  /* the fingers move: each particle follows its finger bone (blended near the joints) */
  mat4 sk = uBones[int(aBone.x + 0.5)] * (1.0 - aBW) + uBones[int(aBone.y + 0.5)] * aBW;
  vec3 p = (sk * vec4(position, 1.0)).xyz;
  vec3 nl = normalize(mat3(sk) * aNrm + vec3(1e-5));
  vec3 rd = normalize(vec3(aRnd.x - 0.5, aRnd.y - 0.5, aRnd.z - 0.5) + 1e-4);
  /* toward the wrist the hand thins out into drifting dust */
  float wr = 1.0 - smoothstep(-L * 1.12, -L * 0.5, position.x);
  float sway = 0.5 + 0.5 * sin(uTime * (0.5 + aRnd.y) + aRnd.x * 40.0);
  p += rd * L * wr * wr * (0.12 + 0.5 * aRnd.w) * (0.4 + 0.6 * sway) + vec3(-1.0, 0.0, 0.0) * L * wr * 0.25 * aRnd.w;
  /* a few particles lift off the skin and float away, so the hand looks alive */
  float lift = step(0.965, aRnd.w), ph = fract(uTime * (0.06 + 0.1 * aRnd.x) + aRnd.y);
  p += (nl * 0.6 + rd * 0.4) * L * lift * ph * 0.35;
  /* gathering: the particles fly in from a loose cloud as the hand forms */
  float f = clamp(uForm * 1.15 - aRnd.y * 0.15, 0.0, 1.0);
  p += rd * L * pow(1.0 - f, 2.0) * (1.2 + 2.4 * aRnd.w) + vec3(-L * 1.4, 0.0, 0.0) * pow(1.0 - f, 2.0);
  p += vec3(sin(uTime * 1.1 + aRnd.x * 60.0), cos(uTime * 0.9 + aRnd.y * 60.0), sin(uTime * 1.3 + aRnd.z * 60.0)) * L * 0.004;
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
  float near = exp(-dO * 2.4) * uGlow;
  vec3 col = vec3(0.62, 0.68, 0.96) * (0.3 + 0.62 * lam) + vec3(0.8, 0.84, 1.0) * rim * 0.85 + vec3(1.0, 0.74, 0.5) * near * 1.5 + vec3(1.0, 0.95, 0.9) * exp(-dO * 9.0) * uGlow * 1.2;
  col *= 0.85 + 0.3 * aRnd.z;
  float facing = mix(0.32, 1.0, smoothstep(-0.15, 0.2, fv));
  float tw = 0.82 + 0.18 * sin(uTime * (1.4 + aRnd.y * 2.2) + aRnd.x * 70.0);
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

/* cover a posed hand with particles: positions and normals in the hand's own frame, plus which finger bones move them */
function handCloud(geometry, n, seed, rig, len) {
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
  const sk = skinOf(pos, rig.segs, n, len * 0.07);
  g.setAttribute('aBone', new THREE.BufferAttribute(sk.bone, 2));
  g.setAttribute('aBW', new THREE.BufferAttribute(sk.bw, 1));
  return g;
}

/* how the fingers move on top of the fixed pose (degrees). A finger is [curl of each joint], a slow wave runs down each finger. */
const FING = ['thumb', 'index', 'middle', 'ring', 'pinky'];
function fingerMotion(out, t, cfg, enter, touch, blow) {
  const far = 1 - enter;
  FING.forEach((f, i) => {
    const o = out[f] || (out[f] = { curl: [0, 0, 0], spread: 0 });
    const amp = cfg.amp[i], w = cfg.speed * (1 + i * 0.12), ph = i * 1.3 + cfg.phase;
    for (let j = 0; j < 3; j++) {
      const wave = amp * Math.sin(t * w - ph - j * 0.55) * (j === 0 ? 0.7 : 1);
      const breath = cfg.breath * Math.sin(t * 0.55 + cfg.phase);
      o.curl[j] = cfg.far[i] * far * (j === 0 ? 0.8 : 1) + wave + breath + cfg.touch[i] * touch - 22 * blow;
    }
    o.spread = cfg.spread * Math.sin(t * 0.4 + i + cfg.phase) * (f === 'thumb' ? 0 : 1) - 2.5 * far + 11 * blow;
  });
  return out;
}
const MOVE = {
  /* the reaching hand: far away it is relaxed, close to the nucleus the index finger stretches out and presses forward */
  reach: { amp: [3.2, 3, 5.2, 5.8, 6.4], speed: 1.05, phase: 0, breath: 2, spread: 2, far: [8, 24, 16, 12, 10], touch: [2, -6, 4, 4, 4] },
  /* the resting hand: fingers droop and lift slowly; at the touch they lift toward the light */
  limp: { amp: [4, 6.5, 7, 7.6, 8.2], speed: 0.72, phase: 2.2, breath: 3, spread: 2.5, far: [6, 18, 14, 12, 10], touch: [-3, -12, -6, -5, -5] }
};

export class Hands {
  constructor(count) {
    this.group = new THREE.Group();
    this.ready = false;
    this.count = count || 20000;
    this.u = {
      uTime: { value: 0 }, uSize: { value: 0.0085 }, uHandLen: { value: 0.19 },
      uForm: { value: 1 }, uBlow: { value: 0 }, uFade: { value: 1 }, uGlow: { value: 0 }, uOrbR: { value: 0.1 }, uOrbPos: { value: new THREE.Vector3() },
      uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight
    };
    this.left = null; this.right = null;
    this.len = 0.19;
    this.iters = 2;
    this.moveL = {}; this.moveR = {};
  }
  async load(base) {
    const loader = new GLTFLoader();
    const [gl, gr] = await Promise.all([loader.loadAsync(base + 'left.glb'), loader.loadAsync(base + 'right.glb')]);
    const it = this.iters;
    const L = posed(gl, POSES.limp, true, it), R = posed(gr, POSES.reach, false, it);
    this.len = (L.length + R.length) / 2;
    this.u.uHandLen.value = this.len;
    /* one material per hand: the same settings, but each hand has its own finger bones */
    const mat = (rig) => premult(new THREE.ShaderMaterial({ uniforms: Object.assign({ uBones: { value: rig.mats } }, this.u), vertexShader: HAND_VERT(rig.segs.length), fragmentShader: HAND_FRAG }));
    this.rigL = L.rig; this.rigR = R.rig;
    this.left = new THREE.Points(handCloud(L.geometry, this.count, 1234, L.rig, this.len), mat(L.rig));
    this.right = new THREE.Points(handCloud(R.geometry, this.count, 5678, R.rig, this.len), mat(R.rig));
    this.left.frustumCulled = this.right.frustumCulled = false;
    L.geometry.dispose(); R.geometry.dispose();
    this.group.add(this.left, this.right);
    this.ready = true;
    this.animate(0, 1, 0, 0);
    return this;
  }
  /* place both hands so their index fingertips sit `gap` away from the orb surface.
     angle tilts the line between them (portrait screens use a diagonal). */
  place(orbPos, orbR, gap, scale, t, angle, pull, enter) {
    if (!this.ready) return;
    const s = scale / this.len, far = 1 - (enter == null ? 1 : enter);
    const dir = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
    const bob = (k) => Math.sin(t * 0.9 + k) * 0.012 * scale;
    /* right hand: comes from the right (or upper right) on a gentle curve, points back toward the orb, palm down */
    const rp = orbPos.clone().addScaledVector(dir, orbR + gap + (pull || 0));
    rp.y += bob(0) + 0.06 * scale + far * far * 0.5 * scale;
    this.right.position.copy(rp);
    this.right.scale.setScalar(s);
    this.right.quaternion.copy(this._q(dir.clone().negate(), new THREE.Vector3(0, 1, 0.55), -0.08 + 0.035 * Math.sin(t * 0.7) - 0.3 * far, 0.06 * Math.sin(t * 0.55 + 1.0) + 0.35 * far, 0.32 * far));
    /* left hand: comes from the left (or lower left) on a curve from below, relaxed */
    const lp = orbPos.clone().addScaledVector(dir, -(orbR + gap + (pull || 0)));
    lp.y += bob(2.1) - 0.05 * scale - far * far * 0.45 * scale;
    this.left.position.copy(lp);
    this.left.scale.setScalar(s);
    this.left.quaternion.copy(this._q(dir.clone(), new THREE.Vector3(0, 1, 0.75), 0.12 + 0.04 * Math.sin(t * 0.6 + 2.0) + 0.25 * far, 0.07 * Math.sin(t * 0.5 + 0.3) - 0.3 * far, -0.32 * far));
  }
  /* pitch: tilt up or down; roll: turn around the pointing direction; yaw: turn sideways (around the vertical) */
  _q(pointing, upHint, pitch, roll, yaw) {
    const x = pointing.clone().normalize();
    const z0 = new THREE.Vector3().crossVectors(x, upHint).normalize();
    x.applyAxisAngle(z0, pitch);
    const y = upHint.clone().sub(x.clone().multiplyScalar(upHint.dot(x))).normalize();
    const z = new THREE.Vector3().crossVectors(x, y);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    if (roll) q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), roll));
    if (yaw) q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
    return q;
  }
  /* living fingers. enter: 0 far away .. 1 at the nucleus; touch: 0..1 the moment of touching; blow: 0..1 the big bang */
  animate(t, enter, touch, blow) {
    if (!this.ready) return;
    moveRig(this.rigR, fingerMotion(this.moveR, t, MOVE.reach, enter, touch, blow));
    moveRig(this.rigL, fingerMotion(this.moveL, t, MOVE.limp, enter, touch, blow));
  }
  /* glow: light from the nucleus; form: 0 = loose dust, 1 = a whole hand; blow: 0..1 blown apart; fade: overall */
  update(t, orbPos, orbR, glow, form, blow, fade) {
    const u = this.u;
    u.uTime.value = t; u.uOrbPos.value.copy(orbPos); u.uOrbR.value = orbR;
    u.uGlow.value = glow; u.uForm.value = form; u.uBlow.value = blow; u.uFade.value = fade;
  }
}
export { clamp, easeInOut, easeOut, lerp };
