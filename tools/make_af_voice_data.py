#!/usr/bin/env python3
"""Prepares the pronunciations for the free on-device Afrikaans voice in the learning app (learn/afvoice/).

The app can read Afrikaans with an open voice model that runs on the device itself (Mimic 3 "af_ZA
google-nwu" voice by Mycroft AI, trained on the Google / North-West University Afrikaans recordings,
CC BY-SA 4.0). The model needs phonemes, so this script turns every Afrikaans line in
learn/voice/lines.json ("af:…"), and in games/*/voice/lines.json, into the voice's phoneme ids and writes learn/afvoice/phon.json:
  {"v": 1, "l": {hash: ids}, "w": {word: ids}}
  * "l": ids for each whole line, split into parts at full stops (the app pauses 250 ms between parts)
  * "w": ids for each single word, used for any Afrikaans text that isn't in lines.json yet
Ids are written one character each (see ALPHA), parts joined with ".".

The steps match mimic3_tts: append ".", eSpeak NG (voice "af") with clause breaks kept, split words on
"#", graphemes, split at major breaks, then phonemes2ids with the voice's settings.

Needs: eSpeak NG (apt-get install espeak-ng) and pip install phonemes2ids espeak-phonemizer gruut-ipa
Run:   python3 tools/make_af_voice_data.py
"""
import glob, json, os, re, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "learn")
VDIR = os.path.join(ROOT, "afvoice")
ALPHA = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_"
WORD_RE = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿ'\-]+")
# Lines the app says that are not lesson content (the test sentence in Grown-ups corner > Afrikaans voice)
EXTRA = ["Goeie môre! Ek is jou Afrikaanse stem. Kom ons leer saam."]


def vhash(t):
    """Same as the app's vhash(): FNV-1a over UTF-16 code units of the trimmed text, 8 hex digits."""
    t, h = str(t).strip(), 2166136261
    b = t.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | (b[i + 1] << 8))) * 16777619) & 0xFFFFFFFF
    return "%08x" % h


def main():
    try:
        import espeak_phonemizer, phonemes2ids
        from gruut_ipa import IPA
    except ImportError as e:
        print("skipped (missing package):", e)
        return
    cfg = json.load(open(os.path.join(VDIR, "voice-config.json"), encoding="utf-8"))
    pc = cfg["phonemes"]
    p2i = phonemes2ids.load_phoneme_ids(open(os.path.join(VDIR, "phonemes.txt"), encoding="utf-8"))
    ph = espeak_phonemizer.Phonemizer()

    def ids(sent):
        return phonemes2ids.phonemes2ids(
            word_phonemes=sent, phoneme_to_id=p2i, pad=pc["pad"], bos=pc["bos"], eos=pc["eos"],
            auto_bos_eos=pc["auto_bos_eos"], blank=pc["blank"], blank_word=pc["blank_word"],
            blank_between=pc["blank_between"], blank_at_start=pc["blank_at_start"], blank_at_end=pc["blank_at_end"],
            simple_punctuation=pc["simple_punctuation"], punctuation_map=pc["punctuation_map"], separate=pc["separate"],
            separate_graphemes=pc["separate_graphemes"], separate_tones=pc["separate_tones"], tone_before=pc["tone_before"],
            phoneme_map=pc["phoneme_map"], fail_on_missing=False)

    def words_of(text):
        app = cfg["inference"].get("auto_append_text") or "."
        if not text.endswith(app):
            text += app
        s = ph.phonemize(text, voice="af", keep_clause_breakers=True, phoneme_separator="",
                         word_separator="#", punctuation_separator="")
        return [list(IPA.graphemes(w)) for w in s.split("#")]

    def line_ids(text):
        text = " ".join(str(text).split())
        if not text:
            return []
        chunks, sent = [], []
        for wp in words_of(text):
            if not wp:
                continue
            sent.append(wp)
            if wp[-1] == ".":
                chunks.append(ids(sent))
                sent = []
        if sent:
            chunks.append(ids(sent))
        return [c for c in chunks if len(c) > 2]

    def word_ids(word):
        w = [g for wp in words_of(word) for g in wp]
        while w and w[-1] in (".", ",", "?", "!"):
            w.pop()
        out = []
        for g in w:
            g = (pc.get("phoneme_map") or {}).get(g, [g])
            for x in g:
                if x in p2i:
                    out.append(p2i[x])
                elif len(x) > 1:  # e.g. a stress mark joined to a vowel: one id per character
                    out.extend(p2i[c] for c in x if c in p2i)
        return out

    enc = lambda chunks: ".".join("".join(ALPHA[i] for i in ch) for ch in chunks)
    lines = json.load(open(os.path.join(ROOT, "voice", "lines.json"), encoding="utf-8"))
    for gl in sorted(glob.glob(os.path.join(ROOT, "..", "games", "*", "voice", "lines.json"))):  # the learning games' Afrikaans words too
        for h, t in json.load(open(gl, encoding="utf-8")).items():
            if t.startswith("af:"):
                lines.setdefault(h, t)
    out_path = os.path.join(VDIR, "phon.json")
    old = {}
    try:
        old = json.load(open(out_path, encoding="utf-8"))
    except Exception:
        pass
    old_l, old_w = old.get("l", {}), old.get("w", {})
    L, W, words = {}, {}, set()
    todo = [(h, t[3:]) for h, t in lines.items() if t.startswith("af:")]
    todo += [(vhash("af:" + t), t) for t in EXTRA]
    for h, text in todo:
        L[h] = old_l.get(h) or enc(line_ids(text))
        for w in WORD_RE.findall(text.replace("’", "'")):
            w = w.strip("'-").lower()
            if w and not w.isdigit():
                words.add(w)
    for w in sorted(words):
        W[w] = old_w.get(w) or "".join(ALPHA[i] for i in word_ids(w))
    json.dump({"v": 1, "l": L, "w": W}, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"Afrikaans voice data: {len(L)} lines, {len(W)} words -> {out_path} ({os.path.getsize(out_path) // 1024} KB)")


if __name__ == "__main__":
    main()
