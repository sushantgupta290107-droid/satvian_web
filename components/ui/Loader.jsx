"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LINES = [
  "ਸੱਚ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ",
  "सत्य लोड हो रहा है",
  "Loading truth",
];

/* ── Particle streaks ── */
function Streaks() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv.getContext("2d");
    cv.width  = window.innerWidth;
    cv.height = window.innerHeight;
    const streaks = Array.from({ length: 40 }, () => ({
      x: Math.random() * cv.width,
      y: Math.random() * cv.height,
      len: 40 + Math.random() * 100,
      speed: 0.5 + Math.random() * 1.0,
      opacity: 0.04 + Math.random() * 0.09,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      streaks.forEach(s => {
        s.y -= s.speed;
        if (s.y + s.len < 0) s.y = cv.height + s.len;
        const g = ctx.createLinearGradient(s.x, s.y, s.x, s.y + s.len);
        g.addColorStop(0, `rgba(74,182,120,0)`);
        g.addColorStop(1, `rgba(74,182,120,${s.opacity})`);
        ctx.strokeStyle = g;
        ctx.lineWidth   = 0.8;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x, s.y + s.len); ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={canvasRef} aria-hidden="true" style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: 0.7 }} />;
}

/* ── Orbit ring around logo ── */
function OrbitRing({ progress }) {
  const R = 52;
  const circ = 2 * Math.PI * R;
  const dash  = circ * (progress / 100);
  return (
    <svg width="160" height="160" viewBox="0 0 160 160" fill="none" style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
      {/* Track */}
      <circle cx="80" cy="80" r={R} stroke="rgba(74,182,120,0.10)" strokeWidth="1" />
      {/* Progress arc */}
      <circle cx="80" cy="80" r={R}
        stroke="#4AB678" strokeWidth="1.5" strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        transform="rotate(-90 80 80)"
        style={{ transition: "stroke-dasharray 0.04s linear" }}
      />
      {/* Dashed middle ring — counter-rotates */}
      <g style={{ transformOrigin: "80px 80px", animation: "spin-ccw 3s linear infinite" }}>
        <circle cx="80" cy="80" r="34" stroke="rgba(74,182,120,0.22)" strokeWidth="1" strokeDasharray="4 8" />
      </g>
      {/* Corner brackets */}
      <path d="M52 62 L52 52 L62 52" stroke="rgba(74,182,120,0.55)" strokeWidth="1" strokeLinecap="round" />
      <path d="M108 98 L108 108 L98 108" stroke="rgba(74,182,120,0.55)" strokeWidth="1" strokeLinecap="round" />
      <path d="M98 52 L108 52 L108 62" stroke="rgba(74,182,120,0.22)" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M62 108 L52 108 L52 98" stroke="rgba(74,182,120,0.22)" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [textIdx,  setTextIdx]  = useState(0);
  const [phase,    setPhase]    = useState("in"); // "in" | "out"

  useEffect(() => {
    const textInterval = setInterval(() => setTextIdx(i => (i + 1) % LINES.length), 820);
    let p = 0;
    const progInterval = setInterval(() => {
      p += 2;
      setProgress(Math.min(p, 100));
      if (p >= 100) clearInterval(progInterval);
    }, 46);
    const timer = setTimeout(() => {
      setPhase("out");
      setTimeout(onDone, 900);
    }, 2600);
    return () => { clearInterval(textInterval); clearInterval(progInterval); clearTimeout(timer); };
  }, [onDone]);

  return (
    <>
      <style>{`
        @keyframes spin-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
      `}</style>

      <AnimatePresence>
        {phase === "in" && (
          <motion.div
            key="loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: "easeInOut" }}
            style={{
              position: "fixed", inset: 0, zIndex: 10000,
              background: "#000",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: "2.4rem", overflow: "hidden",
            }}
          >
            <Streaks />

            {/* Logo + orbit rings */}
            <motion.div
              initial={{ opacity: 0, scale: 0.75 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
              style={{ position: "relative", width: 160, height: 160, display: "flex", alignItems: "center", justifyContent: "center" }}
            >
              <OrbitRing progress={progress} />
              {/* Real logo */}
              <img
                src="/satvian-logo-v6.jpg"
                alt="Satvian"
                style={{
                  width: 64, height: 64,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "1.5px solid rgba(74,182,120,0.5)",
                  boxShadow: "0 0 32px rgba(74,182,120,0.35), 0 0 80px rgba(74,182,120,0.12)",
                  position: "relative", zIndex: 2,
                }}
              />
            </motion.div>

            {/* Rotating text */}
            <div style={{ height: "1.4rem", overflow: "hidden" }}>
              <AnimatePresence mode="wait">
                <motion.p
                  key={textIdx}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28 }}
                  style={{
                    color: "rgba(255,255,255,0.35)", fontSize: "0.7rem",
                    letterSpacing: "0.22em", textTransform: "uppercase",
                    textAlign: "center",
                    fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
                    whiteSpace: "nowrap",
                  }}
                >
                  {LINES[textIdx]}
                </motion.p>
              </AnimatePresence>
            </div>

            {/* % counter */}
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.28 }}
              style={{
                position: "absolute", bottom: "3rem",
                fontSize: "0.65rem", fontWeight: 700,
                letterSpacing: "0.16em", color: "#4AB678",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {String(progress).padStart(3, " ")}%
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
