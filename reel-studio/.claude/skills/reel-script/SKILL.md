---
name: reel-script
description: Write hooks and the spoken script for a reel. Use for /reel-script or to rewrite a hook or line.
---
# Write the script
Input: `brief.json`, `research.json`, `knowledge/learnings.md`. Output: `script.json`.

Vietnamese reels (`"lang":"vi"`, the default here): `knowledge/vietnamese.md` replaces the word counts and adds `_` compounds.

**Hook.** Write 10, keep the best 5 from different patterns, score each out of 100: complete clash 25, viewer owns the object 20, drawable on frame 0 20, object in the first 5 words 10, 8-20 words 10, loop left open 10, literally true 5 (0 here fails it). Pass at 80. No "did you know", greetings, bare "how does X work", or answer in the first line.

**Shape for about 36 s (115-135 words at 210 wpm):** clash 0-4 s · question 4-6 · go inside 6-11 · normal case 11-17 · the turn 17-26 · payoff, the hook's picture now understood 26-31 · useful twist that leads back to frame 1 31-36.

**Lines**
- Write the picture first. Each line has a concrete noun and a verb you can draw (drop, bend, stack, leak, lock). No picture, no line.
- Median sentence ≤ 9 words, max 22, at least a third with 5 or fewer. Put the stressed word last.
- Link with but, so, because, until. One new technical word per reel. At most 3 numbers, each shown.
- The loop opens by 6 s and closes after 75%. Name one limit or exception out loud.
- Write for the ear: contractions, numbers as words, no adjective the picture already shows.
- Spoken call to action only when there is something real to send. Otherwise end on a line people can repeat.

```json
{ "style":"midnight", "lang":"vi", "voice":"Phạm Tuyên", "speed":1.0, "say":{}, "hooks":[{"text":"","pattern":"","score":0}],
  "lines":[{"id":"l1","text":"","picture":"what moves, on which word","claims":["c1"],"pause_after":0.15,"speed":1.12}],
  "emph":{"l1":["thud"]} }
```
One sentence or tight pair per line. `emph`: words that get the selection box. Numbers, shown nouns, payoff words; never function words; about one word for every two caption pages (a page is 1-5 words and breaks at punctuation). Patterns and examples: `research/02-topics-hooks-scripts.md` sections 2 and 3.
