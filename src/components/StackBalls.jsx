'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { STACK_ICONS } from '@/lib/stackIcons.js';

const { stack, labels } = content;

function hasWebGL() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}

/**
 * The tech-stack ball pit (lives in About, beside the statement). Physics is built when it first nears the
 * viewport and runs only while visible; reduced motion / no WebGL keeps the static logo grid.
 */
export default function StackBalls({ className = '' }) {
  const ref = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let stage = null;
    let io = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { reducedMotion, ScrollTrigger } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion() || !hasWebGL()) return;
      const el = ref.current;
      // Take the ball pit's final (square) size straight away, while the visitor is still at the top.
      // Switching later, when it scrolled into view, shrank the box by several hundred pixels after the
      // scroll animations below had measured, so Tech Stack showed an empty gap until you scrolled past it.
      setLive(true);
      requestAnimationFrame(() => requestAnimationFrame(() => ScrollTrigger.refresh()));
      const balls = import('@/three/balls.js'); // fetch the code now, so the box isn't empty when it scrolls in
      let loading = null;
      io = new IntersectionObserver(async ([entry]) => {
        if (!entry.isIntersecting) { stage?.stop(); return; }
        if (!stage) {
          loading ??= balls.then(({ BallsStage }) => {
            if (cancelled) return null;
            const items = stack.balls.map((name) => ({ name, path: STACK_ICONS[name] || null }));
            stage = new BallsStage(el.querySelector('.stack__canvas'), items);
            window.__balls = stage;
            return stage;
          });
          await loading;
        }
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
    <div className={className}>
      <div ref={ref} className={`stack__stage${live ? ' is-live' : ''}`}>
        <canvas className="stack__canvas" aria-hidden="true" />
        <ul className="stack__logos" aria-label={labels.stack.heading}>
          {stack.balls.map((name) => (
            <li key={name}>
              {STACK_ICONS[name]
                ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d={STACK_ICONS[name]} /></svg>
                : <span className="stack__logo-text" aria-hidden="true">{name}</span>}
              <span className="stack__logo-name">{name}</span>
            </li>
          ))}
        </ul>
      </div>
      {live && <p className="stack__hint">{labels.stack.hint}</p>}
    </div>
  );
}
