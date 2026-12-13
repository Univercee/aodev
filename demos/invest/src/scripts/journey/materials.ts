/**
 * The journey's materials: glass with dispersion (the monument, the shards, the blocks), gold, the
 * crystals inside the blocks, the night sky, the backdrops and the drifting dust. Brand palette only:
 * Gold, Black, White and grays; the glass takes its colour from what it refracts.
 */
import {
  AdditiveBlending,
  BackSide,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,

  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  CircleGeometry,
  PMREMGenerator,
  Points,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  Sprite,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
  Vector3,
  type WebGLRenderer,
} from 'three';

export const GOLD = new Color('#FDE9AB');

/** A brand environment for reflections: near-black, a large gold softbox, a white strip, a warm low light. */
export function brandEnvironment(renderer: WebGLRenderer): Texture {
  const scene = new Scene();
  scene.add(
    new Mesh(
      new SphereGeometry(50, 32, 16),
      new ShaderMaterial({
        side: BackSide,
        vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader:
          'varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 c = mix(vec3(0.05,0.045,0.04), vec3(0.012), smoothstep(-0.2, 0.6, h)); gl_FragColor = vec4(c, 1.0); }',
      }),
    ),
  );
  const softbox = (w: number, h: number, color: Color, intensity: number, pos: Vector3) => {
    // Round lights: their reflections on flat glass read as soft glints, never as squares.
    const m = new Mesh(new CircleGeometry(0.5, 48), new MeshBasicMaterial({ color: color.clone().multiplyScalar(intensity) }));
    m.scale.set(w, h, 1);
    m.position.copy(pos);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  softbox(30, 14, GOLD, 2.4, new Vector3(-24, 14, -20));
  softbox(3, 40, new Color('#ffffff'), 3.2, new Vector3(28, 6, 10));
  softbox(40, 4, new Color('#ffd9a0'), 1.2, new Vector3(0, -8, 30));
  softbox(10, 10, GOLD, 1.4, new Vector3(10, 30, -10));
  const pmrem = new PMREMGenerator(renderer);
  const texture = pmrem.fromScene(scene, 0.03).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    const m = o as Mesh;
    m.geometry?.dispose();
    (m.material as ShaderMaterial | undefined)?.dispose?.();
  });
  return texture;
}

/** Glass: refraction with dispersion, a faint warm attenuation; on the low tier, a reflective veil. */
export function glass(options: { thickness: number; dispersion?: number; low: boolean; tint?: string; tintDistance?: number; roughness?: number; ior?: number }): MeshPhysicalMaterial {
  if (options.low) {
    return new MeshPhysicalMaterial({
      color: options.tint ?? '#d9d9d9',
      metalness: 0,
      roughness: 0.05,
      transparent: true,
      opacity: 0.22,
      envMapIntensity: 1.6,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      depthWrite: false,
    });
  }
  return new MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0,
    roughness: options.roughness ?? 0.05,
    transmission: 1,
    thickness: options.thickness,
    ior: options.ior ?? 1.5,
    dispersion: options.dispersion ?? 4,
    attenuationColor: new Color(options.tint ?? '#fff3d6'),
    attenuationDistance: options.tintDistance ?? 8,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    specularIntensity: 1,
    envMapIntensity: 1.3,
    clearcoat: 0.6,
    clearcoatRoughness: 0.08,
  });
}

export const gold = () => new MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.26, envMapIntensity: 1.6 });

/** The crystals grown inside the blocks: pale, faintly lit, so they read through the glass. */
export const crystal = () =>
  new MeshStandardMaterial({ color: '#d7dbe0', metalness: 0.1, roughness: 0.18, emissive: '#ffffff', emissiveIntensity: 0.06, envMapIntensity: 1.8 });

/** Gold lines that glow (they skip tone mapping, so bloom picks them up). */
export const glowLine = (strength = 2.6) => {
  const c = GOLD.clone().multiplyScalar(strength);
  return { color: c, transparent: true, opacity: 1, toneMapped: false, depthWrite: false };
};

