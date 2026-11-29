#!/usr/bin/env python3
"""Records the Afrikaans lesson lines of Curiosity Cove Learning with the free Afrikaans voice.

The voice is the open-source Mimic 3 voice "af_ZA google-nwu" (Mycroft AI), trained on the Afrikaans
recordings by North-West University and Google (openslr.org/32), licence CC BY-SA 4.0. It is the same
model the app runs on the device (learn/afvoice/af-voice.onnx), speaker 4 = "Voice 1" in the app, so a
recorded line and a line the device makes itself sound the same.

For every "af:…" line in learn/voice/lines.json (or in CC_VOICE_DIR/lines.json, e.g. games/lingo/voice for the
learning games) it makes <that folder>/<hash>.mp3 from the phoneme ids in
learn/afvoice/phon.json (run tools/make_af_voice_data.py first so new lines have ids). Which voice made
each recording is kept in learn/voice/made_by.json, so only lines without a recording from this voice
are recorded (use --all to record every Afrikaans line again). learn/voice/index.json is updated too.

Needs: pip install onnxruntime numpy, and ffmpeg.
Run:   python3 tools/make_af_recordings.py [--all]
"""
import json, os, re, shutil, subprocess, sys, tempfile, time, wave

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "learn")
VOICE_DIR, AFV_DIR = os.environ.get("CC_VOICE_DIR") or os.path.join(ROOT, "voice"), os.path.join(ROOT, "afvoice")
SPEAKER = 4                    # "Voice 1" in the app's Afrikaans voice settings
SCALES = [0.2, 1.1, 0.2]       # noise, length (1.1 = a little slower, so learners hear every sound), noise width;
                               # low noise was the clearest setting in a speech-recognition check (CER 0.148 vs 0.192 at 0.333)
TAG = "mimic3-af_ZA-google-nwu-4-n0.2"
ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"
GAP, EDGE = 0.25, 0.08         # seconds of silence between sentences, and before and after a line
TARGET_RMS, PEAK = 0.12, 0.9   # loudness of speech, matching the other recordings


def ids_of(s):
    return [[ALPHA.index(ch) for ch in part] for part in s.split(".") if part]


def word_line_ids(text, W):
    """Builds ids from the single-word ids in phon.json, like afvWordIds() in the app (None if a word is missing)."""
    toks = re.findall(r"[A-Za-zÀ-ÖØ-öø-ÿ'\-]+|[.,!?;:]", re.sub(r"[’‘`]", "'", text))
    chunks, cur = [], []

    def flush():
        if not cur:
            return
        if cur[-1][-1:] != [4]:
            cur[-1].append(4)
        ids = [1, 0]
        for w in cur:
            for p in w:
                ids += [p, 0]
            ids += [5, 0]
        ids.append(2)
        chunks.append(ids)
        cur.clear()
    for t in toks:
        if t in ".!?":
            if cur and cur[-1][-1:] != [4]:
                cur[-1].append(4)
            flush()
            continue
        if t in ",;:":
            if cur:
                cur[-1].append(3)
            continue
        k = t.strip("'-").lower()
        if not k:
            continue
        if k not in W:
            return None
        cur.append([ALPHA.index(ch) for ch in W[k].split(".")[0]])
    flush()
    return chunks or None


def main():
    redo_all = "--all" in sys.argv
    try:
        import numpy as np
        import onnxruntime as ort
    except ImportError as e:
        print("skipped (missing package):", e)
        return
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        print("skipped: ffmpeg is needed to make mp3 files")
        return
    lines = json.load(open(os.path.join(VOICE_DIR, "lines.json"), encoding="utf-8"))
    pj = json.load(open(os.path.join(AFV_DIR, "phon.json"), encoding="utf-8"))
    phon, pw = pj.get("l", {}), pj.get("w", {})
    sr = json.load(open(os.path.join(AFV_DIR, "voice-config.json"), encoding="utf-8"))["audio"]["sample_rate"]
    made_path = os.path.join(VOICE_DIR, "made_by.json")
    made = json.load(open(made_path, encoding="utf-8")) if os.path.exists(made_path) else {}
    so = ort.SessionOptions()
    so.intra_op_num_threads = max(1, os.cpu_count() or 1)
    sess = ort.InferenceSession(os.path.join(AFV_DIR, "af-voice.onnx"), so, providers=["CPUExecutionProvider"])

    def mp3(h):
        return os.path.join(VOICE_DIR, h + ".mp3")

    todo = [(h, t) for h, t in lines.items() if t.startswith("af:")
            and (redo_all or made.get(h) != TAG or not os.path.exists(mp3(h)))]
    start, done, missing = time.time(), 0, []
    tmp = tempfile.mkdtemp()
    try:
        for h, t in todo:
            chunks = ids_of(phon[h]) if h in phon else word_line_ids(t[3:], pw)
            if not chunks:
                missing.append(t)
                continue
            parts = []
            for ids in chunks:
                x = np.array([ids], dtype=np.int64)
                a = sess.run(None, {"input": x, "input_lengths": np.array([x.shape[1]], dtype=np.int64),
                                    "scales": np.array(SCALES, dtype=np.float32), "sid": np.array([SPEAKER], dtype=np.int64)})[0]
                parts.append(np.asarray(a, dtype=np.float32).reshape(-1))
                parts.append(np.zeros(int(sr * GAP), dtype=np.float32))
            if not parts:
                missing.append(t)
                continue
            edge = np.zeros(int(sr * EDGE), dtype=np.float32)
            a = np.concatenate([edge] + parts[:-1] + [edge])
            speech = a[np.abs(a) > 0.01]
            rms = float(np.sqrt((speech ** 2).mean())) if len(speech) else 0.0
            if rms > 0:
                a = a * min(TARGET_RMS / rms, PEAK / max(1e-6, float(np.abs(a).max())))
            wav = os.path.join(tmp, h + ".wav")
            with wave.open(wav, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
                w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes())
            r = subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", wav, "-ac", "1", "-ar", str(sr), "-b:a", "32k", mp3(h)])
            os.remove(wav)
            if r.returncode != 0 or not os.path.exists(mp3(h)):
                print("could not record:", t, file=sys.stderr)
                continue
            made[h] = TAG
            done += 1
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    for h in list(made):  # forget lines that are no longer used
        if h not in lines:
            del made[h]
    json.dump(made, open(made_path, "w", encoding="utf-8"), separators=(",", ":"), sort_keys=True)
    idx_path = os.path.join(VOICE_DIR, "index.json")
    idx = json.load(open(idx_path)) if os.path.exists(idx_path) else {}
    for h in lines:
        if os.path.exists(mp3(h)):
            idx[h] = 1
    json.dump({h: 1 for h in idx if h in lines}, open(idx_path, "w"), separators=(",", ":"))
    print(f"Afrikaans voice: recorded {done} lines in {time.time() - start:.0f} s"
          + (f"; {len(missing)} lines have no phonemes yet (run make_af_voice_data.py)" if missing else ""))


if __name__ == "__main__":
    main()
