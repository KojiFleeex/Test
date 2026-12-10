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
- Render the final render in resumable 25 s segments (`seg.sh`). Finished segments survive a restart. The rate is about 9 min per 25 s at 30 fps on 4 CPU cores (SwiftShader). There is no further speed-up without losing quality.
- After shot changes, `design.py` looks up SFX cues by "nearest to the expected time" (within 4 s) instead of by index. Otherwise the mix crashes.
- Scores: P5 6 → P6 7 → P7 7.5 → P8 8/10.
  - Biggest gains: no strobe flash frames, keeping blur/bokeh off faces, an arc or orbit instead of a static shot, a medium shot instead of a too-close shot.
- Open for next time:
  - A push-in must not push the info graphic out of the frame.
  - Small objects under large foreground objects (bench press under the bus) need a tighter shot.
  - The end card needs a push-in on the hero.
- Delivery: re-encode the master (670 MB) to 3.4 Mbit/s (~94 MB) so it fits under GitHub's 100 MB limit.

## Overnight loop video 04 (shrink pilot, R1–R22)
- Setup: 1 persistent builder agent plus a FRESH critic agent every round (frame sheets at 4 fps + 12 fps preview), with fixed numerical rules (RULES.md). Without fixed rules the critics flip-flop between contradictory targets.
- Biggest gains:
  - Structure (cut rate ~2 s, coverage) and faces visible in every beat.
  - Reusable helpers instead of per-shot patches: liftBeat, the idle layer, the HUD counter.
  - Gag anatomy: hop → anticipation 6 f → arc → squash → overshoot → settle → ≥12 f hold → surprise beat.
- Hero colours (white head, yellow tuft) get their OWN toon step. Global look passes must not touch them. Plus a head fill of about 0.4 from the camera side.
- Night reads only through 3 things together: no sun shaft, a dark blue window, and a warm lamp point light on the face.
- Never blur a face (no rack focus away from the hero).
- When a fix doesn't show in the render after 3 rounds, look for hidden automatic logic (keepTuft auto-framing). Builder reports ≠ render: check stills every 2 f around the cut.
- Every gag fix creates continuity duties in the NEXT shot (pose, prop position, tuft).
- Card numbers must match what is shown (icons ×1…×4 instead of a counter on a constant weight).
- Check my own design rules after every look change; the critic doesn't catch everything (grey head in R9 and R15).
- Filter critic demands against hard limits (VO end, stretch cap) before forwarding them.
