// Deterministic farm layout, shared by JavaScript (placing trees, pins, the
// "home" field) and the terrain shader (painting the fields). Both sides use
// the same integer hash, so a field found here lines up exactly with the
// field the GPU draws.

export const BLOCK = 160; // metres: one block of land, cut into strips (fields)
export const ROT = 0.16; // radians: the field grid is turned a little against the camera
const COS = Math.cos(ROT);
const SIN = Math.sin(ROT);

/** World (x, z) -> field-grid space (px, pz). */
export const toP = (x, z) => [COS * x - SIN * z, SIN * x + COS * z];
/** Field-grid space (px, pz) -> world (x, z). */
export const toWorld = (px, pz) => [COS * px + SIN * pz, -SIN * px + COS * pz];

/** PCG integer hash: identical to pcg() in glsl.js. */
export function pcg(v) {
  const state = (Math.imul(v >>> 0, 747796405) + 2891336453) >>> 0;
  const word = Math.imul(((state >>> ((state >>> 28) + 4)) ^ state) >>> 0, 277803737) >>> 0;
  return ((word >>> 22) ^ word) >>> 0;
}

export const hash2 = (ix, iz) => pcg(((ix + 4096) ^ pcg(iz + 4096)) >>> 0);
export const unit = (h) => (h & 0xffff) / 65536;

// Hand-placed fields around the opening shot (world-space rectangles x0, z0, x1, z1).
export const ZONES = [
  { rect: [-70, -150, 70, 48], crop: 8 }, // hero: ripe golden wheat, where the camera stands
  { rect: [70, -150, 178, 48], crop: 2 }, // mustard in flower, to the right
  { rect: [-186, -150, -70, 48], crop: 0 }, // young green wheat, to the left
];

// The canal: z as a function of x (world). Mirrors canalZ() in glsl.js.
export const canalZ = (x) => -300 + 38 * Math.sin(x * 0.0021 + 0.6) + 16 * Math.sin(x * 0.0057 + 2.1);
export const CANAL_HALF = 7; // water half-width, metres

export const VILLAGE = { x: 560, z: -1020, r: 190 };

function zoneAt(x, z) {
  for (const zone of ZONES) {
    const [x0, z0, x1, z1] = zone.rect;
    if (x >= x0 && x <= x1 && z >= z0 && z <= z1) return zone;
  }
  return null;
}

/**
 * The field that contains world point (x, z): its rectangle in field-grid
 * space, a stable key, and its hash. Returns null for hand-placed zones,
 * water and the village.
 */
export function fieldAt(x, z) {
  if (zoneAt(x, z)) return null;
  if (Math.abs(z - canalZ(x)) < CANAL_HALF + 8) return null;
  if (Math.hypot(x - VILLAGE.x, z - VILLAGE.z) < VILLAGE.r + 20) return null;

  const [px, pz] = toP(x, z);
  const bx = Math.floor(px / BLOCK);
  const bz = Math.floor(pz / BLOCK);
  const hb = hash2(bx, bz);
  const orient = hb & 1;
  const n = 2 + ((hb >>> 1) & 3);
  const lx = px - bx * BLOCK;
  const lz = pz - bz * BLOCK;
  const a = orient ? lx : lz;
  const o = orient ? lz : lx;
  const w = BLOCK / n;
  const si = Math.min(n - 1, Math.floor(a / w));
  const hs = pcg((hb ^ Math.imul(si + 1, 40503)) >>> 0);
  const hasSplit = (hs & 3) !== 0;
  const split = BLOCK * (0.3 + 0.4 * unit(hs >>> 2));
  const side = hasSplit && o > split ? 1 : 0;
  const fi = si * 2 + side;
  const hf = pcg((hb + Math.imul(fi + 1, 9973)) >>> 0);

  const a0 = si * w;
  const a1 = (si + 1) * w;
  const o0 = hasSplit && side ? split : 0;
  const o1 = hasSplit && !side ? split : BLOCK;
  const ox = bx * BLOCK;
  const oz = bz * BLOCK;
  const rect = orient ? [ox + a0, oz + o0, ox + a1, oz + o1] : [ox + o0, oz + a0, ox + o1, oz + a1];
  return { key: `${bx}:${bz}:${fi}`, hf, rect, crop: cropOf(hf) };
}

/** Crop id from a field hash. Mirrors cropOf() in glsl.js. */
export function cropOf(hf) {
  const r = unit(hf);
  if (r < 0.34) return 0; // wheat, young
  if (r < 0.52) return 1; // wheat
  if (r < 0.62) return 2; // mustard
  if (r < 0.7) return 3; // sugarcane
  if (r < 0.78) return 4; // fodder (berseem)
  if (r < 0.85) return 5; // potato
  if (r < 0.94) return 6; // ploughed
  return 7; // stubble
}

/** Centre of a field rectangle, in world space. */
export function rectCenterWorld(rect) {
  const [x0, z0, x1, z1] = rect;
  const [x, z] = toWorld((x0 + x1) / 2, (z0 + z1) / 2);
  return { x, z };
}

export const rectArea = (r) => (r[2] - r[0]) * (r[3] - r[1]);

/** The four corners of a field rectangle, in world space. */
export function rectCornersWorld(rect) {
  const [x0, z0, x1, z1] = rect;
  return [
    toWorld(x0, z0),
    toWorld(x1, z0),
    toWorld(x1, z1),
    toWorld(x0, z1),
  ].map(([x, z]) => ({ x, z }));
}

/** Find a good-sized field near a world point (searching outward). */
export function findField(x, z, minArea = 3200) {
  for (let r = 0; r < 400; r += 12) {
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      const f = fieldAt(x + Math.cos(ang) * r, z + Math.sin(ang) * r);
      if (f && rectArea(f.rect) >= minArea && f.crop <= 1) return f;
    }
  }
  return fieldAt(x, z);
}

/** Pick `count` distinct member fields in a ring around a centre. */
export function pickMemberFields(cx, cz, count, minR, maxR, seed = 7) {
  const out = [];
  const seen = new Set();
  let i = 0;
  while (out.length < count && i < 4000) {
    const h = pcg(seed * 7919 + i * 104729);
    const ang = unit(h) * Math.PI * 2;
    const rad = minR + (maxR - minR) * Math.sqrt(unit(h >>> 16));
    const f = fieldAt(cx + Math.cos(ang) * rad, cz + Math.sin(ang) * rad);
    i++;
    if (!f || seen.has(f.key) || rectArea(f.rect) < 2400 || f.crop > 5) continue;
    seen.add(f.key);
    out.push(f);
  }
  return out;
}
