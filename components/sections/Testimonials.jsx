"use client";
import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

const TESTIMONIALS = [
  {
    quote: "ਪਹਿਲਾਂ ਦੁਕਾਨਦਾਰ ਜੋ ਕਹਿੰਦਾ ਸੀ ਉਹ ਕਰਦੇ ਸੀ। ਹੁਣ ਸਾਡੇ ਕੋਲ ਅਸਲ ਜਵਾਬ ਹੈ।",
    en: "We used to do whatever the shopkeeper said. Now we have real answers.",
    name: "Gurpreet Singh",
    loc: "Sangrur, Punjab",
    crop: "Wheat & Paddy",
  },
  {
    quote: "Spray timing ne meri puri fasal bachaa li. Baarish se pehle chetawni mili.",
    en: "Spray timing saved my entire crop. Got warned before the rain.",
    name: "Harjinder Kaur",
    loc: "Ludhiana, Punjab",
    crop: "Cotton",
  },
  {
    quote: "ਮੰਡੀ ਭਾਅ ਦੇਖ ਕੇ ਸਹੀ ਵਕਤ ਤੇ ਵੇਚਿਆ — ₹1,800 ਵੱਧ ਕਮਾਏ ਇਸ ਵਾਰ।",
    en: "Checked mandi price and sold at right time — earned ₹1,800 more this season.",
    name: "Balwinder Singh",
    loc: "Patiala, Punjab",
    crop: "Basmati",
  },
  {
    quote: "Meri gaay bimar thi, doctor 40km door tha. Satvian ne 2 minute mein bata diya.",
    en: "My cow was sick, vet was 40km away. Satvian answered in 2 minutes.",
    name: "Sukhdev Sharma",
    loc: "Fazilka, Punjab",
    crop: "Dairy & Wheat",
  },
  {
    quote: "PM Kisan ka form bhar diya — pehle pata hi nahi tha kya milta hai.",
    en: "Filled PM Kisan form — didn't even know what I was eligible for before.",
    name: "Manjit Kaur",
    loc: "Moga, Punjab",
    crop: "Sunflower",
  },
  {
    quote: "ਸਾਡੇ ਪਿੰਡ ਵਿੱਚ ਸਾਰੇ ਇਸਤੇਮਾਲ ਕਰਦੇ ਹਨ। ਵੱਡੇ-ਬੁੱਢੇ ਵੀ ਐਪ ਤੇ।",
    en: "Everyone in our village uses it now. Even the elders love the app.",
    name: "Ranjit Singh",
    loc: "Barnala, Punjab",
    crop: "Sugarcane",
  },
];

/* ── Single testimonial card ── */
function TestiCard({ t }) {
  return (
    <div
      style={{
        minWidth: 340,
        maxWidth: 360,
        flexShrink: 0,
        background: "rgba(8,18,12,0.8)",
        border: "1px solid rgba(74,182,120,0.18)",
        borderRadius: 18,
        padding: "1.8rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Quote mark */}
      <span style={{ color: "#4AB678", fontSize: "2rem", lineHeight: 1, opacity: 0.6, fontFamily: "Georgia, serif" }}>"</span>

      {/* Punjabi/Hindi quote */}
      <p style={{
        fontSize: "0.92rem",
        color: "#e8fff2",
        lineHeight: 1.7,
        fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
        flex: 1,
      }}>
        {t.quote}
      </p>

      {/* English translation */}
      <p style={{
        fontSize: "0.76rem",
        color: "rgba(255,255,255,0.32)",
        lineHeight: 1.6,
        fontStyle: "italic",
        borderTop: "1px solid rgba(74,182,120,0.1)",
        paddingTop: "0.8rem",
      }}>
        {t.en}
      </p>

      {/* Attribution */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <div style={{
          width: 38, height: 38, borderRadius: "50%",
          background: `hsl(${(t.name.charCodeAt(0) * 17) % 360}, 40%, 18%)`,
          border: "1px solid rgba(74,182,120,0.3)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <span style={{ color: "#4AB678", fontSize: "1rem", fontWeight: 700 }}>
            {t.name[0]}
          </span>
        </div>
        <div>
          <p style={{ color: "#fff", fontWeight: 600, fontSize: "0.82rem", marginBottom: "0.15rem" }}>{t.name}</p>
          <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.68rem", letterSpacing: "0.08em" }}>
            {t.loc} · {t.crop}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Testimonials() {
  const { t } = useI18n();
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);
  const posRef   = useRef(0);
  const rafRef   = useRef(null);

  // Infinite smooth auto-scroll
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const speed = 0.55; // px per frame

    const animate = () => {
      if (!paused) {
        posRef.current += speed;
        const half = track.scrollWidth / 2;
        if (posRef.current >= half) posRef.current = 0;
        track.style.transform = `translateX(-${posRef.current}px)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [paused]);

  // Duplicate cards so scroll is seamless
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section
      id="testimonials"
      style={{
        background: "#000",
        padding: "8rem 0",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Left/right fade masks */}
      <div style={{
        position: "absolute", left: 0, top: 0, bottom: 0, width: "10vw",
        background: "linear-gradient(90deg,#000,transparent)",
        zIndex: 2, pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", right: 0, top: 0, bottom: 0, width: "10vw",
        background: "linear-gradient(270deg,#000,transparent)",
        zIndex: 2, pointerEvents: "none",
      }} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", padding: "0 2rem", marginBottom: "4rem" }}
      >
        <span className="section-pill">{t("testi.pill")}</span>
        <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
          {t("testi.h2.line1")}<br />
          <span style={{ color: "#4AB678" }}>{t("testi.h2.line2")}</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.4)", margin: "0 auto", textAlign: "center" }}>
          {t("testi.sub")}
        </p>
      </motion.div>

      {/* Ticker */}
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{ overflow: "hidden", cursor: "default" }}
      >
        <div
          ref={trackRef}
          style={{
            display: "flex",
            gap: "1.4rem",
            width: "max-content",
            paddingLeft: "2rem",
            willChange: "transform",
          }}
        >
          {doubled.map((td, i) => (
            <TestiCard key={i} t={td} />
          ))}
        </div>
      </div>

      {/* Stars row */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.3 }}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "0.5rem",
          marginTop: "3rem",
        }}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} width="16" height="16" viewBox="0 0 16 16" fill="#4AB678">
            <polygon points="8,1 10,6 15,6 11,9.5 12.5,15 8,11.5 3.5,15 5,9.5 1,6 6,6" />
          </svg>
        ))}
        <span style={{ color: "rgba(255,255,255,0.35)", fontSize: "0.75rem", marginLeft: "0.5rem", letterSpacing: "0.08em" }}>
          {t("testi.rating")}
        </span>
      </motion.div>
    </section>
  );
}
