"use client";
import { useEffect, useState } from "react";

export default function ScrollProgress() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: `${pct}%`,
        height: "2px",
        background: "linear-gradient(90deg, #4AB678, #78FFB4)",
        zIndex: 9999,
        pointerEvents: "none",
        boxShadow: "0 0 10px rgba(74,182,120,0.7)",
        transition: "width 0.05s linear",
      }}
    />
  );
}
