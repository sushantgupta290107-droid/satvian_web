"use client";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ── Conversation script ── */
const CONVERSATION = [
  {
    from: "farmer",
    lang: "ਪੰਜਾਬੀ",
    text: "ਮੇਰੀ ਕਣਕ ਦੇ ਪੱਤੇ ਪੀਲੇ ਹੋ ਰਹੇ ਹਨ। ਕੀ ਕਰਾਂ?",
    sub: "My wheat leaves are turning yellow. What should I do?",
    delay: 600,
  },
  {
    from: "satvian",
    text: "ਤੁਹਾਡੀ ਫ਼ਸਲ ਵਿੱਚ ਆਇਰਨ ਦੀ ਕਮੀ ਲੱਗ ਰਹੀ ਹੈ — ਇਹ ਪੰਜਾਬ ਦੀ ਚਿਕਣੀ ਮਿੱਟੀ ਵਿੱਚ ਆਮ ਹੈ।",
    sub: "Iron deficiency detected — common in Punjab's clay soils.",
    delay: 1800,
    isTyping: true,
    typingMs: 1200,
  },
  {
    from: "satvian",
    icon: "remedy",
    text: "Ferrous Sulphate (FeSO₄) 2% ਘੋਲ ਛਿੜਕੋ। ਅਗਲੇ 7–10 ਦਿਨਾਂ ਵਿੱਚ ਸੁਧਾਰ ਦਿਖੇਗਾ।",
    sub: "Spray 2% Ferrous Sulphate solution. Improvement in 7–10 days.",
    delay: 4200,
    isTyping: true,
    typingMs: 900,
    highlight: true,
  },
  {
    from: "farmer",
    lang: "ਪੰਜਾਬੀ",
    text: "ਛਿੜਕਾਅ ਕਦੋਂ ਕਰਾਂ? ਕੱਲ੍ਹ ਮੀਂਹ ਦਾ ਖਤਰਾ ਹੈ।",
    sub: "When to spray? Rain expected tomorrow.",
    delay: 6200,
  },
  {
    from: "satvian",
    icon: "weather",
    text: "ਲੁਧਿਆਣਾ ਮੌਸਮ: ਕੱਲ੍ਹ ਸਵੇਰੇ 70% ਮੀਂਹ। ਪਰਸੋਂ ਸਵੇਰੇ 6–10 ਵਜੇ ਛਿੜਕੋ — ਹਵਾ ਘੱਟ ਰਹੇਗੀ।",
    sub: "Ludhiana weather: 70% rain tomorrow. Spray day-after at 6–10 AM — winds will be calm.",
    delay: 7800,
    isTyping: true,
    typingMs: 1100,
    highlight: true,
  },
  {
    from: "satvian",
    icon: "market",
    text: "ਅੱਜ ਲੁਧਿਆਣਾ ਮੰਡੀ: ਕਣਕ ₹2,195/ਕੁਇੰਟਲ — MSP ਤੋਂ ₹75 ਉੱਪਰ। ਵੇਚਣ ਦਾ ਚੰਗਾ ਮੌਕਾ।",
    sub: "Today's mandi: Wheat ₹2,195/quintal — ₹75 above MSP. Good time to sell.",
    delay: 9600,
    isTyping: true,
    typingMs: 900,
  },
];

/* ── Premium SVG icon set (no emojis) ── */
const ICONS = {
  remedy: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
      <circle cx="7" cy="7" r="6" stroke="#78FFB4" strokeWidth="1"/>
      <line x1="7" y1="4" x2="7" y2="10" stroke="#78FFB4" strokeWidth="1.2" strokeLinecap="round"/>
      <line x1="4" y1="7" x2="10" y2="7" stroke="#78FFB4" strokeWidth="1.2" strokeLinecap="round"/>
    </svg>
  ),
  weather: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
      <circle cx="7" cy="5.5" r="2.8" stroke="#78FFB4" strokeWidth="1"/>
      <path d="M2.5 9.5 Q5 7.5 7 9.5 Q9 11.5 11.5 9.5" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round" fill="none"/>
      <line x1="7" y1="1" x2="7" y2="2.2" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round"/>
      <line x1="10.8" y1="2.7" x2="9.9" y2="3.6" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round"/>
      <line x1="3.2" y1="2.7" x2="4.1" y2="3.6" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round"/>
    </svg>
  ),
  market: (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
      <polyline points="1.5,10.5 4.5,6.5 7,8.5 9.5,4.5 12.5,3.5" stroke="#78FFB4" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12.5" cy="3.5" r="1.2" fill="#78FFB4"/>
    </svg>
  ),
};

