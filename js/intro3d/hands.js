/* Two realistic human hands (Creation-of-Adam pose) reaching for the glowing nucleus.
   Hand meshes: WebXR "generic-hand" models (MIT, see assets/hands/LICENSE.txt), posed here, then smoothed. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { LoopSubdivision } from 'three/addons/three-subdivide/LoopSubdivision.js';
import { NOISE_GLSL, clamp, easeInOut, easeOut, lerp } from './common.js';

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

function posed(gltf, pose, flip, iters) {
  const mesh = gltf.scene.getObjectByProperty('isSkinnedMesh', true);
  const bones = {};
  mesh.skeleton.bones.forEach((b) => { bones[b.name] = b; });
  const sgn = flip ? -1 : 1;
  const ax = new THREE.Vector3(), q = new THREE.Quaternion();
  function rotateChain(chain, j, axisLocal, ang) {
    const joint = bones[chain[j]];
    ax.copy(axisLocal).applyQuaternion(joint.quaternion).normalize();
    q.setFromAxisAngle(ax, ang);
    for (let k = j; k < chain.length; k++) {
      const b = bones[chain[k]];
      if (k > j) b.position.sub(joint.position).applyQuaternion(q).add(joint.position);
      b.quaternion.premultiply(q);
    }
  }
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  for (const f of Object.keys(CHAINS)) {
    const chain = CHAINS[f], curls = pose[f];
    const start = f === 'thumb' ? 0 : 1;
    if (f !== 'thumb' && pose.spread && pose.spread[f]) rotateChain(chain, 1, Y, sgn * pose.spread[f] * D);
    for (let i = 0; i < curls.length; i++) rotateChain(chain, start + i, X, -curls[i] * D);
  }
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
  const basis = new THREE.Matrix4().makeBasis(fwd, back, zAx).setPosition(tip);
  g.applyMatrix4(basis.clone().invert());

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
  return { geometry: g, length: len };
}

function skinMaterial(tone, shared) {
  const m = new THREE.MeshPhysicalMaterial({
    color: tone, roughness: 0.52, metalness: 0,
    sheen: 0.5, sheenColor: new THREE.Color(0.85, 0.42, 0.32), sheenRoughness: 0.55,
    clearcoat: 0.08, clearcoatRoughness: 0.5, specularIntensity: 0.55
  });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vHandPos; varying vec3 vHandW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvHandPos = position; vHandW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vHandPos; varying vec3 vHandW;\nuniform vec3 uOrbPos; uniform float uOrbR; uniform float uOrbPow; uniform float uFade; uniform float uHandLen;\n' + NOISE_GLSL)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (0.9 + 0.2 * dnz(vHandPos * 260.0)), 0.3, 0.9);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        vec3 sp = vHandPos * 900.0;
        vec3 bumpN = vec3(dnz(sp), dnz(sp + 17.3), dnz(sp + 31.7)) - 0.5;
        vec3 sp2 = vHandPos * vec3(160.0, 900.0, 900.0);
        bumpN += (vec3(dnz(sp2 + 5.1), dnz(sp2 + 9.4), 0.5) - 0.5) * 0.6;
        normal = normalize(normal + bumpN * 0.022);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float dOrb = max(length(vHandW - uOrbPos) - uOrbR, 0.0);
        float sss = exp(-dOrb * 5.5) * uOrbPow;
        totalEmissiveRadiance += vec3(1.0, 0.26, 0.11) * sss * 0.85 + vec3(1.0, 0.75, 0.55) * exp(-dOrb * 22.0) * uOrbPow * 0.5;`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float wristFade = smoothstep(-uHandLen * 1.05, -uHandLen * 0.62, vHandPos.x);
        gl_FragColor.rgb *= wristFade * uFade;`);
  };
  m.customProgramCacheKey = () => 'skin-v1';
  return m;
}

export class Hands {
  constructor() {
    this.group = new THREE.Group();
    this.ready = false;
    this.shared = { uOrbPos: { value: new THREE.Vector3() }, uOrbR: { value: 0.1 }, uOrbPow: { value: 0 }, uFade: { value: 1 }, uHandLen: { value: 0.19 } };
    this.left = null; this.right = null;
    this.len = 0.19;
    this.iters = 2;
  }
  async load(base) {
    const loader = new GLTFLoader();
    const [gl, gr] = await Promise.all([loader.loadAsync(base + 'left.glb'), loader.loadAsync(base + 'right.glb')]);
    const it = this.iters;
    const L = posed(gl, POSES.limp, true, it), R = posed(gr, POSES.reach, false, it);
    this.len = (L.length + R.length) / 2;
    this.shared.uHandLen.value = this.len;
    const tone = new THREE.Color('#b0806c');
    const mat = skinMaterial(tone, this.shared);
    this.left = new THREE.Mesh(L.geometry, mat);
    this.right = new THREE.Mesh(R.geometry, mat);
    this.group.add(this.left, this.right);
    this.ready = true;
    return this;
  }
  /* place both hands so their index fingertips sit `gap` away from the orb surface.
     angle tilts the line between them (portrait screens use a diagonal). */
  place(orbPos, orbR, gap, scale, t, angle, pull) {
    if (!this.ready) return;
    const s = scale / this.len;
    const dir = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
    const bob = (k) => Math.sin(t * 0.9 + k) * 0.012 * scale;
    /* right hand: comes from the right (or upper right), points back toward the orb, palm down */
    const rp = orbPos.clone().addScaledVector(dir, orbR + gap + (pull || 0));
    rp.y += bob(0) + 0.06 * scale;
    this.right.position.copy(rp);
    this.right.scale.setScalar(s);
    this.right.quaternion.copy(this._q(dir.clone().negate(), new THREE.Vector3(0, 1, 0.55), -0.08));
    /* left hand: comes from the left (or lower left), relaxed */
    const lp = orbPos.clone().addScaledVector(dir, -(orbR + gap + (pull || 0)));
    lp.y += bob(2.1) - 0.05 * scale;
    this.left.position.copy(lp);
    this.left.scale.setScalar(s);
    this.left.quaternion.copy(this._q(dir.clone(), new THREE.Vector3(0, 1, 0.75), 0.12));
  }
  _q(pointing, upHint, pitch) {
    const x = pointing.clone().normalize();
    /* pitch: bend the hand slightly down (negative) or up around its side axis */
    const z0 = new THREE.Vector3().crossVectors(x, upHint).normalize();
    x.applyAxisAngle(z0, pitch);
    const y = upHint.clone().sub(x.clone().multiplyScalar(upHint.dot(x))).normalize();
    const z = new THREE.Vector3().crossVectors(x, y);
    return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  }
  light(orbPos, orbR, pow, fade) {
    this.shared.uOrbPos.value.copy(orbPos);
    this.shared.uOrbR.value = orbR;
    this.shared.uOrbPow.value = pow;
    this.shared.uFade.value = fade;
  }
}
export { clamp, easeInOut, easeOut, lerp };
