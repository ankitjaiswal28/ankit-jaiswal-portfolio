'use client';

import { useEffect } from 'react';
import { initMotion } from '@/lib/motion.js';
import { loaderDone, setLenis } from '@/lib/boot.js';

/** Starts Lenis + ScrollTrigger once the loader has finished. Renders nothing. */
export default function SmoothScroll() {
  useEffect(() => {
    let lenis = null;
    let cancelled = false;
    loaderDone.then(() => {
      if (cancelled) return;
      ({ lenis } = initMotion());
      setLenis(lenis);
    });
    return () => { cancelled = true; lenis?.destroy(); setLenis(null); };
  }, []);
  return null;
}
