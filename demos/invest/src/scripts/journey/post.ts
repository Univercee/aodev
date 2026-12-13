/**
 * Post-processing: bloom for the gold, then the transition pass that hides the cuts between scenes
 * the way igloo.inc does — chromatic aberration, a "tech" displacement of horizontal slices and frost
 * over the glass — plus a light vignette, film grain and the fade to black at the end.
 */
import { type Camera, type Scene, Vector2, type WebGLRenderer } from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

/**
 * Caps the brightest pixels before bloom. Specular glints on the glass bevels come out tens of times
 * brighter than white; bloom spread each into a large square glow that blinked as the glint came and
 * went. Capped (keeping the hue), they stay crisp glints with a soft halo.
 */
const ClampShader = {
  uniforms: { tDiffuse: { value: null }, uMax: { value: 8 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uMax;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      float m = max(max(c.r, c.g), c.b);
      gl_FragColor = vec4(c.rgb * min(1.0, uMax / max(m, 1e-4)), c.a);
    }
  `,
};

const TransitionShader = {
  uniforms: {
    tDiffuse: { value: null },
    uStrength: { value: 0 },
    uTime: { value: 0 },
    uFade: { value: 0 },
    uChroma: { value: 0.0012 },
    uRes: { value: new Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uStrength; uniform float uTime; uniform float uFade; uniform float uChroma; uniform vec2 uRes;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    void main() {
      vec2 uv = vUv;
      float s = uStrength;
      // Tech displacement: slices shift sideways, in steps.
      float tick = floor(uTime * 18.0);
      float rows = mix(14.0, 70.0, hash(vec2(tick, 3.0)));
      float slice = floor(uv.y * rows);
      float on = step(0.62, hash(vec2(slice, tick)));
      uv.x += (hash(vec2(slice * 1.7, tick)) - 0.5) * 0.14 * s * on;
      // Frost: the image bends through crystalline noise.
      vec2 fq = uv * vec2(uRes.x / uRes.y, 1.0) * 9.0;
      vec2 fn = vec2(noise(fq + uTime * 0.4) + 0.5 * noise(fq * 2.7 - uTime * 0.3), noise(fq.yx - uTime * 0.35) + 0.5 * noise(fq.yx * 2.3 + uTime * 0.2)) - 0.75;
      uv += fn * 0.03 * s;
      // Chromatic aberration, radial.
      vec2 dir = uv - 0.5;
      float ca = uChroma + s * 0.028;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + dir * ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - dir * ca).b;
      // Frost highlights.
      // Vignette and grain.
      float v = smoothstep(1.0, 0.3, length((vUv - 0.5) * vec2(1.1, 1.0)));
      col *= mix(0.62, 1.0, v);
      col += (hash(vUv * uRes + fract(uTime) * 100.0) - 0.5) * 0.035;
      col *= 1.0 - uFade;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export function createPost(renderer: WebGLRenderer, scene: Scene, camera: Camera) {
  const composer = new EffectComposer(renderer);
  const render = new RenderPass(scene, camera);
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.39, 0.41, 0.68);
  const transition = new ShaderPass(TransitionShader);
  composer.addPass(render);
  const clamp = new ShaderPass(ClampShader);
  composer.addPass(clamp);
  composer.addPass(bloom);
  composer.addPass(transition);
  composer.addPass(new OutputPass());
  return {
    composer,
    bloom,
    clamp,
    setScene(s: Scene) {
      render.scene = s;
    },
    set(values: { strength?: number; time?: number; fade?: number }) {
      const u = transition.uniforms;
      if (values.strength !== undefined) u.uStrength.value = values.strength;
      if (values.time !== undefined) u.uTime.value = values.time;
      if (values.fade !== undefined) u.uFade.value = values.fade;
    },
    setSize(w: number, h: number, dpr: number) {
      composer.setPixelRatio(dpr);
      composer.setSize(w, h);
      bloom.resolution.set(w / 2, h / 2);
      transition.uniforms.uRes.value.set(w * dpr, h * dpr);
    },
    render() {
      composer.render();
    },
    dispose() {
      composer.dispose();
      bloom.dispose();
      transition.dispose();
    },
  };
}
