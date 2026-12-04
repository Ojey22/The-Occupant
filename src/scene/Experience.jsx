import { Canvas } from '@react-three/fiber';
import { useEngine, useUI } from '../engine/EngineContext.js';
import { createRenderer } from '../three/configureThree.js';
import { DPR } from '../config/environment.js';
import { RoomScene } from './RoomScene.jsx';

/**
 * The WebGL stage.
 *
 * Canvas flags reproduce the original renderer exactly (see three/configureThree.js):
 *   flat    no tone mapping (the film shader has its own curve)
 *   linear  linear output (the film shader applies gamma itself)
 *   legacy  three.ColorManagement off
 *   shadows "soft" = PCFSoftShadowMap
 * The canvas is hidden (display: none) in chapter 06, when the room becomes paper.
 */
export function Experience() {
  const engine = useEngine();
  const hidden = useUI((s) => s.stage.canvasHidden);

  return (
    <Canvas
      id="gl"
      aria-hidden="true"
      gl={createRenderer}
      dpr={DPR}
      shadows="soft"
      flat
      linear
      legacy
      style={{ position: 'fixed', inset: 0, display: hidden ? 'none' : undefined }}
      onClick={engine.handlers.canvasClick}
    >
      <RoomScene />
    </Canvas>
  );
}
