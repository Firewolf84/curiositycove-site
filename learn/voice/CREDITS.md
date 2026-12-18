# Read-aloud voices in Curiosity Cove Learning

Recordings in this folder are named by a hash of the sentence they say. `lines.json` lists the sentences, `index.json` tells the app which recordings exist, and `made_by.json` records which voice made each one. All voices are free and open source.

- **English and the Spanish, French, Portuguese and Mandarin lessons:** Kokoro-82M v1.0 by hexgrad (https://github.com/hexgrad/kokoro), licence Apache 2.0.
  - Voices: "af_bella" (English, American; Miss Emma's voice since 18 Dec 2026, earlier "bf_emma"), "ef_dora" (Spanish), "ff_siwis" (French), "pf_dora" (Portuguese, Brazilian) and "zf_xiaoxiao" (Mandarin).
  - Recorded with `tools/make_free_voices.py`. Before speaking, `tools/tts_text.py` turns maths and South African notation into words.
- **Afrikaans** (`af:` lines): the Mimic 3 voice `af_ZA google-nwu` by Mycroft AI, speaker 4 ("Voice 1" in the app).
  - It was trained on "High quality TTS data for four South African languages" (Afrikaans part) by North-West University and Google, https://openslr.org/32/ (copyright 2017 Google, Inc.).
  - Licence: CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/.
  - Recorded with `tools/make_af_recordings.py`, using the same model the app runs on the device (`learn/afvoice/`).

To change a voice, edit `VOICES` in `tools/make_free_voices.py`, then run the "Re-record voices with the free voices" workflow (`.github/workflows/voice-redo.yml`). The daily robot records new lines with the current voices.
