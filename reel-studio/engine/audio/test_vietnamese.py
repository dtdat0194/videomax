"""python test_vietnamese.py : timing and spelling rules, with the recogniser faked."""
import numpy as np
import qa, vietnamese as vi

sr, t = 16000, np.arange(16000) / 16000
audio = np.where((t > .1) & (t < .9), np.sin(t * 1500), 0).astype(np.float32)  # one second, voiced 0.1-0.9
heard = lambda *x: setattr(vi, "words", lambda *_: [list(w) for w in x])

heard(("nghe", .1), ("c\u00e1i", .4), ("b\u1ecbch", .9))  # the last syllable is stamped where its sound stops
span = vi.word_times(None, ["nghe", "c\u00e1i", "b\u1ecbch."], audio, sr)
assert all(e > s for s, e in span) and all(b[0] >= a[1] - 1e-3 for a, b in zip(span, span[1:])), span
assert span[2][1] - span[2][0] >= .1, span

heard(("oxyt", .2), ("n\u00e0y", .5))
table = {"oxyt": "\u00f4 x\u00edt"}
assert vi.misheard(None, ["\u00f4 x\u00edt", "n\u00e0y"], audio, sr, table) == 0
assert vi.misheard(None, ["\u00f4 x\u00edt", "n\u1ea3y"], audio, sr, table) == 1  # a wrong tone is an error
assert qa.respell([("b\u1ecbt", 1)], {}) == [("b\u1ecbt", 1)]
assert qa.norm_vi("chồng chống giờ") == qa.norm_vi("trồng trống dờ") and qa.norm_vi("nảy") != qa.norm_vi("này")
print("ok")
