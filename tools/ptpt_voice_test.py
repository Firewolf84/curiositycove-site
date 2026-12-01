#!/usr/bin/env python3
"""Compare the European Portuguese Kokoro voice (tts_eu_pt, logus2k) with the current Brazilian pf_dora recordings.

Runs in CI (the sandbox can't reach Hugging Face). For a sample of Portuguese lesson lines it:
  1. synthesises each line with tts_eu_pt,
  2. transcribes both the new audio and the existing recording with faster-whisper (language pt),
  3. reports the character error rate (CER) of each against the text.
Writes ptpt-test/ (samples as MP3, report.json, report.md)."""
import json, os, random, re, subprocess, sys, unicodedata

OUT = "ptpt-test"; os.makedirs(OUT, exist_ok=True)
L = json.load(open("learn/voice/lines.json"))
pt = [(k, v[3:]) for k, v in L.items() if v.startswith("pt:") and len(v) > 8]
random.Random(7).shuffle(pt); pt = pt[: int(os.environ.get("N", "60"))]


def norm(t):
    t = unicodedata.normalize("NFC", t.lower())
    t = re.sub(r"[^\w\s]", " ", t); return re.sub(r"\s+", " ", t).strip()


def cer(ref, hyp):
    a, b = norm(ref), norm(hyp)
    d = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, cb in enumerate(b, 1):
            cur = d[j]; d[j] = min(d[j] + 1, d[j - 1] + 1, prev + (ca != cb)); prev = cur
    return d[len(b)] / max(1, len(a))


from tts_eu_pt import TTS
import soundfile as sf
tts = TTS()
from faster_whisper import WhisperModel
wm = WhisperModel(os.environ.get("WHISPER", "small"), device="cpu", compute_type="int8")


def hear(path):
    segs, _ = wm.transcribe(path, language="pt", beam_size=5)
    return " ".join(s.text for s in segs)


rows = []
for k, text in pt:
    wav = os.path.join(OUT, k + "-ptpt.wav")
    try:
        sf.write(wav, tts.say(text), 24000)
    except Exception as e:
        rows.append({"id": k, "text": text, "error": str(e)}); continue
    mp3 = wav[:-4] + ".mp3"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-ac", "1", "-b:a", "32k", mp3], check=True); os.remove(wav)
    old = f"learn/voice/{k}.mp3"
    h_new = hear(mp3); h_old = hear(old) if os.path.exists(old) else ""
    rows.append({"id": k, "text": text, "new": h_new, "old": h_old, "cer_new": round(cer(text, h_new), 3), "cer_old": round(cer(text, h_old), 3) if h_old else None})
    print(k, rows[-1]["cer_new"], rows[-1]["cer_old"], text, "|", h_new, flush=True)

ok = [r for r in rows if "cer_new" in r]
mean = lambda xs: round(sum(xs) / max(1, len(xs)), 3)
summary = {"lines": len(rows), "errors": len(rows) - len(ok), "cer_new_ptpt": mean([r["cer_new"] for r in ok]),
           "cer_old_pf_dora": mean([r["cer_old"] for r in ok if r["cer_old"] is not None])}
json.dump({"summary": summary, "rows": rows}, open(os.path.join(OUT, "report.json"), "w"), ensure_ascii=False, indent=1)
with open(os.path.join(OUT, "report.md"), "w") as f:
    f.write(f"# pt-PT voice test\n\n{json.dumps(summary)}\n\n| id | text | CER new | CER old | heard (new) |\n|---|---|---|---|---|\n")
    for r in ok: f.write(f"| {r['id']} | {r['text']} | {r['cer_new']} | {r['cer_old']} | {r['new']} |\n")
print("SUMMARY", json.dumps(summary))
