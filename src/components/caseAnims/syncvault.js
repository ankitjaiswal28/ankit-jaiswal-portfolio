// SyncVault: files flowing both ways between the Windows client and the virtual drive.
import content from '../../content.js';
import { gsap, esc, root, controller } from './util.js';

const L = content.anims.syncvault;
// quadratic Bézier arcs: up = client → drive, down = drive → client
const ARCS = [[[315, 112], [430, 10], [545, 118]], [[545, 172], [430, 268], [315, 168]]];
const at = ([a, c, b], t) => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
};
const FILES = [[0, 0.25], [0, 0.55], [0, 0.85], [1, 0.2], [1, 0.5], [1, 0.8]];
const P = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

export function mount(container) {
  const files = FILES.map(([arc, t]) => {
    const [x, y] = at(ARCS[arc], t);
    return `<g class="sv__file" transform="translate(${x} ${y})"><path d="M-10 -14h13l7 7v21h-20z"/><path class="sv__fold" d="M3 -14v7h7"/></g>`;
  }).join('');

  const el = root(container, 'syncvault', `
    <svg viewBox="0 0 800 310" role="img" aria-label="${esc(`${L.client} ⇄ ${L.drive}`)}">
      ${ARCS.map(([a, c, b]) => `<path class="sv__arc" d="M${a} Q${c} ${b}"/>`).join('')}
      <g class="sv__laptop">
        <rect x="95" y="62" width="220" height="146" rx="10"/><rect class="sv__screen" x="109" y="76" width="192" height="118" rx="4"/>
        <path d="M70 212h290l16 18H54z"/>
        <path class="sv__bars" d="M127 102h90M127 122h130M127 142h70M127 162h110"/>
      </g>
      <g class="sv__cloud">
        <path d="M560 200h150a46 46 0 0 0 0-92 60 60 0 0 0-114-16 48 48 0 0 0-36 108z"/>
        <g transform="translate(640 152)"><rect x="-30" y="-16" width="60" height="32" rx="6"/><circle cx="18" cy="0" r="3.5"/><path d="M-20 0h22"/></g>
      </g>
      <g class="sv__sync" transform="translate(430 140)"><g><path ${P} d="M-12 -4a12 12 0 0 1 21-6M12 4a12 12 0 0 1-21 6"/><path ${P} d="M9 -16v6h-6M-9 16v-6h6"/></g></g>
      ${files}
      <text class="sv__label" x="205" y="268">${esc(L.client)}</text>
      <text class="sv__label" x="640" y="268">${esc(L.drive)}</text>
    </svg>`);

  const fileEls = [...el.querySelectorAll('.sv__file')];

  return controller(el, () => {
    gsap.to(el.querySelector('.sv__sync > g'), { rotation: 360, svgOrigin: '0 0', duration: 3.2, ease: 'none', repeat: -1 });
    fileEls.forEach((f, i) => {
      const [arc] = FILES[i];
      const s = { t: 0 };
      gsap.fromTo(s, { t: 0 }, {
        t: 1, duration: 2.4, ease: 'power1.inOut', repeat: -1, delay: (i % 3) * 0.8 + arc * 0.4,
        onUpdate: () => {
          const [x, y] = at(ARCS[arc], s.t);
          f.setAttribute('transform', `translate(${x} ${y})`);
          f.style.opacity = String(Math.min(1, Math.sin(s.t * Math.PI) * 1.6));
        },
      });
    });
    gsap.fromTo(el.querySelectorAll('.sv__bars'), { opacity: 0.4 }, { opacity: 1, duration: 0.8, yoyo: true, repeat: -1 });
  });
}
