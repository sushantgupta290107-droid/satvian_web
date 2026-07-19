"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { VERIFIED_DATA_POINTS } from "@/lib/constants";

const ConstellationScene = dynamic(() => import("@/components/3d/ConstellationScene"), { ssr: false });

/* ── Animated radial progress ring ── */
function RadialRing({ progress }) {
  const size  = 220;
  const stroke = 2.5;
  const r     = (size - stroke) / 2;
  const circ  = 2 * Math.PI * r;
  const dash  = circ * progress;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%) rotate(-90deg)", pointerEvents: "none" }}
    >
      {/* Track */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke="rgba(74,182,120,0.1)"
        strokeWidth={stroke}
      />
      {/* Progress arc */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ}`}
        style={{ transition: "stroke-dasharray 0.06s linear", filter: "drop-shadow(0 0 6px rgba(74,182,120,0.7))" }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#4AB678" />
          <stop offset="100%" stopColor="#78FFB4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function Counter({ target, trigger }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let start = 0;
    const duration = 2400;
    const step = target / (duration / 16);
    const interval = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(interval);
  }, [trigger, target]);

  return (
    <span className="counter-num">
      {count.toLocaleString("en-IN")}+
    </span>
  );
}

export default function DataFoundation() {
  const [triggered, setTriggered] = useState(false);
  const [ringProgress, setRingProgress] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setTriggered(true); },
      { threshold: 0.35 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  // Animate ring progress when triggered
  useEffect(() => {
    if (!triggered) return;
    let p = 0;
    const iv = setInterval(() => {
      p = Math.min(p + 0.012, 0.87);
      setRingProgress(p);
      if (p >= 0.87) clearInterval(iv);
    }, 20);
    return () => clearInterval(iv);
  }, [triggered]);

  return (
    <section
      id="data-foundation"
      ref={ref}
      style={{ position: "relative", height: "150vh", background: "#000" }}
    >
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>
        <ConstellationScene />

        {/* Overlay */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "flex-end",
          paddingBottom: "9vh",
          pointerEvents: "none",
        }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9 }}
            style={{ textAlign: "center" }}
          >
            <span className="section-pill">Data Foundation</span>

            {/* Counter with radial ring */}
            <div style={{ position: "relative", display: "inline-block", marginBottom: "0.4rem" }}>
              <RadialRing progress={ringProgress} />
              <Counter target={VERIFIED_DATA_POINTS} trigger={triggered} />
            </div>

            <p style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: "0.72rem",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              marginBottom: "0.4rem",
            }}>
              certified data points
            </p>

            <p style={{
              color: "rgba(74,182,120,0.5)",
              fontSize: "0.62rem",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              marginBottom: "1.2rem",
            }}>
              Verified by 7 leading Indian institutions
            </p>

            <h2 className="text-headline" style={{ marginBottom: "1rem", fontSize: "clamp(1.6rem,3.5vw,3rem)" }}>
              Not the internet.<br />
              <span style={{ color: "#4AB678" }}>Verified agricultural science.</span>
            </h2>
            <p className="text-body" style={{ color: "rgba(255,255,255,0.4)", textAlign: "center", margin: "0 auto" }}>
              PAU · ICAR · NIPHM · HAU · CSSRI · TNAU · GADVASU
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
