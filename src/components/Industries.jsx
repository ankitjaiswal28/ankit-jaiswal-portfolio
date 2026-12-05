'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import IndustryIcon from './industryIcons.jsx';

export default function Industries() {
  const ref = useRef(null);

  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // markup = final state
      const root = ref.current;
      ctx = gsap.context(() => {
        const st = { trigger: root, start: 'clamp(top 75%)', once: true };
        gsap.timeline({ scrollTrigger: st })
          .from(root.querySelector('.industries__heading'), { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out' })
          .from(root.querySelectorAll('.industry'), {
            opacity: 0, y: 70, scale: 0.96, duration: 0.9, ease: 'power3.out', stagger: 0.1,
            clearProps: 'transform,opacity',
          }, 0.15);
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section id="industries" ref={ref}>
      <h2 className="industries__heading">{content.labels.industries}</h2>
      <ul className="industries__grid">
        {content.industries.map((it, i) => (
          <li key={it.title} className="industry">
            <span className="industry__icon"><IndustryIcon name={it.icon} /></span>
            <span className="industry__index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3>{it.title}</h3>
            <p>{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
