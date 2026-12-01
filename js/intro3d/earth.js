/* Scene 3 · planet Earth and the internet: real satellite colours by day, city lights at night, moving clouds,
   a thin blue atmosphere, and glowing data routes with packets racing between big cities.
   Earth textures: Solar System Scope (CC BY 4.0), resized. */
import * as THREE from 'three';
import { DISKEY_GLSL, makeDissolve, keysFor, rng, clamp } from './common.js';

const RAD = 1.25;
const CITIES = {
  mumbai: [19.08, 72.88], chennai: [13.08, 80.27], bengaluru: [12.97, 77.59], singapore: [1.35, 103.82], tokyo: [35.68, 139.69],
  sydney: [-33.87, 151.21], london: [51.51, -0.13], frankfurt: [50.11, 8.68], newyork: [40.71, -74.0], sanfrancisco: [37.77, -122.42],
  saopaulo: [-23.55, -46.63], johannesburg: [-26.2, 28.05], dubai: [25.2, 55.27], lagos: [6.52, 3.38], seoul: [37.57, 126.98]
};
const ROUTES = [['mumbai', 'london'], ['chennai', 'singapore'], ['singapore', 'tokyo'], ['tokyo', 'sanfrancisco'], ['sanfrancisco', 'newyork'], ['newyork', 'london'],
  ['london', 'frankfurt'], ['frankfurt', 'dubai'], ['dubai', 'mumbai'], ['bengaluru', 'sydney'], ['singapore', 'sydney'], ['saopaulo', 'newyork'], ['johannesburg', 'london'],
  ['lagos', 'saopaulo'], ['seoul', 'sanfrancisco'], ['mumbai', 'singapore'], ['dubai', 'johannesburg'], ['chennai', 'dubai']];

