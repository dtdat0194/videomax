# 04: Agent team, skills, engine and system design

Checked 2 Jan 2027. **[F]** = read in the linked source. **[M]** = measured here. **[O]** = my opinion or estimate.
No third-party skill, repo or package was installed or run. Stars/licences are as the fetched page copies showed them (some copies date from Oct-Dec 2026).

**Not readable:** `getkeyframes.com/pages/help-center` and `/blogs/guides` returned errors on every try. Keyframes facts below come only from its product and setup pages. I did not watch the reference reels.

## 0. Decisions [O]

1. **Mechanism:** one project skill, `/make-reel`, run by the main session, calls five subagents in order. Validators and hooks enforce the gates. Files on disk hold the state. No agent team, and no plugin yet.
2. **Roster:** researcher, writer, art-director, scene-builder (run in parallel), critic. Voice, alignment, render, encode and measurable QA are code, not agents.
3. **Engine:** plain Three.js behind a `seek(t)` page contract, stepped by Playwright/Chromium and encoded by ffmpeg.
4. **Skills:** write our own small ones. Vendor a few MIT Three.js reference skills after reading them. Borrow ideas from HyperFrames, OpenMontage and the hook-writing packs.
5. **Sync rule:** scenes refer to *word IDs*, never to seconds. A new voice take then needs no scene edits.

## 1. Claude Code mechanisms

### Facts
- **Subagents** live in `.claude/agents/*.md`. Only `name` and `description` are required. Other fields include `tools`, `disallowedTools`, `model` (`sonnet|opus|haiku|fable`, full ID or `inherit`), `effort`, `maxTurns`, `skills`, `memory` (`user|project|local`), `hooks`, `mcpServers`, `permissionMode`, `background`, `isolation: worktree`, `omitClaudeMd`. [F] https://code.claude.com/docs/en/sub-agents
  - `skills` preloads the full skill text, "not only the description". Omitting `tools` means the agent inherits every tool.
  - Subagents can spawn their own, three layers deep by default. Leave `Agent` out of `tools` to stop that.
  - For sequences the docs say to "use subagents in sequence. Each subagent completes its task and returns results to Claude".
- **Skills:** the body loads only when used. "Keep `SKILL.md` under 500 lines. Move detailed reference material to separate files." Description plus `when_to_use` is cut at 1,536 characters in the listing. `disable-model-invocation: true` makes a skill user-triggered only. `context: fork` runs it without the conversation history. [F] https://code.claude.com/docs/en/skills
- **Agent teams** are "experimental and disabled by default". "For sequential tasks, same-file edits, or work with many dependencies, a single session or subagents are more effective." A definition's `skills` field is not applied to teammates, and in-process teammates stop when you exit and resume. [F] https://code.claude.com/docs/en/agent-teams
- **Dynamic workflows:** a JavaScript script calls `agent()`, `parallel()` and `pipeline()`, with JSON-schema outputs, and can be saved in `.claude/workflows/`. There is **"No mid-run user input… For sign-off between stages, run each stage as its own workflow"**. A fresh session starts the run over. [F] https://code.claude.com/docs/en/workflows
- **Hooks:** exit code 2 on `PreToolUse` blocks the call; on `SubagentStop` it "prevents the subagent from stopping". `SubagentStop` matches on agent type. On `PostToolUse` it cannot block, because the tool already ran. [F] https://code.claude.com/docs/en/hooks
- **Plugins** package skills, agents and hooks "as one unit" for sharing. Plugin subagents ignore `hooks`, `mcpServers` and `permissionMode`. A plugin "can run code with your user privileges". [F] https://code.claude.com/docs/en/plugins
- Anthropic's engineering advice: find "the simplest solution possible"; prompt chaining with programmatic checks suits fixed subtasks; evaluator-optimizer suits clear criteria. [F] https://anthropic.com/engineering/building-effective-agents
- Multi-agent systems used about 15x the tokens of a chat, and fit poorly where agents share context or depend on each other. Passing files by reference avoids a "game of telephone". [F] https://www.anthropic.com/engineering/multi-agent-research-system

### What that means here [O]

| Need | Mechanism |
|---|---|
| Fixed order, with the owner approving mid-run | `/make-reel` skill in the main session |
| Separate roles and clean contexts | Subagents |
| "You may not finish with invalid output" | `SubagentStop` hook running the stage validator |
| Protect engine, style pack and approved files | `PreToolUse` hook on `Edit\|Write`, by path and agent |
| Many scenes at once | Parallel scene-builder subagents; a saved workflow only if we later batch many reels |
| Reuse in other repos | Plugin later, after about 5 good reels |

