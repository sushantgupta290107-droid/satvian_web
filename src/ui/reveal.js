/** Fade sections in as they arrive. Content is only hidden once this has run. */
export function initReveal() {
  if (!('IntersectionObserver' in window)) return;
  const els = [...document.querySelectorAll('.reveal')];
  if (navigator.webdriver) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const seen = new Map();
  for (const el of els) {
    const i = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, i + 1);
    if (i) el.style.transitionDelay = `${Math.min(i, 6) * 90}ms`;
  }
  document.documentElement.classList.add('reveal-ready');
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.05 },
  );
  els.forEach((el) => io.observe(el));
}
