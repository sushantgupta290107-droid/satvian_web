import LANGS from '../i18n/languages.json';
import { loadScriptFont } from '../i18n/scripts.js';
import { t, getLang, onLangChange } from '../i18n/i18n.js';

const ORDER = ['en', 'hi', 'pa', 'bn', 'ta', 'te', 'mr', 'gu', 'kn', 'ml', 'or', 'as', 'ur', 'sat', 'mni', 'ne', 'kok', 'mai', 'doi', 'brx', 'ks', 'sd', 'sa'];
const BY_CODE = Object.fromEntries(LANGS.map((l) => [l.code, l]));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** The small pill above the hero title: Satvian's line, turning through all 23 languages. */
export function initTagline({ reduced }) {
  const box = document.querySelector('[data-tagline]');
  if (!box) return;
  const text = box.querySelector('.tagline-text');
  const label = box.querySelector('.tagline-lang');
  let index = Math.max(0, ORDER.indexOf(getLang()));
  let paused = reduced;
  let hover = false;
  let inView = true;
  let timer = 0;
  let busy = false;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'tagline-pause';
  box.append(btn);
  const drawBtn = () => {
    btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${paused ? 'i-play' : 'i-pause'}" /></svg>`;
    btn.setAttribute('aria-label', t(paused ? 'tag.play' : 'tag.pause'));
    btn.setAttribute('aria-pressed', String(paused));
  };
  btn.addEventListener('click', () => {
    paused = !paused;
    drawBtn();
    schedule();
  });
  drawBtn();

  async function show(code, animate = true) {
    const l = BY_CODE[code];
    if (!l) return;
    busy = true;
    if (animate) text.classList.add('is-out');
    await Promise.all([loadScriptFont(code, l.tagline), wait(animate ? 450 : 0)]);
    text.textContent = l.tagline;
    text.lang = code;
    text.dir = l.dir;
    label.textContent = l.english;
    text.classList.remove('is-out');
    busy = false;
  }

  function schedule() {
    clearTimeout(timer);
    if (paused || hover || !inView || document.hidden) return;
    timer = setTimeout(async () => {
      if (busy) return schedule();
      index = (index + 1) % ORDER.length;
      await show(ORDER[index]);
      schedule();
    }, 2600);
  }

  box.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    hover = true;
    schedule();
  });
  box.addEventListener('pointerleave', () => {
    hover = false;
    schedule();
  });
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    schedule();
  }).observe(box);
  document.addEventListener('visibilitychange', schedule);
  onLangChange((lang) => {
    drawBtn();
    index = Math.max(0, ORDER.indexOf(lang));
    show(lang, false);
  });

  if (ORDER[index] !== 'en') show(ORDER[index], false);
  schedule();
}
