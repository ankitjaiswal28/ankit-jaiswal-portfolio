// Shared helpers for the case-study signature animations.
import gsap from 'gsap';

export { gsap };

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
/** Escape text for innerHTML templates. */
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ESC[c]);

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Create the .anim root inside the slot. Markup is the FINAL state; play() animates into it. */
export function root(container, name, html) {
  const el = document.createElement('div');
  el.className = `anim anim--${name}`;
  el.innerHTML = html;
  container.appendChild(el);
  return el;
}

/** Standard mount result: a gsap.context for cleanup plus play(). */
export function controller(el, play) {
  const ctx = gsap.context(() => {}, el);
  return {
    ctx,
    play: () => ctx.add(() => play(ctx)),
    destroy: () => { ctx.revert(); el.remove(); },
  };
}
