/**
 * The contact screen's particles, after igloo.inc's footer: a cloud of gold points that takes the
 * shape of what the hovered link leads to — the portal (default), the bars, a solar
 * plant, the lattice, the globe — sampled from the journey's own models.
 * Points glow while they travel and part around the pointer.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  type Object3D,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshSurfaceSampler } from 'three/examples/jsm/math/MeshSurfaceSampler.js';
import { asset } from '../../lib/base';
import { reduce } from '../motion';
import { portal } from './portal';

type Shape = 'portal' | 'bars' | 'plant' | 'lattice' | 'globe';

/** Points sampled over the surfaces of the given objects, centred and scaled to a radius of about 1. */
function sample(objects: Object3D[], count: number): Float32Array {
  const meshes: Mesh[] = [];
  for (const o of objects) {
    o.updateWorldMatrix(true, true);
    o.traverse((c) => {
      if ((c as Mesh).isMesh) meshes.push(c as Mesh);
    });
  }
  const areas = meshes.map((m) => {
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    const pos = g.getAttribute('position');
    let a = 0;
    const p0 = new Vector3();
    const p1 = new Vector3();
    const p2 = new Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      p0.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      p1.fromBufferAttribute(pos, i + 1).applyMatrix4(m.matrixWorld);
      p2.fromBufferAttribute(pos, i + 2).applyMatrix4(m.matrixWorld);
      a += p1.sub(p0).cross(p2.sub(p0)).length() / 2;
    }
    return { m, g, a };
  });
  const total = areas.reduce((s, x) => s + x.a, 0) || 1;
  const out = new Float32Array(count * 3);
  const v = new Vector3();
  let k = 0;
  for (const { m, g, a } of areas) {
    const n = Math.round((a / total) * count);
    const sampler = new MeshSurfaceSampler(new Mesh(g)).build();
    for (let i = 0; i < n && k < count; i += 1, k += 1) {
      sampler.sample(v);
      v.applyMatrix4(m.matrixWorld);
      out.set([v.x, v.y, v.z], k * 3);
    }
  }
  // Rounding may leave a few slots: fill them with copies of sampled points.
  const filled = Math.max(1, k);
  for (; k < count; k += 1) {
    const j = Math.floor(Math.random() * filled);
    out.set(out.subarray(j * 3, j * 3 + 3), k * 3);
  }
  return normalise(out);
}

function normalise(a: Float32Array): Float32Array {
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = new Vector3(-Infinity, -Infinity, -Infinity);
  const v = new Vector3();
  for (let i = 0; i < a.length; i += 3) {
    v.fromArray(a, i);
    min.min(v);
    max.max(v);
  }
  const c = min.clone().add(max).multiplyScalar(0.5);
  const s = 2 / Math.max(max.x - min.x, max.y - min.y, max.z - min.z, 1e-6);
  for (let i = 0; i < a.length; i += 3) {
    a[i] = (a[i] - c.x) * s;
    a[i + 1] = (a[i + 1] - c.y) * s;
    a[i + 2] = (a[i + 2] - c.z) * s;
  }
  return a;
}

/** The globe: land dots (Natural Earth, built at build time) on a sphere. */
async function globe(count: number): Promise<Float32Array> {
  const flat = (await (await fetch(asset('data/land-dots.json'))).json()) as number[];
  const out = new Float32Array(count * 3);
  const n = flat.length / 2;
  for (let k = 0; k < count; k += 1) {
    const i = Math.floor((k / count) * n);
    const lon = (flat[i * 2] * Math.PI) / 180 + 0.9;
    const lat = (flat[i * 2 + 1] * Math.PI) / 180;
    out.set([Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)], k * 3);
  }
  return out;
}

