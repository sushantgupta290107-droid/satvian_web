"use client";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LINES = [
  "ਸੱਚ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ",
  "सत्य लोड हो रहा है",
  "Loading truth",
];

/* ── Animated geometric logo mark (pure SVG — no image) ── */
function GeoMark({ progress }) {
  const R     = 46;    // outer ring radius
  const rMid  = 30;   // middle ring
  const rInner= 14;   // inner disc
  const circ  = 2 * Math.PI * R;
  const dash  = circ * (progress / 100);

  return (
    <svg
      width="140"
      height="140"
      viewBox="0 0 140 140"
      fill="none"
    >
      {/* Outer track (faint) */}
      <circle cx="70" cy="70" r={R}
        stroke="rgba(74,182,120,0.10)" strokeWidth="1"
      />

      {/* Outer progress arc */}
      <circle cx="70" cy="70" r={R}
        stroke="#4AB678"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        transform="rotate(-90 70 70)"
        style={{ transition: "stroke-dasharray 0.04s linear" }}
      />

      {/* Middle ring — counter-rotates */}
      <g style={{ transformOrigin: "70px 70px", animation: `spin-ccw ${3}s linear infinite` }}>
        <circle cx="70" cy="70" r={rMid}
          stroke="rgba(74,182,120,0.25)" strokeWidth="1" strokeDasharray="4 8"
        />
      </g>

      {/* Inner pulse disc */}
      <circle cx="70" cy="70" r={rInner}
        fill="rgba(74,182,120,0.06)"
        stroke="rgba(74,182,120,0.35)"
        strokeWidth="1"
      />

      {/* Cross-hair lines */}
      <line x1="70" y1={70 - rInner - 5} x2="70" y2={70 - rMid + 2}
        stroke="rgba(74,182,120,0.4)" strokeWidth="0.8" />
      <line x1="70" y1={70 + rInner + 5} x2="70" y2={70 + rMid - 2}
        stroke="rgba(74,182,120,0.4)" strokeWidth="0.8" />
      <line x1={70 - rInner - 5} y1="70" x2={70 - rMid + 2} y2="70"
        stroke="rgba(74,182,120,0.4)" strokeWidth="0.8" />
      <line x1={70 + rInner + 5} y1="70" x2={70 + rMid - 2} y2="70"
        stroke="rgba(74,182,120,0.4)" strokeWidth="0.8" />

      {/* Corner brackets (top-left / bottom-right) */}
      <path d="M46 54 L46 46 L54 46" stroke="rgba(74,182,120,0.5)" strokeWidth="1" strokeLinecap="round" />
      <path d="M94 86 L94 94 L86 94" stroke="rgba(74,182,120,0.5)" strokeWidth="1" strokeLinecap="round" />
      <path d="M86 46 L94 46 L94 54" stroke="rgba(74,182,120,0.25)" strokeWidth="0.8" strokeLinecap="round" />
      <path d="M54 94 L46 94 L46 86" stroke="rgba(74,182,120,0.25)" strokeWidth="0.8" strokeLinecap="round" />

      {/* SAT — trilingual centre */}
      <text
        x="70" y="74"
        textAnchor="middle"
        fontSize="8"
        fontWeight="700"
        letterSpacing="0.22em"
        fill="rgba(74,182,120,0.8)"
        fontFamily="'Inter', sans-serif"
      >
        SAT
      </text>
    </svg>
  );
}

/* ── Particle streak that falls upward ── */
function Streaks() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const cv  = canvasRef.current;
    const ctx = cv.getContext("2d");
    cv.width  = window.innerWidth;
    cv.height = window.innerHeight;

    const streaks = Array.from({ length: 30 }, () => ({
      x: Math.random() * cv.width,
      y: Math.random() * cv.height,
      len: 30 + Math.random() * 80,
      speed: 0.4 + Math.random() * 0.8,
      opacity: 0.04 + Math.random() * 0.08,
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
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x, s.y + s.len);
        ctx.stroke();
      });
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute", inset: 0,
        pointerEvents: "none", opacity: 0.7,
      }}
    />
  );
}

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [textIdx,  setTextIdx]  = useState(0);
  const [visible,  setVisible]  = useState(true);

  useEffect(() => {
    const textInterval = setInterval(() => {
      setTextIdx(i => (i + 1) % LINES.length);
    }, 820);

    let p = 0;
    const progInterval = setInterval(() => {
      p += 2;
      setProgress(Math.min(p, 100));
      if (p >= 100) clearInterval(progInterval);
    }, 46);

    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 800);
    }, 2600);

    return () => {
      clearInterval(textInterval);
      clearInterval(progInterval);
      clearTimeout(timer);
    };
  }, [onDone]);

  return (
    <>
      {/* Keyframe for the counter-rotating dashed ring */}
      <style>{`
        @keyframes spin-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
      `}</style>

      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.75, ease: "easeInOut" }}
            style={{
              position: "fixed", inset: 0, zIndex: 10000,
              background: "#000",
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              gap: "2.4rem",
              overflow: "hidden",
            }}
          >
            <Streaks />

            {/* Geo mark */}
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              <GeoMark progress={progress} />
            </motion.div>

            {/* Rotating text */}
            <div style={{ height: "1.4rem", overflow: "hidden", position: "relative" }}>
              <AnimatePresence mode="wait">
                <motion.p
                  key={textIdx}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.28 }}
                  style={{
                    color: "rgba(255,255,255,0.35)",
                    fontSize: "0.7rem",
                    letterSpacing: "0.22em",
                    textTransform: "uppercase",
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
              animate={{ opacity: 0.25 }}
              style={{
                position: "absolute", bottom: "3rem",
                fontSize: "0.65rem", fontWeight: 700,
                letterSpacing: "0.16em",
                color: "#4AB678",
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
