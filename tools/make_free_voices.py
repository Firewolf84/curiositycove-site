#!/usr/bin/env python3
"""Records the read-aloud lines of Curiosity Cove Learning (learn/voice/) with free, open-source voices.

Voices (see VOICES):
  * English and the language lessons in Spanish, French, Portuguese and Mandarin: Kokoro-82M v1.0
    (hexgrad, Apache 2.0). English, Spanish, French and Portuguese run with kokoro-onnx (eSpeak NG phonemes);
    Mandarin runs with sherpa-onnx, which has Kokoro's Chinese lexicon. Text is first made speakable by
    tools/tts_text.py.
  * Afrikaans: the free Mimic 3 voice, recorded by tools/make_af_recordings.py (this script skips "af:" lines).
learn/voice/made_by.json records which voice made each recording; a line is recorded when it has no
recording from its language's current voice, so changing a voice in VOICES re-records just that language.

Run (needs: pip install kokoro-onnx sherpa-onnx numpy, and ffmpeg):
  python3 tools/make_free_voices.py [--lang en,es] [--minutes 40] [--shard K/N] [--out DIR] [--all]
      [--kokoro-dir DIR] [--kokoro-voices voices-v1.0.bin]
  python3 tools/make_free_voices.py --merge DIR      (copy the recordings and made_by parts from DIR into learn/voice)
The daily robot runs it with --only-missing (new lines only); .github/workflows/voice-redo.yml re-records
everything that isn't from the current voices, in parallel parts (run it after changing VOICES).
--kokoro-dir is the sherpa-onnx "kokoro-multi-lang-v1_0" folder (model.onnx, lexicons, dict); --kokoro-voices
is kokoro-onnx's voices-v1.0.bin. Without them both are downloaded from GitHub releases into ~/.cache.
With --out, recordings go to DIR (plus DIR/made_by.<K>.json) instead of learn/voice, for parallel runs.
"""
import argparse, glob, json, os, shutil, subprocess, sys, time, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts_text import normalize  # noqa: E402

ROOT = os.environ.get("CC_VOICE_DIR") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "learn", "voice")
# language: (engine, voice, language, speed). Spanish and Portuguese are a little slower, so learners hear every sound
# (slower French and Mandarin were less clear in a speech-recognition check). Whisper character error rates on
# lesson lines: en 0.016 (bf_emma), es 0.017, fr 0.111, pt 0.062 (Brazilian accent; the only free European
# Portuguese voice scored 0.40), zh 0.190 (same as the old recordings).
VOICES = {
    "en": ("kokoro-onnx", "af_bella", "en-us", 1.0),  # Miss Emma's voice from 18 Dec 2026 (chosen by the user; was bf_emma)
    "es": ("kokoro-onnx", "ef_dora", "es", 0.9),
    "fr": ("kokoro-onnx", "ff_siwis", "fr-fr", 1.0),
    "pt": ("kokoro-onnx", "pf_dora", "pt-br", 0.9),
    "zh": ("sherpa-kokoro", "zf_xiaoxiao", "zh", 1.0),
}
ZH_SID = {"zf_xiaobei": 45, "zf_xiaoni": 46, "zf_xiaoxiao": 47, "zf_xiaoyi": 48}
VOICES_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"
PKG_URL = "https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_0.tar.bz2"
TARGET_RMS, PEAK, EDGE = 0.12, 0.9, 0.08


def lang_of(text):
    if len(text) > 3 and text[2] == ":" and text[:2] in ("af", "es", "fr", "zh", "pt"):
        return text[:2], text[3:]
    return "en", text


def tag_of(lang):
    e, v, l, s = VOICES[lang]
    return f"kokoro-v1.0:{v}:{l}:{s}"


def fetch(url, dest):
    if not os.path.exists(dest):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        print("downloading", url)
        urllib.request.urlretrieve(url, dest + ".part")
        os.replace(dest + ".part", dest)
    return dest


def speakable(text, lang):
    t = normalize(text, lang)
    if lang == "fr" and t:  # short French phrases read more clearly as a sentence
        t = t[0].upper() + t[1:]
        if t[-1] not in ".!?": t += "."
    return t


