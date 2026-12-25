"""本番の声。
  python3 voice/takes.py req <request_id> [film-V ...] > voice/req-030-takes.json   配役（narr/cast.py）と台本（narr/films.py）から依頼を作る
  python3 voice/takes.py check [film-V ...]        voice/takes/ の声を文字に起こして台本と比べる → voice/takes/check.json"""
import os; os.environ.setdefault("HF_HUB_DISABLE_XET", "1")  # この環境では xet の配信元が塞がれている
import sys, json, re, math, unicodedata
from pathlib import Path
H = Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent)); T = H / "takes"
from narr.films import FILMS
from narr.cast import CAST
from narr.act import ACT
ALL = [f"{f}-{v}" for f in CAST for v in "ABC"]
PACE = lambda rate: "fast-paced, no long pauses" if rate >= 7 else "steady moving pace, short pauses" if rate >= 6 else "calm but not slow"   # 指示が無いと 1 秒 5 文字ほどまで遅くなり、映像が間延びする（2026-12-25 の P01）
def req(rid, ids):
    out = []
    for i in ids or ALL:
        f, v = i[:-2], i[-1]; c = CAST[f][v]; act = ACT[f][v]; L = FILMS[f]["lines"]; say = c.get("say", {})
        out.append(dict(id=i, voice=c["voice"], style=f"{c['style']}; {PACE(c['rate'])}", est=math.ceil(sum(len(re.sub(r"<[^>]*>", "", say.get(k, t))) for k, t, _ in L) / c["rate"] + .5 * len(L)), lines=[dict(text=say.get(k, t), **({"style": act[k]} if k in act else {})) for k, t, _ in L]))
    return dict(mode="speak", request_id=rid, format="flac", clips=out)
def norm(s):
    s = unicodedata.normalize("NFKC", re.sub(r"<[^>]*>", "", s)); return re.sub(r"[\W_ー]", "", s)
def kana(s):
    import pykakasi; return "".join(x["hira"] for x in kana.k.convert(norm(s))) if hasattr(kana, "k") else (setattr(kana, "k", pykakasi.kakasi()), kana(s))[1]
def check(ids):
    import difflib; sys.path.insert(0, str(H.parent / "audio")); import ears
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4); p = T / "check.json"; R = json.loads(p.read_text()) if p.exists() else {}
    for i in ids or [x for x in ALL if (T / f"{x}.flac").exists() and x not in R]:
        want = "".join(t for _, t, _ in FILMS[i[:-2]]["lines"]); seg, info = m.transcribe(ears.wav(T / f"{i}.flac", 16000), language="ja", beam_size=3); got = "".join(s.text for s in seg)
        a, b = kana(want), kana(got); d = difflib.SequenceMatcher(None, a, b, autojunk=False); R[i] = dict(match=round(d.ratio(), 3), sec=round(info.duration, 2), heard=got); print(i, R[i]["match"], R[i]["sec"], "" if R[i]["match"] > .93 else f"\n   台本 {want}\n   聞え {got}", flush=True)
        p.write_text(json.dumps(R, ensure_ascii=False, indent=0))
if __name__ == "__main__":
    c, a = sys.argv[1], sys.argv[2:]
    if c == "req": print(json.dumps(req(a[0], a[1:]), ensure_ascii=False, indent=0))
    else: check(a)
