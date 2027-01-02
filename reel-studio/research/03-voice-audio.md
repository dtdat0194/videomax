# 03. Voice and audio

Jan 2027. **[M]** measured here · **[S]** read in the linked source · **[J]** my judgement.
Code: `engine/audio/` (README there). **Nobody has listened to the output.** Every quality claim below is a proxy; a person must audition before publishing.

## 1. Decisions
| Topic | Decision |
|---|---|
| Free default | Kokoro-82M, voice **`am_fenrir`**, speed **1.25**, on CPU. Runner-up `am_liam` |
| Paid upgrade | ElevenLabs by API key. Adapter written, not run live |
| Word timing | The engine's own durations, not ASR. ASR is only the checker |
| Delivery | 200-215 WPM, line gaps about 0.2-0.3 s, one continuous feel |
| Master | -14 LUFS integrated, peak <= -1 dBTP, 48 kHz |
| Music | None by default. SFX only where something touches, lands or changes |
| AI label | **Turn on Instagram's AI label** for a realistic synthetic voice (section 7) |

## 2. What was built [M]
`python voice.py --script script.json --out dir` → `voice.wav`, `words.json`.

1. Each caption word gets a spoken form (`say` map; `$30` → "30 dollars"). Captions keep the original spelling.
2. Kokoro speaks the previous line plus the current one, then the previous is cut off. Without this, small first words were swallowed at speed ("And sharks" → "Sharks", "To a shark" → "A shark"). Line one gets a throwaway lead-in, also cut off.
3. Phoneme durations are mapped to words by edit distance, so "25%", "$0" and "CLAUDE.md" stay one caption word.
4. Edges are trimmed; the writer's `pause_after` sets the gaps.
5. ffmpeg: high-pass 75 Hz, -2 dB at 250 Hz, +2 dB at 3.5 kHz, +1.5 dB shelf at 8.5 kHz, 3:1 compression, light de-esser, then gain into a 4x-oversampled limiter, repeated until loudness lands. Added delay measured: 0.0 ms.

**Trap:** Kokoro release `model-files-v1.0` has no duration output. Use `model-files-v1.1`; the script refuses the old one.

### Results, `am_fenrir`
WER = word error rate. Word-start error is measured two ways: against Parakeet ASR for all words, and against the audible energy onset for the first word of each line.

| Script | Speed | WPM | LUFS / dBTP | WER | vs ASR: mean / p95 | vs onset: mean / p95 |
|---|---|---|---|---|---|---|
| Airplane test text, 27 words | 1.10 | 211 | -14.1 / -1.4 | 0% | 40 / 121 ms | 10 / 14 ms |
| Airplane test text | 1.25 | 229 | -14.1 / -1.4 | 0% | 46 / 114 ms | 3 / 5 ms |
| Tech, 89 words, symbols | 1.25 | 199 | -14.1 / -1.4 | 1.1% ("claw" for "claude") | 41 / 93 ms | 22 / 46 ms |
| Ocean, 77 words | 1.25 | 196 | -14.1 / -1.4 | 2.6% ("seafloor" for "sea floor") | 44 / 114 ms | 30 / 51 ms |
| Battery, 51 words, not used for tuning | 1.25 | 186 | -14.1 / -1.4 | 0% | 45 / 104 ms | 24 / 58 ms |

- The ASR's own clock has 80 ms steps, so about 40 ms of that error is the ruler. The onset figure is the better one, but covers only line starts (3-7 per script).
- One video frame at 30 fps is 33 ms. This is good enough for word captions and for landing animation on a word.
- A fixed 35 ms correction is built in. It was tuned on the first three scripts.
- Speed: about 8 s of audio in 3.8 s wall time, model load included, 4 CPU cores.

### Voice comparison (3 scripts, 199 spoken words, speed 1.25)
Errors = Parakeet + Whisper base.en, raw. Most are spelling ("seafloor", "claud", "armour"), not mispronunciation.

| Voice | WPM | Median pitch | Pitch SD (semitones) | 5-95% range | Errors | Maker's grade |
|---|---|---|---|---|---|---|
| **am_fenrir** | 208 | 118 Hz | **4.13** | **13.0** | 1+3 | C+ |
| am_liam | 228 | 118 | 3.82 | 12.0 | 1+5 | D |
| am_adam | 223 | 113 | 3.78 | 12.5 | 3+4 | F+ |
| am_eric | 237 | 150 | 3.70 | 11.5 | 3+7 | D |
| am_michael | 196 | 113 | 3.49 | 10.6 | 1+5 | C+ |
| am_echo | 213 | 104 | 3.17 | 10.3 | 3+3 | D |
| am_puck | 194 | 98 | 2.95 | 9.0 | 1+5 | C+ |
| am_onyx | 193 | 83 | 1.66 | 5.5 | 3+5 | D |
| British: fable / george / lewis / daniel | 191-222 | 86-137 | 3.05-3.86 | 9.7-11.9 | 3-8 total | not checked |

