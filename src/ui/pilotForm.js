import { CONFIG } from '../config.js';
import { t } from '../i18n/i18n.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Pilot request form. With CONFIG.pilotFormEndpoint set it POSTs JSON there;
 * otherwise it opens the visitor's email app with the request filled in.
 */
export function initPilotForm() {
  const form = document.querySelector('[data-pilot-form]');
  if (!form) return;
  const status = form.querySelector('[data-form-status]');
  const say = (key, error = false) => {
    status.textContent = t(key);
    status.classList.toggle('is-error', error);
  };
  const invalid = (name, key) => {
    const field = form.elements[name];
    field.setAttribute('aria-invalid', 'true');
    field.focus();
    say(key, true);
  };

  form.addEventListener('input', (e) => e.target.removeAttribute?.('aria-invalid'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {};
    for (const [k, v] of new FormData(form)) data[k] = String(v).trim();
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));

    if (!data.name) return invalid('name', 'f.needName');
    if (!data.phone && !data.email) return invalid('phone', 'f.needContact');
    if (data.email && !EMAIL.test(data.email)) return invalid('email', 'f.badEmail');
    if (data.phone && data.phone.replace(/\D/g, '').length < 10) return invalid('phone', 'f.badPhone');
    data.pageLanguage = document.documentElement.lang;

    if (CONFIG.pilotFormEndpoint) {
      say('f.sending');
      try {
        const res = await fetch(CONFIG.pilotFormEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        say('f.sent');
      } catch {
        say('f.failed', true);
      }
      return;
    }

    const body = [
      `Name: ${data.name}`,
      `Organisation: ${data.org || '-'}`,
      `Type: ${data.type || '-'}`,
      `Phone: ${data.phone || '-'}`,
      `Email: ${data.email || '-'}`,
      `State: ${data.state || '-'}`,
      `District: ${data.district || '-'}`,
      `Number of farmers: ${data.farmers || '-'}`,
      `Main crops: ${data.crops || '-'}`,
      '',
      data.message || '',
    ].join('\n');
    const subject = `Satvian field pilot request — ${data.org || data.name}`;
    say('f.mail');
    window.location.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
}
