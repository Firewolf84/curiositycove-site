# Read-aloud voices in Curiosity Cove Learning

Recordings in this folder are named by a hash of the sentence they say (`lines.json` lists them, `index.json` tells the app which ones exist, and `made_by.json` records which voice made each one).

- **Afrikaans** (`af:` lines): the free, open-source Mimic 3 voice `af_ZA google-nwu` by Mycroft AI, speaker 4 ("Voice 1" in the app), trained on "High quality TTS data for four South African languages" (Afrikaans part) by North-West University and Google, https://openslr.org/32/ (copyright 2017 Google, Inc.). Licence: CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/. Recorded with `tools/make_af_recordings.py` from the same model the app runs on the device (`learn/afvoice/`).
- **English, Spanish, French, Mandarin and Portuguese**: neural voices recorded with `tools/make_learn_voice.py` (see that file); being replaced by free, open-source voices.
