# Vietnamese reels
This branch makes Vietnamese reels by default. `script.json` needs `"lang": "vi"`; `new` sets `language: vi` in the brief (`--lang en` for English). Everything else in the pipeline is the same.

**Script**
- Write it in Vietnamese from the picture. Do not translate an English script line by line: the stressed word lands in another place.
- Spoken, neutral Vietnamese, as said to a friend: "Nghe cái bịch", "Thế là nó nảy", "nhé", "đấy". No textbook words when a kitchen word exists. Full tone marks always.
- Pace is counted in syllables: 215-310 a minute, about 130-165 syllables for 32-38 s. Median line up to 12 syllables, max 28. A third of the lines with 6 or fewer.
- No openers such as "Bạn có biết", "Xin chào", "Hôm nay mình".
- Join a compound with `_` when it must light up as one caption word or be one cue: `túi_đậu`, `khối_cứng`. Screen and voice get a space. Cues and `emph` use the same spelling: `["l6","túi_đậu"]`.
- `say` fixes readings: `{"oxit":"ô xít","gel":"gen"}`. Write numbers as words, or add them to `say`. Spell brand names and units as they are spoken.

**Voice**
- Default provider `vieneu` (VieNeu-TTS v3 Turbo, Apache 2.0, 48 kHz, runs on the laptop, 25 built-in voices). `voice` takes the name, e.g. `"Phạm Tuyên"`. Use only built-in voices; cloning needs the owner of that voice to agree.
- `speed` starts at 1.0 and stretches time without changing pitch. Stay between 0.95 and 1.2.
- `piper-vi` is a small draft voice for timing tests. Its sound is not good enough to publish, and its data asks for credit (vais1000, CC BY 4.0).
- Word times come from a Vietnamese recogniser. Syllables it confirms are anchors, the rest are spread between them. If under 60% are confirmed on a line, look at that line by hand.

**Screen**
- Fonts with full Vietnamese marks are in the style pack (`languages.vi` in `style.json`); the giant font is Anton. Marks stand above and below the letters, so giant `cap` is at most 320 and `base` at least 60 px above anything that would hide a dot below (Ị, Ậ). Keep Pip off the marks: NAY and NẢY are different words.
- Giant words: 1-2 syllables, at most 9 letters.
- Write labels in Vietnamese in the scene. To reuse an English reel's scenes, set `"base": "<slug>"` in the storyboard, translate its labels in the script (`"labels": {"FRESH":"MỚI"}`), and give each line a `cue` map from the English cue to the Vietnamese word (`"cue": {"thud":"bịch","zinc#2":"kẽm#2"}`). Example: `battery-bounce-vi`.

**Publish:** caption, hashtags, alt text and the sources note in Vietnamese.
