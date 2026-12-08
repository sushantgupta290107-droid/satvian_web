import './styles/main.css';
import { initI18n } from './i18n/i18n.js';
import { initScroll } from './scroll.js';
import { hasWebGL2, detectQuality } from './quality.js';
import { initNav } from './ui/nav.js';
import { initReveal } from './ui/reveal.js';
import { initLayers } from './ui/layers.js';
import { initToday } from './ui/today.js';
import { initFpoLabel } from './ui/fpoLabel.js';
import { initPhone } from './ui/phone.js';
import { initGlobe } from './ui/globe.js';
import { initTagline } from './ui/tagline.js';
import { initPilotForm } from './ui/pilotForm.js';
import { initPlayLinks } from './ui/playLinks.js';

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

initI18n();
initReveal();
initPlayLinks();
const scroll = initScroll({ reduced });
const nav = initNav();
const layers = initLayers();
const today = initToday();
const fpoLabel = initFpoLabel();
initPhone({ reduced });
initGlobe({ reduced });
initTagline({ reduced });
initPilotForm();
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = String(new Date().getFullYear())));

// Bring the hero title in once the fonts are ready (never wait more than 1.2 s),
// or immediately for automated/headless crawlers.
if (navigator.webdriver) {
  root.classList.add('is-loaded');
} else {
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))]).then(() =>
    requestAnimationFrame(() => root.classList.add('is-loaded')),
  );
}

// Satellite-pass meter in the space section.
const scanBar = document.querySelector('[data-scan-bar]');
const scanNum = document.querySelector('[data-scan-num]');
let lastPct = -1;

let world = null;
scroll.on((s) => {
  nav.update(s);
  const pct = Math.round(s.scan * 100);
  if (pct !== lastPct) {
    lastPct = pct;
    scanBar?.style.setProperty('--p', String(s.scan));
    if (scanNum) scanNum.textContent = `${pct}%`;
  }
  world?.setStory(s.t, s.scan);
});

async function startWorld() {
  const canvas = document.getElementById('world');
  if (!canvas || !hasWebGL2()) {
    root.classList.add('no-webgl');
    scroll.refresh();
    return;
  }
  try {
    const { World } = await import('./world/World.js');
    world = new World(canvas, { quality: detectQuality(), reducedMotion: reduced }).init();
  } catch (err) {
    console.error('Satvian: 3D view unavailable', err);
    world = null;
    root.classList.add('no-webgl');
    scroll.refresh();
    return;
  }

  root.classList.add('has-world');
  world.setStory(scroll.state.t, scroll.state.scan);
  world.snap();
  layers.attach(world);
  today.attach(world, scroll);
  fpoLabel.attach(world);

  let first = true;
  world.onFrame(() => {
    if (!first) return;
    first = false;
    canvas.classList.add('is-ready');
  });

  if (!reduced && matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => world.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1),
      { passive: true },
    );
  }

  let resizing = false;
  window.addEventListener('resize', () => {
    if (resizing) return;
    resizing = true;
    requestAnimationFrame(() => {
      resizing = false;
      world.resize();
    });
  });

  document.addEventListener('visibilitychange', () => (document.hidden ? world.stop() : world.start()));
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    world.stop();
    root.classList.add('world-lost');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    root.classList.remove('world-lost');
    world.start();
  });

  world.start();
}

startWorld();
