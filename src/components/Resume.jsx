'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';

const r = content.resume;

/** Download-resume call-to-action band (between Projects and Contact). */
export default function Resume() {
  const ref = useRef(null);
  const btnRef = useRef(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    let off = () => {};
    loaderDone.then(async () => {
      const { gsap, reducedMotion, coarsePointer } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // static band and button
      const root = ref.current;
      ctx = gsap.context(() => {
        gsap.from(root.querySelector('.resume__band'), {
          opacity: 0, y: 70, duration: 1, ease: 'power3.out',
          scrollTrigger: { trigger: root, start: 'top 85%', once: true },
        });
      }, root);
      if (coarsePointer() || !matchMedia('(min-width: 1200px)').matches) return;
      // magnetic button (desktop)
      const btn = btnRef.current;
      const x = gsap.quickTo(btn, 'x', { duration: 0.4, ease: 'power3.out' });
      const y = gsap.quickTo(btn, 'y', { duration: 0.4, ease: 'power3.out' });
      const move = (e) => {
        const b = btn.getBoundingClientRect();
        x((e.clientX - (b.left + b.width / 2)) * 0.25);
        y((e.clientY - (b.top + b.height / 2)) * 0.35);
      };
      const leave = () => { x(0); y(0); };
      btn.addEventListener('pointermove', move);
      btn.addEventListener('pointerleave', leave);
      off = () => { btn.removeEventListener('pointermove', move); btn.removeEventListener('pointerleave', leave); };
    });
    return () => { cancelled = true; off(); ctx?.revert(); };
  }, []);

  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => setDone(false), 1500);
    return () => clearTimeout(t);
  }, [done]);

  return (
    <section id="resume" ref={ref}>
      <div className="resume__band">
        <div className="resume__copy">
          <h2 className="resume__heading">{r.heading}</h2>
          <p className="resume__sub">{r.sub}</p>
        </div>
        <div className="resume__actions">
          <a ref={btnRef} className={`resume__download${done ? ' is-done' : ''}`} href={r.href} download={r.fileName} onClick={() => setDone(true)}>
            <span className="resume__icon" aria-hidden="true">
              <svg className="resume__doc" viewBox="0 0 24 24"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
              <svg className="resume__arrow" viewBox="0 0 24 24"><path d="M12 9v7" /><path d="m9 13 3 3 3-3" /></svg>
              <svg className="resume__check" viewBox="0 0 24 24"><path d="m8 13 3 3 5-6" /></svg>
            </span>
            {r.download}
          </a>
          <a className="resume__view" href={r.href} target="_blank" rel="noopener">{r.view}</a>
          <p className="resume__meta">{r.meta}</p>
        </div>
      </div>
    </section>
  );
}
