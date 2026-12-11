import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const HEAD = 'mixamorigHead';
const NECK = 'mixamorigNeck';
const SPINE = 'mixamorigSpine2';
const HIPS = 'mixamorigHips';
const BLINK = ['eyeBlinkLeft', 'eyeBlinkRight'];
// The `typing` clip is authored ~0.47 m further forward than where `sit` ends (measured from the GLB),
// so the model is shifted back by this much in proportion to the typing clip's weight.
const TYPING_Z = -0.47;
const TURN = 0.6; // rad (~35°) toward the desk at full scroll pose
const CAM_HERO = { pos: new THREE.Vector3(0, 1.25, 4.4), target: new THREE.Vector3(0, 1.1, 0) };
const CAM_DESK = { pos: new THREE.Vector3(0, 1.15, 3.6), target: new THREE.Vector3(0.05, 0.8, 0) };
// Charcoal tint for the `outfit` material (its texture is a white T-shirt and black trousers), so the
// avatar reads as a dark, more formal outfit that suits the site's dark theme. The trousers stay black.
const OUTFIT_COLOR = 0x4a4d55;
const WAVE_SPEED = 0.5; // the wave clip is only 0.57 s long, so play it at half speed (~1.1 s)
const GESTURE_GAP = [9, 13]; // seconds between repeat waves while he stands idle in the hero

/**
 * Renders Ankit's rigged avatar. Clips: idle | wave | sit | typing.
 * lookAt(nx, ny) takes normalized pointer coords in [-1, 1].
 */
