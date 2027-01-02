#!/usr/bin/env python3
"""script.json -> voice.wav (48 kHz, -14 LUFS) + words.json (word-level timings).

python voice.py --script script.json --out dir [--provider kokoro|vieneu|piper-vi|elevenlabs] [--voice V] [--speed S]
Default provider: vieneu when the script says "lang": "vi", else kokoro.
"""
import argparse, base64, hashlib, json, os, re, subprocess, sys, zlib
from pathlib import Path
import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
SR, LUFS, PEAK_DB = 48000, -14.0, -1.0
CHAIN = ("highpass=f=75,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=2,"
         "highshelf=f=8500:g=1.5,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:knee=4,"
         "deesser=i=0.15")


# ---------- text ----------
def spoken(word, say):
    """What the engine should say for a caption word. `say` maps a word (punctuation stripped) to a respelling."""
    core = re.sub(r"^\W+|\W+$", "", word)
    if core and core in say:
        return word.replace(core, say[core])
    m = re.fullmatch(r"(\W*)\$([\d.,]*\d)([kKmMbB]?)(\W*)", word)  # engines read "$30" as "dollar thirty"
    if m:
        unit = {"k": " thousand", "m": " million", "b": " billion"}.get(m[3].lower(), "")
        return f"{m[1]}{m[2]}{unit} dollars{m[4]}"
    return word.replace("_", " ")


def plain(w):
    return re.sub(r"[\W_]", "", w.lower())


def caption_words(text):
    """Split on whitespace; a lone dash or ellipsis is glued to the word before it. "cục_pin" stays one caption word."""
    out = []
    for tok in text.split():
        if out and not re.search(r"\w", tok):
            out[-1] += " " + tok
        else:
            out.append(tok)
    return out


def align(ref_words, hyp):
    """For each char of `hyp`, the index of the ref word it belongs to (edit distance, spaces kept as anchors)."""
    ref = " ".join(ref_words)
    owner = [i for i, w in enumerate(ref_words) for _ in range(len(w) + 1)][: len(ref)]
    n, m = len(ref), len(hyp)
    d = np.zeros((n + 1, m + 1), np.int32)
    d[:, 0], d[0, :] = np.arange(n + 1) * 2, np.arange(m + 1) * 2
    sub = lambda a, b: 0 if a == b else (9 if " " in (a, b) else 3)
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d[i, j] = min(d[i-1, j-1] + sub(ref[i-1], hyp[j-1]), d[i-1, j] + 2, d[i, j-1] + 2)
    own, i, j = [None] * m, n, m
    while j:
        if i and d[i, j] == d[i-1, j-1] + sub(ref[i-1], hyp[j-1]):
            i, j = i - 1, j - 1
            own[j] = owner[i]
        elif i and d[i, j] == d[i-1, j] + 2:
            i -= 1
        else:
            j -= 1
    for j in range(m):  # inserted chars: start of a group joins the next word, the rest the previous
        if own[j] is None:
            nxt = next((o for o in own[j:] if o is not None), len(ref_words) - 1)
            own[j] = own[j-1] if j and hyp[j-1] != " " else nxt
    return own


def word_times(ref_words, hyp, starts, ends, total):
    own, spans = align(ref_words, hyp), [None] * len(ref_words)
    for ch, o, s, e in zip(hyp, own, starts, ends):
        if ch.isalnum():
            spans[o] = (min(spans[o][0], s), max(spans[o][1], e)) if spans[o] else (s, e)
    missing = [w for w, s in zip(ref_words, spans) if s is None]
    if missing:
        print(f"warning: no sound aligned to {missing}; timing interpolated", file=sys.stderr)
    for i, s in enumerate(spans):
        if s is None:
            a = spans[i-1][1] if i else 0.0
            spans[i] = (a, next((x[0] for x in spans[i+1:] if x), total))
    return [(float(a), float(b)) for a, b in spans]


