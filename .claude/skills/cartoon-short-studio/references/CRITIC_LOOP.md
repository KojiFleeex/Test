# Critic loop (S08: 5 → 9.0/10 in 8 rounds overnight)

Per round (~25 min): fixes → full render (~12 min, 4 workers) → mux → 2 fps frames → critic agent (background) →
fix its top list → next render. Stills rounds first (2 rounds), then always judge the RENDERED video.

Frames: `ffmpeg -i out/<ep>_SHORT.mp4 -vf fps=2,scale=480:-1 <scratch>/review/vN/v%03d.jpg` (vNNN ≈ (NNN-1)/2 s).

Prompt template (general-purpose agent, run_in_background):
> You are a tough animation director doing review ROUND N on the rendered video of a <len> s vertical cartoon short
> ("<title>"). Goal 9.5/10 vs two reference shorts (private study material; never copy files out of the scratchpad,
> never commit). Material: new render at 2 fps <dir>/vN/…, full video <path> (extract 10 fps into <dir>/vNx/ for
> motion checks), previous round (<score>) <dir>/vN-1/, script <dir>/script.json, refs <dir>/ref…
> Known and already fixed (don't report): … New since last round: …
> Constraints: three.js low-poly; characters are 2D SVG billboard cards (keep style). Fixes cheap.
> Deliver (max ~450 words): scores (story, hook, acting, staging/camera, light/world, text/graphics, pacing,
> overall), what improved, the 8 most impactful remaining improvements ranked (timestamps + precise change),
> anything broken in motion. Be honest if something got worse.

Score history S08: stills 5 → 7; video 7.6 → 8.0 → 8.4 → 8.7 → 8.8 → 9.0 → 9.1 → 9.2 → 9.3 → 9.3 → 9.35 → 9.4 → 9.45 → 9.48 → 9.46 → 9.49 → 9.5 → 9.55 → 9.35 (regression) → 9.52 → 9.56 → 9.58 → 9.58 → 9.62 (26 rounds).
Critics flip-flop on gag details across rounds (blinks vs. single vanish). Pin decisions in the brief
("earlier rounds flip-flopped on X, judge only whether it reads as deliberate"). From about 9.5 up, ask for a
shot-by-shot comparison with the references (world richness, light mood, two-shots, transitions), not just fixes.
Late rounds (9.3+) are about motion glitches only visible at 30 fps: ask the critic to extract 10-30 fps around
gags, not just 2 fps sheets.
What moved the score most, in order: readable framing of the key image (hook lift), gags given time + anticipation,
removing dead/empty frames, labels inside the safe box, acting on the stressed word (specific poses: salute, listen,
flex), lit-side/rim on cards, denser sets (nets, crates, vehicles), cumulus skies.
Critic timestamps can be off by a shot — always verify with a still before changing.


S09 (first 3D-character episode): 5.0 → 5.5 → 6.0 → 6.5 → 6.8 → 6.9 → 7.0 → 7.2 in 8 rounds. With 3D rigs most points
were lost to staging bugs (camera inside props, paths through the lens, framing objects outside the narrow 9:16
width, limbs bending the wrong way), not to design. Budget one stills pass per touched shot before every full render.