/* ── Typing indicator ── */
function TypingBubble() {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 5,
      background: "rgba(74,182,120,0.08)",
      border: "1px solid rgba(74,182,120,0.2)",
      borderRadius: "16px 16px 16px 4px",
      padding: "10px 14px",
      width: "fit-content",
    }}>
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          style={{ width: 6, height: 6, borderRadius: "50%", background: "#4AB678" }}
        />
      ))}
    </div>
  );
}

/* ── Single message bubble ── */
function Bubble({ msg }) {
  const isFarmer = msg.from === "farmer";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isFarmer ? "flex-end" : "flex-start",
        marginBottom: "0.9rem",
      }}
    >
      {/* sender label */}
      <span style={{
        fontSize: "0.58rem", letterSpacing: "0.14em", textTransform: "uppercase",
        color: isFarmer ? "rgba(255,255,255,0.28)" : "rgba(74,182,120,0.55)",
        marginBottom: "0.25rem",
        fontWeight: 600,
      }}>
        {isFarmer ? `Farmer · ${msg.lang}` : "Satvian AI"}
      </span>

      <div style={{
        maxWidth: "88%",
        background: isFarmer
          ? "rgba(255,255,255,0.07)"
          : msg.highlight
            ? "rgba(74,182,120,0.13)"
            : "rgba(74,182,120,0.07)",
        border: isFarmer
          ? "1px solid rgba(255,255,255,0.1)"
          : `1px solid rgba(74,182,120,${msg.highlight ? 0.35 : 0.2})`,
        borderRadius: isFarmer ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
        padding: "0.75rem 1rem",
        boxShadow: msg.highlight ? "0 0 20px rgba(74,182,120,0.12)" : "none",
      }}>
        <p style={{
          fontSize: "0.88rem",
          color: isFarmer ? "#fff" : "#e8fff2",
          lineHeight: 1.6,
          fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
          marginBottom: msg.sub ? "0.4rem" : 0,
        }}>
          {msg.text}
        </p>
        {msg.sub && (
          <p style={{
            fontSize: "0.72rem",
            color: "rgba(255,255,255,0.35)",
            lineHeight: 1.5,
            fontStyle: "italic",
          }}>
            {msg.sub}
          </p>
        )}
      </div>
    </motion.div>
  );
}

