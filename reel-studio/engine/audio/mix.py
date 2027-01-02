"""sfx.json + voice.wav -> voice/mix.wav. Every sound is synthesised here, so there is nothing to license.
event: {"type":"thud","at":{"cue":["l1","thud"],"offset":0} | 3.2,"gain":-6,"pitch":1.0,"dur":0.4}"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
V = Path(sys.argv[1]); SR = 48000; rs = np.random.default_rng(7)
words = json.loads((V / "voice/words.json").read_text()); norm = lambda s: re.sub(r"[^\w']|_", "", s.lower())
def when(a):
    if isinstance(a, (int, float)): return float(a)
    line, word = (a["cue"] + [0])[:2]; L = [w for w in words if w["line"] == line]
    if not L: sys.exit(f"sfx: no line {line}")
    if word == "end": return L[-1]["e"] + a.get("offset", 0)
    if isinstance(word, int): return L[word]["s"] + a.get("offset", 0)
    q, n = (word.split("#") + ["1"])[:2]; hit = [w for w in L if norm(w["w"]) == norm(q)]; named = [w for w in L if word in w.get("as", [])]
    if named: return named[0]["s"] + a.get("offset", 0)
    if len(hit) < int(n): sys.exit(f"sfx: '{word}' is not in {line}")
    return hit[int(n) - 1]["s"] + a.get("offset", 0)
T = lambda d: np.arange(int(d * SR)) / SR
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4); return np.fft.irfft(X, len(x))
noise = lambda d: rs.standard_normal(int(d * SR))
def fade(x, a=.002, r=.02):
    n, m = int(a * SR), int(r * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def ring(t, fs, ds, amps): return sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d, a in zip(fs, ds, amps))
def sweep(t, f0, f1, k): f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(2 * np.pi * np.cumsum(f) / SR)
def make(k, p, d):
    if k == "thud": t = T(d or .35); return sweep(t, 150 * p, 52 * p, 30) * np.exp(-t * 15) + .35 * band(noise(len(t) / SR), 80, 900 * p)[:len(t)] * np.exp(-t * 45)
    if k == "bounce": t = T(d or .3); return .55 * sweep(t, 240 * p, 120 * p, 40) * np.exp(-t * 22) + .4 * ring(t, [1480 * p, 2710 * p, 4120 * p], [26, 34, 48], [.6, .35, .2]) + .2 * band(noise(len(t) / SR), 900, 7000)[:len(t)] * np.exp(-t * 90)
    if k == "tick": t = T(d or .06); return band(noise(len(t) / SR), 1800 * p, 8000)[:len(t)] * np.exp(-t * 130) + .3 * np.sin(2 * np.pi * 2300 * p * t) * np.exp(-t * 110)
    if k == "pop": t = T(d or .12); return sweep(t, 320 * p, 880 * p, 45) * np.exp(-t * 38)
    if k == "ding": t = T(d or .9); return ring(t, [1046 * p, 2093 * p, 3140 * p, 5280 * p], [5, 7, 11, 16], [.6, .3, .15, .06])
    if k in ("whoosh", "slide"):
        D = d or (.45 if k == "whoosh" else .3); t = T(D); n = noise(D); env = np.sin(np.pi * (t / D) ** .7) ** 2; lo, hi = (250, 2600) if k == "whoosh" else (900, 5200); a, b = band(n, lo * p, hi * .4 * p), band(n, lo * 2 * p, hi * p); m = np.sin(np.pi * t / D); return (a * (1 - m) + b * m) * env
    if k == "crunch":
        D = d or .5; x = np.zeros(int(D * SR));
        for i in range(int(46 * D)): s = int(rs.uniform(0, D - .03) * SR); g = band(noise(.025), 600 * p, 6000) * np.exp(-T(.025) * 220); x[s:s + len(g)] += g * rs.uniform(.3, 1)
        return x
    if k == "click": t = T(d or .05); return ring(t, [3200 * p, 5100 * p], [160, 220], [.6, .4]) + .4 * band(noise(len(t) / SR), 2000, 9000)[:len(t)] * np.exp(-t * 300)
    if k == "lock": t = T(d or .28); return np.concatenate([make("click", .7 * p, .05), np.zeros(int(.03 * SR)), make("thud", 1.5 * p, .2)])
    if k == "rise": D = d or .6; t = T(D); return (.5 * np.sin(2 * np.pi * np.cumsum(180 * p * 2 ** (1.6 * t / D)) / SR) + .3 * band(noise(D), 500, 4000)) * (t / D) ** 2
    if k == "drain": D = d or .8; t = T(D); return .6 * np.sin(2 * np.pi * np.cumsum(420 * p * 2 ** (-1.5 * t / D)) / SR) * np.sin(np.pi * t / D) ** .5
    sys.exit(f"sfx: unknown type {k}; use thud bounce tick pop ding whoosh slide crunch click lock rise drain")
v, sr = sf.read(V / "voice/voice.wav"); assert sr == SR; v = v if v.ndim == 1 else v.mean(1)
dur = json.loads((V / "voice/timeline.json").read_text())["duration"]; n = int(round(dur * SR)); mix = np.zeros(n); m = min(n, len(v)); mix[:m] = v[:m]; fx = np.zeros(n + SR * 3)
for e in json.loads((V / "sfx.json").read_text())["events"]:
    x = fade(make(e["type"], e.get("pitch", 1), e.get("dur"))); x = x / (np.abs(x).max() + 1e-9) * 10 ** ((e.get("gain", -12)) / 20); i = max(0, int(when(e["at"]) * SR)); fx[i:i + len(x)] += x
env = np.convolve(np.abs(v[:m]), np.ones(2400) / 2400, "same"); duck = np.ones(n); duck[:m] = 1 - .35 * np.clip(env / .08, 0, 1)   # effects step back a little under speech
mix += fx[:n] * duck; raw = V / "voice/.mix.wav"; sf.write(raw, mix, SR, subtype="FLOAT")
def lufs(f, af="anull"): r = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(f), "-af", af + ",ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)[-1])
g = -14 - lufs(raw)[0]; af = ""
for _ in range(3): af = f"volume={g:.2f}dB,aresample=192000,alimiter=limit=0.84:attack=2:release=60:level=disabled,aresample=48000"; g += -14 - lufs(raw, af)[0]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-af", af, "-ar", "48000", "-ac", "2", str(V / "voice/mix.wav")], check=True); raw.unlink(); print("mix.wav  LUFS %.1f  peak %.1f dBTP" % lufs(V / "voice/mix.wav"))
