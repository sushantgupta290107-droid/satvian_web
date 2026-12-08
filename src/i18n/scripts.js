/** Which web font draws each language's script, so text can be loaded before it is shown. */
const FAMILY = {
  en: 'Anek Latin',
  hi: 'Anek Devanagari',
  mr: 'Anek Devanagari',
  ne: 'Anek Devanagari',
  kok: 'Anek Devanagari',
  mai: 'Anek Devanagari',
  doi: 'Anek Devanagari',
  brx: 'Anek Devanagari',
  sa: 'Anek Devanagari',
  pa: 'Anek Gurmukhi',
  bn: 'Anek Bangla',
  as: 'Anek Bangla',
  or: 'Anek Odia',
  gu: 'Anek Gujarati',
  ta: 'Anek Tamil',
  te: 'Anek Telugu',
  kn: 'Anek Kannada',
  ml: 'Anek Malayalam',
  ur: 'Noto Naskh Arabic',
  ks: 'Noto Naskh Arabic',
  sd: 'Noto Naskh Arabic',
  sat: 'Noto Sans Ol Chiki',
  mni: 'Noto Sans Meetei Mayek',
};

/** Resolve once the font for `code` can draw `text` (or after 1.5 s, whichever is first). */
export function loadScriptFont(code, text) {
  const family = FAMILY[code] || 'Anek Latin';
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const load = document.fonts.load(`600 20px "${family}"`, text).catch(() => {});
  return Promise.race([load, new Promise((r) => setTimeout(r, 1500))]);
}
