"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const FieldScene = dynamic(() => import("@/components/3d/FieldScene"), { ssr: false });

export default function NDVISection() {
  const ndviRef = useRef(0);
  const sectionRef = useRef(null);
  const [cardVisible, setCardVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      ndviRef.current = progress;
      if (progress > 0.7) setCardVisible(true);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="ndvi"
      style={{ position: "relative", height: "200vh" }}
    >
      <div style={{ position: "sticky", top: 0, height: "100vh", width: "100%", touchAction: "pan-y" }}>
        <FieldScene ndviRef={ndviRef} wireframe={false} />

        {/* Text overlay */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center",
          pointerEvents: "none",
          padding: "2rem",
        }}>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0 }}
            style={{ textAlign: "center", maxWidth: 600 }}
          >
            <span className="section-pill">Satellite Intelligence</span>
            <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
              We don't guess<br />
              <span style={{ color: "#4AB678" }}>how your field is doing.</span>
            </h2>
            <p className="text-subhead" style={{ color: "rgba(255,255,255,0.55)", textAlign: "center", margin: "0 auto 2.5rem" }}>
              We see it — from space.<br />
              Real Google Earth Engine satellite data. Not estimates.
            </p>
          </motion.div>

          {/* Fake app UI card */}
          <motion.div
            animate={{ opacity: cardVisible ? 1 : 0, y: cardVisible ? 0 : 16 }}
            transition={{ duration: 0.6 }}
            className="ndvi-app-card"
            style={{ pointerEvents: "none" }}
          >
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.68rem", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
              Satvian · Field Analysis
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flexWrap: "wrap" }}>
              <span style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 600 }}>NDVI: 0.72</span>
              <span className="ndvi-badge-healthy">● Healthy</span>
            </div>
            <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem", marginTop: "0.5rem" }}>
              Ludhiana, Punjab · Updated today via GEE
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
