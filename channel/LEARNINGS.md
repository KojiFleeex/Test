# Lessons learned (What-If channel, Zed)

## Voice
- The Gemini TTS free tier allows only about 10 lines per model per day. Generate all VO lines in one go before building the video.
- Fallback without a quota limit is a local voice clone with F5-TTS (CPU).
  - Use 4–10 s of existing lines per speaker as the reference.
  - Run with `HF_HUB_DISABLE_XET=1`, and replace `torchaudio.load` with soundfile.
  - Speed is about 5–10 min per line on CPU.
  - Then check the text with faster-whisper.
- Processing: trim silence, shorten pauses over 0.4 s to 0.28 s, atempo 1.10 for the narrator and 1.04 for the characters.

## Image and feedback (user, video 03)
- The camera should not be too close or "cheap". Each shot shows the whole action, and moves are motivated: crane, dolly with foreground parallax, orbit, whip, push-in on punch words.
- More VFX on every gag: impact frames, dust, debris, speed lines, shockwaves.
- Text should be slim and premium: Outfit/Inter, a thin outline, a soft shadow, a small unit next to a big number, letter stagger. No chunky, extruded cartoon text.
- Make comparisons concrete in the image (horse on a scale, lion silhouette, basketball hoop / giraffe / high-jump world record).
- Use more locations as short cutaways (jet cockpit, space station, comparison field).
- No owl or explainer character. Explanations are motion graphics.

## Process
- Gemini is only for looking and comparing, never for scoring (its scores are noisy). The rating comes from our own critique agent working on frame sheets.
- Split work across agents by file ownership: one per act plus one for text/MG. Each keeps its own `.bak`.
- Timing is always relative to VO lines (`S.Ls/Le/W/gap`), never in absolute seconds.