# ---------- providers: line(text_words, say_words, line, prev, next, voice, speed) -> audio, sr, [(start, end)] ----------
class Kokoro:
    default_voice = "am_fenrir"
    LAG = 0.035  # its durations run behind the audible onset by about this much (measured with qa.py)

    def __init__(self):
        from kokoro_onnx import Kokoro as K
        d = Path(os.getenv("VOICE_MODELS", HERE / "models")) / "kokoro"
        self.k = K(str(d / "kokoro-v1.0.onnx"), str(d / "voices-v1.0.bin"))
        if not self.k.has_timings:
            sys.exit("This Kokoro export has no durations: use the model-files-v1.1 release (see fetch_models.sh)")

    def line(self, say_words, line, prev, nxt, voice, speed):
        lang = "en-gb" if voice[0] == "b" else "en-us"
        ph = self.k.tokenizer.phonemize
        # Speak the previous line too and cut it off: a cold start swallows small first words ("And", "To a").
        before, body = ph(prev or "Okay, listen.", lang), ph(" ".join(say_words), lang)
        if len(before) + len(body) > 480:
            before = ph("Okay, listen.", lang)
        audio, sr, t = self.k.create_timed(f"{before} {body}".strip(), voice, speed, lang, is_phonemes=True,
                                           sentence_pause=line.get("sentence_pause", 0.15), clause_pause=0.05)
        if before:
            n = len(t) - len(self.k.tokenizer.known(" ".join(body.split())))
            a = next(x.end for x in t[n-1::-1] if x.phoneme.isalnum()) - 0.02
            b = next(x.start for x in t[n:] if x.phoneme.isalnum())
            quiet = envelope_db(audio[int(a * sr):max(int(b * sr), int((a + 0.02) * sr))], sr)
            low = np.flatnonzero(quiet < quiet.min() + 3)  # last quiet moment: keeps all of the new line, none of the old
            cut = int(a * sr) + int(low[-1]) * int(0.005 * sr)
            audio, t = audio[cut:], [type(x)(x.phoneme, x.start - cut / sr, x.end - cut / sr) for x in t[n:]]
        times = word_times([ph(w, lang) for w in say_words], "".join(x.phoneme for x in t),
                           [max(0, x.start - self.LAG) for x in t],
                           [max(0, x.end - self.LAG) for x in t], len(audio) / sr)
        return audio, sr, times


class ElevenLabs:
    """Written from the official API reference (Jan 2027); not run against the live service.
    Responses are cached so a re-run of an unchanged line costs no credits."""
    default_voice = ""
    url = "https://api.elevenlabs.io/v1"

    def __init__(self):
        self.key = os.getenv("ELEVENLABS_API_KEY") or sys.exit("ELEVENLABS_API_KEY is not set")
        self.model = os.getenv("ELEVENLABS_MODEL", "eleven_multilingual_v2")
        self.cache = HERE / ".cache"

    def line(self, say_words, line, prev, nxt, voice, speed):
        import requests
        if not voice:
            sys.exit("ElevenLabs needs a voice_id in script 'voice' or --voice")
        text = " ".join(say_words)
        v3up = self.model.startswith(("eleven_v3", "eleven_v4"))
        ref = list(say_words)
        if v3up:  # v3/v4: audio tags, no speed setting; v4 is served by the dialogue endpoint
            if line.get("tag"):
                text, ref = f"{line['tag']} {text}", [line["tag"]] + ref
            if speed != 1:
                print("warning: eleven_v3/v4 dialogue has no speed setting; direct pace with tags", file=sys.stderr)
            path = "text-to-dialogue/with-timestamps"
            body = {"inputs": [{"text": text, "voice_id": voice}], "model_id": self.model,
                    "settings": {"stability": line.get("stability", 0.5), "similarity": 0.75},
                    "previous_text": prev[-100:] or None, "future_text": nxt[:100] or None}
        else:
            path = f"text-to-speech/{voice}/with-timestamps"
            body = {"text": text, "model_id": self.model, "previous_text": prev or None, "next_text": nxt or None,
                    "voice_settings": {"stability": line.get("stability", 0.4), "similarity_boost": 0.75,
                                       "style": 0.2, "use_speaker_boost": True, "speed": min(1.2, max(0.7, speed))}}
        f = self.cache / (hashlib.sha256(json.dumps([path, body], sort_keys=True).encode()).hexdigest() + ".json")
        if not f.exists():
            r = requests.post(f"{self.url}/{path}", params={"output_format": "pcm_24000"},
                              headers={"xi-api-key": self.key}, json=body, timeout=180)
            if not r.ok:
                sys.exit(f"ElevenLabs HTTP {r.status_code}: {r.text[:400]}")
            self.cache.mkdir(exist_ok=True)
            f.write_text(r.text)
        data = json.loads(f.read_text())
        al = data.get("alignment") or sys.exit("ElevenLabs returned no alignment")
        audio = np.frombuffer(base64.b64decode(data["audio_base64"]), "<i2").astype(np.float32) / 32768
        times = word_times(ref, "".join(al["characters"]), al["character_start_times_seconds"],
                           al["character_end_times_seconds"], len(audio) / 24000)
        return audio, 24000, times[len(ref) - len(say_words):]


