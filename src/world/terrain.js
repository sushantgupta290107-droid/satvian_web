import * as THREE from 'three';
import { HASH, LAYOUT } from './glsl.js';
import { ZONES, VILLAGE } from './layout.js';

// Crop colours (sRGB), as fields look from above in the rabi season.
// 0 wheat, 1 late-sown wheat, 2 mustard in flower, 3 sugarcane, 4 berseem (fodder),
// 5 potato and vegetables, 6 ploughed soil, 7 stubble, 8 the ripe wheat of the opening shot.
const CROP_HEX = ['#5e7d38', '#71893f', '#d1b53a', '#4a6a30', '#65963a', '#56733a', '#8d765c', '#b3a27c', '#c8a24c'];

export function createTerrain() {
  const uniforms = THREE.UniformsUtils.merge([
    THREE.UniformsLib.fog,
    {
      uSunDir: { value: new THREE.Vector3(0, 1, 0) },
      uSunColor: { value: new THREE.Color() },
      uSunInt: { value: 1 },
      uHemiS: { value: new THREE.Color() },
      uHemiG: { value: new THREE.Color() },
      uHemiInt: { value: 1 },
      uSkyTop: { value: new THREE.Color() },
      uSkyHor: { value: new THREE.Color() },
      uTime: { value: 0 },
      uDay: { value: 1 },
      uLayerMix: { value: 0 },
      uModeW: { value: new THREE.Vector3(1, 0, 0) },
      uScan: { value: -5000 },
      uScanGlow: { value: 0 },
      uHome: { value: new THREE.Vector4(0, 0, 0, 0) },
      uHomeWeak: { value: new THREE.Vector3(0, 0, 30) },
      uHomeAmt: { value: 0 },
      uHomeLayer: { value: 0 },
      uMembers: { value: Array.from({ length: 16 }, () => new THREE.Vector4()) },
      uMemberCount: { value: 0 },
      uMemberAmt: { value: 0 },
      uZones: { value: ZONES.map((z) => new THREE.Vector4(...z.rect)) },
      uZoneCrop: { value: ZONES.map((z) => z.crop) },
      uCrops: { value: CROP_HEX.map((h) => new THREE.Color(h)) },
      uVillage: { value: new THREE.Vector3(VILLAGE.x, VILLAGE.z, VILLAGE.r) },
    },
  ]);
  // UniformsUtils.merge clones values; keep crop colours as Color objects.
  uniforms.uCrops.value = CROP_HEX.map((h) => new THREE.Color(h));

  const material = new THREE.ShaderMaterial({
    uniforms,
    fog: true,
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      varying vec3 vWorld;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        vec4 mvPosition = viewMatrix * wp;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      precision highp int;
      #include <fog_pars_fragment>
      ${HASH}
      ${LAYOUT}

      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      uniform float uSunInt;
      uniform vec3 uHemiS;
      uniform vec3 uHemiG;
      uniform float uHemiInt;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyHor;
      uniform float uTime;
      uniform float uDay;
      uniform float uLayerMix;
      uniform vec3 uModeW;
      uniform float uScan;
      uniform float uScanGlow;
      uniform vec4 uHome;
      uniform vec3 uHomeWeak;
      uniform float uHomeAmt;
      uniform float uHomeLayer;
      uniform vec4 uMembers[16];
      uniform int uMemberCount;
      uniform float uMemberAmt;
      uniform vec4 uZones[3];
      uniform float uZoneCrop[3];
      uniform vec3 uCrops[9];
      uniform vec3 uVillage;
      varying vec3 vWorld;

      const vec3 GLOW = vec3(0.23, 0.92, 0.52);
      const vec3 GOLD = vec3(0.95, 0.68, 0.18);

      float sdRect(vec2 p, vec4 r) {
        vec2 c = (r.xy + r.zw) * 0.5;
        vec2 hs = (r.zw - r.xy) * 0.5;
        vec2 q = abs(p - c) - hs;
        return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
      }

      vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }

      vec3 cropColor(int c) {
        if (c == 0) return uCrops[0];
        if (c == 1) return uCrops[1];
        if (c == 2) return uCrops[2];
        if (c == 3) return uCrops[3];
        if (c == 4) return uCrops[4];
        if (c == 5) return uCrops[5];
        if (c == 6) return uCrops[6];
        if (c == 7) return uCrops[7];
        return uCrops[8];
      }

      // Colour ramps are written in sRGB (like the legend swatches); light them in linear space.
      vec3 ramp3(float t, vec3 a, vec3 b, vec3 c) {
        vec3 s = t < 0.5 ? mix(a, b, t * 2.0) : mix(b, c, t * 2.0 - 1.0);
        return pow(s, vec3(2.2));
      }

      // Thin-line mask that stays smooth (no shimmer) as lines shrink with distance.
      float lineMask(float d, float halfWidth, float fw) {
        float w = max(halfWidth, fw * 0.5);
        float m = 1.0 - smoothstep(w - fw * 0.5, w + fw * 0.5, d);
        return m * clamp(halfWidth / w, 0.0, 1.0);
      }

      void main() {
        vec2 w = vWorld.xz;
        vec2 p = toP(w);
        float fw = max(length(fwidth(p)), 0.001);

        // ── What is on this patch of land? ──
        int crop = 0;
        uint hf = 0u;
        float edge = 1e5;
        float along = 0.0;
        float across = 0.0;
        float roadDist = 1e5;
        bool inZone = false;
        for (int i = 0; i < 3; i++) {
          vec4 r = uZones[i];
          if (w.x >= r.x && w.x <= r.z && w.y >= r.y && w.y <= r.w) {
            inZone = true;
            crop = int(uZoneCrop[i] + 0.5);
            edge = min(min(w.x - r.x, r.z - w.x), min(w.y - r.y, r.w - w.y));
            along = w.x;
            across = w.y - r.y;
            hf = uint(4000 + i * 977);
          }
        }
        if (!inZone) {
          fieldInfo(p, hf, edge, along, across, roadDist);
          crop = cropOf(hf);
        }

        // ── Field colour ──
        bool soil = crop == 6;
        float plant = (crop == 6 || crop == 7) ? 0.0 : 1.0;
        vec3 albedo = cropColor(crop);
        float fh1 = unit16(hf >> 16u);
        float fh2 = unit16(hf >> 7u);
        // Each field its own shade: sowing date, variety, soil.
        albedo *= 0.84 + 0.3 * fh1;
        albedo *= mix(vec3(1.0), vec3(1.1, 1.0, 0.78), (fh2 - 0.35) * plant);
        // Growth is never even: big soft patches and fine mottling.
        vec2 fo = vec2(float(hf & 1023u), float((hf >> 10u) & 1023u));
        float big = vnoise(w * 0.011 + fo * 0.37);
        float mott = fbm3(w * 0.05 + fo);
        albedo *= 0.8 + 0.24 * big + 0.16 * mott;
        // Mustard: yellow flowers over green leaves, thinner in patches.
        if (crop == 2) albedo = mix(lin(vec3(0.43, 0.5, 0.24)), albedo, smoothstep(0.28, 0.62, mott * 0.7 + big * 0.5));

        float near = 1.0 - smoothstep(0.08, 0.5, fw);  // crop rows: only up close
        float mid = 1.0 - smoothstep(0.4, 1.7, fw);    // drill passes
        float far = 1.0 - smoothstep(1.6, 5.0, fw);    // tractor tracks
        float rowSpace = soil ? 0.9 : 0.6;
        float rows = 0.5 + 0.5 * sin(across * 6.2831 / rowSpace);
        albedo *= 1.0 - rows * (soil ? 0.3 : 0.14) * near;
        // Each pass of the seed drill leaves a faint stripe (like a mown lawn from above).
        float pass = mod(floor(across / 3.05), 2.0);
        albedo *= 1.0 + (pass - 0.5) * (soil ? 0.1 : 0.075) * mid;
        // Tramlines: pairs of wheel tracks, left for spraying, in many fields.
        float tl = mod(across + 13.0 * fh2, 21.0);
        float tram = max(lineMask(abs(tl - 10.0), 0.22, fw), lineMask(abs(tl - 11.85), 0.22, fw));
        albedo = mix(albedo, lin(vec3(0.5, 0.44, 0.33)), tram * 0.6 * far * plant * step(0.45, fh1));
        // Headlands: where the tractor turns, the crop is a little different.
        float head = 1.0 - smoothstep(1.5, 5.5, edge);
        albedo *= 1.0 - 0.07 * head * plant;
        // Stubble rows after harvest.
        if (crop == 7) albedo *= 1.0 - 0.12 * (0.5 + 0.5 * sin(across * 6.2831 / 0.25)) * near;

        bool isField = true;

        // Bunds between fields: packed earth with grass along them.
        vec3 bundCol = mix(lin(vec3(0.55, 0.47, 0.35)), lin(vec3(0.38, 0.44, 0.22)), smoothstep(0.3, 0.7, vnoise(w * 0.35 + 3.0)));
        float bund = lineMask(edge, 0.7, fw);
        albedo = mix(albedo, bundCol, bund * 0.82);

        // Roads: a thin black-top with dusty shoulders.
        float shoulder = lineMask(roadDist, 4.4, fw);
        albedo = mix(albedo, lin(vec3(0.62, 0.56, 0.44)) * (0.9 + 0.15 * vnoise(w * 0.2)), shoulder * 0.75);
        float road = lineMask(roadDist, 2.4, fw);
        albedo = mix(albedo, lin(vec3(0.33, 0.32, 0.3)) * (0.92 + 0.12 * vnoise(w * 0.5)), road);
        if (shoulder > 0.5) isField = false;

        // Canal: water with grassy banks.
        float cz = canalZ(w.x);
        float dCanal = abs(w.y - cz) / sqrt(1.0 + pow(canalSlope(w.x), 2.0));
        float bank = 1.0 - smoothstep(12.0, 13.5 + fw, dCanal);
        vec3 bankCol = mix(lin(vec3(0.36, 0.44, 0.2)), lin(vec3(0.5, 0.45, 0.32)), smoothstep(0.4, 0.75, vnoise(w * 0.12)));
        bankCol = mix(bankCol, lin(vec3(0.46, 0.4, 0.3)), smoothstep(9.5, 7.5, dCanal)); // wet earth at the water's edge
        albedo = mix(albedo, bankCol, bank);
        float water = 1.0 - smoothstep(7.0 - fw * 0.5, 7.0 + fw * 0.5, dCanal);
        if (bank > 0.5) isField = false;

        // Village ground.
        float dv = length(w - uVillage.xy);
        float village = 1.0 - smoothstep(uVillage.z - 10.0, uVillage.z + 25.0, dv);
        vec3 villageCol = mix(lin(vec3(0.62, 0.56, 0.45)), lin(vec3(0.42, 0.47, 0.27)), smoothstep(0.45, 0.7, fbm3(w * 0.03)));
        albedo = mix(albedo, villageCol, village);
        if (village > 0.5) isField = false;

        // ── Light ──
        float ndl = max(uSunDir.y, 0.0);
        vec3 light = uSunColor * uSunInt * ndl + uHemiS * uHemiInt;
        vec3 col = albedo * light * 0.3183;
        // Crops look brighter with the sun behind you and deeper looking into it.
        vec3 Vd = normalize(cameraPosition - vWorld);
        float hot = pow(max(dot(Vd, uSunDir), 0.0), 8.0);
        col *= 1.0 + plant * uDay * (0.2 * hot - 0.06 * (1.0 - Vd.y));

        // Water reflects the sky and catches the sun.
        if (water > 0.0) {
          vec3 V = normalize(cameraPosition - vWorld);
          float fres = pow(1.0 - max(V.y, 0.0), 3.0);
          vec3 sky = mix(uSkyTop, uSkyHor, fres);
          vec3 R = reflect(-V, vec3(0.0, 1.0, 0.0));
          float ripple = vnoise(w * vec2(0.35, 0.9) + uTime * 0.6) * 0.04;
          float glint = pow(max(dot(normalize(R + vec3(ripple, 0.0, ripple)), uSunDir), 0.0), 220.0);
          vec3 waterCol = mix(vec3(0.05, 0.16, 0.2) * (0.4 + light * 0.2), sky * 0.85, 0.35 + fres * 0.6);
          waterCol += uSunColor * glint * 3.0 * uDay;
          col = mix(col, waterCol, water);
          isField = false;
        }

        // Moving cloud shadows on sunny days.
        float cs = smoothstep(0.5, 0.74, fbm3(w * 0.0008 + vec2(uTime * 0.006, uTime * 0.0035)));
        col *= 1.0 - 0.3 * cs * uDay;

        // ── Satellite data view ──
        vec2 pc = (floor(p / 10.0) + 0.5) * 10.0; // 10 m pixels
        float weakFlag = step(0.7, unit16(hf >> 9u));
        float healthBase = 0.7 + 0.3 * unit16(hf >> 5u);
        float patchy = smoothstep(0.5, 0.78, fbm3(pc * 0.011 + float(hf & 255u)));
        float bare = (crop == 6 || crop == 7) ? 1.0 : 0.0;
        float healthV = clamp(healthBase - 0.64 * patchy * weakFlag - (crop == 8 ? 0.2 : 0.0), 0.0, 1.0);
        float waterV = clamp(0.2 + 0.55 * fbm3(pc * 0.0045 + 3.1) + 0.45 * exp(-dCanal / 220.0), 0.0, 1.0);
        float nitroV = clamp(healthV * 0.75 + 0.3 * fbm3(pc * 0.018 + 9.0) - 0.1, 0.0, 1.0);
        vec3 cH = ramp3(healthV, vec3(0.85, 0.27, 0.23), vec3(0.95, 0.76, 0.31), vec3(0.15, 0.62, 0.32));
        vec3 cW = ramp3(waterV, vec3(0.91, 0.77, 0.42), vec3(0.49, 0.72, 0.89), vec3(0.18, 0.45, 0.76));
        vec3 cN = ramp3(nitroV, vec3(0.93, 0.91, 0.62), vec3(0.6, 0.8, 0.35), vec3(0.06, 0.42, 0.35));
        float wsum = uModeW.x + uModeW.y + uModeW.z;
        vec3 data = (cH * uModeW.x + cW * uModeW.y + cN * uModeW.z) / max(wsum, 0.001);
        data = mix(data, vec3(0.44, 0.36, 0.26), bare * 0.85); // bare soil: no crop, no reading
        float dataAmt = clamp(wsum, 0.0, 1.0);
        vec2 gp = abs(fract(p / 10.0) - 0.5) * 10.0;
        float grid = (1.0 - smoothstep(4.82, 5.0, max(gp.x, gp.y))) * (1.0 - smoothstep(0.12, 0.35, fw));
        vec3 dataLit = data * (0.55 + 0.45 * clamp(light * 0.3183 * 1.6, 0.0, 1.2));
        dataLit *= 1.0 - grid * 0.18;

        float reveal = 1.0 - smoothstep(uScan - 70.0, uScan, p.x);
        float fieldMask = isField ? 1.0 : 0.0;
        col = mix(col, dataLit, uLayerMix * reveal * dataAmt * fieldMask * 0.9);

        // The bright line where the satellite is reading the ground right now.
        float sl = exp(-abs(p.x - uScan) / 4.0) + 0.22 * exp(-abs(p.x - uScan) / 45.0);
        col += GLOW * sl * uScanGlow * 1.3;

        // ── The farmer's own field ──
        if (uHomeAmt > 0.001 || uHomeLayer > 0.001) {
          float sd = sdRect(p, uHome);
          float inside = 1.0 - smoothstep(-0.5, 0.5, sd);
          col = mix(col, col * 0.62, uHomeAmt * (1.0 - inside) * 0.75);
          float weak = exp(-length(p - uHomeWeak.xy) / uHomeWeak.z);
          float hv = clamp(0.92 - 0.95 * weak + 0.08 * (vnoise(pc * 0.07) - 0.5), 0.0, 1.0);
          vec3 homeData = ramp3(hv, vec3(0.85, 0.27, 0.23), vec3(0.95, 0.76, 0.31), vec3(0.15, 0.62, 0.32));
          homeData *= 1.0 - grid * 0.2;
          col = mix(col, homeData * (0.62 + 0.38 * clamp(light * 0.3183 * 1.4, 0.0, 1.0)), inside * uHomeLayer * 0.88);
          float pulse = 0.75 + 0.25 * sin(uTime * 2.4);
          float border = exp(-abs(sd) / max(1.4, fw * 1.4));
          col += GLOW * border * uHomeAmt * pulse * 1.5;
        }

        // ── Member fields of an FPO ──
        if (uMemberAmt > 0.001) {
          float glow = 0.0;
          float inside = 0.0;
          for (int i = 0; i < 16; i++) {
            if (i >= uMemberCount) break;
            float sd = sdRect(p, uMembers[i]);
            glow = max(glow, exp(-abs(sd) / max(2.0, fw * 1.5)));
            inside = max(inside, 1.0 - smoothstep(-0.5, 0.5, sd));
          }
          col = mix(col, col * 1.12 + GOLD * 0.05, inside * uMemberAmt);
          col += GOLD * glow * uMemberAmt * (0.9 + 0.3 * sin(uTime * 2.0));
        }

        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });

  const geometry = new THREE.PlaneGeometry(30000, 30000, 1, 1);
  geometry.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}
