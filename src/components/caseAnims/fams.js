// FAMS: asset lifecycle stepper + RFID "Asset Finder" radar pulse.
import content from '../../content.js';
import { gsap, esc, root, controller } from './util.js';

const L = content.anims.fams;
const X = (i) => 90 + i * 155;
const TAGS = [[-70, -40], [60, -75], [85, 30], [-40, 55], [20, -20]];
const TARGET = 2;

export function mount(container) {
  const steps = L.steps.map((s, i) => `
    <g class="fams__step is-done" transform="translate(${X(i)} 70)">
      <circle r="24"/><text class="fams__n" y="6">${i + 1}</text>
      <text class="fams__label" y="58">${esc(s)}</text>
    </g>`).join('');
  const tags = TAGS.map(([x, y], i) => `<circle class="fams__tag${i === TARGET ? ' is-target' : ''}" cx="${400 + x}" cy="${268 + y}" r="${i === TARGET ? 7 : 5}"/>`).join('');

  const el = root(container, 'fams', `
    <svg viewBox="0 0 800 390" role="img" aria-label="${esc(L.steps.join(' → '))}">
      <line class="fams__rail" x1="${X(0)}" y1="70" x2="${X(4)}" y2="70"/>
      <line class="fams__fill" x1="${X(0)}" y1="70" x2="${X(4)}" y2="70"/>
      ${steps}
      <circle class="fams__token" cx="${X(4)}" cy="70" r="9"/>
      <g class="fams__radar">
        <circle cx="400" cy="268" r="36"/><circle cx="400" cy="268" r="72"/><circle cx="400" cy="268" r="108"/>
        <line x1="292" y1="268" x2="508" y2="268"/><line x1="400" y1="160" x2="400" y2="376"/>
      </g>
      <circle class="fams__pulse" cx="400" cy="268" r="108"/>
      <circle class="fams__pulse" cx="400" cy="268" r="108"/>
      ${tags}
      <path class="fams__lead" d="M${400 + TAGS[TARGET][0] + 9} ${268 + TAGS[TARGET][1]} H560"/>
      <text class="fams__finder" x="570" y="${268 + TAGS[TARGET][1] + 6}">${esc(L.finder)}</text>
    </svg>`);

  const $ = (s) => el.querySelectorAll(s);
  const stepEls = [...$('.fams__step')];
  gsap.set($('.fams__pulse, .fams__token'), { opacity: 0 }); // final state: no token covering step 5

  return controller(el, () => {
    stepEls.forEach((s) => s.classList.remove('is-done'));
    const tl = gsap.timeline({ delay: 0.3 });
    tl.set($('.fams__token'), { attr: { cx: X(0) }, opacity: 1 }).set($('.fams__fill'), { attr: { x2: X(0) } });
    stepEls.forEach((s, i) => {
      if (i) {
        tl.to($('.fams__token'), { attr: { cx: X(i) }, duration: 0.7, ease: 'power2.inOut' })
          .to($('.fams__fill'), { attr: { x2: X(i) }, duration: 0.7, ease: 'power2.inOut' }, '<');
      }
      tl.add(() => s.classList.add('is-done')).to(s, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1, transformOrigin: 'center' });
    });
    tl.to($('.fams__token'), { opacity: 0, duration: 0.4 });
    // radar: expanding pulses forever, the target tag blinks
    tl.from($('.fams__radar, .fams__tag, .fams__lead, .fams__finder'), { opacity: 0, duration: 0.6, stagger: 0.05 }, '-=0.6');
    $('.fams__pulse').forEach((p, i) => gsap.fromTo(p, { attr: { r: 6 }, opacity: 0.9 },
      { attr: { r: 108 }, opacity: 0, duration: 2.2, ease: 'power1.out', repeat: -1, delay: 1.5 + i * 1.1 }));
    gsap.to($('.fams__tag.is-target'), { attr: { r: 10 }, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1.5 });
  });
}
