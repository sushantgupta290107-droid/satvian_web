import * as THREE from 'three';
import { createSky } from './sky.js';
import { createTerrain } from './terrain.js';
import { createWheat } from './wheat.js';
import { placeTrees, createTrees, createTreeShadows } from './trees.js';
import { createVillage } from './village.js';
import { createSatellite } from './satellite.js';
import { createClouds, createMotes, createHills, createTreeline } from './atmosphere.js';
import { createFpoNetwork } from './fpo.js';
import { createPost } from './post.js';
import { createBoxShadows } from './shadows.js';
import { makeKeyframes, sampleKeyframes, sampleTimeOfDay } from './keyframes.js';
import { findField, pickMemberFields, rectCenterWorld, rectCornersWorld, toP, toWorld, VILLAGE } from './layout.js';

const TIERS = {
  high: { dpr: 2, wheat: 64000, trees: 2600, clouds: 16, motes: 520, aa: true, post: true, samples: 4, detail: 1 },
  medium: { dpr: 1.5, wheat: 34000, trees: 1700, clouds: 12, motes: 360, aa: true, post: true, samples: 2, detail: 1 },
  low: { dpr: 1.25, wheat: 22000, trees: 1200, clouds: 10, motes: 260, aa: true, post: false, samples: 0, detail: 0 },
};

const HERO_CAM = new THREE.Vector3(0, 1.75, 34);
const SCAN_FROM = -2300;
const SCAN_TO = 2300;
const SAT_ALT = 430;
// The craft flies a little nearer the camera than the line it scans, so it crosses the middle of the frame.
const SAT_NEAR = 320;

export class World {
  constructor(canvas, { quality = 'medium', reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.tier = TIERS[quality] ? quality : 'medium';
    this.reduced = reducedMotion;
    this.storyTarget = 0;
    this.story = 0;
    this.scan = 0;
    this.layerW = new THREE.Vector3(1, 0, 0);
    this.layerTarget = new THREE.Vector3(1, 0, 0);
    this.pointer = new THREE.Vector2();
    this.pointerSmooth = new THREE.Vector2();
    this.frameHooks = [];
    this.running = false;
    this.time = 0;
    this.k = {};
    this.tod = {};
    this.frameTimes = [];
  }

  init() {
    const cfg = TIERS[this.tier];
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: cfg.aa && !cfg.post, // with the lens pass, its own target does the anti-aliasing
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
    });
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.0;
    this.renderer = renderer;
    this.dpr = Math.min(window.devicePixelRatio || 1, cfg.dpr);
    renderer.setPixelRatio(this.dpr);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#d2e5ef', 0.00015);
    this.scene = scene;
    const camera = new THREE.PerspectiveCamera(50, 1, 0.5, 16000);
    camera.position.copy(HERO_CAM);
    this.camera = camera;
    this.camPos = HERO_CAM.clone();
    this.camLook = new THREE.Vector3(16, 7.5, -300);
    this.cfg = cfg;

    // Lights shared by the built-in materials (trees, houses, satellite).
    this.sun = new THREE.DirectionalLight('#ffffff', 2.5);
    this.sun.position.set(0, 1, 0);
    this.hemi = new THREE.HemisphereLight('#cfe3f5', '#7a7250', 1.2);
    scene.add(this.sun, this.sun.target, this.hemi);

    // ── Layout: the farmer's field, the FPO's member fields ──
    const home = findField(-330, -600, 3600);
    this.homeField = home;
    const hc = rectCenterWorld(home.rect);
    const corners = rectCornersWorld(home.rect);
    const weakCorner = corners.reduce((a, b) => (b.z > a.z ? b : a));
    const toward = new THREE.Vector2(hc.x - weakCorner.x, hc.z - weakCorner.z).normalize();
    const weakPoint = { x: weakCorner.x + toward.x * 6, z: weakCorner.z + toward.y * 6 };
    const farCorner = corners.reduce((a, b) => (b.z < a.z ? b : a));
    const [w, d] = [home.rect[2] - home.rect[0], home.rect[3] - home.rect[1]];
    const [wpx, wpz] = toP(weakPoint.x, weakPoint.z);

