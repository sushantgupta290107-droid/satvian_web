import * as THREE from 'three';
import { radialTexture } from './village.js';

/**
 * An FPO seen from above: a beacon on every member's field, and arcs of
 * light flowing between each field and the FPO centre.
 */
export function createFpoNetwork(memberCenters, centre) {
  const group = new THREE.Group();
  const glowTex = radialTexture('rgba(255,214,120,1)');

  const arcMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAmt: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uAmt;
      varying vec2 vUv;
      void main() {
        float pulse = fract(vUv.x * 2.0 - uTime * 0.45);
        float dash = smoothstep(0.0, 0.08, pulse) * (1.0 - smoothstep(0.08, 0.32, pulse));
        float base = 0.22 + 0.95 * dash;
        float ends = smoothstep(0.0, 0.04, vUv.x) * smoothstep(1.0, 0.96, vUv.x);
        float a = base * ends * uAmt;
        vec3 col = mix(vec3(1.0, 0.78, 0.3), vec3(0.3, 0.95, 0.6), dash);
        gl_FragColor = vec4(col * a, a);
      }
    `,
  });

  const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const sprites = [];
  for (const c of memberCenters) {
    const from = new THREE.Vector3(c.x, 2, c.z);
    const to = new THREE.Vector3(centre.x, 12, centre.z);
    const mid = from.clone().lerp(to, 0.5);
    mid.y += from.distanceTo(to) * 0.28 + 30;
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 1.3, 6, false), arcMat);
    tube.frustumCulled = false;
    group.add(tube);

    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 34, 6, 1, true), beaconMat);
    beacon.position.set(c.x, 17, c.z);
    group.add(beacon);

    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ffd27a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
    s.position.set(c.x, 36, c.z);
    s.scale.set(26, 26, 1);
    group.add(s);
    sprites.push(s);
  }

  // A green ring over the FPO centre.
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(26, 1.4, 10, 64),
    new THREE.MeshBasicMaterial({ color: '#3BEA85', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.set(centre.x, 30, centre.z);
  const hub = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture('rgba(59,234,133,1)'), color: '#3BEA85', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
  hub.position.set(centre.x, 30, centre.z);
  hub.scale.set(90, 90, 1);
  group.add(ring, hub);

  return {
    group,
    update(time, amount) {
      group.visible = amount > 0.01;
      if (!group.visible) return;
      arcMat.uniforms.uTime.value = time;
      arcMat.uniforms.uAmt.value = amount;
      beaconMat.opacity = 0.5 * amount;
      sprites.forEach((s, i) => {
        s.material.opacity = amount * (0.75 + 0.25 * Math.sin(time * 2.2 + i));
      });
      ring.material.opacity = 0.85 * amount;
      ring.scale.setScalar(1 + 0.06 * Math.sin(time * 2.0));
      hub.material.opacity = 0.7 * amount;
    },
  };
}
