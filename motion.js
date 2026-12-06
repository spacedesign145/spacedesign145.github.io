(() => {
  'use strict';

  // The page has one orchestrated moment: the hero entrance, handled in CSS.
  // Script only keeps the header out of the way while reading.
  const start = () => {
    const header = document.querySelector('.header');
    const menu = document.querySelector('#mobile-menu');
    if (!header) return;
    let lastY = Math.max(0, window.scrollY || 0);
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY || 0);
      const menuOpen = menu && !menu.hidden;
      header.classList.toggle('is-scrolled', y > 8);
      // Hide on a deliberate scroll down, show on any scroll up.
      if (menuOpen || y < 120 || y < lastY - 4) header.classList.remove('is-hidden');
      else if (y > lastY + 4) header.classList.add('is-hidden');
      if (Math.abs(y - lastY) > 4) lastY = y;
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    document.documentElement.classList.add('is-loaded');
    update();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