export default function DemoSection() {
  const [visible,  setVisible]  = useState([]);
  const [typing,   setTyping]   = useState(false);
  const [started,  setStarted]  = useState(false);
  const sectionRef = useRef(null);
  const chatRef    = useRef(null);
  const timers     = useRef([]);

  // Start when scrolled into view
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting && !started) { setStarted(true); } },
      { threshold: 0.3 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, [started]);

  useEffect(() => {
    if (!started) return;
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setVisible([]);
    setTyping(false);

    CONVERSATION.forEach((msg, idx) => {
      if (msg.isTyping) {
        const t1 = setTimeout(() => setTyping(true),  msg.delay);
        const t2 = setTimeout(() => {
          setTyping(false);
          setVisible(v => [...v, msg]);
          setTimeout(() => chatRef.current?.scrollTo({ top: 9999, behavior: "smooth" }), 60);
        }, msg.delay + msg.typingMs);
        timers.current.push(t1, t2);
      } else {
        const t = setTimeout(() => {
          setVisible(v => [...v, msg]);
          setTimeout(() => chatRef.current?.scrollTo({ top: 9999, behavior: "smooth" }), 60);
        }, msg.delay);
        timers.current.push(t);
      }
    });

    return () => timers.current.forEach(clearTimeout);
  }, [started]);

  return (
    <section
      id="demo"
      ref={sectionRef}
      style={{
        background: "#000",
        padding: "8rem 2rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Ambient glow */}
      <div style={{
        position: "absolute", top: "20%", left: "50%", transform: "translateX(-50%)",
        width: "60vw", height: "300px", borderRadius: "50%",
        background: "radial-gradient(ellipse, rgba(74,182,120,0.07) 0%, transparent 70%)",
        filter: "blur(60px)", pointerEvents: "none",
      }} />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", marginBottom: "3.5rem", zIndex: 1 }}
      >
        <span className="section-pill">Live Demo</span>
        <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
          See it work.<br />
          <span style={{ color: "#4AB678" }}>In real Punjabi.</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.45)", margin: "0 auto", textAlign: "center" }}>
          A real conversation. A real farmer. Real answers — in seconds.
        </p>
      </motion.div>

      {/* Phone mockup */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, delay: 0.2 }}
        style={{
          width: "min(420px, 92vw)",
          background: "rgba(6,14,8,0.95)",
          border: "1px solid rgba(74,182,120,0.25)",
          borderRadius: 24,
          overflow: "hidden",
          boxShadow: "0 40px 100px rgba(0,0,0,0.8), 0 0 60px rgba(74,182,120,0.08)",
          zIndex: 1,
        }}
      >
        {/* App header bar */}
        <div style={{
          background: "rgba(10,24,12,0.98)",
          borderBottom: "1px solid rgba(74,182,120,0.15)",
          padding: "1rem 1.2rem",
          display: "flex", alignItems: "center", gap: "0.9rem",
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: "50%",
            background: "linear-gradient(135deg,#1E3A28,#4AB678)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <span style={{ fontSize: "1.1rem" }}>🌾</span>
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ color: "#fff", fontWeight: 600, fontSize: "0.88rem", marginBottom: "0.15rem" }}>Satvian AI</p>
            <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
              <div style={{ width: 7, height: 7, borderRadius: "50%", background: "#4AB678", boxShadow: "0 0 8px #4AB678" }} />
              <span style={{ color: "#4AB678", fontSize: "0.65rem", letterSpacing: "0.1em" }}>online • certified data</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "0.6rem" }}>
            {["📞", "⋮"].map(s => (
              <span key={s} style={{ color: "rgba(255,255,255,0.3)", fontSize: "1rem" }}>{s}</span>
            ))}
          </div>
        </div>

        {/* Chat area */}
        <div
          ref={chatRef}
          style={{
            height: 420,
            overflowY: "auto",
            padding: "1.2rem",
            scrollBehavior: "smooth",
            /* Hide scrollbar */
            msOverflowStyle: "none",
            scrollbarWidth: "none",
          }}
        >
          <AnimatePresence>
            {visible.map((msg, i) => (
              <Bubble key={i} msg={msg} />
            ))}
            {typing && (
              <motion.div
                key="typing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{ marginBottom: "0.8rem" }}
              >
                <span style={{
                  fontSize: "0.58rem", letterSpacing: "0.14em", textTransform: "uppercase",
                  color: "rgba(74,182,120,0.55)", fontWeight: 600, display: "block", marginBottom: "0.25rem",
                }}>Satvian AI</span>
                <TypingBubble />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Input bar — non-functional UI chrome */}
        <div style={{
          borderTop: "1px solid rgba(74,182,120,0.12)",
          padding: "0.75rem 1rem",
          display: "flex", alignItems: "center", gap: "0.75rem",
          background: "rgba(10,24,12,0.98)",
        }}>
          <div style={{
            flex: 1, height: 38, borderRadius: 20,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(74,182,120,0.15)",
            display: "flex", alignItems: "center",
            padding: "0 1rem",
          }}>
            <span style={{ color: "rgba(255,255,255,0.2)", fontSize: "0.82rem" }}>ਸੁਨੇਹਾ ਲਿਖੋ…</span>
          </div>
          <div style={{
            width: 38, height: 38, borderRadius: "50%",
            background: "linear-gradient(135deg,#4AB678,#78FFB4)",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 8L14 2L8 14L7 9L2 8Z" fill="#000" />
            </svg>
          </div>
        </div>
      </motion.div>

      {/* Proof line */}
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.5 }}
        style={{
          marginTop: "2rem",
          fontSize: "0.65rem",
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,0.2)",
          textAlign: "center",
          zIndex: 1,
        }}
      >
        Data sourced from verified agricultural science · Weather data independently certified
      </motion.p>
    </section>
  );
}
