import * as THREE from 'three';
import { pcg, unit, ZONES } from './layout.js';

function cloudTexture(seed) {
  const W = 512;
  const H = 256;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d');
  let s = seed;
  const rnd = () => unit(pcg((Math.imul(s++, 747796405) + 2891336453) >>> 0));
  // Puffs bulge upward from a flat base, biggest in the middle.
  for (let i = 0; i < 52; i++) {
    const u = rnd();
    const mid = 1 - Math.abs(u - 0.5) * 2;
    const r = H * (0.07 + 0.17 * mid * (0.55 + 0.45 * rnd()));
    const x = W * (0.16 + 0.68 * u);
    const y = H * 0.64 - r * (0.15 + 0.85 * rnd()) * (0.4 + 0.6 * mid);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.55)');
    g.addColorStop(0.55, 'rgba(255,255,255,0.25)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Fade everything towards the sprite's edges.
  ctx.globalCompositeOperation = 'destination-in';
  ctx.save();
  ctx.translate(W / 2, H * 0.56);
  ctx.scale(1, 0.5);
  const m = ctx.createRadialGradient(0, 0, 0, 0, 0, W * 0.5);
  m.addColorStop(0, 'rgba(0,0,0,1)');
  m.addColorStop(0.62, 'rgba(0,0,0,0.85)');
  m.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = m;
  ctx.fillRect(-W, -H * 3, W * 2, H * 6);
  ctx.restore();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft clouds drifting high over the plain. */
export function createClouds(count) {
  const group = new THREE.Group();
  const textures = [cloudTexture(3), cloudTexture(17), cloudTexture(41)];
  const items = [];
  for (let i = 0; i < count; i++) {
    const h = pcg(i * 9781 + 5);
    const mat = new THREE.SpriteMaterial({ map: textures[i % 3], transparent: true, depthWrite: false, opacity: 0.9 });
    const s = new THREE.Sprite(mat);
    const w = 420 + unit(h) * 520;
    s.scale.set(w, w * 0.42, 1);
    s.position.set((unit(h >>> 8) - 0.5) * 7000, 420 + unit(h >>> 16) * 360, 300 - unit(pcg(h)) * 6000);
    s.userData.base = s.position.clone();
    s.userData.speed = 2 + unit(h >>> 4) * 3;
    group.add(s);
    items.push(s);
  }
  const tint = new THREE.Color();
  return {
    group,
    update(time, sunColor, horColor, day, night) {
      // Lit by the sky: white at noon, peach at dawn and dusk, faint blue-grey at night.
      tint.copy(horColor).lerp(sunColor, 0.4).multiplyScalar(0.8 + 0.35 * day);
      tint.r = Math.min(1, tint.r + 0.3 * day);
      tint.g = Math.min(1, tint.g + 0.3 * day);
      tint.b = Math.min(1, tint.b + 0.3 * day);
      const opacity = 0.8 * (1 - night * 0.85);
      for (const s of items) {
        s.position.x = s.userData.base.x + ((time * s.userData.speed) % 800);
        s.material.color.copy(tint);
        s.material.opacity = opacity;
      }
    },
  };
}

/** Pollen in the morning light; fireflies over the wheat at night. */
export function createMotes(count) {
  const [x0, z0, x1, z1] = ZONES[0].rect;
  const pos = new Float32Array(count * 3);
  const rnd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = x0 + Math.random() * (x1 - x0);
    pos[i * 3 + 1] = 0.4 + Math.random() * 4.5;
    pos[i * 3 + 2] = z0 + 40 + Math.random() * (z1 - z0 - 40);
    rnd[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uNight: { value: 0 }, uDay: { value: 1 }, uScale: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float aRand;
      uniform float uTime;
      uniform float uNight;
      uniform float uScale;
      varying float vA;
      varying float vR;
      void main() {
        vec3 p = position;
        float t = uTime * (0.25 + aRand * 0.35);
        p.x += sin(t + aRand * 30.0) * 1.6;
        p.y += sin(t * 1.3 + aRand * 11.0) * 0.6;
        p.z += cos(t * 0.8 + aRand * 17.0) * 1.6;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float blink = mix(1.0, pow(max(sin(uTime * (1.2 + aRand * 1.8) + aRand * 50.0), 0.0), 3.0), uNight);
        vA = blink;
        vR = aRand;
        gl_PointSize = mix(2.2, 5.0, uNight) * uScale * (60.0 / -mv.z);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uNight;
      uniform float uDay;
      varying float vA;
      varying float vR;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        vec3 dayCol = vec3(1.0, 0.92, 0.7);
        vec3 nightCol = mix(vec3(0.75, 1.0, 0.45), vec3(1.0, 0.9, 0.45), vR);
        vec3 col = mix(dayCol, nightCol, uNight);
        float alpha = a * vA * mix(0.38 * uDay, 1.0, uNight);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `,
  });
  const points = new THREE.Points(geo, material);
  points.frustumCulled = false;
  return { points, uniforms: material.uniforms };
}

/** Low hills far away on the horizon, blue with distance. */
export function createHills() {
  const segs = 220;
  const pos = [];
  const idx = [];
  const r0 = 7200;
  const r1 = 9800;
  for (let i = 0; i <= segs; i++) {
    const a = (i / segs) * Math.PI * 2;
    const n =
      0.5 +
      0.28 * Math.sin(a * 7 + 1.3) +
      0.16 * Math.sin(a * 17 + 0.4) +
      0.08 * Math.sin(a * 41 + 2.2);
    // Taller to the north (-z, ahead of the opening shot), low elsewhere.
    const north = Math.pow(Math.max(0, -Math.sin(a)), 1.5);
    const h = (120 + 520 * north) * n;
    pos.push(Math.cos(a) * r0, 0, Math.sin(a) * r0, Math.cos(a) * r1, h, Math.sin(a) * r1);
    if (i < segs) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#5f7d6a', side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  return mesh;
}

/**
 * Distant tree lines in the haze: three rings of soft silhouettes on the
 * horizon, seen only from near the ground (they sink away as the camera rises).
 */
export function createTreeline() {
  const group = new THREE.Group();
  const rings = [
    { r: 1700, h: 26, haze: 0.3, seed: 1 },
    { r: 2700, h: 36, haze: 0.48, seed: 2 },
    { r: 4200, h: 50, haze: 0.66, seed: 3 },
  ];
  const uniforms = {
    uFogCol: { value: new THREE.Color() },
    uHemi: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uLift: { value: 1 },
  };
  const materials = rings.map(
    (ring) =>
      new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uR: { value: ring.r }, uH: { value: ring.h }, uHaze: { value: ring.haze }, uSeed: { value: ring.seed } },
        side: THREE.BackSide,
        alphaToCoverage: true,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uFogCol;
          uniform vec3 uHemi;
          uniform vec3 uSun;
          uniform float uLift;
          uniform float uR;
          uniform float uH;
          uniform float uHaze;
          uniform float uSeed;
          varying vec2 vUv;
          float h1(float x) { return fract(sin(x * 127.1 + uSeed * 311.7) * 43758.5453); }
          float n1(float x) {
            float i = floor(x);
            float f = fract(x);
            return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f));
          }
          void main() {
            float s = vUv.x * 6.2831853 * uR; // metres along the ring
            // Rows of trees with open fields between them.
            float rowsOn = smoothstep(0.32, 0.5, n1(s * 0.0035));
            float crowns = 0.55 * n1(s * 0.11) + 0.3 * n1(s * 0.031) + 0.15 * n1(s * 0.4);
            float top = rowsOn * (0.38 + 0.62 * crowns) * uLift;
            float y = vUv.y;
            float aa = fwidth(y) * 1.2;
            float a = 1.0 - smoothstep(top - aa, top + aa, y);
            if (a < 0.01) discard;
            vec3 tree = vec3(0.06, 0.075, 0.045) * (uHemi + uSun * 0.25);
            tree *= 0.85 + 0.3 * y; // tops catch more sky
            gl_FragColor = vec4(mix(tree, uFogCol, uHaze), a);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `,
      }),
  );
  rings.forEach((ring, i) => {
    const geo = new THREE.CylinderGeometry(ring.r, ring.r, ring.h, 720, 1, true);
    geo.translate(0, ring.h / 2 - 0.5, 0);
    const mesh = new THREE.Mesh(geo, materials[i]);
    mesh.frustumCulled = false;
    group.add(mesh);
  });
  return {
    group,
    update(camY, fogCol, hemi, sun) {
      const lift = 1 - THREE.MathUtils.smoothstep(camY, 18, 70);
      group.visible = lift > 0.01;
      uniforms.uLift.value = lift;
      uniforms.uFogCol.value.copy(fogCol);
      uniforms.uHemi.value.copy(hemi);
      uniforms.uSun.value.copy(sun);
    },
  };
}
