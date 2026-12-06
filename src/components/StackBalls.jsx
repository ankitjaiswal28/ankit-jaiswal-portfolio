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
      const { reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion() || !hasWebGL()) return;
      const el = ref.current;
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
