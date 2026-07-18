"use client";
import { motion } from "framer-motion";

const WORDS_SPLIT = "Technology should serve the land. Not the other way around.".split(" ");

export default function HumanMoment() {
  return (
    <section
      id="human-moment"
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
      {/* Single soft green glow — low in frame */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "8%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "320px",
          height: "120px",
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(74,182,120,0.18) 0%, transparent 70%)",
          filter: "blur(30px)",
          pointerEvents: "none",
        }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: "center", maxWidth: 700, zIndex: 1 }}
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
              transition={{ duration: 0.7, delay: i * 0.075 }}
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
            width: 48,
            height: 1,
            background: "#4AB678",
            margin: "0 auto 2.5rem",
            transformOrigin: "left",
          }}
        />

        {/* One-line pitch */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 1.2 }}
          style={{
            fontSize: "clamp(1rem, 1.6vw, 1.25rem)",
            fontWeight: 300,
            lineHeight: 1.75,
            color: "rgba(255,255,255,0.5)",
            letterSpacing: "0.03em",
            maxWidth: 560,
            margin: "0 auto",
          }}
        >
          Satvian tells a Punjab farmer what to spray,
          when to spray it, and what price he'll get —
          in his own language, in seconds.
        </motion.p>
      </motion.div>
    </section>
  );
}
