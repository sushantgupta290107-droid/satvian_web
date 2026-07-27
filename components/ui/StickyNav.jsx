"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useI18n } from "@/components/providers/I18nProvider";

const LANG_OPTIONS = [
  { code: "en", label: "EN" },
  { code: "hi", label: "हि" },
  { code: "pa", label: "ਪੰ" },
];

/* ── Language pill toggle ── */
function LangToggle() {
  const { lang, setLang } = useI18n();
  const activeIdx = LANG_OPTIONS.findIndex((o) => o.code === lang);

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        background: "rgba(74,182,120,0.06)",
        border: "1px solid rgba(74,182,120,0.2)",
        borderRadius: 100,
        padding: "2px",
        position: "relative",
        gap: 0,
      }}
    >
      {/* Sliding active indicator */}
      <motion.div
        layoutId="lang-pill"
        animate={{ x: activeIdx * 38 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        style={{
          position: "absolute",
          left: 2,
          width: 36,
          height: "calc(100% - 4px)",
          borderRadius: 100,
          background: "linear-gradient(135deg, #4AB678, #78FFB4)",
          zIndex: 0,
        }}
      />
      {LANG_OPTIONS.map((opt) => (
        <button
          key={opt.code}
          onClick={() => setLang(opt.code)}
          style={{
            position: "relative",
            zIndex: 1,
            width: 36,
            height: 24,
            background: "none",
            border: "none",
            cursor: "pointer",
            fontSize: "0.62rem",
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: lang === opt.code ? "#000" : "rgba(255,255,255,0.45)",
            fontFamily: "var(--font-gurmukhi), var(--font-inter), sans-serif",
            transition: "color 0.2s",
            borderRadius: 100,
            padding: 0,
          }}
          aria-label={`Switch language to ${opt.code.toUpperCase()}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ── Animated hamburger ── */
function Hamburger({ open, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={open ? "Close menu" : "Open menu"}
      style={{
        background: "none", border: "none", cursor: "pointer",
        padding: "0.3rem", display: "flex", flexDirection: "column",
        gap: "5px", zIndex: 10001,
      }}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={
            open
              ? i === 0 ? { rotate: 45, y: 7, width: 22 }
              : i === 1 ? { opacity: 0, width: 0 }
              :           { rotate: -45, y: -7, width: 22 }
              : { rotate: 0, y: 0, opacity: 1, width: i === 1 ? 16 : 22 }
          }
          transition={{ duration: 0.25, ease: "easeInOut" }}
          style={{
            display: "block", height: "1.5px",
            background: open ? "#4AB678" : "rgba(255,255,255,0.7)",
            borderRadius: 2, transformOrigin: "left center",
          }}
        />
      ))}
    </button>
  );
}

export default function StickyNav() {
  const { t } = useI18n();
  const [visible, setVisible]   = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const NAV_LINKS = [
    { key: "nav.field",    href: "#the-field" },
    { key: "nav.how",      href: "#how-it-works" },
    { key: "nav.demo",     href: "#demo" },
    { key: "nav.language", href: "#language" },
    { key: "nav.youth",    href: "#youth-mode" },
  ];

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(y > window.innerHeight * 0.45);
      setScrolled(y > 40);
      if (y < window.innerHeight * 0.45) setMenuOpen(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLinkClick = () => setMenuOpen(false);

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.nav
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="satvian-nav"
            style={{ boxShadow: scrolled ? "0 4px 40px rgba(0,0,0,0.7)" : "none" }}
          >
            {/* Logo — real image */}
            <a href="#hero" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <img
                src="/satvian-logo-v6.jpg"
                alt="Satvian"
                style={{
                  width: 32, height: 32, borderRadius: "50%",
                  objectFit: "cover",
                  border: "1px solid rgba(74,182,120,0.4)",
                  boxShadow: "0 0 12px rgba(74,182,120,0.3)",
                }}
              />
              <span className="nav-logo-text">Satvian</span>
              <span style={{
                fontSize: "0.56rem", letterSpacing: "0.13em",
                color: "rgba(74,182,120,0.5)", fontWeight: 500,
                display: "var(--sub-display, inline)",
              }}>
                ਸੱਚ · SAT
              </span>
            </a>

            {/* Desktop nav links */}
            <ul className="nav-links">
              {NAV_LINKS.map((l, i) => (
                <motion.li
                  key={l.key}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.35 }}
                >
                  <a href={l.href}>{t(l.key)}</a>
                </motion.li>
              ))}
            </ul>

            {/* Desktop right: lang toggle + CTA + hamburger */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <div className="lang-toggle-wrap">
                <LangToggle />
              </div>
              <a
                href="#cta-footer"
                className="nav-cta-btn"
                style={{
                  fontSize: "0.66rem", fontWeight: 700,
                  letterSpacing: "0.14em", textTransform: "uppercase",
                  color: "#000",
                  background: "linear-gradient(135deg,#4AB678,#78FFB4)",
                  padding: "0.4rem 1rem", borderRadius: "4px",
                  textDecoration: "none", whiteSpace: "nowrap",
                }}
              >
                {t("nav.cta")}
              </a>
              <div className="hamburger-wrap">
                <Hamburger open={menuOpen} onClick={() => setMenuOpen((o) => !o)} />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Mobile fullscreen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            style={{
              position: "fixed", top: "56px", left: 0, right: 0,
              zIndex: 9998,
              background: "rgba(0,4,2,0.97)",
              backdropFilter: "blur(20px)",
              borderBottom: "1px solid rgba(74,182,120,0.18)",
              padding: "1.5rem 1.5rem 2rem",
              display: "flex", flexDirection: "column", gap: 0,
            }}
          >
            {/* Language toggle in mobile menu */}
            <div style={{ paddingBottom: "1.2rem", borderBottom: "1px solid rgba(74,182,120,0.08)", marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.7rem" }}>
              <span style={{ fontSize: "0.58rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)" }}>Language</span>
              <LangToggle />
            </div>

            {NAV_LINKS.map((l, i) => (
              <motion.a
                key={l.key}
                href={l.href}
                onClick={handleLinkClick}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                style={{
                  color: "rgba(255,255,255,0.75)", textDecoration: "none",
                  fontSize: "1.05rem", fontWeight: 300, letterSpacing: "0.08em",
                  padding: "0.9rem 0",
                  borderBottom: "1px solid rgba(74,182,120,0.08)", display: "block",
                }}
                onTouchStart={(e) => { e.currentTarget.style.color = "#4AB678"; }}
                onTouchEnd={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.75)"; }}
              >
                {t(l.key)}
              </motion.a>
            ))}

            <a
              href="#cta-footer"
              onClick={handleLinkClick}
              style={{
                marginTop: "1.5rem", display: "block", textAlign: "center",
                padding: "0.8rem",
                background: "linear-gradient(135deg,#4AB678,#78FFB4)",
                color: "#000", fontWeight: 700, fontSize: "0.8rem",
                letterSpacing: "0.14em", textTransform: "uppercase",
                borderRadius: "6px", textDecoration: "none",
              }}
            >
              {t("nav.cta")}
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CSS */}
      <style>{`
        .hamburger-wrap  { display: none; }
        .lang-toggle-wrap{ display: flex; }
        @media (max-width: 640px) {
          .hamburger-wrap   { display: flex; }
          .nav-cta-btn      { display: none; }
          .lang-toggle-wrap { display: none; }
        }
        @media (max-width: 380px) {
          .satvian-nav { --sub-display: none; }
        }
      `}</style>
    </>
  );
}
