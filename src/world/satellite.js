import * as THREE from 'three';
import { radialTexture } from './village.js';

function panelTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#14305c';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = 'rgba(160,200,255,0.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 64);
    ctx.stroke();
  }
  for (let y = 0; y <= 64; y += 21) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** The satellite, its scanning beam, and the small moving light it becomes at night. */
export function createSatellite() {
  const group = new THREE.Group();

  const craft = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 2.4, 3.4),
    new THREE.MeshStandardMaterial({ color: '#d9b45a', metalness: 0.55, roughness: 0.38, emissive: '#3a2a08', emissiveIntensity: 0.4 }),
  );
  craft.add(body);
  const panelMat = new THREE.MeshStandardMaterial({ map: panelTexture(), metalness: 0.3, roughness: 0.45, emissive: '#0a1a3a', emissiveIntensity: 0.6 });
  for (const sx of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.6, 6), new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.8, roughness: 0.3 }));
    arm.rotation.z = Math.PI / 2;
    arm.position.x = sx * 2.0;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 2.4), panelMat);
    panel.position.x = sx * 6.4;
    craft.add(arm, panel);
  }
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.6),
    new THREE.MeshStandardMaterial({ color: '#f2f2ee', metalness: 0.2, roughness: 0.5, side: THREE.DoubleSide }),
  );
  dish.rotation.x = Math.PI;
  dish.position.y = -1.6;
  craft.add(dish);
  // The Satvian ring: the green of the logo's leaf.
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.16, 10, 48), new THREE.MeshBasicMaterial({ color: '#3BEA85' }));
  ring.rotation.x = Math.PI / 2;
  craft.add(ring);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture('rgba(59,234,133,1)'), color: '#3BEA85', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(16, 16, 1);
  craft.add(halo);
  craft.scale.setScalar(4.2);
  group.add(craft);

  // The beam: a sheet of light from the satellite down to the scan line on the ground.
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  beamGeo.setAttribute('aV', new THREE.Float32BufferAttribute([0, 1, 1, 0, 1, 1], 2));
  beamGeo.setAttribute('aEdge', new THREE.Float32BufferAttribute([0, -1, 1], 1));
  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec2 aV;
      attribute float aEdge;
      varying float vDown;
      varying float vEdge;
      void main() {
        vDown = aV.y;
        vEdge = aEdge;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uOpacity;
      uniform float uTime;
      varying float vDown;
      varying float vEdge;
      void main() {
        float edge = 1.0 - smoothstep(0.55, 1.0, abs(vEdge));
        float shimmer = 0.85 + 0.15 * sin(vDown * 40.0 - uTime * 6.0);
        float a = (0.1 + 0.25 * vDown) * edge * shimmer * uOpacity;
        gl_FragColor = vec4(vec3(0.23, 0.92, 0.52) * a, a);
      }
    `,
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);
  beam.frustumCulled = false;
  group.add(beam);

  // At night: a small bright dot crossing the sky.
  const star = new THREE.Sprite(new THREE.SpriteMaterial({ map: radialTexture('rgba(210,255,230,1)'), color: '#c9ffe0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
  star.scale.set(70, 70, 1);
  group.add(star);

  const tmp = new THREE.Vector3();
  return {
    group,
    craft,
    /**
     * pos: satellite position (world). a, b: the two ends of the scan line on the ground.
     * amount: 0..1 visibility of craft and beam.
     */
    update({ pos, a, b, amount, time, nightStar, camera }) {
      craft.visible = amount > 0.01;
      beam.visible = amount > 0.01;
      craft.position.copy(pos);
      craft.rotation.y = time * 0.05;
      ring.material.opacity = amount;
      beamMat.uniforms.uOpacity.value = amount;
      beamMat.uniforms.uTime.value = time;
      const arr = beamGeo.attributes.position.array;
      arr.set([pos.x, pos.y - 6, pos.z, a.x, a.y, a.z, b.x, b.y, b.z]);
      beamGeo.attributes.position.needsUpdate = true;

      star.visible = nightStar > 0.01;
      if (star.visible) {
        // Crosses the sky slowly, high above the camera.
        const k = (time * 0.012) % 1;
        tmp.set(-2600 + k * 5200, 2400, -3400 + Math.sin(k * Math.PI) * 600).add(new THREE.Vector3(camera.position.x, 0, camera.position.z));
        star.position.copy(tmp);
        star.material.opacity = nightStar * (0.75 + 0.25 * Math.sin(time * 5.0));
      }
    },
  };
}
