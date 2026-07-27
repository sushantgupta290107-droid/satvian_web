"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";

// i18n
import { I18nProvider } from "@/components/providers/I18nProvider";

// Always-on sections (no 3D)
import MultiAgent    from "@/components/sections/MultiAgent";
import Language      from "@/components/sections/Language";
import YouthMode     from "@/components/sections/YouthMode";
import HumanMoment   from "@/components/sections/HumanMoment";
import CTAFooter     from "@/components/sections/CTAFooter";
import HowItWorks    from "@/components/sections/HowItWorks";
import DemoSection   from "@/components/sections/DemoSection";
import Testimonials  from "@/components/sections/Testimonials";

// Heavy / 3D sections — lazy loaded
const Loader         = dynamic(() => import("@/components/ui/Loader"),               { ssr: false });
const StickyNav      = dynamic(() => import("@/components/ui/StickyNav"),            { ssr: false });
const LenisProvider  = dynamic(() => import("@/components/providers/LenisProvider"), { ssr: false });
const Hero           = dynamic(() => import("@/components/sections/Hero"),           { ssr: false });
const Descent        = dynamic(() => import("@/components/sections/Descent"),        { ssr: false });
const TheField       = dynamic(() => import("@/components/sections/TheField"),       { ssr: false });
const NDVISection    = dynamic(() => import("@/components/sections/NDVI"),           { ssr: false });
const DataFoundation = dynamic(() => import("@/components/sections/DataFoundation"), { ssr: false });

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const heroScrollRef = useRef(0);

  return (
    <I18nProvider>
      {/* Loader */}
      {!loaded && <Loader onDone={() => setLoaded(true)} />}

      {/* Film grain overlay */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Sticky navigation (has lang toggle) */}
      <StickyNav />

      {/* Main page — smooth scroll wrapper */}
      <LenisProvider>
        <main style={{ background: "#000", minHeight: "100vh" }}>

          {/* S1 — Hero */}
          <Hero scrollRef={heroScrollRef} />

          {/* S2 — Descent: zooming into Punjab from orbit */}
          <Descent />

          {/* S3 — The Field: wheat wireframe */}
          <TheField />

          {/* S4 — How It Works: horizontal 3-step */}
          <HowItWorks />

          {/* S5 — How Satvian Thinks: 5 agent cards */}
          <MultiAgent />

          {/* S6 — Live Demo: WhatsApp-style chat */}
          <DemoSection />

          {/* S7 — NDVI: satellite field health */}
          <NDVISection />

          {/* S8 — Language Morph */}
          <Language />

          {/* S9 — Data Foundation: constellation */}
          <DataFoundation />

          {/* S10 — Testimonials: farmer quotes ticker */}
          <Testimonials />

          {/* S11 — Youth Mode */}
          <YouthMode />

          {/* S12 — The Human Moment */}
          <HumanMoment />

          {/* S13 — CTA / Footer */}
          <CTAFooter />

        </main>
      </LenisProvider>
    </I18nProvider>
  );
}