Fenrir has the widest pitch movement, near-lowest errors, the joint-best maker grade among US male voices, and lands on the reference pace. Grades: [model readme copy](https://replicate.com/jaaari/kokoro-82m/readme) [S].
At speed 1.35, tested before the lead-in fix, errors rose two to four times for most voices. **Do not exceed 1.25-1.3.**

## 3. Voice direction
The reference runs 208-213 WPM by its captions (`01-reference-breakdown.md`). General advice is slower: [Syllaby](https://syllaby.io/blog/voiceover-pacing-silence-trimming-retention-editing/) suggests 150-180 and 200-300 ms between sentences, without a source [S]. We follow the reference.

Rules for the writer [J]:
- 125-145 words gives about 38-42 s at 205-215 WPM.
- `pause_after`: 0.10 run-on · 0.15 normal · 0.25-0.30 before a reveal or after the hook. One long pause per video at most.
- **Hook slightly slower** (line `speed` 1.10-1.15), body 1.25, punch line 1.15.
- Emphasis comes from sentence shape: stressed word last, then a full stop. Short line after a long one.
- Kokoro takes no emotion tags. Commas, full stops and "?" are its only levers.
- Spell risky names in `say` (`CLAUDE.md`, `jq`, `npm`). Say rounded numbers; show exact ones.
- Write contractions as you want them captioned. At speed, "There is" can sound like "There's".
- Regenerate one line at a time until `qa.py` passes. Then a human listens once with eyes shut.

## 4. ElevenLabs, if a key is added
- Endpoint: `POST /v1/text-to-speech/{voice_id}/with-timestamps` returns audio plus start/end per character ([reference](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)) [S].
- v3/v4: the adapter uses [`/v1/text-to-dialogue/with-timestamps`](https://elevenlabs.io/docs/api-reference/text-to-dialogue/convert-with-timestamps). Its default is `eleven_v3`; the page does not name v4, while the [v4 changelog](https://elevenlabs.io/docs/changelog/2026/9/28) says v4 runs through the dialogue API. **Check on the first live call.**
- **v4 has no speed slider** ([v4 page](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/eleven-v4)) [S]. So start with `eleven_multilingual_v2`, whose speed goes 0.7-1.2 ([best practices](https://elevenlabs.io/docs/overview/capabilities/text-to-speech/best-practices)) [S].
- Starting settings [J]: stability 0.40, similarity 0.75, style 0.20, speaker boost on, speed 1.15-1.20. For v4: stability 0.5, tag such as `[excited]` on the hook only.
- Voices to audition ([default list](https://elevenlabs.io/docs/voices/default-voices)) [S]: **Liam** `TX3LPaxmHKxFdv7VOQHJ` (young, articulate), **Will** `bIHbv24MWmeRgasZH58o` (young, friendly), **Chris** `iP95p4xoKVk53GoZ742B` (casual). ElevenLabs names Brian, Liam and Adam as [popular for social video](https://elevenlabs.io/docs/help-center/product/voices/voice-library/what-voices-are-popular-on-tik-tok-you-tube-and-social-media). My order: Liam, Will, Chris [J, not heard].
- Price: v2 and v4 $0.08 per 1,000 characters, Turbo/Flash $0.04 ([API pricing](https://elevenlabs.io/pricing/api)) [S]. An 800-character script is about $0.06 a take.

## 5. SFX and music
The reference audio could not be heard, so none of this is copied from it.
- Keep voice on top: music about 18-22 dB under the voice, ducked further under speech; effects around -10 to -20 dB, soft clicks -18 to -20 ([CapCut](https://www.capcut.com/resource/how-to-mix-voiceover-music-and-sound-effects-in-video)) [S].
- Use 6-12 effects per 40 s: tick, pop, paper, soft thud, short whoosh. Put them on the object's contact frame, and avoid covering the consonant that starts a key word [J].
- **Master once more after mixing.** Import `master()` from `voice.py` for the final mix; its compression is tuned for voice, so drop `CHAIN` there.
- Sources: [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds), 100 files, CC0 [S].
- Business accounts get Meta's Sound Collection, not the licensed catalogue, and it is cleared only for Facebook and Instagram ([Soundstripe](https://www.soundstripe.com/blogs/instagram-music-library), secondary) [S]. Do not bake it into files also posted to TikTok or YouTube.

## 6. Loudness
Instagram publishes no target. About -14 LUFS with -1 dBTP is an industry estimate, not a Meta rule ([Fora Soft](https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026)) [S]. -14 is a safe common master for Reels, Shorts and TikTok [J]. Check again after AAC encoding, which can raise peaks.

## 7. Licences, consent, labels (not legal advice)
| Engine | Commercial use | Note |
|---|---|---|
| Kokoro-82M | Yes, Apache-2.0 | Trained on permissive, public-domain and some synthetic audio ([readme copy](https://github.com/captivus/Kokoro-82M)). `kokoro-onnx` is MIT, but its dependencies espeak-ng and phonemizer are **GPL-3.0**: fine for making videos, matters if you ship this code |
| ElevenLabs | Paid plans only | Free plan: no commercial use, attribution required. Beta services excluded ([help](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)) |
| OpenAI TTS | Terms not checked | Must tell listeners the voice is AI ([guide](https://developers.openai.com/api/docs/guides/text-to-speech)). No word timestamps mentioned |
| Fish Audio S2 weights | **No**, needs a separate licence | [Fish blog](https://fish.audio/blog/what-we-mean-by-open-source-for-s2/). Hosted API terms not checked |
| Piper `vi_VN-vais1000` | Voice data CC BY 4.0: credit it | `vivos` is CC BY-NC-SA (no); `25hours_single` is "Unknown" (avoid) |

- **Cloning:** never clone the reference creator's voice or any voice without written consent. ElevenLabs allows a Professional Voice Clone of **your own voice only**, even with consent; others clone themselves and share it ([help](https://elevenlabs.io/docs/help-center/product/voices/voice-cloning/can-i-create-a-professional-voice-clone-of-someone-elses-voice)) [S]. Cloning the account owner's own voice is the best route to a recognisable brand voice [J].
- **Instagram label:** Meta requires a label on realistic-sounding AI audio, and lists a reel with a realistic AI voice-over as an example ([Instagram Help](https://help.instagram.com/761121959519495)) [S]. Cartoon-style visuals do not clearly exempt the voice. Since Dec 2026, unlabelled realistic AI content loses recommendations, while a label itself does not reduce reach ([TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/), which does not mention audio) [S].

## 8. Vietnamese
**Possible locally, as a draft voice.** Piper `vi_VN-vais1000-medium` ran here: 5.9 s of speech in 0.2 s, and a Vietnamese ASR read back all three sentences correctly [M]. Limits: one voice, median pitch 248 Hz (not the male narrator), 22 kHz. Not wired into `voice.py`: it gives no word times, so it needs a Vietnamese aligner. sherpa-onnx 2.x also needs phonemes passed in by hand.
For a publishable Vietnamese male voice, use ElevenLabs v4, which lists Vietnamese [S]; quality untested. Kokoro has no Vietnamese voice.

## 9. Models (official GitHub releases, pinned in `fetch_models.sh`)
Base: `https://github.com/`; K = `thewh1teagle/kokoro-onnx/releases/download/model-files-v1.1/`; S = `k2-fsa/sherpa-onnx/releases/download/`

| File | sha256 |
|---|---|
| K`kokoro-v1.0.onnx` | `beb0d1848dee9a49da392cc3df26958d46cfa35d321edf434f52949153f0df3a` |
| K`voices-v1.0.bin` | `bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d` |
| S`asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2` (QA) | `32138e576b4f074155bb3c51f3a7c242c741948b5fce2c6e670cfbf43ccd4775` |
| S`asr-models/sherpa-onnx-whisper-base.en.tar.bz2` (voice comparison) | `475bc7052ce299c007f6d5d5407ba8601f819a2867f6eecee510ed17df581542` |
| S`tts-models/vits-piper-vi_VN-vais1000-medium.tar.bz2` | `fa1367710767d36ed5cf13b4a449e20c35ffd12791c2e47c2e64142bfa55551a` |

Hashes are of the files downloaded on 2 Jan 2027; they were not compared with a publisher's list.

## 10. Open
1. Human audition: record `am_fenrir`, `am_liam`, `am_puck` and `am_michael` with `voice --voice <name>` and compare.
2. Play one reference reel with sound: real or synthetic voice, accent, music, effects.
3. First live ElevenLabs call, including v4 timestamps.
4. Vietnamese or English narration for the account? It decides the engine.
