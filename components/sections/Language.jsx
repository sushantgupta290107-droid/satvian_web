"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const WORDS = ["ਮਾਹੂ", "माहू", "Aphids"];
const LANG_LABELS = ["ਪੰਜਾਬੀ", "हिंदी", "English"];
const CHARS = "ਅਆਇਈਉਊਏਐਓਔਕਖਗਘਙचछजझञटठडढणतथदधनपफबभमयरलवशष☆♦◇█▓░";

function scramble(from, to, progress) {
  const len = Math.max(from.length, to.length);
  let result = "";
  for (let i = 0; i < len; i++) {
    const p = Math.max(0, progress * len - i);
    if (p >= 1)       result += to[i] || "";
    else if (p > 0)   result += CHARS[Math.floor(Math.random() * CHARS.length)];
    else              result += from[i] || "";
  }
  return result;
}

/* ── Canvas particle burst ── */
function ParticleBurst({ trigger }) {
  const canvasRef = useRef(null);
  const particles = useRef([]);

  useEffect(() => {
    if (!trigger) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width = canvas.offsetWidth;
    const H = canvas.height = canvas.offsetHeight;
    const cx = W / 2, cy = H / 2;

    particles.current = Array.from({ length: 28 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      return {
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: 1.5 + Math.random() * 3,
      };
    });

    let rafId;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      particles.current = particles.current.filter(p => p.life > 0);
      particles.current.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(74,182,120,${p.life * 0.9})`;
        ctx.fill();
        p.x  += p.vx;
        p.y  += p.vy;
        p.vy += 0.08;
        p.life -= 0.038;
      });
      if (particles.current.length > 0) rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [trigger]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 2,
      }}
    />
  );
}

export default function Language() {
  const [display,    setDisplay]    = useState(WORDS[0]);
  const [langIdx,    setLangIdx]    = useState(0);
  const [burstKey,   setBurstKey]   = useState(0);
  const [glowActive, setGlowActive] = useState(false);
  const idxRef   = useRef(0);
  const frameRef = useRef(null);

  useEffect(() => {
    let t;
    const cycle = () => {
      const from = WORDS[idxRef.current];
      idxRef.current = (idxRef.current + 1) % WORDS.length;
      const to = WORDS[idxRef.current];

      setGlowActive(true);
      setBurstKey(k => k + 1);

      let start = null;
      const duration = 700;
      const anim = (ts) => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        setDisplay(scramble(from, to, p));
        if (p < 1) {
          frameRef.current = requestAnimationFrame(anim);
        } else {
          setDisplay(to);
          setLangIdx(idxRef.current);
          setTimeout(() => setGlowActive(false), 500);
          t = setTimeout(cycle, 1600);
        }
      };
      frameRef.current = requestAnimationFrame(anim);
    };
    t = setTimeout(cycle, 1600);
    return () => {
      clearTimeout(t);
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  return (
    <section
      id="language"
      style={{
        minHeight: "100vh",
        background: "#000",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "6rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Radial background glow */}
      <div style={{
        position: "absolute", inset: 0,
        background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(30,58,40,0.38) 0%, #000 70%)",
        pointerEvents: "none",
        transition: "opacity 0.5s",
      }} />

      {/* Word glow orb — pulses on morph */}
      <div style={{
        position: "absolute",
        top: "50%", left: "50%",
        transform: "translate(-50%,-50%)",
        width: glowActive ? 420 : 280,
        height: glowActive ? 200 : 120,
        borderRadius: "50%",
        background: "radial-gradient(ellipse at center, rgba(74,182,120,0.22) 0%, transparent 70%)",
        filter: "blur(40px)",
        transition: "width 0.4s ease, height 0.4s ease",
        pointerEvents: "none",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        style={{ textAlign: "center", zIndex: 1, position: "relative" }}
      >
        <span className="section-pill">Language</span>

        {/* Morphing word */}
        <div style={{ margin: "2rem 0 0.5rem", overflow: "visible", position: "relative" }}>
          <ParticleBurst trigger={burstKey} />
          <span
            className="morph-word"
            style={{
              fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
              textShadow: glowActive
                ? "0 0 80px rgba(74,182,120,0.8), 0 0 160px rgba(120,255,180,0.4)"
                : "0 0 40px rgba(74,182,120,0.35)",
              transition: "text-shadow 0.3s",
            }}
          >
            {display}
          </span>
        </div>

        {/* Language label cross-fade */}
        <div style={{ height: "1.4rem", marginBottom: "2rem", position: "relative" }}>
          {LANG_LABELS.map((l, i) => (
            <motion.span
              key={l}
              animate={{ opacity: i === langIdx ? 1 : 0, y: i === langIdx ? 0 : 6 }}
              transition={{ duration: 0.4 }}
              style={{
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                fontSize: "0.65rem",
                fontWeight: 700,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "rgba(74,182,120,0.7)",
                whiteSpace: "nowrap",
              }}
            >
              {l}
            </motion.span>
          ))}
        </div>

        <div className="green-line" />

        <h2 className="text-headline" style={{ marginBottom: "1.2rem", maxWidth: 700, margin: "0 auto 1.2rem" }}>
          Every farmer speaks differently.<br />
          Every farmer deserves to be<br />
          <span style={{ color: "#4AB678" }}>understood exactly as they are.</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", margin: "1.5rem auto 0" }}>
          Punjabi. Hindi. Hinglish.<br />All native, not translated.
        </p>
      </motion.div>
    </section>
  );
}
