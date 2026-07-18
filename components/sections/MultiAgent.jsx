"use client";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import { FEATURE_CARDS, SECTION4_TITLE, SECTION4_SUBTITLE } from "@/lib/constants";

const iconSvgs = {
  "🌿": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M14 24C14 24 4 18 4 10C4 6.686 6.686 4 10 4C12.1 4 14 5.1 14 5.1C14 5.1 15.9 4 18 4C21.314 4 24 6.686 24 10C24 18 14 24 14 24Z" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
      <path d="M14 10V24" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  "🌤": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="10" cy="12" r="5" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
      <path d="M18 18H8C5.8 18 4 16.2 4 14C4 11.8 5.8 10 8 10H9.5" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M20 10C22.2 10 24 11.8 24 14C24 16.2 22.2 18 20 18H18" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  ),
  "₹": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <path d="M8 8H20M8 12H20M16 12L10 22M10 12C10 12 18 12 18 16C18 20 10 20 10 20" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  "📋": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <rect x="7" y="5" width="14" height="18" rx="2" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
      <path d="M11 10H17M11 14H17M11 18H14" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round"/>
      <rect x="11" y="3" width="6" height="4" rx="1" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
    </svg>
  ),
  "🐄": (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <ellipse cx="14" cy="15" rx="8" ry="6" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
      <path d="M8 15V21M20 15V21M10 9C10 9 8 6 6 7M18 9C18 9 20 6 22 7" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round"/>
      <circle cx="11" cy="14" r="1" fill="#4AB678"/>
      <circle cx="17" cy="14" r="1" fill="#4AB678"/>
    </svg>
  ),
};

function FeatureCard({ card, index }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = ((e.clientX - cx) / (rect.width / 2)) * 6;
    const dy = -((e.clientY - cy) / (rect.height / 2)) * 6;
    setTilt({ x: dy, y: dx });
  };
  const onLeave = () => setTilt({ x: 0, y: 0 });

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 0.7, delay: index * 0.1 }}
      className="glass-card"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      data-hover
      style={{
        minWidth: 280,
        maxWidth: 300,
        padding: "2rem 1.8rem",
        flexShrink: 0,
        transform: `perspective(800px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: "transform 0.15s ease",
        cursor: "default",
      }}
    >
      {/* Icon */}
      <div style={{ marginBottom: "1.2rem", opacity: 0.9 }}>
        {iconSvgs[card.icon]}
      </div>
      {card.comingSoon && (
        <span className="badge-coming-soon" style={{ marginBottom: "0.8rem", display: "inline-block" }}>
          Coming Soon
        </span>
      )}
      <h3 style={{ fontSize: "1.1rem", fontWeight: 600, color: "#fff", marginBottom: "0.5rem", letterSpacing: "0.04em" }}>
        {card.title}
      </h3>
      <p style={{ fontSize: "0.9rem", color: "#4AB678", marginBottom: "0.8rem", fontWeight: 400, lineHeight: 1.5 }}>
        {card.tagline}
      </p>
      <p style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.5)", lineHeight: 1.7 }}>
        {card.body}
      </p>
    </motion.div>
  );
}

export default function MultiAgent() {
  const stripRef = useRef(null);

  return (
    <section id="how-satvian-thinks" style={{ background: "#000", padding: "8rem 0" }}>
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", padding: "0 2rem", marginBottom: "4rem" }}
      >
        <span className="section-pill">{SECTION4_TITLE}</span>
        <h2 className="text-headline" style={{ marginBottom: "1.2rem" }}>
          Five ways we<br />
          <span style={{ color: "#4AB678" }}>think with you.</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.5)", margin: "0 auto" }}>
          {SECTION4_SUBTITLE}
        </p>
      </motion.div>

      {/* Horizontal scroll strip */}
      <div style={{ overflowX: "auto", overflowY: "hidden", paddingBottom: "1.5rem" }}>
        <div
          ref={stripRef}
          style={{
            display: "flex",
            gap: "1.5rem",
            padding: "1rem 3rem 1rem calc(max(3rem, (100vw - 1400px) / 2))",
            width: "max-content",
          }}
        >
          {FEATURE_CARDS.map((card, i) => (
            <FeatureCard key={card.id} card={card} index={i} />
          ))}
        </div>
      </div>

      {/* Scroll hint on mobile */}
      <p style={{
        textAlign: "center",
        color: "rgba(255,255,255,0.2)",
        fontSize: "0.7rem",
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        marginTop: "1rem",
      }}>
        ← swipe →
      </p>
    </section>
  );
}
