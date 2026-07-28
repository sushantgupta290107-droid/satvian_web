"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

const HeroScene = dynamic(() => import("@/components/3d/HeroScene"), { ssr: false });

export default function Hero({ scrollRef }) {
  const { t } = useI18n();
  const [showText, setShowText] = useState(false);
  const [scrolledThrough, setScrolledThrough] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowText(true), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
      scrollRef.current = progress;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollRef]);

  return (
    <section ref={sectionRef} id="hero" style={{ position: "relative", height: "200vh" }}>
      <div style={{ position: "sticky", top: 0, height: "100vh", width: "100%" }}>
        <HeroScene
          scrollRef={scrollRef}
          onScrollThrough={() => setScrolledThrough(true)}
          showText={showText}
        />

        {/* White flash on scroll-through */}
        {scrolledThrough && (
          <motion.div
            initial={{ opacity: 0.7 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            style={{
              position: "absolute", inset: 0,
              background: "#fff", pointerEvents: "none", zIndex: 50,
            }}
          />
        )}

        {/* Text overlay */}
        {showText && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.5 }}
              style={{
                position: "absolute", inset: 0,
                display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
                pointerEvents: "none", userSelect: "none",
                padding: "0 1.5rem",
              }}
            >
              {/* Eyebrow */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0, duration: 1.2 }}
                style={{
                  color: "#4AB678", fontSize: "0.75rem", fontWeight: 600,
                  letterSpacing: "0.28em", textTransform: "uppercase",
                  marginBottom: "1.8rem",
                  fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
                }}
              >
                {t("hero.eyebrow")}
              </motion.p>

              {/* Headline — word-by-word stagger */}
              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.3, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="text-headline"
                style={{ textAlign: "center", marginBottom: "1.4rem" }}
              >
                {t("hero.h1.line1")}<br />
                <span style={{ color: "#4AB678" }}>{t("hero.h1.line2")}</span><br />
                {t("hero.h1.line3")}
              </motion.h1>

              {/* Subtext */}
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.7, duration: 1.0 }}
                style={{
                  color: "rgba(255,255,255,0.48)",
                  fontSize: "clamp(0.9rem,1.5vw,1.1rem)",
                  fontWeight: 300, letterSpacing: "0.04em",
                  lineHeight: 1.75, textAlign: "center",
                  maxWidth: 480, marginBottom: "2.5rem",
                }}
              >
                {t("hero.sub")}<br />
                <em style={{ color: "#78FFB4", fontStyle: "normal" }}>{t("hero.sub.em")}</em>.
              </motion.p>

              {/* Scroll indicator */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.5 }}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem" }}
              >
                <span style={{ color: "rgba(255,255,255,0.28)", fontSize: "0.6rem", letterSpacing: "0.22em", textTransform: "uppercase" }}>
                  {t("hero.scroll")}
                </span>
                <div className="scroll-indicator">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M4 7L9 12L14 7" stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
              </motion.div>
            </motion.div>

            {/* Bottom bar */}
            <motion.div
              className="hero-bottom-bar"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.0, duration: 1.0 }}
              style={{
                position: "absolute", bottom: 0, left: 0, right: 0,
                padding: "1.5rem clamp(1.2rem,5vw,4rem)",
                display: "flex", alignItems: "flex-end",
                justifyContent: "space-between",
                pointerEvents: "auto", flexWrap: "wrap", gap: "1rem",
              }}
            >
              <div>
                <p style={{ color: "rgba(255,255,255,0.28)", fontSize: "0.62rem", letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: "0.6rem" }}>
                  {t("hero.badge.ai")}
                </p>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {["Android App", "Punjabi · Hindi", "Govt-certified", "< 3s"].map((tag) => (
                    <span key={tag} style={{
                      fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.1em",
                      textTransform: "uppercase", color: "rgba(74,182,120,0.65)",
                      border: "1px solid rgba(74,182,120,0.2)", borderRadius: "100px",
                      padding: "0.2rem 0.65rem", background: "rgba(74,182,120,0.04)",
                    }}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <a href="#demo" style={{
                display: "inline-flex", alignItems: "center", gap: "0.5rem",
                padding: "0.75rem 1.8rem",
                background: "linear-gradient(135deg,#4AB678,#78FFB4)",
                color: "#000", fontWeight: 700, fontSize: "0.78rem",
                letterSpacing: "0.1em", textTransform: "uppercase",
                borderRadius: "6px", textDecoration: "none",
                boxShadow: "0 0 32px rgba(74,182,120,0.4)",
              }}>
                {t("hero.cta")}
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7H11M8 4L11 7L8 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </a>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
