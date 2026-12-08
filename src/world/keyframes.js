import * as THREE from 'three';

// ─── Time of day ────────────────────────────────────────────────────────────
// The page is one day on the farm: sunrise at the top, night at the bottom.
// Each stop is a look for the sky, the light and the haze.
const TOD_STOPS = [
  { t: 0.0, top: '#040a18', hor: '#101f3b', low: '#0a1322', fog: '#0c1628', sun: '#9db4e6', sunI: 0.55, hemiS: '#3a5288', hemiG: '#0c0f14', hemiI: 0.7, elev: -22, sunVis: 0, moon: 1, stars: 1, night: 1, fogD: 0.00019 },
  { t: 0.1, top: '#2a3c74', hor: '#e9967a', low: '#7a5c6c', fog: '#c08e8a', sun: '#ff9358', sunI: 1.2, hemiS: '#8fa5d4', hemiG: '#4a3a2c', hemiI: 0.9, elev: 1, sunVis: 0.8, moon: 0.2, stars: 0.2, night: 0.3, fogD: 0.00021 },
  { t: 0.16, top: '#5a83c2', hor: '#ffc08a', low: '#e3b994', fog: '#efc6a2', sun: '#ffae63', sunI: 2.6, hemiS: '#c3d2ea', hemiG: '#74603f', hemiI: 1.15, elev: 4, sunVis: 1, moon: 0, stars: 0, night: 0, fogD: 0.00018 },
  { t: 0.3, top: '#3f86d6', hor: '#cfe6f3', low: '#cfe0e6', fog: '#d2e5ef', sun: '#fff0d6', sunI: 3.0, hemiS: '#cfe3f5', hemiG: '#7a7250', hemiI: 1.25, elev: 34, sunVis: 1, moon: 0, stars: 0, night: 0, fogD: 0.000135 },
  { t: 0.5, top: '#3a80d0', hor: '#d9edf6', low: '#d5e6ec', fog: '#d8eaf3', sun: '#ffffff', sunI: 3.2, hemiS: '#d4e7f7', hemiG: '#7f7656', hemiI: 1.3, elev: 62, sunVis: 1, moon: 0, stars: 0, night: 0, fogD: 0.00013 },
  { t: 0.66, top: '#4886cc', hor: '#e8e6d0', low: '#e0ddc8', fog: '#e4e1cc', sun: '#fff0c8', sunI: 3.0, hemiS: '#d6e2ee', hemiG: '#7c7050', hemiI: 1.25, elev: 38, sunVis: 1, moon: 0, stars: 0, night: 0, fogD: 0.00014 },
  { t: 0.78, top: '#6782b8', hor: '#ffc680', low: '#e9b788', fog: '#f0c48e', sun: '#ffb455', sunI: 2.7, hemiS: '#c9cde0', hemiG: '#7a5e3a', hemiI: 1.3, elev: 13, sunVis: 1, moon: 0, stars: 0, night: 0, fogD: 0.00017 },
  { t: 0.86, top: '#222a5c', hor: '#ee8a5d', low: '#7d5262', fog: '#9a6470', sun: '#ff6d3a', sunI: 1.0, hemiS: '#6c6f9c', hemiG: '#3a2a26', hemiI: 0.85, elev: -1, sunVis: 0.7, moon: 0.3, stars: 0.35, night: 0.45, fogD: 0.0002 },
  { t: 0.93, top: '#0a1433', hor: '#38406f', low: '#1d2442', fog: '#1c2342', sun: '#a6b8e6', sunI: 0.6, hemiS: '#3c4c80', hemiG: '#111318', hemiI: 0.75, elev: -10, sunVis: 0, moon: 0.85, stars: 0.85, night: 0.85, fogD: 0.0002 },
  { t: 1.0, top: '#040a18', hor: '#101f3b', low: '#0a1322', fog: '#0c1628', sun: '#9db4e6', sunI: 0.55, hemiS: '#3a5288', hemiG: '#0c0f14', hemiI: 0.7, elev: -22, sunVis: 0, moon: 1, stars: 1, night: 1, fogD: 0.00019 },
];

const COLOR_KEYS = ['top', 'hor', 'low', 'fog', 'sun', 'hemiS', 'hemiG'];
const NUM_KEYS = ['sunI', 'hemiI', 'elev', 'sunVis', 'moon', 'stars', 'night', 'fogD'];

// Pre-convert stop colours once (THREE.Color stores linear values).
const STOPS = TOD_STOPS.map((s) => {
  const out = { t: s.t };
  for (const k of COLOR_KEYS) out[k] = new THREE.Color(s[k]);
  for (const k of NUM_KEYS) out[k] = s[k];
  return out;
});

/** Fill `out` with the sky/light state for a time of day in [0, 1]. */
export function sampleTimeOfDay(tod, out) {
  const t = THREE.MathUtils.clamp(tod, 0, 1);
  let i = 0;
  while (i < STOPS.length - 2 && STOPS[i + 1].t < t) i++;
  const a = STOPS[i];
  const b = STOPS[i + 1];
  const f = THREE.MathUtils.smoothstep(t, a.t, b.t);
  for (const k of COLOR_KEYS) {
    if (!out[k]) out[k] = new THREE.Color();
    out[k].copy(a[k]).lerp(b[k], f);
  }
  for (const k of NUM_KEYS) out[k] = a[k] + (b[k] - a[k]) * f;
  return out;
}

