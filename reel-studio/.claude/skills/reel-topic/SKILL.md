---
name: reel-topic
description: Find, score and choose a reel topic. Use for /reel-topic or 'what should the next reel be about'.
---
# Choose the topic
Input: an idea or nothing, `knowledge/topics.json`, `knowledge/learnings.md`. Output: `brief.json`, and the other candidates added to `knowledge/topics.json`.

**Where topics come from:** objects in a kitchen, bag or desk (why this shape, hole, sound, number?), university and museum pages, "but then why" comments, odd numbers in official specifications. Fact lists are leads, never evidence.

**Score 0-5 each, times weight / 5:** Familiar 20, Contradiction 20, Visible mechanism 15, Sendable or testable 15, Verifiable 10, Novel 10, Buildable 10. 80+ goes on. 70-79 waits for a better angle. Also needs Contradiction ≥ 3, Mechanism ≥ 3, Verifiable ≥ 4.

**Kill it if:** it cannot be said as "X does A, but Y" · the fact hides a condition · no single object can carry 80% of the reel · it copies a reel beat for beat · copying it could hurt someone · it is medical, legal, political or financial advice.

`brief.json` keeps the keys from `new` and adds: `topic`, `object`, `contradiction` (≤ 15 words), `answer` (≤ 12 words), `score` {F,C,M,S,V,N,B,total}, `why_now`, `leads` [urls], `geometry` [shapes needed], `risks`.
Evidence and examples: `research/02-topics-hooks-scripts.md` sections 1 and 4.
