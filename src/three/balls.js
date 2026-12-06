import * as THREE from 'three';
import * as CANNON from 'cannon-es';

const R = 1; // ball radius (world units)
const CLUSTER = 5.6; // half-size of the view the camera frames (the cluster settles to ≈ 4)
const PULL = 7; // spring toward the centre
const POINTER_R = 1.7;
const WALL = 260; // stiffness of the soft edge walls
const LOGO = '#fafaf9';
const LABEL = '#a8a29e';
const BALL = '#1c1917';

/**
 * Equirectangular texture: the sphere's +z side (facing the camera) is u = 0.25, so the logo and
 * its name are drawn centred there. 512×256 keeps the front patch roughly square (≈163 px).
 */
function ballTexture({ name, path }) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = BALL; g.fillRect(0, 0, 512, 256);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const cx = 128;
  if (path) {
    const s = 56 / 24; // Simple Icons use a 24×24 viewBox
    g.save();
    g.translate(cx - 28, 82);
    g.scale(s, s);
    g.fillStyle = LOGO;
    g.fill(new Path2D(path));
    g.restore();
    g.fillStyle = LABEL;
    g.font = '600 15px Inter, "Segoe UI", sans-serif';
    g.fillText(name, cx, 162);
  } else {
    g.fillStyle = LOGO;
    g.font = '700 24px "Space Grotesk", "Segoe UI", sans-serif';
    g.fillText(name, cx, 128);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/**
 * The tech-stack "ball pit": 16 logo spheres pulled toward the centre, pushed by the pointer,
 * scattered by a click. Orientation stays fixed so every logo keeps facing the viewer.
 */
export class BallsStage {
  constructor(canvas, items) {
    this.canvas = canvas;
    this.running = false;
    this.count = items.length;
    this._raf = 0;
    this._last = 0;
    this._half = { x: 99, y: 99 };

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, 1, 1, 200);

    this.scene.add(new THREE.AmbientLight(0xffffff, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-6, 10, 12);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0xfbbf24, 2.2);
    rim.position.set(8, -6, -6);
    this.scene.add(rim);

    this.world = new CANNON.World({ gravity: new CANNON.Vec3(0, 0, 0) });
    this.world.defaultContactMaterial.restitution = 0.35;
    this.world.defaultContactMaterial.friction = 0.05;

    const geo = new THREE.SphereGeometry(R, 48, 32);
    this.balls = items.map((item, i) => {
      const scale = 0.92 + ((i * 37) % 11) / 40; // deterministic size variety, 0.92–1.17
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ballTexture(item), roughness: 0.42, metalness: 0.12 }));
      mesh.scale.setScalar(scale);
      this.scene.add(mesh);
      const a = (i / items.length) * Math.PI * 2;
      const body = new CANNON.Body({
        mass: scale,
        shape: new CANNON.Sphere(R * scale),
        position: new CANNON.Vec3(Math.cos(a) * 9, Math.sin(a) * 6, 0),
        linearDamping: 0.45,
        fixedRotation: true,
      });
      this.world.addBody(body);
      return { mesh, body };
    });

    this.pointer = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(POINTER_R), position: new CANNON.Vec3(0, 0, 100) });
    this.world.addBody(this.pointer);

    this._ray = new THREE.Raycaster();
    this._plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this._ndc = new THREE.Vector2();
    this._hit = new THREE.Vector3();

    this._onMove = (e) => {
      const p = this._toWorld(e);
      this.pointer.position.set(p.x, p.y, 0);
    };
    this._onLeave = () => this.pointer.position.set(0, 0, 100);
    this._onDown = (e) => this.scatter(this._toWorld(e));
    canvas.addEventListener('pointermove', this._onMove);
    canvas.addEventListener('pointerleave', this._onLeave);
    canvas.addEventListener('pointerdown', this._onDown);

    this._ro = new ResizeObserver(() => this.resize());
    this._ro.observe(canvas);
    this.resize();
  }

  _toWorld(e) {
    const r = this.canvas.getBoundingClientRect();
    this._ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this._ray.setFromCamera(this._ndc, this.camera);
    this._ray.ray.intersectPlane(this._plane, this._hit);
    return this._hit.clone();
  }

  /** Blast every ball away from a point (world coords). */
  scatter(at = new THREE.Vector3()) {
    for (const { body } of this.balls) {
      const d = new CANNON.Vec3(body.position.x - at.x, body.position.y - at.y, 0);
      const len = Math.max(d.length(), 0.5);
      d.scale(1 / len, d);
      body.applyImpulse(d.scale((24 * body.mass) / (1 + len * 0.25)));
    }
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    const fit = CLUSTER / (Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * Math.min(1, this.camera.aspect));
    this.camera.position.set(0, 0, fit + R);
    // visible half-extent of the z = 0 plane
    const hy = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * (fit + R);
    this._half = { x: hy * this.camera.aspect, y: hy };
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    if (!this.running) this.renderer.render(this.scene, this.camera);
  }

  _tick = (now) => {
    this._raf = requestAnimationFrame(this._tick);
    const dt = Math.min((now - (this._last || now)) / 1000, 1 / 20);
    this._last = now;
    for (const { body } of this.balls) {
      const p = body.position;
      let fx = -p.x * PULL * body.mass;
      let fy = -p.y * PULL * body.mass;
      // soft walls at the stage edges: nothing gets pushed out of view
      const r = R * body.mass; // mass === scale
      const ox = Math.abs(p.x) + r - this._half.x;
      const oy = Math.abs(p.y) + r - this._half.y;
      if (ox > 0) fx -= Math.sign(p.x) * ox * WALL;
      if (oy > 0) fy -= Math.sign(p.y) * oy * WALL;
      body.applyForce(new CANNON.Vec3(fx, fy, 0));
    }
    if (dt > 0) this.world.step(1 / 60, dt, 3);
    for (const { mesh, body } of this.balls) {
      // keep the pit flat (2D packing, no balls hiding behind others)…
      body.position.z = 0; body.velocity.z = 0;
      mesh.position.copy(body.position);
      // …and turn every logo to face the camera, even off-centre
      mesh.lookAt(this.camera.position);
    }
    this.renderer.render(this.scene, this.camera);
  };

  start() {
    if (this.running) return;
    this.running = true;
    this._last = 0;
    this._raf = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this._raf);
  }

  dispose() {
    this.stop();
    this._ro.disconnect();
    this.canvas.removeEventListener('pointermove', this._onMove);
    this.canvas.removeEventListener('pointerleave', this._onLeave);
    this.canvas.removeEventListener('pointerdown', this._onDown);
    for (const { mesh } of this.balls) { mesh.material.map.dispose(); mesh.material.dispose(); }
    this.balls[0]?.mesh.geometry.dispose();
    this.renderer.dispose();
  }
}
