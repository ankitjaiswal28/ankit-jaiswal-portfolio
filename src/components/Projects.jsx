'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { projectHref } from '@/lib/projects.js';
import { wipeTo } from '@/lib/pageWipe.js';

const pad = (n) => String(n).padStart(2, '0');

export default function Projects() {
  const ref = useRef(null);

  useEffect(() => {
    let mm = null;
    let cancelled = false;
    const root = ref.current;
    let gsapRef = null;
    let reduced = () => true;

    // Animated card → page transition; plain navigation for modified clicks / reduced motion.
    const onClick = (e) => {
      const card = e.target.closest('a.project-card');
      if (!card || !gsapRef || reduced()) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      wipeTo(card.getAttribute('href'), card, gsapRef);
    };
    root.addEventListener('click', onClick);

    loaderDone.then(async () => {
      const { gsap, reducedMotion } = await import('@/lib/motion.js');
      gsapRef = gsap;
      reduced = reducedMotion;
      if (cancelled || reducedMotion()) return; // markup = final state (grid on desktop, swipe on mobile)
      mm = gsap.matchMedia();

      // Desktop: pin the section and slide the track sideways as you scroll down.
      mm.add('(min-width: 1200px)', () => {
        root.classList.add('is-pinned');
        const pin = root.querySelector('.projects__pin');
        const track = root.querySelector('.projects__track');
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pin, pin: true, start: 'top top', end: () => `+=${dist()}`,
            scrub: 0.6, invalidateOnRefresh: true,
            // measure this long pin first: it adds scroll distance above every later section.
            // No anticipatePin: with smooth scrolling it pinned too early on the way back up,
            // so What I Do (and his avatar) slid over the cards.
            refreshPriority: 2,
          },
        });
        tl.to(track, { x: () => -dist(), ease: 'none' }, 0)
          .fromTo(root.querySelector('.projects__progress span'), { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
        return () => root.classList.remove('is-pinned');
      });

      gsap.from(root.querySelectorAll('.projects__head > *'), {
        opacity: 0, y: 40, duration: 0.8, ease: 'power3.out', stagger: 0.1,
        scrollTrigger: { trigger: root, start: 'clamp(top 75%)', once: true },
      });
    });
    return () => { cancelled = true; mm?.revert(); root.removeEventListener('click', onClick); };
  }, []);

  const total = pad(content.projects.length);

  return (
    <section id="projects" ref={ref}>
      <div className="projects__pin">
        <div className="projects__head">
          <h2 className="projects__heading">{content.labels.projects}</h2>
          <p className="projects__count" aria-hidden="true">{total}</p>
        </div>
        <ul className="projects__track">
          {content.projects.map((p, i) => (
            <li key={p.id}>
              <a className="project-card" href={projectHref(p.id)}>
                <span className="project-card__num">{pad(i + 1)}</span>
                <span className="project-card__badge">{p.badge}</span>
                <h3>{p.title}</h3>
                <p className="project-card__short">{p.short}</p>
                <ul className="project-card__chips" aria-label={content.labels.case.stack}>
                  {p.stack.slice(0, 4).map((s) => <li key={s}>{s}</li>)}
                </ul>
                <span className="project-card__cta">{content.labels.viewCase}<span aria-hidden="true">→</span></span>
              </a>
            </li>
          ))}
        </ul>
        <div className="projects__progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
