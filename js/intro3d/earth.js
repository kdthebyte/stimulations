/* Scene 3 · planet Earth and the internet, made of tiny particles: real satellite colours by day, city lights at night,
   clouds, a thin blue atmosphere, and glowing data routes with packets racing between big cities.
   Earth colours: Solar System Scope textures (CC BY 4.0), resized; the particles read their colours from them. */
import * as THREE from 'three';
import { makeDissolve, rng, clamp } from './common.js';
import { Cloud, keysOf, pickSamples, pixels, texAt } from './pcloud.js';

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
/* texture coordinates of a direction (three.js sphere mapping) */
function uvOf(v) { let u = Math.atan2(v.z, -v.x) / (2 * Math.PI); if (u < 0) u += 1; return [u, 1 - Math.acos(clamp(v.y, -1, 1)) / Math.PI]; }

export class Earth {
  constructor(mobile) {
    this.name = 'earth';
    this.root = new THREE.Group();
    this.spinner = new THREE.Group(); this.root.add(this.spinner); this.anchor = this.spinner;
    this.root.rotation.set(0.38, 0, 0.12);
    this.radius = 1.55;
    this.dis = makeDissolve({ dir: new THREE.Vector3(0.3, 1, 0.2), ext: RAD, freq: 3.2 });
    this.sun = new THREE.Vector3(-0.85, 0.25, 0.55).normalize();
    this.ready = false;
    this.mobile = mobile;
    /* labels: the day and night side stay put (the sun does not move), the data route turns with the planet */
    this.labels = [];
    const toRoot = (v) => v.clone().normalize().applyQuaternion(this.root.quaternion.clone().invert()).multiplyScalar(RAD * 1.01);
    const lab = (parent, pos, title, sub) => { const o = new THREE.Object3D(); o.position.copy(pos); parent.add(o); this.labels.push({ o, title, sub, surf: true, dir: 'out', dist: 30 }); };
    lab(this.root, toRoot(new THREE.Vector3(-0.62, 0.32, 0.72)), 'Day side', 'facing the Sun');
    lab(this.root, toRoot(new THREE.Vector3(0.74, -0.12, 0.66)), 'Night side', 'city lights glow');
    const A = ll(...CITIES.mumbai, RAD), B = ll(...CITIES.london, RAD), lift = 0.02 + A.angleTo(B) * 0.07;
    lab(this.spinner, A.clone().lerp(B, 0.5).normalize().multiplyScalar(RAD * (1.006 + lift)), 'Data route', 'Mumbai to London in under a tenth of a second');
  }
  async load(base) {
    if (this.ready) return this;
    const load = (f) => new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = base + f; });
    const [day, night, brc] = await Promise.all(['earth-day.jpg', 'earth-night.jpg', 'earth-bump-rough-clouds.jpg'].map(load));
    const W = this.mobile ? 1024 : 2048, H = W / 2;
    this.build(pixels(day, W, H), pixels(night, W, H), pixels(brc, W, H));
    this.ready = true;
    return this;
  }
  build(day, night, brc) {
    const m = this.mobile;
    const NG = m ? 52000 : 130000, NC = m ? 18000 : 40000, NA = m ? 4500 : 9000, NR = m ? 50 : 90, NCITY = m ? 30 : 55;
    const pos = [], col = [], col2 = [], kind = [];
    const v = new THREE.Vector3(), c = [0, 0, 0], c2 = [0, 0, 0], r = rng(77);
    const push = (p, a, b, k) => { pos.push(p.x, p.y, p.z); col.push(a[0], a[1], a[2]); col2.push(b[0], b[1], b[2]); kind.push(k); };
    const fib = (i, n, out) => { const y = 1 - (i + 0.5) * 2 / n, rr = Math.sqrt(1 - y * y), ph = i * Math.PI * (3 - Math.sqrt(5)); return out.set(Math.cos(ph) * rr, y, Math.sin(ph) * rr); };
    /* the ground: daylight colours, and city lights for the night side */
    for (let i = 0; i < NG; i++) {
      fib(i, NG, v); v.x += (r() - 0.5) * 0.004; v.z += (r() - 0.5) * 0.004; v.normalize();
      const [u, w] = uvOf(v);
      texAt(day, u, w, c); texAt(night, u, w, c2);
      const dc = [Math.min(1.5, Math.pow(c[0], 0.85) * 1.6 + 0.02), Math.min(1.5, Math.pow(c[1], 0.85) * 1.6 + 0.03), Math.min(1.6, Math.pow(c[2], 0.85) * 1.6 + 0.08)];
      const lum = Math.max(0, (c2[0] + c2[1] + c2[2]) / 3 - 0.06);
      const nl = [Math.min(2, lum * 2.6 * 1.0), Math.min(2, lum * 2.6 * 0.78), Math.min(2, lum * 2.6 * 0.46)];
      push(v.clone().multiplyScalar(RAD), dc, nl, 2);
    }
    this.nGround = NG;
    /* clouds: only where the cloud map says there are clouds */
    for (let i = 0; i < NC; i++) {
      fib(i, NC, v); v.x += (r() - 0.5) * 0.01; v.y += (r() - 0.5) * 0.01; v.normalize();
      const [u, w] = uvOf(v); texAt(brc, u, w, c);
      const cl = clamp((c[2] - 0.3) / 0.6, 0, 1);
      if (r() > cl) continue;
      push(v.clone().multiplyScalar(RAD * 1.016), [1, 1, 1.02], [0.35 + 0.45 * cl, 0, 0], 3);
    }
    /* a thin atmosphere that glows at the rim */
    for (let i = 0; i < NA; i++) {
      fib(i, NA, v); v.multiplyScalar(RAD * (1.03 + 0.035 * r()));
      push(v.clone(), [0.32, 0.6, 1.0], [0, 0, 0], 4);
    }
    /* data routes: arcs between cities; arc = route number + position along it */
    const arcs = [];
    ROUTES.forEach(([a, b], k) => {
      const A = ll(...CITIES[a], RAD), B = ll(...CITIES[b], RAD), ang = A.angleTo(B), lift = 0.02 + ang * 0.07;
      const base = new THREE.Color().setRGB(0.25, 0.65, 1.0).lerp(new THREE.Color(1.0, 0.85, 0.5), (k * 0.61) % 1);
      for (let i = 0; i < NR; i++) {
        const t = (i + r()) / NR, p = A.clone().lerp(B, t).normalize().multiplyScalar(RAD * (1.006 + lift * Math.sin(Math.PI * t)));
        p.x += (r() - 0.5) * 0.012; p.y += (r() - 0.5) * 0.012; p.z += (r() - 0.5) * 0.012;
        push(p, [base.r, base.g, base.b], [Math.min(1.6, base.r * 1.3 + 0.35), Math.min(1.6, base.g * 1.3 + 0.35), Math.min(1.6, base.b * 1.3 + 0.35)], 6);
        arcs[pos.length / 3 - 1] = k + t * 0.999;
      }
    });
    /* bright cities */
    Object.values(CITIES).forEach((cc) => {
      const C = ll(cc[0], cc[1], RAD * 1.006);
      for (let i = 0; i < NCITY; i++) {
        const p = C.clone().add(new THREE.Vector3(r.gauss(), r.gauss(), r.gauss()).multiplyScalar(0.012 * (0.4 + r())));
        push(p, [1.0 * 1.5, 0.82 * 1.5, 0.52 * 1.5], [0, 0, 0], 0);
      }
    });
    const n = pos.length / 3;
    const P = new Float32Array(pos), arc = new Float32Array(n);
    arcs.forEach((a, i) => { if (a != null) arc[i] = a; });
    const data = { pos: P, col: new Float32Array(col), col2: new Float32Array(col2), kind: new Float32Array(kind), arc, key: keysOf(P, this.dis) };
    this.cloud = new Cloud(data, { size: 0.0112, sun: this.sun, back: 0, edgeCol: [0.45, 0.75, 1.0], jitter: 0.0006, seed: 5, maxPx: 5 });
    this.spinner.add(this.cloud.points);
    this.data = data;
    this.reset();
  }
  samples(N) {
    const d = this.data, NG = this.nGround;
    return pickSamples(N, d, rng(19), (j, c) => { c[0] = d.col[j * 3] * 0.9; c[1] = d.col[j * 3 + 1] * 0.9; c[2] = d.col[j * 3 + 2] * 0.9; }, (j) => j < NG);
  }
  setDissolve(v) { if (this.cloud) this.cloud.u.uDissolve.value = v; }
  /* every visit starts from the same side of the planet (Africa, Europe and Asia in view) */
  reset() { this.spinner.rotation.y = -1.9; }
  update(t, dt) {
    if (this.cloud) this.cloud.u.uTime.value = t;
    this.spinner.rotation.y += dt * 0.07;
  }
}
