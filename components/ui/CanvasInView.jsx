"use client";
import { useRef, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";

/**
 * CanvasInView — pauses R3F render loop when off-screen.
 * IMPORTANT: The wrapper div uses pointer-events:none so touch
 * scrolling is never blocked on mobile. The canvas itself gets
 * touch-action:pan-y via globals.css so vertical swipe scrolls
 * the page correctly.
 */
export default function CanvasInView({ children, rootMargin = "150px", style, ...canvasProps }) {
  const wrapRef = useRef(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin }
    );
    if (wrapRef.current) obs.observe(wrapRef.current);
    return () => obs.disconnect();
  }, [rootMargin]);

  return (
    <div
      ref={wrapRef}
      style={{
        width: "100%",
        height: "100%",
        /* Do NOT block pointer events at the wrapper level.
           This lets touch-scroll propagate to the page. */
        ...style,
      }}
    >
      <Canvas
        {...canvasProps}
        frameloop={active ? "always" : "never"}
        style={{
          ...canvasProps.style,
          /* pan-y lets vertical touch scroll pass through the canvas */
          touchAction: "pan-y",
        }}
      >
        {children}
      </Canvas>
    </div>
  );
}
