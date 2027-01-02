---
name: reel-publish
description: Write caption, cover, sources and labels for a finished reel. Use for /reel-publish.
---
# Package
Input: `script.json`, `research.json`, the final video. Output: `publish.json` {`caption`, `cover_time`, `cover_text`, `alt_text`, `hashtags` (≤ 5), `sources`, `ai_label`, `checks_before_posting`}.

Caption: line 1 is the question in under 60 characters. Then the one-line answer with its limit, safety or exception notes from `caption_notes`, sources as plain site names, then a reason to send it to someone. No claim that is not in `research.json`.
`ai_label` is true when the voice is synthetic and realistic: Instagram requires the label. `cover_time` is a frame where the clash reads at thumbnail size. You never post.
