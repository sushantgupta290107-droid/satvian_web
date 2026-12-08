import { STRINGS, EN_EXTRA } from './strings.js';

/** Languages the whole page can switch to (the globe shows all 23). */
export const PAGE_LANGS = ['en', 'hi', 'pa'];
const STORE_KEY = 'satvian.lang';
const BADGES = { en: '/badges/play-en.png', hi: '/badges/play-hi.png', pa: '/badges/play-pa.png' };

const en = { ...EN_EXTRA };
const listeners = new Set();
let current = 'en';
let textEls = [];
let attrEls = [];

/** English comes from the page itself. */
function collect() {
  textEls = [...document.querySelectorAll('[data-i18n]')];
  for (const el of textEls) {
    const key = el.dataset.i18n;
    if (!(key in en)) en[key] = el.textContent.replace(/\s+/g, ' ').trim();
  }
  attrEls = [];
  for (const el of document.querySelectorAll('[data-i18n-attr]')) {
    for (const pair of el.dataset.i18nAttr.split(';')) {
      const [attr, key] = pair.split(':').map((s) => s && s.trim());
      if (!attr || !key) continue;
      if (!(key in en)) en[key] = el.getAttribute(attr) || '';
      attrEls.push({ el, attr, key });
    }
  }
  en['doc.title'] = document.title;
}

export function t(key, lang = current) {
  const table = STRINGS[lang];
  return (table && table[key]) || en[key] || key;
}

export const getLang = () => current;
export const onLangChange = (fn) => listeners.add(fn);

export function setLang(lang, { save = true } = {}) {
  if (!PAGE_LANGS.includes(lang)) lang = 'en';
  current = lang;
  const root = document.documentElement;
  root.lang = lang;
  root.dataset.lang = lang;
  for (const el of textEls) {
    const v = t(el.dataset.i18n);
    if (el.textContent !== v) el.textContent = v;
  }
  for (const { el, attr, key } of attrEls) el.setAttribute(attr, t(key));
  document.title = t('doc.title');
  for (const img of document.querySelectorAll('[data-badge]')) img.src = BADGES[lang];
  for (const b of document.querySelectorAll('.lang-switch [data-lang]')) {
    b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }
  if (save) {
    try {
      localStorage.setItem(STORE_KEY, lang);
    } catch {
      /* private mode */
    }
  }
  for (const fn of listeners) fn(lang);
}

function detect() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && PAGE_LANGS.includes(q)) return q;
  try {
    const saved = localStorage.getItem(STORE_KEY);
    if (saved && PAGE_LANGS.includes(saved)) return saved;
  } catch {
    /* ignore */
  }
  for (const l of navigator.languages || [navigator.language]) {
    const base = String(l || '').toLowerCase().split('-')[0];
    if (PAGE_LANGS.includes(base)) return base;
  }
  return 'en';
}

export function initI18n() {
  collect();
  const lang = detect();
  if (lang !== 'en') setLang(lang, { save: false });
  document.querySelector('.lang-switch')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (b) setLang(b.dataset.lang);
  });
}
