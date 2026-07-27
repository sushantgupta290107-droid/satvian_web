"use client";
import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import CanvasInView from "@/components/ui/CanvasInView";
import * as THREE from "three";

/* ══════════════════════════════════════════
   PLANET — sin-based shader (NO noise/hash)
   sin() = single GPU instruction = fast
   Still looks like a real planet
═══════════════════════════════════════════ */
const planetVert = `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vUv     = uv;
    vNormal = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const planetFrag = `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float lon = vUv.x * 6.2832 + uTime * 0.028;
    float lat = (vUv.y - 0.5) * 3.1416;

    /* Sin-wave land masses — cheap & convincing */
    float land =
      sin(lon * 1.9) * 0.38 +
      sin(lat * 3.2) * 0.28 +
      sin(lon * 1.1 + lat * 2.3) * 0.22 +
      sin(lon * 3.5 - lat * 1.4) * 0.12;
    land = smoothstep(0.08, 0.44, land);

    /* Punjab / NW-India green hotspot */
    float pLon = 4.84;  /* ~277° = ~75°E in radians mod 2π */
    float pLat = 0.52;  /* ~30°N */
    float dLon = lon - pLon;
    float dLat = lat - pLat;
    float pun  = 1.0 - smoothstep(0.0, 0.38, sqrt(dLon*dLon + dLat*dLat));
    pun = pow(pun, 1.6);

    vec3 ocean  = vec3(0.01, 0.05, 0.03);
    vec3 earth  = vec3(0.06, 0.20, 0.10);
    vec3 punjab = vec3(0.29, 0.72, 0.46);

    vec3 col = mix(ocean, earth, land);
    col = mix(col, punjab, pun * (0.5 + 0.5 * land));

    /* Day/night terminator */
    vec3 sunDir = normalize(vec3(1.6, 0.5, 2.2));
    float diff  = max(0.0, dot(normalize(vNormal), sunDir));
    float term  = smoothstep(0.0, 0.18, diff);
    col = mix(col * 0.07, col, term);

    /* City-light glow (Punjab on night side) */
    col += punjab * pun * 0.30 * (1.0 - term);

    /* Atmosphere rim */
    float rim = 1.0 - max(0.0, dot(normalize(vNormal), normalize(vViewDir)));
    rim = pow(rim, 3.2);
    col += vec3(0.35, 0.88, 0.55) * rim * 0.70;

    gl_FragColor = vec4(col, 1.0);
  }
`;

/* Atmosphere back-shell (cheap — no noise) */
const atmVert = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal  = normalize(normalMatrix * normal);
    vec4 mv  = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const atmFrag = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(vViewDir)));
    rim = pow(rim, 1.9);
    vec3 col = mix(vec3(0.08, 0.42, 0.22), vec3(0.45, 1.0, 0.65), rim);
    gl_FragColor = vec4(col, rim * 0.85);
  }
`;

/* Twinkling star shader */
const starVert = `
  attribute float aPhase;
  uniform float uTime;
  varying float vA;
  void main() {
    vA = 0.35 + 0.65 * abs(sin(uTime * 1.1 + aPhase));
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (1.2 + vA * 1.0) * (280.0 / -mv.z);
    gl_Position  = projectionMatrix * mv;
  }
`;
const starFrag = `
  varying float vA;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float g = 1.0 - d * 2.0;
    gl_FragColor = vec4(1.0, 1.0, 1.0, g * vA);
  }
`;

/* ── Planet ── */
function Planet({ scrollRef }) {
  const groupRef = useRef();
  const matRef   = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group ref={groupRef}>
      {/* Surface — 40×40 = enough verts, smooth at DPR=1 */}
      <mesh>
        <sphereGeometry args={[2.5, 40, 40]} />
        <shaderMaterial
          ref={matRef}
          vertexShader={planetVert}
          fragmentShader={planetFrag}
          uniforms={uniforms}
          toneMapped={false}
        />
      </mesh>

      {/* Atmosphere shell */}
      <mesh>
        <sphereGeometry args={[2.82, 32, 32]} />
        <shaderMaterial
          vertexShader={atmVert}
          fragmentShader={atmFrag}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Orbital rings */}
      {[
        { r: 3.4, tx:  0.42, tz:  0.0,  op: 0.32, col: "#78FFB4" },
        { r: 4.1, tx: -0.58, tz:  0.28, op: 0.20, col: "#4AB678" },
        { r: 5.0, tx:  0.24, tz: -0.50, op: 0.13, col: "#3a9060" },
      ].map((o, i) => (
        <mesh key={i} rotation={[o.tx, 0, o.tz]}>
          <torusGeometry args={[o.r, 0.006, 6, 90]} />
          <meshBasicMaterial color={o.col} transparent opacity={o.op} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ── Twinkling stars ── */
function TwinkleStars() {
  const matRef   = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime;
  });

  const { positions, phases } = useMemo(() => {
    const N   = 400;
    const pos = new Float32Array(N * 3);
    const ph  = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const r     = 12 + Math.random() * 20;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      pos[i*3]   = r * Math.sin(phi) * Math.cos(theta);
      pos[i*3+1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i*3+2] = r * Math.cos(phi);
      ph[i]      = Math.random() * Math.PI * 2;
    }
    return { positions: pos, phases: ph };
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aPhase"   args={[phases, 1]}    />
      </bufferGeometry>
      <shaderMaterial
        ref={matRef}
        vertexShader={starVert}
        fragmentShader={starFrag}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

/* ── Scroll-driven camera ── */
function CameraCtrl({ scrollRef, onScrollThrough }) {
  const { camera } = useThree();
  const fired = useRef(false);

  useFrame(({ clock }) => {
    const s = scrollRef.current;
    if (s > 0.04 && !fired.current) {
      fired.current = true;
      onScrollThrough();
    }
    const targetZ = 10 - s * 9.5;
    camera.position.z += (Math.max(0.8, targetZ) - camera.position.z) * 0.055;
    camera.position.y += (-s * 0.3 - camera.position.y) * 0.04;
    if (s > 0.75) {
      const shake = (s - 0.75) * 0.012;
      camera.position.x = Math.sin(clock.elapsedTime * 9) * shake;
    }
  });
  return null;
}

/* ── Exported scene ── */
function Scene({ scrollRef, onScrollThrough }) {
  return (
    <>
      <TwinkleStars />
      <Planet scrollRef={scrollRef} />
      <EffectComposer>
        <Bloom luminanceThreshold={0.42} luminanceSmoothing={0.2} intensity={1.5} />
      </EffectComposer>
      <CameraCtrl scrollRef={scrollRef} onScrollThrough={onScrollThrough} />
    </>
  );
}

export default function HeroScene({ scrollRef, onScrollThrough }) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <CanvasInView
        camera={{ position: [0, 0, 10], fov: 55 }}
        dpr={1}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }}
        style={{ background: "#000005" }}
        rootMargin="0px"
      >
        <Scene scrollRef={scrollRef} onScrollThrough={onScrollThrough} />
      </CanvasInView>
    </div>
  );
}