def merge(src):
    made_path = os.path.join(ROOT, "made_by.json")
    made = json.load(open(made_path, encoding="utf-8")) if os.path.exists(made_path) else {}
    n = 0
    for f in glob.glob(os.path.join(src, "**", "*.mp3"), recursive=True):
        shutil.copyfile(f, os.path.join(ROOT, os.path.basename(f))); n += 1
    for f in glob.glob(os.path.join(src, "**", "made_by.*.json"), recursive=True):
        made.update(json.load(open(f, encoding="utf-8")))
    lines = json.load(open(os.path.join(ROOT, "lines.json"), encoding="utf-8"))
    made = {h: v for h, v in made.items() if h in lines}
    json.dump(made, open(made_path, "w", encoding="utf-8"), separators=(",", ":"), sort_keys=True)
    have = {h: 1 for h in lines if os.path.exists(os.path.join(ROOT, h + ".mp3"))}
    json.dump(have, open(os.path.join(ROOT, "index.json"), "w"), separators=(",", ":"))
    print(f"merged {n} recordings; {len(have)}/{len(lines)} lines have a voice")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", default=",".join(VOICES))
    ap.add_argument("--minutes", type=float, default=40)
    ap.add_argument("--shard", default="0/1")
    ap.add_argument("--out")
    ap.add_argument("--all", action="store_true")
    ap.add_argument("--only-missing", action="store_true", help="record only lines that have no recording at all")
    ap.add_argument("--merge")
    ap.add_argument("--kokoro-dir")
    ap.add_argument("--kokoro-voices")
    a = ap.parse_args()
    if a.merge:
        return merge(a.merge)
    import numpy as np
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        sys.exit("ffmpeg is needed")
    cache = os.path.expanduser("~/.cache/curiositycove-voices")
    pkg = a.kokoro_dir
    if not pkg:
        pkg = os.path.join(cache, "kokoro-multi-lang-v1_0")
        if not os.path.exists(os.path.join(pkg, "model.onnx")):
            tb = fetch(PKG_URL, os.path.join(cache, "kokoro.tar.bz2"))
            subprocess.run(["tar", "-xjf", tb, "-C", cache], check=True)
            os.remove(tb)
    pkg = pkg.rstrip("/") + "/"
    voices = a.kokoro_voices or fetch(VOICES_URL, os.path.join(cache, "voices-v1.0.bin"))
    threads = max(1, os.cpu_count() or 1)
    engines = {}

    def say_it(lang, text):
        eng, voice, el, speed = VOICES[lang]
        if eng == "kokoro-onnx":
            if eng not in engines:
                from kokoro_onnx import Kokoro
                engines[eng] = Kokoro(pkg + "model.onnx", voices)
            audio, sr = engines[eng].create(text, voice=voice, speed=speed, lang=el)
            return np.asarray(audio, dtype=np.float32).reshape(-1), sr
        if eng not in engines:
            import sherpa_onnx
            km = sherpa_onnx.OfflineTtsKokoroModelConfig(model=pkg + "model.onnx", voices=pkg + "voices.bin", tokens=pkg + "tokens.txt",
                                                         data_dir=pkg + "espeak-ng-data", dict_dir=pkg + "dict", lexicon=pkg + "lexicon-zh.txt", lang=el)
            engines[eng] = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
                model=sherpa_onnx.OfflineTtsModelConfig(kokoro=km, num_threads=threads),
                rule_fsts=",".join(pkg + f for f in ("date-zh.fst", "number-zh.fst", "phone-zh.fst")), max_num_sentences=1))
        g = engines[eng].generate(text, sid=ZH_SID[voice], speed=speed)
        return np.asarray(g.samples, dtype=np.float32), g.sample_rate
    k, n = (int(x) for x in a.shard.split("/"))
    langs = [x for x in a.lang.split(",") if x in VOICES]
    lines = json.load(open(os.path.join(ROOT, "lines.json"), encoding="utf-8"))
    made_path = os.path.join(ROOT, "made_by.json")
    made = json.load(open(made_path, encoding="utf-8")) if os.path.exists(made_path) else {}
    out = a.out or ROOT
    os.makedirs(out, exist_ok=True)
    todo = []
    for h, t in lines.items():
        lang, say = lang_of(t)
        if a.only_missing and os.path.exists(os.path.join(ROOT, h + ".mp3")):
            continue
        if lang in langs and int(h, 16) % n == k and (a.all or made.get(h) != tag_of(lang)):
            todo.append((h, lang, say))
    # language lessons first, then the lines in tools/voice_first.json (whole lessons, one after another; made by tools/lessons/voicefirst.py)
    first_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "voice_first.json")
    rank = {h: i for i, h in enumerate(json.load(open(first_path, encoding="utf-8")))} if os.path.exists(first_path) else {}
    todo.sort(key=lambda x: (x[1] == "en", rank.get(x[0], len(rank))))
    start, done, failed, new = time.time(), 0, 0, {}
    for h, lang, say in todo:
        if time.time() - start > a.minutes * 60:
            break
        text = speakable(say, lang)
        try:
            audio, sr = say_it(lang, text)
            if not sr or len(audio) < sr * 0.15:
                raise RuntimeError("empty audio")
        except Exception as e:
            failed += 1
            print("could not record:", say[:80], "-", e, file=sys.stderr)
            continue
        edge = np.zeros(int(sr * EDGE), dtype=np.float32)
        audio = np.concatenate([edge, audio, edge])
        speech = audio[np.abs(audio) > 0.01]
        rms = float(np.sqrt((speech ** 2).mean())) if len(speech) else 0.0
        if rms > 0:
            audio = audio * min(TARGET_RMS / rms, PEAK / max(1e-6, float(np.abs(audio).max())))
        r = subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-",
                            "-ac", "1", "-ar", "24000", "-b:a", "32k", os.path.join(out, h + ".mp3")], input=audio.tobytes())
        if r.returncode != 0:
            failed += 1
            continue
        new[h] = tag_of(lang)
        done += 1
    left = len(todo) - done - failed
    if a.out:
        json.dump(new, open(os.path.join(out, f"made_by.{k}.json"), "w", encoding="utf-8"), separators=(",", ":"))
    else:
        made.update(new)
        made = {h: v for h, v in made.items() if h in lines}
        json.dump(made, open(made_path, "w", encoding="utf-8"), separators=(",", ":"), sort_keys=True)
        have = {h: 1 for h in lines if os.path.exists(os.path.join(ROOT, h + ".mp3"))}
        json.dump(have, open(os.path.join(ROOT, "index.json"), "w"), separators=(",", ":"))
    print(f"free voices: recorded {done}, failed {failed}, {left} left for the next run ({time.time() - start:.0f} s)")


if __name__ == "__main__":
    main()
