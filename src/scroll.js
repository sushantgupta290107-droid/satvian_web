import Lenis from 'lenis';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => x * x * (3 - 2 * x);

/**
 * Turns the page scroll into the story position t: 0 = hero … 8 = download.
 * While a section fills the screen its scene holds still (t is whole); in the
 * gap between two sections the scene blends from one to the next.
 */
export function initScroll({ reduced = false } = {}) {
  const sections = [...document.querySelectorAll('main [data-key]')];
  const listeners = new Set();
  const state = { y: 0, t: 0, vh: window.innerHeight, scan: 0, progress: {} };
  let stops = [];

  function measure() {
    const vh = window.innerHeight;
    const sy = window.scrollY;
    stops = sections
      .map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + sy;
        const start = top - 0.15 * vh;
        const end = Math.max(start, top + r.height - 0.85 * vh);
        return { key: Number(el.dataset.key), id: el.id, start, end };
      })
      .sort((a, b) => a.key - b.key);
    state.vh = vh;
  }

  function compute(y) {
    state.y = y;
    let t = stops[0].key;
    for (let i = 0; i < stops.length; i++) {
      const s = stops[i];
      if (y < s.start) {
        if (i > 0) {
          const p = stops[i - 1];
          const f = clamp01((y - p.end) / Math.max(1, s.start - p.end));
          t = p.key + smooth(f) * (s.key - p.key);
        }
        break;
      }
      t = s.key;
      if (y <= s.end) break;
    }
    state.t = t;
    for (const s of stops) state.progress[s.id] = clamp01((y - s.start) / Math.max(1, s.end - s.start));
    // The satellite sweeps during the first 60% of the section, then you can play with the layers.
    state.scan = clamp01((state.progress.space || 0) / 0.6);
  }

  function emit() {
    for (const fn of listeners) fn(state);
  }

  function update() {
    compute(window.scrollY);
    emit();
  }

  let pending = false;
  function remeasure() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      measure();
      update();
    });
  }

  measure();
  compute(window.scrollY);

  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({
      autoRaf: true,
      lerp: 0.09,
      anchors: { duration: 1.6 },
      stopInertiaOnNavigate: true,
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', remeasure);
  new ResizeObserver(remeasure).observe(document.body);
  document.fonts?.ready.then(remeasure);

  return {
    state,
    lenis,
    on(fn) {
      listeners.add(fn);
      fn(state);
    },
    refresh: remeasure,
  };
}
