import * as THREE from 'three';
import { ZONES } from './layout.js';

// The golden wheat the visitor stands in at sunrise (and again at night).
// Each instance is one stalk with an ear; wind rolls across in waves.

function bladeGeometry() {
  // t: 0 at the ground, 1 at the tip. Half-widths shape a stem with a fat ear.
  const rows = [
    [0.0, 0.011],
    [0.4, 0.01],
    [0.66, 0.009],
    [0.71, 0.019],
    [0.8, 0.024],
    [0.9, 0.022],
    [0.97, 0.012],
    [1.0, 0.004],
    [1.13, 0.0], // awns
  ];
  const pos = [];
  const idx = [];
  rows.forEach(([t, w], i) => {
    pos.push(-w, t, 0, w, t, 0);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

export function createWheat(count, camPos) {
  const geometry = bladeGeometry();
  const [x0, z0, x1, z1] = ZONES[0].rect;
  const offsets = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);

  // Denser near the camera, thinning with distance; stay off the bunds.
  let n = 0;
  let guard = 0;
  while (n < count && guard < count * 40) {
    guard++;
    const x = x0 + 1.4 + Math.random() * (x1 - x0 - 2.8);
    const z = z0 + 1.4 + Math.random() * (z1 - z0 - 2.8);
    const d = Math.hypot(x - camPos.x, z - camPos.z);
    const keep = Math.min(1, Math.max(0.035, 1.6 * Math.exp(-d / 38)));
    if (Math.random() > keep) continue;
    offsets[n * 3] = x;
    offsets[n * 3 + 1] = 0;
    offsets[n * 3 + 2] = z;
    params[n * 4] = (0.86 + Math.random() * 0.3) * (1 + Math.min(d, 160) / 220); // height
    params[n * 4 + 1] = Math.random() * Math.PI; // yaw
    params[n * 4 + 2] = Math.random(); // random
    params[n * 4 + 3] = (Math.random() - 0.5) * 0.35; // lean
    n++;
  }
  geometry.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  geometry.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));
  geometry.instanceCount = n;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, 1, cz), Math.hypot(x1 - x0, z1 - z0) / 2 + 4);
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(x0, 0, z0), new THREE.Vector3(x1, 2.5, z1));

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uTime: { value: 0 },
      uWind: { value: new THREE.Vector2(0.8, -0.6).normalize() },
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color() },
      uSunInt: { value: 1 },
      uHemiS: { value: new THREE.Color() },
      uHemiInt: { value: 1 },
      uStem: { value: new THREE.Color('#a8964f') },
      uEar: { value: new THREE.Color('#e9c46a') },
      uNight: { value: 0 },
    },
  ]);

  const material = new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      attribute vec3 aOffset;
      attribute vec4 aParams;
      uniform float uTime;
      uniform vec2 uWind;
      varying float vT;
      varying float vRand;
      varying vec3 vWorld;
      varying vec3 vNormal;
      void main() {
        float t = position.y;
        float h = aParams.x;
        float c = cos(aParams.y);
        float s = sin(aParams.y);
        vec3 p = vec3(position.x * c, t * h, -position.x * s);
        vec3 nrm = vec3(s, 0.0, c);

        // Waves of wind rolling across the field, plus a little flutter.
        float wave = sin(dot(aOffset.xz, uWind) * 0.085 - uTime * 1.7);
        float gust = 0.5 + 0.5 * sin(dot(aOffset.xz, vec2(0.6, 0.8)) * 0.013 - uTime * 0.45);
        float flutter = sin(uTime * 2.6 + aParams.z * 40.0) * 0.05;
        float bend = (aParams.w + (wave * 0.5 + 0.5) * (0.18 + 0.32 * gust) + flutter) * t * t;
        p.xz += uWind * bend * h;
        p.y -= bend * bend * h * 0.45;

        vec4 world = vec4(aOffset + p, 1.0);
        vWorld = world.xyz;
        vT = t;
        vRand = aParams.z;
        vNormal = nrm;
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
      uniform float uHemiInt;
      uniform vec3 uStem;
      uniform vec3 uEar;
      uniform float uNight;
      varying float vT;
      varying float vRand;
      varying vec3 vWorld;
      varying vec3 vNormal;
      void main() {
        vec3 base = mix(uStem, uEar, smoothstep(0.64, 0.74, vT));
        base = mix(base, uEar * 1.1, step(1.0, vT) * 0.6); // pale awns
        base *= 0.8 + 0.4 * vRand;
        vec3 V = normalize(cameraPosition - vWorld);
        float ndl = abs(dot(normalize(vNormal), uSunDir));
        // Light passing through the stalk when the sun is behind it.
        float back = pow(clamp(dot(-V, uSunDir), 0.0, 1.0), 5.0);
        float ao = mix(0.38, 1.0, smoothstep(0.0, 0.7, vT));
        vec3 light = uHemiS * uHemiInt * 0.95 + uSunColor * uSunInt * (0.5 * ndl + max(uSunDir.y, 0.0) * 0.35 + 0.95 * back * min(vT, 1.0));
        vec3 col = base * light * 0.3183 * ao;
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = true;
  return { mesh, uniforms, count: n };
}
