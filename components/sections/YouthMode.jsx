"use client";
import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

export default function YouthMode() {
  const { t } = useI18n();

  const BADGES = [
    {
      key: "youth.b1",
      icon: (
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <polygon points="18,4 22,14 33,14 24,21 27,32 18,25 9,32 12,21 3,14 14,14"
            stroke="#4AB678" strokeWidth="1.5" fill="rgba(74,182,120,0.1)" strokeLinejoin="round" />
          <circle cx="18" cy="18" r="5" stroke="#78FFB4" strokeWidth="1" fill="none" opacity="0.5" />
        </svg>
      ),
    },
    {
      key: "youth.b2",
      icon: (
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <rect x="9" y="17" width="18" height="13" rx="2.5" stroke="#4AB678" strokeWidth="1.5" fill="rgba(74,182,120,0.1)" />
          <path d="M13 17V12C13 9.239 15.239 7 18 7C20.761 7 23 9.239 23 12V17"
            stroke="#78FFB4" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="18" cy="23" r="2.5" fill="#4AB678" />
          <line x1="18" y1="25.5" x2="18" y2="28" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
    {
      key: "youth.b3",
      icon: (
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="13" stroke="#4AB678" strokeWidth="1.5" fill="rgba(74,182,120,0.07)" />
          <path d="M14 12L26 18L14 24V12Z" fill="#78FFB4" opacity="0.85" />
        </svg>
      ),
    },
    {
      key: "youth.b4",
      icon: (
        <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
          <path d="M18 4L20.5 13H30L22.5 19L25 28L18 22L11 28L13.5 19L6 13H15.5Z"
            stroke="#4AB678" strokeWidth="1.5" fill="rgba(74,182,120,0.12)" strokeLinejoin="round" />
          <path d="M18 9L19.6 14.5H25L20.5 17.5L22 23L18 20L14 23L15.5 17.5L11 14.5H16.4Z"
            fill="#78FFB4" opacity="0.25" />
        </svg>
      ),
    },
  ];

  return (
    <section
      id="youth-mode"
      style={{
        minHeight: "100vh",
        background: "#030a04",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "7rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Animated mesh grid background */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute", inset: 0,
          backgroundImage: `
            linear-gradient(rgba(74,182,120,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(74,182,120,0.04) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
          animation: "mesh-scroll 8s linear infinite",
          pointerEvents: "none",
        }}
      />

      {/* Top edge glow line */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: "70vw", height: "1px",
        background: "linear-gradient(90deg, transparent, #4AB678, transparent)",
        opacity: 0.45,
      }} />

      {/* Ambient bottom glow */}
      <div style={{
        position: "absolute",
        bottom: "-10%", left: "50%", transform: "translateX(-50%)",
        width: "50vw", height: "200px",
        borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(74,182,120,0.1) 0%, transparent 70%)",
        filter: "blur(40px)",
        pointerEvents: "none",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        style={{ textAlign: "center", marginBottom: "4.5rem", zIndex: 1 }}
      >
        <span className="section-pill">{t("youth.pill")}</span>
        <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
          {t("youth.h2.line1")}<br />
          <span style={{ color: "#4AB678" }}>{t("youth.h2.line2")}</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", margin: "0 auto" }}>
          {t("youth.sub")}
        </p>
      </motion.div>

      {/* Badge grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
        gap: "1.5rem",
        maxWidth: 880,
        width: "100%",
        zIndex: 1,
      }}>
        {BADGES.map((b, i) => (
          <motion.div
            key={b.key}
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="youth-badge"
            style={{
              animation: `float-badge ${2.8 + i * 0.45}s ease-in-out infinite`,
              animationDelay: `${i * 0.35}s`,
            }}
          >
            <div style={{ opacity: 0.95 }}>{b.icon}</div>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#fff", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.3rem" }}>
                {t(`${b.key}.label`)}
              </p>
              <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.74rem", lineHeight: 1.5 }}>
                {t(`${b.key}.sub`)}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
