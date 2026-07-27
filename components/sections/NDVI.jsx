"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

const FieldScene = dynamic(() => import("@/components/3d/FieldScene"), { ssr: false });

/* ── Animated NDVI counter ── */
function NDVICounter({ target = 0.72 }) {
  const [val, setVal] = useState(0);
  const rafRef = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    const duration = 1800;
    const ease = (t) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    const animate = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      setVal(parseFloat((ease(progress) * target).toFixed(2)));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => rafRef.current && cancelAnimationFrame(rafRef.current);
  }, [target]);

  return val.toFixed(2);
}

export default function NDVISection() {
  const { t } = useI18n();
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
      if (progress > 0.5) setCardVisible(true);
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
          gap: "1.5rem",
        }}>
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ textAlign: "center", maxWidth: 600 }}
          >
            <span className="section-pill">{t("ndvi.pill")}</span>
            <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
              {t("ndvi.h2.line1")}<br />
              <span style={{ color: "#4AB678" }}>{t("ndvi.h2.line2")}</span>
            </h2>
            <p className="text-subhead" style={{ color: "rgba(255,255,255,0.55)", textAlign: "center", margin: "0 auto 1rem" }}>
              {t("ndvi.sub").split("\n").map((line, i) => (
                <span key={i}>{line}{i === 0 && <br />}</span>
              ))}
            </p>
          </motion.div>

          {/* App UI card */}
          <motion.div
            animate={{ opacity: cardVisible ? 1 : 0, y: cardVisible ? 0 : 20 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="ndvi-app-card"
            style={{ pointerEvents: "none", maxWidth: "92vw" }}
          >
            <div style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.68rem", letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: "0.5rem" }}>
              {t("ndvi.card.label")}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.8rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
              <span style={{ color: "#fff", fontSize: "1.1rem", fontWeight: 600 }}>
                NDVI: {cardVisible ? <NDVICounter target={0.72} /> : "0.00"}
              </span>
              <span className="ndvi-badge-healthy">{t("ndvi.card.status")}</span>
            </div>
            <div style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.72rem" }}>
              {t("ndvi.card.loc")}
            </div>
          </motion.div>

          {/* Patent-pending shield badge */}
          <motion.div
            animate={{ opacity: cardVisible ? 1 : 0, y: cardVisible ? 0 : 16 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              border: "1px solid rgba(74,182,120,0.25)",
              borderRadius: 100,
              padding: "0.35rem 0.9rem",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(12px)",
              pointerEvents: "none",
            }}
          >
            {/* Lock icon */}
            <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
              <rect x="2" y="5" width="7" height="5" rx="1" stroke="#4AB678" strokeWidth="0.9"/>
              <path d="M3.5 5V3.5C3.5 2.4 4.4 1.5 5.5 1.5C6.6 1.5 7.5 2.4 7.5 3.5V5" stroke="#4AB678" strokeWidth="0.9" strokeLinecap="round"/>
            </svg>
            <span style={{ fontSize: "0.58rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(74,182,120,0.8)" }}>
              {t("ndvi.badge")}
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
