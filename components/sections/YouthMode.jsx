"use client";
import { motion } from "framer-motion";

const BADGES = [
  { icon: "🌱", label: "Earn XP", sub: "Learn by doing" },
  { icon: "🛡", label: "Unlock Knowledge", sub: "Level up your farm" },
  { icon: "🚁", label: "Simulate Decisions", sub: "Real scenarios, safe practice" },
  { icon: "🏆", label: "Badges & Streaks", sub: "Stay consistent" },
];

export default function YouthMode() {
  return (
    <section
      id="youth-mode"
      style={{
        minHeight: "100vh",
        background: "#030a04",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "6rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Subtle top green glow */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: "60vw", height: "1px",
        background: "linear-gradient(90deg, transparent, #4AB678, transparent)",
        opacity: 0.4,
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9 }}
        style={{ textAlign: "center", marginBottom: "4rem" }}
      >
        <span className="section-pill">Youth Mode</span>
        <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
          Not everyone learns<br />
          <span style={{ color: "#4AB678" }}>the same way.</span>
        </h2>
        <p className="text-subhead" style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", margin: "0 auto" }}>
          Youth Mode makes agricultural science something<br />
          you actually want to open every day.
        </p>
      </motion.div>

      {/* Floating badges grid */}
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap", justifyContent: "center", maxWidth: 800 }}>
        {BADGES.map((b, i) => (
          <motion.div
            key={b.label}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: i * 0.12 }}
            animate={{ y: [0, -10, 0] }}
            // Note: can't use both whileInView and animate without conditional — animate runs independently
            className="youth-badge"
            style={{
              width: 170,
              animation: `float-badge ${2.8 + i * 0.4}s ease-in-out infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          >
            <span style={{ fontSize: "2.2rem" }}>{b.icon}</span>
            <div style={{ textAlign: "center" }}>
              <p style={{ color: "#fff", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.25rem" }}>{b.label}</p>
              <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem" }}>{b.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <style>{`
        @keyframes float-badge {
          0%,100% { transform: translateY(0); }
          50%      { transform: translateY(-12px); }
        }
      `}</style>
    </section>
  );
}
