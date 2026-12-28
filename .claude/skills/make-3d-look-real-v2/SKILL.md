---
name: make-3d-look-real-v2
description: Turn a plain three.js scene or vehicle model into a realistic one with a single call - scanned CC0 rock and ground, a real sky with a matching sun, automatic paint, rust, rubber and dust on the user's model, a volcano with real smoke, drift, tyre marks, motion blur and a film grade. Use when a 3D scene, browser game or model looks flat, plastic or like a toy, or the user asks to "make it realistic".
license: MIT
---

# Make 3D look real, v2

Scanned surfaces carry most of the realism, so they come first. Lighting comes second.

## Do this, in this order
1. Screenshot the scene as it is. That is the "before".
2. `python3 scripts/get_assets.py volcano <project>/assets` (or `canyon`). Downloads about 120 MB from Poly Haven, all CC0. Needs `curl`.
3. Copy `scripts/real.js` and `scripts/meshopt_simplifier.js` into the project (three.js r186) and call it:
   ```js
   const real = await makeReal({ renderer, scene, camera, hero, assets: 'assets', world: 'volcano' });
   real.frame(seconds);   // instead of renderer.render()
   ```
4. Prepare the hero: 1 unit = 1 metre, wheels on y = 0, facing -Z. Name wheel groups `wheel_*` (front ones `wheel_f*`, so they steer). Name materials for what they are: `paint`, `rubber`, `metal`, `chrome`, `glass`, `lamp_red`, `canvas`. The name picks the finish. No UVs needed.
5. Take a full-size picture with `node scripts/shot.mjs <project> out.jpg 11` and look at it. Check the first and the last second of a clip too.

Do not retune the look first. If something is wrong it is nearly always the scale, the facing, a material with no meaningful name, or a hero made of plain boxes.

If the project is not a vehicle on open ground, use `references/ten-words.md` as the plan and apply the words one at a time by hand.

## The model decides the last 20%
The skill gives any model real surfaces and light. It cannot invent shape: a box stays a rusty box. Use a detailed, licensed model, or build one with bevelled edges, separate panels, tread and lamps. Say this to the user instead of promising a photo.

## Options, only when needed
- `look: { sunYaw, sunUp, sunPower, sun, sky, expo, fogFar, rust, chips, spray, marks }`
- `shot: { back, up, aim, side, ahead, look }` for the camera
- `path: z => x` for the road, `length` in metres (900 is about 40 s)
- `rivals: [{ object, ahead, side, yaw, wheelRadius, colors }]` for other vehicles
- `flames: [{ at: [x,y,z], len, width, seed }]` for exhaust flames, +z is behind
- `wheelRadius` in metres, `drift` in degrees (0 drives straight), `motionBlur` from 0 to about 0.3, `fps`

`example/index.html` in the repository uses most of them.

## Limits
- Two worlds: volcano and canyon.
- Built for rendering video and pictures on a strong computer, around 50 million triangles a frame. It is not a smooth live game as it is. Lower `wallTris`, `shadow` and the pixel ratio, and measure.
- Tested with three.js r186 in Chrome on an M1 Mac. Phones and Windows were not tested.
