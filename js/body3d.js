/* Simulation · your body in 3D. Turn it all the way round (360°).
   The body is the MakeHuman base mesh (CC0, see assets/body/CREDITS.txt), shown as tens of thousands of particles, like an X-ray hologram.
   Inside it: a beating heart, breathing lungs, the brain, the sense organs, nerves, and blood flowing through arteries and veins.
   Two modes:
   - Blood flow: watch blood go round both loops (heart → lungs → heart → body → heart), change the heart rate, follow one blood cell.
   - Senses: eyes, ears, nose, tongue and skin light up; pick one to see how it works and watch its signal travel to the brain.
   Positions are in metres: x = the person's left, y = up from the floor, z = forward. */
import * as THREE from 'three';
import { OUT_GLSL, premult } from './intro3d/pcloud.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = Math.min(screen.width, screen.height) < 700 || matchMedia('(pointer: coarse)').matches;
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mir = (p) => v3(-p.x, p.y, p.z);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- landmarks (measured on the body model) ---------- */
const P = {
  eyeL: v3(0.0308, 1.5452, 0.1145), eyeRad: 0.0125, earL: v3(0.0806, 1.5324, 0.0348), nose: v3(0, 1.5077, 0.1581), lip: v3(0, 1.4695, 0.1462),
  tipL: v3(0.4784, 0.947, 0.2915), wristL: v3(0.4312, 1.0619, 0.1657), elbowL: v3(0.3129, 1.1661, 0.0032), shoulderL: v3(0.1677, 1.3413, 0.0046),
  heart: v3(0.02, 1.185, 0.058), lungL: v3(0.078, 1.205, 0.025), lungR: v3(-0.078, 1.205, 0.025), brain: v3(0, 1.585, 0.045),
  RA: v3(-0.028, 1.21, 0.05), RV: v3(0.005, 1.17, 0.08), LA: v3(0.02, 1.225, 0.025), LV: v3(0.04, 1.16, 0.058), apex: v3(0.062, 1.132, 0.088)
};
const OXY = [1.0, 0.26, 0.3], DEOXY = [0.36, 0.44, 1.0];
const SENSES = ['eye', 'ear', 'nose', 'tongue', 'skin'];

/* ---------- the shared look: particles that glow on dark pages and become fine ink on light ones ---------- */
const COMMON_U = () => ({ uTime: { value: 0 }, uScale: { value: 800 }, uPR: { value: 1 }, uLight: { value: 0 } });
const DOT_FRAG = /* glsl */`
varying vec3 vC; varying float vA;
${OUT_GLSL}
void main(){ vec2 c = gl_PointCoord - 0.5; float g = exp(-dot(c, c) * 11.0); gl_FragColor = pOut(vC, g * vA, 0.22); }`;

