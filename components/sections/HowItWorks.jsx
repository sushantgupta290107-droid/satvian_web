"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const STEPS = [
  {
    num: "01",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#4AB678" strokeWidth="1.2" fill="rgba(74,182,120,0.06)" />
        <path d="M14 22C14 22 16 16 22 16C28 16 30 22 30 22" stroke="#78FFB4" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
        <rect x="15" y="22" width="14" height="10" rx="3" stroke="#4AB678" strokeWidth="1.5" fill="none"/>
        <circle cx="22" cy="27" r="2" fill="#4AB678"/>
        {/* Satellite signal lines */}
        <path d="M32 10 L36 6M36 16 L40 14M30 8 L32 4" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
        <circle cx="34" cy="8" r="2.5" fill="none" stroke="#78FFB4" strokeWidth="1" opacity="0.5"/>
      </svg>
    ),
    title: "Farmer asks anything",
    sub: "Text or voice — in Punjabi, Hindi, or Hinglish. No app needed. Just WhatsApp.",
    accent: "#4AB678",
  },
  {
    num: "02",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#4A9CB6" strokeWidth="1.2" fill="rgba(74,156,182,0.06)" />
        {/* Brain / multi-agent */}
        <circle cx="22" cy="18" r="5" stroke="#4A9CB6" strokeWidth="1.5" fill="none"/>
        <path d="M17 18 L10 24M27 18 L34 24M22 23 L22 30" stroke="#78E8FF" strokeWidth="1.3" strokeLinecap="round" opacity="0.7"/>
        <circle cx="10" cy="26" r="2.5" fill="#4A9CB6"/>
        <circle cx="34" cy="26" r="2.5" fill="#4A9CB6"/>
        <circle cx="22" cy="32" r="2.5" fill="#4A9CB6"/>
        {/* Pulse rings */}
        <circle cx="22" cy="18" r="8" stroke="#4A9CB6" strokeWidth="0.8" opacity="0.3"/>
        <circle cx="22" cy="18" r="11" stroke="#4A9CB6" strokeWidth="0.5" opacity="0.15"/>
      </svg>
    ),
    title: "5 AI agents think together",
    sub: "Agronomist · Meteorologist · Economist · Scheme advisor · Vet — all in one answer.",
    accent: "#4A9CB6",
  },
  {
    num: "03",
    icon: (
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none">
        <circle cx="22" cy="22" r="20" stroke="#78FFB4" strokeWidth="1.2" fill="rgba(120,255,180,0.05)" />
        {/* Checkmark with data */}
        <path d="M14 22 L19 28 L30 16" stroke="#78FFB4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Data lines */}
        <path d="M13 33 L14 28 L17 31 L20 27 L23 30 L26 25 L29 28 L31 33" stroke="#4AB678" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.6"/>
      </svg>
    ),
    title: "Answer in your language",
    sub: "In under 3 seconds. Backed by verified agricultural science — not Google, not guesses.",
    accent: "#78FFB4",
  },
];

export default function HowItWorks() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const lineH = useTransform(scrollYProgress, [0.1, 0.7], ["0%", "100%"]);

  return (
    <section
      id="how-it-works"
      ref={ref}
      style={{
        background: "#000",
        padding: "9rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background grid */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute", inset: 0,
          backgroundImage: `
            linear-gradient(rgba(74,182,120,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(74,182,120,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "80px 80px",
          pointerEvents: "none",
        }}
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", marginBottom: "6rem", position: "relative" }}
      >
        <span className="section-pill">How it works</span>
        <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
          Three steps.<br />
          <span style={{ color: "#4AB678" }}>One conversation.</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.45)", margin: "0 auto", textAlign: "center" }}>
          No app to download. No form to fill. Just ask.
        </p>
      </motion.div>

      {/* Steps */}
      <div style={{
        maxWidth: 900,
        margin: "0 auto",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: "0",
      }}>
        {/* Animated connecting line */}
        <div style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          top: 0, bottom: 0,
          width: 1,
          background: "rgba(74,182,120,0.1)",
          display: "none", // hidden on mobile — shown via CSS below
        }} />

        {STEPS.map((step, i) => {
          const isLeft = i % 2 === 0;
          return (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.8, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "1.5rem",
                padding: "2.5rem 0",
              }}
            >
              {/* Card */}
              <div
                className="glass-card"
                style={{
                  width: "min(440px, 100%)",
                  padding: "2.2rem 2rem",
                  position: "relative",
                  overflow: "visible",
                }}
              >
                {/* Step number — large ghost */}
                <span style={{
                  position: "absolute",
                  top: "-1.2rem",
                  right: "1.5rem",
                  fontSize: "5rem",
                  fontWeight: 100,
                  color: "rgba(74,182,120,0.06)",
                  lineHeight: 1,
                  letterSpacing: "-0.05em",
                  userSelect: "none",
                }}>
                  {step.num}
                </span>

                {/* Active number badge */}
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  border: `1px solid ${step.accent}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: "1.2rem",
                  background: `rgba(74,182,120,0.06)`,
                }}>
                  <span style={{ color: step.accent, fontSize: "0.72rem", fontWeight: 700, letterSpacing: "0.05em" }}>
                    {step.num}
                  </span>
                </div>

                <div style={{ marginBottom: "1.4rem" }}>{step.icon}</div>

                <h3 style={{
                  fontSize: "1.2rem",
                  fontWeight: 500,
                  color: "#fff",
                  marginBottom: "0.7rem",
                  letterSpacing: "0.02em",
                }}>
                  {step.title}
                </h3>
                <p style={{
                  fontSize: "0.88rem",
                  color: "rgba(255,255,255,0.45)",
                  lineHeight: 1.75,
                }}>
                  {step.sub}
                </p>

                {/* Connector arrow (not last) */}
                {i < STEPS.length - 1 && (
                  <div style={{
                    position: "absolute",
                    bottom: "-2rem",
                    left: "50%",
                    transform: "translateX(-50%)",
                    color: "rgba(74,182,120,0.35)",
                    fontSize: "1.4rem",
                    lineHeight: 1,
                  }}>
                    ↓
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
