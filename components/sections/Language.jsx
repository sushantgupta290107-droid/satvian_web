"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const WORDS = ["ਮਾਹੂ", "माहू", "Aphids"];
const CHARS = "ਅਆਇਈਉਊਏਐਓਔਕਖਗਘਙचछजझञटठडढणतथदधनपफबभमयरलवशष☆♦◇█▓░";

function scramble(from, to, progress) {
  const len = Math.max(from.length, to.length);
  let result = "";
  for (let i = 0; i < len; i++) {
    const p = Math.max(0, progress * len - i) / 1;
    if (p >= 1) {
      result += to[i] || "";
    } else if (p > 0) {
      result += CHARS[Math.floor(Math.random() * CHARS.length)];
    } else {
      result += from[i] || "";
    }
  }
  return result;
}

export default function Language() {
  const [display, setDisplay] = useState(WORDS[0]);
  const idxRef = useRef(0);
  const frameRef = useRef(null);

  useEffect(() => {
    let t;
    const cycle = () => {
      const from = WORDS[idxRef.current];
      idxRef.current = (idxRef.current + 1) % WORDS.length;
      const to = WORDS[idxRef.current];

      let start = null;
      const duration = 700;
      const anim = (ts) => {
        if (!start) start = ts;
        const p = Math.min((ts - start) / duration, 1);
        setDisplay(scramble(from, to, p));
        if (p < 1) frameRef.current = requestAnimationFrame(anim);
        else {
          setDisplay(to);
          t = setTimeout(cycle, 1400);
        }
      };
      frameRef.current = requestAnimationFrame(anim);
    };
    t = setTimeout(cycle, 1400);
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
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(30,58,40,0.35) 0%, #000 70%)",
        pointerEvents: "none",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        style={{ textAlign: "center", zIndex: 1 }}
      >
        <span className="section-pill">Language</span>

        {/* Morphing word */}
        <div style={{ margin: "2rem 0", overflow: "hidden" }}>
          <span
            className="morph-word"
            style={{ fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif" }}
          >
            {display}
          </span>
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