function ll(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

export class Earth {
  constructor(mobile) {
    this.name = 'earth';
    this.root = new THREE.Group();
    this.spinner = new THREE.Group(); this.root.add(this.spinner); this.anchor = this.spinner;
    this.root.rotation.set(0.38, 0, 0.12);
    this.radius = 1.55;
    this.dis = makeDissolve({ dir: new THREE.Vector3(0.3, 1, 0.2), ext: RAD, freq: 3.2, edge: new THREE.Color(0.45, 0.75, 1.0) });
    this.sun = new THREE.Vector3(-0.85, 0.25, 0.55).normalize();
    this.ready = false;
    this.mobile = mobile;
    this.u = Object.assign({ uDay: { value: null }, uNight: { value: null }, uBRC: { value: null }, uSun: { value: this.sun.clone() }, uTime: { value: 0 }, uFade: { value: 1 } }, this.dis.u);
  }
  async load(base) {
    if (this.ready) return this;
    const tl = new THREE.TextureLoader();
    const [day, night, brc] = await Promise.all(['earth-day.jpg', 'earth-night.jpg', 'earth-bump-rough-clouds.jpg'].map((f) => tl.loadAsync(base + f)));
    day.colorSpace = THREE.SRGBColorSpace; night.colorSpace = THREE.SRGBColorSpace;
    [day, night, brc].forEach((t) => { t.anisotropy = 8; });
    this.u.uDay.value = day; this.u.uNight.value = night; this.u.uBRC.value = brc;
    /* read the day map so particles can take its colours */
    const c = document.createElement('canvas'); c.width = 256; c.height = 128;
    const x = c.getContext('2d'); x.drawImage(day.image, 0, 0, 256, 128);
    this.pix = x.getImageData(0, 0, 256, 128).data;
    this.build();
    this.ready = true;
    return this;
  }
  build() {
    const seg = this.mobile ? 96 : 160;
    const common = /* glsl */`
      uniform mat4 uInvRoot; varying vec3 vDisPos; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vDisPos = (uInvRoot * w).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
    const head = /* glsl */`
      uniform sampler2D uDay; uniform sampler2D uNight; uniform sampler2D uBRC; uniform vec3 uSun; uniform float uTime; uniform float uFade;
      uniform float uDissolve; uniform vec3 uDisDir; uniform float uDisExt; uniform float uDisFreq; uniform vec3 uEdgeCol;
      varying vec3 vDisPos; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      ${DISKEY_GLSL}`;
    this.globe = new THREE.Mesh(new THREE.SphereGeometry(RAD, seg, seg / 2), new THREE.ShaderMaterial({
      uniforms: this.u, vertexShader: common,
      fragmentShader: head + /* glsl */`
        void main(){
          float dk = disKey(vDisPos, uDisDir, uDisExt, uDisFreq) - uDissolve; if (dk < 0.0) discard;
          vec3 N = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(uSun);
          vec3 brc = texture2D(uBRC, vUv).rgb;
          float cloud = smoothstep(0.25, 0.95, brc.b);
          vec3 day = texture2D(uDay, vUv).rgb;
          vec3 night = texture2D(uNight, vUv).rgb;
          float sd = dot(N, L);
          float dayMix = smoothstep(-0.18, 0.28, sd);
          float lam = max(sd, 0.0);
          vec3 albedo = mix(day, vec3(0.95), cloud * 0.85);
          vec3 col = albedo * (lam * 1.25 + 0.015);
          float ocean = 1.0 - brc.g;
          vec3 H = normalize(L + V);
          float spec = pow(max(dot(N, H), 0.0), 60.0) * ocean * (1.0 - cloud) * 0.9 * step(0.0, sd);
          col += vec3(1.0, 0.92, 0.8) * spec;
          col += night * vec3(1.0, 0.78, 0.45) * 2.2 * (1.0 - dayMix) * (1.0 - cloud * 0.8);
          float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
          col += vec3(0.32, 0.55, 1.0) * fr * smoothstep(-0.3, 0.4, sd) * 0.9;
          col += uEdgeCol * (1.0 - smoothstep(0.0, 0.03, dk));
          gl_FragColor = vec4(col * uFade, 1.0);
        }`
    }));
    this.spinner.add(this.globe);

    this.clouds = new THREE.Mesh(new THREE.SphereGeometry(RAD * 1.012, seg, seg / 2), new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, vertexShader: common,
      fragmentShader: head + /* glsl */`
        void main(){
          float dk = disKey(vDisPos, uDisDir, uDisExt, uDisFreq) - uDissolve - 0.02; if (dk < 0.0) discard;
          vec2 uv = vUv + vec2(uTime * 0.0025, 0.0);
          float c = smoothstep(0.3, 0.95, texture2D(uBRC, uv).b);
          vec3 N = normalize(vN); float sd = dot(N, normalize(uSun));
          vec3 col = vec3(1.0) * (max(sd, 0.0) * 1.1 + 0.02);
          gl_FragColor = vec4(col * uFade, c * 0.55 * smoothstep(-0.25, 0.1, sd) * uFade);
        }`
    }));
    this.spinner.add(this.clouds);

    this.atmo = new THREE.Mesh(new THREE.SphereGeometry(RAD * 1.06, 64, 48), new THREE.ShaderMaterial({
      uniforms: this.u, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`varying vec3 vN; varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */`
        uniform vec3 uSun; uniform float uDissolve; uniform float uFade; varying vec3 vN; varying vec3 vW;
        void main(){
          vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
          float rim = pow(clamp(-dot(N, V) * 3.2, 0.0, 1.0), 1.8);
          float lit = smoothstep(-0.3, 0.55, dot(N, normalize(uSun)));
          float vis = clamp(1.0 - (uDissolve + 0.06) * 1.6, 0.0, 1.0);
          gl_FragColor = vec4(vec3(0.3, 0.6, 1.0) * rim * (0.25 + lit) * 1.6 * vis * uFade, 1.0);
        }`
    }));
    this.root.add(this.atmo);

    /* data routes */
    const pts = [], ts = [], ids = [], r = rng(77);
    ROUTES.forEach(([a, b], k) => {
      const A = ll(...CITIES[a], RAD), B = ll(...CITIES[b], RAD), ang = A.angleTo(B);
      const n = 64, lift = 0.02 + ang * 0.07;
      for (let i = 0; i <= n; i++) {
        const t = i / n, p = A.clone().lerp(B, t).normalize().multiplyScalar(RAD * (1.004 + lift * Math.sin(Math.PI * t)));
        if (i > 0) { pts.push(...prev.toArray(), ...p.toArray()); ts.push((i - 1) / n, t); ids.push(k, k); }
        var prev = p;
      }
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    lg.setAttribute('aT', new THREE.Float32BufferAttribute(ts, 1));
    lg.setAttribute('aId', new THREE.Float32BufferAttribute(ids, 1));
    this.routes = new THREE.LineSegments(lg, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */`
        uniform mat4 uInvRoot; attribute float aT; attribute float aId; varying float vT; varying float vId; varying vec3 vDisPos;
        void main(){ vT = aT; vId = aId; vec4 w = modelMatrix * vec4(position, 1.0); vDisPos = (uInvRoot * w).xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */`
        uniform float uTime; uniform float uDissolve; uniform float uFade; uniform vec3 uDisDir; uniform float uDisExt; uniform float uDisFreq;
        varying float vT; varying float vId; varying vec3 vDisPos;
        ${DISKEY_GLSL}
        void main(){
          if (disKey(vDisPos, uDisDir, uDisExt, uDisFreq) - uDissolve < 0.06) discard;
          float sp = 0.22 + fract(vId * 0.37) * 0.25;
          float h = fract(vT - uTime * sp - vId * 0.13);
          float pk = smoothstep(0.93, 1.0, h) * 4.0 + smoothstep(0.88, 1.0, h) * 0.6;
          vec3 c = mix(vec3(0.25, 0.65, 1.0), vec3(1.0, 0.85, 0.5), fract(vId * 0.61));
          gl_FragColor = vec4(c * (0.18 + pk) * uFade, 1.0);
        }`
    }));
    this.routes.frustumCulled = false;
    this.spinner.add(this.routes);
    const cp = [];
    Object.values(CITIES).forEach((c) => cp.push(...ll(c[0], c[1], RAD * 1.006).toArray()));
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
    this.cityDots = new THREE.Points(cg, new THREE.PointsMaterial({ color: new THREE.Color(1.0, 0.85, 0.55).multiplyScalar(2.2), size: 0.035, sizeAttenuation: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.spinner.add(this.cityDots);
    this.spinner.rotation.y = -1.9;
  }
  samples(N) {
    const out = { pos: new Float32Array(N * 3), col: new Float32Array(N * 3) };
    const off = 2 / N, inc = Math.PI * (3 - Math.sqrt(5)), v = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const y = i * off - 1 + off / 2, rr = Math.sqrt(1 - y * y), phi = i * inc;
      v.set(Math.cos(phi) * rr, y, Math.sin(phi) * rr);
      /* uv of this point on the sphere (three.js SphereGeometry mapping) */
      let u = Math.atan2(v.z, -v.x) / (2 * Math.PI); if (u < 0) u += 1;
      const px = Math.min(255, Math.floor(u * 256)), py = Math.min(127, Math.floor(Math.acos(clamp(v.y, -1, 1)) / Math.PI * 128));
      const k = (py * 256 + px) * 4;
      const toLin = (c) => Math.pow(c / 255, 2.2) * 1.6 + 0.02;
      out.col[i * 3] = toLin(this.pix[k]); out.col[i * 3 + 1] = toLin(this.pix[k + 1]); out.col[i * 3 + 2] = toLin(this.pix[k + 2]) + 0.04;
      v.multiplyScalar(RAD);
      v.toArray(out.pos, i * 3);
    }
    out.key = keysFor(out, this.dis);
    return out;
  }
  reset() {}
  update(t, dt, local) {
    this.u.uTime.value = t;
    this.spinner.rotation.y += dt * 0.07;
    this.clouds.rotation.y += dt * 0.004;
  }
}