export function init(els: HTMLElement[]): () => void {
  const stops: (() => void)[] = [];
  for (const root of els) {
    const canvas = root.querySelector('canvas');
    if (!canvas) continue;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      continue;
    }
    const COUNT = innerWidth < 700 ? 2600 : 5200;
    const scene = new Scene();
    const camera = new PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0, 3.9);
    const geometry = new BufferGeometry();
    const from = new Float32Array(COUNT * 3);
    const to = new Float32Array(COUNT * 3);
    const seed = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i += 1) {
      seed[i] = Math.random();
      const a = Math.random() * Math.PI * 2;
      const r = 1.6 + Math.random() * 1.4;
      from.set([Math.cos(a) * r, (Math.random() - 0.5) * 3, Math.sin(a) * r], i * 3);
    }
    to.set(from);
    geometry.setAttribute('position', new BufferAttribute(new Float32Array(from), 3));
    geometry.setAttribute('aFrom', new BufferAttribute(from, 3));
    geometry.setAttribute('aTo', new BufferAttribute(to, 3));
    geometry.setAttribute('aSeed', new BufferAttribute(seed, 1));
    const material = new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {
        uMix: { value: 1 },
        uGlow: { value: 0 },
        uTime: { value: 0 },
        uPointer: { value: new Vector2(9, 9) },
        uSize: { value: Math.min(devicePixelRatio, 2) * 3.4 },
        uColor: { value: new Color('#FDE9AB') },
      },
      vertexShader: /* glsl */ `
        attribute vec3 aFrom; attribute vec3 aTo; attribute float aSeed;
        uniform float uMix; uniform float uTime; uniform vec2 uPointer; uniform float uSize; uniform float uGlow;
        varying float vA;
        void main() {
          float d = aSeed * 0.45;
          float m = smoothstep(d, d + 0.55, uMix);
          vec3 p = mix(aFrom, aTo, m);
          // Points lift off the path while they travel.
          p += normalize(aFrom - aTo + 0.0001) * sin(m * 3.14159) * 0.35 * (0.5 + aSeed);
          p += vec3(sin(uTime * 0.7 + aSeed * 40.0), cos(uTime * 0.6 + aSeed * 30.0), sin(uTime * 0.5 + aSeed * 20.0)) * 0.012;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec4 clip = projectionMatrix * mv;
          vec2 ndc = clip.xy / clip.w;
          vec2 away = ndc - uPointer;
          float near = smoothstep(0.28, 0.0, length(away));
          clip.xy += normalize(away + 0.0001) * near * 0.12 * clip.w;
          gl_Position = clip;
          gl_PointSize = uSize * (0.6 + aSeed * 0.8) * (3.6 / -mv.z);
          vA = (0.35 + 0.65 * aSeed) * (0.65 + uGlow * sin(m * 3.14159) * 1.6 + near * 0.8);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          gl_FragColor = vec4(uColor * (1.2 + vA * 0.8), smoothstep(0.5, 0.05, d) * min(1.0, vA * 1.25));
        }
      `,
    });
    const points = new Points(geometry, material);
    scene.add(points);

    // Shapes, from the journey's models (already in the browser's cache after the home page loads them).
    const shapes = new Map<Shape, Float32Array>();
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
    const ready = Promise.all([loader.loadAsync(asset('models/blocks.glb')), globe(COUNT)]).then(([blk, earth]) => {
      shapes.set('portal', sample(portal(), COUNT));
      const part = (names: string[]) => names.map((n) => blk.scene.getObjectByName(n)).filter(Boolean) as Object3D[];
      shapes.set('bars', sample(part(Array.from({ length: 7 }, (_, i) => `B0_Bar${i}`)), COUNT));
      shapes.set('plant', sample(part(['B1_Panels', 'B1_Frame', 'B1_Stand']), COUNT));
      shapes.set('lattice', sample(part(['B3_Atoms', 'B3_Bonds']), COUNT));
      shapes.set('globe', earth);
    });

    // Morph: the current positions become the start, the shape the end.
    let mix = 1;
    let glow = 0;
    const current = new Float32Array(COUNT * 3);
    const smooth = (a: number, b: number, x: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    const morph = (shape: Shape) => {
      const target = shapes.get(shape);
      if (!target) return;
      for (let i = 0; i < COUNT; i += 1) {
        const d = seed[i] * 0.45;
        const m = smooth(d, d + 0.55, mix);
        for (let k = 0; k < 3; k += 1) current[i * 3 + k] = from[i * 3 + k] + (to[i * 3 + k] - from[i * 3 + k]) * m;
      }
      from.set(current);
      to.set(target);
      (geometry.getAttribute('aFrom') as BufferAttribute).needsUpdate = true;
      (geometry.getAttribute('aTo') as BufferAttribute).needsUpdate = true;
      mix = 0;
      glow = 1;
    };
    void ready.then(() => morph('portal'));

    const section = root.closest('section') ?? root;
    for (const link of section.querySelectorAll<HTMLElement>('[data-shape]')) {
      const go = () => void ready.then(() => morph(link.dataset.shape as Shape));
      link.addEventListener('pointerenter', go);
      link.addEventListener('focus', go);
      link.addEventListener('pointerleave', () => void ready.then(() => morph('portal')));
    }
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      material.uniforms.uPointer.value.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    addEventListener('pointermove', onMove);

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w / h < 1 ? 4.8 : 3.9;
      camera.updateProjectionMatrix();
    };
    resize();
    addEventListener('resize', resize);

    let running = false;
    let raf = 0;
    let last = performance.now();
    const tick = (time: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      mix = Math.min(1, mix + dt * (reduce ? 10 : 0.75));
      glow *= 0.985;
      material.uniforms.uMix.value = mix;
      material.uniforms.uGlow.value = glow;
      material.uniforms.uTime.value = reduce ? 0 : time / 1000;
      points.rotation.y = reduce ? 0.4 : Math.sin(time * 0.00025) * 0.5 + 0.3;
      points.rotation.x = 0.12;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!e.isIntersecting) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(root);
    stops.push(() => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('resize', resize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    });
  }
  return () => stops.forEach((s) => s());
}
