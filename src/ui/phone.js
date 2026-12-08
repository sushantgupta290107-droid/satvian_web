/** The phone in the "app" section shows the screen for whichever step is in the middle of the view. */
export function initPhone({ reduced }) {
  const steps = [...document.querySelectorAll('.step')];
  const screens = [...document.querySelectorAll('[data-screen]')];
  const phone = document.querySelector('[data-phone]');
  if (!phone || !steps.length) return;
  let active = -1;
  let tiltX = 0;
  let tiltY = 0;

  const narrow = matchMedia('(max-width: 860px)');
  const pose = () => {
    if (reduced || narrow.matches) {
      phone.style.setProperty('--ry', '0deg');
      phone.style.setProperty('--rx', '0deg');
      return;
    }
    const base = active % 2 ? -8 : -15;
    phone.style.setProperty('--ry', `${(base + tiltX * 10).toFixed(2)}deg`);
    phone.style.setProperty('--rx', `${(4 - tiltY * 7).toFixed(2)}deg`);
  };

  function activate(i) {
    if (i === active || i < 0) return;
    active = i;
    steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
    screens.forEach((s, j) => s.classList.toggle('is-active', j === i));
    pose();
  }

  let io = null;
  const watch = () => {
    pose();
    io?.disconnect();
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) activate(steps.indexOf(e.target));
      },
      { rootMargin: narrow.matches ? '-74% 0px -25% 0px' : '-45% 0px -45% 0px' },
    );
    steps.forEach((s) => io.observe(s));
  };
  watch();
  narrow.addEventListener('change', watch);
  activate(0);

  if (!reduced && matchMedia('(pointer: fine)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        tiltX = e.clientX / window.innerWidth - 0.5;
        tiltY = e.clientY / window.innerHeight - 0.5;
        pose();
      },
      { passive: true },
    );
  }
}
