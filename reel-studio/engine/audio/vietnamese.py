"""Vietnamese listening: Zipformer (sherpa-onnx). Gives the characters it heard with times, and the checks for qa.py."""
import difflib, os, re, sys, unicodedata
from pathlib import Path
import numpy as np
import sherpa_onnx

M = Path(os.getenv("VOICE_MODELS", Path(__file__).resolve().parent / "models"))


def recogniser():
    d = M / "zipformer-vi/sherpa-onnx-zipformer-vi-int8-2025-04-20"
    f = ("encoder-epoch-12-avg-8.int8.onnx", "decoder-epoch-12-avg-8.onnx", "joiner-epoch-12-avg-8.int8.onnx", "tokens.txt")
    return sherpa_onnx.OfflineRecognizer.from_transducer(*(str(d / x) for x in f), num_threads=4, decoding_method="modified_beam_search")


def tokens(rec, audio, sr):
    """[(text, start)] ; a token that starts a word begins with a space"""
    pad = np.zeros(int(sr * 0.3), np.float32)  # the model drops a first word that starts at sample 0
    s = rec.create_stream()
    s.accept_waveform(sr, np.concatenate([pad, audio, pad]))
    rec.decode_stream(s)
    return [(unicodedata.normalize("NFC", t.replace("\u2581", " ")).lower(), max(0.0, x - 0.3)) for t, x in zip(s.result.tokens, s.result.timestamps)]


def words(rec, audio, sr):
    out = []
    for tok, t in tokens(rec, audio, sr):
        if tok.startswith(" ") or not out:
            out.append([tok.strip(), t])
        else:
            out[-1][0] += tok
    return out


def bare(w):
    """Letters without tones or marks: a misheard tone still tells us where the word is."""
    return "".join(c for c in unicodedata.normalize("NFD", w.lower().replace("đ", "d")) if c.isalnum())


def misheard(rec, units, audio, sr, table):
    from qa import edit, norm_vi, respell
    return edit(norm_vi(" ".join(units)), norm_vi(" ".join(w for w, _ in respell(words(rec, audio, sr), table))))[0]


def word_times(rec, units, audio, sr):
    """(start, end) of each caption unit. Syllables the recogniser confirms are anchors; the others are spread evenly
    between them, which is fair because Vietnamese syllables are close to equal in length."""
    syl = [(bare(x), i) for i, u in enumerate(units) for x in re.sub(r"[^\w ]", " ", u).split()]
    heard = [(bare(w), t) for w, t in words(rec, audio, sr)]
    n, m = len(syl), len(heard)
    like = [[difflib.SequenceMatcher(None, a, b).ratio() for b, _ in heard] for a, _ in syl]
    best = np.zeros((n + 1, m + 1))
    for i in range(n):
        for j in range(m):
            best[i + 1, j + 1] = max(best[i, j + 1], best[i + 1, j], best[i, j] + like[i][j] - 0.3)
    i, j, at = n, m, {}
    while i and j:
        if best[i, j] == best[i - 1, j]: i -= 1
        elif best[i, j] == best[i, j - 1]: j -= 1
        else:
            i, j = i - 1, j - 1
            if like[i][j] >= 0.5: at[i] = heard[j][1]
    hop = int(sr * 0.01)
    db = 20 * np.log10(np.sqrt(np.mean(audio[:len(audio) // hop * hop].reshape(-1, hop) ** 2, 1)) + 1e-6)
    loud = np.flatnonzero(db > db.max() - 35)
    at[0], at[n] = loud[0] / 100, (loud[-1] + 1) / 100
    known, prev = [0], at[0]
    for k in sorted(at)[1:]:  # drop anchors that would squeeze the syllables before or after them
        if k == n or at[k] - prev >= 0.05 * (k - known[-1]) and at[n] - at[k] >= 0.12 * (n - k):  # it stamps a clipped last syllable at its end
            known.append(k)
            prev = at[k]
    start = np.interp(range(n + 1), known, [at[k] for k in known])
    first = [next(k for k, (_, o) in enumerate(syl) if o == u) for u in range(len(units))] + [n]
    out = []
    for a, b in zip(first, first[1:]):
        s0, e0 = start[a], start[b]
        k = int(s0 * 100) + 8
        quiet = np.flatnonzero(db[k:int(e0 * 100)] < db.max() - 35)  # a pause after the word is not part of it
        if len(quiet) > 8:
            e0 = (k + quiet[0]) / 100
        out.append((float(s0), float(e0)))
    print(f"vi timing: {len(known) - 2} of {n - 1} inner syllables confirmed", file=sys.stderr)
    return out
