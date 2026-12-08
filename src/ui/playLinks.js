import { CONFIG } from '../config.js';

/**
 * "Get the app" buttons: on Android phones they open the Play Store directly;
 * elsewhere they scroll to the download section with its QR code.
 */
export function initPlayLinks() {
  const android = /android/i.test(navigator.userAgent);
  for (const a of document.querySelectorAll('[data-play]')) {
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#') || android) {
      a.href = CONFIG.playStoreUrl;
      a.target = '_blank';
      a.rel = 'noopener';
    }
  }
}
