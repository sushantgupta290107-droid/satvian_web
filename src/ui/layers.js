/** Health / Water / Nitrogen / Photo switch for the satellite view (an ARIA radio group). */
export function initLayers() {
  const group = document.querySelector('.layers');
  if (!group) return { attach() {} };
  const buttons = [...group.querySelectorAll('[data-layer]')];
  const legends = [...document.querySelectorAll('[data-legend]')];
  let world = null;
  let mode = 'health';

  function select(next, focus = false) {
    mode = next;
    for (const b of buttons) {
      const on = b.dataset.layer === next;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    }
    for (const l of legends) l.hidden = l.dataset.legend !== next;
    world?.setLayer(next);
  }

  group.addEventListener('click', (e) => {
    const b = e.target.closest('[data-layer]');
    if (b) select(b.dataset.layer);
  });
  group.addEventListener('keydown', (e) => {
    const i = buttons.findIndex((b) => b.dataset.layer === mode);
    const n = buttons.length;
    const j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1 + n, ArrowUp: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    select(buttons[j % n].dataset.layer, true);
  });
  select('health');

  return {
    attach(w) {
      world = w;
      w.setLayer(mode);
    },
  };
}
