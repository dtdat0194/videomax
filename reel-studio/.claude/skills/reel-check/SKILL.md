---
name: reel-check
description: Review a script, board, draft or final reel against the rubric. Use for /reel-check.
---
# Review
Argument: slug and `script`, `board`, `draft` or `final`. Output: `qa/review.json` {`stage`, `verdict` "pass"|"fix", `score` 0-100, `findings`: [{`severity` blocker|major|minor, `where` time or line, `problem`, `fix`, `owner` role}], `best`: [...]}.

**script:** hook ≥ 80 by your own scoring, not the writer's · each line drawable · nothing beyond `research.json` · read it aloud in your head at 210 wpm: where do you stumble?
**board:** muted story works · one hero · `exit` of each scene equals `enter` of the next · a change every 1.2-2.5 s.
**draft / final:** run `node engine/cli.mjs qa <slug>` for the numbers. Then make your own sheets (`sheet <slug> --n 48 --cols 8`, and `--from a --to b --n 12` around every scene join and the first 3 s) and **look at them**. Check:
1. Frame 1 works as a thumbnail; a full change is done by 3 s.
2. Muted test: write what you think each scene says, then compare with the script.
3. Word and picture meet within 0.15 s.
4. Joins: no pop, jump, double object or empty stage.
5. Nothing cut off, overlapping the caption, floating, clipping or unlit. Labels spelled right and large enough on a phone (≥ 40 px).
6. Objects look like the real thing. Facts shown match `research.json`.
7. The last frame leads back to the first.

One blocker, or more than 3 majors, means `fix`. Each fix is one concrete change with a number in it. Do not list what you would only do differently. Full list: `research/01-reference-breakdown.md` section 6.
