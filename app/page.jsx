"use client";
import { useRef, useState, useEffect } from "react";
import dynamic from "next/dynamic";

// Sections
import MultiAgent   from "@/components/sections/MultiAgent";
import Language     from "@/components/sections/Language";
import YouthMode    from "@/components/sections/YouthMode";
import HumanMoment  from "@/components/sections/HumanMoment";
import CTAFooter    from "@/components/sections/CTAFooter";

// Heavy 3D sections — lazy loaded
const Loader        = dynamic(() => import("@/components/ui/Loader"),               { ssr: false });
const CustomCursor  = dynamic(() => import("@/components/ui/CustomCursor"),         { ssr: false });
const LenisProvider = dynamic(() => import("@/components/providers/LenisProvider"), { ssr: false });
const Hero          = dynamic(() => import("@/components/sections/Hero"),           { ssr: false });
const Descent       = dynamic(() => import("@/components/sections/Descent"),        { ssr: false });
const TheField      = dynamic(() => import("@/components/sections/TheField"),       { ssr: false });
const NDVISection   = dynamic(() => import("@/components/sections/NDVI"),           { ssr: false });
const DataFoundation= dynamic(() => import("@/components/sections/DataFoundation"), { ssr: false });

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const heroScrollRef = useRef(0);

  return (
    <>
      {/* Loader */}
      {!loaded && <Loader onDone={() => setLoaded(true)} />}

      {/* Film grain overlay */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Custom cursor (desktop only) */}
      <CustomCursor />

      {/* Main page — smooth scroll wrapper */}
      <LenisProvider>
        <main style={{ background: "#000", minHeight: "100vh" }}>
          {/* S1 — Hero */}
          <Hero scrollRef={heroScrollRef} />

          {/* S2 — Descent */}
          <Descent />

          {/* S3 — The Field */}
          <TheField />

          {/* S4 — How Satvian Thinks (multi-agent cards) */}
          <MultiAgent />

          {/* S5 — NDVI */}
          <NDVISection />

          {/* S6 — Language Morph */}
          <Language />

          {/* S7 — Data Foundation */}
          <DataFoundation />

          {/* S8 — Youth Mode */}
          <YouthMode />

          {/* S9 — The Human Moment */}
          <HumanMoment />

          {/* S10 — CTA / Footer */}
          <CTAFooter />
        </main>
      </LenisProvider>
    </>
  );
}
