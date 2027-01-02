# Reel studio
A team that turns a topic into a 30-45 s vertical explainer reel where every scene is code. Start with `/make-reel <topic>`; single jobs have their own command (`/reel-topic`, `/reel-script`, `/reel-animate` ...).

**Layers, one direction only:** `videos/<slug>` (content) → `styles/<pack>` (look) → `engine` (time, render, sound, checks). A reel never changes the engine or the style. If it needs to, tell the owner.

**Files are the hand-over.** Each role reads and writes the files in `engine/state.mjs`. `node engine/cli.mjs status <slug>` shows what is done, stale or waiting.

| Command | Does |
|---|---|
| `new` `status` `validate` `done <stage>` `approve <gate>` | state and contracts |
| `voice` `mix` | narration + word clock, final sound |
| `still --t 1,2` `sheet --scene s1 --n 24 [--solo]` | look at frames (`qa/`) |
| `draft` `render` `qa` `play` | small video, final video, measurements, live preview in a browser |

**Motion default:** giant key words rise behind the hero (`giants` in the storyboard, example `battery-bounce-v2`). The owner chose this on 2 Jan 2027. The plain caption style is `"giants": []` (example `battery-bounce`).

**Language default on this branch: Vietnamese** (voice, captions, giant words, labels, post caption). Read `knowledge/vietnamese.md` before writing, voicing or boarding a reel. English still works with `--lang en`.

**Rules for everyone**
1. Time comes from words: `cue('l3','pin')`. No seconds copied from the audio.
2. A frame depends only on `t`.
3. Every fact on screen or in the voice is in `research.json`.
4. Look at the picture before saying it is good. Say what you could not check (nobody here can hear).
5. Original work only: our mascot, our words, our props. The reference creator is a teacher, not a source. No real logos.
6. Nothing is posted, pushed or paid for without the owner.
