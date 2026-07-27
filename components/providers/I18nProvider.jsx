"use client";
import { createContext, useContext, useState, useEffect } from "react";
import { translations } from "@/lib/translations";

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState("en");

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem("satvian-lang");
      if (stored && ["en", "hi", "pa"].includes(stored)) {
        setLangState(stored);
      }
    } catch {}
  }, []);

  const setLang = (l) => {
    setLangState(l);
    try { localStorage.setItem("satvian-lang", l); } catch {}
  };

  const t = (key) => translations[lang]?.[key] ?? translations.en?.[key] ?? key;

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
