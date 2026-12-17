# SOUND_NOTES - How A Pigeon Saved 194 Soldiers (sound.py -> mix.wav, music.wav)
Run: `python shorts/pigeon/sound.py` after every new voice take (all events hang on word keys from pigeon_keys.js).

- Contract: PRE=3, END=1436, 47.97 s, 48 kHz stereo. Voice Gemini Algenib 48 kHz mono.
- Music: same approved Sonican track as cats (shorts/ice/sfx_dl/music.wav), ~19 LU under the voice; dips before the German fire (-12 dB), before the wings fold out (-10 dB), silence after "the shelling stopped" until "194" (-30 dB), out for the last 2 s.
- SFX: real samples via sfxlib (boom, thud, clank, tick, woodcreak, paper, cloth, base) plus synths: wing flaps, pigeon coo, rifle crack, shell whistle, pencil scribble.
- Signature: `hold_reveal()` (hinge creak, wooden ratchet, latch clack + thud) at the forest-wing fold (T.wings0) – same as every episode.
- Result: -14.0 LUFS, TP -1.05 dBTP, 182 events.

## Unchecked
- U1 ungeprüft: nothing was listened to. Synth realism (coo, flaps, crack, whistle), levels and sync by ear are unverified.
- Measured: 38 of 456 voice-active 100 ms blocks have SFX within 6 dB of the voice (mostly shell hits in word gaps 9-16 s and the fire/hit/branch passage 27-33 s).
