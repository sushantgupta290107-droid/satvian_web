"use client";
import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";

const DescentScene = dynamic(() => import("@/components/3d/DescentScene"), { ssr: false });

export default function Descent() {
  const scrollRef = useRef(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const onScroll = () => {
      const rect = section.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / (rect.height - window.innerHeight)));
      scrollRef.current = progress;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="descent"
      style={{ position: "relative", height: "300vh" }}
    >
      <div style={{ position: "sticky", top: 0, height: "100vh", width: "100%" }}>
        <DescentScene scrollProgress={scrollRef} />
      </div>
    </section>
  );
}
