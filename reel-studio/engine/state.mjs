// Stage contracts: what each role must hand over, and whether it is still fresh.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { ROOT } from './browser.mjs';
const read = f => JSON.parse(fs.readFileSync(f, 'utf8')), own = (s, ...a) => path.join(ROOT, 'videos', s, ...a);
/** path inside a reel. A translated reel names its original in storyboard.json `base` and shares that reel's props and scenes. */
const P = (s, ...a) => { const f = own(s, ...a), b = ['props', 'scenes'].includes(a[0]) && !fs.existsSync(own(s, a[0])) && fs.existsSync(own(s, 'storyboard.json')) && read(own(s, 'storyboard.json')).base; return b ? own(b, ...a) : f; };
export const STAGES = [   // id, owner role, inputs, outputs
  ['topic', 'topic-scout', [], ['brief.json']],
  ['research', 'fact-checker', ['brief.json'], ['research.json']],
  ['script', 'scriptwriter', ['brief.json', 'research.json'], ['script.json']],
  ['voice', 'voice-director', ['script.json'], ['voice/voice.wav', 'voice/words.json']],
  ['storyboard', 'art-director', ['script.json', 'voice/words.json'], ['storyboard.json']],
  ['props', 'modeler', ['storyboard.json'], ['props']],
  ['scenes', 'animator', ['storyboard.json', 'voice/words.json', 'props'], ['scenes']],
  ['sound', 'sound-designer', ['storyboard.json', 'voice/words.json', 'scenes'], ['sfx.json', 'voice/mix.wav']],
  ['review', 'critic', ['script.json', 'scenes', 'voice/mix.wav'], ['qa/review.json']],
  ['package', 'publisher', ['script.json', 'research.json'], ['publish.json']],
];
export const GATES = { script: 'owner reads the script before any voice or 3D work', look: 'owner sees stills before the full render', final: 'owner watches the reel before it is posted' };
const files = f => (!fs.existsSync(f) ? [] : fs.statSync(f).isDirectory() ? fs.readdirSync(f).sort().flatMap(x => files(path.join(f, x))) : [f]);
const sha = list => { const h = crypto.createHash('sha1'); for (const f of list) h.update(path.relative(ROOT, f)).update(fs.readFileSync(f)); return h.digest('hex').slice(0, 12); };
const st = s => (fs.existsSync(P(s, 'state.json')) ? read(P(s, 'state.json')) : { stages: {}, approvals: {} }), save = (s, x) => fs.writeFileSync(P(s, 'state.json'), JSON.stringify(x, null, 2));
const inHash = (s, [, , i]) => sha(i.flatMap(f => files(P(s, f))));
export function markDone(s, id) { const S = STAGES.find(x => x[0] === id), x = st(s); x.stages[id] = { in: inHash(s, S), at: new Date().toISOString() }; save(s, x); }
export function approve(s, g, by) { if (!GATES[g]) throw new Error(`gate: ${Object.keys(GATES)}`); const x = st(s); x.approvals[g] = { by, at: new Date().toISOString() }; save(s, x); }
export function status(s) { const x = st(s); return STAGES.map(S => { const d = x.stages[S[0]], ok = d && S[3].every(f => fs.existsSync(P(s, f))); return `${!ok ? '○ todo ' : d.in === inHash(s, S) ? '✓ done ' : '↻ stale'}  ${S[0].padEnd(11)} ${S[1]}`; }).concat(Object.keys(GATES).map(g => `${x.approvals[g] ? '✓' : '○'} gate    ${g.padEnd(11)} ${x.approvals[g]?.by || GATES[g]}`)).join('\n'); }
const words = t => t.trim().split(/\s+/).length, norm = w => w.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}']/gu, ''), langOf = s => (fs.existsSync(P(s, 'script.json')) ? read(P(s, 'script.json')).lang : read(P(s, 'brief.json')).language) || 'en';
// speech pace in caption words per second; Vietnamese counts syllables
export const PACE = { en: { lo: 2.6, hi: 3.9, wpm: [180, 225], median: 9, max: 22 }, vi: { lo: 3.4, hi: 5.2, wpm: [215, 310], median: 12, max: 28 } };
const CHECK = {
  topic(s, E) { const b = read(P(s, 'brief.json')); for (const k of ['topic', 'contradiction', 'object', 'score']) if (!b[k]) E(`brief.json: ${k} missing`); if (b.score && b.score.total < 80) E(`topic scores ${b.score.total}, needs 80`); },
  research(s, E) { const r = read(P(s, 'research.json')); if (!(r.claims?.length >= 3)) E('research.json: at least 3 claims'); for (const c of r.claims || []) { if (!c.id || !c.claim || !['PASS', 'SOFTEN', 'CUT', 'DERIVED'].includes(c.status)) E(`claim ${c.id}: needs id, claim, status`); if (c.status === 'PASS' && !(c.sources?.length >= 2) && !c.note) E(`claim ${c.id}: PASS needs 2 sources, or a note that explains the exception`); } },
  script(s, E) { const x = read(P(s, 'script.json')), r = read(P(s, 'research.json')), ok = new Set(r.claims.filter(c => c.status !== 'CUT').map(c => c.id)), L = x.lines || [], n = L.reduce((a, l) => a + words(l.text), 0), sent = L.flatMap(l => l.text.split(/(?<=[.?!])\s+/)), T = read(P(s, 'brief.json')).target_seconds || 36;
    if (!(x.hooks?.length >= 5)) E('at least 5 hook options, each with a score'); const K = PACE[langOf(s)]; if (n > T * K.hi || n < T * K.lo) E(`${n} words for a ${T} s reel; expected ${Math.round(T * K.lo)}-${Math.round(T * K.hi)}`);
    for (const q of sent) if (words(q) > K.max) E(`sentence over ${K.max} words: "${q}"`); const lens = sent.map(words).sort((a, b) => a - b); if (lens[lens.length >> 1] > K.median) E(`median sentence is ${lens[lens.length >> 1]} words, max ${K.median}`);
    for (const l of L) { if (!l.id || !l.picture) E(`line ${l.id}: needs id and picture (what moves on this line)`); for (const c of l.claims || []) if (!ok.has(c)) E(`line ${l.id}: claim ${c} is not approved in research.json`); const W = l.text.split(/\s+/).map(norm); for (const e of x.emph?.[l.id] || []) if (!W.includes(norm(e))) E(`emph "${e}" is not in ${l.id}`); for (const [k, e] of Object.entries(l.cue || {})) if (!W.includes(norm(e.split('#')[0]))) E(`cue ${k}: "${e}" is not in ${l.id}`); }
    if (/\b(did you know|in this video|welcome back|hey guys|bạn có biết|trong video này|xin chào các bạn)\b/i.test(L[0]?.text)) E('banned opener'); },
  voice(s, E) { const w = read(P(s, 'voice/words.json')); for (let i = 1; i < w.length; i++) if (w[i].s < w[i - 1].s) E(`words.json: time goes backwards at ${w[i].w}`); const sc = read(P(s, 'script.json')), n = sc.lines.reduce((a, l) => a + words(l.text), 0); if (n !== w.length) E(`${w.length} timed words, script has ${n}`); },
  storyboard(s, E) { const b = read(P(s, 'storyboard.json')), sc = read(P(s, 'script.json')), ids = new Set(sc.lines.map(l => l.id)), used = new Set(); if (!(b.scenes?.length >= 4)) E('at least 4 scenes'); if (!Array.isArray(b.giants)) E('giants: list the giant words, or [] for the plain caption style'); b.scenes?.forEach((x, i) => { for (const k of ['id', 'from', 'to', 'lines', 'action', 'enter', 'exit', 'mascot']) if (x[k] === undefined) E(`scene ${x.id || i}: ${k} missing`); for (const l of x.lines || []) { used.add(l); if (!ids.has(l)) E(`scene ${x.id}: unknown line ${l}`); } const n = b.scenes[i + 1]; if (n && JSON.stringify(x.to) !== JSON.stringify(n.from)) E(`scene ${x.id}.to must equal ${n.id}.from, or there is a gap`); }); for (const l of ids) if (!used.has(l)) E(`line ${l} has no scene`); },
  props(s, E) { for (const p of read(P(s, 'storyboard.json')).props || []) if (!fs.existsSync(P(s, 'props', p.id + '.js'))) E(`props/${p.id}.js missing`); },
  scenes(s, E) { for (const x of read(P(s, 'storyboard.json')).scenes) { const f = P(s, 'scenes', x.id + '.js'); if (!fs.existsSync(f)) { E(`scenes/${x.id}.js missing`); continue; } const c = fs.readFileSync(f, 'utf8'); if (/Math\.random|Date\.now|performance\.now|setTimeout|requestAnimationFrame/.test(c)) E(`${x.id}: uses a clock or random source; frames must depend only on t`); } },
  sound(s, E) { if (!Array.isArray(read(P(s, 'sfx.json')).events)) E('sfx.json: events[]'); },
  review(s, E) { const r = read(P(s, 'qa/review.json')); if (!['pass', 'fix'].includes(r.verdict)) E('review.json: verdict pass|fix'); for (const f of r.findings || []) if (!f.severity || !f.owner || !f.fix) E('each finding needs severity, owner, fix'); },
  package(s, E) { const p = read(P(s, 'publish.json')); for (const k of ['caption', 'cover_time', 'sources', 'ai_label']) if (p[k] === undefined) E(`publish.json: ${k} missing`); },
};
export function validate(s, id) { const e = []; for (const S of STAGES) if (!id || S[0] === id) { const miss = S[3].filter(f => !fs.existsSync(P(s, f))); if (miss.length) { if (id) e.push(`missing ${miss}`); continue; } try { CHECK[S[0]](s, m => e.push(`${S[0]}: ${m}`)); } catch (x) { e.push(`${S[0]}: ${x.message}`); } } return e; }
validate.hash = s => sha([...['script.json', 'storyboard.json', 'voice/words.json', 'props', 'scenes'].flatMap(f => files(P(s, f))), ...files(path.join(ROOT, 'engine/runtime')), ...files(path.join(ROOT, 'styles'))]);
