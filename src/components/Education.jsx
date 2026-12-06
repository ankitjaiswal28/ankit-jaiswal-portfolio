'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';

const edu = content.education;

export default function Education() {
  const ref = useRef(null);

  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // markup = final state: card shown, cap drawn
      const root = ref.current;
      ctx = gsap.context(() => {
        gsap.from(root.querySelector('.education__heading'), {
          opacity: 0, y: 40, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: root, start: 'top 80%', once: true },
        });
        // card slides up, then the cap icon draws in and the years rise
        const card = root.querySelector('.education__card');
        gsap.timeline({ scrollTrigger: { trigger: card, start: 'clamp(top 88%)', toggleActions: 'play none none reverse' } })
          .from(card, { opacity: 0, y: 50, duration: 0.8, ease: 'power3.out' })
          .fromTo(card.querySelectorAll('.education__cap path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.15, ease: 'power2.out' }, 0.3)
          .from(card.querySelector('.education__years'), { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out' }, 0.35);
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section id="education" ref={ref}>
      <h2 className="education__heading">{content.labels.education}</h2>
      <article className="education__card">
        <svg className="education__cap" viewBox="0 0 24 24" aria-hidden="true">
          <path pathLength="1" d="M2 9.5 12 4.5l10 5-10 5-10-5z" />
          <path pathLength="1" d="M6 11.5v4.8c0 1.6 2.7 3.2 6 3.2s6-1.6 6-3.2v-4.8" />
          <path pathLength="1" d="M22 9.5v5.5" />
        </svg>
        <div className="education__body">
          <h3>{edu.degree}</h3>
          <p className="education__college">{edu.college}</p>
          <p className="education__university">{edu.university}</p>
        </div>
        <p className="education__years">{edu.years}</p>
      </article>
    </section>
  );
}
