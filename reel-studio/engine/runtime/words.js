// Word clock. Scenes never contain seconds taken from the voice: they ask for a word.
export function makeClock(words, pages) {
  const lines = {};
  words.forEach((w, i) => { (lines[w.line] ||= []).push({ ...w, i }); });
  const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
  /** cue('l3') start of line · cue('l3','bridges') start of that word · cue('l3',2) third word · edge 'e' = end */
  function cue(line, word = 0, edge = 's') {
    const L = lines[line]; if (!L) throw new Error(`cue: no line "${line}"`);
    if (word === 'end') return L[L.length - 1].e;
    if (typeof word === 'number') { if (!L[word]) throw new Error(`cue: ${line} has no word ${word}`); return L[word][edge]; }
    const [q, nth = 1] = word.split('#'); const hit = L.find(w => w.as?.some(a => a.toLowerCase() === word.toLowerCase())) || L.filter(w => norm(w.w) === norm(q))[nth - 1];   // `as`: names from the script's cue map
    if (!hit) throw new Error(`cue: "${word}" is not in ${line}: ${L.map(w => w.w).join(' ')}`);
    return hit[edge];
  }
  return { cue, lines, end: words[words.length - 1].e };
}
/** Build caption pages from the words: break on punctuation, width and count. `emph` = {lineId: ["word", ...]} */
export function buildPages(words, emph, measure, C) {
  const norm = s => s.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
  const pages = []; let cur = [];
  const flush = () => { if (cur.length) pages.push(cur); cur = []; };
  words.forEach((w, i) => {
    const prev = words[i - 1];
    if (prev && (prev.line !== w.line || /[.?!,:;]$/.test(prev.w) || w.s - prev.e > 0.35)) flush();
    if (cur.length >= C.maxWords || measure([...cur, w].map(x => x.w).join(' ')) > C.maxWidth) flush();
    cur.push(w);
  });
  flush();
  // no orphan: a one-word page that continues the sentence takes a word from the page before
  for (let i = 1; i < pages.length; i++) {
    const a = pages[i - 1], b = pages[i];
    if (b.length === 1 && a.length > 2 && a[0].line === b[0].line && !/[.?!,:;]$/.test(a[a.length - 1].w)) b.unshift(a.pop());
  }
  return pages.map((ws, i) => {
    const want = (emph?.[ws[0].line] || []).map(norm);
    const k = ws.findIndex(w => want.includes(norm(w.w)));
    const next = pages[i + 1]?.[0].s ?? Infinity, last = ws[ws.length - 1].e;
    return { ws, box: k, s: ws[0].s, out: Math.min(next, last + 0.45) };
  });
}
