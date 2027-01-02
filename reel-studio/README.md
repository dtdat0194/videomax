# Reel studio
Ten Claude agents that turn a topic into a vertical 3D explainer reel. Open this folder in Claude Code and type `/make-reel why does X happen`.

Setup (Mac or Linux): Node 20+, Python 3.12, ffmpeg.
```
npm install && npx playwright install chromium     # skip the second part if Playwright is already there
python3.12 -m venv .venv && .venv/bin/pip install -r engine/audio/requirements.txt
.venv/bin/pip install -r engine/audio/requirements-vi.txt      # Vietnamese voice
cd engine/audio && ./fetch_models.sh all && cd ../..
node engine/cli.mjs status battery-bounce           # the worked example
node engine/cli.mjs play battery-bounce             # live preview in a browser

```
On macOS the renderer uses the GPU through Metal. Rules for everyone: `CLAUDE.md`. Contracts between roles: `engine/state.mjs`.

Vietnamese example: `battery-bounce-vi`, the same scenes with a Vietnamese voice, captions, giant words and labels. How Vietnamese works: `knowledge/vietnamese.md`.

Two worked examples in English: `battery-bounce` (captions only) and `battery-bounce-v2` (same reel with giant words behind the hero; see `giants` in its storyboard and `research/05-motion-reference.md`).

Finished examples: `videos/<name>/out/preview.mp4` (compressed; `render` makes the full-quality file).