/* the skin: brighter at the edges (where you look along the surface), nearly clear where it faces you, so the inside shows */
const SKIN_VERT = /* glsl */`
uniform float uTime; uniform float uScale; uniform float uPR; uniform float uSize; uniform float uAlpha; uniform vec4 uRegA; uniform vec4 uRegB;
attribute vec3 aNrm; attribute float aReg; attribute vec4 aRnd;
varying vec3 vC; varying float vA;
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 n = normalize(mat3(modelMatrix) * aNrm + vec3(1e-5));
  vec3 V = normalize(cameraPosition - wp.xyz);
  float rim = pow(1.0 - abs(dot(n, V)), 2.2);
  float r = aReg, w = 0.0;
  if (r > 0.5 && r < 1.5) w = uRegA.x; else if (r > 1.5 && r < 2.5) w = uRegA.y; else if (r > 2.5 && r < 3.5) w = uRegA.z; else if (r > 3.5 && r < 4.5) w = uRegA.w;
  else if (r > 4.5 && r < 5.5) w = uRegB.x; else if (r > 5.5 && r < 6.5) w = uRegB.y; else if (r > 6.5 && r < 7.5) w = uRegB.z; else if (r > 7.5) w = uRegB.w;
  float tw = 0.8 + 0.2 * sin(uTime * (1.2 + aRnd.y * 2.0) + aRnd.x * 60.0);
  vec3 col = vec3(0.56, 0.68, 1.0) * (0.42 + 0.9 * rim) * tw;
  float a = uAlpha * (0.16 + 0.84 * rim);
  vec3 hot = vec3(1.0, 0.8, 0.36) * (1.25 + 0.35 * sin(uTime * 5.0 + aRnd.x * 30.0));
  col = mix(col, hot, w); a = mix(a, 0.95, w);
  vec4 mv = viewMatrix * wp; gl_Position = projectionMatrix * mv;
  float px = uSize * (0.6 + 0.9 * aRnd.z) * (1.0 + 0.5 * w) * uScale / max(0.02, -mv.z);
  gl_PointSize = clamp(px, 1.0, 5.0 * uPR);
  vC = col; vA = a * min(1.0, px * px * 1.4);
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

/* organs: aKind.x = what it is (1 ventricles, 2 atria, 3 lungs, 4 brain, 5 eyes, 6 inner ear, 7 smell bulbs, 8 tongue, 9 spinal cord)
   aKind.y = which sense area of the brain it belongs to (1 sight, 2 hearing, 3 smell, 4 taste, 5 touch) */
const ORGAN_VERT = /* glsl */`
uniform float uTime; uniform float uScale; uniform float uPR; uniform float uSize;
uniform float uBeatV; uniform float uBeatA; uniform float uBreath; uniform float uArea; uniform vec4 uShow; uniform vec4 uShow2; uniform float uFocus;
uniform vec3 uHeartC; uniform vec3 uLungL; uniform vec3 uLungR;
attribute vec3 aCol; attribute vec4 aRnd; attribute vec2 aKind;
varying vec3 vC; varying float vA;
void main(){
  vec3 p = position; float k = aKind.x, glow = 1.0, show = 1.0;
  if (k < 1.5) { p = uHeartC + (p - uHeartC) * (1.0 - 0.09 * uBeatV); glow = 1.0 + 0.7 * uBeatV; show = uShow.x; }
  else if (k < 2.5) { p = uHeartC + (p - uHeartC) * (1.0 - 0.04 * uBeatA); glow = 1.0 + 0.4 * uBeatA; show = uShow.x; }
  else if (k < 3.5) { vec3 c = p.x > 0.0 ? uLungL : uLungR; p = c + (p - c) * vec3(1.0 + 0.05 * uBreath, 1.0 + 0.07 * uBreath, 1.0 + 0.05 * uBreath); show = uShow.y; }
  else if (k < 4.5) { show = uShow.z; }
  else if (k < 5.5) { show = uShow.w; }
  else if (k < 6.5) { show = uShow2.x; }
  else if (k < 7.5) { show = uShow2.y; }
  else if (k < 8.5) { show = uShow2.z; }
  else { show = uShow2.w; }
  float hi = (aKind.y > 0.5 && abs(aKind.y - uArea) < 0.5) ? 1.0 : 0.0;
  float foc = (uFocus > 0.5 && abs(k - uFocus) < 0.5) ? 1.0 : 0.0;
  vec3 col = aCol * glow * (0.85 + 0.3 * foc);
  if (hi > 0.5) col = mix(col, vec3(1.0, 0.84, 0.36), 0.8) * (1.15 + 0.45 * sin(uTime * 6.0 + aRnd.x * 25.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
  float px = uSize * (0.6 + 0.9 * aRnd.z) * (1.0 + 0.4 * hi + 0.3 * foc) * uScale / max(0.02, -mv.z);
  gl_PointSize = clamp(px, 1.0, 5.0 * uPR);
  float tw = 0.82 + 0.18 * sin(uTime * (1.5 + aRnd.y * 2.0) + aRnd.x * 50.0);
  vC = col * tw; vA = min(1.0, px * px * 1.4) * max(show, hi) * (0.7 + 0.3 * aRnd.w);
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

/* plain coloured dots (blood vessels, nerves, moving blood cells, signals). aSz scales a dot, aGrp picks its group's visibility */
const DOT_VERT = /* glsl */`
uniform float uTime; uniform float uScale; uniform float uPR; uniform float uSize; uniform vec4 uGrp; uniform float uBeatV;
attribute vec3 aCol; attribute vec4 aRnd; attribute float aSz; attribute float aGrp;
varying vec3 vC; varying float vA;
void main(){
  float g = aGrp < 0.5 ? uGrp.x : aGrp < 1.5 ? uGrp.y : aGrp < 2.5 ? uGrp.z : uGrp.w;
  vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv;
  float art = step(aCol.b * 1.4, aCol.r);
  float px = uSize * aSz * (0.65 + 0.7 * aRnd.z) * uScale / max(0.02, -mv.z);
  gl_PointSize = clamp(px, 1.0, 7.0 * uPR);
  vC = aCol * (1.0 + 0.35 * art * uBeatV); vA = g * min(1.0, px * px * 1.4) * (0.6 + 0.4 * aRnd.w);
  if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;

function pointsMat(vert, extra) {
  return premult(new THREE.ShaderMaterial({ uniforms: Object.assign(COMMON_U(), extra || {}), vertexShader: vert, fragmentShader: DOT_FRAG }));
}

/* ---------- small geometry helpers ---------- */
function curvePts(ctrl, step) {
  const c = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
  const n = Math.max(2, Math.ceil(c.getLength() / step));
  return c.getSpacedPoints(n);
}
function len(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += pts[i].distanceTo(pts[i - 1]); return s; }
/* a cloud of points filling an ellipsoid (shell = how much they crowd its surface) */
function ellipsoid(out, n, c, r, col, kind, area, R, shell, filter) {
  let made = 0, guard = 0;
  while (made < n && guard++ < n * 20) {
    const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const rr = R() < shell ? 0.9 + 0.1 * R() : Math.cbrt(R()) * 0.9;
    const p = v3(c.x + Math.cos(th) * s * r.x * rr, c.y + u * r.y * rr, c.z + Math.sin(th) * s * r.z * rr);
    if (filter && !filter(p, rr)) continue;
    out.push({ p, col: typeof col === 'function' ? col(p) : col, kind, area: typeof area === 'function' ? area(p) : area });
    made++;
  }
}
/* dots spread along a path, inside a tube of radius r */
function tube(out, pts, perM, r, col, grp, sz, R) {
  const L = len(pts), n = Math.max(4, Math.round(L * perM));
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + pts[i].distanceTo(pts[i - 1]));
  for (let k = 0; k < n; k++) {
    const d = R() * L; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const t = (d - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]);
    const p = pts[i - 1].clone().lerp(pts[i], t);
    const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * (typeof r === 'function' ? r(d / L) : r);
    p.x += Math.cos(a) * rr; p.y += (R() - 0.5) * rr * 1.2; p.z += Math.sin(a) * rr;
    out.push({ p, col: typeof col === 'function' ? col(d / L) : col, grp, sz: sz || 1 });
  }
}

/* ---------- the blood: pieces of the circulation, joined into full round trips ---------- */
/* kind: 0 heart, 1 artery, 2 capillary, 3 vein. o2: oxygen at the start and end of the piece. step: which caption it belongs to */
function piece(ctrl, kind, o2a, o2b, steps, step) { return { pts: curvePts(ctrl, step || 0.004), kind, o2a, o2b, steps }; }
function buildCirculation(R) {
  const arch = v3(0.01, 1.3, 0.035);
  const pieces = {};
  pieces.raRv = piece([P.RA, v3(-0.018, 1.19, 0.068), P.RV], 0, 0, 0, [1, 2]);
  pieces.lvAorta = piece([P.LA, P.LV, v3(0.008, 1.205, 0.06), v3(0.002, 1.265, 0.062), arch], 0, 1, 1, [4, 5]);
  pieces.aortaDown = piece([arch, v3(0.025, 1.292, 0.0), v3(0.022, 1.22, -0.006), v3(0.018, 1.12, -0.008), v3(0.012, 1.04, 0.0), v3(0.0, 0.975, 0.006)], 1, 1, 1, [6]);
  const svc = [v3(-0.022, 1.3, 0.042), v3(-0.026, 1.26, 0.048), P.RA];
  const ivc = [v3(-0.018, 0.98, 0.012), v3(-0.02, 1.08, 0.016), v3(-0.025, 1.16, 0.04), P.RA];
  /* the lungs: the right ventricle pumps blood up the pulmonary trunk, it splits left and right, fans out in each lung and comes back */
  const lungs = [];
  [1, -1].forEach((sd) => {
    const hil = v3(0.066 * sd, 1.232, 0.03), hil2 = v3(0.064 * sd, 1.22, 0.018), lc = sd > 0 ? P.lungL : P.lungR;
    const art = piece([P.RV, v3(0.012, 1.215, 0.09), v3(0.012, 1.245, 0.066), v3(0.042 * sd + (sd < 0 ? 0.012 : 0), 1.247, 0.042), hil], 1, 0, 0, [2]);
    const vein = piece([hil2, v3(0.044 * sd, 1.214, 0.02), v3(0.03, 1.22, 0.024), P.LA], 3, 1, 1, [4]);
    for (let k = 0; k < 4; k++) {
      const tgt = v3(lc.x + sd * (0.005 + 0.035 * R()), lc.y + (R() - 0.5) * 0.17, lc.z + (R() - 0.5) * 0.07);
      const mid = hil.clone().lerp(tgt, 0.5).add(v3(0, 0, 0.012));
      const cap = piece([hil, mid, tgt, hil2.clone().lerp(tgt, 0.5).add(v3(0, -0.008, -0.01)), hil2], 2, 0, 1, [3]);
      lungs.push({ art, cap, vein, side: sd });
    }
  });
  /* the body loops: arteries out to each part, a hairpin of capillaries, veins back to the heart */
  const regions = [];
  const offset = (pts, d) => pts.map((p) => p.clone().add(d)).reverse();
  const armL = [v3(0.022, 1.296, 0.012), v3(0.06, 1.332, 0.022), v3(0.12, 1.337, 0.012), v3(0.17, 1.312, 0.002), v3(0.24, 1.246, 0.0), v3(0.305, 1.17, 0.012), v3(0.365, 1.118, 0.075), v3(0.425, 1.07, 0.155), v3(0.448, 1.02, 0.222), v3(0.466, 0.972, 0.27)];
  const legL = [v3(0.0, 0.975, 0.006), v3(0.04, 0.925, 0.022), v3(0.08, 0.86, 0.04), v3(0.106, 0.72, 0.034), v3(0.13, 0.58, 0.02), v3(0.15, 0.46, 0.0), v3(0.175, 0.3, -0.004), v3(0.2, 0.15, 0.002), v3(0.213, 0.075, 0.016), v3(0.218, 0.03, 0.09), v3(0.22, 0.02, 0.15)];
  const headL = [arch, v3(0.022, 1.35, 0.042), v3(0.03, 1.41, 0.032), v3(0.04, 1.46, 0.036), v3(0.036, 1.52, 0.05), v3(0.024, 1.57, 0.052)];
  function region(name, art, cap, vein, w) {
    regions.push({ name, w, art: piece(art, 1, 1, 1, [6]), cap: piece(cap, 2, 1, 0, [7], 0.002), vein: piece(vein, 3, 0, 0, [8]) });
  }
  [1, -1].forEach((sd) => {
    const m = (p) => (sd > 0 ? p.clone() : mir(p));
    /* head */
    const ha = headL.map(m); if (sd < 0) ha.splice(1, 0, v3(-0.012, 1.322, 0.042));
    ha[0] = arch.clone();
    const hEnd = ha[ha.length - 1];
    region('head', ha, [hEnd, m(v3(0.04, 1.585, 0.03)), m(v3(0.042, 1.53, 0.02))],
      [m(v3(0.042, 1.53, 0.02)), m(v3(0.046, 1.46, 0.016)), m(v3(0.036, 1.4, 0.022)), sd > 0 ? v3(0.008, 1.335, 0.044) : v3(-0.024, 1.335, 0.044)].concat(svc), 0.075);
    /* arm */
    const aa = armL.map(m); aa.unshift(arch.clone()); if (sd < 0) aa.splice(1, 1, v3(-0.012, 1.322, 0.042));
    const aEnd = aa[aa.length - 1], back = offset(aa.slice(3), v3(0, 0.011, -0.009));
    region('arm', aa, [aEnd, m(v3(0.475, 0.952, 0.29)), back[0]], back.concat([m(v3(0.06, 1.345, 0.036)), v3(0.0, 1.322, 0.046)], svc), 0.075);
    /* leg */
    const la = legL.map(m), lEnd = la[la.length - 1], lback = offset(la.slice(1), v3(-0.012 * sd, 0.004, -0.008));
    region('leg', la, [lEnd, m(v3(0.222, 0.012, 0.19)), lback[0]], lback.concat(ivc), 0.16);
  });
  regions.push({ name: 'gut', w: 0.38, art: piece([v3(0.018, 1.085, -0.006), v3(0.02, 1.062, 0.03), v3(0.01, 1.035, 0.07)], 1, 1, 1, [6]),
    cap: piece([v3(0.01, 1.035, 0.07), v3(-0.012, 1.01, 0.082), v3(-0.022, 1.04, 0.062)], 2, 1, 0, [7], 0.002),
    vein: piece([v3(-0.022, 1.04, 0.062), v3(-0.045, 1.1, 0.052), v3(-0.06, 1.13, 0.046), v3(-0.03, 1.15, 0.032), v3(-0.025, 1.165, 0.042), P.RA], 3, 0, 0, [8]) });
  /* the gut branch leaves the aorta part-way down: cut the downward aorta there */
  const ad = pieces.aortaDown.pts; let cut = 0; while (cut < ad.length - 1 && ad[cut].y > 1.085) cut++;
  const aortaToGut = { pts: ad.slice(0, cut + 1), kind: 1, o2a: 1, o2b: 1, steps: [6] };
  /* every round trip: right heart → one lung → left heart → aorta → one body part → back */
  const trips = [];
  lungs.forEach((lg) => regions.forEach((rg) => {
    const parts = [pieces.raRv, lg.art, lg.cap, lg.vein, pieces.lvAorta];
    if (rg.name === 'leg') parts.push(pieces.aortaDown);
    if (rg.name === 'gut') parts.push(aortaToGut);
    parts.push(rg.art, rg.cap, rg.vein);
    trips.push({ parts, w: rg.w / lungs.length });
  }));
  return { pieces, lungs, regions, trips, aortaToGut };
}
/* a round trip as one list of evenly spaced points, each with its oxygen, speed and caption */
const SPEED = [0.7, 1.0, 0.2, 0.55];
function bake(trip) {
  const pts = [], o2 = [], spd = [], step = [];
  trip.parts.forEach((pc) => {
    const n = pc.pts.length;
    for (let i = 0; i < n; i++) {
      if (pts.length && i === 0) continue;
      const t = i / Math.max(1, n - 1);
      pts.push(pc.pts[i]); o2.push(pc.o2a + (pc.o2b - pc.o2a) * smooth((t - 0.3) / 0.4)); spd.push(SPEED[pc.kind]);
      step.push(pc.steps.length > 1 ? pc.steps[t < 0.5 ? 0 : 1] : pc.steps[0]);
    }
  });
  const cum = new Float32Array(pts.length);
  for (let i = 1; i < pts.length; i++) cum[i] = cum[i - 1] + pts[i].distanceTo(pts[i - 1]);
  return { pts, o2, spd, step, cum, L: cum[cum.length - 1] };
}

/* ---------- the module ---------- */
const TEXT = {
  blood: {
    steps: [
      ['Right atrium', 'Blood comes back from the body, low in oxygen (shown blue here).'],
      ['Right ventricle', 'This chamber squeezes it out to the lungs.'],
      ['Lungs', 'It drops carbon dioxide (the waste gas you breathe out) and picks up oxygen. Now it is bright red.'],
      ['Left atrium', 'Fresh blood from the lungs collects here.'],
      ['Left ventricle', 'The strongest chamber pushes it into the aorta, your biggest artery.'],
      ['Arteries', 'Arteries carry it to the head, arms, legs and organs.'],
      ['Capillaries', 'Tubes thinner than a hair. Oxygen and food pass into the cells, and waste comes back.'],
      ['Veins', 'Veins bring it back to the heart, and the trip starts again.']
    ]
  },
  eye: { name: 'Eyes', icon: '👁️', steps: ['Light comes in through the clear cornea and the pupil, the black hole in the coloured iris.', 'The lens focuses it on the retina at the back of the eye, upside down.', 'About 120 million rods (for dim light) and 6 million cones (for colour) turn the light into electrical signals.', 'The optic nerve carries them to the back of your brain, the visual cortex, which turns the picture the right way up.'], path: 'Eye → optic nerve → back of the brain (visual cortex)', link: '#/sim/eye', linkText: 'See how the eye focuses' },
  ear: { name: 'Ears', icon: '👂', steps: ['The outer ear catches sound waves and funnels them into the ear canal.', 'They shake the eardrum, which moves the three smallest bones in your body: the hammer, anvil and stirrup.', 'In the cochlea, a snail-shaped tube of fluid, about 15,000 hair cells turn the shaking into nerve signals. High notes are picked up near its start, low notes deep inside.', 'The hearing nerve carries the signals to the hearing area on the side of your brain (the auditory cortex).'], path: 'Ear → cochlea → hearing nerve → side of the brain (auditory cortex)', link: '#/sim/ear', linkText: 'See how the ear hears' },
  nose: { name: 'Nose', icon: '👃', steps: ['A smell is made of tiny molecules floating in the air.', 'You breathe them up to a small patch high inside your nose, covered in millions of smell cells.', 'You have about 400 kinds of smell receptor. Each molecule fits some of them, like a key in a lock, and the pattern says what it is.', 'The signal goes to the smell bulb (the olfactory bulb) and then straight to areas for memory and feelings. That is why a smell can bring back a memory in an instant.'], path: 'Nose → smell bulb → memory and feeling areas', link: null },
  tongue: { name: 'Tongue', icon: '👅', steps: ['Taste buds sit in the little bumps on your tongue. Most people have between 2,000 and 8,000.', 'They pick up five basic tastes: sweet, salty, sour, bitter and umami (savoury).', 'The old "tongue map" is a myth: every part of the tongue can taste all five.', 'Most of what you call flavour is really smell. Hold your nose and an apple and a raw potato taste almost the same.'], path: 'Tongue → brainstem → taste area deep in the brain (the insula)', link: null },
  skin: { name: 'Skin (touch)', icon: '✋', steps: ['Skin is your biggest organ, and it is full of tiny sensors.', 'Different sensors feel light touch, pressure, buzzing, heat, cold and pain.', 'Your fingertips have far more touch sensors than your back. That is why Braille is read with the fingertips.', 'Nerves carry the signal up your arm to the spinal cord, then to a strip across the top of your brain where every part of your body has its own patch.'], path: 'Fingertip → arm nerves → spinal cord → top of the brain (the touch strip)', link: null }
};

export async function mount(root, api) {
  const { h, btn } = window.SIMKIT;
  const url = new URL('../assets/body/body.bin', import.meta.url).href;
  const buf = await (await fetch(url)).arrayBuffer();
  if (!root.isConnected) return;
  const R = rng(4242);

  /* ---- read the body particles ---- */
  const dv = new DataView(buf), nB = dv.getUint32(4, true), nT = dv.getUint32(8, true);
  let off = 16;
  const qpos = new Int16Array(buf, off, nB * 3); off += nB * 6;
  const qn = new Int8Array(buf, off, nB * 3); off += nB * 3;
  const reg = new Uint8Array(buf, off, nB); off += nB; if (off % 2) off++;
  const qt = new Int16Array(buf, off, nT * 3);
  const NB = Math.min(nB, mobile ? 17000 : 34000), S = 1 / 16384;

  /* ---- the page parts ---- */
  const wrap = h('div', { class: 'b3' });
  const cv = h('canvas', { class: 'b3-canvas', role: 'img', 'aria-label': 'A see-through human body made of glowing particles. Drag sideways or use the turn slider to turn it all the way round. Inside are the heart, lungs, brain, sense organs and blood vessels.' });
  const labels = h('div', { class: 'b3-labels' });
  const hint = h('div', { class: 'b3-hint' }, [mobile ? '↔ Swipe sideways to turn the body' : '↔ Drag to turn the body all the way round']);
  wrap.appendChild(cv); wrap.appendChild(labels); wrap.appendChild(hint);
  root.appendChild(wrap);

  /* ---- three.js ---- */
  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.02, 20);
  const shared = COMMON_U();

  /* the skin */
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array(NB * 3), nrm = new Float32Array(NB * 3), rg = new Float32Array(NB);
  for (let i = 0; i < NB; i++) {
    for (let k = 0; k < 3; k++) { pos[i * 3 + k] = qpos[i * 3 + k] * S; nrm[i * 3 + k] = qn[i * 3 + k] / 127; }
    rg[i] = reg[i];
  }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aNrm', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('aReg', new THREE.BufferAttribute(rg, 1));
  g.setAttribute('aRnd', new THREE.BufferAttribute(rnd(NB, R), 4));
  const skinU = { uSize: { value: 0.0042 }, uAlpha: { value: 0.75 }, uRegA: { value: new THREE.Vector4() }, uRegB: { value: new THREE.Vector4() } };
  const skin = new THREE.Points(g, pointsMat(SKIN_VERT, skinU)); skin.frustumCulled = false;
  link(skin.material.uniforms);
  scene.add(skin);

  /* the organs */
  const org = [];
  const heartCol = (p) => { const side = (p.x - 0.02) * 0.8 + (p.z - 0.058) * 0.3; return side < 0 ? [0.62, 0.4, 0.98] : [1.0, 0.32, 0.36]; };
  /* the heart: two ventricles shaped like a rounded cone pointing down, forward and to the left, and two atria on top */
  (function heart() {
    const base = v3(0.004, 1.214, 0.05), axis = P.apex.clone().sub(base), L = axis.length(); axis.normalize();
    const s1 = new THREE.Vector3(1, 0, 0).sub(axis.clone().multiplyScalar(axis.x)).normalize(), s2 = new THREE.Vector3().crossVectors(axis, s1);
    const n = mobile ? 1600 : 3200;
    for (let i = 0; i < n; i++) {
      const t = R(), a = R() * Math.PI * 2, rad = 0.036 * Math.pow(1 - t, 0.62) * (0.88 + 0.12 * Math.sin(t * 3.0));
      const rr = R() < 0.7 ? 0.92 + 0.08 * R() : Math.sqrt(R()) * 0.9;
      const p = base.clone().addScaledVector(axis, t * L).addScaledVector(s1, Math.cos(a) * rad * rr * 1.08).addScaledVector(s2, Math.sin(a) * rad * rr * 0.86);
      org.push({ p, col: heartCol(p), kind: 1 });
    }
    ellipsoid(org, mobile ? 380 : 760, v3(-0.028, 1.222, 0.048), v3(0.021, 0.019, 0.02), [0.6, 0.42, 1.0], 2, 0, R, 0.7);
    ellipsoid(org, mobile ? 380 : 760, v3(0.022, 1.232, 0.022), v3(0.022, 0.016, 0.018), [1.0, 0.36, 0.4], 2, 0, R, 0.7);
  })();
  /* the lungs: soft and spongy, the left one has a notch where the heart sits */
  [1, -1].forEach((sd) => {
    const c = sd > 0 ? P.lungL : P.lungR;
    ellipsoid(org, mobile ? 1500 : 3000, c, v3(0.056, 0.118, 0.062), (p) => { const d = Math.abs(p.y - c.y) / 0.118; return [1.0, 0.62 + 0.1 * d, 0.7]; }, 3, 0, R, 0.55,
      (p) => {
        const lx = (p.x - c.x) * sd;
        if (lx < -0.04) return false;                       /* flat inner side */
        if (sd > 0 && p.x < 0.07 && p.y < 1.2 && p.z > 0.04) return false;   /* the heart's notch */
        return true;
      });
  });
  /* the brain, with a groove down the middle, the cerebellum at the back and the brainstem going down into the spinal cord */
  const area = (p) => {
    const ax = Math.abs(p.x);
    if (p.z < 0.0 && p.y > 1.555) return 1;                                 /* sight: the back */
    if (p.y > 1.618 && p.z > 0.012 && p.z < 0.058) return 5;                 /* touch: a strip over the top */
    if (ax > 0.046 && p.y > 1.548 && p.y < 1.598 && p.z > 0.02 && p.z < 0.085) return 2;   /* hearing: the sides */
    if (ax > 0.022 && ax <= 0.046 && p.y > 1.55 && p.y < 1.585 && p.z > 0.025 && p.z < 0.075) return 4;   /* taste: deep inside (the insula) */
    if (ax < 0.03 && p.y < 1.566 && p.z > 0.04 && p.z < 0.1) return 3;      /* smell, memory and feelings: low at the front */
    return 0;
  };
  ellipsoid(org, mobile ? 2400 : 5200, P.brain, v3(0.062, 0.052, 0.08), [0.78, 0.66, 1.0], 4, area, R, 0.62,
    (p) => Math.abs(p.x) > 0.0025 && !(p.y < 1.548 && p.z < 0.01));
  ellipsoid(org, mobile ? 500 : 1000, v3(0, 1.537, -0.008), v3(0.046, 0.022, 0.03), [0.7, 0.6, 0.98], 4, 0, R, 0.6);
  const cord = curvePts([v3(0, 1.55, 0.02), v3(0, 1.5, 0.004), v3(0, 1.44, -0.012), v3(0, 1.38, -0.018), v3(0, 1.3, -0.03), v3(0, 1.2, -0.028), v3(0, 1.1, -0.024), v3(0, 1.04, -0.022)], 0.003);
  cord.forEach((p) => { for (let k = 0; k < 3; k++) org.push({ p: p.clone().add(v3((R() - 0.5) * 0.008, 0, (R() - 0.5) * 0.008)), col: [1.0, 0.86, 0.5], kind: 9 }); });
  /* the eyes: white balls with a coloured iris and a dark pupil at the front */
  [1, -1].forEach((sd) => {
    const c = sd > 0 ? P.eyeL : mir(P.eyeL);
    for (let i = 0; i < (mobile ? 200 : 360); i++) {
      const u = R() * 2 - 1, th = R() * Math.PI * 2, s = Math.sqrt(1 - u * u), d = v3(Math.cos(th) * s, u, Math.sin(th) * s);
      const fz = d.z;
      if (fz > 0.975) continue;                                            /* the pupil: an opening */
      const col = fz > 0.86 ? [0.3, 0.55, 1.0] : [0.62, 0.64, 0.74];
      org.push({ p: c.clone().addScaledVector(d, P.eyeRad), col, kind: 5 });
    }
  });
  /* the inner ears: the snail-shaped cochlea and the three balance loops */
  [1, -1].forEach((sd) => {
    const c = v3(0.056 * sd, 1.528, 0.042);
    for (let i = 0; i < (mobile ? 150 : 300); i++) {
      const t = R(), a = t * Math.PI * 5, r = 0.0055 * (1 - 0.7 * t);
      org.push({ p: v3(c.x + sd * t * 0.004, c.y + Math.sin(a) * r, c.z + Math.cos(a) * r).add(v3((R() - 0.5) * 0.0015, (R() - 0.5) * 0.0015, (R() - 0.5) * 0.0015)), col: [1.0, 0.75, 0.35], kind: 6 });
    }
    for (let k = 0; k < 3; k++) for (let i = 0; i < (mobile ? 40 : 80); i++) {
      const a = R() * Math.PI * 2, r = 0.0038, q = v3(0.062 * sd, 1.537, 0.032);
      const p = k === 0 ? v3(q.x, q.y + Math.cos(a) * r, q.z + Math.sin(a) * r) : k === 1 ? v3(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, q.z - 0.004) : v3(q.x + Math.cos(a) * r, q.y + 0.004, q.z + Math.sin(a) * r);
      org.push({ p, col: [1.0, 0.82, 0.45], kind: 6 });
    }
  });
  /* the smell bulbs, just under the front of the brain */
  [1, -1].forEach((sd) => ellipsoid(org, mobile ? 70 : 140, v3(0.007 * sd, 1.548, 0.1), v3(0.004, 0.003, 0.011), [0.5, 1.0, 0.62], 7, 0, R, 0.4));
  ellipsoid(org, mobile ? 60 : 120, v3(0, 1.537, 0.128), v3(0.012, 0.006, 0.01), [0.5, 1.0, 0.62], 7, 0, R, 0.3);
  /* the tongue (from the body model) */
  for (let i = 0; i < nT; i += mobile ? 2 : 1) org.push({ p: v3(qt[i * 3] * S, qt[i * 3 + 1] * S, qt[i * 3 + 2] * S), col: [1.0, 0.5, 0.62], kind: 8 });

  const no = org.length, op = new Float32Array(no * 3), oc = new Float32Array(no * 3), ok = new Float32Array(no * 2);
  org.forEach((o, i) => { o.p.toArray(op, i * 3); oc[i * 3] = o.col[0]; oc[i * 3 + 1] = o.col[1]; oc[i * 3 + 2] = o.col[2]; ok[i * 2] = o.kind; ok[i * 2 + 1] = o.area || 0; });
  const og = new THREE.BufferGeometry();
  og.setAttribute('position', new THREE.BufferAttribute(op, 3));
  og.setAttribute('aCol', new THREE.BufferAttribute(oc, 3));
  og.setAttribute('aKind', new THREE.BufferAttribute(ok, 2));
  og.setAttribute('aRnd', new THREE.BufferAttribute(rnd(no, R), 4));
  const orgU = { uSize: { value: 0.0036 }, uBeatV: { value: 0 }, uBeatA: { value: 0 }, uBreath: { value: 0 }, uArea: { value: 0 }, uFocus: { value: 0 },
    uShow: { value: new THREE.Vector4(1, 1, 1, 1) }, uShow2: { value: new THREE.Vector4(1, 1, 1, 1) },
    uHeartC: { value: v3(0.025, 1.18, 0.062) }, uLungL: { value: P.lungL.clone() }, uLungR: { value: P.lungR.clone() } };
  const organs = new THREE.Points(og, pointsMat(ORGAN_VERT, orgU)); organs.frustumCulled = false;
  link(organs.material.uniforms);
  scene.add(organs);

  /* the blood vessels (fixed dots) and the nerves */
  const circ = buildCirculation(R);
  const ves = [];
  const colAt = (o2) => [DEOXY[0] + (OXY[0] - DEOXY[0]) * o2, DEOXY[1] + (OXY[1] - DEOXY[1]) * o2, DEOXY[2] + (OXY[2] - DEOXY[2]) * o2];
  const dens = mobile ? 900 : 1900;
  const addPiece = (pc, r) => tube(ves, pc.pts, pc.kind === 2 ? dens * 0.5 : dens, r, (t) => colAt(pc.o2a + (pc.o2b - pc.o2a) * smooth((t - 0.3) / 0.4)), 0, 1, R);
  const done = new Set();
  const addOnce = (pc, r) => { if (!done.has(pc)) { done.add(pc); addPiece(pc, r); } };
  addOnce(circ.pieces.lvAorta, 0.008); addOnce(circ.pieces.aortaDown, 0.007); addOnce(circ.pieces.raRv, 0.006);
  circ.lungs.forEach((lg) => { addOnce(lg.art, 0.006); addOnce(lg.cap, 0.0025); addOnce(lg.vein, 0.005); });
  circ.regions.forEach((rgn) => { addOnce(rgn.art, rgn.name === 'leg' || rgn.name === 'gut' ? 0.0045 : 0.0035); addOnce(rgn.cap, 0.003); addOnce(rgn.vein, 0.0045); });
  /* the nerve path of each sense, from the organ to its area of the brain */
  const NERVE = {
    eye: [v3(0.031, 1.545, 0.1), v3(0.014, 1.54, 0.078), v3(0, 1.536, 0.07), v3(0.02, 1.55, 0.035), v3(0.016, 1.57, -0.005), v3(0.01, 1.585, -0.028)],
    ear: [v3(0.056, 1.528, 0.042), v3(0.03, 1.518, 0.03), v3(0.008, 1.51, 0.012), v3(0.03, 1.545, 0.04), v3(0.056, 1.572, 0.05)],
    nose: [v3(0, 1.508, 0.156), v3(0, 1.53, 0.138), v3(0.006, 1.548, 0.104), v3(0.018, 1.552, 0.07), v3(0.022, 1.556, 0.05)],
    tongue: [v3(0, 1.472, 0.1), v3(0.012, 1.48, 0.06), v3(0.006, 1.505, 0.015), v3(0.025, 1.55, 0.04), v3(0.036, 1.567, 0.055)],
    skin: [P.tipL.clone(), P.wristL.clone(), v3(0.37, 1.115, 0.075), v3(0.313, 1.166, 0.0), v3(0.23, 1.255, -0.004), v3(0.16, 1.335, -0.006), v3(0.06, 1.385, -0.01), v3(0, 1.4, -0.016), v3(0, 1.47, -0.004), v3(0, 1.52, 0.012), v3(0.02, 1.6, 0.03), v3(0.035, 1.632, 0.036)]
  };
  /* each sense's nerve dots sit together in the buffer, so only the chosen one is shown */
  const nervePts = {}, nerveRange = {};
  SENSES.forEach((sn) => { nervePts[sn] = curvePts(NERVE[sn], 0.002); const a = ves.length; tube(ves, nervePts[sn], mobile ? 1200 : 2400, 0.0015, [1.0, 0.86, 0.42], 1, 0.9, R); nerveRange[sn] = [a, ves.length]; });
  const vesN = ves.length, vp = new Float32Array(vesN * 3), vc = new Float32Array(vesN * 3), vs = new Float32Array(vesN), vgp = new Float32Array(vesN);
  ves.forEach((d, i) => { d.p.toArray(vp, i * 3); vc[i * 3] = d.col[0]; vc[i * 3 + 1] = d.col[1]; vc[i * 3 + 2] = d.col[2]; vs[i] = d.sz; vgp[i] = d.grp; });
  const vgeo = new THREE.BufferGeometry();
  vgeo.setAttribute('position', new THREE.BufferAttribute(vp, 3));
  vgeo.setAttribute('aCol', new THREE.BufferAttribute(vc, 3));
  vgeo.setAttribute('aSz', new THREE.BufferAttribute(vs, 1));
  vgeo.setAttribute('aGrp', new THREE.BufferAttribute(vgp, 1));
  vgeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd(vesN, R), 4));
  const vesU = { uSize: { value: 0.0034 }, uGrp: { value: new THREE.Vector4(1, 0, 0, 0) }, uBeatV: { value: 0 } };
  const vessels = new THREE.Points(vgeo, pointsMat(DOT_VERT, vesU)); vessels.frustumCulled = false;
  link(vessels.material.uniforms);
  scene.add(vessels);

  /* moving dots: blood cells (group 0) and nerve signals (group 1) */
  const trips = circ.trips.map((t) => Object.assign(bake(t), { w: t.w }));
  const NC = mobile ? 900 : 2000, NS = 28, NM = NC + NS;
  const cells = [];
  const wsum = trips.reduce((s, t) => s + t.w, 0);
  for (let i = 0; i < NC; i++) {
    let x = R() * wsum, k = 0; while (k < trips.length - 1 && x > trips[k].w) { x -= trips[k].w; k++; }
    cells.push({ trip: k, d: R() * trips[k].L, j: 0, v: 0.85 + 0.3 * R() });
  }
  const mp = new Float32Array(NM * 3), mc = new Float32Array(NM * 3), msz = new Float32Array(NM), mg = new Float32Array(NM);
  for (let i = 0; i < NM; i++) { msz[i] = i < NC ? 1.25 : 1.8; mg[i] = i < NC ? 0 : 1; }
  msz[0] = 1.25;
  const mgeo = new THREE.BufferGeometry();
  mgeo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  mgeo.setAttribute('aCol', new THREE.BufferAttribute(mc, 3));
  mgeo.setAttribute('aSz', new THREE.BufferAttribute(msz, 1));
  mgeo.setAttribute('aGrp', new THREE.BufferAttribute(mg, 1));
  mgeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd(NM, R), 4));
  const movU = { uSize: { value: 0.0042 }, uGrp: { value: new THREE.Vector4(1, 0, 0, 0) }, uBeatV: { value: 0 } };
  const movers = new THREE.Points(mgeo, pointsMat(DOT_VERT, movU)); movers.frustumCulled = false;
  link(movers.material.uniforms);
  scene.add(movers);
  /* the cell you follow: a bright ring around it */
  const ringU = { uSize: { value: 0.03 }, uGrp: { value: new THREE.Vector4(0, 0, 0, 0) }, uBeatV: { value: 0 } };
  const rgeo = new THREE.BufferGeometry();
  rgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3));
  rgeo.setAttribute('aCol', new THREE.BufferAttribute(new Float32Array([1.4, 1.35, 1.2]), 3));
  rgeo.setAttribute('aSz', new THREE.BufferAttribute(new Float32Array([1]), 1));
  rgeo.setAttribute('aGrp', new THREE.BufferAttribute(new Float32Array([0]), 1));
  rgeo.setAttribute('aRnd', new THREE.BufferAttribute(new Float32Array([0.5, 0.5, 0.6, 1]), 4));
  const ringPt = new THREE.Points(rgeo, pointsMat(DOT_VERT, ringU)); ringPt.frustumCulled = false;
  link(ringPt.material.uniforms);
  scene.add(ringPt);

  function rnd(n, r) { const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = r(); return a; }
  function link(u) { u.uTime = shared.uTime; u.uScale = shared.uScale; u.uPR = shared.uPR; u.uLight = shared.uLight; }

  /* ---- controls ---- */
  let mode = 'blood', sense = null, bpm = 70, follow = false, paused = reduce, auto = !reduce, zoomHeart = false;
  const seen = { senses: new Set(), followed: false, rate: false, turned: 0 };
  const modes = h('div', { class: 'mode-switch b3-modes' });
  function drawModes() {
    modes.innerHTML = '';
    [['blood', '🩸 Blood flow'], ['senses', '🖐️ The five senses']].forEach((m) => modes.appendChild(h('button', { type: 'button', class: mode === m[0] ? 'on' : '', 'aria-pressed': mode === m[0] ? 'true' : 'false', onclick: () => setMode(m[0]) }, [m[1]])));
  }
  const turnVal = h('b', {}, ['0°']);
  const turn = h('input', { type: 'range', min: '0', max: '359', value: '0', 'aria-label': 'Turn the body (degrees)' });
  turn.addEventListener('input', () => { yaw = +turn.value * Math.PI / 180; yawV = 0; auto = false; drawAuto(); seen.turned += 0.3; check(); });
  const autoBtn = btn('', () => { auto = !auto; drawAuto(); }, 'sm');
  function drawAuto() { autoBtn.textContent = auto ? '⏸️ Stop turning' : '🔄 Turn slowly'; autoBtn.classList.toggle('primary', auto); }
  const views = h('div', { class: 'b3-views' }, [
    btn('Front', () => turnTo(0), 'sm'), btn('Side', () => turnTo(Math.PI / 2), 'sm'), btn('Back', () => turnTo(Math.PI), 'sm'), autoBtn
  ]);
  const playBtn = btn('', () => { paused = !paused; drawPlay(); }, 'sm');
  function drawPlay() { playBtn.textContent = paused ? '▶️ Play' : '⏸️ Pause'; }
  const turnRow = h('div', { class: 'b3-turn' }, [h('label', { class: 'field' }, [h('span', {}, ['🔄 Turn: ', turnVal]), turn]), views]);
  const panel = h('div', { class: 'b3-panel', 'aria-live': 'polite' });
  root.appendChild(h('div', { class: 'controls b3-top' }, [modes, playBtn]));
  root.appendChild(turnRow);
  root.appendChild(panel);
  drawModes(); drawAuto(); drawPlay();

  /* blood mode panel */
  const bpmVal = h('b', {}, ['70']), outVal = h('b', {}, ['']);
  const bpmIn = h('input', { type: 'range', min: '45', max: '180', value: '70', 'aria-label': 'Heart rate (beats per minute)' });
  bpmIn.addEventListener('input', () => { bpm = +bpmIn.value; seen.rate = true; drawBpm(); check(); });
  function drawBpm() {
    bpmVal.textContent = bpm;
    const sv = 70 + Math.max(0, Math.min(1, (bpm - 70) / 80)) * 30;   /* each beat pushes out a little more when you exercise */
    outVal.textContent = (bpm * sv / 1000).toFixed(1) + ' litres a minute';
  }
  const stepList = h('ol', { class: 'b3-steps' }, TEXT.blood.steps.map((s) => h('li', {}, [h('b', {}, [s[0]]), ' ', s[1]])));
  const followBtn = btn('', () => { follow = !follow; if (follow) { seen.followed = true; pickFollow(); check(); } drawFollow(); }, 'sm');
  function drawFollow() { followBtn.textContent = follow ? '✕ Stop following' : '🔴 Follow one blood cell'; followBtn.classList.toggle('primary', follow); stepList.classList.toggle('on', follow); }
  const zoomBtn = btn('', () => { zoomHeart = !zoomHeart; drawZoom(); }, 'sm');
  function drawZoom() { zoomBtn.textContent = zoomHeart ? '🔍 Whole body' : '🔍 Zoom to the heart'; }
  const bloodPanel = h('div', { class: 'b3-blood' }, [
    h('label', { class: 'field' }, [h('span', {}, ['💓 Heart rate: ', bpmVal, ' beats a minute']), bpmIn]),
    h('div', { class: 'btns' }, [btn('😴 Resting (70)', () => setBpm(70), 'sm'), btn('🏃 Running (150)', () => setBpm(150), 'sm'), followBtn, zoomBtn]),
    h('p', { class: 'b3-out' }, ['Your heart is pumping about ', outVal, '. ', h('span', { class: 'muted' }, ['Each beat pushes out roughly a small glass of blood (about 70 ml at rest).'])]),
    stepList,
    h('p', { class: 'muted b3-note' }, ['Blood is always red: bright red with oxygen, darker red without. Pictures (and this one) show oxygen-poor blood in blue. Veins only look blue through your skin.'])
  ]);
  function setBpm(v) { bpm = v; bpmIn.value = String(v); seen.rate = true; drawBpm(); check(); }
  drawBpm(); drawFollow(); drawZoom();

  /* senses mode panel */
  const senseBtns = h('div', { class: 'b3-sense-btns' });
  const senseBox = h('div', { class: 'b3-sense' });
  const sensesPanel = h('div', { class: 'b3-senses' }, [senseBtns, senseBox]);
  function drawSenseBtns() {
    senseBtns.innerHTML = '';
    SENSES.forEach((s) => senseBtns.appendChild(h('button', { type: 'button', class: 'btn sm' + (sense === s ? ' primary' : ''), 'aria-pressed': sense === s ? 'true' : 'false', onclick: () => pickSense(s) }, [TEXT[s].icon + ' ' + TEXT[s].name])));
  }
  function drawSense() {
    senseBox.innerHTML = '';
    if (!sense) { senseBox.appendChild(h('p', { class: 'muted' }, ['Pick a sense. It lights up on the body, the camera moves in, and you can watch its signal travel to the brain.'])); return; }
    const T = TEXT[sense];
    senseBox.appendChild(h('h4', {}, [T.icon + ' How your ' + T.name.toLowerCase().replace(' (touch)', '') + ' work' + (sense === 'skin' ? 's' : '')]));
    senseBox.appendChild(h('ol', { class: 'b3-steps on' }, T.steps.map((s) => h('li', {}, [s]))));
    senseBox.appendChild(h('p', { class: 'b3-path' }, ['⚡ Signal path: ', h('b', {}, [T.path])]));
    if (T.link) senseBox.appendChild(h('a', { class: 'btn sm', href: T.link }, [T.linkText + ' →']));
  }
  function pickSense(s) { sense = sense === s ? null : s; if (sense) { seen.senses.add(sense); check(); } drawSenseBtns(); drawSense(); setLabels(); sparkT = 0; }
  drawSenseBtns(); drawSense();

  function setMode(m) {
    mode = m; drawModes();
    panel.innerHTML = '';
    panel.appendChild(m === 'blood' ? bloodPanel : sensesPanel);
    if (m !== 'senses') sense = null;
    drawSenseBtns(); drawSense(); setLabels();
  }
  function check() { if (seen.senses.size >= 2 && (seen.followed || seen.rate || seen.turned >= 3)) api.done(); }
  function turnTo(a) { const cur = ((yaw % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI); let d = a - cur; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turnGoal = yaw + d; auto = false; drawAuto(); seen.turned += 1; check(); }

  /* ---- labels on the picture ---- */
  const LAB = {
    blood: [['Heart', v3(0.04, 1.16, 0.075)], ['Lungs', v3(-0.1, 1.26, 0.03)], ['Aorta', v3(0.012, 1.302, 0.035)], ['Arteries', v3(0.118, 0.64, 0.03)], ['Veins', v3(-0.13, 0.56, 0.02)], ['Capillaries', v3(0.466, 0.972, 0.27)]],
    senses: [['Eyes', P.eyeL, 'eye'], ['Ears', P.earL, 'ear'], ['Nose', P.nose, 'nose'], ['Tongue', v3(0, 1.47, 0.11), 'tongue'], ['Skin', P.tipL, 'skin'], ['Brain', v3(0, 1.64, 0.05)]]
  };
  let labEls = [];
  function setLabels() {
    labels.innerHTML = ''; labEls = [];
    LAB[mode].forEach((L) => {
      const e = L[2] ? h('button', { type: 'button', class: 'b3-lab' + (sense === L[2] ? ' on' : ''), onclick: () => pickSense(L[2]) }, [L[0]]) : h('span', { class: 'b3-lab' }, [L[0]]);
      labels.appendChild(e); labEls.push({ e, p: L[1] });
    });
  }
  setMode('blood');

  /* ---- turning ---- */
  let yaw = 0.5, yawV = 0, pitch = 0.1, turnGoal = null, drag = null;
  cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; yawV = 0; turnGoal = null; auto = false; drawAuto(); cv.setPointerCapture(e.pointerId); hint.classList.add('gone'); });
  cv.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), dt = Math.max(1, now - drag.t);
    yaw -= dx * 0.009; pitch = clamp(pitch + dy * 0.004, -0.35, 0.55);
    yawV = -dx * 0.009 / (dt / 1000) * 0.6;
    seen.turned += Math.abs(dx * 0.009);
    drag.x = e.clientX; drag.y = e.clientY; drag.t = now;
  });
  const endDrag = (e) => { if (drag && e.pointerId === drag.id) { drag = null; check(); } };
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
  cv.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') { yaw += 0.2; auto = false; } else if (e.key === 'ArrowRight') { yaw -= 0.2; auto = false; } });
  cv.tabIndex = 0;

  /* ---- the camera: whole body, the chest, or close to the sense you picked ---- */
  const VIEWS = { full: [v3(0, 0.84, 0.03), 3.75], chest: [v3(0.0, 1.2, 0.04), 0.95], head: [v3(0, 1.545, 0.06), 0.62], arm: [v3(0.2, 1.29, 0.08), 1.62] };
  const tgt = VIEWS.full[0].clone(); let dist = VIEWS.full[1];
  function view() {
    if (mode === 'senses' && sense) return sense === 'skin' ? VIEWS.arm : VIEWS.head;
    if (mode === 'blood' && zoomHeart) return VIEWS.chest;
    return VIEWS.full;
  }

  /* ---- size ---- */
  let W = 1, H = 1;
  function resize() {
    W = wrap.clientWidth || 600; H = Math.round(clamp(W * (W < 560 ? 1.25 : 0.68), 380, 600));
    const PR = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 1.75);
    renderer.setPixelRatio(PR); renderer.setSize(W, H, false); cv.style.height = H + 'px'; wrap.style.height = H + 'px';
    camera.aspect = W / H; camera.updateProjectionMatrix();
    shared.uScale.value = H * PR / (2 * Math.tan(camera.fov * Math.PI / 360)); shared.uPR.value = PR;
  }
  resize();
  const onResize = () => resize();
  window.addEventListener('resize', onResize);

  /* ---- the follow-one-cell game ---- */
  let fIdx = 0;
  function pickFollow() { fIdx = 0; const c = cells[0]; c.trip = 0; c.d = 0; }

  /* ---- animation ---- */
  let t = 0, last = performance.now(), raf = 0, alive = true, beatPh = 0, breathPh = 0, sparkT = 0, slid = 0;
  const tmp = v3(0, 0, 0), proj = v3(0, 0, 0);
  function beat(ph) {
    const a = ph < 0.13 ? Math.sin(Math.PI * ph / 0.13) : 0;
    const v = ph > 0.15 && ph < 0.47 ? Math.sin(Math.PI * (ph - 0.15) / 0.32) : 0;
    return [a, v];
  }
  function frame() {
    if (!alive) return;
    if (!root.isConnected) { stop(); return; }
    const now = performance.now(), raw = Math.min(0.05, (now - last) / 1000); last = now;
    const dt = paused ? 0 : raw;
    t += dt;
    /* turning: drag, slider, buttons or the slow automatic turn */
    if (!drag) {
      if (turnGoal != null) { const d = turnGoal - yaw; yaw += d * (1 - Math.pow(0.002, raw)); if (Math.abs(d) < 0.002) { yaw = turnGoal; turnGoal = null; } }
      else { yaw += yawV * raw; yawV *= Math.pow(0.04, raw); if (auto) yaw += 0.22 * raw; }
    }
    if ((slid += raw) > 0.1) { slid = 0; const deg = Math.round((((-yaw * 180 / Math.PI) % 360) + 360) % 360); if (document.activeElement !== turn) turn.value = String(deg); turnVal.textContent = deg + '°'; }
    const V = view();
    tgt.lerp(V[0], 1 - Math.pow(0.02, raw)); dist += (V[1] - dist) * (1 - Math.pow(0.02, raw));
    const d = dist * (W < H ? 0.9 : 1);
    camera.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * d, tgt.y + Math.sin(pitch) * d, tgt.z + Math.cos(yaw) * Math.cos(pitch) * d);
    camera.lookAt(tgt);
    /* heart and lungs */
    beatPh = (beatPh + dt * bpm / 60) % 1;
    const [ba, bv] = beat(beatPh);
    breathPh = (breathPh + dt * (12 + (bpm - 60) * 0.12) / 60) % 1;
    orgU.uBeatA.value = ba; orgU.uBeatV.value = bv; orgU.uBreath.value = Math.sin(breathPh * Math.PI * 2);
    vesU.uBeatV.value = bv; movU.uBeatV.value = bv;
    shared.uTime.value = t;
    shared.uLight.value = window.simIsDark && !window.simIsDark() ? 1 : 0;
    /* what shows in each mode */
    const blood = mode === 'blood', light = shared.uLight.value > 0.5;
    /* on a light page the particles are drawn as fine ink, so the skin needs a little more */
    skinU.uAlpha.value = (blood ? 0.62 : 0.8) * (light ? 1.7 : 1); skinU.uSize.value = light ? 0.0052 : 0.0042;
    orgU.uShow.value.set(blood ? 1 : 0.3, blood ? 0.9 : 0.25, blood ? 0.55 : 0.9, blood ? 0.35 : (sense === 'eye' ? 1 : 0.75));
    orgU.uShow2.value.set(blood ? 0.2 : (sense === 'ear' ? 1 : 0.6), blood ? 0.2 : (sense === 'nose' ? 1 : 0.6), blood ? 0.2 : (sense === 'tongue' ? 1 : 0.55), blood ? 0.25 : (sense === 'skin' ? 1 : 0.45));
    orgU.uArea.value = sense ? SENSES.indexOf(sense) + 1 : 0;
    orgU.uFocus.value = !sense ? 0 : sense === 'eye' ? 5 : sense === 'ear' ? 6 : sense === 'nose' ? 7 : sense === 'tongue' ? 8 : 0;
    const pulse = 0.75 + 0.25 * Math.sin(t * 4);
    skinU.uRegA.value.set(sense === 'ear' ? pulse : 0, sense === 'ear' ? pulse : 0, sense === 'nose' ? pulse : 0, sense === 'tongue' ? pulse : 0);
    skinU.uRegB.value.set(sense === 'skin' ? 0.55 * pulse : 0, sense === 'skin' ? 0.55 * pulse : 0, sense === 'skin' ? pulse : 0, sense === 'skin' ? pulse : 0);
    vesU.uGrp.value.set(blood ? 1 : 0.12, sense ? 1 : 0, 0, 0);
    movU.uGrp.value.set(blood ? 1 : 0.0, sense ? 1 : 0, 0, 0);
    /* only the chosen sense's nerve is drawn */
    updateNerves();
    /* the blood cells move along their round trips: quick in arteries, slow in capillaries */
    const sp = 0.3 * (0.4 + 0.6 * bpm / 70) * (1 + 0.8 * bv);
    for (let i = 0; i < NC; i++) {
      const c = cells[i], tr = trips[c.trip];
      if (dt > 0) {
        let j = c.j; while (j < tr.cum.length - 1 && tr.cum[j + 1] < c.d) j++; while (j > 0 && tr.cum[j] > c.d) j--;
        c.j = j;
        c.d += sp * c.v * tr.spd[j] * dt;
        if (c.d >= tr.L) {
          c.d -= tr.L; c.j = 0;
          if (i !== fIdx || !follow) { let x = R() * wsum, k = 0; while (k < trips.length - 1 && x > trips[k].w) { x -= trips[k].w; k++; } c.trip = k; }
          else c.trip = (c.trip + 7) % trips.length;
        }
      }
      const T2 = trips[c.trip];
      let j = Math.min(c.j, T2.cum.length - 2); while (j < T2.cum.length - 2 && T2.cum[j + 1] < c.d) j++;
      const f = clamp((c.d - T2.cum[j]) / Math.max(1e-6, T2.cum[j + 1] - T2.cum[j]), 0, 1);
      const a = T2.pts[j], b = T2.pts[j + 1];
      mp[i * 3] = a.x + (b.x - a.x) * f; mp[i * 3 + 1] = a.y + (b.y - a.y) * f; mp[i * 3 + 2] = a.z + (b.z - a.z) * f;
      const o2 = T2.o2[j], cl = colAt(o2), hot = follow && i === fIdx ? 1.6 : 1;
      mc[i * 3] = cl[0] * 1.25 * hot; mc[i * 3 + 1] = cl[1] * 1.25 * hot; mc[i * 3 + 2] = cl[2] * 1.25 * hot;
      if (follow && i === fIdx) {
        const rp = ringPt.geometry.attributes.position; rp.setXYZ(0, mp[i * 3], mp[i * 3 + 1], mp[i * 3 + 2]); rp.needsUpdate = true;
        markStep(T2.step[j]);
      }
    }
    msz[fIdx] = follow ? 2.6 : 1.25; mgeo.attributes.aSz.needsUpdate = true;
    ringU.uGrp.value.set(follow && blood ? 0.9 + 0.1 * Math.sin(t * 6) : 0, 0, 0, 0);
    /* nerve signals: bright sparks running from the sense organ to the brain */
    const np = sense ? nervePts[sense] : null;
    sparkT += dt;
    for (let s = 0; s < NS; s++) {
      const i = NC + s;
      if (!np) { mp[i * 3] = 0; mp[i * 3 + 1] = -5; mp[i * 3 + 2] = 0; continue; }
      const u = ((sparkT * 0.45 + s / NS) % 1), k = Math.min(np.length - 1, Math.floor(u * (np.length - 1)));
      const pnt = np[k];
      mp[i * 3] = pnt.x; mp[i * 3 + 1] = pnt.y; mp[i * 3 + 2] = pnt.z;
      const fade = Math.sin(Math.PI * u);
      mc[i * 3] = 1.6 * fade; mc[i * 3 + 1] = 1.35 * fade; mc[i * 3 + 2] = 0.5 * fade;
    }
    mgeo.attributes.position.needsUpdate = true; mgeo.attributes.aCol.needsUpdate = true;
    renderer.render(scene, camera);
    placeLabels();
    raf = requestAnimationFrame(frame);
  }
  /* hide the nerve dots that do not belong to the chosen sense */
  let shownNerve = null;
  function updateNerves() {
    if (shownNerve === sense) return;
    shownNerve = sense;
    SENSES.forEach((sn) => { const [a, b] = nerveRange[sn]; for (let i = a; i < b; i++) vgp[i] = sn === sense ? 1 : 3; });
    vgeo.attributes.aGrp.needsUpdate = true;
  }
  let lastStep = -1;
  function markStep(sid) {
    if (sid === lastStep) return; lastStep = sid;
    [].forEach.call(stepList.children, (li, i) => li.classList.toggle('now', i === sid - 1));
  }
  /* labels sit beside their point; one that would cover another slides down below it */
  function placeLabels() {
    const boxes = [];
    labEls.forEach((L) => {
      proj.copy(L.p).project(camera);
      const x = (proj.x * 0.5 + 0.5) * W, y = (-proj.y * 0.5 + 0.5) * H;
      if (!(proj.z < 1 && x > 8 && x < W - 8 && y > 8 && y < H - 8)) { L.e.style.visibility = 'hidden'; return; }
      if (!L.w) L.w = L.e.offsetWidth || 60;
      const right = x < W * 0.72;
      L.x = right ? x + 6 : x - L.w - 6; L.y = y - 11; boxes.push(L);
    });
    boxes.sort((a, b) => a.y - b.y);
    for (let i = 1; i < boxes.length; i++) for (let j = 0; j < i; j++) {
      const A = boxes[j], B = boxes[i];
      if (B.x < A.x + A.w + 4 && B.x + B.w + 4 > A.x && B.y < A.y + 25) B.y = A.y + 25;
    }
    boxes.forEach((L) => { L.e.style.visibility = ''; L.e.style.transform = 'translate(' + Math.round(L.x) + 'px,' + Math.round(L.y) + 'px)'; });
  }
  function stop() {
    alive = false; cancelAnimationFrame(raf);
    window.removeEventListener('resize', onResize); io.disconnect();
    [skin, organs, vessels, movers, ringPt].forEach((o) => { o.geometry.dispose(); o.material.dispose(); });
    renderer.dispose();
    if (renderer.forceContextLoss) renderer.forceContextLoss();
  }
  /* keep the page light: only draw while the body is on screen */
  const io = new IntersectionObserver((en) => { const v = en[en.length - 1].isIntersecting; if (v && alive && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } else if (!v) { cancelAnimationFrame(raf); raf = 0; } });
  io.observe(wrap);
  raf = requestAnimationFrame(frame);
  /* leaving the page: free the graphics memory straight away */
  window.addEventListener('hashchange', function onHash() { window.removeEventListener('hashchange', onHash); setTimeout(() => { if (!root.isConnected && alive) stop(); }, 0); });
}
