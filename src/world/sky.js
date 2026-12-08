import * as THREE from 'three';

// A sky dome that follows the camera: day gradient, sun and glow, moon,
// twinkling stars at night.
export function createSky() {
  const uniforms = {
    uTop: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uLow: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 0.1, -1) },
    uSunColor: { value: new THREE.Color() },
    uSunVis: { value: 1 },
    uMoonDir: { value: new THREE.Vector3(0.52, 0.5, -0.69).normalize() },
    uMoonVis: { value: 0 },
    uStars: { value: 0 },
    uTime: { value: 0 },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_Position = p.xyww; // always at the far plane
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uHorizon;
      uniform vec3 uLow;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunVis;
      uniform vec3 uMoonDir;
      uniform float uMoonVis;
      uniform float uStars;
      uniform float uTime;
      varying vec3 vDir;

      float h31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.zyx + 31.32);
        return fract((p.x + p.y) * p.z);
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;

        // Base gradient: horizon band, sky above, haze below.
        vec3 col = mix(uHorizon, uTop, pow(clamp(h, 0.0, 1.0), 0.42));
        col = mix(col, uLow, smoothstep(0.0, -0.12, h));

        // Warm light that hugs the horizon on the sun's side.
        float sd = max(dot(d, uSunDir), 0.0);
        float horizonBand = exp(-abs(h - uSunDir.y * 0.5) * 6.0);
        col += uSunColor * pow(sd, 3.0) * horizonBand * 0.35 * uSunVis;
        // Glow and disk. The colour lives in the glow (bright values tone-map to white),
        // so a low sun gets a deep gold corona around a white-hot core.
        float low = 1.0 - smoothstep(0.02, 0.35, uSunDir.y);
        vec3 sunTint = mix(uSunColor, uSunColor * vec3(1.0, 0.72, 0.42), low * 0.7);
        col += sunTint * (pow(sd, 5.0) * 0.16 * low + pow(sd, 16.0) * 0.34 + pow(sd, 90.0) * 0.5) * uSunVis;
        col += mix(sunTint, vec3(1.0, 0.86, 0.62), 0.45) * pow(sd, 900.0) * 1.5 * uSunVis;
        col += vec3(1.0, 0.94, 0.82) * smoothstep(0.99950, 0.99972, sd) * 6.0 * uSunVis * step(-0.02, h);

        // Moon.
        float md = max(dot(d, uMoonDir), 0.0);
        float disk = smoothstep(0.99955, 0.9997, md);
        // a soft shadow edge makes a waxing moon
        vec3 off = normalize(uMoonDir + vec3(0.012, 0.006, 0.0));
        float bite = smoothstep(0.99962, 0.99977, max(dot(d, off), 0.0));
        col += vec3(0.95, 0.96, 1.0) * disk * (1.0 - bite * 0.88) * 2.2 * uMoonVis;
        col += vec3(0.55, 0.62, 0.85) * pow(md, 90.0) * 0.18 * uMoonVis;

        // Stars.
        if (uStars > 0.001 && h > -0.02) {
          vec3 p = d * 260.0;
          vec3 cell = floor(p);
          vec3 f = fract(p) - 0.5;
          float r = h31(cell);
          if (r > 0.955) {
            vec3 o = vec3(h31(cell + 7.1), h31(cell + 3.7), h31(cell + 9.3)) - 0.5;
            float dist = length(f - o * 0.6);
            float tw = 0.65 + 0.35 * sin(uTime * (1.5 + r * 3.0) + r * 60.0);
            float big = smoothstep(0.995, 1.0, r);
            float star = smoothstep(0.11 + big * 0.06, 0.0, dist) * tw * (0.55 + big * 1.6);
            vec3 tint = mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.9, 0.75), h31(cell + 1.3));
            col += tint * star * uStars * smoothstep(-0.02, 0.18, h);
          }
          // A faint band of the galaxy.
          float band = exp(-pow(dot(d, normalize(vec3(0.3, 0.2, 1.0))) * 3.2, 2.0));
          col += vec3(0.16, 0.18, 0.28) * band * uStars * 0.35 * smoothstep(0.0, 0.3, h);
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1000, 48, 24), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}
