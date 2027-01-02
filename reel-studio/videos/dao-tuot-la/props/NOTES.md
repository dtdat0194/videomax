## branch: shared exports (modeler A; safe to import now, names will not change)
`import { COL, barkTexture, leafGeometry, petalGeometry, budShape, outlineTexture } from './branch.js'`
- COL: all plant colours. barkTexture(kit, rng): wood map, one repeat = 1 unit along the twig. petalGeometry(THREE): one petal .31 long, foot at 0, +Y, cupped to +Z (five of them at 72 deg = blossom, use vertexColors). leafGeometry(THREE): vertex colour is a tint, multiply with leaf green.
- budShape(b) -> {tipH, tipW, cupH, cupW, pink}: bud proportions per state as multiples of the sleeping bud height (full widths, not radii). The lens bud should be round and smooth pink at .8 with a brown cup below.
## branch: controls (modeler A)
set defaults: age -1, bud 0, bloom 0, ghost 0, twitch 0, glow 0, petals null, sway 0, dim 0, seed 1. Numbers or function(u) for age, bud, bloom, ghost, twitch. Unknown names throw; **left-out controls keep their value, pass all of them on every set call.**
- **seed is a control, not a build option** (S.prop() passes no options): use seed 2 and 3 for TREE-L and TREE-R, always the same number for the same tree.
- As built: 60 leaves (3 per node left of u .44, so frame 0 has enough in the air), 60 buds, 44 flowers, outlines 0.82 wide (0.95 made neighbours overlap). One flower opens exactly inside each of the 7 outlines. Outlines have a thin dark edge, white alone was lost on the fog.
- age: on the ground at about 1.0, gone at 1.2. Leaf u runs from .055 to .97. bloom has its overshoot inside: pass plain 0..1 (up to 1.12 is allowed and opens a little wider). bloom needs bud .8 before it to look right.
- sway > 0 lifts the tip. 0.026 (1.5 deg) moves the tip about 0.2. g.at(u, out?) gives the current local point with the sway of the LAST set call; g.nodes are at rest (no sway).
- glow is a hint of warm light; at 1 the leaves turn slightly yellow-green.
## ground (modeler A)
set defaults: pile 0, petals 0. Leaves tilt toward the camera so they read from the side. Pile leaves and the landing leaves of branch are different leaves: raise pile while ages pass 0.9..1.2.
- The soil front melts into the stage background #202020 between about y 1430 and 1585 px, measured on the screen, so every camera and zoom is covered. If the style's bg colour changes, change it in ground.js too.
## sky (modeler A)
set defaults: warm 0, cold 0, drift 0 (loops at 15). Place at (cam tx, 0, -7). Warm wins over cold where both are up.
- Measured at full size: giants 5.6:1 or better down to two thirds of the letter, 3.7:1 near the feet; caption grey 4.0:1.

## calendar (modeler B)
set defaults: now null, from null, leafAt null, leafK 1, tet 1, pulse 0, span 0, days 0, swing 0, end [0,1,-.45]. Controls left out keep their value: pass every one you ever change, in every call. Unknown names throw.
- Extra: **leafK** 0..1 size of the leaf sign, for its pop (1 = one cell, good up to 2.2; no overshoot inside). span, days: overshoot is inside, pass plain 0..1. g.cellAt(i) -> [x, y] of a day.
- `end` is in calendar units: (branch point - calendar position) / calendar scale. Recompute it while the card moves, grows or the branch sways. It does not turn with swing.
- s5: scale 1.3 with the hole at y -1.2 puts row 7 and the Tết cell INSIDE the soil. Use the hole at (2.75, -0.55, 0.9): bottom edge at y -4.84.
- The pill 'khoảng 20 ngày' sits left of the card's middle with a pointer up to the card: at CAL-HOME it covers about px x 523..927.
- Pills and bracket draw over solid things. Do not show the span pill while the lens is in.
- No date is printed. Rows read Sunday to Saturday, so Tết at the end of row 7 agrees with Saturday 6 Feb 2027. Keep weekday names off it.

## lens (modeler B)
set defaults: leaf 0, spot 0, tag 0, path 0, pathFrom 0, notes [], fall 0, bud 0, breathe 0, tight 0, eyes 'none', eyesK 1, zzz null, ring 0, focus 1, tilt 0, twitch 0, shiver 0. Same rule: every control, every call. tilt sets rotation.z of the group itself.
- Extras: **pathFrom** 0..1 start of the dotted line (s6: path 1, pathFrom 0 to 1 = it goes out from the leaf end), **eyesK** 0..1 fades the face, **twitch** 0..1 as in branch (hero bud only), **shiver** rad (s3 'lá': about +-.05).
- tag: overshoot inside. Pill sits .28 higher than the board says so the leaf stays visible. Notes closer than about .45 on the path cover each other's word; the front one stays readable.
- Node as in a real peach: slim brown LEAF bud in the middle (never changes, no control), a FLOWER bud on each side. HERO = the right one, foot (.92,-.9), asleep 1.7 x 1.12, at .8 2.55 x 1.84, centre asleep about (1.05,-.06): face, ring, twitch and notes belong to it. The left one follows bud by itself, smaller and later; breathe and tight move both.
- The label 'Minh hoạ' is NOT in the lens: the scene places NOTE-LABEL whenever eyes, zzz or notes are shown.
- Draw cost: one extra pass per sub-frame, only while the glass is in view. Hide it (visible false) at LENS-OFF.

## weather (modeler B)
set defaults: what 'sun', on 0, turn 0, wind 0, windT 0. S.prop takes no options, so choose the body with set({what: 'cloud'}) and pass it every call. on: overshoot inside. wind is separate from on and only works for the cloud; box starts at local (-1,-.8) and goes 9 right, 6 down.
