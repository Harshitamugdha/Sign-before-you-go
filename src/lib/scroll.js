// Tiny shared handle to the Lenis instance so any component can scroll smoothly.
let lenis = null;

export const setLenis = (instance) => {
  lenis = instance;
};

export const scrollToTarget = (target, opts = {}) => {
  if (lenis) lenis.scrollTo(target, { duration: 1.6, offset: -40, ...opts });
  else {
    const el = typeof target === 'string' ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: 'smooth' });
  }
};

export const lockScroll = (locked) => {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
};
