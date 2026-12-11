import { gsap, splitChars, reducedMotion, coarsePointer } from '../lib/motion.js';
import { setAvatar } from '../lib/boot.js';

/** Starts the avatar (or fallback) and intro motion. Returns the AvatarStage or null. */
export async function startHero(avatarBuffer, root) {
  const canvas = root.querySelector('.hero__canvas');
  const fallback = root.querySelector('.hero__fallback');
  let stage = null;

  if (avatarBuffer) {
    try {
      // three.js is loaded on demand so it stays out of the first page bundle
      const { AvatarStage, webglAvailable } = await import('../three/avatar.js');
      if (!webglAvailable()) throw new Error('WebGL2 unavailable');
      stage = new AvatarStage(canvas);
      await stage.load(avatarBuffer);
      if (reducedMotion()) stage.play('idle', { fade: 0 });
      else { stage.lively = true; stage.wave({ fade: 0 }); }
      window.__avatar = stage;
      if (!coarsePointer()) {
        window.addEventListener('pointermove', (e) => {
          stage.lookAt((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        });
      }
    } catch (err) {
      console.warn('Avatar failed, using fallback', err);
      stage?.dispose();
      stage = null;
    }
  }
  if (!stage) {
    canvas.hidden = true;
    fallback.hidden = false;
  }
  setAvatar(stage);
  if (stage) renderOnlyWhenVisible(stage);

  introMotion(root);
  rotateTitles(root);
  return stage;
}

/** Stop the render loop while neither the hero nor What I Do (where the avatar is drawn) is on screen. */
function renderOnlyWhenVisible(stage) {
  const sections = ['hero', 'what'].map((id) => document.getElementById(id)).filter(Boolean);
  const visible = new Set();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    if (visible.size) stage.start(); else stage.stop();
  }, { rootMargin: '200px 0px' });
  sections.forEach((s) => io.observe(s));
}

function introMotion(root) {
  const nameChars = splitChars(root.querySelector('.hero__name'));
  if (reducedMotion()) return;
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .from(root.querySelector('.hero__stage'), { opacity: 0, y: 60, duration: 1.4 })
    .from(root.querySelector('.hero__hello'), { opacity: 0, y: 20, duration: 0.8 }, 0.2)
    .from(nameChars, { yPercent: 110, opacity: 0, stagger: 0.035, duration: 1 }, 0.3)
    .from(root.querySelectorAll('.hero__facts li'), { opacity: 0, x: -24, stagger: 0.08, duration: 0.8 }, 0.7)
    .from(root.querySelectorAll('.hero__title, .hero__rotate'), { opacity: 0, x: 40, stagger: 0.12, duration: 1 }, 0.5)
    .from(root.querySelectorAll('.hero__open-label, .hero__open li'), { opacity: 0, y: 12, stagger: 0.06, duration: 0.7 }, 0.8)
    .from(root.querySelector('.hero__tagline'), { opacity: 0, y: 20, duration: 0.9 }, 0.8)
    .from(root.querySelector('.hero__scroll'), { opacity: 0, duration: 0.6 }, 1.1);
}

function rotateTitles(root) {
  const items = [...root.querySelectorAll('.hero__rotate span')];
  let i = 0;
  setInterval(() => {
    const prev = items[i];
    i = (i + 1) % items.length;
    const next = items[i];
    prev.classList.remove('is-active');
    next.classList.add('is-active');
    if (reducedMotion()) return;
    gsap.fromTo(prev, { yPercent: 0, opacity: 1 }, { yPercent: -60, opacity: 0, duration: 0.5, ease: 'power2.in' });
    gsap.fromTo(next, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6, ease: 'expo.out', delay: 0.15 });
  }, 2400);
}