/** Cells: dark blue-black with silver busbars, drawn on a canvas. */
export function cellsTexture(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c8c8c8';
  g.fillRect(0, 0, 512, 256);
  const cols = 12;
  const rows = 6;
  const gap = 3;
  const cw = (512 - gap * (cols + 1)) / cols;
  const ch = (256 - gap * (rows + 1)) / rows;
  for (let i = 0; i < cols; i += 1) {
    for (let j = 0; j < rows; j += 1) {
      const x = gap + i * (cw + gap);
      const y = gap + j * (ch + gap);
      const grad = g.createLinearGradient(x, y, x + cw, y + ch);
      grad.addColorStop(0, '#1d2333');
      grad.addColorStop(1, '#0e1119');
      g.fillStyle = grad;
      g.fillRect(x, y, cw, ch);
      g.fillStyle = 'rgba(220,220,220,.45)';
      for (const f of [0.33, 0.66]) g.fillRect(x + cw * f, y, 1.2, ch);
    }
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * p;
    gl_Position.z = gl_Position.w; // always behind everything
  }
`;

const HASH = /* glsl */ `
  float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
`;

/** The night sky: near-black overhead, a warm haze on the horizon, the sun's glow and twinkling stars. */
export function skyMaterial(sunDir: Vector3): ShaderMaterial {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    uniforms: { uSun: { value: sunDir.clone().normalize() }, uTime: { value: 0 }, uGlow: { value: 1 } },
    vertexShader: SKY_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform float uTime; uniform float uGlow;
      varying vec3 vDir;
      ${HASH}
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 top = vec3(0.006, 0.006, 0.008);
        vec3 horizon = vec3(0.075, 0.058, 0.04);
        vec3 col = mix(horizon, top, smoothstep(-0.05, 0.5, h));
        float s = max(dot(d, uSun), 0.0);
        float above = smoothstep(-0.12, 0.04, h);
        col += vec3(1.0, 0.8, 0.48) * (pow(s, 12.0) * 0.1 + pow(s, 90.0) * 0.45 + pow(s, 2600.0) * 4.0) * uGlow * above;
        col += vec3(0.99, 0.86, 0.6) * exp(-abs(h - 0.01) * 26.0) * 0.05 * uGlow;
        vec3 p = d * 260.0;
        vec3 cell = floor(p);
        float r = hash3(cell);
        float star = step(0.9975, r) * smoothstep(0.06, 0.35, h);
        star *= smoothstep(0.42, 0.0, length(fract(p) - 0.5));
        star *= 0.55 + 0.45 * sin(uTime * (1.5 + r * 3.0) + r * 60.0);
        col += vec3(star) * 1.4;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** A dark backdrop with gold glows that the glass refracts (opaque, so transmission sees it). */
export function backdropMaterial(): ShaderMaterial {
  return new ShaderMaterial({
    side: BackSide,
    // uCore: the bright core of the light and the drifting glints. Glass refracts the backdrop, and those
    // cores came through it as large blinking squares; where glass turns in front of it, set it to 0 and
    // draw the light as a sprite (transparent, so the refraction never sees it).
    uniforms: { uTime: { value: 0 }, uFocus: { value: new Vector3(0, 0, -1) }, uStrength: { value: 1 }, uCore: { value: 1 } },
    vertexShader: SKY_VERTEX,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uFocus; uniform float uStrength; uniform float uCore;
      varying vec3 vDir;
      ${HASH}
      void main() {
        vec3 d = normalize(vDir);
        vec3 col = mix(vec3(0.02, 0.019, 0.018), vec3(0.006), smoothstep(-0.6, 0.8, d.y));
        float f = max(dot(d, normalize(uFocus)), 0.0);
        col += vec3(1.0, 0.86, 0.55) * (pow(f, 16.0) * 0.07 + pow(f, 140.0) * uCore) * uStrength;
        vec3 a = normalize(vec3(sin(uTime * 0.05) * 0.8, 0.5, -0.6));
        vec3 b = normalize(vec3(-0.7, -0.3, cos(uTime * 0.04) * 0.6 - 0.4));
        col += vec3(0.99, 0.88, 0.62) * (pow(max(dot(d, a), 0.0), 220.0) * 0.6 + pow(max(dot(d, b), 0.0), 320.0) * 0.7) * uCore;
        vec3 p = d * 180.0;
        float r = hash3(floor(p));
        col += vec3(step(0.998, r) * smoothstep(0.42, 0.0, length(fract(p) - 0.5)) * 0.5);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/** Dust drifting on the wind: soft points, brighter nearer the camera. */
export function dust(count: number, box: [Vector3, Vector3], size = 0.06): Points {
  const [lo, hi] = box;
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = lo.x + Math.random() * (hi.x - lo.x);
    pos[i * 3 + 1] = lo.y + Math.random() * (hi.y - lo.y);
    pos[i * 3 + 2] = lo.z + Math.random() * (hi.z - lo.z);
    seed[i] = Math.random();
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(pos, 3));
  g.setAttribute('aSeed', new BufferAttribute(seed, 1));
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uSize: { value: size },
      uScale: { value: 600 },
      uOpacity: { value: 1 },
      uLo: { value: lo.clone() },
      uHi: { value: hi.clone() },
      uColor: { value: GOLD.clone() },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime; uniform float uSize; uniform float uScale; uniform vec3 uLo; uniform vec3 uHi;
      varying float vAlpha;
      void main() {
        vec3 p = position;
        vec3 span = uHi - uLo;
        p.x = uLo.x + mod(p.x - uLo.x + uTime * (0.6 + aSeed * 1.2), span.x);
        p.y += sin(uTime * 0.6 + aSeed * 40.0) * 0.25;
        p.z += cos(uTime * 0.4 + aSeed * 30.0) * 0.3;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = uSize * uScale * (0.4 + aSeed) / -mv.z;
        vAlpha = (0.25 + 0.75 * aSeed) * smoothstep(0.5, 3.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uOpacity;
      varying float vAlpha;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor * 1.4, a * vAlpha * uOpacity * 0.55);
      }
    `,
  });
  return new Points(g, material);
}




