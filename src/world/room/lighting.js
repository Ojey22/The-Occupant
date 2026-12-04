import * as THREE from 'three';
import { FINE_POINTER } from '../../config/environment.js';
import rimVert from '../shaders/rimFacing.vert.glsl?raw';
import shaftFrag from '../shaders/lightShaft.frag.glsl?raw';

const V = THREE.Vector3;

/**
 * Lights live in their own group, outside the room group, because the room's
 * matrix is sheared during the metamorphosis and the light must not shear with it.
 * Intensities are tuned for three's legacy lighting model (see three/configureThree.js).
 */
export function buildLights(rig) {
  const hemi = new THREE.HemisphereLight(0xc8ccd0, 0x1a1510, 0.12);
  rig.add(hemi);

  // cold daylight through the window: the key light, and the one the shadow figure casts from
  const spot = new THREE.SpotLight(0xe8ecf0, 1.9, 0, 0.21, 0.55, 1);
  spot.position.set(0.5, 4.6, -8.5);
  spot.target.position.set(-0.25, 0, 0.4);
  spot.castShadow = true;
  spot.shadow.mapSize.set(FINE_POINTER ? 1024 : 512, FINE_POINTER ? 1024 : 512);
  spot.shadow.camera.near = 1; spot.shadow.camera.far = 16;
  spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.02;
  rig.add(spot, spot.target);

  // a desk lamp nobody switched on; it follows the ambient level
  const lamp = new THREE.PointLight(0xffe2b8, 0.32, 4.5, 1.6);
  lamp.position.set(1.4, 1.5, -0.9);
  rig.add(lamp);

  // chapter 05: a narrow spot that finds the apple
  const appleSpot = new THREE.SpotLight(0xfff4e6, 0, 5, 0.16, 0.7, 1);
  appleSpot.position.set(-1.72, 2.4, 2.3);
  appleSpot.shadow.mapSize.set(1024, 1024);
  appleSpot.shadow.camera.near = 0.3; appleSpot.shadow.camera.far = 4;
  appleSpot.shadow.bias = -0.0003; appleSpot.shadow.normalBias = 0.004;
  rig.add(appleSpot, appleSpot.target);

  const appleFill = new THREE.PointLight(0xd8dde2, 0, 2.2, 2);
  rig.add(appleFill);

  const corrLight = new THREE.PointLight(0xfff0dc, 0, 6, 1.5);
  rig.add(corrLight);

  return { hemi, spot, lamp, appleSpot, appleFill, corrLight };
}

/** Shaft of window light, the only place dust is allowed to float. */
export function buildLightShaft(root, uniforms) {
  const winC = new V(0.04, 1.75, -2.98), floorP = new V(-0.25, 0, 0.4);
  const dir = winC.clone().sub(floorP), sl = dir.length();
  dir.normalize();

  const shaftMat = new THREE.ShaderMaterial({
    uniforms: { time: uniforms.time, a: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: rimVert,
    fragmentShader: shaftFrag,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.95, sl, 40, 1, true), shaftMat);
  const shaftG = new THREE.Group();
  shaftG.add(shaft);
  shaftG.position.copy(winC).add(floorP).multiplyScalar(0.5);
  shaftG.quaternion.setFromUnitVectors(new V(0, 1, 0), dir);
  root.add(shaftG);

  // dust motes, each drifting around a rest position inside the shaft
  const count = 46, base = [], geo = new THREE.BufferGeometry(), positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const f = Math.random();
    const p = floorP.clone().lerp(winC, 0.15 + f * 0.8);
    p.x += (Math.random() - 0.5) * 0.8 * (1.2 - f); p.z += (Math.random() - 0.5) * 0.6; p.y += (Math.random() - 0.5) * 0.3;
    base.push(p);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xe0ddd6, size: 0.007, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending }));
  root.add(points);

  return { shaftMat, dust: { count, base, geo, positions } };
}
