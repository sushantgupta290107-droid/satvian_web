import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VILLAGE, pcg, unit } from './layout.js';

// Plastered and painted walls, bare brick and plain cement, as in a Punjab village.
const WALLS = ['#e6dcc8', '#dcc29a', '#e2c2b4', '#c6d6dc', '#d9cb8c', '#ebe4d6', '#b0654a', '#a9a59c', '#cfc2ac', '#bf7a5c', '#d7cfe0'];

/** Houses, windows that glow at night, a water tower and the FPO centre. */
export function createVillage() {
  const group = new THREE.Group();
  let seed = 11;
  const rnd = () => unit(pcg(seed++ * 2246822519));

  const houses = [];
  for (let k = 0; k < 220 && houses.length < 150; k++) {
    const a = rnd() * Math.PI * 2;
    const r = VILLAGE.r * Math.sqrt(rnd()) * 0.92;
    const x = VILLAGE.x + Math.cos(a) * r;
    const z = VILLAGE.z + Math.sin(a) * r;
    const w = 6 + rnd() * 6;
    const d = 7 + rnd() * 7;
    if (houses.some((h) => Math.hypot(h.x - x, h.z - z) < (h.w + w) * 0.62)) continue;
    houses.push({ x, z, w, d, h: 3.4 + rnd() * (rnd() < 0.3 ? 4.5 : 1.6), rot: Math.round(rnd() * 3) * (Math.PI / 2) + (rnd() - 0.5) * 0.2 });
  }
  // A few farmhouses out in the fields.
  for (let k = 0; k < 26; k++) {
    houses.push({ x: (rnd() - 0.5) * 5200, z: -420 - rnd() * 3600, w: 7, d: 9, h: 3.6, rot: rnd() * Math.PI });
  }

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  boxGeo.translate(0, 0.5, 0);
  const houseMat = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  // Walls a little darker near the ground, where less sky reaches them.
  houseMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', ['#include <common>', 'varying float vH;'].join('\n'))
      .replace('#include <begin_vertex>', ['#include <begin_vertex>', 'vH = position.y;'].join('\n'));
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', ['#include <common>', 'varying float vH;'].join('\n'))
      .replace(
        '#include <opaque_fragment>',
        ['outgoingLight *= 0.72 + 0.28 * smoothstep(0.0, 0.55, vH);', '#include <opaque_fragment>'].join('\n'),
      );
  };
  const houseMesh = new THREE.InstancedMesh(boxGeo, houseMat, houses.length);

  // Roof parapets (a low wall around each flat roof).
  const rim = [];
  const t = 0.035;
  for (const [sx, sz, px, pz] of [[1, t, 0, 0.5 - t / 2], [1, t, 0, -0.5 + t / 2], [t, 1, 0.5 - t / 2, 0], [t, 1, -0.5 + t / 2, 0]]) {
    const g = new THREE.BoxGeometry(sx, 1, sz);
    g.translate(px, 0.5, pz);
    rim.push(g);
  }
  const rimGeo = mergeGeometries(rim);
  const rimMesh = new THREE.InstancedMesh(rimGeo, houseMat, houses.length);

  // Black water tanks and small stair rooms on many roofs.
  const tankGeo = new THREE.CylinderGeometry(0.62, 0.62, 1.15, 10);
  tankGeo.translate(0, 0.575, 0);
  const tankMat = new THREE.MeshLambertMaterial({ color: '#1c1d1f' });
  const roomGeo = new THREE.BoxGeometry(1, 1, 1);
  roomGeo.translate(0, 0.5, 0);
  const tanks = [];
  const rooms = [];
  const winGeo = new THREE.BoxGeometry(1, 1, 1);
  const winMat = new THREE.MeshBasicMaterial({ color: '#2b2622' });
  const winMesh = new THREE.InstancedMesh(winGeo, winMat, houses.length * 2);

  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const c = new THREE.Color();
  const glowPts = [];
  houses.forEach((h, i) => {
    q.setFromAxisAngle(up, h.rot);
    m.compose(new THREE.Vector3(h.x, 0, h.z), q, new THREE.Vector3(h.w, h.h, h.d));
    houseMesh.setMatrixAt(i, m);
    const wall = WALLS[Math.floor(unit(pcg(i * 7919 + 3)) * WALLS.length)];
    houseMesh.setColorAt(i, c.set(wall));
    m.compose(new THREE.Vector3(h.x, h.h, h.z), q, new THREE.Vector3(h.w, 0.85, h.d));
    rimMesh.setMatrixAt(i, m);
    rimMesh.setColorAt(i, c.set(wall).multiplyScalar(0.94));
    const r1 = unit(pcg(i * 104729 + 17));
    const r2 = unit(pcg(i * 15485863 + 5));
    const corner = (u, v) => new THREE.Vector3(u * h.w, 0, v * h.d).applyQuaternion(q).add(new THREE.Vector3(h.x, h.h, h.z));
    if (r1 < 0.68) {
      const cx = r2 < 0.5 ? -0.32 : 0.32;
      const cz = r1 < 0.34 ? -0.3 : 0.3;
      tanks.push(corner(cx, cz));
      if (r2 > 0.8 && h.w > 8) tanks.push(corner(cx * 0.62, cz));
    }
    if (r2 > 0.55 && h.h < 6) rooms.push({ p: corner(r2 > 0.78 ? 0.25 : -0.25, r1 > 0.5 ? -0.22 : 0.22), q: q.clone(), wall });
    // Two windows on the long side.
    for (let j = 0; j < 2; j++) {
      const local = new THREE.Vector3((j === 0 ? -0.22 : 0.22) * h.w, h.h * 0.55, h.d / 2 + 0.06).applyQuaternion(q);
      const pos = new THREE.Vector3(h.x + local.x, local.y, h.z + local.z);
      m.compose(pos, q, new THREE.Vector3(1.1, 1.0, 0.14));
      winMesh.setMatrixAt(i * 2 + j, m);
      glowPts.push(pos.x, pos.y, pos.z);
    }
  });
  houseMesh.computeBoundingSphere();
  winMesh.computeBoundingSphere();
  rimMesh.computeBoundingSphere();
  group.add(houseMesh, winMesh, rimMesh);

  const tankMesh = new THREE.InstancedMesh(tankGeo, tankMat, Math.max(1, tanks.length));
  tanks.forEach((p, i) => {
    m.compose(p, q.identity(), new THREE.Vector3(1, 1, 1));
    tankMesh.setMatrixAt(i, m);
  });
  tankMesh.count = tanks.length;
  tankMesh.computeBoundingSphere();
  const roomMesh = new THREE.InstancedMesh(roomGeo, houseMat, Math.max(1, rooms.length));
  rooms.forEach((r, i) => {
    m.compose(r.p, r.q, new THREE.Vector3(2.6, 2.5, 3.0));
    roomMesh.setMatrixAt(i, m);
    roomMesh.setColorAt(i, c.set(r.wall).multiplyScalar(0.97));
  });
  roomMesh.count = rooms.length;
  roomMesh.computeBoundingSphere();
  group.add(tankMesh, roomMesh);

  // Soft halos around lit windows (a cheap bloom).
  const glowGeo = new THREE.BufferGeometry();
  glowGeo.setAttribute('position', new THREE.Float32BufferAttribute(glowPts, 3));
  const glowMat = new THREE.PointsMaterial({
    size: 14,
    map: radialTexture('rgba(255,196,107,1)'),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: '#ffb868',
    opacity: 0,
    sizeAttenuation: true,
  });
  const glow = new THREE.Points(glowGeo, glowMat);
  group.add(glow);

  // Water tower: a tank on four legs.
  const tower = new THREE.Group();
  const legMat = new THREE.MeshLambertMaterial({ color: '#cfc7b8' });
  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 18, 6), legMat);
    leg.position.set(i < 2 ? -3 : 3, 9, i % 2 ? -3 : 3);
    tower.add(leg);
  }
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 4.6, 7, 16), new THREE.MeshLambertMaterial({ color: '#e7e1d4' }));
  tank.position.y = 21;
  tower.add(tank);
  tower.position.set(VILLAGE.x - 70, 0, VILLAGE.z + 40);
  group.add(tower);

  // The FPO centre: a big shed with a green roof and a beacon above it.
  const centre = new THREE.Group();
  const shed = new THREE.Mesh(new THREE.BoxGeometry(30, 7, 18), new THREE.MeshLambertMaterial({ color: '#f1ead9' }));
  shed.position.y = 3.5;
  const roof = new THREE.Mesh(new THREE.BoxGeometry(32, 1.2, 20), new THREE.MeshLambertMaterial({ color: '#1f7a45' }));
  roof.position.y = 7.6;
  centre.add(shed, roof);
  const fpoPos = new THREE.Vector3(VILLAGE.x + 40, 0, VILLAGE.z - 30);
  centre.position.copy(fpoPos);
  group.add(centre);

  // Footprints for ground shadows.
  const boxes = houses.map((h) => ({ x: h.x, z: h.z, w: h.w, d: h.d, h: h.h + 0.85, rot: h.rot }));
  boxes.push({ x: fpoPos.x, z: fpoPos.z, w: 31, d: 19, h: 8.2, rot: 0 });

  return {
    group,
    fpoPos,
    boxes,
    setNight(night) {
      // Windows: dark by day, warm at night.
      winMat.color.setRGB(0.17 + night * 1.6, 0.15 + night * 1.05, 0.13 + night * 0.4);
      glowMat.opacity = Math.max(0, night - 0.25) * 0.9;
      glow.visible = glowMat.opacity > 0.01;
    },
  };
}

export function radialTexture(inner = 'rgba(255,255,255,1)') {
  const size = 64;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.45)'));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
