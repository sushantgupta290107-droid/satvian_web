"use client";
import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

const FieldScene = dynamic(() => import("@/components/3d/FieldScene"), { ssr: false });

export default function TheField() {
  const { t } = useI18n();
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
            <span className="section-pill">{t("field.pill")}</span>
            <h2 className="text-headline" style={{ marginBottom: "1rem" }}>
              {t("field.h2.line1")}<br />
              <span style={{ color: "#4AB678" }}>{t("field.h2.line2")}</span>
            </h2>
            <p className="text-subhead" style={{ color: "rgba(255,255,255,0.6)", margin: "0 auto", textAlign: "center" }}>
              {t("field.sub").split("\n").map((line, i) => (
                <span key={i}>{line}{i === 0 && <br />}</span>
              ))}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
