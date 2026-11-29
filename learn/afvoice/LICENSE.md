# Free Afrikaans voice for Curiosity Cove Learning

The learning app can read Afrikaans aloud with an open-source voice that runs on the device itself.
A grown-up adds it in **Grown-ups corner → Settings → Afrikaans voice**. Files in this folder:

| File | What it is | Licence |
|---|---|---|
| `af-voice.onnx` | The voice model (see below), with its weights stored as 8-bit and 16-bit numbers so the download is smaller. | CC BY-SA 4.0 |
| `voice-config.json`, `phonemes.txt` | The voice's settings and phoneme list, unchanged. | CC BY-SA 4.0 |
| `phon.json` | Pronunciations (phoneme ids) for every Afrikaans line and word in the app, made with `tools/make_af_voice_data.py` (eSpeak NG + phonemes2ids). | CC BY-SA 4.0 |
| `ort/` | ONNX Runtime Web 1.17.3, which runs the model in the browser. | MIT (see `ort/LICENSE.txt`) |
| `af-voice.1.txt`, `af-voice.2.txt` | Only in copies of the app that can't hold `af-voice.onnx` (such as the claude.ai prototype): the same model as base64 text in two parts. | CC BY-SA 4.0 |

## The voice

- **Voice:** Mimic 3 voice `af_ZA/google-nwu_low` by Mycroft AI, https://github.com/MycroftAI/mimic3-voices (multi-speaker; the app offers speakers 4, 5 and 0 as Voice 1, 2 and 3).
- **Trained on:** "High quality TTS data for four South African languages" (Afrikaans part), collected by North-West University and Google, https://openslr.org/32/ (copyright 2017 Google, Inc.).
- **Licence:** Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0), https://creativecommons.org/licenses/by-sa/4.0/
- **Changes made:** the model's weights were converted to 8-bit integers (text encoder and flows) and 16-bit floats (decoder and duration predictor). The changed model in this folder is shared under the same licence, CC BY-SA 4.0.

## Lesson recordings

The recorded Afrikaans lesson lines in `learn/voice/` are made with this same model (speaker 4, "Voice 1") by `tools/make_af_recordings.py`; they are shared under the same licence, CC BY-SA 4.0. See `learn/voice/CREDITS.md`.
