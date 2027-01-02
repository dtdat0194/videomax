---
name: reel-board
description: Turn script and word timings into a storyboard. Use for /reel-board or to redesign scenes.
---
# Storyboard
Input: `script.json`, `voice/words.json`, `research.json`, `styles/midnight/`. Output: `storyboard.json`.

**One hero.** One object carries the reel. Everything else grows out of it: its shape, colour, hole, contents or particles. No hard cuts.
**On the word.** For every line, name the trigger word and what happens on it (±0.15 s). Muted, a stranger should still follow the story.
**Pace.** A new picture state every 1.2-2.5 s, something moving at all times, a full transformation done by 3 s. Frame 1 is already full: hero, clash and mascot in place.
**Space** (1080x1920): captions y 318-485. Hero centred, 800-1100 px tall, y 480-1510. Nothing that matters below 1540. Labels ≤ 3 words and only when they add a fact.
**Honest pictures.** Sizes, order and speed shown must match `research.json`. Mark simplified views in `notes`.
**Pip, the mascot,** has a job in each scene: drops, holds, peeks, measures, reacts. Never stands idle over a second. About 200-240 px.
**Giant words** (the house default, `giants` in the JSON; `"giants": []` only when the owner asks for the plain caption style): 6-10 per reel, one key word per beat, rising from behind the hero on the spoken word. Short words only (≤ 8 letters). Most of each letter must be readable for at least 0.5 s: move the word (`x`, `base`) away from Pip and the hero, or set `keep: true` so the caption still shows it. Skip a beat when the hero fills the frame. Never put the word under the wrong object (THUD belongs to the fresh cell). On white scenes change `color`. The last one leaves before the loop.
**Stage ideas** to choose from (a stage that stays, an audience, a lens, frames that fill): `research/06-stage-and-audience.md`. Two or three per reel.
**Vietnamese giant words** need room for their marks: `knowledge/vietnamese.md`.
**Ending** returns to frame 1's framing.

```json
{ "hero":"", "tail":0.5, "props":[{"id":"cell","what":"","parts":[],"controls":["open 0..1"],"size_units":""}],
  "scenes":[{"id":"s1","from":"start","to":["l3",0],"pre":0,"post":0.3,"lines":["l1","l2"],
    "action":[{"on":["l1","thud"],"do":""}], "enter":"exact pose at from","exit":"exact pose at to","transition":"how it becomes the next scene","mascot":"","camera":"","labels":[],"sound":[]}],
  "giants":[{"on":["l1","thud"],"text":"THUD","base":880,"cap":360,"x":540,"from":"down","to":["l2",0],"offset":0,"keep":false}],
  "notes":[] }
```
`from`/`to` are word cues, never seconds: `["l3",0]` is the first word of l3, `["l3","pin"]` that word. Each `to` equals the next `from`. `pre`/`post` keep a scene visible past its edge for an overlap. `enter` and `exit` are a contract between animators: give position, scale and rotation in units (100 px = 1 unit, centre of frame = 0,0, y up) and the state of each prop.
6-9 scenes for 36 s. Design rules and measurements: `research/01-reference-breakdown.md` sections 4 and 6.
