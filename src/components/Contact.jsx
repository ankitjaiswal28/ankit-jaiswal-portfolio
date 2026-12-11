'use client';

import { useEffect, useRef } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { Icon } from './Chrome.jsx';

const { contact, identity } = content;
const L = content.labels.contact;

const pin = <svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" /></svg>;

/** Ways to reach me: no form, just the details, each one a tap away. */
const WAYS = [
  { key: 'email', icon: Icon.mail, label: L.email, value: identity.email, href: `mailto:${identity.email}` },
  { key: 'linkedin', icon: Icon.linkedin, label: L.linkedin, value: identity.linkedin.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), href: identity.linkedin, external: true },
  { key: 'github', icon: Icon.github, label: L.github, value: identity.github.replace(/^https?:\/\/(www\.)?/, ''), href: identity.github, external: true },
  { key: 'location', icon: pin, label: L.location, value: identity.location },
];

export default function Contact() {
  const ref = useRef(null);

  useEffect(() => {
    let ctx = null;
    let cancelled = false;
    loaderDone.then(async () => {
      const { gsap, reducedMotion } = await import('@/lib/motion.js');
      if (cancelled || reducedMotion()) return;
      const root = ref.current;
      ctx = gsap.context(() => {
        gsap.timeline({ scrollTrigger: { trigger: root, start: 'clamp(top 75%)', once: true } })
          .from(root.querySelectorAll('.contact__eyebrow, .contact__heading'), { opacity: 0, y: 50, duration: 0.9, stagger: 0.1, ease: 'power3.out' })
          .from(root.querySelectorAll('.contact__badge'), { opacity: 0, y: 14, scale: 0.9, duration: 0.5, stagger: 0.07, ease: 'back.out(2)', clearProps: 'transform,opacity' }, 0.35)
          .from(root.querySelectorAll('.contact__way'), { opacity: 0, y: 30, duration: 0.7, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.45);
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  return (
    <section id="contact" ref={ref}>
      <p className="contact__eyebrow">{L.eyebrow}</p>
      <h2 className="contact__heading">{contact.heading}</h2>

      <div className="contact__open">
        <span>{L.openTo}</span>
        <ul>{contact.openTo.map((o) => <li key={o} className="contact__badge">{o}</li>)}</ul>
      </div>

      <ul className="contact__ways">
        {WAYS.map((w) => {
          const inner = (
            <>
              <span className="contact__icon" aria-hidden="true">{w.icon}</span>
              <span className="contact__text">
                <span className="contact__label">{w.label}</span>
                <span className="contact__value">{w.value}</span>
              </span>
            </>
          );
          return (
            <li key={w.key}>
              {w.href ? (
                <a className="contact__way" href={w.href} {...(w.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {inner}<span className="contact__arrow" aria-hidden="true">→</span>
                </a>
              ) : (
                <div className="contact__way">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
