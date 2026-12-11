'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { startHero } from './heroStart.js';

export default function Hero() {
  const id = content.identity;
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    loaderDone.then(([, avatarBuffer]) => startHero(avatarBuffer, ref.current));
  }, []);

  const titleParts = id.title.split(' · ');

  return (
    <section id="hero" ref={ref}>
      <div className="hero__stage">
        <canvas className="hero__canvas" aria-label={`3D avatar of ${id.name}`} role="img" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero__fallback" src="/img/avatar-fallback.png" alt={`3D avatar of ${id.name}`} hidden />
        <div className="hero__halo" aria-hidden="true" />
      </div>
      <div className="hero__left">
        <p className="hero__hello">{id.greeting}</p>
        <h1 className="hero__name">{id.name}</h1>
        <ul className="hero__facts">
          <li>{id.experience}</li>
          <li>{content.company}</li>
          <li>{id.location}</li>
        </ul>
      </div>
      <div className="hero__right">
        <p className="hero__title" aria-label={id.title}>
          {titleParts.map((t, i) => <span key={t}>{t}{i < titleParts.length - 1 ? ' ·' : ''}</span>)}
        </p>
        <p className="hero__rotate" aria-live="polite">
          {id.rotating.map((r, i) => <span key={r} className={i === 0 ? 'is-active' : ''}>{r}</span>)}
        </p>
        <div className="hero__open">
          <p className="hero__open-label">{content.labels.contact.openTo}</p>
          <ul>{content.contact.openTo.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      </div>
      <p className="hero__tagline">{id.tagline}</p>
      <a className="hero__scroll" href="#about" aria-label="Scroll to About">
        <span className="hero__scroll-text" aria-hidden="true">{content.labels.scroll}</span>
        <span className="hero__mouse" aria-hidden="true"><span /></span>
      </a>
    </section>
  );
}
