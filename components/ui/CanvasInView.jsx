"use client";
import { useRef, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";

/**
 * CanvasInView — wraps R3F Canvas and pauses the render loop
 * when the element is not visible in the viewport.
 * This ensures only ONE canvas is ever actively rendering at a time.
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
    <div ref={wrapRef} style={{ width: "100%", height: "100%", ...style }}>
      <Canvas
        {...canvasProps}
        frameloop={active ? "always" : "never"}
      >
        {children}
      </Canvas>
    </div>
  );
}
