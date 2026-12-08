import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// The last step: a soft lens falloff and fine grain (which also hides banding in the sky).
const LensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uTime: { value: 0 },
    uVignette: { value: 0.22 },
    uGrain: { value: 0.035 },
    uWarm: { value: 0.0 },
    uSat: { value: 0.9 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uRes;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uWarm;
    uniform float uSat;
    varying vec2 vUv;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = vUv - 0.5;
      d.x *= uRes.x / uRes.y;
      float r = length(d);
      c.rgb *= 1.0 - uVignette * smoothstep(0.35, 1.05, r);
      // A gentle grade: a little less saturation, a soft S-curve.
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      c.rgb = mix(vec3(l), c.rgb, uSat);
      c.rgb = mix(c.rgb, c.rgb * c.rgb * (3.0 - 2.0 * c.rgb), 0.18);
      // A touch of warmth in the highlights at golden hour.
      c.rgb = mix(c.rgb, c.rgb * vec3(1.04, 1.0, 0.93), uWarm * smoothstep(0.35, 0.95, l));
      // Grain, strongest in the mid-tones like film.
      float g = hash(floor(vUv * uRes) + fract(uTime * 7.31) * 113.0) - 0.5;
      c.rgb += g * uGrain * (0.35 + 0.65 * (1.0 - abs(l - 0.5) * 2.0));
      gl_FragColor = c;
    }
  `,
};

/**
 * Bloom (the sun, lights and glows bleed softly like a real lens), then tone
 * mapping, then the lens pass. Returns null when the device should skip it.
 */
export function createPost(renderer, scene, camera, { samples = 4 } = {}) {
  const gl = renderer.getContext();
  const canFloat =
    renderer.capabilities.isWebGL2 &&
    (renderer.extensions.has('EXT_color_buffer_half_float') || renderer.extensions.has('EXT_color_buffer_float'));
  if (!canFloat) return null;

  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const w = Math.max(1, size.x);
  const h = Math.max(1, size.y);
  const maxSamples = renderer.capabilities.maxSamples || 0;
  const safeSamples = Math.min(samples, maxSamples);

  const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: safeSamples });
  const composer = new EffectComposer(renderer, target);
  const render = new RenderPass(scene, camera);
  const bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.42, 0.62, 1.05);
  const output = new OutputPass();
  const lens = new ShaderPass(LensShader);
  composer.addPass(render);
  composer.addPass(bloom);
  composer.addPass(output);
  composer.addPass(lens);

  // Verify half-float / MSAA render targets are framebuffer-complete on this GPU before enabling post-processing.
  const prevTarget = renderer.getRenderTarget();
  let ok = true;
  for (const rt of [target, composer.renderTarget2, bloom.renderTargetBright]) {
    renderer.setRenderTarget(rt);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      ok = false;
      break;
    }
  }
  renderer.setRenderTarget(prevTarget);
  if (!ok) {
    composer.dispose();
    target.dispose();
    bloom.dispose();
    output.dispose();
    lens.dispose();
    return null;
  }

  return {
    composer,
    bloom,
    lens,
    setSize(w, h, dpr) {
      composer.setPixelRatio(dpr);
      composer.setSize(Math.max(1, w), Math.max(1, h));
      lens.uniforms.uRes.value.set(Math.max(1, w) * dpr, Math.max(1, h) * dpr);
    },
    /** night: 0..1, golden: 0..1 (sunrise/sunset warmth). */
    update(time, { night = 0, golden = 0, reduced = false } = {}) {
      lens.uniforms.uTime.value = reduced ? 0 : time;
      lens.uniforms.uWarm.value = golden;
      lens.uniforms.uVignette.value = 0.2 + night * 0.16;
      // Lights at night bloom a little more; daylight stays crisp.
      bloom.strength = 0.36 + night * 0.34 + golden * 0.12;
      bloom.threshold = 1.05 - night * 0.45;
    },
    render() {
      composer.render();
    },
    dispose() {
      composer.dispose();
      target.dispose();
      bloom.dispose();
      output.dispose();
      lens.dispose();
    },
  };
}
