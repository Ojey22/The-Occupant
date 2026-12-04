# The Occupant

An interactive psychological experience based on Franz Kafka's *The Metamorphosis* (1915).
Created by **Ojas Srivastava**: [LinkedIn](https://www.linkedin.com/in/ojas-srivastava-246b24385) · [Instagram](https://www.instagram.com/sojaojass) · [GitHub](https://github.com/Ojey22)

Version 2 is a migration of the original single-file build to **React 18 + Vite 5 + React Three Fiber + Drei + GSAP**. The experience is unchanged: same room, same film look, same sound, same text and timings. Only the code underneath is new.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
npm run legacy     # the original single-file version, for side-by-side comparison
```

Node 18+ required. Headphones recommended. The build uses relative paths (`base: './'`), so `dist/` can be uploaded to any static host or a sub-folder (GitHub Pages, Netlify, Vercel).

## Chapters

00 The Incident · 01 The Room · 02 The Inventory · 03 The Door · 04 The Metamorphosis · 05 The Apple · 06 The Property Record, then the epilogue.

## Project structure

```
index.html                 Vite entry (fonts, critical paint)
legacy/index.html          the original single-file build, untouched
src/
  main.jsx                 boot: three colour config -> GSAP -> CSS -> <App/>
  App.jsx                  layer order of every on-screen element
  config/
    story.js               ALL narrative data: text, camera marks, inventory, voices
    credits.js             creator credit and links
    environment.js         reduced motion, pointer type, DPR cap, visit counter
  engine/                  the director: owns state, runs chapters, drives frames
    createEngine.js        composes the pieces below into one `ctx`
    EngineContext.js       React context + useUI(selector) hook
    state.js               session state S, camera rig state, pointer state
    timing.js              wait() and skippable w()
    frameLoop.js           one frame, systems in their original order
    input.js               pointer, wheel, touch, keyboard, cursor, button dodge
    camera/cameraDirector.js   go() glide and jump() cut
    ui/uiActions.js        verbs chapters use: cap, hint, act, toast, subs, typeInto...
    chapters/              ch00-incident ... ch06-record, plus index.js registry
    systems/               per-frame behaviour: keyhole push, corridor walk,
                           camera springs, room distortion, atmosphere, film
                           uniforms, shadow figure, dust, hotspots, trail,
                           abnormalities, adaptive resolution, morph audio
  audio/createAudioEngine.js   every sound, synthesised with Web Audio
  world/                   three.js: the room itself
    createWorld.js         builds everything, returns handles
    room/                  shell, lighting, furniture, apple, door, shadow figure, corridor
    textures/              canvas-drawn textures (surfaces, clock, photo, apple, crater)
    materials/             shared materials + the "breathing walls" shader patch
    geometry/builders.js   mesh placement helpers, softBox, scaleUV
    post/createFilmPass.js render target + film shader pass
    shaders/*.glsl         every GLSL program, imported with ?raw
  scene/                   React Three Fiber
    Experience.jsx         <Canvas> configured to match the original renderer
    RoomScene.jsx          mounts the world, camera, frame hook, preload
  three/configureThree.js  colour management + legacy lights + WebGL check
  animation/gsap.js        GSAP setup, the project's named eases
  state/                   tiny external store (useSyncExternalStore)
  ui/                      React components, one per interface element
  styles/                  CSS split by feature; index.css preserves cascade order
```

### How the pieces talk

```
 visitor input ─▶ input.js ─▶ chapter scripts (async, ctx.run('door'))
                                  │  patch UI slices        │ set targets on S / cam
                                  ▼                         ▼
                        ui store ──▶ React components    frameLoop (useFrame, priority 1)
                                                            │ systems ease S -> three objects
                                                            ▼
                                     room ─▶ off-screen target ─▶ film pass ─▶ screen
```

- **Discrete UI state** (which caption, is the inventory open, the record's fields) lives in a small store; components subscribe to just their slice.
- **Per-frame state** (HUD drift, hotspot positions, letter transforms, cursor, corridor readout) is written straight to DOM refs by the engine: the standard R3F transient-update pattern, with no React re-render at 60 fps.
- **Chapters never import each other.** They hand over by name through `ctx.run()`, so the story order lives in one registry (`engine/chapters/index.js`).

## Decisions worth knowing

**three is pinned to 0.164.1.** The room was lit on three r128. Modern three changed three defaults at once (colour management, output colour space, physically based light units). `three/configureThree.js` switches all three back (`<Canvas flat linear legacy>` plus `useLegacyLights` on the renderer) so every original intensity and colour gives the same image. r165 removed `useLegacyLights`; moving past 0.164 means re-lighting the room in physical units. That is a creative task, not a refactor. Expect one deprecation warning in the console about `useLegacyLights`; it is intentional.

**The room is built imperatively and mounted with `<primitive>`.** Its ~300 meshes come from procedural textures and vertex-level geometry edits. Rewriting them as JSX would change nothing on screen and make the geometry harder to follow. React Three Fiber owns the renderer, the canvas lifecycle, sizing, DPR and the frame loop; Drei provides the default camera and shader pre-compilation (`<Preload all>`).

**No EffectComposer.** The film look is one custom shader pass. `@react-three/postprocessing` would add passes and colour conversions that change the image.

**GSAP is used where it is the right tool**, not everywhere. The project's two signature curves are registered as named eases (`occupant.settle`, `occupant.mark`) and GSAP drives the mark's flight onto the record. The camera stays on critically damped springs (they can be retargeted mid-move, which tweens cannot do gracefully) and the interface keeps the CSS transitions it was tuned with. Moving those to tweens would change the timing this migration was meant to preserve.

## Adding to it

- **New text or a new inventory item:** `src/config/story.js`. Add the matching 3D object in `world/room/` and register it in `world/createWorld.js` under `items`.
- **New chapter:** write `engine/chapters/chNN-name.js` exporting `async function name(ctx)`, add it to `CHAPTERS`, and hand over to it from the previous chapter with `ctx.run('name')`.
- **New per-frame behaviour:** add a function in `engine/systems/` and call it from `frameLoop.js` at the right point in the order.
- **New sound:** add a method to `audio/createAudioEngine.js`; everything is synthesised, so there are no files to load.

## Built with

React 18 · Vite 5 · three.js 0.164 · React Three Fiber 8 · Drei 9 · GSAP 3, custom GLSL for the film look and the transformation, and the Web Audio API for every sound (all synthesised, no audio files). Textures are drawn in code. All dialogue is original writing.
