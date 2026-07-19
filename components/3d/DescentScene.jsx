"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import CanvasInView from "@/components/ui/CanvasInView";
import * as THREE from "three";
import { motion } from "framer-motion";
import { DESCENT_COPY } from "@/lib/constants";

/* ── Atmosphere vertex/fragment shaders ── */
const atmVert = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    vNormal   = normalize(normalMatrix * normal);
    vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const atmFrag = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  void main() {
    float rim = 1.0 - abs(dot(normalize(vNormal), normalize(-vPosition)));
    rim = pow(rim, 2.8);
    vec3 atm = mix(vec3(0.1, 0.45, 0.28), vec3(0.47, 1.0, 0.70), rim);
    gl_FragColor = vec4(atm, rim * 0.75);
  }
`;

/* ── Wireframe Globe with 3D sphere base + atmosphere ── */
function Globe({ scrollProgress }) {
  const groupRef = useRef();

  /* wireframe line geometry */
  const wireGeo = useMemo(() => {
    const verts = [];
    const R = 2.2, segs = 40;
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
    for (let lon = 0; lon < 360; lon += 24) {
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
    groupRef.current.rotation.y += dt * 0.06;
    const s = Math.max(0, Math.min(1, scrollProgress.current));
    groupRef.current.position.y = 1.5 - s * 4.2;
    groupRef.current.scale.setScalar(0.52 + s * 0.55);
  });

  return (
    <group ref={groupRef}>
      {/* ── Solid sphere base — gives the globe depth ── */}
      <mesh>
        <sphereGeometry args={[2.18, 32, 32]} />
        <meshBasicMaterial
          color="#030f07"
          transparent
          opacity={0.92}
          toneMapped={false}
        />
      </mesh>

      {/* ── Wireframe lines on top ── */}
      <lineSegments geometry={wireGeo}>
        <lineBasicMaterial color="#4AB678" transparent opacity={0.35} toneMapped={false} />
      </lineSegments>

      {/* ── Punjab highlight patch ── */}
      <mesh rotation={[0, -1.3, 0]}>
        <sphereGeometry args={[2.23, 20, 20, 0.28, 0.5, 0.65, 0.6]} />
        <meshBasicMaterial color="#78FFB4" wireframe transparent opacity={0.6} toneMapped={false} />
      </mesh>

      {/* ── Atmosphere glow — custom shader ── */}
      <mesh>
        <sphereGeometry args={[2.55, 32, 32]} />
        <shaderMaterial
          vertexShader={atmVert}
          fragmentShader={atmFrag}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* ── Outer halo ring (equatorial) ── */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.7, 0.018, 6, 80]} />
        <meshBasicMaterial color="#78FFB4" transparent opacity={0.18} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ── Atmosphere streaks (reduced) ── */
function AtmoParticles({ scrollProgress }) {
  const count = 120;
  const ref  = useRef();
  const vels = useRef(null);
  const pts  = useRef(null);

  const { positions } = useMemo(() => {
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
    pts.current  = p;
    return { positions: p };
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
      <pointsMaterial size={0.04} color="#78FFB4" transparent opacity={0.6} sizeAttenuation toneMapped={false} />
    </points>
  );
}

/* ── Descent Section ── */
export default function DescentScene({ scrollProgress }) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <CanvasInView
        camera={{ position: [0, 2, 5.5], fov: 65 }}
        dpr={1}
        gl={{ antialias: false, alpha: false, powerPreference: "high-performance", stencil: false }}
        style={{ background: "#000" }}
      >
        <Globe scrollProgress={scrollProgress} />
        <AtmoParticles scrollProgress={scrollProgress} />
      </CanvasInView>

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
                textShadow: "0 0 40px rgba(74,182,120,0.3)",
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
