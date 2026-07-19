"use client";
import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";

const FieldScene = dynamic(() => import("@/components/3d/FieldScene"), { ssr: false });

export default function TheField() {
  return (
    <section
      id="the-field"
      style={{ position: "relative", height: "150vh" }}
    >
      <div style={{ position: "sticky", top: 0, height: "100vh", width: "100%", touchAction: "pan-y" }}>
        <FieldScene showPhone wireframe />
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "flex-end",
          paddingBottom: "12vh",
          pointerEvents: "none",
        }}>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 1.0 }}
            style={{ textAlign: "center" }}
          >
            <span className="section-pill">The Field</span>
            <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
              This is where<br />
              <span style={{ color: "#4AB678" }}>Satvian lives.</span>
            </h2>
            <p className="text-subhead" style={{ color: "rgba(255,255,255,0.6)", margin: "0 auto", textAlign: "center" }}>
              In the field. In the language.<br />
              In the moment a farmer needs an answer.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
