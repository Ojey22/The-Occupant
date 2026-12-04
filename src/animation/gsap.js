import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';

/**
 * GSAP, configured once for the whole app.
 *
 * The experience's signature curves are registered as named eases, so a
 * tween and a CSS transition using the same curve feel identical:
 *   occupant.settle  cubic-bezier(.3,.7,.2,1)   documents sliding in (default ease)
 *   occupant.mark    cubic-bezier(.6,0,.2,1)    the mark travelling onto the record
 *
 * Where GSAP is used: choreography that needs a completion point and clean
 * teardown (the mark's flight in chapter 06). Where it is deliberately NOT
 * used: the camera (critically damped springs that can be retargeted
 * mid-flight) and the CSS transitions the original was tuned with.
 * Converting those to tweens would change the timing this migration preserves.
 */
gsap.registerPlugin(CustomEase, useGSAP);

export const EASE = {
  settle: CustomEase.create('occupant.settle', '.3,.7,.2,1'),
  mark: CustomEase.create('occupant.mark', '.6,0,.2,1'),
};

gsap.defaults({ ease: EASE.settle, duration: 1 });

export { gsap, useGSAP };
