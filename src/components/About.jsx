'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { formatCounter } from '@/lib/counter.js';
import StackBalls from './StackBalls.jsx';
import StackList from './StackList.jsx';

export default function About() {
  const ref = useRef(null);

  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { reducedMotion, splitLines, gsap } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // markup already shows the final state
      const root = ref.current;
      ctx = gsap.context(() => {
        // Statement: line-by-line rise, then back to plain text so it reflows on resize.
        const statement = root.querySelector('.about__statement');
        const split = splitLines(statement);
        gsap.from(split.lines, {
          yPercent: 110, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.09,
          scrollTrigger: { trigger: statement, start: 'top 80%', once: true },
          onComplete: split.revert,
        });

        // Tech stack: ball pit fades up beside the statement, filters + groups stagger in below.
        gsap.from(root.querySelector('.stack__stage'), {
          opacity: 0, scale: 0.94, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root.querySelector('.about__intro'), start: 'top 75%', once: true },
        });
        gsap.from(root.querySelectorAll('.stack__filter, .stack__group'), {
          opacity: 0, y: 24, duration: 0.6, ease: 'power2.out', stagger: 0.03, clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root.querySelector('.about__stack'), start: 'top 82%', once: true },
        });

        gsap.from(root.querySelectorAll('.about__card'), {
          y: 48, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.12, clearProps: 'transform,opacity',
          scrollTrigger: { trigger: root.querySelector('.about__cards'), start: 'top 82%', once: true },
        });

        // Counters tick once on enter.
        const nums = [...root.querySelectorAll('.about__num')];
        nums.forEach((n, i) => { n.textContent = formatCounter(content.stats[i].value, 0); });
        const state = { p: 0 };
        gsap.to(state, {
          p: 1, duration: 1.6, ease: 'power2.out',
          // start the moment the numbers come on screen, so nobody sees a row of zeros waiting
          scrollTrigger: { trigger: root.querySelector('.about__stats'), start: 'top bottom', once: true },
          onUpdate: () => nums.forEach((n, i) => {
            const s = content.stats[i];
            n.textContent = formatCounter(s.value, state.p, s.suffix);
          }),
        });
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section id="about" ref={ref}>
      <div className="about__intro">
        <h2 className="about__heading">{content.labels.why}</h2>
        <p className="about__statement">{content.why}</p>
        <StackBalls className="about__balls" />
      </div>

      <div className="about__stack">
        <h2 className="about__subheading">{content.labels.stack.heading}</h2>
        <StackList />
      </div>

      <div className="about__how">
        <h2 className="about__subheading">{content.labels.howIWork}</h2>
        <ul className="about__cards">
          {content.howIWork.map((c, i) => (
            <li key={c.title} className="about__card">
              <span className="about__index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <ul className="about__stats">
        {content.stats.map((s) => (
          <li key={s.label} className="about__stat">
            {/* the number animates from 0, so screen readers get the final figure from the hidden copy */}
            <span className="about__num" aria-hidden="true">{s.value}{s.suffix}</span>
            <span className="sr-only">{s.value}{s.suffix} {s.label}</span>
            <span className="about__stat-label" aria-hidden="true">{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
