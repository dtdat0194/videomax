---
name: reel-voice
description: Cast, direct, record and measure the narration. Use for /reel-voice or to change voice, pace or pauses.
---
# Direct the voice
Input: `script.json`. Output: `voice/voice.wav`, `voice/words.json`. You may edit only `voice`, `speed`, `say`, `pause_after`, `sentence_pause` and line `speed` in the script. Never the words: send those back to the scriptwriter.

For `"lang":"vi"` use the voices, pace and speeds in `knowledge/vietnamese.md`; the numbers below are for English.

1. Target 200-215 wpm overall. Hook a little slower (1.10-1.15), body 1.25, last line 1.15. Above 1.3 the free voice breaks.
2. `pause_after`: 0.08-0.10 run-on, 0.15 normal, 0.25-0.30 before a reveal. One long pause per reel.
3. `node engine/cli.mjs voice <slug>` records and runs the speech-recognition check. Fix misread words with `say` ({"AA":"double A"}); the caption keeps the spelling.
4. Look at the gaps in `words.json`: nothing above 0.45 s inside the reel.
5. Free default `am_fenrir`. ElevenLabs: `--provider elevenlabs --voice <id>` with `ELEVENLABS_API_KEY` set (paid, untested live). Only clone a voice whose owner agreed. Never imitate the reference creator.
You cannot hear the result. Say so, and list the 3 words most worth listening to.
