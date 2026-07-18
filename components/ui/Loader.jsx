"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LOADING_TEXTS = [
  "ਸੱਚ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ",
  "सत्य लोड हो रहा है",
  "Loading truth",
];

export default function Loader({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [textIdx, setTextIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Rotate loading text every 830ms
    const textInterval = setInterval(() => {
      setTextIdx((i) => (i + 1) % LOADING_TEXTS.length);
    }, 830);

    // Animate progress ring 0→100 over 2.3s
    let p = 0;
    const progInterval = setInterval(() => {
      p += 2;
      setProgress(Math.min(p, 100));
      if (p >= 100) clearInterval(progInterval);
    }, 46);

    // Minimum 2.5s then fade out
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 700);
    }, 2500);

    return () => {
      clearInterval(textInterval);
      clearInterval(progInterval);
      clearTimeout(timer);
    };
  }, [onDone]);

  // SVG progress ring
  const R = 52;
  const circumference = 2 * Math.PI * R;
  const dashOffset = circumference * (1 - progress / 100);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          style={{
            position: "fixed", inset: 0, zIndex: 10000,
            background: "#000",
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            gap: "2rem",
          }}
        >
          {/* Logo + progress ring */}
          <div style={{ position: "relative", width: 140, height: 140 }}>
            <svg
              width="140" height="140"
              style={{ position: "absolute", top: 0, left: 0 }}
              viewBox="0 0 140 140"
            >
              {/* Background track */}
              <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(74,182,120,0.12)" strokeWidth="1.5" />
              {/* Progress arc */}
              <circle
                cx="70" cy="70" r={R}
                fill="none"
                stroke="#4AB678"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 70 70)"
                style={{ transition: "stroke-dashoffset 0.05s linear" }}
              />
            </svg>
            {/* Logo image centered */}
            <img
              src="/satvian-logo-v6.jpg"
              alt="Satvian"
              style={{
                position: "absolute",
                top: "50%", left: "50%",
                transform: "translate(-50%,-50%)",
                width: 88, height: 88,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
          </div>

          {/* Rotating text */}
          <div style={{ height: "1.6rem", overflow: "hidden", position: "relative" }}>
            <AnimatePresence mode="wait">
              <motion.p
                key={textIdx}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                style={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: "0.75rem",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  textAlign: "center",
                  fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
                }}
              >
                {LOADING_TEXTS[textIdx]}
              </motion.p>
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
