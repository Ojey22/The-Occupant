import * as THREE from 'three';
import vertexShader from '../shaders/fullscreen.vert.glsl?raw';
import fragmentShader from '../shaders/film.frag.glsl?raw';
import { DPR } from '../../config/environment.js';

/**
 * The film pass. The scene renders into an off-screen target, then a single
 * full-screen triangle pair runs the film shader to the screen.
 *
 * Deliberately not @react-three/postprocessing: this is one custom shader, and
 * an EffectComposer would add passes, buffers and colour conversions that change the look.
 *
 * Uniforms (`uniforms.*.value`) are animated by the engine every frame:
 *   morph  0..1  transformation distortion       focus 0..1  focus pull toward `fpos`
 *   flick        exposure flicker                fade  0..1  fade to black
 *   still  0..1  freezes weave, grain and dust   res         viewport size (CSS px)
 */
export function createFilmPass({ gl, time }) {
  const half = gl.capabilities.isWebGL2 && (gl.extensions.has ? gl.extensions.has('EXT_color_buffer_float') : gl.extensions.get('EXT_color_buffer_float'));
  const rt = new THREE.WebGLRenderTarget(innerWidth * DPR, innerHeight * DPR, {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    type: half ? THREE.HalfFloatType : THREE.UnsignedByteType,
  });

  const material = new THREE.ShaderMaterial({
    uniforms: {
      t: { value: rt.texture },
      res: { value: new THREE.Vector2(innerWidth, innerHeight) },
      fpos: { value: new THREE.Vector2(0.5, 0.5) },
      time,
      morph: { value: 0 },
      focus: { value: 0 },
      flick: { value: 0 },
      fade: { value: 1 },
      still: { value: 0 },
    },
    vertexShader,
    fragmentShader,
    depthTest: false,
    depthWrite: false,
  });

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
  quad.frustumCulled = false;
  scene.add(quad);

  return {
    rt,
    material,
    uniforms: material.uniforms,
    /** Resize the off-screen target. `scale` is the adaptive-resolution factor. */
    setSize(w, h, scale = 1) {
      if (!w || !h) return; // the canvas is display:none during the record; ignore 0x0
      rt.setSize(Math.round(w * DPR * scale), Math.round(h * DPR * scale));
      material.uniforms.res.value.set(w, h);
    },
    setScale(scale) {
      rt.setSize(Math.round(innerWidth * DPR * scale), Math.round(innerHeight * DPR * scale));
    },
    render(renderer, worldScene, worldCamera) {
      renderer.setRenderTarget(rt);
      renderer.render(worldScene, worldCamera);
      renderer.setRenderTarget(null);
      renderer.render(scene, camera);
    },
    dispose() {
      rt.dispose(); material.dispose(); quad.geometry.dispose();
    },
  };
}
