// Card → case-study transition. An accent panel grows from the clicked card to fill the screen,
// then the browser loads the case-study page, which starts covered and wipes the panel away (CSS).

/** Leave via a wipe that starts from `fromEl`'s rectangle. Falls back to a plain navigation. */
export function wipeTo(href, fromEl, gsap) {
  const r = fromEl.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'page-wipe';
  el.setAttribute('aria-hidden', 'true');
  const inset = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 14px)`;
  el.style.clipPath = inset;
  document.body.appendChild(el);
  gsap.to(el, {
    clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 0.6, ease: 'power3.inOut',
    onComplete: () => window.location.assign(href),
  });
  // Coming back with the browser's Back button restores this page from the bfcache — drop the panel.
  window.addEventListener('pageshow', () => el.remove(), { once: true });
}
