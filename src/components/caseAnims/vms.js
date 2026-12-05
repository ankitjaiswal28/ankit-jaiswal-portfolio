// VMS: phone mock-up walking through the visitor flow, with the 7 steps listed beside it.
import content from '../../content.js';
import { gsap, esc, root, controller } from './util.js';

const L = content.anims.vms;
const P = 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
const QR = `<svg viewBox="0 0 24 24"><path ${P} d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/></svg>`;
const ICONS = [
  QR,
  `<svg viewBox="0 0 24 24"><path ${P} d="M6 3h9l3 3v15H6zM9 9h6M9 13h6M9 17h4"/></svg>`,
  `<svg viewBox="0 0 24 24"><circle ${P} cx="12" cy="8" r="3.5"/><path ${P} d="M5 20a7 7 0 0 1 14 0"/></svg>`,
  `<svg viewBox="0 0 24 24"><path ${P} d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/></svg>`,
  QR,
  `<svg viewBox="0 0 24 24"><path ${P} d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/></svg>`,
  `<svg viewBox="0 0 24 24"><circle ${P} cx="12" cy="12" r="9"/><path ${P} d="M8 12.5l2.5 2.5L16 9.5"/></svg>`,
];

export function mount(container) {
  const last = L.steps.length - 1;
  const el = root(container, 'vms', `
    <div class="vms__phone" aria-hidden="true">
      <div class="vms__notch"></div>
      ${L.steps.map((s, i) => `
        <div class="vms__screen${i === last ? ' is-active' : ''}">
          <span class="vms__icon">${ICONS[i]}</span>
          <strong>${esc(s)}</strong>
          ${i === 3 ? `<span class="vms__channels">${L.channels.map((c) => `<em>${esc(c)}</em>`).join('')}</span>` : ''}
        </div>`).join('')}
      <div class="vms__dots">${L.steps.map((_, i) => `<i class="${i === last ? 'is-active' : ''}"></i>`).join('')}</div>
    </div>
    <ol class="vms__steps">
      ${L.steps.map((s, i) => `<li class="vms__step is-done${i === last ? ' is-active' : ''}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(s)}</li>`).join('')}
    </ol>`);

  const screens = [...el.querySelectorAll('.vms__screen')];
  const dots = [...el.querySelectorAll('.vms__dots i')];
  const items = [...el.querySelectorAll('.vms__step')];

  const show = (i) => {
    screens.forEach((s, j) => s.classList.toggle('is-active', j === i));
    dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
    items.forEach((it, j) => { it.classList.toggle('is-active', j === i); it.classList.toggle('is-done', j <= i); });
  };

  return controller(el, () => {
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2, delay: 0.3 });
    L.steps.forEach((_, i) => {
      tl.add(() => show(i), i * 1.5)
        .fromTo(screens[i], { y: 24 }, { y: 0, duration: 0.5, ease: 'power3.out' }, i * 1.5); // opacity via .is-active (CSS)
    });
    tl.to({}, { duration: 1.5 });
  });
}
