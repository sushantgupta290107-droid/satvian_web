import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { canalZ, VILLAGE, ZONES, toWorld, BLOCK, pcg, unit } from './layout.js';

// ── Geometry ────────────────────────────────────────────────────────────────
// Crowns are built from lumpy, smooth blobs; every vertex carries its colour,
// how hidden it is inside the crown (ao) and whether it is leaf or bark.

function hash3(x, y, z) {
  return unit(pcg((Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0));
}
function noise3(x, y, z) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t);
  const u = f(x - xi);
  const v = f(y - yi);
  const w = f(z - zi);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(xi + dx, yi + dy, zi + dz);
  return l(
    l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v),
    w,
  );
}

function finish(g, hex, leaf, crown) {
  const pos = g.attributes.position;
  const nrm = g.attributes.normal;
  const n = pos.count;
  const color = new THREE.Color(hex);
  const colors = new Float32Array(n * 3);
  const ao = new Float32Array(n);
  const leafA = new Float32Array(n).fill(leaf);
  const v = new THREE.Vector3();
  const d = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i);
    let a = 1;
    if (crown) {
      d.copy(v).sub(crown.center).normalize();
      const out = d.dot(new THREE.Vector3().fromBufferAttribute(nrm, i));
      const height = THREE.MathUtils.smoothstep(v.y, crown.bottom, crown.top);
      a = (0.5 + 0.5 * THREE.MathUtils.smoothstep(out, -0.5, 0.8)) * (0.72 + 0.28 * height);
    } else {
      a = 0.7 + 0.3 * Math.min(1, v.y / 3);
    }
    ao[i] = a;
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  g.setAttribute('aAO', new THREE.BufferAttribute(ao, 1));
  g.setAttribute('aLeaf', new THREE.BufferAttribute(leafA, 1));
  g.deleteAttribute('uv');
  return g;
}

function blob(r, x, y, z, { sx = 1, sy = 1, sz = 1, seed = 1, lump = 0.22, seg = 9, rings = 7 } = {}) {
  const g = new THREE.SphereGeometry(1, seg, rings);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const k = 1 + lump * (noise3(v.x * 2.2 + seed * 7.1, v.y * 2.2 + seed * 3.3, v.z * 2.2 - seed * 5.7) - 0.5) * 2;
    pos.setXYZ(i, x + v.x * r * sx * k, y + v.y * r * sy * k, z + v.z * r * sz * k);
  }
  g.computeVertexNormals();
  return g;
}

function trunk(r0, r1, h, hex, { lean = 0, x = 0, z = 0 } = {}) {
  const g = new THREE.CylinderGeometry(r1, r0, h, 6, 2, true);
  g.translate(0, h / 2, 0);
  if (lean) g.rotateZ(lean);
  g.translate(x, 0, z);
  return finish(g, hex, 0, null);
}

function crownOf(parts, hexes, bottom, top) {
  const center = new THREE.Vector3(0, (bottom + top) / 2, 0);
  return parts.map((g, i) => finish(g, hexes[i % hexes.length], 1, { center, bottom, top }));
}

/** Neem or shisham: a broad, uneven canopy that starts low, at a field corner or in the village. */
function roundTree(seed) {
  const s = seed;
  const o = { sy: 0.72, lump: 0.3 };
  const parts = [
    blob(2.6, 0, 4.6, 0, { ...o, seed: s }),
    blob(2.1, 2.3, 4.0, 0.6, { ...o, seed: s + 1 }),
    blob(2.0, -2.2, 3.9, -0.5, { ...o, seed: s + 2 }),
    blob(1.9, 0.5, 3.8, 2.3, { ...o, seed: s + 3 }),
    blob(1.9, -0.6, 4.1, -2.3, { ...o, seed: s + 4 }),
    blob(1.7, 1.2, 5.7, -0.8, { ...o, seed: s + 5 }),
    blob(1.5, -1.3, 5.5, 1.0, { ...o, seed: s + 6 }),
    blob(1.3, 2.9, 3.2, -1.6, { ...o, seed: s + 7 }),
    blob(1.2, -2.8, 3.3, 1.7, { ...o, seed: s + 8 }),
  ];
  return mergeGeometries([
    trunk(0.36, 0.22, 3.6, '#4f3f2e'),
    trunk(0.16, 0.08, 2.6, '#4f3f2e', { lean: 0.75, x: 0.25 }),
    trunk(0.15, 0.08, 2.4, '#4f3f2e', { lean: -0.8, x: -0.25 }),
    ...crownOf(parts, ['#43692c', '#4c7531', '#3c6128'], 2.0, 7.0),
  ]);
}

