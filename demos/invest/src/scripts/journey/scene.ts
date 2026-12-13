/**
 * The journey's world, after igloo.inc: three scenes on one canvas, cut by the transition pass.
 *
 *   Land       night dunes (Blender, AO baked), the sky, dust on the wind and a portal of glass
 *              frames on a crest, its edges lit in gold one by one after the loader
 *   Manifesto  inside the glass: shards of glass, gold light, dust
 *   Companies  three glass objects (Blender): rising bars, a lattice, a solar module; they turn, lean to the pointer, drag
 *
 * Quality tiers: high (refraction with dispersion), medium (smaller refraction buffer, lower DPR),
 * low (glass as a reflective veil). A frame-time probe steps down if the device can't keep up.
 */
import {
  ACESFilmicToneMapping,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  EdgesGeometry,
  FogExp2,
  Group,
  HemisphereLight,
  DirectionalLight,
  InstancedMesh,
  LoadingManager,
  type Material,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PointLight,
  RepeatWrapping,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector3,
  WebGLRenderer,
} from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { type GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { asset } from '../../lib/base';
import { backdropMaterial, brandEnvironment, cellsTexture, crystal, dust, glass, GOLD, glowLine, gold, lightSprite, litCellsTexture, skyMaterial, surveyTexture } from './materials';
import { createPost } from './post';
import { portal } from './portal';
import { BLOCKS, momentAt, smooth } from './timeline';

export interface Journey {
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  drag(dx: number, dy: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  dispose(): void;
}

interface Options {
  reducedMotion: boolean;
  onProgress: (p: number) => void;
  /** Resolves when the page is on screen (after the loader): the intro starts then. */
  shown: Promise<void>;
}

type Tier = 'high' | 'medium' | 'low';

const lerp = MathUtils.lerp;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const BLOCK_GAP = 9;
/**
 * Which model of blocks.glb stands in each place of the gallery, top to bottom: the bars (advisory),
 * the lattice (Global Strategic Affairs), the parcel with a module (development). The fourth model,
 * the factory (Block2), is not shown; the contact block's particles still sample it.
 */
const MODEL_IN_SLOT = [0, 3, 1];
/** The place of a model in the gallery, or -1 when it is not shown. */
const slotOf = (model: number) => MODEL_IN_SLOT.indexOf(model);

function pickTier(renderer: WebGLRenderer): Tier {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const cores = navigator.hardwareConcurrency ?? 8;
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|software/i.test(name)) return 'medium';
  if (small || cores <= 4) return 'low';
  return 'high';
}

export async function createJourney(canvas: HTMLCanvasElement, { reducedMotion, onProgress, shown }: Options): Promise<Journey | null> {
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.outputColorSpace = SRGBColorSpace;
  let tier: Tier = pickTier(renderer);
  const low = tier === 'low';

  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  const env = track(brandEnvironment(renderer));

  // ---------- Loading ----------
  const manager = new LoadingManager();
  const parts = new Map<string, number>();
  const report = () => onProgress([...parts.values()].reduce((a, b) => a + b, 0) / Math.max(1, parts.size));
  const gltf = new GLTFLoader(manager).setMeshoptDecoder(MeshoptDecoder);
  const load = (url: string) =>
    new Promise<GLTF>((resolve, reject) => {
      parts.set(url, 0);
      gltf.load(
        url,
        (g) => {
          parts.set(url, 1);
          report();
          resolve(g);
        },
        (e) => {
          if (e.total) parts.set(url, e.loaded / e.total);
          report();
        },
        reject,
      );
    });
  const loadTexture = (url: string) =>
    new Promise<Texture>((resolve) => {
      parts.set(url, 0);
      new TextureLoader(manager).load(url, (t) => {
        parts.set(url, 1);
        report();
        resolve(t);
      });
    });
  let models: [GLTF, GLTF, Texture];
  try {
    models = await Promise.all([load(asset('models/dunes.glb')), load(asset('models/blocks.glb')), loadTexture(asset('textures/sand-nor.jpg'))]);
  } catch {
    renderer.dispose();
    return null;
  }
  const [dunesGltf, blocksGltf, sandNormal] = models;
  track(sandNormal);

  const camera = new PerspectiveCamera(35, 1, 0.05, 900);

  // ================= Land =================
  const land = new Scene();
  land.environment = env;
  land.environmentIntensity = 0.55;
  const horizon = new Color(0.075, 0.058, 0.04);
  land.fog = new FogExp2(horizon, 0.011);
  const sunDir = new Vector3(-0.42, 0.06, -1).normalize();
  const sky = new Mesh(track(new SphereGeometry(400, 48, 24)), track(skyMaterial(sunDir)));
  land.add(sky);
  land.add(new HemisphereLight('#2a2d36', '#0d0b09', 0.55));
  const sunLight = new DirectionalLight('#ffd9a0', 2.1);
  sunLight.position.copy(sunDir).multiplyScalar(80);
  land.add(sunLight, sunLight.target);
  const moon = new DirectionalLight('#9aa4b5', 0.35);
  moon.position.set(30, 40, 50);
  land.add(moon);

  const dunes = dunesGltf.scene.getObjectByProperty('type', 'Mesh') as Mesh;
  sandNormal.wrapS = sandNormal.wrapT = RepeatWrapping;
  sandNormal.repeat.set(80, 80);
  const sandMat = track(new MeshStandardMaterial({ color: '#57493a', roughness: 0.96, metalness: 0, normalMap: sandNormal, vertexColors: true, envMapIntensity: 0.4 }));
  sandMat.normalScale.set(0.55, 0.55);
  // The baked AO is gentle; deepen it.
  // The glow of the monument lies on the sand itself, following the dunes: a soft gold falloff by the
  // distance from the monument, computed per pixel of sand (no extra geometry or blending).
  const sandGlow = { value: 0 };
  sandMat.onBeforeCompile = (shader) => {
    shader.uniforms.uGlow = sandGlow;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSandPos;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvSandPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSandPos;\nuniform float uGlow;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= pow(vColor.rgb, vec3(4.0));')
      .replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\nfloat sandR = length(vSandPos.xz - vec2(0.0, 0.3));\ntotalEmissiveRadiance += vec3(0.99, 0.86, 0.55) * uGlow * (exp(-sandR * sandR / 9.0) * 0.55 + exp(-sandR / 6.0) * 0.08);',
      );
  };
  dunes.material = sandMat;
  land.add(dunes);

  const monument = new Group();
  const panelGlass = track(glass({ thickness: 0.7, dispersion: 1.2, low, tint: '#f2cf86', tintDistance: 1.1, roughness: 0.14 }));
  panelGlass.emissive.set('#3a2c12');
  const edges: LineMaterial[] = [];
  const panels = portal();
  for (const p of panels) {
    track(p.geometry);
    p.material = panelGlass;
    const lineMat = track(new LineMaterial({ color: glowLine(1.8).color, linewidth: 1.6, transparent: true, opacity: 0, toneMapped: false, depthWrite: false, alphaToCoverage: false }));
    edges.push(lineMat);
    const edgeGeo = track(new LineSegmentsGeometry().fromEdgesGeometry(track(new EdgesGeometry(p.geometry, 28))));
    p.add(new LineSegments2(edgeGeo, lineMat));
    monument.add(p);
  }
  land.add(monument);
  const landDust = dust(low ? 500 : 1400, [new Vector3(-30, -1, -40), new Vector3(30, 12, 40)]);
  land.add(landDust);
  track(landDust.geometry);
  track(landDust.material as Material);

  // The start looks at the portal straight on; the path swings round to the side and flies through the frames.
  const landPath = new CatmullRomCurve3([new Vector3(0, 3.1, 30), new Vector3(7, 3.6, 15), new Vector3(3.2, 3.3, 6), new Vector3(0.35, 3.1, 1.1)]);
  const landLook = new CatmullRomCurve3([new Vector3(0, 3.4, 0), new Vector3(0, 3.2, 0), new Vector3(0.2, 3.1, 0), new Vector3(0.1, 3.0, -6)]);

  // ================= Manifesto =================
  const inside = new Scene();
  inside.environment = env;
  const insideBack = track(backdropMaterial());
  inside.add(new Mesh(track(new SphereGeometry(300, 48, 24)), insideBack));
  inside.add(new HemisphereLight('#3a3428', '#0a0a0a', 0.6));
  const insideGold = new PointLight('#fde9ab', 18, 30, 1.6);
  inside.add(insideGold);
  const shardGlass = track(glass({ thickness: 0.6, dispersion: 6, low }));
  const shards: { mesh: InstancedMesh; spin: Vector3[]; base: Object3D[] }[] = [];
  for (let k = 0; k < 3; k += 1) {
    const pts: Vector3[] = [];
    for (let i = 0; i < 9; i += 1) pts.push(new Vector3((Math.random() - 0.5) * 0.7, (Math.random() - 0.5) * 2.4, (Math.random() - 0.5) * 0.35));
    const geometry = track(new ConvexGeometry(pts));
    const count = low ? 8 : 16;
    const mesh = new InstancedMesh(geometry, shardGlass, count);
    const base: Object3D[] = [];
    const spin: Vector3[] = [];
    for (let i = 0; i < count; i += 1) {
      const o = new Object3D();
      const a = Math.random() * Math.PI * 2;
      const r = 2.2 + Math.random() * 5;
      o.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.6, 6 - Math.random() * 26);
      o.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      o.scale.setScalar(0.5 + Math.random() * 1.1);
      base.push(o);
      spin.push(new Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(0.25));
    }
    shards.push({ mesh, spin, base });
    inside.add(mesh);
  }
  const insideDust = dust(low ? 400 : 1000, [new Vector3(-10, -6, -24), new Vector3(10, 6, 10)], 0.05);
  inside.add(insideDust);
  track(insideDust.geometry);
  track(insideDust.material as Material);

  // ================= Companies =================
  const gallery = new Scene();
  gallery.environment = env;
  gallery.environmentIntensity = 0.56;
  const galleryBack = track(backdropMaterial());
  gallery.add(new Mesh(track(new SphereGeometry(300, 48, 24)), galleryBack));
  galleryBack.uniforms.uCore.value = 0;
  const gallerySun = lightSprite();
  track(gallerySun.material.map!);
  track(gallerySun.material);
  gallerySun.scale.setScalar(150);
  gallery.add(gallerySun);
  const sunDirGallery = new Vector3(0.18, 0.06, -1).normalize();
  gallery.add(new HemisphereLight('#3a3428', '#0a0a0a', 0.35));
  const key = new DirectionalLight('#fff3dc', 3);
  key.position.set(-6, 8, 8);
  gallery.add(key);
  const back = new PointLight('#fde9ab', 78, 30, 1.5);
  gallery.add(back);
  const blockGlass = track(glass({ thickness: 0.85, dispersion: 4.6, low }));
  // The glints. The shards inside the glass share them.
  for (const g of [blockGlass, shardGlass]) {
    g.clearcoat = 0.38;
    g.clearcoatRoughness = 0.055;
    g.roughness = 0.045;
    g.specularIntensity = 1;
    g.envMapIntensity = 0.96;
  }
  const goldMat = track(gold());
  const crystalMat = track(crystal());
  const cells = track(cellsTexture());
  // The objects inside the blocks glow on their own (gold, lit busbars, a survey grid), so they read
  // through the refraction; the glass, its colours and the crystals stay as they are.
  const litCells = track(litCellsTexture());
  const survey = track(surveyTexture());
  const innerGold = track(new MeshStandardMaterial({ color: GOLD, metalness: 0.7, roughness: 0.28, envMapIntensity: 1.4, emissive: GOLD, emissiveIntensity: 0.22 }));
  const byName: Record<string, Material> = {
    Glass: blockGlass,
    Gold: innerGold,
    Inclusion: crystalMat,
    Dark: track(new MeshStandardMaterial({ color: '#0d0d0e', roughness: 0.45, metalness: 0.5, emissive: GOLD, emissiveIntensity: 0.08 })),
    Cells: track(new MeshStandardMaterial({ color: '#ffffff', map: cells, roughness: 0.3, metalness: 0.3, emissive: '#ffffff', emissiveMap: litCells, emissiveIntensity: 0.8 })),
    Layer: track(new MeshStandardMaterial({ color: '#e8e8e8', roughness: 0.2, metalness: 0.05, emissive: '#fff7e6', emissiveIntensity: 0.1, transparent: true, opacity: 0.85 })),
    Sand: track(new MeshStandardMaterial({ color: '#ffffff', map: survey, roughness: 0.9, emissive: '#ffffff', emissiveMap: survey, emissiveIntensity: 0.3 })),
  };
  // The silicon lattice: gold atoms, white bonds that glow.
  const bondMat = track(new MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, emissive: '#ffffff', emissiveIntensity: 0.6 }));
  /**
   * The lattice's two materials as accents on the other models: glowing gold for what the eye should
   * follow, glowing white for structure and lit windows. The bodies stay glass.
   */
  const accents: Record<string, Material> = {
    B3_Bonds: bondMat,
    B0_Arrow: innerGold,
    B0_Coins: innerGold,
    B1_Frame: bondMat,
    B2_Core: bondMat,
    B2_Footings: bondMat,
    B0_PlinthEdge: bondMat,
  };
  const blocks: Group[] = [];
  for (let i = 0; i < BLOCKS; i += 1) {
    const src = blocksGltf.scene.getObjectByName(`Block${MODEL_IN_SLOT[i]}`);
    const group = new Group();
    if (src) {
      for (const c of [...src.children]) {
        const m = c as Mesh;
        if (m.isMesh) {
          const matName = (m.material as Material).name;
          m.material = accents[m.name] ?? byName[matName] ?? goldMat;
          // Glass draws after what it encloses.
          if (matName === 'Glass') m.renderOrder = 2;
        }
        group.add(c);
      }
    }
    group.position.set(0, -i * BLOCK_GAP, 0);
    gallery.add(group);
    blocks.push(group);
  }
  /** The group of a model in the gallery; undefined when the model is not shown. */
  const modelBlock = (model: number): Group | undefined => blocks[slotOf(model)];
  const bars = Array.from({ length: 7 }, (_, i) => modelBlock(0)?.getObjectByName(`B0_Bar${i}`)).filter(Boolean) as Object3D[];
  const chimney = modelBlock(2)?.getObjectByName('B2_Chimney');
  const rings = modelBlock(2)?.getObjectByName('B2_Rings');
  const ringsY = rings?.position.y ?? 0;
  /**
   * Grows an object upward from its foot. The compressed model stores each mesh centred, with its
   * position and scale in the node; growth keeps that and moves the centre so the foot stays put.
   */
  const growers = new Map<Object3D, { y: number; sy: number; min: number }>();
  const grow = (o: Object3D | undefined, k: number) => {
    if (!o) return;
    let g = growers.get(o);
    if (!g) {
      const geo = (o as Mesh).geometry;
      geo.computeBoundingBox();
      g = { y: o.position.y, sy: o.scale.y, min: geo.boundingBox!.min.y };
      growers.set(o, g);
    }
    const f = Math.max(0.02, k);
    o.scale.y = g.sy * f;
    o.position.y = g.y + g.sy * g.min * (1 - f);
  };
  const epcPanels = modelBlock(1)?.getObjectByName('B1_Panels');
  // The compressed model keeps each mesh's offset in its node: animate relative to it, never over it.
  const epcPanelsHome = epcPanels?.position.clone() ?? new Vector3();
  /**
   * The normal of the EPC module's face, in three's axes: Blender's +Z turned 38° about X (blocks.py,
   * panel_m) is (0, -sin 38°, cos 38°) in Blender, (0, cos 38°, sin 38°) here — towards the camera.
   */
  const EPC_NORMAL = new Vector3(0, Math.cos((38 * Math.PI) / 180), Math.sin((38 * Math.PI) / 180));
  const lattice = [modelBlock(3)?.getObjectByName('B3_Atoms'), modelBlock(3)?.getObjectByName('B3_Bonds')].filter(Boolean) as Object3D[];
  const galleryDust = dust(low ? 400 : 900, [new Vector3(-10, -BLOCK_GAP * (BLOCKS - 1) - 6, -10), new Vector3(10, 6, 8)], 0.045);
  gallery.add(galleryDust);
  track(galleryDust.geometry);
  track(galleryDust.material as Material);

  // ---------- Post ----------
  const post = createPost(renderer, land, camera);
  disposables.push(post);

  // ---------- State ----------
  let target = 0;
  let shownP = 0;
  let running = false;
  let raf = 0;
  let disposed = false;
  let intro = reducedMotion ? 1 : 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const spin = { x: 0, y: 0, vx: 0, vy: 0 };
  const look = new Vector3();
  const tmp = new Vector3();
  const dummy = new Object3D();
  let current: Scene = land;

  void shown.then(() => {
    if (reducedMotion) return;
    const t0 = performance.now();
    const step = (t: number) => {
      intro = clamp((t - t0) / 3200);
      if (intro < 1 && !disposed) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  function apply(p: number, time: number, dt: number) {
    const m = momentAt(p);
    const t = time / 1000;
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
    const px = reducedMotion ? 0 : pointer.sx;
    const py = reducedMotion ? 0 : pointer.sy;

    let scene: Scene;
    if (m.scene === 'land') {
      scene = land;
      const u = smooth(m.local);
      landPath.getPoint(u, camera.position);
      landLook.getPoint(u, look);
      // Before scrolling: the intro drifts the camera in.
      camera.position.addScaledVector(tmp.set(0, 2.5, 8), 1 - smooth(intro));
      camera.position.x += px * 1.2 * (1 - u * 0.8);
      camera.position.y += -py * 0.6 * (1 - u * 0.8);
      camera.lookAt(look);
      // The panels light up one by one; the sun rises a little.
      sandGlow.value = smooth(intro * 1.3);
      edges.forEach((e, i) => (e.opacity = smooth(intro * 1.6 - i * 0.09) * (0.75 + 0.25 * Math.sin(t * 1.3 + i))));
      (sky.material as ReturnType<typeof skyMaterial>).uniforms.uGlow.value = 0.55 + 0.45 * smooth(intro);
      (sky.material as ReturnType<typeof skyMaterial>).uniforms.uTime.value = t;
      (landDust.material as ReturnType<typeof dust>['material'] & { uniforms: Record<string, { value: number }> }).uniforms.uTime.value = t;
      panelGlass.dispersion = low ? 0 : 2 + m.local * 3;
    } else if (m.scene === 'manifesto') {
      scene = inside;
      const u = m.local;
      camera.position.set(Math.sin(u * 2.2) * 0.8 + px * 0.6, Math.cos(u * 1.6) * 0.4 - py * 0.4, lerp(7, -8, u));
      look.set(Math.sin(u * 2.2 + 0.6) * 0.5, 0, camera.position.z - 10);
      camera.lookAt(look);
      insideGold.position.set(Math.sin(t * 0.4) * 4, 2, camera.position.z - 9);
      for (const s of shards) {
        s.base.forEach((o, i) => {
          dummy.position.copy(o.position);
          dummy.position.y += Math.sin(t * 0.5 + i) * 0.2;
          dummy.rotation.set(o.rotation.x + t * s.spin[i].x, o.rotation.y + t * s.spin[i].y, o.rotation.z + t * s.spin[i].z);
          dummy.scale.copy(o.scale);
          dummy.updateMatrix();
          s.mesh.setMatrixAt(i, dummy.matrix);
        });
        s.mesh.instanceMatrix.needsUpdate = true;
      }
      insideBack.uniforms.uTime.value = t;
      insideBack.uniforms.uFocus.value.set(Math.sin(t * 0.1), 0.2, -1);
      (insideDust.material as unknown as { uniforms: Record<string, { value: number }> }).uniforms.uTime.value = t;
    } else {
      scene = gallery;
      const entry = smooth(clamp((p - 0.48) / 0.04));
      const y = -m.block * BLOCK_GAP;
      const portrait = canvas.clientWidth < canvas.clientHeight;
      camera.position.set(px * 0.8, y + (1 - entry) * 6 + 0.6 - py * 0.4, portrait ? 12 : 8.2);
      look.set(0, y, 0);
      camera.lookAt(look);
      back.position.set(-2, y + 1.5, -5);
      galleryBack.uniforms.uTime.value = t;
      galleryBack.uniforms.uFocus.value.copy(sunDirGallery);
      gallerySun.position.copy(camera.position).addScaledVector(sunDirGallery, 280);
      // Drag spins the block in view; it settles into a slow turn.
      if (!reducedMotion) {
        spin.y += spin.vy;
        spin.x += spin.vx;
        spin.vy *= 0.93;
        spin.vx *= 0.93;
        spin.x *= 0.96;
      }
      blocks.forEach((b, i) => {
        const near = 1 - clamp(Math.abs(m.block - i));
        b.visible = Math.abs(m.block - i) < 1.4;
        // Each object sways around a three-quarter view of its front, so it always reads; drag spins it.
        b.rotation.y = -0.35 + (reducedMotion ? 0 : Math.sin(t * 0.32 + i * 1.7) * 0.5) + spin.y * near + px * 0.35 * near;
        b.rotation.x = 0.18 + spin.x * near + py * 0.15 * near;
        b.position.x = Math.sin(t * 0.3 + i) * 0.05;
      });
      // What happens inside each block as it comes into view.
      // How assembled block i is: it builds while the camera arrives (block i − 0.6 … i) and for the
      // first part of its own stretch. One continuous value, so nothing snaps back when the index
      // of the block in view changes halfway through a move.
      const arrive = (i: number) => clamp((m.block - (i - 0.6)) / 0.6);
      const stay = (i: number) => (m.blockIndex === i ? smooth(m.blockLocal * 2.2) : m.block > i ? 1 : 0);
      const local = (i: number) => (i === 0 ? stay(0) : Math.max(arrive(i) * 0.6, m.block >= i ? 0.6 + 0.4 * stay(i) : 0));
      const l0 = local(slotOf(0));
      bars.forEach((b, i) => grow(b, smooth(l0 * 1.6 - i * 0.09)));
      // The cells drop onto the module along its normal (the panel is tilted 38° towards the viewer,
      // blocks.py), and are in place by the first third of the block's stretch.
      if (epcPanels) {
        const settle = 1 - smooth(arrive(slotOf(1)));
        epcPanels.position.copy(epcPanelsHome).addScaledVector(EPC_NORMAL, settle * 0.45);
      }
      const l2 = chimney ? local(slotOf(2)) : 0;
      grow(chimney, l2);
      // The stacks' rings ride up with the stacks (scaled about the stacks' foot), keeping their size.
      if (chimney && rings) {
        const g = growers.get(chimney)!;
        const foot = g.y + g.sy * g.min;
        rings.position.y = foot + (ringsY - foot) * Math.max(0.02, l2);
      }
      for (const o of lattice) o.rotation.y = t * 0.25;
      (galleryDust.material as unknown as { uniforms: Record<string, { value: number }> }).uniforms.uTime.value = t;
    }
    if (scene !== current) {
      current = scene;
      post.setScene(scene);
    }
    post.set({ strength: reducedMotion ? 0 : m.transition, time: t, fade: m.fade });
  }

  // ---------- Sizing and tiers ----------
  function applyTier() {
    const w = canvas.clientWidth;
    const dprCap = tier === 'high' ? 1.75 : tier === 'medium' ? 1.5 : 1.25;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 860 ? Math.min(dprCap, 1.5) : dprCap);
    renderer.setPixelRatio(dpr);
    renderer.transmissionResolutionScale = tier === 'high' ? 1 : 0.5;
    return dpr;
  }
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = applyTier();
    renderer.setSize(w, h, false);
    post.setSize(w, h, dpr);
    for (const e of edges) e.resolution.set(w * dpr, h * dpr);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 50 : 35;
    // Wide screens keep the text on the left: the scene sits right of centre.
    if (w >= 900) camera.setViewOffset(w, h, -w * 0.12, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.12, w, h);
    camera.updateProjectionMatrix();
    if (!running) draw(performance.now());
  }

  // Frame-time probe: step down if the frames run long.
  const frames: number[] = [];
  function probe(dt: number) {
    if (tier === 'low' || frames.length > 150) return;
    frames.push(dt);
    if (frames.length === 150) {
      const sorted = frames.slice(40).sort((a, b) => a - b);
      const median = sorted[Math.floor(sorted.length / 2)];
      if (median > 0.024) {
        tier = tier === 'high' ? 'medium' : 'low';
        if (tier === 'low') {
          for (const mat of [panelGlass, shardGlass, blockGlass]) {
            mat.transmission = 0;
            mat.transparent = true;
            mat.opacity = 0.22;
            mat.depthWrite = false;
            mat.needsUpdate = true;
          }
        }
        resize();
        frames.length = 0;
      }
    }
  }

  let last = performance.now();
  function draw(time: number) {
    const dt = Math.min(0.1, Math.max(0.001, (time - last) / 1000));
    last = time;
    shownP += (target - shownP) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 5));
    apply(shownP, time, dt);
    post.render();
    if (running) probe(dt);
  }
  function loop(time: number) {
    if (!running) return;
    draw(time);
    raf = requestAnimationFrame(loop);
  }

  resize();
  return {
    setProgress(p) {
      target = clamp(p);
      if (reducedMotion) shownP = target;
      if (!running) draw(performance.now());
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    drag(dx, dy) {
      spin.vy += dx * 0.004;
      spin.vx = clamp(spin.vx + dy * 0.002, -0.05, 0.05);
    },
    resize,
    start() {
      if (running || disposed) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose() {
      disposed = true;
      running = false;
      cancelAnimationFrame(raf);
      for (const s of [land, inside, gallery]) {
        s.traverse((o) => {
          const mesh = o as Mesh;
          if (mesh.geometry instanceof BufferGeometry) mesh.geometry.dispose();
        });
      }
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
