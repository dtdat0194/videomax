---
name: reel-sound
description: Place sound effects and mix them with the voice. Use for /reel-sound.
---
# Sound
Input: `scenes/*.js` (read the real contact times), `voice/words.json`, storyboard `sound`. Output: `sfx.json`, `voice/mix.wav`.

`{"events":[{"type":"thud","at":{"cue":["l1","thud"],"offset":0},"gain":-9,"pitch":1,"dur":0.3,"why":"fresh cell lands"}]}`
Types, all synthesised: thud bounce tick pop ding whoosh slide crunch click lock rise drain. `at` may be seconds only for things not tied to a word.

- Only where something touches, opens, locks or transforms. 12-22 events for 36 s.
- Gain: story-critical hits -6 to -9, contacts -14 to -18, whooshes -20 to -24. The voice always wins.
- A sound on the exact consonant hides the word: shift it 30-60 ms earlier or lower it.
- Every repeated sound changes pitch a little. No music by default.
- `node engine/cli.mjs mix <slug>` must report -14 ±0.5 LUFS and peak ≤ -1. You cannot hear it: say so.
