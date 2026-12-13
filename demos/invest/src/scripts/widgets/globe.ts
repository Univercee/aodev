/**
 * Where the group works: a globe of land dots (Natural Earth, sampled at build time into
 * /data/land-dots.json), gold markers for the cities, and arcs
 * from the headquarters to each of them. Drag to turn it; it turns by itself when left
 * alone. The list beside it is the accessible way in: each button turns the globe to its place.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  QuadraticBezierCurve3,
  Raycaster,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { asset } from '../../lib/base';
import { $$, gsap, reduce } from '../motion';

const GOLD = 0xfde9ab;
const R = 1;

interface Marker {
  label: string;
  note: string;
  lon: number;
  lat: number;
  hub?: boolean;
}

const toVec = (lon: number, lat: number, r = R) => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return new Vector3(r * Math.cos(la) * Math.cos(lo), r * Math.sin(la), -r * Math.cos(la) * Math.sin(lo));
};

function dotTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.5, 'rgba(255,255,255,.9)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  return new CanvasTexture(c);
}

function ringTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.strokeStyle = 'rgba(253,233,171,1)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(64, 64, 56, 0, Math.PI * 2);
  g.stroke();
  return new CanvasTexture(c);
}

export function init(els: HTMLElement[]): () => void {
  const stops: (() => void)[] = [];
  for (const root of els) {
    const canvas = root.querySelector<HTMLCanvasElement>('canvas')!;
    const label = root.querySelector<HTMLElement>('.globe__label');
    const markers = JSON.parse(root.dataset.markers ?? '[]') as Marker[];
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      root.classList.add('no-webgl');
      continue;
    }
    root.classList.add('has-webgl');
    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 4.4);
    const globe = new Group();
    scene.add(globe);

    // Body of the globe and its rim glow.
    globe.add(new Mesh(new SphereGeometry(R * 0.995, 64, 48), new MeshBasicMaterial({ color: new Color(0x202020) })));
    const atmosphere = new Mesh(
      new SphereGeometry(R * 1.18, 64, 48),
      new ShaderMaterial({
        uniforms: { c: { value: new Color(GOLD) } },
        vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: 'uniform vec3 c; varying vec3 vN; void main(){ float i = pow(0.62 - dot(vN, vec3(0.0,0.0,1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i * 0.9; }',
        side: BackSide,
        blending: AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    );
    scene.add(atmosphere);

    const dot = dotTexture();
    const landMat = new PointsMaterial({ color: 0xbdbdbd, size: 0.021, map: dot, transparent: true, depthWrite: false, alphaTest: 0.05 });
    void fetch(asset('data/land-dots.json'))
      .then((r) => r.json() as Promise<number[]>)
      .then((flat) => {
        const pos = new Float32Array((flat.length / 2) * 3);
        for (let i = 0; i < flat.length; i += 2) {
          const v = toVec(flat[i], flat[i + 1], R * 1.002);
          pos.set([v.x, v.y, v.z], (i / 2) * 3);
        }
        const g = new BufferGeometry();
        g.setAttribute('position', new BufferAttribute(pos, 3));
        globe.add(new Points(g, landMat));
      })
      .catch(() => undefined);

    // Markers, rings and arcs from the hub.
    const hub = markers.find((m) => m.hub) ?? markers[0];
    const ring = ringTexture();
    const pins: { sprite: Sprite; ring: Sprite; m: Marker; phase: number }[] = [];
    const arcs: { line: Line; curve: QuadraticBezierCurve3; pulse: Mesh; offset: number }[] = [];
    const pulseGeo = new SphereGeometry(0.012, 10, 8);
    const pulseMat = new MeshBasicMaterial({ color: GOLD });
    markers.forEach((m, i) => {
      const at = toVec(m.lon, m.lat, R * 1.01);
      const sprite = new Sprite(new SpriteMaterial({ map: dot, color: GOLD, depthTest: true, transparent: true }));
      sprite.position.copy(at);
      sprite.scale.setScalar(m.hub ? 0.07 : 0.055);
      globe.add(sprite);
      const halo = new Sprite(new SpriteMaterial({ map: ring, color: GOLD, transparent: true, opacity: 0.6, depthWrite: false }));
      halo.position.copy(at);
      globe.add(halo);
      pins.push({ sprite, ring: halo, m, phase: i * 0.37 });
      if (m === hub) return;
      const a = toVec(hub.lon, hub.lat, R * 1.01);
      const mid = a.clone().add(at).multiplyScalar(0.5);
      const lift = 1 + a.distanceTo(at) * 0.45;
      mid.normalize().multiplyScalar(R * lift);
      const curve = new QuadraticBezierCurve3(a, mid, at);
      const g = new BufferGeometry().setFromPoints(curve.getPoints(64));
      const line = new Line(g, new LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.55 }));
      g.setDrawRange(0, 0);
      globe.add(line);
      const pulse = new Mesh(pulseGeo, pulseMat);
      globe.add(pulse);
      arcs.push({ line, curve, pulse, offset: i * 0.23 });
    });

    // Turning: drag, inertia, fly-to. It stays still on its own.
    const rot = { x: 0.14, y: -Math.PI / 2 - (38 * Math.PI) / 180 };
    const vel = { x: 0, y: 0 };
    let dragging = false;
    let last = { x: 0, y: 0 };
    canvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      last = { x: e.clientX, y: e.clientY };
      canvas.setPointerCapture(e.pointerId);
      gsap.killTweensOf(rot);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (dragging) {
        const dx = (e.clientX - last.x) * 0.006;
        const dy = (e.clientY - last.y) * 0.006;
        rot.y += dx;
        rot.x = Math.max(-1.1, Math.min(1.1, rot.x + dy));
        vel.x = dy;
        vel.y = dx;
        last = { x: e.clientX, y: e.clientY };
      }
      hover(e);
    });
    const end = () => (dragging = false);
    canvas.addEventListener('pointerup', end);
    canvas.addEventListener('pointercancel', end);
    canvas.addEventListener('pointerleave', () => label?.classList.remove('is-on'));

    const flyTo = (m: Marker) => {
      const target = { x: (m.lat * Math.PI) / 180, y: -Math.PI / 2 - (m.lon * Math.PI) / 180 };
      // The shortest way round.
      while (target.y - rot.y > Math.PI) target.y -= Math.PI * 2;
      while (target.y - rot.y < -Math.PI) target.y += Math.PI * 2;
      vel.x = vel.y = 0;
      gsap.to(rot, { ...target, duration: reduce ? 0 : 1.6, ease: 'power3.inOut' });
    };
    for (const b of $$<HTMLButtonElement>('[data-globe-to]', root)) {
      b.addEventListener('click', () => {
        const m = markers[Number(b.dataset.globeTo)];
        if (m) flyTo(m);
        for (const o of $$('[data-globe-to]', root)) o.setAttribute('aria-pressed', String(o === b));
      });
    }

    // Hover: the nearest marker under the pointer.
    const ray = new Raycaster();
    const ndc = new Vector2();
    let hot: Marker | null = null;
    function hover(e: PointerEvent) {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(pins.map((p) => p.sprite));
      const hit = hits[0] ? pins.find((p) => p.sprite === hits[0].object) : undefined;
      // Only markers on the near side.
      const visible = hit && hit.sprite.getWorldPosition(new Vector3()).z > 0;
      hot = visible ? hit!.m : null;
      canvas.style.cursor = dragging ? 'grabbing' : 'grab';
      if (label) {
        if (hot) {
          label.querySelector('strong')!.textContent = hot.label;
          label.querySelector('span')!.textContent = hot.note;
          label.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0)`;
          label.classList.add('is-on');
        } else label.classList.remove('is-on');
      }
    }
    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 1 ? 5.4 : 4.4;
      camera.updateProjectionMatrix();
    };
    resize();
    addEventListener('resize', resize);

    let running = false;
    let raf = 0;
    const tick = (time: number) => {
      if (!running) return;
      if (!dragging) {
        rot.y += vel.y;
        rot.x += vel.x;
        vel.x *= 0.92;
        vel.y *= 0.92;
      }
      globe.rotation.set(rot.x, rot.y, 0, 'XYZ');
      for (const p of pins) {
        const s = ((time / 1000 + p.phase) % 2) / 2;
        p.ring.scale.setScalar(0.05 + s * 0.16);
        (p.ring.material as SpriteMaterial).opacity = reduce ? 0.4 : 0.7 * (1 - s);
      }
      for (const a of arcs) {
        const f = reduce ? 1 : Math.min(1, Math.max(0, ((time / 1000 - 0.4 - a.offset) % 6) / 1.6));
        a.line.geometry.setDrawRange(0, Math.floor(65 * (reduce ? 1 : Math.min(1, (time / 1000 - a.offset) / 1.6))));
        a.pulse.visible = !reduce;
        a.pulse.position.copy(a.curve.getPoint(f));
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        raf = requestAnimationFrame(tick);
      } else if (!entry.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(root);
    stops.push(() => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('resize', resize);
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const mat of [m.material].flat()) (mat as { dispose?: () => void } | undefined)?.dispose?.();
      });
      dot.dispose();
      ring.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });
  }
  return () => stops.forEach((s) => s());
}
