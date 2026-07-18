"use client";
import { motion } from "framer-motion";
import { WHATSAPP_LINK, PLAY_STORE_LINK, SITE_URL } from "@/lib/constants";

export default function CTAFooter() {
  return (
    <footer
      id="cta-footer"
      style={{
        background: "#000",
        borderTop: "1px solid rgba(74,182,120,0.12)",
        padding: "6rem 2rem 3rem",
      }}
    >
      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", marginBottom: "3rem" }}
      >
        <img
          src="/satvian-logo-v6.jpg"
          alt="Satvian"
          style={{ width: 72, height: 72, borderRadius: "50%", objectFit: "cover", margin: "0 auto 1.2rem", display: "block" }}
        />
        <p style={{ color: "#4AB678", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" }}>
          ਸੱਚ · SAT · सत
        </p>
      </motion.div>

      {/* Tagline */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.1 }}
        style={{
          textAlign: "center",
          fontSize: "clamp(1.8rem, 4vw, 3.5rem)",
          fontWeight: 200,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          marginBottom: "1rem",
          color: "#fff",
        }}
      >
        Real knowledge.<br />
        <span style={{ color: "#4AB678" }}>Real results.</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.2 }}
        style={{
          textAlign: "center",
          color: "rgba(255,255,255,0.4)",
          fontSize: "0.9rem",
          letterSpacing: "0.04em",
          marginBottom: "3rem",
          maxWidth: 480,
          margin: "0 auto 3rem",
        }}
      >
        Satellite intelligence. Certified data. Your language.<br />
        Built for the land that feeds us.
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.3 }}
        style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "4rem" }}
      >
        <a
          href={SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          data-hover
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: 4 }}>
            <path d="M8 1L15 8L8 15M1 8H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Try Satvian
        </a>

        <a
          href={WHATSAPP_LINK}
          className="btn-outline"
          data-hover
          data-status={WHATSAPP_LINK === "#" ? "pending" : "live"}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 1C4.134 1 1 4.134 1 8C1 9.263 1.36 10.44 1.978 11.44L1 15L4.644 14.044C5.616 14.637 6.767 15 8 15C11.866 15 15 11.866 15 8C15 4.134 11.866 1 8 1Z" stroke="currentColor" strokeWidth="1.2" fill="none"/>
          </svg>
          WhatsApp Us
        </a>

        {PLAY_STORE_LINK !== "#" && (
          <a href={PLAY_STORE_LINK} className="btn-outline" data-hover target="_blank" rel="noopener noreferrer">
            Google Play
          </a>
        )}
      </motion.div>

      {/* Divider */}
      <div style={{ width: "100%", maxWidth: 800, margin: "0 auto 3rem", height: 1, background: "rgba(74,182,120,0.1)" }} />

      {/* Footer nav */}
      <div style={{ display: "flex", justifyContent: "center", gap: "2rem", flexWrap: "wrap", marginBottom: "2rem" }}>
        {[
          { label: "About", href: "#hero" },
          { label: "Youth Mode", href: "#youth-mode" },
          { label: "For Developers", href: "#" },
          { label: "Contact", href: "#" },
          { label: "Instagram", href: "https://instagram.com", target: "_blank" },
        ].map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.target}
            rel={link.target ? "noopener noreferrer" : undefined}
            className="footer-link"
            data-hover
          >
            {link.label}
          </a>
        ))}
      </div>

      {/* Small print */}
      <p style={{
        textAlign: "center",
        color: "rgba(255,255,255,0.18)",
        fontSize: "0.72rem",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
      }}>
        PAU-certified · Built in Punjab, for Punjab · © {new Date().getFullYear()} Satvian
      </p>
    </footer>
  );
}
