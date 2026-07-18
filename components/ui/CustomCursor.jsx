"use client";
import { useEffect, useRef } from "react";

export default function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    let mx = 0, my = 0, cx = 0, cy = 0;

    const onMove = (e) => { mx = e.clientX; my = e.clientY; };
    window.addEventListener("mousemove", onMove);

    let raf;
    const tick = () => {
      cx += (mx - cx) * 0.12;
      cy += (my - cy) * 0.12;
      ring.style.transform = `translate(${cx - 16}px,${cy - 16}px)`;
      dot.style.transform = `translate(${mx - 3}px,${my - 3}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const hIn = () => ring.classList.add("cursor-hover");
    const hOut = () => ring.classList.remove("cursor-hover");
    const bind = () => {
      document.querySelectorAll("a,button,[data-hover]").forEach(el => {
        el.addEventListener("mouseenter", hIn);
        el.addEventListener("mouseleave", hOut);
      });
    };
    bind();
    const obs = new MutationObserver(bind);
    obs.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      obs.disconnect();
    };
  }, []);

  return (
    <>
      <div
        ref={ringRef}
        style={{
          position: "fixed", top: 0, left: 0, zIndex: 9999,
          width: 32, height: 32, borderRadius: "50%",
          border: "2px solid #4AB678",
          pointerEvents: "none",
          transition: "width 0.15s, height 0.15s, background-color 0.15s",
          willChange: "transform",
        }}
        aria-hidden="true"
      />
      <div
        ref={dotRef}
        style={{
          position: "fixed", top: 0, left: 0, zIndex: 9999,
          width: 6, height: 6, borderRadius: "50%",
          background: "#4AB678",
          pointerEvents: "none",
          willChange: "transform",
        }}
        aria-hidden="true"
      />
      <style>{`
        body { cursor: none; }
        .cursor-hover { width: 52px !important; height: 52px !important; background: rgba(74,182,120,0.22) !important; border-color: #78FFB4 !important; }
        @media (pointer: coarse) { body { cursor: auto; } }
      `}</style>
    </>
  );
}