export class AvatarStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    this.camera.position.copy(CAM_HERO.pos);
    this.camera.lookAt(CAM_HERO.target);
    this.camTarget = CAM_HERO.target.clone();

    // rig = avatar + desk furniture, turned together by the scroll pose
    this.rig = new THREE.Group();
    this.scene.add(this.rig);
    this.desk = 0;
    this.deskTarget = 0;
    this.chair = 0;
    this.chairTarget = 0;
    this.mirror = null;

    this.scene.add(new THREE.HemisphereLight(0xf5f1ea, 0x0c0a09, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 3, 3);
    const rim = new THREE.DirectionalLight(0xf59e0b, 2.2);
    rim.position.set(-2.5, 2.2, -2.5);
    const rim2 = new THREE.DirectionalLight(0xd97706, 1.3);
    rim2.position.set(2.5, 1.5, -2);
    this.scene.add(key, rim, rim2);

    this.clock = new THREE.Clock();
    this.actions = {};
    this.current = null;
    this.look = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollPose = 0;
    this.follow = 1; // how much the head follows the pointer (eased, see frame())
    this.nextBlink = 2;
    this.lively = false; // breathing sway + repeat waves; heroStart turns this on unless reduced motion
    this.nextGesture = GESTURE_GAP[0];
    this.swayTime = 0;
    this.sway = { spine: 0, roll: 0, hips: 0 };
    this.running = false;
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    this.resize();
  }

  /** @param {ArrayBuffer} buffer */
  async load(buffer) {
    const gltf = await new GLTFLoader().parseAsync(buffer, '');
    this.model = gltf.scene;
    this.model.traverse((o) => {
      if (!o.isMesh) return;
      o.frustumCulled = false;
      for (const m of [o.material].flat()) if (m?.name === 'outfit') m.color.setHex(OUTFIT_COLOR);
    });
    this.rig.add(this.model);
    this.buildDesk();

    this.head = this.model.getObjectByName(HEAD);
    this.neck = this.model.getObjectByName(NECK);
    this.spine = this.model.getObjectByName(SPINE);
    this.hips = this.model.getObjectByName(HIPS);
    this.blinkMeshes = [];
    this.model.traverse((o) => {
      if (o.isMesh && o.morphTargetDictionary && BLINK.every((k) => k in o.morphTargetDictionary)) this.blinkMeshes.push(o);
    });

    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations) this.actions[clip.name] = this.mixer.clipAction(clip);
    this.mixer.addEventListener('finished', (e) => {
      // only fall back to idle if nothing else (e.g. the What I Do scrub) has taken over meanwhile
      if (e.action === this.actions.wave && this.current === this.actions.wave) this.play('idle', { fade: 0.6 });
    });
    this.start();
  }

  clipNames() { return Object.keys(this.actions); }

  currentClip() { return this.current?.getClip().name ?? null; }

  /** Hold clip `name` paused at t01 (0..1 of its duration) — for scroll-scrubbed motion. */
  scrub(name, t01) {
    const a = this.actions[name];
    if (!a) return;
    if (this.current !== a) {
      a.reset();
      a.setLoop(THREE.LoopOnce, 1);
      a.clampWhenFinished = true;
      a.enabled = true;
      a.setEffectiveWeight(1);
      if (this.current) a.crossFadeFrom(this.current, 0.25, false);
      a.play();
      this.current = a;
    }
    a.paused = true;
    const d = a.getClip().duration;
    a.time = THREE.MathUtils.clamp(t01, 0, 1) * (d - 1e-3);
  }

  /** 0..1 — how far the desk and monitor have slid in (and the camera moved to desk framing). */
  setDesk(a) { this.deskTarget = THREE.MathUtils.clamp(a, 0, 1); }

  /** 0..1 — chair opacity; it appears behind him before he sits. */
  setChair(a) { this.chairTarget = THREE.MathUtils.clamp(a, 0, 1); }

  /** Draw frames into another (2D) canvas instead of the hero canvas — one renderer for both sections. */
  attach(canvas) { this.mirror = { canvas, ctx: canvas.getContext('2d') }; this.resize(); }
  detach() { this.mirror = null; this.resize(); }
  get mirroring() { return !!this.mirror; }

  buildDesk() {
    const g = new THREE.Group();
    // desk + monitor slide in from the front as he sits back; the chair stays where he sits
    const front = new THREE.Group();
    g.add(front);
    this.deskFront = front;
    const dark = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.55, metalness: 0.35, transparent: true });
    const edge = new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true });
    this.deskMaterials = [dark, edge];
    const chairDark = dark.clone();
    const chairEdge = edge.clone();
    this.chairMaterials = [chairDark, chairEdge];
    const box = (w, h, d, x, y, z, parent = front) => {
      const geo = new THREE.BoxGeometry(w, h, d);
      const chair = parent !== front;
      const m = new THREE.Mesh(geo, chair ? chairDark : dark);
      m.position.set(x, y, z);
      m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), chair ? chairEdge : edge));
      parent.add(m);
      return m;
    };
    // desk (top surface ≈ 0.75 m, just under the typing hands)
    box(1.2, 0.04, 0.6, 0, 0.73, 0.18);
    for (const x of [-0.57, 0.57]) for (const z of [-0.09, 0.45]) box(0.03, 0.71, 0.03, x, 0.355, z);
    box(0.42, 0.015, 0.13, 0, 0.758, -0.02); // keyboard
    // monitor (screen faces the avatar)
    box(0.22, 0.012, 0.14, 0, 0.756, 0.45);
    box(0.04, 0.2, 0.04, 0, 0.85, 0.46);
    box(0.64, 0.38, 0.025, 0, 1.06, 0.43);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.34), new THREE.MeshBasicMaterial({ map: codeTexture(), transparent: true }));
    screen.position.set(0, 1.06, 0.416);
    screen.rotation.y = Math.PI;
    front.add(screen);
    this.deskMaterials.push(screen.material);
    // chair (seat behind the desk, under the sitting hips)
    box(0.46, 0.06, 0.46, 0, 0.37, -0.5, g);
    box(0.46, 0.5, 0.05, 0, 0.7, -0.75, g);
    box(0.05, 0.34, 0.05, 0, 0.18, -0.5, g);
    box(0.5, 0.025, 0.06, 0, 0.02, -0.5, g);
    box(0.06, 0.025, 0.5, 0, 0.02, -0.5, g);
    // screen glow on face and hands
    this.screenLight = new THREE.PointLight(0xfbbf24, 0, 2.2);
    this.screenLight.position.set(0, 1.05, 0.3);
    front.add(this.screenLight);
    g.visible = false;
    this.deskGroup = g;
    this.rig.add(g);
  }

  play(name, { fade = 0.4, once = false, timeScale = 1 } = {}) {
    const next = this.actions[name];
    if (!next || next === this.current) return;
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.timeScale = timeScale;
    // warping would ramp timeScale back to 1 during the fade, so skip it when a custom speed is set
    if (this.current) next.crossFadeFrom(this.current, fade, timeScale === 1);
    next.play();
    this.current = next;
  }

  /** The hero greeting: one wave at a natural speed, then back to idle (see the 'finished' listener). */
  wave({ fade = 0.35 } = {}) { this.play('wave', { once: true, fade, timeScale: WAVE_SPEED }); }

  /** 0 = facing viewer, 1 = turned toward the desk (used by the What I Do section). */
  setScrollPose(p) { this.scrollPose = THREE.MathUtils.clamp(p, 0, 1); }

  lookAt(nx, ny) { this.look.tx = nx; this.look.ty = ny; }

  resize() {
    const target = this.mirror?.canvas ?? this.canvas;
    const { clientWidth: w, clientHeight: h } = target;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    if (this.mirror) {
      target.width = this.renderer.domElement.width;
      target.height = this.renderer.domElement.height;
    }
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  stop() {
    this.running = false;
    this.renderer.setAnimationLoop(null);
  }

  frame() {
    const raw = Math.min(this.clock.getDelta(), 0.5);
    const dt = Math.min(raw, 0.05);
    // Undo last frame's sway first: the mixer skips writing a bone whose pose hasn't changed
    // (e.g. a clamped or scrubbed clip), and the offset would otherwise keep adding up.
    this.applySway(-1);
    this.mixer?.update(dt);
    this.updateLively(dt);
    // frame-rate independent easing (same feel at 30, 60 or 144 Hz)
    const ease = (rate) => 1 - Math.exp(-rate * raw);

    this.rig.rotation.y = THREE.MathUtils.lerp(this.rig.rotation.y, this.scrollPose * TURN, ease(7.5));
    // A clip that has never played still reports weight 1, so only count typing while it is actually running.
    const typing = this.actions.typing;
    if (this.model) this.model.position.z = TYPING_Z * (typing?.isRunning() ? typing.getEffectiveWeight() : 0);

    // desk rises in, camera eases from hero framing to desk framing
    this.desk += (this.deskTarget - this.desk) * ease(7.5);
    if (Math.abs(this.deskTarget - this.desk) < 0.002) this.desk = this.deskTarget;
    this.chair += (this.chairTarget - this.chair) * ease(7.5);
    if (Math.abs(this.chairTarget - this.chair) < 0.002) this.chair = this.chairTarget;
    if (this.deskGroup) {
      const d = this.desk * this.desk; // ease-in: desk stays faint until he is mostly seated
      this.deskGroup.visible = d > 0.005 || this.chair > 0.005;
      this.deskFront.visible = d > 0.005;
      this.deskFront.position.y = (d - 1) * 0.15;
      this.deskFront.position.z = (1 - d) * 0.6;
      for (const m of this.chairMaterials) m.opacity = this.chair;
      for (const m of this.deskMaterials) m.opacity = d;
      this.screenLight.intensity = d * 2.5;
    }
    this.camera.position.lerpVectors(CAM_HERO.pos, CAM_DESK.pos, this.desk);
    this.camTarget.lerpVectors(CAM_HERO.target, CAM_DESK.target, this.desk);
    this.camera.lookAt(this.camTarget);

    // head follow — applied after the mixer so it adds on top of the animation
    const l = this.look;
    l.x += (l.tx - l.x) * 0.08;
    l.y += (l.ty - l.y) * 0.08;
    // Pointer follow is for the hero only: in What I Do it eases out, so his head doesn't swing toward
    // the cursor (usually over the cards on the right) while he stands and turns to the desk.
    const followTarget = this.mirror ? 0 : 1 - this.scrollPose;
    this.follow += (followTarget - this.follow) * ease(4);
    const follow = this.follow;
    if (this.head) {
      this.head.rotation.y += l.x * 0.38 * follow;
      this.head.rotation.x += l.y * 0.18 * follow;
    }
    if (this.neck) this.neck.rotation.y += l.x * 0.18 * follow;

    this.blink(dt);
    this.renderer.render(this.scene, this.camera);
    if (this.mirror) {
      const { canvas, ctx } = this.mirror;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(this.renderer.domElement, 0, 0);
    }
  }

  /** Gentle breathing and weight shift on top of the clip, plus a repeat wave every ~10 s in the hero. */
  updateLively(dt) {
    const calm = this.lively ? (1 - this.scrollPose) * (1 - this.desk) : 0;
    this.swayTime += dt;
    const t = this.swayTime;
    const s = this.sway;
    s.spine = Math.sin((t * 2 * Math.PI) / 4.2) * 0.025 * calm; // breathing
    s.roll = Math.sin((t * 2 * Math.PI) / 7) * 0.02 * calm; // slight side lean
    s.hips = Math.sin((t * 2 * Math.PI) / 9) * 0.04 * calm; // weight shift
    this.applySway(1);

    const idleInHero = this.lively && !this.mirror && this.scrollPose < 0.02 && this.desk < 0.01
      && this.current === this.actions.idle;
    if (!idleInHero) return;
    this.nextGesture -= dt;
    if (this.nextGesture <= 0) {
      this.wave();
      this.nextGesture = GESTURE_GAP[0] + Math.random() * (GESTURE_GAP[1] - GESTURE_GAP[0]);
    }
  }

  applySway(sign) {
    const s = this.sway;
    if (this.spine) { this.spine.rotation.x += sign * s.spine; this.spine.rotation.z += sign * s.roll; }
    if (this.hips) this.hips.rotation.y += sign * s.hips;
  }

  blink(dt) {
    this.nextBlink -= dt;
    let v = 0;
    if (this.nextBlink < 0) {
      const t = -this.nextBlink;
      v = t < 0.08 ? t / 0.08 : t < 0.16 ? 1 - (t - 0.08) / 0.08 : 0;
      if (t > 0.16) this.nextBlink = 2.5 + Math.random() * 3;
    }
    for (const m of this.blinkMeshes) for (const k of BLINK) m.morphTargetInfluences[m.morphTargetDictionary[k]] = v;
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this._resize);
    this.renderer.dispose();
  }
}

/** Dark screen with amber "code" lines for the desk monitor. */
function codeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 144;
  const x = c.getContext('2d');
  x.fillStyle = '#1a1308'; x.fillRect(0, 0, 256, 144);
  const widths = [120, 80, 150, 60, 110, 170, 90, 130, 70, 140];
  widths.forEach((w, i) => {
    x.fillStyle = i % 3 === 0 ? '#fbbf24' : i % 3 === 1 ? '#f59e0b' : '#fcd34d';
    x.globalAlpha = 0.55 + (i % 2) * 0.35;
    x.fillRect(14 + (i % 4) * 10, 12 + i * 12.5, w, 5);
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}