class Vietnamese:
    """Base for engines that return sound only: word times come from a Vietnamese recogniser, matched to the known text."""
    takes, heard = 1, {}

    def __init__(self):
        from vietnamese import recogniser
        self.rec = recogniser()

    def line(self, say_words, line, prev, nxt, voice, speed):
        from vietnamese import misheard, word_times
        ends = [i + 1 for i, w in enumerate(say_words[:-1]) if w[-1] in ".?!"]
        if ends and line.get("sentence_pause"):  # the voice can run two sentences together: record each alone, join with the asked silence
            audio, times = [], []
            for a, b in zip([0] + ends, ends + [len(say_words)]):
                part, sr, tt = self.line(say_words[a:b], {}, prev, nxt, voice, speed)
                part, tt = trim(part, sr, tt)[:2]
                if a:
                    audio.append(np.zeros(int(max(0, line["sentence_pause"] - .09) * sr), part.dtype))  # .09: what trim leaves at the two edges
                at = sum(map(len, audio)) / sr
                audio.append(part)
                times += [(x + at, y + at) for x, y in tt]
            return np.concatenate(audio), sr, times
        best = None
        for take in range(self.takes):  # sampling differs per take: keep the one the recogniser understands best, tones included
            np.random.seed(zlib.crc32(f"{voice}|{say_words}|{take}".encode()))  # same words, same recording
            audio, sr = self.say(" ".join(say_words), voice, speed)
            if self.stretch and speed != 1:
                audio = tempo(audio, sr, speed)
            bad = misheard(self.rec, say_words, audio, sr, self.heard)
            if best is None or bad < best[0]:
                best = bad, audio
            if not bad:
                break
        return best[1], sr, word_times(self.rec, say_words, best[1], sr)


class VieNeu(Vietnamese):
    """VieNeu-TTS v3 Turbo (Apache 2.0, 48 kHz, 25 built-in voices). `pip install -r requirements-vi.txt`; weights download once."""
    default_voice, stretch, takes = "Trúc Ly", True, 5

    def __init__(self):
        super().__init__()
        from vieneu import Vieneu
        self.v = Vieneu()

    def say(self, text, voice, speed):
        return np.asarray(self.v.infer(text, voice=voice), np.float32).reshape(-1), 48000


class PiperVi(Vietnamese):
    """Small offline draft voice (vais1000, CC BY 4.0: credit it). For timing tests, not for publishing."""
    default_voice, stretch = "vais1000", False

    def __init__(self):
        super().__init__()
        import sherpa_onnx as so
        from kokoro_onnx.tokenizer import Tokenizer
        self.so, self.ph = so, Tokenizer().phonemize
        d = Path(os.getenv("VOICE_MODELS", HERE / "models")) / "piper-vi/vits-piper-vi_VN-vais1000-medium"
        vits = so.OfflineTtsVitsModelConfig(model=str(d / "vi_VN-vais1000-medium.onnx"), tokens=str(d / "tokens.txt"), data_dir=str(d / "espeak-ng-data"))
        self.t = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(vits=vits, num_threads=4)))

    def say(self, text, voice, speed):
        g = self.so.GenerationConfig()
        g.speed, g.phoneme_codepoints = speed, [[ord(c) for c in self.ph(text, "vi")]]
        r = self.t.generate(text, g)
        return np.asarray(r.samples, np.float32), r.sample_rate


PROVIDERS = {"kokoro": Kokoro, "vieneu": VieNeu, "piper-vi": PiperVi, "elevenlabs": ElevenLabs}


# ---------- audio ----------
def envelope_db(a, sr, hop=0.005):
    h = int(sr * hop)
    a = np.pad(a, (0, -len(a) % h)).reshape(-1, h)
    return 20 * np.log10(np.sqrt((a ** 2).mean(1)) + 1e-9)


def trim(audio, sr, times, lead=0.03, tail=0.06):
    """Cut edge silence so pause_after is the real gap between lines."""
    env = envelope_db(audio, sr)
    loud = np.flatnonzero(env > env.max() - 42)
    a = max(0, int((loud[0] * 0.005 - lead) * sr))
    b = min(len(audio), int(((loud[-1] + 1) * 0.005 + tail) * sr))
    out, n = audio[a:b].copy(), int(0.005 * sr)
    out[:n] *= np.linspace(0, 1, n)
    out[-n:] *= np.linspace(1, 0, n)
    dur = (b - a) / sr
    return out, [(min(max(s - a / sr, 0), dur), min(max(e - a / sr, 0), dur)) for s, e in times]


