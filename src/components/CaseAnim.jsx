'use client';

import { useEffect, useRef } from 'react';

/** Mounts the project's signature animation (src/components/caseAnims/<anim>.js) into its slot. */
export default function CaseAnim({ anim }) {
  const ref = useRef(null);

  useEffect(() => {
    let inst = null;
    let cancelled = false;
    import('./caseAnims/index.js').then(async ({ loadAnim }) => {
      const mod = await loadAnim(anim);
      if (cancelled || !mod) return;
      inst = mod.mount(ref.current);
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) inst.play();
    });
    return () => { cancelled = true; inst?.destroy(); };
  }, [anim]);

  return <div className="case__anim" data-anim={anim} ref={ref} aria-hidden="true" />;
}
