'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { runLoader } from '@/lib/loaderRun.js';
import { fetchWithProgress, AVATAR_URL } from '@/lib/assets.js';
import { markLoaded } from '@/lib/boot.js';

let started = false; // guards React Strict Mode double-effects

export default function Loader() {
  const ref = useRef(null);
  const words = content.identity.marquee;
  const run = [...words, ...words, ...words, ...words];

  useEffect(() => {
    if (started) return;
    started = true;
    document.body.classList.add('is-loading');
    runLoader(
      [
        (p) => document.fonts.ready.then(() => p(1)),
        (p) => fetchWithProgress(AVATAR_URL, p),
      ],
      { root: ref.current },
    ).then(markLoaded);
  }, []);

  return (
    <div id="loader" ref={ref} role="status" aria-live="polite">
      <div className="loader__brand">{content.identity.name}</div>
      <div className="loader__marquee" aria-hidden="true">
        {run.map((w, i) => (
          <span key={i} className="loader__item"><span>{w}</span><i /></span>
        ))}
      </div>
      <div className="loader__pill"><span>LOADING</span><span className="loader__pct">0%</span></div>
    </div>
  );
}