    this.homeAnchors = {
      center: new THREE.Vector3(hc.x, 0, hc.z),
      weak: new THREE.Vector3(weakPoint.x, 0, weakPoint.z),
      far: new THREE.Vector3(farCorner.x, 0, farCorner.z),
      sky: new THREE.Vector3(hc.x, 46, hc.z),
    };

    // ── Objects ──
    this.sky = createSky();
    scene.add(this.sky.mesh);

    this.terrain = createTerrain();
    const tu = this.terrain.uniforms;
    tu.uHome.value.set(...home.rect);
    tu.uHomeWeak.value.set(wpx, wpz, Math.min(w, d) * 0.42);
    scene.add(this.terrain.mesh);

    this.wheat = createWheat(cfg.wheat, HERO_CAM);
    scene.add(this.wheat.mesh);

    const treeSpots = placeTrees(cfg.trees);
    this.trees = createTrees(treeSpots);
    scene.add(this.trees.group);
    this.treeShadows = createTreeShadows(treeSpots);
    scene.add(this.treeShadows.mesh);

    this.village = createVillage();
    scene.add(this.village.group);
    this.houseShadows = createBoxShadows(this.village.boxes);
    scene.add(this.houseShadows.mesh);

    const members = pickMemberFields(VILLAGE.x, VILLAGE.z, 14, 240, 820);
    tu.uMemberCount.value = members.length;
    members.forEach((f, i) => tu.uMembers.value[i].set(...f.rect));
    const centres = members.map((f) => rectCenterWorld(f.rect));
    this.fpo = createFpoNetwork(centres, this.village.fpoPos);
    scene.add(this.fpo.group);
    this.fpoAnchor = this.village.fpoPos.clone().add(new THREE.Vector3(0, 60, 0));

    this.satellite = createSatellite();
    scene.add(this.satellite.group);
    const [, laneP] = toP(-80, -620);
    this.scanLane = laneP;

    this.clouds = createClouds(cfg.clouds);
    scene.add(this.clouds.group);
    this.motes = createMotes(cfg.motes);
    scene.add(this.motes.points);
    scene.add(createHills());
    this.treeline = createTreeline();
    scene.add(this.treeline.group);

    const initW = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const initH = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    this.width = initW;
    this.height = initH;
    renderer.setSize(initW, initH, false);

    if (cfg.post) {
      try {
        this.post = createPost(renderer, scene, camera, { samples: cfg.samples });
      } catch (err) {
        console.warn('Lens pass unavailable; drawing directly.', err);
        this.post = null;
      }
    }

    this.resize();
    this.keys = makeKeyframes({ home: hc, village: VILLAGE, portrait: this.portrait });

