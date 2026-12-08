// Shared GLSL. The integer hash and field layout here must stay identical to
// layout.js, so the fields JavaScript picks are the fields the GPU paints.

export const HASH = /* glsl */ `
uint pcg(uint v) {
  uint state = v * 747796405u + 2891336453u;
  uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
  return (word >> 22u) ^ word;
}
uint hash2i(int ix, int iz) { return pcg(uint(ix + 4096) ^ pcg(uint(iz + 4096))); }
float unit16(uint h) { return float(h & 0xFFFFu) / 65536.0; }

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
             mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = p * 2.03 + 17.1;
    a *= 0.5;
  }
  return v;
}
`;

export const LAYOUT = /* glsl */ `
const float BLOCK = 160.0;
const float ROT = 0.16;

vec2 toP(vec2 w) {
  float c = cos(ROT);
  float s = sin(ROT);
  return vec2(c * w.x - s * w.y, s * w.x + c * w.y);
}

float canalZ(float x) {
  return -300.0 + 38.0 * sin(x * 0.0021 + 0.6) + 16.0 * sin(x * 0.0057 + 2.1);
}
float canalSlope(float x) {
  return 38.0 * 0.0021 * cos(x * 0.0021 + 0.6) + 16.0 * 0.0057 * cos(x * 0.0057 + 2.1);
}

int cropOf(uint hf) {
  float r = unit16(hf);
  if (r < 0.34) return 0;
  if (r < 0.52) return 1;
  if (r < 0.62) return 2;
  if (r < 0.70) return 3;
  if (r < 0.78) return 4;
  if (r < 0.85) return 5;
  if (r < 0.94) return 6;
  return 7;
}

// Field info at a field-grid point p.
// out: hf (field hash), edge (metres to the nearest bund), along (coordinate
// along the strip), across (coordinate across it: crop rows and tractor
// tracks run along the strip), roadDist (metres to the nearest road).
void fieldInfo(vec2 p, out uint hf, out float edge, out float along, out float across, out float roadDist) {
  int bx = int(floor(p.x / BLOCK));
  int bz = int(floor(p.y / BLOCK));
  uint hb = hash2i(bx, bz);
  bool orient = (hb & 1u) == 1u;
  float n = float(2u + ((hb >> 1u) & 3u));
  float lx = p.x - float(bx) * BLOCK;
  float lz = p.y - float(bz) * BLOCK;
  float a = orient ? lx : lz;
  float o = orient ? lz : lx;
  float w = BLOCK / n;
  float si = min(n - 1.0, floor(a / w));
  uint hs = pcg(hb ^ uint((int(si) + 1) * 40503));
  bool hasSplit = (hs & 3u) != 0u;
  float split = BLOCK * (0.3 + 0.4 * unit16(hs >> 2u));
  int side = (hasSplit && o > split) ? 1 : 0;
  int fi = int(si) * 2 + side;
  hf = pcg(hb + uint((fi + 1) * 9973));

  float dA = min(a - si * w, (si + 1.0) * w - a);
  float dO = hasSplit ? abs(o - split) : 1e5;
  float dB = min(o, BLOCK - o);
  edge = min(dA, min(dO, dB));
  along = o;
  across = a - si * w;

  // Roads run along some block lines.
  roadDist = 1e5;
  if ((pcg(uint(bx + 9000)) & 3u) == 0u) roadDist = min(roadDist, lx);
  if ((pcg(uint(bx + 9001)) & 3u) == 0u) roadDist = min(roadDist, BLOCK - lx);
  if ((pcg(uint(bz + 7000)) % 5u) == 0u) roadDist = min(roadDist, lz);
  if ((pcg(uint(bz + 7001)) % 5u) == 0u) roadDist = min(roadDist, BLOCK - lz);
}
`;
