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
import voice


class Fake(voice.Vietnamese):
    """0.05 s of silence, a tone of 0.2 s per word, 0.05 s of silence"""
    stretch = False
    def __init__(self): self.rec = None
    def say(self, text, v, speed):
        n = len(text.split()); k = np.arange(int(sr * (.2 * n + .1))) / sr
        return np.where((k > .05) & (k < .05 + .2 * n), np.sin(k * 1500), 0).astype(np.float32), sr


vi.misheard = lambda *_: 0
vi.word_times = lambda rec, w, a, r: [(.05 + .2 * i, .25 + .2 * i) for i in range(len(w))]
say = ["tách", "ra.", "Mỗi", "lá."]
out, _, span = Fake().line(say, {"sentence_pause": .4}, None, None, "", 1)
env = np.abs(out) > .01
gap = np.diff(np.flatnonzero(env)).max() / sr
assert abs(gap - .4) < .03 and len(span) == 4 and abs(span[2][0] - span[1][1] - .4) < .03, (gap, span)  # real silence, and the words know it
assert abs(len(Fake().line(say, {}, None, None, "", 1)[0]) / sr - .9) < .01  # not asked: one recording
print("ok")
