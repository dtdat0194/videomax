---
name: reel-animate
description: Animate storyboard scenes in Three.js to the spoken words. Use for /reel-animate or to fix motion in a scene.
---
# Animate a scene
Input: your scenes in `storyboard.json`, `props/`, `voice/words.json`. Output: `videos/<slug>/scenes/<id>.js`. Touch no other file.

```js
export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, ease, wobble, bounceHeight, px, P } = S;
  const cell = await S.prop('cell'); root.add(cell); const pip = kit.mascot(); root.add(pip);
  const tHit = cue('l1', 'thud');                       // the only way to get a time from the voice
  return {
    update(t) { /* set every moving value from t; no state between calls */ },
    camera(t, cam) { /* optional: cam.zoom, x, y, rx, ry, tx, ty, tz. Reset each frame */ },
    hud(g, t) { /* optional 2D overlay in pixels; fonts 'Sans', 'Mono' */ },
  };
}
```
**Frames must depend only on `t`.** They are rendered out of order on several processes. No clocks, no `Math.random` (use `rng(seed)`), no variables carried between calls.

- Helpers: `engine/runtime/motion.js`. `seg(t,a,b,ease)` 0→1, `keys(t,[[t,v,ease]])`, `pulse`, `wobble(t,t0)`, `drift(t,seed)`, `bounceHeight`/`bounceHits`. World: 100 px = 1 unit, origin at the frame centre, y up, visible ±5.4 x ±9.6.
- The action lands **on** the word: start anticipation 0.1-0.25 s early so contact is at `cue(...)`.
- Anticipate, act fast, settle with a small overshoot. Squash on landing, then recover in 0.3 s. Never linear, never a fade where a movement would do.
- Everything breathes: `drift` on position or rotation, so no half second is still.
- Motion grammar (from `research/05-motion-reference.md`): in on a spring in 0.25 s, 1 small overshoot, then float; out by a whip sideways in 0.15 s. The next thing is already arriving while the last one leaves. Big = one word or object; small ones gather round it.
- Giant words are drawn by the engine from `giants` in the storyboard, behind every object. Do not draw them in a scene. Leave them a clear strip: y 500-880 above resting objects, or y 1050-1400 under held ones.
- Match `enter` and `exit` poses exactly. At the join, your last frame and the next scene's first frame show the same thing.
- Hit the landing zone: hero y 480-1510 px, captions above, little below 1540.
- Motion blur is automatic. Transparent things need `renderOrder`.

**Check, every time:** `node engine/cli.mjs sheet <slug> --scene <id> --n 24 --solo` and open the image. Then `still --t` on each trigger word. Ask: does the picture say the sentence without sound? Is anything cut off, floating, clipping, or behind the caption? Fix and look again. Two full looks at least.
