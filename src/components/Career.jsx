'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';

const edu = content.education;

export default function Career() {
  const ref = useRef(null);

  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // markup = final state: full line, all entries
      const root = ref.current;
      ctx = gsap.context(() => {
        const list = root.querySelector('.career__timeline'); // career entries + the education card
        // The tip sits at 60% of the viewport height; line + dot are scrubbed to it.
        // clamp() keeps start/end within the page's scroll range, so the line always completes
        // even when little or nothing follows the section.
        const track = { trigger: list, start: 'clamp(top 60%)', end: 'clamp(bottom 60%)', scrub: true };
        gsap.fromTo(root.querySelector('.career__fill'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: track });
        gsap.fromTo(root.querySelector('.career__dot'), { top: '0%' }, { top: '100%', ease: 'none', scrollTrigger: { ...track } });

        root.querySelectorAll('.career__item').forEach((item) => {
          gsap.from(item, {
            opacity: 0, y: 50, duration: 0.8, ease: 'power3.out',
            // reveal as it comes up from the bottom of the screen; the line's tip still tracks 60 %
            scrollTrigger: { trigger: item, start: 'clamp(top 88%)', toggleActions: 'play none none reverse' },
          });
        });
        // education: card slides in from the bottom like the entries, then the cap icon draws in
        const edu = root.querySelector('.education');
        gsap.timeline({ scrollTrigger: { trigger: edu, start: 'clamp(top 88%)', toggleActions: 'play none none reverse' } })
          .from(edu, { opacity: 0, y: 50, duration: 0.8, ease: 'power3.out' })
          .fromTo(edu.querySelectorAll('.education__cap path'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.9, stagger: 0.15, ease: 'power2.out' }, 0.3);
        gsap.from(root.querySelector('.career__heading'), {
          opacity: 0, y: 40, duration: 0.9, ease: 'power3.out',
          scrollTrigger: { trigger: root, start: 'top 80%', once: true },
        });
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section id="career" ref={ref}>
      <h2 className="career__heading">
        <span className="career__label">{content.labels.career}</span>
        <span className="career__company">{content.company}</span>
      </h2>
      <div className="career__timeline">
        <div className="career__line" aria-hidden="true">
          <span className="career__fill" />
          <span className="career__dot" />
        </div>
        <ol className="career__list">
          {content.career.map((c) => (
            <li key={c.year} className="career__item">
              <p className="career__year">{c.year}</p>
              <div className="career__body">
                <h3 className="career__role">{c.role}</h3>
                <p className="career__text">{c.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="education">
          <p className="education__years">{edu.years}</p>
          <div className="education__card">
            <svg className="education__cap" viewBox="0 0 24 24" aria-hidden="true">
              <path pathLength="1" d="M2 9.5 12 4.5l10 5-10 5-10-5z" />
              <path pathLength="1" d="M6 11.5v4.8c0 1.6 2.7 3.2 6 3.2s6-1.6 6-3.2v-4.8" />
              <path pathLength="1" d="M22 9.5v5.5" />
            </svg>
            <div>
              <p className="education__label">{content.labels.education}</p>
              <h3>{edu.degree}</h3>
              <p className="education__school">{edu.college} — {edu.university}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