// ─── Camera keyframes ───────────────────────────────────────────────────────
// One per story section. Positions use the live layout (home field, village).

/** Move a look-at target sideways so `subject` sits right of centre. */
function lookRightOf(cam, subject, metres) {
  const dir = new THREE.Vector3(subject[0] - cam[0], subject[1] - cam[1], subject[2] - cam[2]).normalize();
  const right = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize();
  return [subject[0] - right.x * metres, subject[1], subject[2] - right.z * metres];
}

export function makeKeyframes({ home, village, portrait }) {
  const H = home;
  const V = village;
  const side = portrait ? 0 : 1; // on wide screens text sits on the left, so frame subjects to the right

  const todayCam = portrait ? [H.x + 185, 210, H.z + 265] : [H.x + 150, 170, H.z + 215];
  const todayLook = lookRightOf(todayCam, [H.x, 0, H.z + (portrait ? 45 : 0)], 34 * side);
  const spaceCam = portrait ? [430, 1220, 460] : [380, 1080, 380];
  const spaceLook = lookRightOf(spaceCam, [-80, 0, portrait ? -460 : -620], 380 * side);
  const fpoCam = portrait ? [V.x + 620, 620, V.z + 780] : [V.x + 520, 520, V.z + 660];
  const fpoLook = lookRightOf(fpoCam, [V.x - 20, 0, V.z - (portrait ? 10 : 60)], 120 * side);

  return [
    // 0 hero — sunrise, standing in golden wheat
    { cam: [0, 1.75, 34], look: [16, 7.5, -300], fov: 50, tod: 0.16, sunAz: 25, layer: 0, home: 0, homeLayer: 0, members: 0, scanGlow: 0, sat: 0 },
    // 1 space — morning, satellite view, scan sweeps across
    { cam: spaceCam, look: spaceLook, fov: 40, tod: 0.3, sunAz: 70, layer: 1, home: 0, homeLayer: 0, members: 0, scanGlow: 1, sat: 1 },
    // 2 today — noon, one field with its to-do list
    { cam: todayCam, look: todayLook, fov: 40, tod: 0.47, sunAz: 40, layer: 0, home: 1, homeLayer: 1, members: 0, scanGlow: 0, sat: 0 },
    // 3 app — afternoon, slow drift behind the phone
    { cam: [-80, 120, 230], look: [160, 0, -430], fov: 46, tod: 0.62, sunAz: 20, layer: 0, home: 0, homeLayer: 0, members: 0, scanGlow: 0, sat: 0 },
    // 4 for — golden hour over the FPO cluster
    { cam: fpoCam, look: fpoLook, fov: 42, tod: 0.78, sunAz: -60, layer: 0, home: 0, homeLayer: 0, members: 1, scanGlow: 0, sat: 0 },
    // 5 languages — dusk, looking up as the first stars appear
    { cam: [0, 70, 210], look: [0, 470, -640], fov: 52, tod: 0.87, sunAz: -25, layer: 0, home: 0, homeLayer: 0, members: 0, scanGlow: 0, sat: 0 },
    // 6 trust — blue hour
    { cam: [90, 150, 320], look: [-80, 330, -900], fov: 52, tod: 0.92, sunAz: -25, layer: 0, home: 0, homeLayer: 0, members: 0, scanGlow: 0, sat: 0 },
    // 7 pilot — night over the village, windows lit
    { cam: [V.x + 300, 125, V.z + 340], look: [V.x - 10, 8, V.z - 20], fov: 44, tod: 0.97, sunAz: -25, layer: 0, home: 0, homeLayer: 0, members: 0.35, scanGlow: 0, sat: 0 },
    // 8 download — back in the wheat, under the stars
    { cam: [0, 1.6, 34], look: [-24, 130, -300], fov: 54, tod: 1.0, sunAz: -25, layer: 0, home: 0, homeLayer: 0, members: 0, scanGlow: 0, sat: 0 },
  ];
}

const KEY_NUMS = ['fov', 'tod', 'layer', 'home', 'homeLayer', 'members', 'scanGlow', 'sat'];

/** Interpolate keyframes at a story position t in [0, keys.length - 1]. */
export function sampleKeyframes(keys, t, out) {
  const n = keys.length - 1;
  const tt = THREE.MathUtils.clamp(t, 0, n);
  const i = Math.min(n - 1, Math.floor(tt));
  const f = tt - i;
  const a = keys[i];
  const b = keys[i + 1];
  if (!out.cam) {
    out.cam = new THREE.Vector3();
    out.look = new THREE.Vector3();
  }
  // Rise high between low shots and high shots, so the camera arcs instead of sliding.
  out.cam.set(
    a.cam[0] + (b.cam[0] - a.cam[0]) * f,
    a.cam[1] + (b.cam[1] - a.cam[1]) * easeInOut(f),
    a.cam[2] + (b.cam[2] - a.cam[2]) * f,
  );
  out.look.set(
    a.look[0] + (b.look[0] - a.look[0]) * f,
    a.look[1] + (b.look[1] - a.look[1]) * f,
    a.look[2] + (b.look[2] - a.look[2]) * f,
  );
  for (const k of KEY_NUMS) out[k] = a[k] + (b[k] - a[k]) * f;
  let dAz = b.sunAz - a.sunAz;
  if (dAz > 180) dAz -= 360;
  if (dAz < -180) dAz += 360;
  out.sunAz = a.sunAz + dAz * f;
  return out;
}

const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
