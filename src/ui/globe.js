import LANGS from '../i18n/languages.json';
import { loadScriptFont } from '../i18n/scripts.js';
import { t, getLang, onLangChange } from '../i18n/i18n.js';

const BY_CODE = Object.fromEntries(LANGS.map((l) => [l.code, l]));
const TAU = Math.PI * 2;
const BASE_PITCH = -0.3;
const smoothstep = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const wrap = (a) => ((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * The 23 languages on a slowly turning globe. Drag to spin it, tap a language
 * to see Satvian's line in it. Every language is a real button, so keyboard
 * and screen-reader users get the same list.
 */
export function initGlobe({ reduced }) {
  const globe = document.querySelector('[data-globe]');
  if (!globe) return;
  const lis = [...globe.querySelectorAll('.globe-items > li')];
  const buttons = lis.map((li) => li.querySelector('button'));
  const nameEl = globe.querySelector('[data-gc-name]');
  const lineEl = globe.querySelector('[data-gc-line]');
  const subEl = globe.querySelector('[data-gc-sub]');
  const centerEl = globe.querySelector('.globe-center');
  const canvas = globe.querySelector('.globe-lines');
  const ctx = canvas.getContext('2d');

  // Evenly spread points on a sphere (Fibonacci lattice).
  const N = lis.length;
  const GA = Math.PI * (3 - Math.sqrt(5));
  const pts = lis.map((_, i) => {
    const y = 1 - ((i + 0.5) / N) * 2;
    const r = Math.sqrt(1 - y * y);
    return { x: Math.cos(i * GA) * r, y, z: Math.sin(i * GA) * r, sx: 0, sy: 0, z2: 0 };
  });

  let yaw = 0.4;
  let pitch = BASE_PITCH;
  let vYaw = 0;
  let target = null; // { yaw, pitch } while bringing a language to the front
  let paused = reduced;
  let hover = false;
  let focusInside = false;
  let holdUntil = 0; // after a tap, stop the auto-pick for a while
  let nextPick = performance.now() + 3500;
  let selected = null;
  let size = 0;
  let R = 0;
  let ex = 0.7; // half-size of the centre text, in globe radii (items fade inside it)
  let ey = 0.52;
  let dpr = 1;
  let raf = 0;
  let inView = false;
  let lastT = performance.now();

  globe.classList.add('is-live');

  // ── Pause button ──
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'globe-toggle';
  globe.append(toggle);
  const drawToggle = () => {
    toggle.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#${paused ? 'i-play' : 'i-pause'}" /></svg>`;
    toggle.setAttribute('aria-label', t(paused ? 'globe.play' : 'globe.pause'));
    toggle.setAttribute('aria-pressed', String(paused));
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    drawToggle();
  });
  drawToggle();
  onLangChange(drawToggle);

  // ── Sizing ──
  function resize() {
    size = globe.clientWidth;
    R = size * 0.4;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    measureCenter();
  }
  new ResizeObserver(resize).observe(globe);
  resize();
  function measureCenter() {
    if (!R || !centerEl) return;
    if (getComputedStyle(centerEl).position !== 'absolute') {
      // The text sits under the globe (phones): nothing to step aside for.
      ex = ey = 1e-3;
      return;
    }
    // Margins: an item is a pill about 90 px wide, positioned by its centre.
    ex = Math.min(1.05, Math.max(0.45, (centerEl.offsetWidth / 2 + 42) / R));
    ey = Math.min(1.0, Math.max(0.35, (centerEl.offsetHeight / 2 + 18) / R));
  }
  if (centerEl) new ResizeObserver(measureCenter).observe(centerEl);

  // ── Rotation helpers ──
  function rotate(p, out) {
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const x1 = p.x * cy + p.z * sy;
    const z1 = -p.x * sy + p.z * cy;
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    out.x = x1;
    out.y = p.y * cp - z1 * sp;
    out.z = p.y * sp + z1 * cp;
    return out;
  }

  /** Rotation that puts point i in front, a little above the centre text. */
  function frontOf(i) {
    const p = pts[i];
    const ty = Math.atan2(-p.x, p.z);
    const z1 = Math.hypot(p.x, p.z);
    const tp = Math.min(1.2, Math.max(-1.5, Math.atan2(p.y, z1) - 0.62));
    return { yaw: ty, pitch: tp };
  }

  // ── Layout ──
  const tmp = { x: 0, y: 0, z: 0 };
  function layout() {
    const c = size / 2;
    for (let i = 0; i < N; i++) {
      const p = pts[i];
      rotate(p, tmp);
      p.sx = c + tmp.x * R;
      p.sy = c - tmp.y * R;
      p.z2 = tmp.z;
      const depth = (tmp.z + 1) / 2;
      let o = 0.2 + 0.8 * smoothstep(-0.75, 0.55, tmp.z);
      // Items crossing the centre text (an ellipse about its size) fade away so it stays readable.
      const e = Math.hypot(tmp.x / ex, tmp.y / ey);
      const hide = (1 - smoothstep(0.86, 1.12, e)) * smoothstep(-0.35, 0.15, tmp.z);
      const isSel = buttons[i].dataset.code === selected;
      if (isSel) o = Math.max(o, 0.35 + 0.65 * depth);
      o *= 1 - 0.9 * hide;
      const li = lis[i];
      const s = 0.68 + 0.38 * depth;
      li.style.transform = `translate3d(${p.sx.toFixed(1)}px, ${p.sy.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      li.style.opacity = o.toFixed(3);
      li.style.zIndex = String(Math.round(depth * 200));
      li.style.pointerEvents = tmp.z < -0.2 || hide > 0.5 ? 'none' : 'auto';
    }
  }

  function drawLines() {
    const c = (size / 2) * dpr;
    const r = R * dpr;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Soft glow and rim.
    const g = ctx.createRadialGradient(c, c, r * 0.2, c, c, r * 1.15);
    g.addColorStop(0, 'rgba(59,234,133,0.10)');
    g.addColorStop(0.75, 'rgba(59,234,133,0.04)');
    g.addColorStop(1, 'rgba(59,234,133,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c, c, r * 1.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(160,255,200,0.28)';
    ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath();
    ctx.arc(c, c, r, 0, TAU);
    ctx.stroke();

    const seg = 64;
    const line = (fn) => {
      // Draw front and back halves with different strength.
      for (const front of [false, true]) {
        ctx.beginPath();
        let pen = false;
        for (let k = 0; k <= seg; k++) {
          fn(k / seg, tmp);
          rotate(tmp, tmp);
          const vis = front ? tmp.z >= 0 : tmp.z < 0;
          const x = c + tmp.x * r;
          const y = c - tmp.y * r;
          if (vis) {
            if (pen) ctx.lineTo(x, y);
            else ctx.moveTo(x, y);
            pen = true;
          } else pen = false;
        }
        ctx.strokeStyle = front ? 'rgba(160,255,200,0.22)' : 'rgba(160,255,200,0.07)';
        ctx.lineWidth = (front ? 1 : 0.8) * dpr;
        ctx.stroke();
      }
    };
    for (const lat of [-0.75, -0.4, 0, 0.4, 0.75]) {
      const rr = Math.sqrt(1 - lat * lat);
      line((u, o) => {
        o.x = Math.cos(u * TAU) * rr;
        o.y = lat;
        o.z = Math.sin(u * TAU) * rr;
      });
    }
    for (let m = 0; m < 6; m++) {
      const a = (m / 6) * Math.PI;
      line((u, o) => {
        const v = u * TAU;
        o.x = Math.cos(v) * Math.cos(a);
        o.y = Math.sin(v);
        o.z = Math.cos(v) * Math.sin(a);
      });
    }
  }

  // ── Selection ──
  let token = 0;
  async function select(code, { bring = false, index = -1 } = {}) {
    const lang = BY_CODE[code];
    if (!lang) return;
    if (bring && index >= 0) {
      const f = frontOf(index);
      if (reduced) {
        yaw = f.yaw;
        pitch = f.pitch;
      } else target = f;
      vYaw = 0;
    }
    if (code === selected) return;
    selected = code;
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.code === code));
    const my = ++token;
    lineEl.classList.add('is-out');
    subEl?.classList.add('is-out');
    await Promise.all([loadScriptFont(code, lang.tagline + lang.title + lang.name), wait(reduced ? 0 : 280)]);
    if (my !== token) return;
    if (lang.english === lang.name) nameEl.textContent = lang.english;
    else {
      const native = document.createElement('span');
      native.lang = code;
      native.dir = lang.dir;
      native.textContent = lang.name;
      nameEl.replaceChildren(lang.english, native);
    }
    lineEl.textContent = lang.tagline;
    lineEl.lang = code;
    lineEl.dir = lang.dir;
    if (subEl) {
      subEl.textContent = lang.title;
      subEl.lang = code;
      subEl.dir = lang.dir;
      subEl.classList.remove('is-out');
    }
    lineEl.classList.remove('is-out');
  }

  globe.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-code]');
    if (!b) return;
    if (dragMoved > 6) {
      e.preventDefault();
      return;
    }
    holdUntil = performance.now() + 12000;
    select(b.dataset.code, { bring: true, index: buttons.indexOf(b) });
  });
  globe.addEventListener('focusin', (e) => {
    focusInside = true;
    const b = e.target.closest('button[data-code]');
    if (b && e.target.matches(':focus-visible')) {
      holdUntil = performance.now() + 12000;
      select(b.dataset.code, { bring: true, index: buttons.indexOf(b) });
    }
  });
  globe.addEventListener('focusout', () => (focusInside = false));
  globe.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') hover = true;
  });
  globe.addEventListener('pointerleave', () => (hover = false));

  // ── Drag to spin ──
  let dragging = false;
  let dragMoved = 0;
  let lastX = 0;
  let lastY = 0;
  let lastMove = 0;
  globe.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || e.target.closest('.globe-toggle')) return;
    dragging = true;
    dragMoved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    lastMove = performance.now();
    target = null;
    vYaw = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (dragMoved > 6 && !globe.classList.contains('is-dragging')) {
      globe.classList.add('is-dragging');
      try {
        globe.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    const now = performance.now();
    const dt = Math.max(1, now - lastMove) / 1000;
    lastMove = now;
    yaw += dx * 0.0065;
    if (e.pointerType === 'mouse') pitch = Math.min(1.2, Math.max(-1.5, pitch + dy * 0.004));
    vYaw = (dx * 0.0065) / dt;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    globe.classList.remove('is-dragging');
    if (dragMoved > 6) holdUntil = performance.now() + 6000;
    if (performance.now() - lastMove > 80) vYaw = 0;
    vYaw = Math.max(-4, Math.min(4, vYaw));
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // ── Loop ──
  function frame(now) {
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    const still = paused || hover || focusInside;
    if (target) {
      const k = 1 - Math.exp(-dt * 5);
      const dy = wrap(target.yaw - yaw);
      yaw += dy * k;
      pitch += (target.pitch - pitch) * k;
      if (Math.abs(dy) < 0.002 && Math.abs(target.pitch - pitch) < 0.002) target = null;
    } else if (!dragging) {
      yaw += vYaw * dt;
      vYaw *= Math.exp(-dt * 2.2);
      if (!still && !reduced) yaw += dt * 0.16;
      if (now > holdUntil && !still) pitch += (BASE_PITCH - pitch) * (1 - Math.exp(-dt * 0.6));
    }
    layout();
    drawLines();

    // Every few seconds, show the language that has turned to face you.
    if (!reduced && !still && !dragging && now > holdUntil && now > nextPick) {
      nextPick = now + 3600;
      let best = -1;
      let bz = -2;
      pts.forEach((p, i) => {
        const d = Math.hypot(p.sx - size / 2, p.sy - size / 2) / R;
        const score = p.z2 - d * 0.4;
        if (buttons[i].dataset.code !== selected && score > bz) {
          bz = score;
          best = i;
        }
      });
      if (best >= 0) select(buttons[best].dataset.code);
    }
    raf = inView && !document.hidden ? requestAnimationFrame(frame) : 0;
  }

  function wake() {
    if (raf || !inView || document.hidden) return;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    wake();
  }).observe(globe);
  document.addEventListener('visibilitychange', wake);

  // Start on the page's language.
  const startIdx = Math.max(0, buttons.findIndex((b) => b.dataset.code === getLang()));
  const f = frontOf(startIdx);
  yaw = f.yaw;
  pitch = f.pitch;
  select(buttons[startIdx].dataset.code);
  layout();
  drawLines();
  onLangChange((lang) => {
    const i = buttons.findIndex((b) => b.dataset.code === lang);
    if (i >= 0) select(lang, { bring: true, index: i });
  });
}
