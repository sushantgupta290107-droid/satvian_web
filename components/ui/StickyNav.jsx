"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { label: "The Field",   href: "#the-field" },
  { label: "How it works",href: "#how-it-works" },
  { label: "Demo",        href: "#demo" },
  { label: "Language",    href: "#language" },
  { label: "Youth",       href: "#youth-mode" },
];

/* ── Animated hamburger icon ── */
function Hamburger({ open, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label={open ? "Close menu" : "Open menu"}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        padding: "0.3rem",
        display: "flex",
        flexDirection: "column",
        gap: "5px",
        zIndex: 10001,
      }}
    >
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={
            open
              ? i === 0 ? { rotate: 45,  y: 7, width: 22 }
              : i === 1 ? { opacity: 0, width: 0 }
              :           { rotate: -45, y: -7, width: 22 }
              : { rotate: 0, y: 0, opacity: 1, width: i === 1 ? 16 : 22 }
          }
          transition={{ duration: 0.25, ease: "easeInOut" }}
          style={{
            display: "block",
            height: "1.5px",
            background: open ? "#4AB678" : "rgba(255,255,255,0.7)",
            borderRadius: 2,
            transformOrigin: "left center",
          }}
        />
      ))}
    </button>
  );
}

export default function StickyNav() {
  const [visible, setVisible]   = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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

  // Close on route click
  const handleLinkClick = () => setMenuOpen(false);

  return (
    <>
      <AnimatePresence>
        {visible && (
          <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.45 }}
            className="satvian-nav"
            style={{
              boxShadow: scrolled ? "0 4px 40px rgba(0,0,0,0.7)" : "none",
            }}
          >
            {/* ── Logo (always visible) ── */}
            <a href="#hero" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              {/* Geometric mark */}
              <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                <circle cx="11" cy="11" r="9.5" stroke="#4AB678" strokeWidth="1" />
                <circle cx="11" cy="11" r="5"   stroke="#4AB678" strokeWidth="0.8" strokeDasharray="3 3" />
                <circle cx="11" cy="11" r="2"   fill="#4AB678" />
                <line x1="11" y1="1.5" x2="11" y2="5"  stroke="#4AB678" strokeWidth="0.8" />
                <line x1="11" y1="17" x2="11" y2="20.5" stroke="#4AB678" strokeWidth="0.8" />
                <line x1="1.5" y1="11" x2="5"  y2="11"  stroke="#4AB678" strokeWidth="0.8" />
                <line x1="17" y1="11" x2="20.5" y2="11" stroke="#4AB678" strokeWidth="0.8" />
              </svg>
              <span className="nav-logo-text">Satvian</span>
              <span style={{
                fontSize: "0.56rem", letterSpacing: "0.13em",
                color: "rgba(74,182,120,0.5)", fontWeight: 500,
                /* hide on very small screens */
                display: "var(--sub-display, inline)",
              }}>
                ਸੱਚ · SAT
              </span>
            </a>

            {/* ── Desktop nav links ── */}
            <ul className="nav-links">
              {NAV_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href}>{l.label}</a>
                </li>
              ))}
            </ul>

            {/* ── Desktop CTA + Mobile hamburger ── */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <a
                href="#cta-footer"
                className="nav-cta-btn"
                style={{
                  fontSize: "0.66rem",
                  fontWeight: 700,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#000",
                  background: "linear-gradient(135deg,#4AB678,#78FFB4)",
                  padding: "0.4rem 1rem",
                  borderRadius: "4px",
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                }}
              >
                Try Satvian
              </a>

              {/* Hamburger — shown only on mobile via CSS */}
              <div className="hamburger-wrap">
                <Hamburger open={menuOpen} onClick={() => setMenuOpen(o => !o)} />
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ── Mobile fullscreen menu ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            style={{
              position: "fixed",
              top: "56px", left: 0, right: 0,
              zIndex: 9998,
              background: "rgba(0,4,2,0.97)",
              backdropFilter: "blur(20px)",
              borderBottom: "1px solid rgba(74,182,120,0.18)",
              padding: "1.5rem 1.5rem 2rem",
              display: "flex",
              flexDirection: "column",
              gap: "0",
            }}
          >
            {NAV_LINKS.map((l, i) => (
              <motion.a
                key={l.label}
                href={l.href}
                onClick={handleLinkClick}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                style={{
                  color: "rgba(255,255,255,0.75)",
                  textDecoration: "none",
                  fontSize: "1.05rem",
                  fontWeight: 300,
                  letterSpacing: "0.08em",
                  padding: "0.9rem 0",
                  borderBottom: "1px solid rgba(74,182,120,0.08)",
                  display: "block",
                }}
                onTouchStart={(e) => { e.currentTarget.style.color = "#4AB678"; }}
                onTouchEnd={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.75)"; }}
              >
                {l.label}
              </motion.a>
            ))}

            <a
              href="#cta-footer"
              onClick={handleLinkClick}
              style={{
                marginTop: "1.5rem",
                display: "block",
                textAlign: "center",
                padding: "0.8rem",
                background: "linear-gradient(135deg,#4AB678,#78FFB4)",
                color: "#000",
                fontWeight: 700,
                fontSize: "0.8rem",
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                borderRadius: "6px",
                textDecoration: "none",
              }}
            >
              Try Satvian
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-only CSS */}
      <style>{`
        .hamburger-wrap { display: none; }
        @media (max-width: 640px) {
          .hamburger-wrap { display: flex; }
          .nav-cta-btn    { display: none; }
        }
        @media (max-width: 380px) {
          .satvian-nav { --sub-display: none; }
        }
      `}</style>
    </>
  );
}
