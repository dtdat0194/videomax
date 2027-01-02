# Props as built (wins over storyboard.json where they differ)

## room, cord, bedside (modeler B)
All three stand at (0,-4.2,0). Omitted controls keep their value, and frames render out of order: pass every control you ever change on every call.
**room**.set({night 0, haze 1, patch 0, pip:{x -3.9, z 1, k 1}}). `pip` (extra) is Pip's contact shade: move it with Pip, k 0 in the air. `night` is brightness on screen (.7 = about half, 1 = 30%). The corner at x -4.9 is a real side wall down to z 2.2: keep Pip right of x -3.9 there.
**cord**.set({run 0, density .85, gauge .85, ghost 1, dim 0, off 0}).
- run 1 = the whole cable, about 11.5 units. Keep it at or under .25 per second, or the dots smear into a line.
- `off` 0..1 (extra): dots go dark from the heater end backwards, for 'phải_tắt'. Then gauge 0, and set density 0 / off 0 before the morning start.
- Dots in view and not behind the heater: 11-13 at density .3, 13-15 at .35, 37-39 at .85.
- ghost shows the pale needle at 1 and an arrow from it to the needle; the arrow hides itself when the two are close (gauge over about .87).
**bedside**.set({x 7, sway 0, tape0 2.65, tape1 19, tapeA 0, ok 0, sleep 0, out 0, tick 0, dim 0, flashQuilt 0, flashCurtain 0, tickSleep null, tickOut null}).
- g.sleep and g.out: call `root.add(bed.sleep, bed.out)` once, then place with SCREEN in world units and rotation.x -rx. Left inside bedside they sit 4.2 too low. dim does not touch the signs.
- sway takes -1..1, 0 = rest: feed it wobble(). Positive moves hems to the right, away from the heater.
- Extras: flashQuilt / flashCurtain = white outlines for 'chăn_màn'; tickSleep / tickOut = one badge each (null follows tick) for the .1 s stagger.
- ok, sleep, out, tick take linear 0..1, overshoot is inside. ok also pops the label '1 m'; it stands at 40% of the tape, so that Pip at px x 760 does not cover it.
- The tape leans up toward the viewer: flat on the floor it would be 4 px high in CAM-WIDE.

## heater, grains, lens (modeler A)
Same rule: omitted controls keep their value, so pass every control you ever change on every call. Defaults are in `DEF` at the top of each file. Triangles: 49k, 46k, 4k.
**heater**.set({glass 0, on 1, heat 0, spin 0, air 0, airRun 0, feed 0, feedRun 0, ring 0, ringRot 0, press 0, outline 0, pulse 0, dim 0, squash 0, fanLit 0}). Anchors: g.btn, g.slab, g.fan.
- `fanLit` (extra): fan lights up, for 'cánh_quạt'. `ring` above 1 makes it bigger: 1.15 = radius +15%, for the jump on 'bấm'.
- feedRun 1 = one dot goes the whole way (wire, rail, bar, rail, wire: about 11 units). Keep it near .3 per second. airRun, feedRun loop at 1; ringRot loops at 2 pi (10 dashes, so also every 2 pi/10); spin loops at 2 pi/5 to the eye.
- The amber light behind the slats belongs to the solid look and goes out with glass; the slab itself stays amber.
- At HEATER-OPEN the dial stands in front of part of the fan: point the line of 'Cánh quạt' at the blades above or left of it.
**grains**.set({fence .06, wave null, run 0, block 0, stopRun null, goRun null, goShare 0, heat .05, edge 0, pop 0, cool 0, coolRun 0, level .12, markPulse 0, thermoOn 1, focus 0, hold 0, tail .5, shadow 1}).
- grains.thermo is NOT a child of grains: `macro.add(grains, grains.thermo)`.
- Different from the board, for a phone: 27 larger grains (not 36), fence 1 = 1.0 high (not 1.4), gaps .44 wide (not .30). At 1.4 the rows hid each other and looked like a forest of sticks. fence 1.5 still works for the bubble in s9.
- block does nothing without stopRun. Turn both on in the same frame. Keep `run` going afterwards: waiters need up to about 2 units to arrive, passers and shiver live on it. The 9 passers never stop.
- wave: kerb (.06) before the front, `fence` behind it, overshoot 1.12 inside: feed it linear 0..1. At 1 it equals wave null.
- goRun: released waiters hop over the lowered fences. To go back to block 0, do it while the lens is closed: positions differ.
- `focus` 0..1 (extra): waiters dim, passers brighter and larger, for 'ít_hẳn'. `hold` 0..1 (extra): white lines on mark and column top, for 'không_nóng'. `tail` (extra) = tail length in units: .35 slow, 1.2 racing.
- `shadow` (extra): pass 0 whenever the bed is small inside the lens, or it throws a stray shadow on the room floor; 1 at full size.
- edge 0..1 fills the borders with light from left to right; 1 to 0 takes it back.
- Balls behind a fence shine through at half strength, on purpose.
**lens**.set({disc 1, ring 1}). At disc 1 it is opaque #202020 and writes depth. It casts no shadow.
- The label 'Minh hoạ, không đúng tỉ lệ' at SCREEN(0,-5.55,12) touches Pip at PIP-BED: move the label about .4 to the left, or Pip to the right.
