const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A floating label over the FPO centre in the 3D village. */
export function initFpoLabel() {
  const el = document.querySelector('[data-fpo-label]');
  const cards = document.querySelector('.aud-grid');
  const pt = {};
  let alpha = -1;
  return {
    attach(world) {
      if (!el) return;
      world.onFrame((w) => {
        let a = 1 - smoothstep(0.15, 0.45, Math.abs(w.story - 4));
        let x = 0;
        let y = 0;
        if (a > 0.01) {
          w.project(w.fpoAnchor, pt);
          if (!pt.visible) a = 0;
        }
        if (a > 0.01) {
          const hw = el.offsetWidth / 2;
          x = Math.min(Math.max(pt.x, hw + 16), w.width - hw - 16);
          y = Math.min(Math.max(pt.y, el.offsetHeight + 90), w.height - 16);
          // The label's bottom edge is at y: fade out as the cards slide up to it.
          if (cards) a *= smoothstep(-8, 48, cards.getBoundingClientRect().top - y);
        }
        if (Math.abs(a - alpha) > 0.004) {
          alpha = a;
          el.style.opacity = a.toFixed(3);
          el.style.visibility = a > 0.01 ? 'visible' : 'hidden';
        }
        if (a <= 0.01) return;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -100%)`;
      });
    },
  };
}
