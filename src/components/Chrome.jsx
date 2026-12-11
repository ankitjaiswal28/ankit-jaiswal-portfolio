'use client';

import { useEffect, useRef, useState } from 'react';
import content from '@/content.js';
import { gsap, coarsePointer, reducedMotion } from '@/lib/motion.js';
import { getLenis } from '@/lib/boot.js';

export const Icon = {
  github: <svg viewBox="0 0 24 24"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.2.9 2.3v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" /></svg>,
  linkedin: <svg viewBox="0 0 24 24"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z" /></svg>,
  resume: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="M12 11v6" /><path d="m9.5 14.5 2.5 2.5 2.5-2.5" /></svg>,
  mail: <svg viewBox="0 0 24 24"><path d="M2 4h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 2v.5l10 6.3 10-6.3V6H2zm20 2.9-9.5 6a1 1 0 0 1-1 0L2 8.9V18h20V8.9z" /></svg>,
};

/**
 * Top nav, left social rail, custom cursor, and smooth in-page anchor scrolling.
 * On other pages (case studies) pass home={false}: nav links then point back to the home page.
 */
export default function Chrome({ home = true }) {
  const base = home ? '' : '/';
  const { name, email, github, linkedin } = content.identity;
  const cursorRef = useRef(null);
  const navRef = useRef(null);
  const railRef = useRef(null);
  const toggleRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // phone-width menu: Escape closes it and hands focus back to the toggle
  useEffect(() => {
    if (!menuOpen) return undefined;
    const lenis = getLenis();
    lenis?.stop(); // keep the page still behind the open menu
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); lenis?.start(); };
  }, [menuOpen]);

  // the social rail steps aside while the Projects cards slide past it on desktop
  useEffect(() => {
    const projects = home ? document.getElementById('projects') : null;
    if (!projects || !railRef.current) return undefined;
    const io = new IntersectionObserver(([entry]) => {
      railRef.current?.classList.toggle('is-away', entry.isIntersecting);
    }, { rootMargin: '-20% 0px -20% 0px' });
    io.observe(projects);
    return () => io.disconnect();
  }, [home]);

  // solid backdrop once the page is scrolled, so the bar never sits on top of section text
  useEffect(() => {
    const nav = navRef.current;
    const update = () => nav.classList.toggle('is-scrolled', window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const el = cursorRef.current;
    if (coarsePointer()) { el.hidden = true; return undefined; }
    const dur = reducedMotion() ? 0 : 0.35;
    const xTo = gsap.quickTo(el, 'x', { duration: dur, ease: 'power3' });
    const yTo = gsap.quickTo(el, 'y', { duration: dur, ease: 'power3' });
    const move = (e) => { xTo(e.clientX); yTo(e.clientY); };
    const over = (e) => el.classList.toggle('is-hover', !!e.target.closest('a, button, [data-cursor]'));
    window.addEventListener('pointermove', move);
    document.addEventListener('pointerover', over);
    return () => { window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over); };
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href') === '#') return;
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(target, { duration: 1.4 });
      else target.scrollIntoView();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <>
      <header className={`nav${menuOpen ? ' is-open' : ''}`} ref={navRef}>
        <a className="nav__logo" href={home ? '#hero' : '/'}>{name}</a>
        <a className="nav__email" href={`mailto:${email}`}>{email}</a>
        <nav className="nav__links" aria-label="Primary">
          <a href={`${base}#about`}>About</a><a href={`${base}#projects`}>Work</a><a href={`${base}#contact`}>Contact</a>
        </nav>
        <button
          ref={toggleRef}
          type="button"
          className="nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
          <span className="nav__toggle-bar" aria-hidden="true" />
          <span className="nav__toggle-bar" aria-hidden="true" />
        </button>
      </header>
      {/* phone-width menu (the inline links and the social rail are hidden below 768px) */}
      <div id="nav-menu" className="nav__menu" hidden={!menuOpen} onClick={(e) => {
        if (!e.target.closest('a')) return;
        getLenis()?.start(); // before the anchor handler below asks Lenis to scroll
        setMenuOpen(false);
      }}>
        <nav aria-label="Mobile">
          <a href={`${base}#about`}>About</a>
          <a href={`${base}#projects`}>Work</a>
          <a href={`${base}#contact`}>Contact</a>
        </nav>
        <ul className="nav__menu-social">
          <li><a href={github} target="_blank" rel="noopener">{Icon.github}<span>GitHub</span></a></li>
          <li><a href={linkedin} target="_blank" rel="noopener">{Icon.linkedin}<span>LinkedIn</span></a></li>
          <li><a href={`mailto:${email}`}>{Icon.mail}<span>{email}</span></a></li>
          <li><a href={content.resume.href} download={content.resume.fileName}>{Icon.resume}<span>{content.resume.railLabel}</span></a></li>
        </ul>
      </div>
      <aside className="rail" ref={railRef} aria-label="Social links">
        <a href={github} target="_blank" rel="noopener" aria-label="GitHub">{Icon.github}</a>
        <a href={linkedin} target="_blank" rel="noopener" aria-label="LinkedIn">{Icon.linkedin}</a>
        <a href={`mailto:${email}`} aria-label="Email">{Icon.mail}</a>
        <a href={content.resume.href} download={content.resume.fileName} aria-label={content.resume.railLabel}>{Icon.resume}</a>
      </aside>
      <div className="cursor" ref={cursorRef} aria-hidden="true" />
    </>
  );
}
