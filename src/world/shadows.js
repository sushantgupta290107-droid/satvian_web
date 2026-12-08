import * as THREE from 'three';

/**
 * Ground shadows for box-shaped buildings. A point on the ground is in shadow
 * when the line from it toward the sun passes through the box, so each quad
 * tests that exactly (a slab test in the building's own frame).
 */
export function createBoxShadows(boxes) {
  const base = new THREE.PlaneGeometry(2, 2);
  base.rotateX(-Math.PI / 2);
  const geo = new THREE.InstancedBufferGeometry();
  geo.index = base.index;
  geo.setAttribute('position', base.attributes.position);
  const a = new Float32Array(boxes.length * 4);
  const b = new Float32Array(boxes.length * 4);
  boxes.forEach((o, i) => {
    a.set([o.x, o.z, o.rot, o.h], i * 4);
    b.set([o.w, o.d, 0, 0], i * 4);
  });
  geo.setAttribute('aBox', new THREE.InstancedBufferAttribute(a, 4));
  geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(b, 4));
  geo.instanceCount = boxes.length;

  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    { uLight: { value: new THREE.Vector3(0, 1, 0) }, uSun: { value: 0.5 }, uAO: { value: 0.3 } },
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
      attribute vec4 aBox;
      attribute vec4 aSize;
      uniform vec3 uLight;
      varying vec2 vP;     // ground point in the building's frame (metres)
      varying vec2 vOff;   // shadow offset of the roof edge, same frame
      varying vec2 vHalf;
      void main() {
        float c = cos(aBox.z);
        float s = sin(aBox.z);
        vec3 L = normalize(uLight);
        float elev = max(L.y, 0.1);
        vec2 lw = L.xz / elev * aBox.w;            // world offset toward the sun
        // Into the box frame (inverse of a rotation about +y by aBox.z).
        vec2 lo = vec2(c * lw.x - s * lw.y, s * lw.x + c * lw.y);
        vec2 off = -lo;
        vec2 half_ = aSize.xy * 0.5;
        vec2 lo0 = min(-half_, -half_ + off) - 1.8;
        vec2 hi0 = max(half_, half_ + off) + 1.8;
        vec2 p = mix(lo0, hi0, vec2(position.x, position.z) * 0.5 + 0.5);
        vP = p;
        vOff = off;
        vHalf = half_;
        // Back to world: rotate by aBox.z about +y (x' = c x + s z, z' = -s x + c z).
        vec3 world = vec3(aBox.x + c * p.x + s * p.y, 0.07, aBox.y - s * p.x + c * p.y);
        vec4 mvPosition = viewMatrix * vec4(world, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform float uSun;
      uniform float uAO;
      varying vec2 vP;
      varying vec2 vOff;
      varying vec2 vHalf;
      void main() {
        // Segment from the point toward the sun: vP .. vP - vOff. Overlap with the footprint.
        vec2 d = -vOff;
        vec2 inv = 1.0 / vec2(abs(d.x) < 1e-4 ? 1e-4 : d.x, abs(d.y) < 1e-4 ? 1e-4 : d.y);
        vec2 t0 = (-vHalf - vP) * inv;
        vec2 t1 = (vHalf - vP) * inv;
        vec2 tn = min(t0, t1);
        vec2 tf = max(t0, t1);
        float enter = max(max(tn.x, tn.y), 0.0);
        float leave = min(min(tf.x, tf.y), 1.0);
        float overlap = max(leave - enter, 0.0) * length(d);
        float sh = clamp(overlap / (fwidth(overlap) * 1.5 + 0.12), 0.0, 1.0);
        // Contact shade hugging the walls.
        vec2 q = abs(vP) - vHalf;
        float dist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        float ao = 1.0 - smoothstep(0.0, 1.8, dist);
        float m = max(sh * uSun, ao * uAO);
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
