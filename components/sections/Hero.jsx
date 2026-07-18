"use client";
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const HeroScene = dynamic(() => import("@/components/3d/HeroScene"), { ssr: false });

export default function Hero({ scrollRef }) {
  const [showText, setShowText] = useState(false);
  const [scrolledThrough, setScrolledThrough] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setShowText(true), 400);
    return () => clearTimeout(t);
  }, []);

  // Update scrollRef based on section scroll progress
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / rect.height));
      scrollRef.current = progress;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrollRef]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      style={{ position: "relative", height: "200vh" }}
    >
      {/* Sticky canvas wrapper */}
      <div style={{ position: "sticky", top: 0, height: "100vh", width: "100%" }}>
        <HeroScene
          scrollRef={scrollRef}
          onScrollThrough={() => setScrolledThrough(true)}
          showText={showText}
        />
        {/* White flash on scroll-through */}
        {scrolledThrough && (
          <motion.div
            initial={{ opacity: 0.8 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              position: "absolute", inset: 0,
              background: "#fff",
              pointerEvents: "none",
              zIndex: 50,
            }}
          />
        )}
      </div>
    </section>
  );
}
