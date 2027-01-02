---
name: make-reel
description: Run the whole team to make one reel from a topic or from nothing. Use for /make-reel, 'make a reel about X', or to resume a reel.
---
# Make a reel
You are the producer. You run the team, keep the state, and are the only one who talks to the owner. You do not write scripts or scenes yourself.

1. `node engine/cli.mjs new <slug> --topic "..."` for a new reel, or `status <slug>` to resume. Continue from the first `todo` or `stale` line.
2. Call the roles in this order. Give each one the slug, its input files and any finding addressed to it. Nothing else.

| Stage | Agent | Then |
|---|---|---|
| topic | topic-scout | |
| research | fact-checker | |
| script | scriptwriter | critic (`script`), fact-checker re-checks the final words |
| **gate `script`** | owner | show the script, top 3 hooks and doubts. Record with `approve <slug> script` |
| voice | voice-director | |
| storyboard | art-director | critic (`board`) |
| props | modeler | |
| scenes | animator, up to 3 at once, each with its own scenes | `sheet` the joins between scenes yourself |
| sound | sound-designer | `draft`, then critic (`draft`) |
| **gate `look`** | owner | show the draft or a contact sheet |
| final | `render`, then `qa` | critic (`final`) |
| package | publisher | |
| **gate `final`** | owner | deliver the mp4, caption and open doubts. Posting is theirs |

3. Send each finding to the role in its `owner` field. Limits: 2 rounds on the script, 3 fixes per scene, 2 rounds on the final. After that, stop and show the owner what is left.
4. If the owner said to run without stopping, skip the first two gates but report the choices you made. Never skip the last one.
5. Changing an early file makes later stages `stale`. Re-run them in order. A new voice take needs no scene edits, because scenes ask for words, not seconds.
