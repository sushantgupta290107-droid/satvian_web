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
  varying float vNoise;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Multi-frequency wind
    float wave = sin(pos.x * 1.8 + uTime * 1.1) * 0.026
               + sin(pos.z * 1.4 + uTime * 0.9) * 0.018
               + sin(pos.x * 3.2 + uTime * 1.7) * 0.010
               + cos(pos.z * 2.1 + uTime * 1.3) * 0.008;
    wave *= (1.0 - uNDVI * 0.4);
    pos.y += wave;

    // Subtle terrain noise
    float n = hash(vec2(pos.x * 0.4, pos.z * 0.4));
    pos.y += n * 0.04;

    vElevation = pos.y;
    vNoise     = n;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

/* ── 5-stop NDVI colour gradient ── */
const ndviFrag = `
  uniform float uNDVI;
  varying vec2 vUv;
  varying float vElevation;
  varying float vNoise;

  vec3 ndviColor(float t) {
    vec3 c0 = vec3(0.85, 0.10, 0.07);  // stressed — deep red
    vec3 c1 = vec3(0.96, 0.55, 0.08);  // poor     — amber
    vec3 c2 = vec3(0.97, 0.91, 0.22);  // moderate — yellow
    vec3 c3 = vec3(0.60, 0.90, 0.22);  // good     — lime
    vec3 c4 = vec3(0.22, 0.72, 0.46);  // optimal  — deep green
    if (t < 0.25) return mix(c0, c1, t / 0.25);
    if (t < 0.50) return mix(c1, c2, (t - 0.25) / 0.25);
    if (t < 0.75) return mix(c2, c3, (t - 0.50) / 0.25);
    return mix(c3, c4, (t - 0.75) / 0.25);
  }

  void main() {
    // Wireframe/green → rich NDVI
    vec3 wire  = vec3(0.29, 0.71, 0.47);
    float val  = vUv.x * 0.55 + vUv.y * 0.45 + vNoise * 0.06;
    val = clamp(val, 0.0, 1.0);
    vec3 ndvi  = ndviColor(val);
    vec3 color = mix(wire, ndvi, uNDVI);

    // Edge vignette darkening
    float edge = 1.0 - smoothstep(0.35, 0.5, length(vUv - 0.5));
    color *= 0.85 + edge * 0.15;

    float alpha = 0.62 + uNDVI * 0.32;
    gl_FragColor = vec4(color, alpha);
  }
`;

/* ── Fog plane at horizon ── */
function HorizonFog() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -2.5]}>
      <planeGeometry args={[14, 5, 1, 1]} />
      <meshBasicMaterial
        color="#000"
        transparent
        opacity={0.72}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/* ── Wheat Grid ── */
function WheatGrid({ ndviRef, wireframe }) {
  const matRef = useRef();

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(10, 10, 52, 52);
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

/* ── Phone silhouette with glowing screen ── */
function PhoneSilhouette() {
  const ref     = useRef();
  const screenRef = useRef();

  const linePts = useMemo(() => {
    const w = 0.23, h = 0.48, r = 0.05, steps = 10;
    const pts = [];
    const corner = (cx, cy, startA, endA) => {
      for (let i = 0; i <= steps; i++) {
        const a = startA + ((endA - startA) * i) / steps;
        pts.push(new THREE.Vector3(cx + r * Math.cos(a), cy + r * Math.sin(a), 0));
      }
    };
    corner( w - r,  h - r, 0,              Math.PI / 2);
    corner(-w + r,  h - r, Math.PI / 2,    Math.PI);
    corner(-w + r, -h + r, Math.PI,        (3 * Math.PI) / 2);
    corner( w - r, -h + r, (3 * Math.PI) / 2, Math.PI * 2);
    pts.push(pts[0].clone());
    return pts;
  }, []);

  const geo = useMemo(() => new THREE.BufferGeometry().setFromPoints(linePts), [linePts]);

  // Screen glow quad
  const screenGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.32, 0.58);
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (ref.current) ref.current.position.y = 0.88 + Math.sin(t * 0.65) * 0.045;
    if (screenRef.current) {
      screenRef.current.material.opacity = 0.04 + Math.abs(Math.sin(t * 1.2)) * 0.06;
    }
  });

  return (
    <group ref={ref}>
      {/* Outer frame */}
      <line>
        <primitive object={geo} attach="geometry" />
        <lineBasicMaterial color="#78FFB4" transparent opacity={0.92} toneMapped={false} />
      </line>
      {/* Screen inner glow */}
      <mesh ref={screenRef} geometry={screenGeo}>
        <meshBasicMaterial color="#4AB678" transparent opacity={0.07} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* Home indicator dot */}
      <mesh position={[0, -0.38, 0]}>
        <circleGeometry args={[0.025, 16]} />
        <meshBasicMaterial color="#78FFB4" transparent opacity={0.6} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ── Exported Field Scene ── */
export default function FieldScene({ showPhone = false, ndviRef = null, wireframe = true }) {
  return (
    <Canvas
      camera={{ position: [0, 3.0, 4.5], fov: 55 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ background: "#000" }}
    >
      <fog attach="fog" args={["#000", 6, 14]} />
      <WheatGrid ndviRef={ndviRef} wireframe={wireframe} />
      <HorizonFog />
      {showPhone && <PhoneSilhouette />}
    </Canvas>
  );
}
