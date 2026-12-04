import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Preload } from '@react-three/drei';
import { useEngine } from '../engine/EngineContext.js';
import { createWorld } from '../world/createWorld.js';

/**
 * Mounts Room 17 into the R3F scene and hands the engine its three.js handles.
 *
 * - The room is built once per renderer (procedural textures need the GL
 *   context's capabilities) and mounted with <primitive>.
 * - The lights live in their own group, outside the room's sheared matrix.
 * - useFrame at priority 1 takes over rendering: the engine draws the scene into
 *   an off-screen target and runs the film pass to the screen.
 * - <Preload all> compiles every shader up front (including the hidden corridor),
 *   so the corridor reveal does not hitch on first use.
 */
export function RoomScene() {
  const engine = useEngine();
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const cameraRef = useRef(null);

  const world = useMemo(() => createWorld({ gl }), [gl]);

  useLayoutEffect(() => {
    engine.attachThree({ gl, scene, camera: cameraRef.current, world });
    return () => engine.detachThree();
  }, [engine, gl, scene, world]);

  useEffect(() => {
    const onResize = () => engine.resize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [engine]);

  useFrame(engine.frame, 1);

  return (
    <>
      <color attach="background" args={[0x020202]} />
      <fogExp2 attach="fog" args={[0x030303, 0.05]} />
      <PerspectiveCamera ref={cameraRef} makeDefault fov={46} near={0.04} far={60} position={[0.9, 1.25, 2.28]} />
      <primitive object={world.roomG} />
      <primitive object={world.lightRig} />
      <Preload all />
    </>
  );
}
