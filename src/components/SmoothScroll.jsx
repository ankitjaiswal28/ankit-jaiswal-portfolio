'use client';

import { useEffect } from 'react';
import { initMotion, ScrollTrigger } from '@/lib/motion.js';
import { loaderDone, avatarReady, setLenis } from '@/lib/boot.js';

/**
 * Arriving with a hash (e.g. "Back to work" → /#projects): the browser's own jump happens while the
 * loader is up and before the pinned sections exist, so it lands in the wrong place. Once the avatar
 * (and with it the What I Do pin) is ready, re-measure and jump to the target.
 */
function landOnHash(lenis) {
  const target = location.hash.length > 1 && document.querySelector(location.hash);
  if (!target) return;
  const timeout = new Promise((r) => setTimeout(r, 2500));
  Promise.race([avatarReady, timeout]).then(() => requestAnimationFrame(() => {
    ScrollTrigger.refresh();
    const y = target.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
  }));
}

/** Starts Lenis + ScrollTrigger once the loader has finished. Renders nothing. */
export default function SmoothScroll() {
  useEffect(() => {
    let lenis = null;
    let cancelled = false;
    loaderDone.then(() => {
      if (cancelled) return;
      ({ lenis } = initMotion());
      setLenis(lenis);
      landOnHash(lenis);
    });
    return () => { cancelled = true; lenis?.destroy(); setLenis(null); };
  }, []);
  return null;
}
