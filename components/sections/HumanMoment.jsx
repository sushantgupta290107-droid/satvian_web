"use client";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

const WORDS_SPLIT = "Technology should serve the land. Not the other way around.".split(" ");

/* ── Multi-orb parallax glows ── */
function GlowOrbs({ scrollYProgress }) {
  const y1 = useTransform(scrollYProgress, [0, 1], [0,  -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0,   40]);
  const y3 = useTransform(scrollYProgress, [0, 1], [0,  -30]);

  return (
    <>
      {/* Orb 1 — large central green */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "12%", left: "50%",
          width: 480, height: 180,
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(74,182,120,0.16) 0%, transparent 70%)",
          filter: "blur(50px)",
          pointerEvents: "none",
          y: y1,
          x: "-50%",
        }}
      />
      {/* Orb 2 — small left highlight */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "35%", left: "18%",
          width: 200, height: 200,
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(120,255,180,0.07) 0%, transparent 70%)",
          filter: "blur(40px)",
          pointerEvents: "none",
          y: y2,
        }}
      />
      {/* Orb 3 — small right amber */}
      <motion.div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "55%", right: "15%",
          width: 160, height: 160,
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(182,148,74,0.08) 0%, transparent 70%)",
          filter: "blur(36px)",
          pointerEvents: "none",
          y: y3,
        }}
      />
    </>
  );
}

export default function HumanMoment() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "end start"] });

  return (
    <section
      id="human-moment"
      ref={sectionRef}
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
      <GlowOrbs scrollYProgress={scrollYProgress} />

      {/* Animated horizontal rule before text */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 1.0 }}
        style={{
          width: 64,
          height: 1,
          background: "linear-gradient(90deg, transparent, #4AB678, #78FFB4, transparent)",
          marginBottom: "3rem",
          transformOrigin: "left",
          zIndex: 1,
        }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: "center", maxWidth: 720, zIndex: 1 }}
      >
        {/* Word-by-word reveal */}
        <h2
          style={{
            fontSize: "clamp(2rem, 4.5vw, 4.2rem)",
            fontWeight: 200,
            lineHeight: 1.2,
            letterSpacing: "0.06em",
            marginBottom: "3rem",
            color: "#fff",
          }}
        >
          {WORDS_SPLIT.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: i * 0.07 }}
              style={{ display: "inline-block", marginRight: "0.28em" }}
            >
              {word}
            </motion.span>
          ))}
        </h2>

        {/* Divider */}
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.0, delay: 0.8 }}
          style={{
            width: 52,
            height: 1,
            background: "linear-gradient(90deg, transparent, #4AB678, transparent)",
            margin: "0 auto 2.5rem",
            transformOrigin: "left",
          }}
        />

        {/* Pitch */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 1.1 }}
          style={{
            fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
            fontWeight: 300,
            lineHeight: 1.8,
            color: "rgba(255,255,255,0.5)",
            letterSpacing: "0.03em",
            maxWidth: 580,
            margin: "0 auto",
          }}
        >
          Satvian tells a Punjab farmer what to spray,
          when to spray it, and what price he'll get —
          in his own language, in seconds.
        </motion.p>

        {/* Attribution */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 1.5 }}
          style={{
            marginTop: "2.5rem",
            fontSize: "0.62rem",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: "rgba(74,182,120,0.45)",
          }}
        >
          Real farmers · Real answers · Real time
        </motion.p>
      </motion.div>
    </section>
  );
}