/**
 * The objects inside the glass blocks carry their own light, so they read through the refraction:
 * a survey grid for the EPC parcel, cells with lit busbars for the module, a glowing gold.
 */
function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new CanvasTexture(c);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** The EPC parcel: dark ground with a gold survey grid, a border and corner pegs. */
export function surveyTexture(): CanvasTexture {
  return canvasTexture(512, 512, (g) => {
    g.fillStyle = '#16130f';
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(253,233,171,.55)';
    g.lineWidth = 2;
    for (let i = 0; i <= 512; i += 42.6) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
    }
    g.strokeStyle = '#fde9ab';
    g.lineWidth = 8;
    g.strokeRect(10, 10, 492, 492);
    g.fillStyle = '#fde9ab';
    for (const [x, y] of [[10, 10], [502, 10], [10, 502], [502, 502]]) {
      g.beginPath(); g.arc(x, y, 14, 0, Math.PI * 2); g.fill();
    }
  });
}

/** Cells whose busbars and edges glow gold: the module's middle layer and the EPC panels. */
export function litCellsTexture(): CanvasTexture {
  return canvasTexture(512, 256, (g) => {
    g.fillStyle = '#000000';
    g.fillRect(0, 0, 512, 256);
    const cols = 12;
    const rows = 6;
    const gap = 3;
    const cw = (512 - gap * (cols + 1)) / cols;
    const ch = (256 - gap * (rows + 1)) / rows;
    g.fillStyle = 'rgba(253,233,171,.9)';
    for (let i = 0; i < cols; i += 1) {
      for (let j = 0; j < rows; j += 1) {
        const x = gap + i * (cw + gap);
        const y = gap + j * (ch + gap);
        for (const f of [0.33, 0.66]) g.fillRect(x + cw * f, y, 1.6, ch);
      }
    }
    g.strokeStyle = '#fde9ab';
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, 509, 253);
  });
}

/** A soft round light, drawn as a sprite: transparent, so glass does not refract it. */
export function lightSprite(): Sprite {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(255,246,224,1)');
  r.addColorStop(0.12, 'rgba(255,240,205,.95)');
  r.addColorStop(0.2, 'rgba(253,233,171,.35)');
  r.addColorStop(0.5, 'rgba(253,233,171,.08)');
  r.addColorStop(1, 'rgba(253,233,171,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return new Sprite(new SpriteMaterial({ map, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false }));
}
