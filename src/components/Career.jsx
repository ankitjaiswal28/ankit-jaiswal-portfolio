'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';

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
        const list = root.querySelector('.career__timeline'); // career entries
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
              <p className="career__year">{yearParts(c.year)}</p>
              <div className="career__body">
                <h3 className="career__role">{c.role}</h3>
                <p className="career__text">{c.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function yearParts(year) {
  const [from, to] = year.split(/\s*[–-]\s*/);
  if (!to) return year;
  return <>{from}<span className="career__to">– {to}</span></>;
}
