"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { DATA_INSTITUTIONS } from "@/lib/constants";

// Removed: Html (DOM thrash every frame), Bloom+EffectComposer (heavy postprocessing)
// Labels are now rendered in plain HTML over the canvas via CSS — zero GPU cost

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
      {/* Center core */}
      <mesh>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshBasicMaterial color="#F5F5F5" toneMapped={false} />
      </mesh>

      {/* Connecting lines */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#4AB678" transparent opacity={0.25} toneMapped={false} />
      </lineSegments>

      {/* Nodes — no Html, just geometry */}
      {nodes.map((n, i) => (
        <mesh key={i} position={[n.x, n.y, n.z]}>
          <sphereGeometry args={[0.075, 8, 8]} />
          <meshBasicMaterial color="#4AB678" toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

export default function ConstellationScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 60 }}
      dpr={1}                 /* fixed 1× — no retina overdraw */
      gl={{
        antialias: false,     /* constellation lines are crisp without it */
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
        depth: false,
      }}
      style={{ background: "#000" }}
    >
      <Constellation />
      {/* No Bloom/EffectComposer — saves ~8ms per frame */}
    </Canvas>
  );
}
