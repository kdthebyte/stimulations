/* The glowing nucleus: a white-hot ball of plasma with a soft halo, three orbiting sparks (like an atom),
   ripples where the fingertips touch it, and a real light that lights up the hands. */
import * as THREE from 'three';
import { NOISE_GLSL, glowTexture, clamp, smooth } from './common.js';

export class Orb {
  constructor() {
    this.group = new THREE.Group();
    this.u = {
      uTime: { value: 0 }, uEnergy: { value: 1 }, uTouch: { value: -1 },
      uT1: { value: new THREE.Vector3(1, 0, 0) }, uT2: { value: new THREE.Vector3(-1, 0, 0) }
    };
    const mat = new THREE.ShaderMaterial({
      uniforms: this.u,
      vertexShader: /* glsl */`
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform float uEnergy; uniform float uTouch; uniform vec3 uT1; uniform vec3 uT2;
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        ${NOISE_GLSL}
        void main(){
          vec3 dir = normalize(vP);
          float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
          /* slow flowing filaments of hot plasma */
          vec3 q = dir * 3.2 + vec3(0.0, uTime * 0.16, uTime * 0.07);
          q += vec3(dnz(q * 0.8 + 3.1), dnz(q * 0.8 + 7.7), dnz(q * 0.8 + 1.3)) * 1.4;
          float fil = pow(1.0 - abs(dnz(q) * 2.0 - 1.0), 3.0);
          /* boiling granules, like the surface of the Sun */
          float g1 = dnz(dir * 17.0 + vec3(uTime * 0.35, -uTime * 0.2, 0.0));
          float g2 = dnz(dir * 38.0 - vec3(0.0, uTime * 0.5, uTime * 0.3));
          float gran = 0.86 + 0.14 * g1 + 0.07 * g2;
          /* limb darkening: the edge of a glowing ball looks dimmer and cooler than its centre */
          float limb = 0.36 + 0.64 * pow(mu, 0.55);
          vec3 hot = vec3(1.0, 0.985, 0.955), cool = vec3(0.7, 0.78, 1.0);
          vec3 col = mix(cool, hot, smoothstep(0.0, 0.8, mu));
          float inten = uEnergy * limb * (1.22 * gran + 0.5 * fil) + pow(1.0 - mu, 6.0) * 0.4 * uEnergy;
          float rip = 0.0;
          if (uTouch >= 0.0) {
            float a1 = acos(clamp(dot(dir, uT1), -1.0, 1.0)), a2 = acos(clamp(dot(dir, uT2), -1.0, 1.0));
            rip = (sin(a1 * 22.0 - uTouch * 16.0) * exp(-a1 * 2.2) + sin(a2 * 22.0 - uTouch * 16.0) * exp(-a2 * 2.2)) * smoothstep(0.0, 0.25, uTouch);
            inten *= 1.0 + 0.35 * rip + 0.8 * smoothstep(0.0, 0.9, uTouch);
          }
          gl_FragColor = vec4(col * inten, 1.0);
        }`
    });
    this.core = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), mat);
    this.group.add(this.core);

    const haloTex = glowTexture(256, [[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(255,250,244,0.7)'], [0.3, 'rgba(232,234,255,0.3)'], [0.5, 'rgba(190,195,255,0.1)'], [0.75, 'rgba(160,165,255,0.03)'], [1, 'rgba(120,120,255,0)']]);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.group.add(this.halo);

    this.light = new THREE.PointLight(0xfff1e0, 0, 0, 2);
    this.group.add(this.light);

    /* three sparks circling it like electrons, with fading trails */
    this.sparks = [];
    const sparkTex = glowTexture(64);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, color: new THREE.Color(0.85, 0.9, 1.0).multiplyScalar(1.6), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      const TR = 56;
      const tg = new THREE.BufferGeometry();
      tg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TR * 3), 3));
      const tc = new Float32Array(TR * 3);
      for (let k = 0; k < TR; k++) { const f = Math.pow(1 - k / TR, 2.2); tc[k * 3] = 0.7 * f; tc[k * 3 + 1] = 0.78 * f; tc[k * 3 + 2] = 1.0 * f; }
      tg.setAttribute('color', new THREE.BufferAttribute(tc, 3));
      const tl = new THREE.Line(tg, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      tl.frustumCulled = false;
      const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4 + i * 1.05, i * 1.9, 0.3 * i));
      this.sparks.push({ s, tl, TR, tilt, speed: 1.6 + i * 0.45, ph: i * 2.2, ecc: 0.62 + i * 0.12 });
      this.group.add(s, tl);
    }
    this.radius = 0.05;
  }
  /* radius: world size; energy: brightness; spark: 0..1 visibility of the electron sparks */
  update(t, radius, energy, spark, camera) {
    this.radius = radius;
    this.u.uTime.value = t;
    this.u.uEnergy.value = energy;
    this.core.scale.setScalar(radius);
    const hs = radius * 6.0 + 0.2;
    this.halo.scale.set(hs, hs, 1);
    this.halo.material.opacity = clamp(0.32 + 0.2 * energy, 0, 0.9);
    this.light.intensity = energy * (2 + 15 * radius * radius + 4 * radius);
    const v = new THREE.Vector3();
    for (const sp of this.sparks) {
      const orbit = radius * 2.4 + 0.12;
      const vis = spark;
      sp.s.visible = sp.tl.visible = vis > 0.01;
      if (!sp.s.visible) continue;
      const pos = sp.tl.geometry.attributes.position;
      for (let k = 0; k < sp.TR; k++) {
        const a = (t - k * 0.012) * sp.speed + sp.ph;
        v.set(Math.cos(a) * orbit, Math.sin(a) * orbit * sp.ecc, 0).applyQuaternion(sp.tilt);
        pos.setXYZ(k, v.x, v.y, v.z);
        if (k === 0) sp.s.position.copy(v);
      }
      pos.needsUpdate = true;
      const ss = 0.018 + radius * 0.06;
      sp.s.scale.set(ss, ss, 1);
      sp.s.material.opacity = vis;
      sp.tl.material.opacity = vis * 0.8;
    }
  }
  touch(time, d1, d2) {
    this.u.uTouch.value = time;
    if (d1) this.u.uT1.value.copy(d1).normalize();
    if (d2) this.u.uT2.value.copy(d2).normalize();
  }
}
export { smooth };
