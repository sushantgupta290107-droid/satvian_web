"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import CanvasInView from "@/components/ui/CanvasInView";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { DATA_INSTITUTIONS } from "@/lib/constants";

/* ── Twinkling node shader ── */
const nodeVert = `
  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  varying float vPulse;
  void main() {
    vPulse = 0.5 + 0.5 * sin(uTime * aSpeed + aPhase);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (3.0 + vPulse * 4.0) * (300.0 / -(modelViewMatrix * vec4(position,1.0)).z);
  }
`;
const nodeFrag = `
  varying float vPulse;
  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;
    float g = (1.0 - d * 2.0);
    gl_FragColor = vec4(0.29, 0.71, 0.47, g * vPulse);
  }
`;

function Constellation() {
  const groupRef = useRef();
  const matRef   = useRef();
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  const nodes = useMemo(() => DATA_INSTITUTIONS.map((label, i) => {
    const angle = (i / DATA_INSTITUTIONS.length) * Math.PI * 2 - Math.PI / 2;
    const r = 2.1;
    return {
      label,
      x: r * Math.cos(angle),
      y: r * Math.sin(angle) * 0.42,
      z: (Math.random() - 0.5) * 0.35,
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

  /* Per-node point geometry for pulsing */
  const { nodePositions, nodePhases, nodeSpeeds } = useMemo(() => {
    const pos = new Float32Array(nodes.length * 3);
    const ph  = new Float32Array(nodes.length);
    const sp  = new Float32Array(nodes.length);
    nodes.forEach((n, i) => {
      pos[i*3] = n.x; pos[i*3+1] = n.y; pos[i*3+2] = n.z;
      ph[i]  = Math.random() * Math.PI * 2;
      sp[i]  = 0.8 + Math.random() * 1.2;
    });
    return { nodePositions: pos, nodePhases: ph, nodeSpeeds: sp };
  }, [nodes]);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.elapsedTime * 0.08;
    groupRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.05) * 0.12;
    if (matRef.current) matRef.current.uniforms.uTime.value = clock.elapsedTime;
  });

  return (
    <group ref={groupRef}>
      {/* White core */}
      <mesh>
        <sphereGeometry args={[0.13, 12, 12]} />
        <meshBasicMaterial color="#F5F5F5" toneMapped={false} />
      </mesh>
      {/* Core halo */}
      <mesh>
        <sphereGeometry args={[0.28, 12, 12]} />
        <meshBasicMaterial color="#78FFB4" transparent opacity={0.08} toneMapped={false} />
      </mesh>

      {/* Connection lines */}
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color="#4AB678" transparent opacity={0.22} toneMapped={false} />
      </lineSegments>

      {/* Pulsing node points */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodePositions, 3]} />
          <bufferAttribute attach="attributes-aPhase"   args={[nodePhases, 1]}    />
          <bufferAttribute attach="attributes-aSpeed"   args={[nodeSpeeds, 1]}    />
        </bufferGeometry>
        <shaderMaterial
          ref={matRef}
          vertexShader={nodeVert}
          fragmentShader={nodeFrag}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

export default function ConstellationScene() {
  return (
    <CanvasInView
      camera={{ position: [0, 0, 5.2], fov: 60 }}
      dpr={1}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false, depth: false }}
      style={{ background: "#000" }}
    >
      <Constellation />
    </CanvasInView>
  );
}
