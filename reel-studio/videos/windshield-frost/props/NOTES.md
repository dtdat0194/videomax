
## poses.js (modeler A)
Import every number from here. `put(obj, POSE)` sets position, turn and scale. CAM_HOME, CAM_OPEN: `Object.assign(cam, CAM_OPEN)` on every frame. ROW[i] and ROW_DIAL[i] go straight into `pip.pose({...ROW[i], ...})`. RIBBONS_* are complete arguments for the air sets. HOME = all values of the first and last frame. GLASS_OPEN / GLASS_PORT {x,y,z,rx} = windshield centres in world units.

## car (modeler A)
**car**.set({frost 0, dust 0, chill 0, gleam 0, wiper 0, sparkle 0, t 0, burst 0}), all 0..1, t in seconds. A control you leave out KEEPS its last value, and frames render out of order: pass every control you ever change on every call.
- frost: front runs from the centre outward with fern tips. Feed it linear or ease.out. 1 and 0 are exact (full / bare).
- gleam: 0 and 1 = off. Works on bare and on frosted glass; on frost the stripe is softer, so give it 0.4 s.
- sparkle + t: 6 glints, each about every 1.2 s. At the loop edge use sparkle 0.
- burst: 1 stands for about 1.1 s of flight; run it linear, over 0.8-1.1 s. Start it together with frost.
- wiper 1 = lifted 35 deg off the glass. dust works on roof and bonnet tops only.
- car.glass: Group at the windshield centre, +z out of the glass, 3.3 x 2.35. The glass bows out .15 in the middle.
- Call S.prop('car') twice: geometry and frost picture are made once and shared. 7 meshes, 24.5k triangles each.
- Also exported: night(material, {dark, rim}) cools and darkens any kit.mat surface and adds the cold edge light.

## lens (modeler A)
**lens**.set({dots 0, seeds 0, grow 0, ice 0, roll 0 rad}). Same rule: omitted controls keep their value. Move, tip and scale the group freely: the round cut follows it.
- grow is LINEAR input: the overshoot is built in. 0..0.3 centre crystal, then the eight others, each starts .07 after the one before. Each crystal eats its own dots, so leave dots at 1.
- seeds is a flash: bring it back to 0. ice fills the gaps after grow.
- Hide it (visible = false) at LENS_OFF. 4.3k triangles.

## street (modeler B)
**street**.set({dial: {air 37, glass 37, showGlass 0, glow 0, mark 0, coldField 0, ring 0}, flag 0, t 0, roofGlow 0}). Omitted controls keep their value, also inside `dial`: pass all you ever change on every call.
- street.dial: place with put(street.dial, DIAL_POST / DIAL_BIG). set() never moves it. The post and its flag stay. Do not go under air 36.5.
- The printed 32 sits in the blue field LEFT of the mark, so that the Glass needle at 30.5 does not cover it.
- dial.ring 0..1: linear. Use at dial scale 1 only. It is cut off below the step and fades above world y 3, so it stays off the caption.
- flag 0 = limp and still, 1 = flies right; t (s) drives the flap. The limp flag is small and half in front of a carport post: no story may depend on it.
- roofGlow: the camera looks from above and cannot see the underside. The glow shows on the front edge, rafters, post tops and in the air under the edge.
- `night(THREE, material, k, [r,g,b])` weakens reflections. three r188 ignores material.envMapIntensity with scene.environment.

## sky (modeler B)
**sky**.set({stars .8, mid 1, t 0, dur 35.463, wave 0, cloud: {x, y, z, k}, underGlow 0}). cloud takes CLOUD_ON / CLOUD_OFF.
- Pass t = reel time and dur: S.duration: the twinkle makes exactly 3 cycles in dur, so the loop closes.
- Stars fade by real picture height: always off at px y 296-506, in every camera pose. `mid` dims px y 508-885 (side stars too), so 0 clears the whole sky behind a giant.
- wave: linear, 0 and 1 = off.

## air (modeler B)
**air**.set({open, port, t 0, dots 0, breeze 0}). open / port = {n, top, k, width, x0, x1, backN, back, backWidth}: spread AIR_OFF / RIBBONS_* and change single values. t = reel time in EVERY scene.
- n may be a fraction: 2.4 = two full ribbons and the third grown to 40% of its height. To start them one by one at fixed places add `slots: 5` (or 7), otherwise they spread while n grows.
- One ribbon (s3, s9): {...RIBBONS_5.open, n: 0..1, x0: -2.7, x1: -2.7}. `lift` 0..1 takes its lower end up, so it leaves the glass.
- `soft` 1 = thins out in the open sky, 0 = stops sharply at cloud or roof. Automatic: backN above 2 gives 0. Returning ribbons show only while k is above 0; `backK` sets their own opacity.
- dots and breeze belong to the OPEN car. Feed dots linear; they drift in from the right one after another.

## gear (modeler B)
**gear**.set({cover: {k 0, pull 0, settle 1}, kettle: {k 0, steam 0, t 0, swing 0}, bubble: {open 0, pop 0, crack 0}}). Place with put(gear.cover, GLASS_OPEN), put(gear.kettle, KETTLE), put(gear.bubble, BUBBLE).
- cover.settle: 0 and 1 are both flat, one ripple runs between. gear.cover.corners.tl / .tr = where P1 and P4 hold it (cover units; gear.cover.localToWorld after set).
- At rest the car's wipers lie ON the cover. During the ripple they sink under it: run settle while car.wiper is 1, then snap them down.
- kettle.k and bubble.open take linear input, the overshoot is inside. swing stops at +-.12. There is no pour control.
- bubble: 'Can crack' fits at BUBBLE + (0,-.85,.5). crack linear.
