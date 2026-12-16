# SOUND_NOTES - Why Ships Carried Cats (sound.py -> mix.wav, music.wav)
Run: `python shorts/cats/sound.py` (prints loudness, voice-cover check, full timeline). Re-run after every new voice take (every event hangs on K/KE word keys from cats_keys.js).

- Contract: PRE=3, END=1302, 43.5 s = 2 088 000 samples, 48 kHz stereo. Voice 48 kHz mono (no resample needed; read_wav_at used anyway).
- Music: Sonican "Whimsical Curious Music" (04, = shorts/ice/sfx_dl/music.wav), alternates with dazzle (05). 16.5 LU under the voice before dips/duck (ends about 19.5 LU as mixed), -3 dB duck on words; dips: "Why?" (-30 dB), before the hold-wall fold (-14 dB), Simon passage (-4 dB), silent for the last 2 s (no closing chord, loops). music.wav = the music stem as mixed.
- SFX: real CC0/CC BY samples (molasses/ice raw via sfxlib) plus small synths (breath/snore + nose whistle, squeak, nibble, fibre ping, barrel rumble, lid suck, paw taps, bowl spin, sigh, medal glock tone). SFX bus voice-sidechained. Ambience = only quiet waves + three far gulls, no room tone/hiss.
- Signature: `hold_reveal()` = hinge creak, accelerating wood ratchet, latch clack + thud, at K.worst-26 (same in every episode).
- Result: -14.0 LUFS, TP -1.46 dBTP, 111 events.
- Simon passage (K.warship..K.first): only dull far boom, splashes (K.fire, +14, K.months+10), bowl spin, waves.

## Unchecked
- U1 ungeprueft: nothing could be listened to. Levels, sample choice (which sample sounds like wood/rope/cardboard), synth realism (snore, squeak, bowl) and sync by ear are unverified. Check by ear: wood/base clacks at 0.8-1.0 s, the hold reveal at 12.3-13.0 s, the medal tone at 36.4 s, loop seam 43.4 s -> 0.
- Measured only: loudness, true peak, duration, voice-cover (about 30 of 419 voice-active 100 ms blocks have SFX within 6 dB of the voice level, mostly word gaps/tails and the intentional hook/reveal hits).
