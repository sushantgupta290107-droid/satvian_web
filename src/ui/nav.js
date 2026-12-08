import { t, onLangChange } from '../i18n/i18n.js';

const SECTIONS = ['hero', 'space', 'today', 'app', 'for', 'languages', 'trust', 'pilot', 'download'];
/** Which menu link lights up while each section is on screen. */
const LINK_FOR = { space: 'space', today: 'space', app: 'app', for: 'for', languages: 'languages', pilot: 'for' };

export function initNav() {
  const nav = document.querySelector('[data-nav]');
  const toggle = nav.querySelector('.menu-toggle');
  const menu = document.getElementById('nav-links');
  const links = [...menu.querySelectorAll('a')];
  const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', t(open ? 'nav.menuClose' : 'nav.menu'));
    menu.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', () => setOpen(!isOpen()));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (isOpen() && !nav.contains(e.target)) setOpen(false);
  });
  onLangChange(() => setOpen(isOpen()));

  let active = null;
  return {
    update({ y, t: story }) {
      nav.classList.toggle('is-scrolled', y > 40);
      nav.classList.toggle('is-night', story > 4.55);
      const id = LINK_FOR[SECTIONS[Math.round(story)]] || null;
      if (id === active) return;
      active = id;
      for (const a of links) {
        if (a.getAttribute('href') === `#${id}`) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    },
  };
}
