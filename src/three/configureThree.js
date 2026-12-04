import * as THREE from 'three';

/**
 * Colour and lighting compatibility with the original (three r128).
 *
 * The experience was art-directed on r128, where:
 *   - hex colours were used as-is (no sRGB -> linear conversion),
 *   - the renderer wrote linear values straight to the screen (the film shader
 *     does its own tone curve and gamma),
 *   - lights used the "legacy" (non-physical) intensity and falloff model.
 *
 * Modern three changed all three defaults. This module restores them so every
 * light intensity, colour and fog value from the original produces the same image:
 *   - ColorManagement off       (here, before any THREE.Color is constructed)
 *   - outputColorSpace linear   (<Canvas linear>)
 *   - no tone mapping           (<Canvas flat>)
 *   - useLegacyLights = true    (createRenderer below; must be set before any shader compiles)
 *
 * three is pinned to 0.164.x because r165 removed `useLegacyLights`. Upgrading
 * past it means re-lighting the room in physical units (a creative pass, not a refactor).
 */
THREE.ColorManagement.enabled = false;

/** Renderer factory for <Canvas gl={createRenderer}>. */
export function createRenderer(defaults) {
  const canvas = defaults && defaults.canvas ? defaults.canvas : defaults;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if ('useLegacyLights' in renderer) renderer.useLegacyLights = true;
  return renderer;
}

/** Can this browser give us a WebGL context at all? (Checked before mounting the canvas.) */
export function isWebGLAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}
