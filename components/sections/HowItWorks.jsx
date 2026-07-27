"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

function StepIcon({ num }) {
  const icons = {
    "01": (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#4AB678" strokeWidth="1.2" fill="rgba(74,182,120,0.06)" />
        <path d="M14 22C14 22 16 16 22 16C28 16 30 22 30 22" stroke="#78FFB4" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
        <rect x="15" y="22" width="14" height="10" rx="3" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
        <circle cx="22" cy="27" r="2" fill="#4AB678"/>
        <path d="M32 10 L36 6M36 16 L40 14M30 8 L32 4" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
        <circle cx="34" cy="8" r="2.5" fill="none" stroke="#78FFB4" strokeWidth="1" opacity="0.5"/>
      </svg>
    ),
    "02": (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#4A9CB6" strokeWidth="1.2" fill="rgba(74,156,182,0.06)" />
        <circle cx="22" cy="18" r="5" stroke="#4A9CB6" strokeWidth="1.5" fill="none"/>
        <path d="M17 18 L10 24M27 18 L34 24M22 23 L22 30" stroke="#78E8FF" strokeWidth="1.3" strokeLinecap="round" opacity="0.7"/>
        <circle cx="10" cy="26" r="2.5" fill="#4A9CB6"/>
        <circle cx="34" cy="26" r="2.5" fill="#4A9CB6"/>
        <circle cx="22" cy="32" r="2.5" fill="#4A9CB6"/>
        <circle cx="22" cy="18" r="8" stroke="#4A9CB6" strokeWidth="0.8" opacity="0.3"/>
        <circle cx="22" cy="18" r="11" stroke="#4A9CB6" strokeWidth="0.5" opacity="0.15"/>
      </svg>
    ),
    "03": (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#78FFB4" strokeWidth="1.2" fill="rgba(120,255,180,0.05)" />
        <path d="M14 22 L19 28 L30 16" stroke="#78FFB4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M13 33 L14 28 L17 31 L20 27 L23 30 L26 25 L29 28 L31 33" stroke="#4AB678" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
      </svg>
    ),
  };
  return icons[num] || null;
}

const STEP_COLORS = ["#4AB678", "#4A9CB6", "#78FFB4"];

export default function HowItWorks() {
  const { t } = useI18n();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const lineW = useTransform(scrollYProgress, [0.1, 0.7], ["0%", "100%"]);

  const STEPS = [
    { num: "01", titleKey: "how.s1.title", subKey: "how.s1.sub" },
    { num: "02", titleKey: "how.s2.title", subKey: "how.s2.sub" },
    { num: "03", titleKey: "how.s3.title", subKey: "how.s3.sub" },
  ];

  return (
    <section
      id="how-it-works"
      ref={ref}
      style={{
        background: "#000", padding: "9rem 0 7rem",
        position: "relative", overflow: "hidden",
      }}
    >
      {/* Mesh grid bg */}
      <div aria-hidden="true" style={{
        position: "absolute", inset: 0,
        backgroundImage: `
          linear-gradient(rgba(74,182,120,0.03) 1px, transparent 1px),
          linear-gradient(90deg, rgba(74,182,120,0.03) 1px, transparent 1px)
        `,
        backgroundSize: "80px 80px",
        pointerEvents: "none",
      }} />

      {/* Ambient glow */}
      <div aria-hidden="true" style={{
        position: "absolute", top: "30%", left: "50%",
        transform: "translate(-50%,-50%)",
        width: "80vw", height: "500px", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(74,182,120,0.05) 0%, transparent 70%)",
        filter: "blur(80px)", pointerEvents: "none",
        animation: "aurora-pulse 6s ease-in-out infinite",
      }} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        style={{ textAlign: "center", marginBottom: "5rem", position: "relative", padding: "0 2rem" }}
      >
        <span className="section-pill">{t("how.pill")}</span>
        <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
          {t("how.h2.line1")}<br />
          <span style={{ color: "#4AB678" }}>{t("how.h2.line2")}</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.45)", margin: "0 auto", textAlign: "center" }}>
          {t("how.sub")}
        </p>
      </motion.div>

      {/* Steps — horizontal on desktop, vertical on mobile */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "0 clamp(1.5rem, 4vw, 4rem)", position: "relative" }}>

        {/* Animated connecting line — desktop only */}
        <div className="how-connector-line" style={{
          position: "absolute", top: 70, left: "calc(clamp(1.5rem,4vw,4rem) + 16%)",
          right: "calc(clamp(1.5rem,4vw,4rem) + 16%)",
          height: 1, background: "rgba(74,182,120,0.1)",
        }}>
          <motion.div style={{
            height: "100%", width: lineW,
            background: "linear-gradient(90deg, #4AB678, #78FFB4)",
            boxShadow: "0 0 8px rgba(74,182,120,0.5)",
          }} />
        </div>

        <div className="how-steps-grid" style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "clamp(1rem, 3vw, 2.5rem)",
          alignItems: "start",
        }}>
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 48 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-5%" }}
              transition={{ duration: 0.85, delay: i * 0.18, ease: [0.22, 1, 0.36, 1] }}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.5rem" }}
            >
              {/* Step number circle with ping */}
              <div style={{ position: "relative" }}>
                {/* Ping ring */}
                <motion.div
                  animate={{ scale: [1, 1.6], opacity: [0.5, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.5 }}
                  style={{
                    position: "absolute", inset: -8, borderRadius: "50%",
                    border: `1px solid ${STEP_COLORS[i]}`,
                    pointerEvents: "none",
                  }}
                />
                <div style={{
                  width: 48, height: 48, borderRadius: "50%",
                  border: `1.5px solid ${STEP_COLORS[i]}`,
                  background: `rgba(74,182,120,0.06)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: `0 0 20px ${STEP_COLORS[i]}33`,
                  position: "relative", zIndex: 1,
                }}>
                  <span style={{ color: STEP_COLORS[i], fontSize: "0.75rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                    {step.num}
                  </span>
                </div>
              </div>

              {/* Card */}
              <motion.div
                className="glass-card"
                whileHover={{ y: -8 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                style={{ width: "100%", padding: "2rem 1.6rem", position: "relative" }}
              >
                {/* Ghost number */}
                <span style={{
                  position: "absolute", top: "-0.8rem", right: "1rem",
                  fontSize: "4.5rem", fontWeight: 100,
                  color: `rgba(74,182,120,0.05)`, lineHeight: 1,
                  letterSpacing: "-0.05em", userSelect: "none",
                }}>
                  {step.num}
                </span>

                {/* Color accent bar */}
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, height: "2px",
                  background: `linear-gradient(90deg, ${STEP_COLORS[i]}, transparent)`,
                  borderRadius: "18px 18px 0 0",
                }} />

                <div style={{ marginBottom: "1.4rem" }}>
                  <StepIcon num={step.num} />
                </div>

                <h3 style={{
                  fontSize: "clamp(0.95rem,1.5vw,1.15rem)", fontWeight: 600,
                  color: "#fff", marginBottom: "0.7rem", letterSpacing: "0.02em",
                }}>
                  {t(step.titleKey)}
                </h3>
                <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.75 }}>
                  {t(step.subKey)}
                </p>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Mobile stack override */}
      <style>{`
        @media (max-width: 680px) {
          .how-steps-grid    { grid-template-columns: 1fr !important; }
          .how-connector-line{ display: none !important; }
        }
      `}</style>
    </section>
  );
}
