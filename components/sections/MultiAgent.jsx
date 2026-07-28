"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FEATURE_CARDS } from "@/lib/constants";
import { useI18n } from "@/components/providers/I18nProvider";

const CARD_ACCENTS = [
  "linear-gradient(90deg,#4AB678,#78FFB4)",  // Crop Health — green
  "linear-gradient(90deg,#4A9CB6,#78E8FF)",  // Weather    — blue
  "linear-gradient(90deg,#B6944A,#FFD878)",  // Mandi      — gold
  "linear-gradient(90deg,#8A4AB6,#C878FF)",  // Govt       — purple
  "linear-gradient(90deg,#B64A6A,#FF78A0)",  // Livestock  — rose
];

const iconSvgs = {
  "🌿": (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path d="M16 28C16 28 4 20 4 11C4 7.134 7.134 4 11 4C13.5 4 16 5.5 16 5.5C16 5.5 18.5 4 21 4C24.866 4 28 7.134 28 11C28 20 16 28 16 28Z"
        stroke="#4AB678" strokeWidth="1.5" fill="rgba(74,182,120,0.07)" />
      <path d="M16 11V28" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 16C16 16 11 14 9 11" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
    </svg>
  ),
  "🌤": (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <circle cx="12" cy="13" r="5.5" stroke="#4A9CB6" strokeWidth="1.5" fill="rgba(74,156,182,0.07)" />
      <path d="M22 21H9C6.2 21 4 18.8 4 16C4 13.2 6.2 11 9 11H10.5" stroke="#78E8FF" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M24 13C26.8 13 29 15.2 29 18C29 20.8 26.8 23 24 23H22" stroke="#4A9CB6" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M12 6V4M6.5 8.5L5 7M18.5 8.5L20 7" stroke="#78E8FF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    </svg>
  ),
  "₹": (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path d="M9 9H23M9 14H23M19 14L11 26M11 14C11 14 22 14 22 19C22 24 11 24 11 24"
        stroke="#B6944A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="13" stroke="#FFD878" strokeWidth="0.75" opacity="0.2" />
    </svg>
  ),
  "📋": (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <rect x="8" y="5" width="16" height="22" rx="2.5" stroke="#8A4AB6" strokeWidth="1.5" fill="rgba(138,74,182,0.07)" />
      <path d="M12 11H20M12 16H20M12 21H16" stroke="#C878FF" strokeWidth="1.5" strokeLinecap="round" />
      <rect x="12" y="3" width="8" height="5" rx="1.5" stroke="#8A4AB6" strokeWidth="1.5" fill="rgba(138,74,182,0.15)" />
    </svg>
  ),
  "🐄": (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <ellipse cx="16" cy="18" rx="9" ry="7" stroke="#B64A6A" strokeWidth="1.5" fill="rgba(182,74,106,0.07)" />
      <path d="M9 18V25M23 18V25" stroke="#FF78A0" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M11 10C11 10 9 7 6 8M21 10C21 10 23 7 26 8" stroke="#B64A6A" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="13" cy="17" r="1.2" fill="#FF78A0" />
      <circle cx="19" cy="17" r="1.2" fill="#FF78A0" />
    </svg>
  ),
};

function FeatureCard({ card, index, t }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = ((e.clientX - cx) / (rect.width / 2)) * 8;
    const dy = -((e.clientY - cy) / (rect.height / 2)) * 8;
    setTilt({ x: dy, y: dx });
  };
  const onLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="glass-card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-hover
      style={{
        padding: "2.2rem 1.8rem 2rem",
        transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.18s ease, box-shadow 0.3s, border-color 0.3s, opacity 0.3s",
        cursor: "default",
        opacity: card.comingSoon ? 0.6 : 1,
      }}
    >
      {/* Coloured accent top bar */}
      <div
        className="card-accent"
        style={{ background: CARD_ACCENTS[index] }}
      />

      {/* Icon */}
      <div style={{ marginBottom: "1.4rem", opacity: 0.95 }}>
        {iconSvgs[card.icon]}
      </div>

      {card.comingSoon && (
        <span className="badge-coming-soon" style={{ marginBottom: "0.9rem", display: "inline-block" }}>
          {t("multi.coming")}
        </span>
      )}

      <h3 style={{
        fontSize: "1.05rem", fontWeight: 600, color: "#fff",
        marginBottom: "0.55rem", letterSpacing: "0.04em",
      }}>
        {t(`card.${card.id}.title`)}
      </h3>
      <p style={{
        fontSize: "0.88rem",
        color: index === 0 ? "#4AB678" : index === 1 ? "#78E8FF" : index === 2 ? "#FFD878" : index === 3 ? "#C878FF" : "#FF78A0",
        marginBottom: "0.9rem", fontWeight: 400, lineHeight: 1.55,
      }}>
        {t(`card.${card.id}.tagline`)}
      </p>
      <p style={{ fontSize: "0.81rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.75 }}>
        {t(`card.${card.id}.body`)}
      </p>
    </motion.div>
  );
}

export default function MultiAgent() {
  const { t } = useI18n();
  return (
    <section id="how-satvian-thinks" style={{ background: "#000", padding: "9rem 0 7rem" }}>
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", padding: "0 2rem", marginBottom: "5rem" }}
      >
        <span className="section-pill">{t("multi.pill")}</span>
        <h2 className="text-headline" style={{ marginBottom: "1.2rem" }}>
          {t("multi.h2.line1")}<br />
          <span style={{ color: "#4AB678" }}>{t("multi.h2.line2")}</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.5)", margin: "0 auto" }}>
          {t("multi.sub")}
        </p>
      </motion.div>

      {/* Responsive card grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
        gap: "1.6rem",
        maxWidth: 1280,
        margin: "0 auto",
        padding: "0 clamp(1.5rem, 4vw, 4rem)",
      }}>
        {FEATURE_CARDS.map((card, i) => (
          <FeatureCard key={card.id} card={card} index={i} t={t} />
        ))}
      </div>
    </section>
  );
}
