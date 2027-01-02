"""python test_voice.py : text mapping and the ElevenLabs adapter, with the network faked."""
import base64, os, tempfile
from pathlib import Path
import numpy as np, requests
import voice as V

assert V.caption_words("No — wait … go!") == ["No —", "wait …", "go!"]
assert V.spoken("$0,", {}) == "0 dollars," and V.spoken("$3M.", {}) == "3 million dollars."
assert V.spoken("CLAUDE.md,", {"CLAUDE.md": "claude dot M D"}) == "claude dot M D,"

calls = []
class R:
    ok = True
    def __init__(s, text):
        al = {"characters": list(text), "character_start_times_seconds": [i * .05 for i in range(len(text))],
              "character_end_times_seconds": [(i + 1) * .05 for i in range(len(text))]}
        import json
        s.text = json.dumps({"audio_base64": base64.b64encode((np.sin(np.arange(int(len(text) * 1200)) / 20) * 9000).astype("<i2").tobytes()).decode(), "alignment": al})
def post(url, params, headers, json, timeout):
    calls.append((url, json))
    return R(json["inputs"][0]["text"] if "inputs" in json else json["text"])
requests.post = post
os.environ["ELEVENLABS_API_KEY"] = "fake"
for model, tag in (("eleven_multilingual_v2", 0), ("eleven_v4", 10)):
    os.environ["ELEVENLABS_MODEL"] = model
    with tempfile.TemporaryDirectory() as t:
        e = V.ElevenLabs(); e.cache = Path(t)
        line = {"text": "It costs $5, today.", "tag": "[excited]"}
        say = [V.spoken(w, {}) for w in V.caption_words(line["text"])]
        for _ in range(2):  # second call must come from the cache
            a, sr, tm = e.line(say, line, "Before.", "After.", "VOICE", 1.1)
    assert sr == 24000 and len(tm) == 4, tm
    assert np.allclose([x[0] for x in tm], [(c + tag) * .05 for c in (0, 3, 9, 20)], atol=1e-6), tm
assert len(calls) == 2 and calls[0][0].endswith("/text-to-speech/VOICE/with-timestamps") and calls[1][0].endswith("/text-to-dialogue/with-timestamps")
print("ok")