    this._tick = this._tick.bind(this);
    this.timer = new THREE.Timer();
    this.timer.connect(document);
    return this;
  }

  /** Story position from the page scroll: 0 = hero … 8 = download. */
  setStory(t, scanProgress) {
    this.storyTarget = t;
    this.scan = scanProgress;
  }

  /** Jump straight to the current story position (no fly-in), e.g. after a reload mid-page. */
  snap() {
    this.story = this.reduced ? Math.round(this.storyTarget) : this.storyTarget;
    const k = sampleKeyframes(this.keys, this.story, this.k);
    this.camPos.copy(k.cam);
    this.camLook.copy(k.look);
  }

  /** 'health' | 'water' | 'nitrogen' | 'photo' */
  setLayer(mode) {
    this.layerTarget.set(mode === 'health' ? 1 : 0, mode === 'water' ? 1 : 0, mode === 'nitrogen' ? 1 : 0);
  }

  setPointer(x, y) {
    this.pointer.set(x, y);
  }

  onFrame(fn) {
    this.frameHooks.push(fn);
  }

  /** World point -> CSS pixels. Returns {x, y, visible}. */
  project(v, out = {}) {
    const p = this._proj || (this._proj = new THREE.Vector3());
    p.copy(v).project(this.camera);
    out.x = (p.x * 0.5 + 0.5) * this.width;
    out.y = (-p.y * 0.5 + 0.5) * this.height;
    out.visible = p.z < 1 && Math.abs(p.x) < 1.3 && Math.abs(p.y) < 1.3;
    return out;
  }

  resize() {
    const w = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const h = Math.max(1, this.canvas.clientHeight || window.innerHeight);
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.post?.setSize(w, h, this.dpr);
    this.camera.aspect = w / h;
    const portrait = w / h < 0.9;
    if (portrait !== this.portrait && this.keys) {
      this.portrait = portrait;
      const hc = rectCenterWorld(this.homeField.rect);
      this.keys = makeKeyframes({ home: hc, village: VILLAGE, portrait });
    }
    this.portrait = portrait;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.timer.reset();
    this.renderer.setAnimationLoop(this._tick);
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  _adapt(dt) {
    // Drop resolution if frames are slow; the scene stays, only sharpness changes.
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 90) return;
    const sorted = [...this.frameTimes].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    this.frameTimes.length = 0;
    if (median > 0.03 && this.dpr > 0.75) {
      this.dpr = Math.max(0.75, this.dpr - 0.25);
      this.renderer.setPixelRatio(this.dpr);
      this.resize();
    }
  }

  _tick(timestamp) {
    this.timer.update(timestamp);
    const dt = Math.min(this.timer.getDelta(), 0.1);
    this.time += dt;
    const time = this.time;
    if (!this.reduced) this._adapt(dt);

    // Story position eases toward the scroll target; reduced motion jumps between scenes.
    const target = this.reduced ? Math.round(this.storyTarget) : this.storyTarget;
    this.story += (target - this.story) * (1 - Math.exp(-dt * (this.reduced ? 12 : 4.5)));
    const k = sampleKeyframes(this.keys, this.story, this.k);

    // ── Time of day ──
    const tod = sampleTimeOfDay(k.tod, this.tod);
    const el = THREE.MathUtils.degToRad(tod.elev);
    const az = THREE.MathUtils.degToRad(k.sunAz);
    const sunDir = this._sunDir || (this._sunDir = new THREE.Vector3());
    sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
    const moonDir = this.sky.uniforms.uMoonDir.value;
    const day = THREE.MathUtils.smoothstep(tod.elev, -6, 5);
    const lightDir = this._lightDir || (this._lightDir = new THREE.Vector3());
    lightDir.copy(moonDir).lerp(sunDir, day).normalize();

    this.sun.color.copy(tod.sun);
    this.sun.intensity = tod.sunI;
    this.sun.position.copy(lightDir).multiplyScalar(100).add(this.camera.position);
    this.sun.target.position.copy(this.camera.position);
    this.hemi.color.copy(tod.hemiS);
    this.hemi.groundColor.copy(tod.hemiG);
    this.hemi.intensity = tod.hemiI;
    this.scene.fog.color.copy(tod.fog);
    this.scene.fog.density = tod.fogD;

    const su = this.sky.uniforms;
    su.uTop.value.copy(tod.top);
    su.uHorizon.value.copy(tod.hor);
    su.uLow.value.copy(tod.low);
    su.uSunDir.value.copy(sunDir);
    su.uSunColor.value.copy(tod.sun);
    su.uSunVis.value = tod.sunVis;
    su.uMoonVis.value = tod.moon;
    su.uStars.value = tod.stars;
    su.uTime.value = time;

    // ── Layers of satellite data ──
    this.layerW.lerp(this.layerTarget, 1 - Math.exp(-dt * 5));
    const scanP = THREE.MathUtils.clamp(this.scan, 0, 1);
    const scanX = THREE.MathUtils.lerp(SCAN_FROM, SCAN_TO, scanP);
    const scanning = THREE.MathUtils.smoothstep(scanP, 0.0, 0.04) * (1 - THREE.MathUtils.smoothstep(scanP, 0.96, 1.0));

    const tu = this.terrain.uniforms;
    tu.uSunDir.value.copy(lightDir);
    tu.uSunColor.value.copy(tod.sun);
    tu.uSunInt.value = tod.sunI;
    tu.uHemiS.value.copy(tod.hemiS);
    tu.uHemiG.value.copy(tod.hemiG);
    tu.uHemiInt.value = tod.hemiI;
    tu.uSkyTop.value.copy(tod.top);
    tu.uSkyHor.value.copy(tod.hor);
    tu.uTime.value = time;
    tu.uDay.value = day;
    tu.uLayerMix.value = k.layer;
    tu.uModeW.value.copy(this.layerW);
    tu.uScan.value = scanX;
    tu.uScanGlow.value = k.scanGlow * scanning;
    tu.uHomeAmt.value = k.home;
    tu.uHomeLayer.value = k.homeLayer;
    tu.uMemberAmt.value = k.members;

    const wu = this.wheat.uniforms;
    wu.uTime.value = this.reduced ? 0 : time;
    wu.uSunDir.value.copy(lightDir);
    wu.uSunColor.value.copy(tod.sun);
    wu.uSunInt.value = tod.sunI;
    wu.uHemiS.value.copy(tod.hemiS);
    wu.uHemiInt.value = tod.hemiI;
    wu.uNight.value = tod.night;

    this.trees.update({
      lightDir,
      sunColor: tod.sun,
      sunInt: tod.sunI,
      hemiS: tod.hemiS,
      hemiG: tod.hemiG,
      hemiInt: tod.hemiI,
      time: this.reduced ? 0 : time,
    });
    // Sun shadows fade as the sun sets; a faint shade stays at each tree's foot.
    const shadeSun = 0.62 * day * Math.max(tod.sunVis, 0.35);
    this.treeShadows.update(lightDir, shadeSun, 0.22 + 0.1 * (1 - day));
    this.houseShadows.update(lightDir, shadeSun * 1.05, 0.26 + 0.1 * (1 - day));
    this.village.setNight(tod.night);
    if (!this._hemiLit) this._hemiLit = new THREE.Color();
    if (!this._sunLit) this._sunLit = new THREE.Color();
    this.treeline.update(
      this.camera.position.y,
      tod.fog,
      this._hemiLit.copy(tod.hemiS).multiplyScalar(tod.hemiI),
      this._sunLit.copy(tod.sun).multiplyScalar(tod.sunI * day),
    );
    this.clouds.update(this.reduced ? 0 : time, tod.sun, tod.hor, day, tod.night);
    const mu = this.motes.uniforms;
    mu.uTime.value = time;
    mu.uNight.value = tod.night;
    mu.uDay.value = day;
    mu.uScale.value = this.height / 900;
    this.fpo.update(time, k.members);

    // Satellite over the scan line.
    const [sx, sz] = toWorld(scanX, this.scanLane + SAT_NEAR);
    const [ax, az2] = toWorld(scanX, this.scanLane - 1500);
    const [bx, bz] = toWorld(scanX, this.scanLane + 1500);
    if (!this._satPos) {
      this._satPos = new THREE.Vector3();
      this._satA = new THREE.Vector3();
      this._satB = new THREE.Vector3();
    }
    this.satellite.update({
      pos: this._satPos.set(sx, SAT_ALT, sz),
      a: this._satA.set(ax, 0, az2),
      b: this._satB.set(bx, 0, bz),
      amount: k.sat * scanning,
      time,
      nightStar: THREE.MathUtils.smoothstep(tod.night, 0.55, 0.95),
      camera: this.camera,
    });

    // ── Camera ──
    const ease = 1 - Math.exp(-dt * (this.reduced ? 14 : 3.2));
    this.pointerSmooth.lerp(this.pointer, 1 - Math.exp(-dt * 3));
    const camTarget = this._camT || (this._camT = new THREE.Vector3());
    camTarget.copy(k.cam);
    if (!this.reduced) {
      // Gentle sway with the pointer, scaled to height so low shots stay low.
      const s = Math.min(1, 0.15 + k.cam.y / 300) * Math.min(60, 4 + k.cam.y * 0.06);
      camTarget.x += this.pointerSmooth.x * s;
      camTarget.y += -this.pointerSmooth.y * s * 0.35;
      camTarget.y += Math.sin(time * 0.35) * Math.min(1.5, 0.05 + k.cam.y * 0.004);
    }
    this.camPos.lerp(camTarget, ease);
    this.camLook.lerp(k.look, ease);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
    const fov = k.fov + (this.portrait ? 14 : 0);
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.sky.mesh.position.copy(this.camera.position);

    if (this.post) {
      try {
        const golden = tod.sunVis * (1 - THREE.MathUtils.smoothstep(sunDir.y, 0.03, 0.32)) * (1 - tod.night);
        this.post.update(time, { night: tod.night, golden, reduced: this.reduced });
        this.post.render();
      } catch (err) {
        console.warn('Lens pass failed during render; falling back to direct rendering.', err);
        this.post.dispose?.();
        this.post = null;
        this.renderer.render(this.scene, this.camera);
      }
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    for (const fn of this.frameHooks) fn(this, k, tod);
  }
}
