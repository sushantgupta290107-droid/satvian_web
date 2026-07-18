"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { DATA_INSTITUTIONS } from "@/lib/constants";

function Constellation() {
  const groupRef = useRef();

  const nodes = useMemo(() => DATA_INSTITUTIONS.map((label, i) => {
    const angle = (i / DATA_INSTITUTIONS.length) * Math.PI * 2 - Math.PI / 2;
    const r = 2.1;
    return {
      label,
      x: r * Math.cos(angle),
      y: r * Math.sin(angle) * 0.42,
      z: (Math.random() - 0.5) * 0.3,
    };
  }), []);

  const lineGeo = useMemo(() => {
    const v = [];
    nodes.forEach(n => v.push(0, 0, 0, n.x, n.y, n.z));
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i], b = nodes[(i + 1) % nodes.length];
      v.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
    return g;
  }, [nodes]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.elapsedTime * 0.09;
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.055) * 0.1;
  });

  return (
    <group ref={groupRef}>
      {/* Center white core — echoes logo */}
      <mesh>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshBasicMaterial color="#F5F5F5" toneMapped={false} />
      </mesh>
      {/* Core halo */}
      <mesh>
        <sphereGeometry args={[0.26, 16, 16]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.06} toneMapped={false} />
      </mesh>

      {/* Connecting lines */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#4AB678" transparent opacity={0.25} toneMapped={false} />
      </lineSegments>

      {/* Nodes */}
      {nodes.map((n, i) => (
        <group key={i} position={[n.x, n.y, n.z]}>
          <mesh>
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial color="#4AB678" toneMapped={false} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.16, 12, 12]} />
            <meshBasicMaterial color="#78FFB4" transparent opacity={0.07} toneMapped={false} />
          </mesh>
          <Html center distanceFactor={6} style={{ pointerEvents: "none" }}>
            <div style={{
              color: "#4AB678",
              fontSize: "0.58rem",
              fontWeight: 800,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              textShadow: "0 0 14px rgba(74,182,120,0.6)",
              marginTop: "24px",
              textAlign: "center",
              fontFamily: "var(--font-inter), sans-serif",
            }}>
              {n.label}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

export default function ConstellationScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 60 }}
      dpr={[1, 1.25]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ background: "#000" }}
    >
      <Constellation />
      <EffectComposer>
        <Bloom luminanceThreshold={0.6} intensity={1.3} mipmapBlur />
      </EffectComposer>
    </Canvas>
  );
}
