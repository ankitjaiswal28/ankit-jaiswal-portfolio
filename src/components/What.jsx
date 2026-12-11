'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { loaderDone, avatarReady } from '@/lib/boot.js';
import { whatPhase } from '@/lib/whatPhase.js';

export default function What() {
  const ref = useRef(null);
  const [open, setOpen] = useState(() => content.whatIDo.map((_, i) => i === 0));
  const toggle = (i) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)));

  useEffect(() => {
    let mm = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, ScrollTrigger, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // final state is the markup: no pin, avatar stays idle in the hero
      const stage = await avatarReady;
      if (cancelled) return;
      const root = ref.current;
      mm = gsap.matchMedia();

      // Pinned avatar scene is desktop-only; tablet/mobile get the stacked cards.
      mm.add('(min-width: 1200px)', () => {
        const pin = root.querySelector('.what__pin');
        const canvas = root.querySelector('.what__canvas');
        if (stage) root.classList.add('is-live');

        // Heading and cards slide in while the section scrolls up into view, so they are in place
        // by the time the pin starts — the section never shows the avatar alone on an empty stage.
        const reveal = gsap.timeline({ defaults: { ease: 'power2.out' } })
          .from(root.querySelector('.what__heading'), { opacity: 0, y: 40, duration: 0.4 }, 0)
          .from(root.querySelectorAll('.what__card'), { x: 120, opacity: 0, stagger: 0.12, duration: 0.5 }, 0.15);
        const revealST = ScrollTrigger.create({
          trigger: root, start: 'top 75%', end: 'top 10%', scrub: 0.6, animation: reveal,
        });

        const apply = (p) => {
          if (!stage) return;
          const ph = whatPhase(p);
          stage.setScrollPose(ph.turn);
          stage.setDesk(ph.desk);
          stage.setChair(ph.chair);
          if (ph.typing) stage.play('typing', { fade: 0.35 });
          else stage.scrub('sit', ph.sit);
        };
        const standUp = () => {
          if (!stage) return;
          stage.setScrollPose(0);
          stage.setDesk(0);
          stage.setChair(0);
          stage.play('idle', { fade: 0.5 });
        };
        const backToHero = () => { standUp(); stage?.detach(); };

        // He is drawn into this section's stage as soon as it starts scrolling in (standing, idle),
        // so the stage is never empty and he doesn't pop in when the pin starts.
        const entry = ScrollTrigger.create({
          trigger: pin, start: 'top bottom', end: 'top top',
          onEnter: () => stage?.attach(canvas),
          onEnterBack: () => stage?.attach(canvas),
          onLeaveBack: backToHero,
        });

        const st = ScrollTrigger.create({
          trigger: pin, pin: true, start: 'top top', end: '+=150%',
          refreshPriority: 1, // measure this pin first: it adds scroll distance above every later section
          onEnter: () => stage?.attach(canvas),
          onEnterBack: () => stage?.attach(canvas),
          onLeaveBack: standUp,
          onUpdate: (self) => apply(self.progress),
        });
        // This pin is created after the avatar is ready, i.e. after sections below may already have
        // measured their triggers — re-measure everything now that the pin spacing exists.
        ScrollTrigger.refresh();
        // loaded (or scroll-restored) inside or below the section
        if (entry.isActive || st.progress > 0) stage?.attach(canvas);
        if (st.progress > 0) apply(st.progress);

        return () => { entry.kill(); revealST.kill(); root.classList.remove('is-live'); backToHero(); };
      });
    });
    return () => { cancelled = true; mm?.revert(); };
  }, []);

  return (
    <section id="what" ref={ref}>
      <div className="what__pin">
        <div className="what__stage" aria-hidden="true">
          <canvas className="what__canvas" />
        </div>
        <div className="what__content">
          <h2 className="what__heading">{content.labels.whatIDo}</h2>
          <ul className="what__cards">
            {content.whatIDo.map((c, i) => (
              <li key={c.title} className={`what__card${open[i] ? ' is-open' : ''}`}>
                <span className="what__index" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <h3>
                  <button type="button" aria-expanded={open[i]} aria-controls={`what-body-${i}`} onClick={() => toggle(i)}>
                    {c.title}
                    <span className="what__icon" aria-hidden="true" />
                  </button>
                </h3>
                <div className="what__body" id={`what-body-${i}`} role="region" aria-label={c.title}>
                  <p>{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
