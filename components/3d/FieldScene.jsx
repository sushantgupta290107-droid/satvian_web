"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/* ── Wind vertex shader for wheat ── */
const windVert = `
  uniform float uTime;
  uniform float uNDVI;
  varying vec2 vUv;
  varying float vElevation;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave = sin(pos.x * 1.8 + uTime * 1.1) * 0.026
               + sin(pos.z * 1.4 + uTime * 0.9) * 0.018;
    wave *= (1.0 - uNDVI * 0.4);
    pos.y += wave;
    vElevation = pos.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const ndviFrag = `
  uniform float uNDVI;
  varying vec2 vUv;
  varying float vElevation;

  vec3 ndviColor(float t) {
    vec3 red    = vec3(0.9, 0.15, 0.08);
    vec3 amber  = vec3(0.96, 0.62, 0.1);
    vec3 lime   = vec3(0.68, 0.94, 0.18);
    vec3 green  = vec3(0.29, 0.71, 0.47);
    if (t < 0.33) return mix(red, amber, t / 0.33);
    if (t < 0.66) return mix(amber, lime, (t - 0.33) / 0.33);
    return mix(lime, green, (t - 0.66) / 0.34);
  }

  void main() {
    vec3 wire  = vec3(0.29, 0.71, 0.47);
    float val  = vUv.x * 0.6 + vUv.y * 0.4;
    vec3 ndvi  = ndviColor(val);
    vec3 color = mix(wire, ndvi, uNDVI);
    float alpha = 0.65 + uNDVI * 0.3;
    gl_FragColor = vec4(color, alpha);
  }
`;

/* ── Wheat Grid ── */
function WheatGrid({ ndviRef, wireframe }) {
  const matRef = useRef();

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(9, 9, 42, 42);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i], z = pos[i + 2];
      pos[i + 1] = Math.sin(x * 0.7) * 0.09 + Math.cos(z * 0.55) * 0.06;
    }
    g.computeVertexNormals();
    return g;
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uNDVI: { value: 0 },
  }), []);

  useFrame(({ clock }) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value = clock.elapsedTime;
    matRef.current.uniforms.uNDVI.value = ndviRef ? ndviRef.current : 0;
  });

  return (
    <mesh geometry={geo}>
      <shaderMaterial
        ref={matRef}
        vertexShader={windVert}
        fragmentShader={ndviFrag}
        uniforms={uniforms}
        wireframe={wireframe}
        transparent
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </mesh>
  );
}

/* ── Phone silhouette rising from field ── */
function PhoneSilhouette() {
  const ref = useRef();
  const linePts = useMemo(() => {
    const w = 0.22, h = 0.44, r = 0.04, steps = 8;
    const pts = [];
    // Round rect outline
    const corner = (cx, cy, startA, endA) => {
      for (let i = 0; i <= steps; i++) {
        const a = startA + ((endA - startA) * i) / steps;
        pts.push(new THREE.Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), 0));
      }
    };
    corner(w - r, h - r, 0, Math.PI / 2);
    corner(-w + r, h - r, Math.PI / 2, Math.PI);
    corner(-w + r, -h + r, Math.PI, (3 * Math.PI) / 2);
    corner(w - r, -h + r, (3 * Math.PI) / 2, Math.PI * 2);
    pts.push(pts[0].clone()); // close
    return pts;
  }, []);

  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(linePts), [linePts]);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = 0.85 + Math.sin(clock.elapsedTime * 0.65) * 0.04;
  });

  return (
    <line ref={ref}>
      <primitive object={geo} attach="geometry" />
      <lineBasicMaterial color="#78FFB4" transparent opacity={0.9} toneMapped={false} />
    </line>
  );
}

/* ── Exported Field Scene ── */
export default function FieldScene({ showPhone = false, ndviRef = null, wireframe = true }) {
  return (
    <Canvas
      camera={{ position: [0, 3.2, 4.2], fov: 55 }}
      dpr={[1, 1.25]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ background: "#000" }}
    >
      <WheatGrid ndviRef={ndviRef} wireframe={wireframe} />
      {showPhone && <PhoneSilhouette />}
    </Canvas>
  );
}
