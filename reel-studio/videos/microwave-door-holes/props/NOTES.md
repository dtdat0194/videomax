# Props as built (wins over storyboard.json where they differ)
**dream**.set({open 0, pop 0, ball:{x,y,z,roll 0,squash 0}, keyGlow 0}). Ball default = exported REST; DOOR = (1.52,-.55,1.74). open/pop take linear input. `squash` itself pushes the ball into the door and lifts it .36: keep x,y,z at DOOR while squashing. The ball hides the keyhole at the door: show keyGlow before contact. Label "Just a comparison" at x about +1.3, y -3.72 to clear the small bubbles.
**kitchen**.set({tape:{pull 1, dots 0..120, show 0}, flagA/flagB:{x,y,z,k 0}, gauge:{rise 0, needle 0, mark 0, quiver 0, t 0}, shadow 1, shadowX 0}). Groups .tape .flags .gauge are free to place; gauge stands at (3.2,-4.4,0). k and rise take linear input.
- gauge.needle is a share of the LIMIT: 0 rest, 1 red mark. s8 uses .03 (exported LEAK) with quiver 1 and t = time. Never higher.
- shadowX follows the oven in the s9 swap. The socket takes the cord from above at (4.55,-4.1,.6). The plug belongs to the oven.
- One tape hole is about 5 px (true scale): the scene's ring must point at it.
**soup**.set({spin 0 rad, heat 0, steam 0, t 0 (s), still 0}). t drives steam and bubbles; still blends to one fixed steam shape.
**wave**.set({A, H, B = WAVE-STRAIGHT, head 0, len 4.5, amp .6, glow 0}). Nothing is drawn past z = H.z. Seen from the front the V shows only through the holes, as a weak dotted W: s1, s8, s9 must carry the bounce with the hit ring, a clear glow pulse and the oven's `see`, so that a muted viewer gets it.
**lens**.set({roll 0, zoom 0 (exponential), view 0, ruler 0, rimGlow 0, ripple:{head -2.3, len 5, n 1, k 0, ph 0}}). Animate ripple.ph to make a waiting ripple wiggle. Ripples show only as view nears 1, the ruler only at view 0. Feed ruler linear 0..1.
soup.js and lens.js import from wave.js.
**Rule for all props: pass every control you ever change on every set call. Frames render out of order.**
**oven**.set (0..1, default 0 unless noted): cut, explode, glass (1), glassRing {x,y,k} (null), edge, hit {x,y,k} (null), solid, ripple, rays, see, haze, lamp 0..1.6 (1), power (1), bend, swing 0..25 deg, plug (1), dim. Rings: k 0 and k 1 are off. Call set() AFTER moving or turning the oven (clipping follows it). Exposes cavity, holes (308 [x,y,z]), plug.
- see about .3-.4 during a front-view wave should help the muted bounce: try it. At rays .4 only the outer rays show. Light dots on the Pips are the scene's job. dim 1 also darkens soup and wave.
- bend pulls the corner .20 in and .30 down. plug 0 hangs as if from P5's hand, at +.6 z, lifted .5.
- s9 has two ovens (two point lights) for .35 s: check how it looks and how long it takes.
