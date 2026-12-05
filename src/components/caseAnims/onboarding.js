// Onboarding: five-step checklist ticking through, with a progress bar.
import content from '../../content.js';
import { gsap, esc, root, controller } from './util.js';

const L = content.anims.onboarding;

export function mount(container) {
  const el = root(container, 'onboarding', `
    <div class="onb__card">
      <div class="onb__progress"><span></span></div>
      <ol class="onb__list">
        ${L.steps.map((s, i) => `
          <li class="onb__step is-done${i === L.steps.length - 1 ? ' is-final' : ''}">
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14"/><path class="onb__tick" d="M10 16.5l4 4 8-9"/></svg>
            <span>${esc(s)}</span>
          </li>`).join('')}
      </ol>
    </div>`);

  const steps = [...el.querySelectorAll('.onb__step')];
  const bar = el.querySelector('.onb__progress span');

  return controller(el, () => {
    steps.forEach((s) => s.classList.remove('is-done'));
    gsap.set(bar, { scaleX: 0 });
    gsap.set(el.querySelectorAll('.onb__tick'), { strokeDashoffset: 20 });
    const tl = gsap.timeline({ delay: 0.5 });
    steps.forEach((s, i) => {
      tl.add(() => s.classList.add('is-done'))
        .to(s.querySelector('.onb__tick'), { strokeDashoffset: 0, duration: 0.35, ease: 'power2.out' })
        .to(bar, { scaleX: (i + 1) / steps.length, duration: 0.5, ease: 'power2.out' }, '<')
        .to({}, { duration: 0.35 });
    });
    tl.fromTo(steps.at(-1), { scale: 1 }, { scale: 1.04, duration: 0.25, yoyo: true, repeat: 1 });
  });
}
