
## faucet
`set({open 0, cut 0, stream 0, bead 0, lean 0, flash 0, t 0})`, all 0..1 linear, t in s. Left-out controls keep their last value (true for faucet, gauge, sample, stage), and frames render out of order: **pass every control you ever change on every call.**
- Extra control `flash`: the red disc lights up coral (s3 'closed.' and 'trapped.').
- The disc sits on a flat seat and lifts UP; at open .35 it is already half way, so the gap is clear. Water is in front of it from the left; below the seat it is dry until open > .02.
- stream .45 is .12 wide. Ripple, rings and splash repeat every 0.5 s in t. Exposes `faucet.knob`.
- **P5 at the lever:** the storyboard place (3.3,-1.35,.2) puts it inside the flange (radius 1.1). Tested instead: x 4.0, y -1.3, z .62, s .62, lean -.25, armL .2, armR .12, squash .2, eyes effort. Its hand is then just above the knob.
## gauge
`set({needle .04, hot 0, shake 0, t 0})`. Coral zone = needle .75..1. No digits anywhere. shake needs t.
## sample
`set({ice 0, slide 1, glow 0})`, linear. Place the group at (-.9,-5,1.7); slide moves an inner part, never the group. slide 0 = hidden.
- The gold piece grows from the first moment of ice (the end creeps past the line while the rest freezes) and is .54 long at ice 1. Extra control `glow` = the pulse on 'room.'.
- Exports WATER 6, ICE 6.54. Imports the wood grain from stage.js.
## stage
`set({pool 0, snow 0, warm 1, cold 1, cloud 0, cloudPop 0, cloudFrom 2.4, t 0})`, linear, overshoot inside. HOME needs pool 1. Use one stage per scene: it carries two point lights.
- Extra control `cloudFrom` = x of the lowest bubble. In ROW nobody stands at 2.4: use -.1 if the thought is P4's.
- `cloudSlot` grows with the cloud and hides when it pops. A pipe copy at scale .55, position (.6,.795,0) in the slot lies inside the outline.
- `toys.cap`: `pip.children[0].add(cap); cap.scale.setScalar(1); cap.position.set(0,1.42,0)` follows lean and squash. Free in the world: scale .62. `toys.magnifier`: origin = grip, lens centre .95 above it. `toys.ring`: origin = its centre, for s .42 put it .38 above the Pip's feet. Set `.visible = true` yourself.
## pipe
`set({cut 0, frost 0, bulge 0, split 0, wheel 0, heal 0, shake 0, t 0})`, linear input. Left-out controls keep their value, so **pass every control you ever change on every call**. Cut in its own space: may be moved and scaled (cloud copy).
- Window runs x -3.9..2.55 (not -4.0..2.6), so that both sleeves stay whole and frame it. The bright travelling line exists only for 0 < cut < 1.
- split: the slit runs open until .65, widens until .8, lips bend from .45 on. 0 leaves no trace. Animate bulge to 0 while split goes to 1.
- wheel: whole turns look the same; clockwise. `pipe.wheel` is a fixed point on the right rim and does NOT turn with the wheel. `pipe.splitAt` as in the storyboard.
- heal needs nothing else; the scene moves split, frost and the rest itself. shake needs t and moves only the pipe (most at the bulge), not the fill.
- frost 1 spans about x -4.1..-1.4. With cut 1 only the rime above and below the window and the icicles are left.
## fill
`set({grow 0, tip -1.8, water 1, push 0, spray 0, drip 0, gush 0, chips 0, flow 0, melt 0, flash 0, t 0})`, linear input, same rule: pass all. Same group and place as the pipe.
- Extra control `flash`: white light on the seam and on the ice front (s2 'plugs', s3 'trapped.'). Pulse it, back to 0 at the edge.
- t also drives the slow specks and the chips: hold t still to stop them dead, and pass the same t on both sides of a join. flow repeats every 0.5 s; specks fade out as flow comes in.
- push: all 14 arrows have one length; hidden at 0, .1 long just above it. tip moves the left ones along.
- spray: feed 0..1 over about 0.8 s. Top at p .3, sheets gone at .5, last drops land near 1. At p 0 and 1 nothing is drawn.
- drip: rolls until .5, then falls into the puddle at about (1.45,-4.93,.96).
- gush reads t (loose drops around it too), is about 2.7 wide at the foot and falls to y -4.0 (prop units), made for the cloud copy: at scale .55 that is its floor. melt opens the channel to a thin clear coat.
