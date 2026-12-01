/* Deep space behind everything: thousands of real-looking stars (colours by temperature), a faint Milky Way band
   with dark dust lanes, and very faint nebula clouds. Hidden before the big bang, revealed after it. */
import * as THREE from 'three';
import { NOISE_GLSL, rng } from './common.js';

export class Space {
  constructor(count) {
    this.group = new THREE.Group();
    this.u = { uReveal: { value: 0 }, uTime: { value: 0 }, uPR: { value: 1 } };
    const r = rng(7);
    const bandN = new THREE.Vector3(0.25, 1, 0.35).normalize();
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), mag = new Float32Array(count), ph = new Float32Array(count);
    const tmp = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
    a.set(1, 0, 0).cross(bandN).normalize(); b.crossVectors(bandN, a);
    const temps = [[0.62, 0.72, 1.0], [0.8, 0.86, 1.0], [1.0, 0.98, 0.95], [1.0, 0.92, 0.78], [1.0, 0.78, 0.55], [1.0, 0.62, 0.42]];
    for (let i = 0; i < count; i++) {
      if (r() < 0.45) { /* concentrated toward the galactic band */
        const th = r() * Math.PI * 2, lat = r.gauss() * 0.12;
        tmp.copy(a).multiplyScalar(Math.cos(th)).addScaledVector(b, Math.sin(th)).addScaledVector(bandN, lat).normalize();
      } else {
        const u = r() * 2 - 1, th = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        tmp.set(Math.cos(th) * s, u, Math.sin(th) * s);
      }
      tmp.multiplyScalar(180).toArray(pos, i * 3);
      const k = r(), t = k < 0.12 ? 0 : k < 0.3 ? 1 : k < 0.62 ? 2 : k < 0.82 ? 3 : k < 0.95 ? 4 : 5;
      col[i * 3] = temps[t][0]; col[i * 3 + 1] = temps[t][1]; col[i * 3 + 2] = temps[t][2];
      mag[i] = Math.pow(r(), 7.5); ph[i] = r() * 100;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
    g.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
    g.setAttribute('aPh', new THREE.BufferAttribute(ph, 1));
    this.stars = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        uniform float uReveal; uniform float uTime; uniform float uPR;
        attribute vec3 aCol; attribute float aMag; attribute float aPh;
        varying vec3 vC; varying float vA;
        void main(){
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.86 + 0.14 * sin(uTime * (0.7 + fract(aPh) * 2.0) + aPh);
          gl_PointSize = (1.1 + aMag * 3.2) * uPR;
          vC = aCol * (0.32 + aMag * 2.6) * tw; vA = uReveal;
        }`,
      fragmentShader: /* glsl */`
        varying vec3 vC; varying float vA;
        void main(){ vec2 c = gl_PointCoord - 0.5; float d = dot(c, c); float a = exp(-d * 22.0); gl_FragColor = vec4(vC * a * vA, 1.0); }`
    }));
    this.stars.frustumCulled = false;
    this.stars.renderOrder = -10;

    /* the sky sphere: Milky Way glow with dust lanes, and faint nebulae */
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(190, 48, 32), new THREE.ShaderMaterial({
      uniforms: Object.assign({ uBand: { value: bandN } }, this.u), side: THREE.BackSide, depthWrite: false, depthTest: false,
      vertexShader: /* glsl */`varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`
        uniform float uReveal; uniform vec3 uBand; varying vec3 vD;
        ${NOISE_GLSL}
        float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * dnz(p); p = p * 2.1 + 3.7; a *= 0.5; } return s; }
        void main(){
          float lat = dot(vD, uBand);
          float band = exp(-lat * lat * 34.0);
          float n = fbm(vD * 3.2);
          float dust = smoothstep(0.42, 0.7, fbm(vD * 6.5 + 4.0));
          float glow = band * (0.45 + 0.8 * n) * (1.0 - 0.75 * dust * exp(-lat * lat * 120.0));
          vec3 c = vec3(0.30, 0.31, 0.38) * glow * 0.10;
          float neb = smoothstep(0.55, 0.85, fbm(vD * 2.0 + 9.0));
          c += mix(vec3(0.25, 0.06, 0.18), vec3(0.04, 0.14, 0.22), fbm(vD * 1.4)) * neb * 0.07;
          gl_FragColor = vec4(c * uReveal, 1.0);
        }`
    }));
    this.sky.renderOrder = -11;
    this.group.add(this.sky, this.stars);
  }
  update(t, reveal, camera, pr) {
    this.u.uTime.value = t; this.u.uReveal.value = reveal; this.u.uPR.value = pr;
    this.group.position.copy(camera.position);
    this.group.rotation.y = t * 0.004;
  }
}
