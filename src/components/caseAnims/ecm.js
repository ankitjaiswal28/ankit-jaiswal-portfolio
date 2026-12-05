// ECM: service graph with Monolith ↔ Microservices toggle, plus a business-query search demo.
import content from '../../content.js';
import { gsap, esc, root, controller, reduced } from './util.js';

const L = content.anims.ecm;
const SERVICES = content.projects.find((p) => p.id === 'ecm').services.map((s) => s.name.replace(' Service', ''));
// Two layouts: wide (services on an ellipse round the gateway) and compact (narrow screens: gateway on
// top, services in two columns) so the labels stay readable on phones.
const WIDE = {
  box: '0 0 800 300', hub: { x: 400, y: 150 }, monoRect: [200, 22, 400, 256],
  micro: SERVICES.map((_, i) => {
    const a = (i / SERVICES.length) * Math.PI * 2 - Math.PI / 2;
    return { x: 400 + Math.cos(a) * 305, y: 150 + Math.sin(a) * 112 };
  }),
  mono: SERVICES.map((_, i) => ({ x: i % 2 ? 490 : 310, y: 92 + Math.floor(i / 2) * 50 })),
};
const col = (i, n, y0, dy) => ({ x: i === n - 1 && n % 2 ? 180 : i % 2 ? 265 : 95, y: y0 + Math.floor(i / 2) * dy });
const COMPACT = {
  box: '0 0 360 420', hub: { x: 180, y: 34 }, monoRect: [8, 96, 344, 300],
  micro: SERVICES.map((_, i) => col(i, SERVICES.length, 130, 72)),
  mono: SERVICES.map((_, i) => col(i, SERVICES.length, 160, 62)),
};

export function mount(container) {
  const G = container.clientWidth < 560 ? COMPACT : WIDE;
  const { hub: HUB, micro, mono } = G;
  const [mx, my, mw, mh] = G.monoRect;
  const nodes = SERVICES.map((name, i) => `
    <line class="ecm__edge" x1="${HUB.x}" y1="${HUB.y}" x2="${micro[i].x}" y2="${micro[i].y}"/>
    <circle class="ecm__packet" r="3.5" cx="${HUB.x}" cy="${HUB.y}"/>`).join('')
    + SERVICES.map((name) => `
    <g class="ecm__node"><rect x="-72" y="-17" width="144" height="34" rx="9"/><text y="5">${esc(name)}</text></g>`).join('');

  const el = root(container, 'ecm', `
    <button type="button" class="anim__pill ecm__toggle" aria-pressed="true">${esc(L.micro)}</button>
    <svg class="ecm__graph" viewBox="${G.box}" role="img" aria-label="${esc(L.micro)}">
      <g class="ecm__mono"><rect x="${mx}" y="${my}" width="${mw}" height="${mh}" rx="18"/><text x="${mx + mw / 2}" y="${my + 34}">${esc(L.monolith)}</text></g>
      ${nodes}
      <g class="ecm__hub" transform="translate(${HUB.x} ${HUB.y})"><rect x="-92" y="-22" width="184" height="44" rx="11"/><text y="5">${esc(L.gateway)}</text></g>
    </svg>
    <div class="ecm__search">
      <div class="ecm__bar"><span class="ecm__label">${esc(L.search)}</span><span class="ecm__query">${esc(L.query)}</span><i class="ecm__caret"></i></div>
      <div class="ecm__flow">
        ${L.steps.map((s, i) => `<span class="ecm__chip">${esc(i === 0 ? `${s}: ${L.filter}` : s)}</span>`).join('<span class="ecm__arrow">→</span>')}
        <span class="ecm__target">${esc(L.target)}</span>
      </div>
      <div class="ecm__rows"><i></i><i></i><i></i></div>
    </div>`);

  const $ = (s) => el.querySelectorAll(s);
  const svg = el.querySelector('svg');
  const toggle = el.querySelector('.ecm__toggle');
  const nodeEls = [...$('.ecm__node')];
  const packets = [...$('.ecm__packet')];
  let packetTl = null;
  let mode = 'micro';

  // Final state = microservices layout.
  nodeEls.forEach((n, i) => gsap.set(n, { x: micro[i].x, y: micro[i].y }));
  gsap.set($('.ecm__mono'), { opacity: 0 });
  gsap.set(packets, { opacity: 0 });

  function runPackets() {
    packetTl?.kill();
    packetTl = gsap.timeline({ repeat: -1 });
    packets.forEach((p, i) => packetTl.fromTo(p, { attr: { cx: HUB.x, cy: HUB.y }, opacity: 1 },
      { attr: { cx: micro[i].x, cy: micro[i].y }, opacity: 0.2, duration: 1.1, ease: 'power1.in' }, i * 0.22));
  }

  function setMode(next, dur = reduced() ? 0 : 0.9) {
    mode = next;
    const isMicro = next === 'micro';
    const pos = isMicro ? micro : mono;
    nodeEls.forEach((n, i) => gsap.to(n, { x: pos[i].x, y: pos[i].y, duration: dur, ease: 'power3.inOut', delay: dur ? i * 0.04 : 0 }));
    gsap.to($('.ecm__edge, .ecm__hub'), { opacity: isMicro ? 1 : 0, duration: dur * 0.7, delay: isMicro ? dur * 0.4 : 0 });
    gsap.to($('.ecm__mono'), { opacity: isMicro ? 0 : 1, duration: dur * 0.7 });
    toggle.textContent = isMicro ? L.micro : L.monolith;
    toggle.setAttribute('aria-pressed', String(isMicro));
    svg.setAttribute('aria-label', toggle.textContent);
    if (isMicro && !reduced()) runPackets();
    else { packetTl?.kill(); gsap.set(packets, { opacity: 0 }); }
  }

  const c = controller(el, () => {
    const q = el.querySelector('.ecm__query');
    const chars = { n: 0 };
    setMode('mono', 0);
    q.textContent = '';
    gsap.timeline({ delay: 0.4 })
      .add(() => setMode('micro'), 0.6)
      .to(chars, {
        n: L.query.length, duration: 1.6, ease: 'none',
        onUpdate: () => { q.textContent = L.query.slice(0, Math.round(chars.n)); },
      }, 1.4)
      .from($('.ecm__chip, .ecm__arrow'), { opacity: 0, y: 10, stagger: 0.18, duration: 0.4 }, '>')
      .from($('.ecm__rows i'), { scaleX: 0, transformOrigin: 'left', stagger: 0.12, duration: 0.5, ease: 'power3.out' }, '>-0.1')
      .from($('.ecm__target'), { opacity: 0, x: -10, duration: 0.5 }, '<');
  });

  toggle.addEventListener('click', () => c.ctx.add(() => setMode(mode === 'micro' ? 'mono' : 'micro')));
  const destroy = c.destroy;
  return { play: c.play, destroy: () => { packetTl?.kill(); destroy(); } };
}