/** Poplar: the tall, narrow trees planted in rows along Punjab's fields. */
function poplar(seed) {
  const parts = [];
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const r = 1.45 - t * 0.85;
    const a = seed * 2.1 + i * 2.4;
    parts.push(blob(r, Math.cos(a) * 0.3, 3.0 + i * 1.45, Math.sin(a) * 0.3, { sx: 0.95, sy: 1.25, sz: 0.95, seed: seed + i, seg: 8, rings: 6, lump: 0.3 }));
  }
  return mergeGeometries([trunk(0.24, 0.12, 12.5, '#8b8172'), ...crownOf(parts, ['#557f35', '#5f893a', '#4f7731'], 1.8, 14.2)]);
}

/** Eucalyptus: a tall pale trunk with a light, uneven crown, common along canals. */
function eucalyptus(seed) {
  const o = { sy: 0.85, seg: 8, rings: 6, lump: 0.34 };
  const parts = [
    blob(1.7, 0.2, 12.2, 0, { ...o, seed }),
    blob(1.35, 1.5, 10.9, 0.5, { ...o, seed: seed + 1 }),
    blob(1.25, -1.3, 10.6, -0.6, { ...o, seed: seed + 2 }),
    blob(1.1, -0.3, 13.6, 0.8, { ...o, seed: seed + 3 }),
    blob(1.1, 1.0, 8.9, -0.9, { ...o, seed: seed + 4 }),
    blob(0.95, -1.0, 8.2, 0.7, { ...o, seed: seed + 5 }),
    blob(0.9, 0.6, 7.0, 0.4, { ...o, seed: seed + 6 }),
  ];
  return mergeGeometries([
    trunk(0.28, 0.1, 13.5, '#cbc2b0'),
    trunk(0.1, 0.05, 2.8, '#bfb5a2', { lean: 0.55, x: 0.2 }),
    ...crownOf(parts, ['#667f58', '#708a61', '#5e7752'], 6.2, 14.6),
  ]);
}

// ── Placement ───────────────────────────────────────────────────────────────

function inZones(x, z, pad = 4) {
  return ZONES.some(({ rect: [x0, z0, x1, z1] }) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad);
}

/** Decide where trees grow. Returns [{x, z, s, rot, kind}] (kind: 0 round, 1 poplar, 2 eucalyptus). */
export function placeTrees(budget) {
  const out = [];
  let seed = 1;
  const rnd = () => unit(pcg(seed++ * 2654435761));
  let cap = 0;
  const push = (x, z, s, kind) => {
    if (out.length >= cap || inZones(x, z)) return;
    out.push({ x, z, s, rot: rnd() * Math.PI * 2, kind });
  };
  const tallKind = () => (rnd() < 0.72 ? 1 : 2);

  // A shady tree near the opening shot, and a line of poplars behind the mustard.
  cap = budget;
  push(-96, -64, 1.5, 0);
  push(-104, -40, 1.15, 0);
  for (let z = -170; z < 40; z += 6.5) push(186 + rnd() * 1.5, z, 0.85 + rnd() * 0.25, 1);

  // Planted rows along both canal banks: dense where the opening shot looks, thinner far away.
  cap = out.length + Math.round(budget * 0.3);
  for (let x = -3600; x < 3600; ) {
    const near = Math.abs(x) < 900;
    x += near ? 3.5 + rnd() * 3.5 : 8 + rnd() * 8;
    if (rnd() < (near ? 0.08 : 0.2)) continue;
    const zc = canalZ(x);
    for (const side of near ? [-1, 1] : [rnd() < 0.5 ? -1 : 1]) {
      push(x + rnd() * 2, zc + side * (15 + rnd() * 3), 0.9 + rnd() * 0.45, rnd() < 0.62 ? 2 : 0);
    }
  }

  // Around the village: big shady trees.
  cap = out.length + Math.round(budget * 0.12);
  for (let k = 0; k < 240; k++) {
    const a = rnd() * Math.PI * 2;
    const r = VILLAGE.r * (0.35 + rnd() * 0.95);
    push(VILLAGE.x + Math.cos(a) * r, VILLAGE.z + Math.sin(a) * r, 0.9 + rnd() * 0.6, rnd() < 0.25 ? tallKind() : 0);
  }

  // Small groves at farmhouses (deras) scattered across the plain.
  cap = out.length + Math.round(budget * 0.16);
  for (let k = 0; k < 70; k++) {
    const cx = (rnd() - 0.5) * 6000;
    const cz = -200 - rnd() * 4200 + (rnd() < 0.3 ? 2600 : 0);
    const nTrees = 4 + Math.floor(rnd() * 9);
    for (let j = 0; j < nTrees; j++) push(cx + (rnd() - 0.5) * 40, cz + (rnd() - 0.5) * 40, 0.9 + rnd() * 0.5, rnd() < 0.4 ? tallKind() : 0);
  }

  // Poplar rows along some field boundaries (block lines) take the rest, placed from center outward.
  cap = budget;
  const cols = [0];
  for (let d = 1; d <= 14; d++) cols.push(d, -d);
  const spans = [
    [-1200, 400],
    [-2400, -1200],
    [400, 2400],
  ];
  for (const [s0, s1] of spans) {
    for (const i of cols) {
      if (out.length >= cap) break;
      if ((pcg(i + 500) & 3) !== 0) continue;
      const kind = (pcg(i + 900) & 3) === 0 ? 2 : 1;
      for (let s = s0; s < s1; s += 6 + rnd() * 5) {
        if (rnd() < 0.3) continue;
        const [x, z] = toWorld(i * BLOCK + 1.5, s);
        if (Math.abs(z - canalZ(x)) < 24) continue;
        push(x, z, 0.8 + rnd() * 0.35, kind);
      }
    }
  }
  return out;
}

