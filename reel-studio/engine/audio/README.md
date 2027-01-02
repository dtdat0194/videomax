# studio-voice
script.json -> `voice.wav` (48 kHz mono, -14 LUFS, peak <= -1 dBTP) + `words.json` (`[{"w","s","e","line"}]`, original spelling).

    uv venv --python 3.12 .venv && uv pip install --python .venv/bin/python -r requirements.txt   # needs ffmpeg
    ./fetch_models.sh            # runtime 350 MB; `qa` adds Parakeet; `all` adds Whisper + Vietnamese
    .venv/bin/python voice.py --script examples/airplane.json --out out/airplane
    .venv/bin/python qa.py --dir out/airplane --script examples/airplane.json    # exit 1 = re-do the take
    .venv/bin/python test_voice.py

Script fields: `voice`, `speed` (default 1.25), `say` (`{"CLAUDE.md": "claude dot M D"}`: spoken form, caption unchanged), `lines[]` with
`id`, `text`, `pause_after` (s, default 0.15; about 0.09 s of breath room is added), optional `speed`, `sentence_pause` (pause inside a line), and for
ElevenLabs `stability`, `tag` ("[excited]", v3/v4 only).

ElevenLabs: `ELEVENLABS_API_KEY=... [ELEVENLABS_MODEL=eleven_multilingual_v2] voice.py --provider elevenlabs --voice <voice_id> ...`.
Tested only against a fake server. Answers are cached in `.cache/`, so unchanged lines are not charged again.

New provider: a class with `default_voice` and `line(say_words, line, prev, nxt, voice, speed) -> (float audio, sample_rate, [(start, end) per word])`,
added to `PROVIDERS`. Trimming, pauses, mastering and JSON are shared. `bakeoff.py` compares voices.
