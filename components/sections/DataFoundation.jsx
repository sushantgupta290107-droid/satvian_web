"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { VERIFIED_DATA_POINTS } from "@/lib/constants";

const ConstellationScene = dynamic(() => import("@/components/3d/ConstellationScene"), { ssr: false });

function Counter({ target, trigger }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!trigger) return;
    let start = 0;
    const duration = 2200;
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
  const ref = useRef(null);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setTriggered(true); },
      { threshold: 0.35 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="data-foundation"
      ref={ref}
      style={{
        position: "relative",
        height: "150vh",
        background: "#000",
      }}
    >
      <div style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>
        <ConstellationScene />

        {/* Overlay */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "flex-end",
          paddingBottom: "10vh",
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
            <div style={{ marginBottom: "0.5rem" }}>
              <Counter target={VERIFIED_DATA_POINTS} trigger={triggered} />
            </div>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.75rem", letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: "1rem" }}>
              certified data points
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
