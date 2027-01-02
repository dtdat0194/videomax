# Props as built (wins over storyboard.json where they differ)
**foil**.set defaults: w 6.2, h 4.65, thick .04 (number or fn(x)), lift null (fn(x) or fn(x,y)), fold 0 (0..4.2), raw 0, done null, hills 0, glowF 0, glowB 0, sweep 0, pipX null, pipY null, tear null ({k,x}), ghostFrom null, dashW .07, ghostA 1. Unknown names throw.
- **Controls you leave out keep their last value. Frames render out of order, so pass EVERY control you ever change on EVERY set call.**
- hills dents at most 40% of the thickness. A ghost with a fold also dashes the fold line. Cap `lift` smoothly, a hard min gives a kink.
- s3/s4 (same animator): a tear at x about 2.3 clears the upper roll better than 1.9; change exit s3 and enter s4 together if you move it.
- s5: with w 12, px 0 the sweep is in view only from about .56 to .78: animate that range on the word. Pip's reflection there is a soft patch, not a readable Pip.
- The dull face exactly flat-on is its weakest view: tilt it a few degrees.
**roll**.set: spin 0, rise 1. Clipped below world y -4.42.
**potato**.set (origin bottom centre): inside 'shiny'|'dull', frame 1, solid 0, body 1, drop 0 (units), wrap null|0..1, squash 0, hot 0, thermo 0, level 0, pulse 0 (frame 8% bigger, for s1), phase (seconds, sways the steam: pass t in s8). g.tipY(level) = local y of the red tip, for the dashed level line. Pops have their overshoot inside: pass plain 0..1. Same rule: pass every control you ever change on every call. The thermometer hangs from its top point (y 4.2). potato.js borrows materials from foil.js (first two children front, back; `looks` exported): do not reorder those.
**box**.set (origin bottom centre): turn 0 (rad, PI = back), tongue 0, mark 0, squash 0.
**bench**.set (origin = top centre): steel 0, rise 0 (overshoot 1.05 ok), gap .5, run 0, flash 0 (or [upper, lower]), contact 0 (shows only when rise > .9), heat 0, tagL 0, tagR 0, shake 0 (units). Keep heat below about .6: at 1 the whole front turns orange and the strip is weak. Same rule: pass every control on every call.
**lens**.set (origin = glass centre): view 'hair'|'faces', hair 0 (to 1.1), bars 0 (foil bracket done at .4, hair bracket .4..1), focus 1, inS outS inD 0, outD 0 (to 1.1), labels 0, rock 0 (rad), pulse 0. The hair disc needs its label to be understood.
- Metal lying flat under CAM-MILL can reflect blue: check the foil there.
