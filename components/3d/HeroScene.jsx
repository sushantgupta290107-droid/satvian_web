"use client";
import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { motion, AnimatePresence } from "framer-motion";

/* ── GLSL shaders for white-hot core ── */
const vertGlsl = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const fragGlsl = `
  varying vec2 vUv;
  uniform float uTime;
  void main() {
    float d = distance(vUv, vec2(0.5));
    float g = pow(1.0 - smoothstep(0.0, 0.5, d), 2.2);
    float flicker = 0.93 + 0.07 * sin(uTime * 4.0 + 1.3);
    gl_FragColor = vec4(vec3(0.97), g * flicker);
  }
`;

/* ── Organic contour rings matching logo ── */
function ContourRings({ scrollRef }) {
  const groupRef = useRef();

  const rings = useMemo(() => {
    const out = [];
    const N = 16;
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1);
      const radius = 0.15 + t * 2.0;
      const tube = 0.007 - t * 0.003;
      const tiltX = (Math.random() - 0.5) * 1.1;
      const tiltZ = (Math.random() - 0.5) * 0.7;
      const isHighlight = t > 0.78;
      const color = isHighlight ? "#78FFB4" : `hsl(147, ${55 + t * 30}%, ${35 + t * 20}%)`;
      out.push({ radius, tube: Math.max(tube, 0.003), tiltX, tiltZ, color, segs: Math.floor(70 + t * 90) });
    }
    return out;
  }, []);

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += dt * 0.045;
    groupRef.current.rotation.x += dt * 0.014;
    const s = scrollRef.current;
    groupRef.current.scale.setScalar(1.0 - s * 0.12);
    groupRef.current.position.z = -s * 0.8;
  });

  return (
    <group ref={groupRef}>
      {rings.map((r, i) => (
        <mesh key={i} rotation={[r.tiltX, 0, r.tiltZ]}>
          <torusGeometry args={[r.radius, r.tube, 10, r.segs]} />
          <meshBasicMaterial
            color={r.color}
            transparent
            opacity={0.68 + (i / rings.length) * 0.28}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ── White glowing core ── */
function CoreStar() {
  const matRef = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame(({ clock }) => {
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <mesh>
      <planeGeometry args={[0.65, 0.65]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={vertGlsl}
        fragmentShader={fragGlsl}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ── Star field (sparse, premium) ── */
function StarField() {
  const positions = useMemo(() => {
    const arr = new Float32Array(450 * 3);
    for (let i = 0; i < 450; i++) {
      const r = 7 + Math.random() * 12;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, []);
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.02} color="#ffffff" transparent opacity={0.6} sizeAttenuation toneMapped={false} />
    </points>
  );
}

/* ── Camera push-through on scroll ── */
function CameraCtrl({ scrollRef, onScrollThrough }) {
  const { camera } = useThree();
  const fired = useRef(false);
  useFrame(() => {
    const s = scrollRef.current;
    if (s > 0.03 && !fired.current) {
      fired.current = true;
      onScrollThrough();
    }
    const target = 5 - s * 8;
    camera.position.z += (Math.max(-2.5, target) - camera.position.z) * 0.07;
  });
  return null;
}

/* ── Hero Section ── */
export default function HeroScene({ scrollRef, onScrollThrough, showText }) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 72 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        style={{ background: "#000000" }}
      >
        <StarField />
        <ContourRings scrollRef={scrollRef} />
        <CoreStar />
        <EffectComposer>
          <Bloom luminanceThreshold={0.72} luminanceSmoothing={0.3} intensity={1.5} mipmapBlur />
        </EffectComposer>
        <CameraCtrl scrollRef={scrollRef} onScrollThrough={onScrollThrough} />
      </Canvas>

      {/* Overlay text */}
      <AnimatePresence>
        {showText && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.4 }}
            style={{
              position: "absolute", inset: 0,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              pointerEvents: "none", userSelect: "none",
            }}
          >
            {/* Trilingual label */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.9 }}
              style={{
                color: "#4AB678",
                fontSize: "0.75rem",
                fontWeight: 600,
                letterSpacing: "0.28em",
                textTransform: "uppercase",
                marginBottom: "1.5rem",
                fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
              }}
            >
              ਸੱਚ · SAT · सत
            </motion.p>

            {/* Main headline */}
            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1, duration: 1.0 }}
              className="text-headline"
              style={{ textAlign: "center", padding: "0 1.5rem", marginBottom: "2rem" }}
            >
              Real knowledge<br />
              <span style={{ color: "#4AB678" }}>for the land</span><br />
              that feeds us.
            </motion.h1>

            {/* Scroll hint */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2.2 }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.4rem" }}
            >
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.65rem", letterSpacing: "0.2em", textTransform: "uppercase" }}>
                scroll to descend
              </span>
              <div className="scroll-indicator">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M4 7L9 12L14 7" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
