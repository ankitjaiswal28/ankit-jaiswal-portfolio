import { gsap, reducedMotion } from './motion.js';

/**
 * Shows progress until every task settles or the timeout hits, then plays the exit.
 * @param {Array<(onProgress:(p:number)=>void)=>Promise<any>>} tasks
 * @param {{ root: HTMLElement, timeoutMs?: number }} opts
 * @returns {Promise<any[]>} task results (null for failed/timed-out tasks)
 */
export async function runLoader(tasks, { root, timeoutMs = 12000 }) {
  const pctEl = root.querySelector('.loader__pct');
  const parts = tasks.map(() => 0);
  let shown = 0;
  const target = () => parts.reduce((a, b) => a + b, 0) / parts.length;
  const tick = () => {
    shown += (target() - shown) * 0.12;
    pctEl.textContent = `${Math.round(shown * 100)}%`;
  };
  gsap.ticker.add(tick);

  const all = Promise.allSettled(tasks.map((t, i) => t((p) => { parts[i] = p; })));
  const results = await Promise.race([all, new Promise((r) => setTimeout(r, timeoutMs))]);
  parts.fill(1);
  await new Promise((r) => setTimeout(r, reducedMotion() ? 0 : 450));
  gsap.ticker.remove(tick);
  pctEl.textContent = '100%';

  if (!reducedMotion()) {
    await gsap.timeline()
      .to(root.querySelector('.loader__pill'), { scale: 0.9, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .to(root, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '-=0.05');
  }
  root.hidden = true;
  document.body.classList.remove('is-loading');
  return Array.isArray(results) ? results.map((r) => (r.status === 'fulfilled' ? r.value : null)) : [];
}
