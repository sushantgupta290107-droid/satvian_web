"use client";
import { motion } from "framer-motion";
import { WHATSAPP_LINK, PLAY_STORE_LINK, SITE_URL } from "@/lib/constants";
import { useI18n } from "@/components/providers/I18nProvider";

const SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="12" cy="12" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
      </svg>
    ),
  },
  {
    label: "X / Twitter",
    href: "https://x.com",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M4 4L20 20M20 4L4 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "WhatsApp",
    href: WHATSAPP_LINK,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
        <path d="M12 2C6.477 2 2 6.477 2 12C2 13.89 2.525 15.66 3.438 17.168L2 22L6.938 20.586C8.393 21.484 10.134 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2Z"
          stroke="currentColor" strokeWidth="1.5" fill="none"/>
      </svg>
    ),
  },
];

export default function CTAFooter() {
  const { t } = useI18n();

  const STATS = [
    { num: "13,000+", label: t("cta.stat.dp") },
    { num: "3",       label: t("cta.stat.lang") },
    { num: "< 3s",    label: t("cta.stat.res") },
  ];

  return (
    <footer
      id="cta-footer"
      style={{
        background: "#000",
        position: "relative",
        overflow: "hidden",
        padding: "7rem 2rem 3rem",
      }}
    >
      {/* Sweeping top border */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.4, ease: "easeInOut" }}
        style={{
          position: "absolute", top: 0, left: 0, right: 0,
          height: "1px",
          background: "linear-gradient(90deg, transparent, #4AB678 30%, #78FFB4 70%, transparent)",
          transformOrigin: "left",
        }}
      />

      {/* Large ambient green glow */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          bottom: "-5%", left: "50%",
          transform: "translateX(-50%)",
          width: "70vw", height: "280px",
          borderRadius: "50%",
          background: "radial-gradient(ellipse at center, rgba(74,182,120,0.12) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />

      {/* Logo */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
        style={{ textAlign: "center", marginBottom: "2.5rem" }}
      >
        <motion.img
          src="/satvian-logo-v6.jpg"
          alt="Satvian"
          whileHover={{ scale: 1.08 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          style={{
            width: 88, height: 88, borderRadius: "50%",
            objectFit: "cover", margin: "0 auto 1.2rem", display: "block",
            border: "1.5px solid rgba(74,182,120,0.45)",
            boxShadow: "0 0 0 6px rgba(74,182,120,0.06), 0 0 40px rgba(74,182,120,0.3)",
          }}
        />
        <p style={{ color: "#4AB678", fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.22em", textTransform: "uppercase" }}>
          ਸੱਚ · SAT · सत
        </p>
      </motion.div>

      {/* Stats row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: 0.05 }}
        className="stats-row"
        style={{ marginBottom: "3.5rem" }}
      >
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            className="stat-item"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.08 }}
          >
            <span className="stat-num">{s.num}</span>
            <span className="stat-label">{s.label}</span>
          </motion.div>
        ))}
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
        {t("cta.h2.line1")}<br />
        <span style={{ color: "#4AB678" }}>{t("cta.h2.line2")}</span>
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
          maxWidth: 480,
          margin: "0 auto 3rem",
        }}
      >
        {t("cta.sub")}
      </motion.p>

      {/* CTA Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.3 }}
        style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap", marginBottom: "4rem", padding: "0 1rem" }}
      >
        <a href={SITE_URL} target="_blank" rel="noopener noreferrer" className="btn-primary" data-hover>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: 4 }}>
            <path d="M8 1L15 8L8 15M1 8H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Try Satvian
        </a>

        <a href={WHATSAPP_LINK} className="btn-outline" data-hover>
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

      {/* Footer nav + socials */}
      <div style={{ display: "flex", justifyContent: "center", gap: "2rem", flexWrap: "wrap", marginBottom: "1.5rem", alignItems: "center" }}>
        {[
          { label: "About",         href: "#hero" },
          { label: "Youth Mode",    href: "#youth-mode" },
          { label: "For Developers",href: "#" },
          { label: "Contact",       href: "#" },
        ].map((link) => (
          <a key={link.label} href={link.href} className="footer-link" data-hover>
            {link.label}
          </a>
        ))}

        {/* Social icons */}
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginLeft: "0.5rem" }}>
          {SOCIALS.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              style={{
                color: "rgba(255,255,255,0.35)",
                display: "flex",
                alignItems: "center",
                transition: "color 0.2s, transform 0.2s",
              }}
              onMouseEnter={(e) => { e.currentTarget.style.color = "#4AB678"; e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={(e) => { e.currentTarget.style.color = "rgba(255,255,255,0.35)"; e.currentTarget.style.transform = ""; }}
            >
              {s.icon}
            </a>
          ))}
        </div>
      </div>

      {/* Small print */}
      <p style={{
        textAlign: "center",
        color: "rgba(255,255,255,0.16)",
        fontSize: "0.7rem",
        letterSpacing: "0.1em",
        textTransform: "uppercase",
      }}>
        Built in Punjab, for Punjab · © {new Date().getFullYear()} Satvian
      </p>
    </footer>
  );
}
