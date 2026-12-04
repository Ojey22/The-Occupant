import * as THREE from 'three';
import breatheChunk from '../shaders/breathe.vert.glsl?raw';

/** Standard PBR material with the room's defaults (matte, non-metal). */
export const M = (o) => new THREE.MeshStandardMaterial(Object.assign({ roughness: 0.8, metalness: 0 }, o));

/**
 * Makes a surface breathe: vertices push along their normals on a slow,
 * position-dependent wave. Amplitude comes from the shared `uB` uniform, so the
 * walls swell as the metamorphosis deepens.
 */
export function breathe(material, uniforms) {
  material.onBeforeCompile = (s) => {
    s.uniforms.uT = uniforms.time;
    s.uniforms.uB = uniforms.breath;
    s.vertexShader = 'uniform float uT;uniform float uB;\n' + s.vertexShader.replace('#include <begin_vertex>', breatheChunk);
  };
}

/** Every reusable material in the room. Hand-placed one-offs stay with their object. */
export function createMaterials(tex, uniforms) {
  const wallMat = M({ map: tex.wall, roughness: 0.92 });
  wallMat.shadowSide = THREE.DoubleSide;
  breathe(wallMat, uniforms);
  const corrWallMat = M({ map: tex.wall, color: 0x6d6860, roughness: 0.95 });
  breathe(corrWallMat, uniforms);

  return {
    wallMat,
    corrWallMat,
    plaster: M({ color: 0x8d887e, roughness: 0.95 }),
    floorMat: M({ map: tex.floor, color: 0x9a9088, roughness: 0.72 }),
    ceilMat: M({ map: tex.ceiling, roughness: 1 }),
    wood: M({ map: tex.wood, roughness: 0.55 }),
    woodDark: M({ map: tex.wood, color: 0x5a4536, roughness: 0.5 }),
    doorMat: M({ map: tex.wood, color: 0x4a372a, roughness: 0.55 }),
    linen: M({ map: tex.linen, roughness: 0.95 }),
    blanketMat: M({ map: tex.linen, color: 0x8d8981, roughness: 1 }),
    metal: M({ color: 0x9a958d, roughness: 0.35, metalness: 0.45 }),
    brass: M({ color: 0xa58c62, roughness: 0.4, metalness: 0.5 }),
    leather: M({ color: 0x3b2a20, roughness: 0.58 }),
    paperMat: M({ color: 0xe2ddd2, roughness: 0.9 }),
    blackMat: M({ color: 0x070707, roughness: 0.9 }),
    violinMat: M({ color: 0x7a3a16, roughness: 0.32 }),
  };
}
