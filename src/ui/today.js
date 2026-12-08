const NS = 'http://www.w3.org/2000/svg';
/** Cards pinned beside the field need room; otherwise they sit in a swipeable row. */
const useStrip = () => window.innerWidth <= 1200 || window.innerHeight < 780;
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * "Today on your farm": each task card is pinned to a spot on the 3D field
 * (the far corner, the dry corner by the canal, the middle, the sky above),
 * with a dotted leader line. On phones the cards sit in a swipeable row.
 */
export function initToday() {
  const section = document.getElementById('today');
  const sticky = section.querySelector('.sticky');
  const cards = [...section.querySelectorAll('.todo-card')];

  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('leaders');
  svg.setAttribute('aria-hidden', 'true');
  sticky.prepend(svg);

  const items = cards.map((el) => {
    const g = document.createElementNS(NS, 'g');
    const line = document.createElementNS(NS, 'line');
    const halo = document.createElementNS(NS, 'circle');
    const dot = document.createElementNS(NS, 'circle');
    const accent = getComputedStyle(el).getPropertyValue('--accent').trim() || '#3bea85';
    halo.classList.add('halo');
    halo.setAttribute('r', '9');
    dot.setAttribute('r', '6');
    halo.setAttribute('fill', accent);
    dot.setAttribute('fill', accent);
    g.append(line, halo, dot);
    svg.append(g);
    return { el, g, line, halo, dot, anchor: el.dataset.anchor, w: 300, h: 140, x: 0, y: 0, placed: false, alpha: -1 };
  });

  const setMode = () => section.classList.toggle('is-strip', useStrip());
  setMode();
  window.addEventListener('resize', setMode);

  const measure = () => {
    for (const it of items) {
      it.w = it.el.offsetWidth || it.w;
      it.h = it.el.offsetHeight || it.h;
    }
  };
  const ro = new ResizeObserver(measure);
  items.forEach((it) => ro.observe(it.el));

  const pt = {};
  let last = performance.now();
  let hidden = false;

  function setAlpha(it, a) {
    if (Math.abs(a - it.alpha) < 0.004) return;
    it.alpha = a;
    it.el.style.opacity = a.toFixed(3);
    it.el.style.visibility = a > 0.01 ? 'visible' : 'hidden';
    it.g.style.opacity = a.toFixed(3);
  }

  function frame(world, scroll) {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;

    const scene = 1 - smoothstep(0.12, 0.42, Math.abs(world.story - 2));
    if (scene <= 0.001) {
      if (!hidden) {
        items.forEach((it) => setAlpha(it, 0));
        hidden = true;
      }
      return;
    }
    hidden = false;

    const box = sticky.getBoundingClientRect();

    if (section.classList.contains('is-strip')) {
      items.forEach((it) => {
        setAlpha(it, scene);
        world.project(world.homeAnchors[it.anchor], pt);
        if (!pt.visible) {
          it.g.style.opacity = '0';
          return;
        }
        it.g.style.opacity = scene.toFixed(3);
        const ax = pt.x - box.left;
        const ay = pt.y - box.top;
        for (const c of [it.halo, it.dot]) {
          c.setAttribute('cx', ax.toFixed(1));
          c.setAttribute('cy', ay.toFixed(1));
        }
      });
      return;
    }
    const minY = 92;
    const maxY = box.height - 24;
    const prog = scroll.state.progress.today || 0;
    const gap = 14;

    // Each card's spot on the field, on screen.
    const want = items.map((it, i) => {
      world.project(world.homeAnchors[it.anchor], pt);
      return { it, i, ax: pt.x - box.left, ay: pt.y - box.top, ok: pt.visible, x: 0, y: 0, w: it.w, h: it.h };
    });

    // Cards stack in a column on the right, in the same top-to-bottom order as their spots,
    // so the leader lines never cross.
    const total = want.reduce((sum, r) => sum + r.h, 0) + gap * (want.length - 1);
    let y = Math.min(Math.max(box.height / 2 - total / 2 + 24, minY), Math.max(minY, maxY - total));
    for (const r of [...want].sort((a, b) => a.ay - b.ay)) {
      r.x = box.width - 36 - r.w;
      r.y = y;
      y += r.h + gap;
    }

    const ease = 1 - Math.exp(-dt * 10);
    for (const r of want) {
      const it = r.it;
      if (!it.placed) {
        it.x = r.x;
        it.y = r.y;
        it.placed = true;
      } else {
        it.x += (r.x - it.x) * ease;
        it.y += (r.y - it.y) * ease;
      }
      // Cards arrive one by one as you scroll through the section.
      const a = r.ok ? scene * smoothstep(0.06 + r.i * 0.12, 0.16 + r.i * 0.12, prog) : 0;
      setAlpha(it, a);
      if (a <= 0.01) continue;
      it.el.style.transform = `translate3d(${it.x.toFixed(1)}px, ${it.y.toFixed(1)}px, 0)`;
      const nx = Math.min(Math.max(r.ax, it.x), it.x + it.w);
      const ny = Math.min(Math.max(r.ay, it.y), it.y + it.h);
      it.line.setAttribute('x1', r.ax.toFixed(1));
      it.line.setAttribute('y1', r.ay.toFixed(1));
      it.line.setAttribute('x2', nx.toFixed(1));
      it.line.setAttribute('y2', ny.toFixed(1));
      for (const c of [it.halo, it.dot]) {
        c.setAttribute('cx', r.ax.toFixed(1));
        c.setAttribute('cy', r.ay.toFixed(1));
      }
    }
  }

  return {
    attach(world, scroll) {
      measure();
      world.onFrame((w) => frame(w, scroll));
    },
  };
}
