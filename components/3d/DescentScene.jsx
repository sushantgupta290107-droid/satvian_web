"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "framer-motion";
import { DESCENT_COPY } from "@/lib/constants";

/* ── Wireframe Globe — lean geometry ── */
function Globe({ scrollProgress }) {
  const groupRef = useRef();

  const geo = useMemo(() => {
    const verts = [];
    const R = 2.2, segs = 40;   // was 60

    // Latitude lines — fewer
    for (let lat = -75; lat <= 75; lat += 15) {
      const y = R * Math.sin((lat * Math.PI) / 180);
      const r = R * Math.cos((lat * Math.PI) / 180);
      for (let i = 1; i <= segs; i++) {
        const a0 = ((i - 1) / segs) * Math.PI * 2;
        const a1 = (i / segs) * Math.PI * 2;
        verts.push(r * Math.cos(a0), y, r * Math.sin(a0));
        verts.push(r * Math.cos(a1), y, r * Math.sin(a1));
      }
    }
    // Longitude lines — fewer
    for (let lon = 0; lon < 360; lon += 24) {  // was 18
      const a = (lon * Math.PI) / 180;
      for (let i = 1; i <= segs; i++) {
        const lat0 = ((i - 1) / segs) * Math.PI - Math.PI / 2;
        const lat1 = (i / segs) * Math.PI - Math.PI / 2;
        verts.push(R * Math.cos(lat0) * Math.cos(a), R * Math.sin(lat0), R * Math.cos(lat0) * Math.sin(a));
        verts.push(R * Math.cos(lat1) * Math.cos(a), R * Math.sin(lat1), R * Math.cos(lat1) * Math.sin(a));
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return g;
  }, []);

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += dt * 0.07;
    const s = Math.max(0, Math.min(1, scrollProgress.current));
    groupRef.current.position.y = 1.5 - s * 4;
    groupRef.current.scale.setScalar(0.55 + s * 0.5);
  });

  return (
    <group ref={groupRef}>
      <lineSegments geometry={geo}>
        <lineBasicMaterial color="#4AB678" transparent opacity={0.3} toneMapped={false} />
      </lineSegments>
      {/* Punjab/India highlight patch */}
      <mesh rotation={[0, -1.3, 0]}>
        <sphereGeometry args={[2.23, 24, 24, 0.28, 0.5, 0.65, 0.6]} />
        <meshBasicMaterial color="#78FFB4" wireframe transparent opacity={0.55} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ── Atmosphere streaks — reduced from 280 → 120 ── */
function AtmoParticles({ scrollProgress }) {
  const count = 120;   // was 280
  const ref = useRef();
  const vels = useRef(null);
  const pts = useRef(null);

  const { positions, velocities } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const v = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3]     = (Math.random() - 0.5) * 9;
      p[i * 3 + 1] = Math.random() * 6;
      p[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
      v[i * 3]     = (Math.random() - 0.5) * 0.007;
      v[i * 3 + 1] = -(0.018 + Math.random() * 0.025);
      v[i * 3 + 2] = (Math.random() - 0.5) * 0.005;
    }
    vels.current = v;
    pts.current = p;
    return { positions: p, velocities: v };
  }, []);

  useFrame(() => {
    if (!ref.current || !pts.current) return;
    const s = scrollProgress.current;
    ref.current.visible = s > 0.18 && s < 0.88;
    if (!ref.current.visible) return;
    for (let i = 0; i < count; i++) {
      pts.current[i * 3]     += vels.current[i * 3];
      pts.current[i * 3 + 1] += vels.current[i * 3 + 1] * (0.5 + s);
      pts.current[i * 3 + 2] += vels.current[i * 3 + 2];
      if (pts.current[i * 3 + 1] < -4) pts.current[i * 3 + 1] = 5;
    }
    const attr = ref.current.geometry.getAttribute("position");
    attr.set(pts.current);
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#78FFB4" transparent opacity={0.65} sizeAttenuation toneMapped={false} />
    </points>
  );
}

/* ── Descent Section ── */
export default function DescentScene({ scrollProgress }) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <Canvas
        camera={{ position: [0, 2, 5.5], fov: 65 }}
        dpr={1}              /* fixed 1× */
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }}
        style={{ background: "#000" }}
      >
        <Globe scrollProgress={scrollProgress} />
        <AtmoParticles scrollProgress={scrollProgress} />
      </Canvas>

      {/* Pinned text overlays */}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
        {DESCENT_COPY.map((line, i) => {
          const s = scrollProgress.current;
          const active = Math.min(2, Math.floor(s * 3.5)) === i;
          return (
            <motion.p
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: active ? 1 : 0, y: active ? 0 : 16 }}
              transition={{ duration: 0.75 }}
              style={{
                position: "absolute",
                textAlign: "center",
                fontSize: "clamp(1.1rem,2vw,1.5rem)",
                fontWeight: 300,
                letterSpacing: "0.05em",
                color: "#fff",
                padding: "0 2rem",
                maxWidth: 560,
                textShadow: "0 0 40px rgba(74,182,120,0.25)",
              }}
            >
              {line}
            </motion.p>
          );
        })}
      </div>
    </div>
  );
}
