import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function coarsePointer() {
  return window.matchMedia('(pointer: coarse)').matches;
}

/** Smooth scroll + ScrollTrigger wiring. Returns { lenis } (null when reduced motion). */
export function initMotion() {
  if (reducedMotion()) return { lenis: null };
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  keepFocusAcrossRefresh();
  return { lenis };
}

// ScrollTrigger.refresh() briefly swaps pinned sections out of their pin-spacers, which blurs
// whatever was focused inside them (e.g. a project card a keyboard user just tabbed to).
function keepFocusAcrossRefresh() {
  let kept = null;
  ScrollTrigger.addEventListener('refreshInit', () => {
    const el = document.activeElement;
    kept = el && el !== document.body ? el : null;
  });
  ScrollTrigger.addEventListener('refresh', () => {
    if (kept?.isConnected && document.activeElement !== kept) kept.focus({ preventScroll: true });
    kept = null;
  });
}

/** Wrap each character in <span class="char">, grouped in unbreakable <span class="word">. */
export function splitChars(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const chars = [];
  text.split(/\s+/).forEach((word, wi) => {
    if (wi) el.appendChild(document.createTextNode(' '));
    const w = document.createElement('span');
    w.className = 'word';
    w.setAttribute('aria-hidden', 'true');
    for (const ch of word) {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch;
      w.appendChild(s);
      chars.push(s);
    }
    el.appendChild(w);
  });
  return chars;
}

export { gsap, ScrollTrigger };

/**
 * Split an element's text into visual lines: <span class="line"><span class="line__inner">…</span></span>.
 * Returns { lines: innerSpans[], revert() } — revert restores the plain text.
 */
export function splitLines(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  const words = text.split(/\s+/).map((w, i) => {
    if (i) el.appendChild(document.createTextNode(' '));
    const s = document.createElement('span');
    s.className = 'word';
    s.textContent = w;
    el.appendChild(s);
    return s;
  });
  const rows = [];
  let top = null;
  for (const w of words) {
    if (w.offsetTop !== top) { rows.push([]); top = w.offsetTop; }
    rows[rows.length - 1].push(w.textContent);
  }
  el.textContent = '';
  const lines = rows.map((r) => {
    const line = document.createElement('span');
    line.className = 'line';
    line.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'line__inner';
    inner.textContent = r.join(' ');
    line.appendChild(inner);
    el.appendChild(line);
    return inner;
  });
  return { lines, revert: () => { el.textContent = text; } };
}
