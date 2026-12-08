/**
 * Website copy per language lives in ./locales/<code>.json. English is written in
 * index.html (so search engines and no-JS visitors get it); locales/en.json holds
 * the few English strings that only scripts use.
 *
 * Feature names follow the app's own translations (सत AI, फसल डॉक्टर, मंडी भाव,
 * ਸਤ AI, ਫ਼ਸਲ ਡਾਕਟਰ, ਮੰਡੀ ਭਾਅ …) so the site and the app read the same.
 */
import hi from './locales/hi.json';
import pa from './locales/pa.json';
import en from './locales/en.json';

export const EN_EXTRA = en;
export const STRINGS = { hi, pa };
