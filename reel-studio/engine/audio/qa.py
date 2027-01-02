#!/usr/bin/env python3
"""Check a rendered voice-over: ASR word error rate + word-start timing error.

python qa.py --dir out/airplane     exits 1 if WER > 5% or p95 start error > 150 ms
Two independent references: Parakeet TDT word starts (80 ms frames, so +-40 ms at best)
and energy onsets for words that follow a pause (5 ms frames).
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
import sherpa_onnx
from num2words import num2words
from voice import envelope_db, spoken

M = Path(os.getenv("VOICE_MODELS", Path(__file__).resolve().parent / "models"))


def norm(w):
    """Words as spoken. ASR writes "$0", "30,000" and ".md" where the voice says "zero dollars" etc."""
    w = re.sub(r"(?<=\d),(?=\d)", "", w.lower()).replace("%", " percent").replace(".md", " dot m d")
    w = re.sub(r"\$([\d.]*\d)", r"\1 dollars", w)
    w = re.sub(r"\d+(\.\d+)?", lambda m: " " + num2words(float(m[0]) if "." in m[0] else int(m[0])) + " ", w)
    return re.sub(r"[^a-z' ]", " ", w).replace("'", "").split()


def norm_vi(w):
    """Syllables, with the consonants that northern speech merges written one way: chống and trống sound the same. Tones stay."""
    return [re.sub(r"^(tr|s|gi(?=\w)|r)", lambda m: {"tr": "ch", "s": "x"}.get(m[0], "d"), x) for x in re.sub(r"[\W_]", " ", w.lower()).split()]


def respell(heard, table):
    """`heard` in the script: {"oxyt": "ô xít"}, recogniser spellings of a word that was said correctly."""
    return [(table.get(w, w), t) for w, t in heard]


def edit(a, b):
    """(errors, [(i, j) exact matches])"""
    d = np.zeros((len(a) + 1, len(b) + 1), int)
    d[:, 0], d[0, :] = range(len(a) + 1), range(len(b) + 1)
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            d[i, j] = min(d[i-1, j-1] + (a[i-1] != b[j-1]), d[i-1, j] + 1, d[i, j-1] + 1)
    i, j, hits = len(a), len(b), []
    while i and j:
        if d[i, j] == d[i-1, j-1] + (a[i-1] != b[j-1]):
            i, j = i - 1, j - 1
            if a[i] == b[j]:
                hits.append((i, j))
        elif d[i, j] == d[i-1, j] + 1:
            i -= 1
        else:
            j -= 1
    return int(d[-1, -1]), hits[::-1]


def load16k(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32), 16000


def parakeet():
    d = M / "parakeet/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8"
    return sherpa_onnx.OfflineRecognizer.from_transducer(
        *(str(d / f) for f in ("encoder.int8.onnx", "decoder.int8.onnx", "joiner.int8.onnx", "tokens.txt")),
        num_threads=4, model_type="nemo_transducer")


def asr(rec, audio, sr):
    """[(word, start)]"""
    s = rec.create_stream()
    s.accept_waveform(sr, audio)
    rec.decode_stream(s)
    out = []
    for i, tok in enumerate(s.result.tokens):
        t = s.result.timestamps[i] if i < len(s.result.timestamps) else None
        if tok.startswith((" ", "\u2581")) or not out:
            out.append([tok.strip(" \u2581"), t])
        else:
            out[-1][0] += tok
    return out


def onsets(audio, sr, min_gap=0.08, drop=35):
    """Times where speech starts after at least min_gap of near-silence."""
    env = envelope_db(audio, sr)
    loud, out, quiet = env > env.max() - drop, [], 99
    for i, l in enumerate(loud):
        if l and quiet * 0.005 >= min_gap:
            out.append(i * 0.005)
        quiet = 0 if l else quiet + 1
    return np.array(out)


def check(wav, words, rec, say=None, norm=norm, asr=asr):
    audio, sr = load16k(wav)
    ref = [(n, i) for i, w in enumerate(words) for n in norm(spoken(w["w"], say or {}))]
    heard = asr(rec, audio, sr)
    hyp = [(n, i) for i, (w, _) in enumerate(heard) for n in norm(w)]
    err, hits = edit([r[0] for r in ref], [h[0] for h in hyp])
    first = lambda seq, k: k == 0 or seq[k-1][1] != seq[k][1]
    diffs = [(words[ref[i][1]]["s"] - heard[hyp[j][1]][1]) * 1000 for i, j in hits
             if first(ref, i) and first(hyp, j) and heard[hyp[j][1]][1] is not None]
    on = [min(((w["s"] - o) * 1000 for o in onsets(audio, sr)), key=abs)
          for i, w in enumerate(words) if i == 0 or w["line"] != words[i-1]["line"]]
    bad = sum(w["e"] <= w["s"] for w in words) + sum(b["s"] < a["e"] - 1e-3 for a, b in zip(words, words[1:]))
    st = lambda x: {"n": len(x), "bias": round(float(np.median(x))), "mean_abs": round(float(np.mean(np.abs(x)))),
                    "p95_abs": round(float(np.percentile(np.abs(x), 95)))} if x else None
    return {"wer": round(err / len(ref), 4), "asr_ms": st(diffs), "line_onset_ms": st(on), "bad_spans": bad,
            "heard": " ".join(w for w, _ in heard), "_on": on}


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--dir", required=True, type=Path)
    ap.add_argument("--script", help="pass it when the script uses a 'say' map")
    a = ap.parse_args()
    sc = json.loads(Path(a.script).read_text()) if a.script else {}
    args = a.dir / "voice.wav", json.loads((a.dir / "words.json").read_text())
    if sc.get("lang") == "vi":
        import vietnamese as vi
        r = check(*args, vi.recogniser(), sc.get("say"), norm_vi, lambda *x: respell(vi.words(*x), sc.get("heard", {})))
    else:
        r = check(*args, parakeet(), sc.get("say"))
    r.pop("_on")
    print(json.dumps(r, ensure_ascii=False))
    sys.exit(r["wer"] > 0.05 or r["bad_spans"] > 0 or not r["asr_ms"] or r["asr_ms"]["p95_abs"] > 150)