/** Height and crown radius of each kind at scale 1 (for shadows). */
export const TREE_SIZE = [
  { h: 7.0, r: 4.4 },
  { h: 14.2, r: 1.5 },
  { h: 14.8, r: 2.0 },
];

// ── Material ────────────────────────────────────────────────────────────────

export function createTrees(spots) {
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color() },
      uSunInt: { value: 1 },
      uHemiS: { value: new THREE.Color() },
      uHemiG: { value: new THREE.Color() },
      uHemiInt: { value: 1 },
      uTime: { value: 0 },
    },
  ]);
  const material = new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    vertexColors: true,
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      attribute float aAO;
      attribute float aLeaf;
      uniform float uTime;
      varying vec3 vColor;
      varying vec3 vNormalW;
      varying vec3 vWorld;
      varying vec3 vLocal;
      varying float vAO;
      varying float vLeaf;
      void main() {
        vec3 p = position;
        vec3 base = vec3(instanceMatrix[3].x, 0.0, instanceMatrix[3].z);
        // Wind: the crown sways a little, more at the top.
        float phase = dot(base.xz, vec2(0.071, 0.053));
        float sway = (sin(uTime * 1.1 + phase) + 0.5 * sin(uTime * 2.3 + phase * 1.7)) * 0.045 * aLeaf * max(p.y - 2.0, 0.0) / 6.0;
        p.x += sway;
        p.z += sway * 0.6;
        vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
        vWorld = world.xyz;
        vLocal = position;
        vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
        vColor = color;
        #ifdef USE_INSTANCING_COLOR
          vColor *= instanceColor;
        #endif
        vAO = aAO;
        vLeaf = aLeaf;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunInt;
      uniform vec3 uHemiS;
      uniform vec3 uHemiG;
      uniform float uHemiInt;
      varying vec3 vColor;
      varying vec3 vNormalW;
      varying vec3 vWorld;
      varying vec3 vLocal;
      varying float vAO;
      varying float vLeaf;

      float h3(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      float n3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
                   mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }

      void main() {
        vec3 N = normalize(vNormalW);
        vec3 L = normalize(uSunDir);
        vec3 V = normalize(cameraPosition - vWorld);
        // Leaf clumps: light and dark patches so a crown never looks like a smooth ball.
        float clump = n3(vLocal * 2.6) * 0.65 + n3(vLocal * 6.1) * 0.35;
        float leafy = mix(1.0, 0.72 + 0.5 * clump, vLeaf);
        float ao = vAO * mix(1.0, 0.8 + 0.3 * clump, vLeaf);
        float wrap = clamp((dot(N, L) + 0.3) / 1.3, 0.0, 1.0);
        // Light passing through the leaves when the tree is between us and the sun.
        float through = pow(clamp(dot(-V, L), 0.0, 1.0), 5.0) * 0.55 * vLeaf * (0.5 + 0.5 * clump);
        vec3 hemi = mix(uHemiG, uHemiS, N.y * 0.5 + 0.5) * uHemiInt;
        vec3 albedo = vColor * leafy;
        vec3 col = albedo * (uSunColor * uSunInt * (wrap * ao * 0.95 + through) + hemi * (0.45 + 0.55 * ao)) * 0.3183;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  const group = new THREE.Group();
  const variants = [
    [roundTree(1), roundTree(5)],
    [poplar(2), poplar(7)],
    [eucalyptus(3)],
  ];
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const color = new THREE.Color();
  variants.forEach((geos, kind) => {
    geos.forEach((geo, vi) => {
      const list = spots.filter((t, i) => t.kind === kind && i % geos.length === vi);
      if (!list.length) return;
      const mesh = new THREE.InstancedMesh(geo, material, list.length);
      list.forEach((t, i) => {
        q.setFromAxisAngle(up, t.rot);
        const sy = t.s * (0.9 + (i % 7) * 0.035);
        m.compose(new THREE.Vector3(t.x, 0, t.z), q, new THREE.Vector3(t.s, sy, t.s));
        mesh.setMatrixAt(i, m);
        // Each tree a slightly different green: some fresher, some dustier.
        const k = 0.86 + ((i * 37) % 23) / 75;
        const dusty = ((i * 13) % 9) / 60;
        color.setRGB(k + dusty, k * (0.99 + ((i * 11) % 5) / 80), k * (0.9 + dusty));
        mesh.setColorAt(i, color);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
      group.add(mesh);
    });
  });

  return {
    group,
    uniforms,
    update({ lightDir, sunColor, sunInt, hemiS, hemiG, hemiInt, time }) {
      uniforms.uSunDir.value.copy(lightDir);
      uniforms.uSunColor.value.copy(sunColor);
      uniforms.uSunInt.value = sunInt;
      uniforms.uHemiS.value.copy(hemiS);
      uniforms.uHemiG.value.copy(hemiG);
      uniforms.uHemiInt.value = hemiInt;
      uniforms.uTime.value = time;
    },
  };
}

// ── Shadows ─────────────────────────────────────────────────────────────────
// One soft quad per tree on the ground, stretched away from the sun: a crown
// shadow, a thin trunk shadow and a little contact shade at the foot.

export function createTreeShadows(spots) {
  const base = new THREE.PlaneGeometry(2, 2);
  base.rotateX(-Math.PI / 2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  const data = new Float32Array(spots.length * 4);
  spots.forEach((t, i) => {
    data[i * 4] = t.x;
    data[i * 4 + 1] = t.z;
    data[i * 4 + 2] = t.s;
    data[i * 4 + 3] = t.kind;
  });
  geo.setAttribute('aTree', new THREE.InstancedBufferAttribute(data, 4));
  geo.instanceCount = spots.length;

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uLight: { value: new THREE.Vector3(0, 1, 0) },
      uSun: { value: 0.5 },
      uAO: { value: 0.3 },
    },
  ]);
  const material = new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      attribute vec4 aTree;
      uniform vec3 uLight;
      varying vec2 vUV;      // metres: along the shadow, across it
      varying vec4 vShape;   // crown centre distance, half-length, half-width, trunk width
      void main() {
        int kind = int(aTree.w + 0.5);
        float s = aTree.z;
        // Crown centre height, crown half-height and radius at scale 1.
        vec3 crown = kind == 0 ? vec3(4.5, 2.3, 4.2) : kind == 1 ? vec3(8.0, 6.0, 1.45) : vec3(10.4, 4.0, 2.2);
        crown *= s;
        vec3 L = normalize(uLight);
        float elev = max(L.y, 0.12);
        float cotE = sqrt(max(1.0 - elev * elev, 0.0)) / elev;
        vec2 dir = length(L.xz) > 1e-4 ? -normalize(L.xz) : vec2(1.0, 0.0);
        vec2 side = vec2(-dir.y, dir.x);
        float dc = crown.x * cotE;
        float a = crown.z + crown.y * cotE * 0.9;
        float b = crown.z;
        float u0 = -b * 1.1;
        float u1 = dc + a * 1.1;
        float u = mix(u0, u1, position.x * 0.5 + 0.5);
        float v = position.z * b * 1.15;
        vUV = vec2(u, v);
        vShape = vec4(dc, a, b, 0.32 * s);
        vec3 world = vec3(aTree.x, 0.06, aTree.y) + vec3(dir.x, 0.0, dir.y) * u + vec3(side.x, 0.0, side.y) * v;
        vec4 mvPosition = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform float uSun;
      uniform float uAO;
      varying vec2 vUV;
      varying vec4 vShape;
      void main() {
        float u = vUV.x;
        float v = vUV.y;
        vec2 q = vec2((u - vShape.x) / vShape.y, v / vShape.z);
        float crown = 1.0 - smoothstep(0.45, 1.0, length(q));
        float trunk = (1.0 - smoothstep(vShape.w * 0.4, vShape.w * 1.4, abs(v))) * smoothstep(-0.2, 0.3, u) * (1.0 - smoothstep(vShape.x - vShape.y * 0.5, vShape.x, u));
        float contact = 1.0 - smoothstep(0.0, vShape.z * 0.9, length(vUV));
        float m = max(crown * 0.78, trunk * 0.6) * uSun + contact * uAO;
        #ifdef USE_FOG
          #ifdef FOG_EXP2
            m *= exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
          #else
            m *= 1.0 - smoothstep(fogNear, fogFar, vFogDepth);
          #endif
        #endif
        if (m < 0.004) discard;
        gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(m, 0.0, 0.9));
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  return {
    mesh,
    update(lightDir, sun, ao) {
      uniforms.uLight.value.copy(lightDir);
      uniforms.uSun.value = sun;
      uniforms.uAO.value = ao;
    },
  };
}
