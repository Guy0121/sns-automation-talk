"""切り分けた語りが文と合っているか（途中で切れていないか）を、語りごとの文字起こしで確かめる。prep のあとに。python3 voice/check_split.py [film-V ...]"""
import sys, json, difflib
sys.path.insert(0, str(__import__("pathlib").Path(__file__).resolve().parent)); import takes
sys.path.insert(0, str(takes.H.parent / "audio")); import ears
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4); bad = 0
for i in sys.argv[1:] or takes.ALL:
    b = takes.H.parent / "build" / i; s = json.loads((b / "spec.json").read_text()); x = ears.wav(b / "voice.wav", 16000)
    for q in s["phrases"]:
        import numpy as np
        y = np.concatenate([np.zeros(4800, np.float32), x[int(q["t0"] * 16000):int((q["t1"] + .05) * 16000)], np.zeros(8000, np.float32)]); g = "".join(k.text for k in m.transcribe(y, language="ja", beam_size=3)[0]); r = difflib.SequenceMatcher(None, takes.kana(q["text"]), takes.kana(g), autojunk=False).ratio()
        if r < .8: bad += 1; print(i, q["id"], round(r, 2), q["text"], "→", g, flush=True)
print("合わない語り", bad)
