import * as THREE from 'three';
import { createSurfaceTextures } from './textures/surfaceTextures.js';
import { createClockFace, createPhotograph } from './textures/dynamicTextures.js';
import { createMaterials } from './materials/materials.js';
import { createBuilder } from './geometry/builders.js';
import { createFilmPass } from './post/createFilmPass.js';
import { buildShell, buildWindow } from './room/shell.js';
import { buildLights, buildLightShaft } from './room/lighting.js';
import { buildBed, buildDesk, buildAlarmClock, buildPhotograph, buildChairAndViolin, buildWardrobe, buildSampleCase, buildMilkDish } from './room/furniture.js';
import { buildApple } from './room/apple.js';
import { buildDoor, KEYHOLE } from './room/door.js';
import { buildShadowFigure } from './room/shadowFigure.js';
import { buildCorridor } from './room/corridor.js';
import { CLOCK_TOUR } from '../config/story.js';

/**
 * Builds Room 17 once and returns handles to everything the engine animates.
 *
 * The room is authored imperatively (procedural canvas textures, vertex-level
 * geometry edits) and mounted into React Three Fiber with <primitive>, the
 * standard R3F escape hatch for hand-built scene graphs. Rewriting ~300 meshes
 * as JSX would change nothing on screen and make the geometry harder to read.
 *
 * Build order matches the original so draw order (and therefore the look of
 * overlapping transparent surfaces) is unchanged.
 *
 * @param {{ gl: THREE.WebGLRenderer }} deps
 */
export function createWorld({ gl }) {
  /** Uniforms shared by several shaders. */
  const uniforms = { time: { value: 0 }, breath: { value: 0.0035 } };
  const post = createFilmPass({ gl, time: uniforms.time });

  const tex = createSurfaceTextures();
  const clockFace = createClockFace();
  const photograph = createPhotograph();
  photograph.draw(0);
  clockFace.draw(CLOCK_TOUR);
  const mats = createMaterials(tex, uniforms);

  /** Everything that belongs to the room. Its matrix is driven by hand (shear/stretch). */
  const roomG = new THREE.Group();
  roomG.matrixAutoUpdate = false;
  /** Lights sit outside the room group so the distortion does not move them. */
  const lightRig = new THREE.Group();

  const b = createBuilder(roomG, mats.wallMat);
  buildShell(b, mats, tex);
  const { windowG } = buildWindow(b, mats, tex);
  const lights = buildLights(lightRig);
  const { shaftMat, dust } = buildLightShaft(roomG, uniforms);
  const { bedG } = buildBed(b, mats);
  buildDesk(b, mats);
  const { clockG } = buildAlarmClock(b, mats, clockFace.texture);
  const { photoG } = buildPhotograph(b, mats, tex, photograph.texture);
  const { chairG, violinG } = buildChairAndViolin(b, mats);
  buildWardrobe(b, mats);
  const { caseG } = buildSampleCase(b, mats);
  buildMilkDish(b);
  const { appleG } = buildApple(b);
  const door = buildDoor(b, mats, uniforms);
  const shadow = buildShadowFigure(roomG, lights.spot);
  const corridor = buildCorridor(b, mats, tex);

  return {
    uniforms,
    post,
    roomG,
    lightRig,
    ...lights,
    windowG,
    shaftMat,
    dust,
    bedG,
    chairG,
    caseG,
    photoG,
    appleG,
    doorG: door.doorG,
    doorMat: mats.doorMat,
    keyhole: KEYHOLE,
    spill: door.spill,
    spillMat: door.spillMat,
    beam: door.beam,
    beamMat: door.beamMat,
    caster: shadow.caster,
    figure: shadow.rig,
    corrG: corridor.corrG,
    endDoor: corridor.endDoor,
    seamMat: corridor.seamMat,
    drawClock: clockFace.draw,
    drawPhoto: photograph.draw,
    /** Inventory id -> the object the camera frames and the raycaster hits. */
    items: { clock: clockG, photo: photoG, case: caseG, violin: violinG, apple: appleG },
  };
}
