/* The glowing nucleus, made of particles: a white-hot ball of swirling specks with a soft halo,
   three electrons circling it with trails of dust, and ripples where the fingertip touches it.
   It is built as you scroll: specks of dust wait all around it, then spiral in one after another and join it,
   so the ball grows a little with every bit of scrolling (and gives the dust back if you scroll up). */
import * as THREE from 'three';
import { clamp, smooth } from './common.js';
import { Glow, OUT_GLSL, SC, TH, premult, rnd4 } from './pcloud.js';

const CORE_VERT = /* glsl */`
uniform float uTime; uniform float uR; uniform float uEnergy; uniform float uTouch; uniform vec3 uT1; uniform vec3 uT2;
uniform float uScale; uniform float uPR; uniform float uSize; uniform float uShow;
attribute vec3 aAxis; attribute vec4 aRnd;
varying vec3 vC; varying float vA;
vec3 rot(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
void main(){
  /* every speck circles the centre on its own tilted orbit: the ball looks like it is boiling */
  float sp = (0.12 + 0.55 * aRnd.x) * (aRnd.y < 0.5 ? -1.0 : 1.0);
  vec3 d = rot(normalize(position), aAxis, uTime * sp + aRnd.w * 6.283);
  /* most specks fill the ball (brightest in the middle), a quarter crowd its surface */
  float shell = aRnd.y > 0.75 ? 0.86 + 0.14 * aRnd.z : pow(aRnd.z, 0.42);
  float boil = 1.0 + 0.045 * sin(uTime * (1.6 + aRnd.x * 2.0) + aRnd.w * 40.0);
  float rip = 0.0;
  if (uTouch >= 0.0) {
    float a1 = acos(clamp(dot(d, uT1), -1.0, 1.0)), a2 = acos(clamp(dot(d, uT2), -1.0, 1.0));
    rip = (sin(a1 * 20.0 - uTouch * 15.0) * exp(-a1 * 2.0) + sin(a2 * 20.0 - uTouch * 15.0) * exp(-a2 * 2.0)) * smoothstep(0.0, 0.25, uTouch);
  }
  vec3 p = d * uR * shell * boil * (1.0 + 0.07 * rip * shell);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  /* hot white inside, a cooler blue-white at the edge */
  vec3 hot = vec3(1.0, 0.97, 0.92), cool = vec3(0.68, 0.76, 1.0);
  vec3 col = mix(hot, cool, smoothstep(0.5, 1.0, shell)) * uEnergy * (0.7 + 0.5 * aRnd.x) * (1.25 - 0.5 * shell);
  if (uTouch >= 0.0) col *= 1.0 + 0.35 * max(rip, 0.0) + 0.6 * smoothstep(0.0, 0.9, uTouch);
  float tw = 0.75 + 0.25 * sin(uTime * (2.0 + aRnd.y * 3.0) + aRnd.x * 80.0);
  float px = uSize * (0.6 + 1.2 * aRnd.z * aRnd.z) * uScale / max(0.05, -mv.z);
  gl_PointSize = clamp(px, 1.0, 6.0 * uPR);
  vC = col * tw;
  /* a small nucleus shows only some of its specks, so it never melts into a flat disc */
  vA = min(1.0, px * px * 1.5) * (0.6 + 0.4 * shell) * step(aRnd.w, uShow);
  if (vA < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
const DOT_FRAG = /* glsl */`
uniform float uGlowA; varying vec3 vC; varying float vA;
${OUT_GLSL}
void main(){ vec2 c = gl_PointCoord - 0.5; float g = exp(-dot(c, c) * 12.0); gl_FragColor = pOut(vC, g * vA, uGlowA); }`;

const TRAIL_VERT = /* glsl */`
uniform float uScale; uniform float uPR; uniform float uSize; uniform float uVis; uniform float uSpread;
attribute float aT; attribute vec4 aRnd;
varying vec3 vC; varying float vA;
void main(){
  /* older dust drifts away from the electron's path */
  vec3 p = position + (aRnd.xyz - 0.5) * uSpread * aT * (0.4 + aRnd.w);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float head = 1.0 - aT;
  float px = uSize * (0.5 + 1.6 * pow(head, 6.0) + 0.4 * aRnd.z) * uScale / max(0.05, -mv.z);
  gl_PointSize = clamp(px, 1.0, 7.0 * uPR);
  vC = vec3(0.78, 0.85, 1.0) * (0.5 + 1.4 * pow(head, 4.0));
  vA = uVis * pow(head, 1.6) * min(1.0, px * px * 1.5);
  if (vA < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

/* the dust that builds the nucleus. aRnd.x: when it sets off (as a share of the scroll), y: how far out it waits,
   z: size and where it lands, w: speed and phase */
const FEED_VERT = /* glsl */`
uniform float uTime; uniform float uBuild; uniform float uR; uniform float uScale; uniform float uPR; uniform float uSize; uniform float uVis;
attribute vec3 aAxis; attribute vec4 aRnd;
varying vec3 vC; varying float vA;
vec3 rot(vec3 v, vec3 k, float a){ float c = cos(a), s = sin(a); return v * c + cross(k, v) * s + k * dot(k, v) * (1.0 - c); }
void main(){
  float k0 = aRnd.x * 0.74, w = 0.09 + 0.09 * aRnd.w;
  float s = clamp((uBuild - k0) / w, 0.0, 1.0);
  float e = s * s * (3.0 - 2.0 * s);
  float r0 = 1.0 + 2.6 * aRnd.y, r1 = uR * (0.45 + 0.4 * aRnd.z);
  float r = mix(r0, r1, e);
  /* it turns slowly while it waits, and spirals in as it falls */
  float ang = uTime * (0.04 + 0.07 * aRnd.w) * (1.0 - e) + e * (2.0 + 1.8 * aRnd.z) + aRnd.w * 6.283;
  vec3 d = rot(normalize(position), aAxis, ang);
  vec3 p = d * r * vec3(1.0, 1.0, mix(0.65, 1.0, e));
  p += vec3(sin(uTime * 0.31 + aRnd.w * 30.0), cos(uTime * 0.27 + aRnd.y * 30.0), sin(uTime * 0.23 + aRnd.z * 30.0)) * 0.035 * (1.0 - e);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float fly = 4.0 * s * (1.0 - s), moving = step(0.0001, s);
  float land = 1.0 - smoothstep(0.8, 1.0, s);
  vec3 col = mix(vec3(0.66, 0.74, 1.0), vec3(1.0, 0.95, 0.88), e) * (0.6 + 0.9 * fly);
  float px = uSize * (0.6 + 1.1 * aRnd.z * aRnd.z) * (1.0 + 0.7 * fly) * uScale / max(0.05, -mv.z);
  gl_PointSize = clamp(px, 1.0, 5.0 * uPR);
  vC = col;
  vA = uVis * min(1.0, px * px * 1.5) * mix(0.22, (0.35 + 0.65 * fly) * land, moving);
  if (vA < 0.003) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

export class Orb {
  constructor(count) {
    const n = count || 9000;
    this.group = new THREE.Group();
    this.u = {
      uTime: { value: 0 }, uR: { value: 0.05 }, uEnergy: { value: 1 }, uTouch: { value: -1 },
      uT1: { value: new THREE.Vector3(1, 0, 0) }, uT2: { value: new THREE.Vector3(-1, 0, 0) },
      uSize: { value: 0.008 }, uShow: { value: 1 }, uGlowA: { value: 0.18 }, uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight
    };
    /* the specks: random directions and orbit axes */
    const r = rnd4(n * 2, 99), dir = new Float32Array(n * 3), axis = new Float32Array(n * 3), v = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const u0 = r[i * 8] * 2 - 1, t0 = r[i * 8 + 1] * Math.PI * 2, s0 = Math.sqrt(1 - u0 * u0);
      v.set(Math.cos(t0) * s0, u0, Math.sin(t0) * s0).toArray(dir, i * 3);
      w.set(r[i * 8 + 2] - 0.5, r[i * 8 + 3] - 0.5, r[i * 8 + 4] - 0.5).cross(v).normalize().toArray(axis, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(dir, 3));
    g.setAttribute('aAxis', new THREE.BufferAttribute(axis, 3));
    g.setAttribute('aRnd', new THREE.BufferAttribute(rnd4(n, 17), 4));
    this.core = new THREE.Points(g, premult(new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: CORE_VERT, fragmentShader: DOT_FRAG })));
    this.core.frustumCulled = false;

    /* soft light around it: a bright inner glow and a wide, faint halo */
    this.inner = new Glow([1.0, 0.97, 0.93], { intensity: 0.6, glowA: 0.12, power: 1.4, inkA: 0.25 });
    this.halo = new Glow([0.62, 0.68, 1.0], { intensity: 0.28, glowA: 0.05, power: 1.0, inkA: 0.16 });
    this.group.add(this.halo.mesh, this.inner.mesh, this.core);

    /* three electrons circling like in an atom, each leaving a trail of dust */
    this.TR = 70;
    this.sparks = [];
    this.tu = { uSize: { value: 0.012 }, uVis: { value: 1 }, uSpread: { value: 0.05 }, uGlowA: { value: 0.15 }, uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight };
    const tmat = premult(new THREE.ShaderMaterial({ uniforms: this.tu, vertexShader: TRAIL_VERT, fragmentShader: DOT_FRAG }));
    for (let i = 0; i < 3; i++) {
      const tg = new THREE.BufferGeometry(), at = new Float32Array(this.TR);
      for (let k = 0; k < this.TR; k++) at[k] = k / this.TR;
      tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.TR * 3), 3));
      tg.setAttribute('aT', new THREE.BufferAttribute(at, 1));
      tg.setAttribute('aRnd', new THREE.BufferAttribute(rnd4(this.TR, 40 + i), 4));
      const pts = new THREE.Points(tg, tmat);
      pts.frustumCulled = false;
      const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4 + i * 1.05, i * 1.9, 0.3 * i));
      this.sparks.push({ pts, tilt, speed: 1.6 + i * 0.45, ph: i * 2.2, ecc: 0.62 + i * 0.12 });
      this.group.add(pts);
    }
    /* the dust that builds it */
    const nf = Math.round(n * 0.5), fr = rnd4(nf * 2, 321), fdir = new Float32Array(nf * 3), fax = new Float32Array(nf * 3);
    for (let i = 0; i < nf; i++) {
      const u0 = fr[i * 8] * 2 - 1, t0 = fr[i * 8 + 1] * Math.PI * 2, s0 = Math.sqrt(1 - u0 * u0);
      v.set(Math.cos(t0) * s0, u0, Math.sin(t0) * s0).toArray(fdir, i * 3);
      w.set(fr[i * 8 + 2] - 0.5, fr[i * 8 + 3] - 0.5, fr[i * 8 + 4] - 0.5).cross(v).normalize().toArray(fax, i * 3);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.BufferAttribute(fdir, 3));
    fg.setAttribute('aAxis', new THREE.BufferAttribute(fax, 3));
    fg.setAttribute('aRnd', new THREE.BufferAttribute(rnd4(nf, 23), 4));
    this.fu = { uTime: this.u.uTime, uR: this.u.uR, uBuild: { value: 0 }, uVis: { value: 1 }, uSize: { value: 0.0085 }, uGlowA: { value: 0.14 }, uScale: SC.uScale, uPR: SC.uPR, uLight: TH.uLight };
    this.feed = new THREE.Points(fg, premult(new THREE.ShaderMaterial({ uniforms: this.fu, vertexShader: FEED_VERT, fragmentShader: DOT_FRAG })));
    this.feed.frustumCulled = false;
    this.group.add(this.feed);
    this.radius = 0.05;
  }
  /* radius: world size; energy: brightness; spark: 0..1 visibility of the electrons;
     build: 0..1 how much of the dust has joined; feed: 0..1 visibility of the dust */
  update(t, radius, energy, spark, camera, build, feed) {
    this.radius = radius;
    this.fu.uBuild.value = build == null ? 1 : build; this.fu.uVis.value = feed == null ? 0 : feed;
    this.feed.visible = this.fu.uVis.value > 0.002;
    const u = this.u;
    u.uTime.value = t; u.uEnergy.value = energy; u.uR.value = radius;
    u.uSize.value = 0.0055 + radius * 0.012;
    u.uShow.value = clamp(Math.pow(radius / 0.6, 2), 0.035, 1);
    this.inner.face(camera); this.halo.face(camera);
    const ins = radius * 2.6 + 0.06;
    this.inner.mesh.scale.set(ins, ins, 1); this.inner.u.uI.value = 0.42 * energy;
    const hs = radius * 7.0 + 0.3;
    this.halo.mesh.scale.set(hs, hs, 1); this.halo.u.uI.value = clamp(0.16 + 0.1 * energy, 0, 0.6);
    const v = new THREE.Vector3();
    const vis = clamp(spark, 0, 1);
    this.tu.uVis.value = vis;
    for (const sp of this.sparks) {
      sp.pts.visible = vis > 0.01;
      if (!sp.pts.visible) continue;
      const orbit = radius * 2.4 + 0.12;
      const pos = sp.pts.geometry.attributes.position;
      for (let k = 0; k < this.TR; k++) {
        const a = (t - k * 0.014) * sp.speed + sp.ph;
        v.set(Math.cos(a) * orbit, Math.sin(a) * orbit * sp.ecc, 0).applyQuaternion(sp.tilt);
        pos.setXYZ(k, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
    }
    this.tu.uSize.value = 0.008 + radius * 0.02; this.tu.uSpread.value = 0.04 + radius * 0.25;
  }
  touch(time, d1, d2) {
    this.u.uTouch.value = time;
    if (d1) this.u.uT1.value.copy(d1).normalize();
    if (d2) this.u.uT2.value.copy(d2).normalize();
  }
}
export { smooth };
