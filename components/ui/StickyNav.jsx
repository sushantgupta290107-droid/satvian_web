"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const NAV_LINKS = [
  { label: "The Field",  href: "#the-field" },
  { label: "Satellite",  href: "#ndvi" },
  { label: "Language",   href: "#language" },
  { label: "Data",       href: "#data-foundation" },
  { label: "Youth",      href: "#youth-mode" },
];

export default function StickyNav() {
  const [visible, setVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const heroH = window.innerHeight;
      setVisible(y > heroH * 0.55);
      setScrolled(y > 40);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="satvian-nav"
          style={{
            boxShadow: scrolled ? "0 4px 40px rgba(0,0,0,0.7)" : "none",
          }}
        >
          {/* Logo */}
          <a href="#hero" style={{ textDecoration: "none" }}>
            <span className="nav-logo-text">Satvian</span>
            <span style={{
              marginLeft: "0.6rem",
              fontSize: "0.58rem",
              letterSpacing: "0.14em",
              color: "rgba(74,182,120,0.55)",
              fontWeight: 500,
            }}>
              ਸੱਚ · SAT · सत
            </span>
          </a>

          {/* Nav links — hidden on mobile */}
          <ul className="nav-links" style={{ display: "flex" }}>
            {NAV_LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>

          {/* CTA */}
          <a
            href="#cta-footer"
            data-hover
            style={{
              fontSize: "0.68rem",
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#000",
              background: "linear-gradient(135deg,#4AB678,#78FFB4)",
              padding: "0.4rem 1.1rem",
              borderRadius: "4px",
              textDecoration: "none",
              transition: "opacity 0.2s, transform 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.85")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}
          >
            Try Satvian
          </a>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
