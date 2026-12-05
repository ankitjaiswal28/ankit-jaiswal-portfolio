import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const HEAD = 'mixamorigHead';
const NECK = 'mixamorigNeck';
const BLINK = ['eyeBlinkLeft', 'eyeBlinkRight'];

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
    this.camera.position.set(0, 1.25, 4.4);
    this.camera.lookAt(0, 1.1, 0);

    this.scene.add(new THREE.HemisphereLight(0xdfeeee, 0x05080a, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(2, 3, 3);
    const rim = new THREE.DirectionalLight(0x2de2c7, 3.2);
    rim.position.set(-2.5, 2.2, -2.5);
    const rim2 = new THREE.DirectionalLight(0x14b8a6, 1.6);
    rim2.position.set(2.5, 1.5, -2);
    this.scene.add(key, rim, rim2);

    this.clock = new THREE.Clock();
    this.actions = {};
    this.current = null;
    this.look = { x: 0, y: 0, tx: 0, ty: 0 };
    this.scrollPose = 0;
    this.nextBlink = 2;
    this.running = false;
    this._resize = () => this.resize();
    window.addEventListener('resize', this._resize);
    this.resize();
  }

  /** @param {ArrayBuffer} buffer */
  async load(buffer) {
    const gltf = await new GLTFLoader().parseAsync(buffer, '');
    this.model = gltf.scene;
    this.model.traverse((o) => { if (o.isMesh) { o.frustumCulled = false; } });
    this.scene.add(this.model);

    this.head = this.model.getObjectByName(HEAD);
    this.neck = this.model.getObjectByName(NECK);
    this.blinkMeshes = [];
    this.model.traverse((o) => {
      if (o.isMesh && o.morphTargetDictionary && BLINK.every((k) => k in o.morphTargetDictionary)) this.blinkMeshes.push(o);
    });

    this.mixer = new THREE.AnimationMixer(this.model);
    for (const clip of gltf.animations) this.actions[clip.name] = this.mixer.clipAction(clip);
    this.mixer.addEventListener('finished', (e) => { if (e.action === this.actions.wave) this.play('idle', { fade: 0.6 }); });
    this.start();
  }

  clipNames() { return Object.keys(this.actions); }

  play(name, { fade = 0.4, once = false } = {}) {
    const next = this.actions[name];
    if (!next || next === this.current) return;
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.enabled = true;
    next.setEffectiveWeight(1);
    if (this.current) next.crossFadeFrom(this.current, fade, true);
    next.play();
    this.current = next;
  }

  /** 0 = facing viewer, 1 = turned toward the desk (used by the What I Do section). */
  setScrollPose(p) { this.scrollPose = THREE.MathUtils.clamp(p, 0, 1); }

  lookAt(nx, ny) { this.look.tx = nx; this.look.ty = ny; }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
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
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.mixer?.update(dt);

    if (this.model) this.model.rotation.y = THREE.MathUtils.lerp(this.model.rotation.y, -this.scrollPose * 0.6, 0.12);

    // head follow — applied after the mixer so it adds on top of the animation
    const l = this.look;
    l.x += (l.tx - l.x) * 0.08;
    l.y += (l.ty - l.y) * 0.08;
    const follow = 1 - this.scrollPose;
    if (this.head) {
      this.head.rotation.y += l.x * 0.38 * follow;
      this.head.rotation.x += l.y * 0.18 * follow;
    }
    if (this.neck) this.neck.rotation.y += l.x * 0.18 * follow;

    this.blink(dt);
    this.renderer.render(this.scene, this.camera);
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

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}
