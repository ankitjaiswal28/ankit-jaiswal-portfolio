'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { loaderDone } from '@/lib/boot.js';
import { validateContact, submitContact, mailtoHref } from '@/lib/contact.js';
import { Icon } from './Chrome.jsx';

const { contact, identity } = content;
const L = content.labels.contact;
const FIELDS = ['name', 'email', 'message'];

export default function Contact() {
  const ref = useRef(null);
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [draft, setDraft] = useState({ name: '', message: '' }); // pre-fills the mailto fallback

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
          .from(root.querySelectorAll('.contact__form, .contact__direct'), { opacity: 0, y: 40, duration: 0.9, stagger: 0.12, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.45);
      }, root);
    });
    return () => { cancelled = true; ctx?.revert(); };
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const fields = Object.fromEntries(['name', 'email', 'message', 'company'].map((k) => [k, String(fd.get(k) || '')]));
    const errs = validateContact(fields);
    setErrors(errs);
    const firstBad = FIELDS.find((f) => errs[f]);
    if (firstBad) { formRef.current.querySelector(`#contact-${firstBad}`).focus(); return; }
    setDraft({ name: fields.name, message: fields.message });
    setStatus('sending');
    const res = await submitContact(fields);
    if (res.ok) { setStatus('sent'); formRef.current.reset(); } else setStatus('failed');
  };

  const clearError = (f) => () => errors[f] && setErrors((prev) => ({ ...prev, [f]: false }));

  const field = (f, input) => (
    <div className={`field${errors[f] ? ' is-invalid' : ''}`}>
      <label htmlFor={`contact-${f}`}>{L[f]}</label>
      {input}
      <p className="field__error" id={`contact-${f}-error`} hidden={!errors[f]}>{L.errors[f]}</p>
    </div>
  );
  const aria = (f) => ({ 'aria-invalid': errors[f] ? 'true' : 'false', 'aria-describedby': `contact-${f}-error`, onInput: clearError(f) });

  return (
    <section id="contact" ref={ref}>
      <p className="contact__eyebrow">{L.eyebrow}</p>
      <h2 className="contact__heading">{contact.heading}</h2>

      <div className="contact__open">
        <span>{L.openTo}</span>
        <ul>{contact.openTo.map((o) => <li key={o} className="contact__badge">{o}</li>)}</ul>
      </div>

      <div className="contact__grid">
        <form ref={formRef} className="contact__form" noValidate onSubmit={onSubmit}>
          {field('name', <input id="contact-name" name="name" type="text" autoComplete="name" {...aria('name')} />)}
          {field('email', <input id="contact-email" name="email" type="email" autoComplete="email" {...aria('email')} />)}
          {field('message', <textarea id="contact-message" name="message" rows={5} {...aria('message')} />)}
          {/* honeypot: hidden from people, bots fill it */}
          <div className="contact__hp" aria-hidden="true">
            <label htmlFor="contact-company">Company</label>
            <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
          </div>
          <button type="submit" className="contact__send" disabled={status === 'sending'}>
            {status === 'sending' ? L.sending : L.send}<span aria-hidden="true">→</span>
          </button>
          <div className="contact__status" role="status" aria-live="polite">
            {status === 'sent' && <p className="is-ok">{L.sent}</p>}
            {status === 'failed' && (
              <p className="is-failed">
                {L.failed}{' '}
                <a href={mailtoHref(identity.email, draft, L.subject)}>{L.direct}</a>
              </p>
            )}
          </div>
        </form>

        <div className="contact__direct">
          <p>{L.or}</p>
          <ul>
            <li><a href={`mailto:${identity.email}`}>{Icon.mail}<span>{identity.email}</span></a></li>
            <li><a href={identity.linkedin} target="_blank" rel="noopener noreferrer">{Icon.linkedin}<span>LinkedIn</span></a></li>
            <li><a href={identity.github} target="_blank" rel="noopener noreferrer">{Icon.github}<span>GitHub</span></a></li>
          </ul>
        </div>
      </div>
    </section>
  );
}