A path hook does not stop writes made through Bash. Give Bash only to scene-builder and critic, and have `reel check` confirm with `git diff` that protected files are unchanged.

## 2. Prior art: what Keyframes' folder appears to do

**Facts** (https://getkeyframes.com/products/full-visual, https://getkeyframes.com/pages/setup)
- A downloadable folder opened in Claude Code or Codex. Contents: "video formats, instructions, working tools, and a local workspace". Adapters for Cursor, Gemini CLI and Grok. $99 on sale.
- Input is a subject, a link or your own transcript. The agent researches, writes, builds each scene as code, generates voice, and animates on the exact spoken word.
- You bring your own ElevenLabs, OpenAI or Fish key. English only. Voice-only by default (no music). It does not post for you.
- The look is saved once and reused. Connecting Instagram is optional and is used to suggest subjects.
- Setup: unzip, the agent reads `SETUP.md`, then a `doctor` command checks the machine. Needs 10 GB of disk.
- Not published: render engine, QA steps, licence terms.

**Worth copying as ideas [O]:** the `doctor` command, one saved look, the local workspace, transcript as an alternative entry point, and owner-held voice keys. Build our own look in the same genre. Do not copy their files, scenes or branding.

Independent evidence that the plain approach works: a published walkthrough uses three.js, headless Chrome and ffmpeg for a 41 s, 1,235-frame reel, rendered in about 7 minutes on a Mac. Its main lesson is to approve script and stills before the full render. [F] https://www.superdevacademy.com/en/blogs/make-reels-with-code-claude-code

## 3. Skills and repos: adopt, borrow or skip

Facts are in the first four columns; verdicts are [O].

| Source | Licence | Stars | Covers | Verdict |
|---|---|---|---|---|
| [cloudai-x/threejs-skills](https://github.com/cloudai-x/threejs-skills) | MIT | 3.9k | 13 skills; targets three r186: materials, lighting, shaders, postprocessing, performance | **Adopt in part:** vendor materials, lighting, shaders, postprocessing. Pin our three version to match |
| [anthropics/skills](https://github.com/anthropics/skills) | Many Apache-2.0; check each | 212k | Skill authoring, web-app testing, design, documents | **Adopt** skill-creator, to write and evaluate our own skills |
| [elevenlabs/skills](https://github.com/elevenlabs/skills/wiki) | MIT | 622 | 13 skills: TTS, STT, music, SFX | **Borrow:** one `voice.mjs` script is enough. Use text-to-speech as reference |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | Apache-2.0 | 117.5k | HTML-to-video engine and 10 skills | **Borrow:** seek contract, virtual clock, lint, reference-video analysis. Second-choice engine |
| [remotion-dev/skills](https://www.remotion.dev/docs/ai/skills) | Not stated on page | not seen | 14 skills: markup, captions, render, licence | **Skip** unless Remotion is chosen; its caption rules are good reading |
| [OpenMontage](https://github.com/calesthio/OpenMontage) | **AGPL-3.0** | 72.4k | YAML pipelines, director skills, 20+ JSON schemas, checkpoints, cost caps | **Borrow ideas only;** do not copy code or text into a non-AGPL repo |
| [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | Apache-2.0 | 18.9k | 124 shot recipe cards, beat sync; Remotion, 16:9 promos | **Borrow** the recipe-card format |
| [claude-code-video-toolkit](https://cdn.jsdelivr.net/gh/digitalsamba/claude-code-video-toolkit@main/README.md) | MIT | not seen | Remotion, brand profiles, scene review, Blender | **Borrow** brand profile and multi-session lifecycle |
| [vyralcontent/content-skills](https://cdn.jsdelivr.net/gh/vyralcontent/content-skills@main/README.md) | MIT | not seen | 7 skills: hooks, Reels, ideas, captions. Promotes a paid product | **Borrow:** read, then distil into our `reel-writing` |
| [rediumvex/viral-hooks-skill](https://cdn.jsdelivr.net/gh/rediumvex/viral-hooks-skill@main/SKILL.md) | None stated | not seen | 100 hook formulas, 10 triggers | **Skip copying** (no licence) |
| [lemo-opuscar](https://agentpedia.codes/blog/claude-motion-graphics-github-repos) | Code MIT, docs CC BY-NC | 15k | 99 film styles | **Skip for commercial use** of its docs |
| [mcp-for-blender](https://agentpedia.codes/blog/claude-motion-graphics-github-repos) | MIT | 34k | Claude drives Blender | **Skip** now; later for modelling hero assets to GLB |

Commit dates were not visible on these pages, so check recency before vendoring.

### Security
- Snyk scanned 3,984 public skills (Feb 2026): 13.4% had a critical issue, 76 confirmed malicious payloads. Patterns: install-time downloads, hidden exfiltration, prompt injection, remote instruction loading. Vendor figures. [F] https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/
- Our rules [O]:
  1. Copy a skill at a fixed commit into `.claude/skills/vendor/`, with its licence and source noted. No live `npx skills add`.
  2. Read every file. Remove scripts we don't need. Reject anything that downloads code or fetches instructions.
  3. Keep the TTS key in the environment, read only by `voice.mjs`. Never in a prompt or JSON file.
  4. Render with the network blocked; fonts and assets are local.
  5. Researcher reads untrusted web pages, so it gets no Bash.

## 4. Rendering engine

### Facts
- **Remotion licence:** free for individuals and organisations up to 3 people, commercial use included. Beyond that: Creators $25/seat/month, or Automators $0.01/render with a $100/month minimum. Automated pipelines and prompt-to-video tools count as Automators. Version 5 makes telemetry mandatory for Automators. https://www.remotion.dev/docs/license/faq , https://www.remotion.dev/docs/license/pricing
- **Remotion without a GPU:** docs recommend `swangle`, "might be slow". https://www.remotion.dev/docs/gl-options
- **HyperFrames:** Apache-2.0, no per-render fee. Three.js support is an `hf-seek` event that our scene listens to. https://www.skills.sh/heygen-com/hyperframes/three
- **HyperFrames determinism:** its own test on Linux with a software GPU found 4 of 9 examples identical every time and 5 with some differing frames; motion blur output changes with worker count. https://hyperframes.heygen.com/concepts/determinism
- HyperFrames has CLI telemetry with an opt-out command; I could not confirm the default. https://hyperframes.heygen.com/guides/feedback
- **Blender:** the GPL covers the app, "not the artwork you create with it". https://www.blender.org/manual/en/getting_started/about/license.html . EEVEE has no CPU mode. https://irendering.net/eevee-next-headless-dilemma-cloud-render-farm-guide/
- **Mesa llvmpipe** ran about 2-4x faster than SwiftShader on one team's heavy WebGL page, but needs Xvfb and a recent Mesa. https://microlink.io/blog/webgl-without-a-gpu

### Measured in this container [M]
4 cores at 2.1 GHz, 15 GB RAM, no GPU, Playwright Chromium, WebGL2 on SwiftShader, 1080x1920, a self-written full-screen shader (not Three.js):

| Step | Time |
|---|---|
| Draw: light / medium / heavy shader | 51 / 272 / 1,076 ms |
| Canvas to PNG / JPEG | 24 / 13 ms |
| Playwright screenshot (JPEG) | 50 ms |
| Same `t` drawn twice | Identical PNG |

Capture is cheap; **shading is the cost**. `--use-angle=gl` still reported SwiftShader, so llvmpipe is not available as is.

### Comparison [O, apart from the facts above]

| | Three.js + Playwright | HyperFrames | Remotion + R3F | Blender Cycles CPU |
|---|---|---|---|---|
| Glass/physical look | Good | Same (it is Three.js) | Same | Best |
| Motion blur | Ours: average N sub-frames | Built in, varies with workers | Ours or add-on | Native |
| Word sync | `cue(wordId)` | Timeline attributes | Frame numbers | Keyframes from JSON |
| Licence cost | None (MIT) | None | Free up to 3 people | None |
| Dependencies | three, playwright, ffmpeg | Larger, fast-moving | React + Remotion + R3F | ~GBs, slow start |
| 40 s at 30 fps on this CPU | ~20-90 min | Similar | Similar | Likely 10+ hours |
| We must build | Renderer, captions, mixer | Very little | Little | Lighting, captions in post |

Time rows are estimates: 1,200 frames at 1-4 s each. **Benchmark one real glass scene before committing to frame rate and blur.**

### Recommendation: plain Three.js + Playwright + ffmpeg
- All three browser options run the same WebGL code on the same software GPU, so the frameworks add no visual quality.
- The missing part is small: a frame loop, captions and an audio mux, roughly 300-500 lines. In return there is no licence threshold, telemetry or version churn.
- Keep the page contract compatible with HyperFrames' (`duration`, `seek(t)`), so switching later means an adapter, not rewritten scenes.
- **Choose HyperFrames instead** if scenes turn out to be mostly 2D HTML text and UI. **Choose Remotion** if the owner wants a visual Studio and qualifies for the free licence. **Use Blender** only to pre-make GLB models or a single hero shot.

### Contract every scene obeys
```js
// scenes/s03.js: a pure function of time
export function build({ THREE, style, cue, rng, assets }) {
  const scene = new THREE.Scene();
  return { scene, camera, seek(t) { /* set ALL state from t */ } };
}
// cue('w12').start -> seconds from words.json, relative to the scene
```
- No `Date.now`, `Math.random`, `requestAnimationFrame`, CSS transitions or state carried from the previous frame. Same rules as https://hackernoon.com/the-missing-interface-in-ai-generated-animation-is-seekt
- Preload fonts and assets before the first `seek`.
- Parallelism: split by frame range. SwiftShader already uses several cores, so test 1, 2 and 4 workers. Hash frames so unchanged scenes are not re-rendered.
- Motion blur: average 4-8 sub-frames **only** on frames marked fast; cost multiplies by N. Compute sub-frames from `t`, so worker count cannot change the output.
- Previews: 540x960 at 15 fps, no blur, about 1/8 of the pixels. Full quality only after approval.

## 5. System design [O]

### Folder tree
```
video-team/
├─ CLAUDE.md                     # short: rules, commands, where things are
├─ .claude/
│  ├─ agents/                    # researcher writer art-director scene-builder critic
│  ├─ skills/
│  │  ├─ make-reel/SKILL.md      # the orchestrator; user-invoked
│  │  ├─ reel-writing/           # hooks, script shape, spoken style; references/
│  │  ├─ visual-storytelling/    # metaphor choice, shot grammar, camera
│  │  ├─ threejs-scene/          # seek contract, cue API, perf limits, recipes/
│  │  ├─ reel-qa/                # rubric, examples of pass and fail
│  │  ├─ reel-learn/             # monthly metrics review
│  │  └─ vendor/                 # third-party, pinned, with LICENSE + SOURCE
│  ├─ hooks/                     # validate-stage, protect-paths
│  └─ settings.json
├─ engine/                       # SHARED CODE: knows nothing about style or topic
│  ├─ cli.mjs                    # reel doctor|new|voice|align|check|stills|render|qa|status
│  ├─ runtime/                   # page, seek, cue, captions, transitions, blur
│  ├─ render/  audio/  qa/
│  └─ schemas/                   # one JSON Schema per artifact
├─ styles/<pack>/                # LOOK: swappable, read-only for agents
│  ├─ style.json                 # palette, type, easing, camera, caption, pacing, voice
│  ├─ materials.js  lights.js  props/  fonts/
│  └─ reference/                 # approved stills the critic compares against
├─ videos/<date-slug>/           # CONTENT: one folder per reel
│  ├─ state.json  brief.json  research.json  script.json
│  ├─ voice/{voice.wav,words.json}   storyboard.json
│  ├─ scenes/s01.js ...          # may import engine + style, never another video
│  ├─ qa/{report.json,stills/}   publish.json  metrics.json
│  └─ out/                       # git-ignored: frames, mp4
├─ knowledge/                    # topics.json, hooks.json, learnings.md
└─ tests/                        # schema, determinism, golden frames
```
**Dependency rule:** `videos -> styles -> engine`, never backwards. A prop used in two reels may be promoted to `styles/<pack>/props/` by the owner or main session, not by a scene-builder.

### Stages and contracts

| # | Stage | By | Writes | Must contain | Gate |
|---|---|---|---|---|---|
| 1 | Topic + research | researcher | `brief.json`, `research.json` | audience, one takeaway; claims with `id`, source URL, confidence | schema; every claim sourced |
| 2 | Script | writer | `script.json` | 5+ hooks scored, chosen hook, lines with `id`, `claimIds`, say-as notes, caption, CTA | word count (about 75-120), every fact has a claim; critic; **owner approves** |
| 3 | Voice | **code** | `voice.wav` | cached by hash of text + voice + settings | duration 30-45 s, loudness |
| 4 | Alignment | **code** | `words.json` | `[{id:"w12", text, lineId, start, end}]` | all script words present, times increase |
| 5 | Storyboard | art-director | `storyboard.json` | per scene: first/last word ID, metaphor, objects, camera, `beats:[{wordId, action}]`, transition | scenes cover every word; something changes at least every ~2-3 s |
| 6 | Scenes | scene-builder x N | `scenes/sNN.js` | the contract above | lint, no console errors, seek test, frame-time budget |
| 7 | Stills | **code** + critic | `qa/stills/` | one frame per beat | critic; **owner approves the look** |
| 8 | Render + mux | **code** | `out/final.mp4` | 1080x1920, 30 fps, H.264/AAC | ffprobe |
| 9 | Final QA | **code** + critic | `qa/report.json` | findings with time, scene, severity, owner stage, fix | no blocker; **owner approves**; posting stays manual |

- **Voice comes before storyboard.** Real timings then drive the scenes. If silences are trimmed, trim first and align after.
- **Voice sync:** ElevenLabs returns character start/end times with the audio, which code groups into words. `seed` is best effort: "Determinism is not guaranteed", so keep the audio file. [F] https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps
- **Vietnamese:** its separate forced-alignment service does not list Vietnamese. [F] https://elevenlabs.io/docs/capabilities/forced-alignment . Test the with-timestamps route first if the voice-over is Vietnamese.

### State, resume and retries
`state.json`:
```json
{"id":"2027-01-03-topic","style":"studio-3d","stages":{
  "script":{"status":"approved","inputHash":"…","outputHash":"…","attempts":1,"approvedBy":"owner"},
  "scenes":{"s03":{"status":"failed","attempts":2,"lastError":"seek mismatch at 1.4s"}}}}
```
- Only the CLI writes this file. `reel status` prints the next step, so any new session can resume.
- A stage is stale when its input hash changes. A changed script line makes voice and alignment stale, and only the scenes that use that line.
- Retry limits: script 2 critic rounds; each scene 3 fixes; final QA 2 rounds; API calls 3 tries with backoff. At the limit, stop and show the owner the best version and the unresolved finding.
- The retry count lives in `state.json`, so the `SubagentStop` hook lets the agent stop once the limit is reached. Otherwise it could loop.
- The critic names the *owning stage* of each fault. A dull scene goes to art-director, a broken one to scene-builder.

### Code or LLM?

| Code decides | LLM decides |
|---|---|
| Schema, word count, duration, timing | Topic angle, hook, wording |
| Word-to-time mapping, captions | Visual metaphor, camera intent |
| Seek test: draw `t`, jump, return, compare | Scene code |
| Black/frozen frames, text in safe area, contrast, clipping, loudness | Is it clear, attractive, on style? |
| Encode, hashes, cache, retries | Which stage should fix a fault |

If a check can be a number, it belongs in code. Critics read stills and short frame strips, so motion problems can slip through; the owner's viewing stays the last gate.

### Learning loop from Instagram
- Reels metrics available: `views`, `reach`, `ig_reels_avg_watch_time`, `reels_skip_rate` (skips in the first 3 s), `saved`, `shares`, `likes`, `comments`. Data can lag 48 hours; skip rate is an estimate still in development. [F] https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights.md
- Code fetches at day 3 and day 7 into `metrics.json`, or the owner types the numbers in.
- Mapping: skip rate to **hook**; watch time / length to **script and pacing**; saves and shares per reach to **topic value**.
- `/reel-learn` compares reels after every 5 or so posts and *proposes* edits to `knowledge/`. The owner accepts them. It never edits skills or the style pack by itself. With few posts, treat findings as guesses and change one variable at a time.

## 6. How many agents? [O]

A role becomes its own agent only if it needs a **different context**, **different permissions** or **parallel runs**.

| Candidate | Verdict |
|---|---|
| Researcher | Yes: noisy web context, untrusted input, no Bash |
| Writer (hook + script + voice direction + caption) | Yes, one agent. Splitting hook from script breaks the promise-payoff link |
| Art-director | Yes: plans the whole reel, so scenes look like one film |
| Scene-builder | Yes: one definition, several parallel copies, one scene each |
| Critic | Yes: must not judge its own work; used at script, stills and final |
| Producer | No: this is the main session, which alone can ask the owner |
| Voice, captions, editor, renderer | No: these steps are code |
| Hook specialist, SEO, publisher, analyst | No: part of writer, or an occasional skill |

- **Fewer (1-2):** cheaper and simpler, but web noise crowds the creative work and the author grades itself.
- **More (8-12):** each handoff loses intent and adds tokens. Steps are sequential, so there is no speed gain.
- **Test it:** make two reels with five agents. If removing one changes nothing visible, remove it.

Typical run: about 6 single calls plus 6-8 scene-builders, before fixes. Run at most 2-3 builders at once on 4 cores, because their previews compete for the CPU.

## 7. Build order [O]
1. Engine thin slice: one glass scene, `seek`, 5 s MP4. **Measure seconds per frame.**
2. `words.json` and `cue()` with a real voice take.
3. Style pack and one full reel made by hand with the main session.
4. Turn what worked into the five agents and our skills; add hooks.
5. Second reel using only `/make-reel`. Its faults show what to fix.

## 8. Open questions
- Voice language (Vietnamese or English), TTS account and voice?
- Is there a machine with a GPU? It would cut render time most.
- How many people are in the company? This matters only for Remotion.
- Keyframes' engine, QA and folder layout are unconfirmed.
