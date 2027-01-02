---
name: reel-facts
description: Check every claim in a reel against independent sources. Use for /reel-facts, before scripting and again before release.
---
# Check the facts
Input: `brief.json`, later `script.json`. Output: `research.json` {`claims`: [{`id`, `claim`, `status`, `allowed`, `sources`: [{`url`, `quote` under 15 words}], `note`}], `counter`: [...], `caption_notes`: [...]}.

1. Split into single claims, **including what the picture will imply** (size, order, speed, colour).
2. Two independent sources each, one of them peer-reviewed, official, manufacturer or university. Two articles on one press release are one source.
3. Status: `PASS` · `SOFTEN` (give the allowed wording) · `CUT` · `DERIVED` (show the arithmetic). One study alone may pass if anyone can repeat the test at home: say so in `note`.
4. Search "<claim> myth". Write the exception down. It goes in the caption, or it kills the hook.
5. Second pass: read the final `script.json` line by line. Every factual line lists its claim ids. Report lines that say more than `allowed`.
