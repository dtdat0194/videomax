---
name: reel-model
description: Build 3D props for a reel in Three.js. Use for /reel-model or when a prop looks wrong.
---
# Model the props
Input: `storyboard.json` `props`. Output: `videos/<slug>/props/<id>.js`.

```js
export default function ({ THREE, kit, P, ...motion }) {   // kit: mat, mesh, rbox, label, tex, blob · P: palette
  const g = new THREE.Group(); /* build once */
  g.set = ({ open = 0 } = {}) => { /* pure function of its arguments, called many times per frame */ };
  g.set(); return g;
}
```
- Origin at the point the animator will hold: base centre for things that stand or drop. Say so in a comment with the size in units.
- Take surfaces from `kit.mat` (matte, soft, plastic, metal, brushed, glass, gel, glow). Real objects need a bevel, a seam, a label and one imperfection. Bare cylinders look like bare cylinders.
- The engine has no transmission pass: glass is a thin transparent shell with bright edges.
- Cutaways: local clipping (`material.clippingPlanes`, world space, update them in `set` from `g.matrixWorld`; `renderer.localClippingEnabled` is on) plus flat cap faces that show the section.
- Repeats over 20: `InstancedMesh`. Keep a prop under 150k triangles. Fixed seeds through `rng`.
- No real brands or logos. Invent them.
- Preview with a throwaway scene in `videos/_bench-<id>/` or the real one: `node engine/cli.mjs still <slug> --t 1 --scale .6`. **Open the image and look.** Check at 300 px tall: is it obvious what it is?
