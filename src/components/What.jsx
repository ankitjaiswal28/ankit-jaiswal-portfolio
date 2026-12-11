'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { loaderDone, avatarReady } from '@/lib/boot.js';
import { whatPhase, SIT_END } from '@/lib/whatPhase.js';

export default function What() {
  const ref = useRef(null);
  const [open, setOpen] = useState(() => content.whatIDo.map((_, i) => i === 0));
  const toggle = (i) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)));

  useEffect(() => {
    let mm = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, ScrollTrigger, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return; // final state is the markup: avatar stays idle in the hero
      const stage = await avatarReady;
      if (cancelled) return;
      const root = ref.current;
      mm = gsap.matchMedia();

      // Avatar scene is desktop-only; tablet/mobile get the stacked cards.
      mm.add('(min-width: 1200px)', () => {
        const canvas = root.querySelector('.what__canvas');
        if (stage) root.classList.add('is-live');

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

        // The section plays by itself once the visitor reaches it (no scroll-scrubbing, no pin):
        // heading and cards slide in while he turns to the desk and sits down, then he types.
        const reveal = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
          .from(root.querySelector('.what__heading'), { opacity: 0, y: 40, duration: 0.6 }, 0)
          .from(root.querySelectorAll('.what__card'), { x: 120, opacity: 0, stagger: 0.12, duration: 0.7 }, 0.2);
        const intro = { t: 0 }; // 0 = standing, 1 = seated (maps onto whatPhase 0..SIT_END)
        let introTween = null;
        const playIn = () => {
          stage?.attach(canvas);
          reveal.play();
          introTween?.kill();
          introTween = gsap.to(intro, {
            t: 1, duration: 1.8, ease: 'power1.inOut',
            onUpdate: () => apply(intro.t * SIT_END),
            onComplete: () => apply(1), // seated → typing loop
          });
        };
        const playOut = () => {
          introTween?.kill();
          intro.t = 0;
          reveal.reverse();
          standUp();
        };

        // He is drawn into this section's stage as soon as it starts scrolling in (standing, idle),
        // so the stage is never empty and he doesn't pop in.
        const entry = ScrollTrigger.create({
          trigger: root, start: 'top bottom',
          onEnter: () => stage?.attach(canvas),
          onEnterBack: () => stage?.attach(canvas),
          onLeaveBack: backToHero,
        });
        // "Reached" = the section fills most of the screen.
        const arrive = ScrollTrigger.create({
          trigger: root, start: 'top 70%',
          onEnter: playIn,
          onLeaveBack: playOut,
        });
        // Layout changed (is-live) after other sections measured their triggers — re-measure.
        ScrollTrigger.refresh();
        // loaded (or scroll-restored) at or below the section: show the finished state at once
        if (entry.progress > 0 || entry.isActive) stage?.attach(canvas);
        if (arrive.progress > 0) { reveal.progress(1); intro.t = 1; apply(1); }

        return () => {
          entry.kill(); arrive.kill(); introTween?.kill(); reveal.kill();
          root.classList.remove('is-live'); backToHero();
        };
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