def tempo(a, sr, k):
    """Faster or slower at the same pitch."""
    p = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-af", f"atempo={k}", "-f", "f32le", "-"],
                       input=np.asarray(a, np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()


def ffmpeg(*args):
    p = subprocess.run(["ffmpeg", "-hide_banner", "-nostdin", "-y", *args], capture_output=True, text=True)
    if p.returncode:
        sys.exit("ffmpeg failed:\n" + p.stderr[-1500:])
    return p.stderr


def loudness(path):
    log = ffmpeg("-i", str(path), "-af", "ebur128=peak=true", "-f", "null", "-").rsplit("Summary:", 1)[1]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", log)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", log)[1])


def master(src, dst):
    """EQ + compression, then gain into a 4x-oversampled limiter, corrected until loudness lands."""
    eq = dst.with_suffix(".eq.wav")
    ffmpeg("-i", str(src), "-af", f"aresample={SR},{CHAIN}", "-c:a", "pcm_f32le", str(eq))
    gain, ceiling = LUFS - loudness(eq)[0], PEAK_DB - 0.4
    for _ in range(6):
        ffmpeg("-i", str(eq), "-af", f"volume={gain:.2f}dB,aresample={SR*4},alimiter=limit={10**(ceiling/20):.4f}"
               f":attack=3:release=60:level=0:latency=1,aresample={SR}", "-ac", "1", "-c:a", "pcm_s16le", str(dst))
        lufs, peak = loudness(dst)
        if abs(lufs - LUFS) <= 0.1 and peak <= PEAK_DB:
            break
        gain += LUFS - lufs
        ceiling -= max(0, peak - PEAK_DB)
    eq.unlink()
    if abs(lufs - LUFS) > 0.5 or peak > PEAK_DB:
        sys.exit(f"mastering missed target: {lufs} LUFS, {peak} dBTP")
    return lufs, peak


def render(script, out, provider=None):
    provider = provider or ("vieneu" if script.get("lang") == "vi" else "kokoro")
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    eng, lines = PROVIDERS[provider](), [l for l in script["lines"] if l["text"].strip()]
    if not lines:
        sys.exit("script has no lines")
    eng.heard = script.get("heard", {})
    voice, say = script.get("voice") or eng.default_voice, script.get("say", {})
    parts, words, t = [], [], 0.0
    for i, l in enumerate(lines):
        cap = caption_words(l["text"])
        prev, nxt = (" ".join(spoken(w, say) for x in s for w in caption_words(x["text"])) for s in (lines[max(0, i-1):i], lines[i+1:i+2]))
        audio, sr, times = eng.line([spoken(w, say) for w in cap], l, prev, nxt, voice,
                                    l.get("speed", script.get("speed", 1.0 if script.get("lang") == "vi" else 1.25)))
        audio, times = trim(audio, sr, times)
        new = [{"w": w.replace("_", " "), "s": round(t + s, 3), "e": round(t + e, 3), "line": l["id"]} for w, (s, e) in zip(cap, times)]
        for name, target in l.get("cue", {}).items():  # other names for a word, so translated reels reuse scenes
            q, _, n = target.partition("#")
            hit = [w for w in new if plain(w["w"]) == plain(q)]
            if len(hit) < int(n or 1):
                sys.exit(f"{l['id']}: cue {name} points at '{target}', which is not in the line")
            hit[int(n or 1) - 1].setdefault("as", []).append(name)
        words += new
        gap = np.zeros(int(sr * (l.get("pause_after", 0.15) if i < len(lines) - 1 else 0.25)), np.float32)
        parts += [audio, gap]
        t += (len(audio) + len(gap)) / sr
    raw = out / "voice.raw.wav"
    sf.write(raw, np.concatenate(parts), sr, subtype="FLOAT")
    lufs, peak = master(raw, out / "voice.wav")
    raw.unlink()
    (out / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1))
    return {"provider": provider, "voice": voice, "seconds": round(t, 2), "words": len(words),
            "wpm": round(len(words) / t * 60), "lufs": lufs, "true_peak": peak}


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--script", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--provider", choices=PROVIDERS)
    ap.add_argument("--voice")
    ap.add_argument("--speed", type=float)
    a = ap.parse_args()
    s = json.loads(Path(a.script).read_text())
    s.update({k: v for k in ("voice", "speed") if (v := getattr(a, k))})
    print(json.dumps(render(s, a.out, a.provider)))
