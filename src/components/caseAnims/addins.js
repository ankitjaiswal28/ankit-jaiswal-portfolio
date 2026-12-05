// Office Add-ins: a document checks out of the DMS into Word / Excel / PowerPoint, is edited, saved as
// a new version and checked back in — cycling through the three apps.
import content from '../../content.js';
import { gsap, esc, root, controller } from './util.js';

const L = content.anims.addins;
const IN_APP = { x: 210, y: 175 };
const IN_VAULT = { x: 620, y: 170 };

export function mount(container) {
  const el = root(container, 'addins', `
    <svg viewBox="0 0 800 330" role="img" aria-label="${esc(`${L.apps.join(' · ')} ⇄ ${L.vault}`)}">
      <g class="ad__window">
        <rect x="50" y="40" width="320" height="250" rx="14"/>
        <path class="ad__bar" d="M50 54a14 14 0 0 1 14-14h292a14 14 0 0 1 14 14v18H50z"/>
        <circle cx="72" cy="56" r="4"/><circle cx="86" cy="56" r="4"/><circle cx="100" cy="56" r="4"/>
        ${L.apps.map((a, i) => `<g class="ad__tab${i === 0 ? ' is-active' : ''}" transform="translate(${100 + i * 95} 92)"><rect x="-42" y="-13" width="84" height="26" rx="13"/><text y="4">${esc(a)}</text></g>`).join('')}
      </g>
      <g class="ad__vault">
        <rect x="520" y="60" width="200" height="220" rx="18"/>
        <g class="ad__lock" transform="translate(620 112)"><path class="ad__shackle" d="M-9 -2v-7a9 9 0 0 1 18 0v7"/><rect x="-13" y="-2" width="26" height="20" rx="4"/></g>
        <text x="620" y="262">${esc(L.vault)}</text>
      </g>
      <path class="ad__arc" d="M290 150 Q415 40 540 150"/>
      <g class="ad__doc" transform="translate(${IN_VAULT.x} ${IN_VAULT.y})">
        <rect x="-34" y="-44" width="68" height="88" rx="6"/>
        <path d="M-22 -26h44M-22 -12h44M-22 2h30M-22 16h40"/>
        <circle class="ad__ver" cx="28" cy="-38" r="9"/>
      </g>
      <g class="ad__status" transform="translate(410 310)"><rect x="-95" y="-16" width="190" height="32" rx="16"/><text y="5">${esc(L.steps.at(-1))}</text></g>
    </svg>`);

  const doc = el.querySelector('.ad__doc');
  const status = el.querySelector('.ad__status text');
  const shackle = el.querySelector('.ad__shackle');
  const tabs = [...el.querySelectorAll('.ad__tab')];
  const say = (i) => () => { status.textContent = L.steps[i]; };
  const move = (to) => ({ x: to.x, y: to.y, duration: 1, ease: 'power2.inOut' });

  return controller(el, () => {
    gsap.set(doc, { x: IN_VAULT.x, y: IN_VAULT.y });
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.6, delay: 0.3 });
    L.apps.forEach((_, a) => {
      tl.add(() => tabs.forEach((t, j) => t.classList.toggle('is-active', j === a)))
        .add(say(0)).to(shackle, { y: -6, duration: 0.3 })
        .to(doc, move(IN_APP))
        .add(say(1)).to(doc.querySelectorAll('path'), { opacity: 0.25, duration: 0.25, yoyo: true, repeat: 3, stagger: 0.08 })
        .add(say(2)).fromTo(doc.querySelector('.ad__ver'), { scale: 0, transformOrigin: 'center' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
        .add(say(3)).to(doc, move(IN_VAULT))
        .to(shackle, { y: 0, duration: 0.3 })
        .to({}, { duration: 0.8 });
    });
  });
}
