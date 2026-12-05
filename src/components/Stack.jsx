'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { ALL, filterGroups } from '@/lib/stack.js';
import { STACK_ICONS } from '@/lib/stackIcons.js';

const { stack, labels } = content;

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

export default function Stack() {
  const ref = useRef(null);
  const [filter, setFilter] = useState(ALL);
  const [live, setLive] = useState(false);
  const shown = filterGroups(stack.groups, filter);

  // Entrance motion
  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return;
      const root = ref.current;
      ctx = gsap.context(() => {
        gsap.timeline({ scrollTrigger: { trigger: root, start: 'clamp(top 75%)', once: true } })
          .from(root.querySelector('.stack__heading'), { opacity: 0, y: 40, duration: 0.8, ease: 'power3.out' })
          .from(root.querySelector('.stack__stage'), { opacity: 0, scale: 0.94, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.1)
          .from(root.querySelectorAll('.stack__filter'), { opacity: 0, y: 16, duration: 0.5, stagger: 0.04, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.3);
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  // Physics balls: built when the section first nears the viewport, running only while it is visible.
  useEffect(() => {
    let stage = null;
    let io = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion() || !hasWebGL()) return; // static logo grid stays
      const el = ref.current.querySelector('.stack__stage');
      let loading = null;
      io = new IntersectionObserver(async ([entry]) => {
        if (!entry.isIntersecting) { stage?.stop(); return; }
        if (!stage) {
          loading ??= import('@/three/balls.js').then(({ BallsStage }) => {
            if (cancelled) return null;
            const items = stack.balls.map((name) => ({ name, path: STACK_ICONS[name] || null }));
            stage = new BallsStage(el.querySelector('.stack__canvas'), items);
            window.__balls = stage;
            setLive(true);
            return stage;
          });
          await loading;
        }
        // still on screen once loaded?
        const r = el.getBoundingClientRect();
        if (stage && r.bottom > 0 && r.top < innerHeight) stage.start();
      }, { threshold: 0 });
      io.observe(el);
    });
    return () => {
      cancelled = true;
      io?.disconnect();
      stage?.dispose();
      if (window.__balls === stage) delete window.__balls;
    };
  }, []);

  return (
    <section id="stack" ref={ref}>
      <h2 className="stack__heading">{labels.stack.heading}</h2>

      <div className={`stack__stage${live ? ' is-live' : ''}`}>
        <canvas className="stack__canvas" aria-hidden="true" />
        <ul className="stack__logos">
          {stack.balls.map((name) => (
            <li key={name}>
              {STACK_ICONS[name]
                ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STACK_ICONS[name]} /></svg>
                : <span className="stack__logo-text" aria-hidden="true">{name}</span>}
              <span className="stack__logo-name">{name}</span>
            </li>
          ))}
        </ul>
        {live && <p className="stack__hint">{labels.stack.hint}</p>}
      </div>

      <div className="stack__filters" role="group" aria-label={labels.stack.heading}>
        {[ALL, ...stack.groups.map((g) => g.name)].map((key) => (
          <button key={key} type="button" className="stack__filter" aria-pressed={filter === key} onClick={() => setFilter(key)}>
            {key === ALL ? labels.stack.all : key}
          </button>
        ))}
      </div>

      <div className="stack__groups">
        {stack.groups.map((g) => (
          <div key={g.name} className="stack__group" hidden={!shown.includes(g)}>
            <h3>{g.name}</h3>
            <ul>{g.items.map((it) => <li key={it} className="stack__chip">{it}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}
