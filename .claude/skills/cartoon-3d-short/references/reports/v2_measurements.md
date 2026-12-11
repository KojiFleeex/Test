# v2 reference measurements (2026-12-11)
Two new reference shorts (snow railway loop, 63 s; war-cart army, 67 s), 480x854 30 fps. Private study only.

## Colour (ffmpeg signalstats, top 60 % of frame, 0-255)
| | loop | cart |
|---|---|---|
| YAVG median (p10-p90) | 116 (92-137) | 122 (82-153) |
| YLOW median | 57 | 58 |
| YHIGH median | 187 | 181 |
| SATAVG median | 22 | 17 |

## lookcheck.py medians (65 frames, both videos)
Y_mean .482, Y_p10 .179, Y_p90 .753, sat .358, shadow_cool +.056, hi_warm +.083, detail 7.92, ink 7.2, sky_blue .48.
v1 reference frames (old channel) for comparison: Y .369, sat .458, shadow_cool +.005, detail 4.90 → v1 is darker,
more saturated, browner in the shadows and much less detailed.

## Camera (motion_profile.py, px/frame at 1080 wide)
| | loop | cart |
|---|---|---|
| hold < 1.5 px/f | 15.5 % | 24.3 % |
| slow creep 1.5-4 | 16.7 % | 20.1 % |
| fast > 12 | 41.4 % | 29.0 % |
| median speed | 7.8 | 5.5 |
| p90 / max | 64 / 113 | 21 / 91 |
| moves per 10 s | 1.7 (long flights, median 143 f) | 3.6 (median 45 f) |
| peak in first third of move | 64 % | 54 % |
| zoom-in frames | 27 % | 53 % |
| hard cuts | 0 | 0 |

## Visual notes
- No world ink lines. Edges from bevels, AO and soft shadows. Characters: white bean heads, thin dark outline.
- Snow: lavender/blue shade, warm lantern pools, steam, bloom on lamps; night-blue beats for explanations.
- Meadow: dense grass blades in nearly every low shot, rolling hills with patchwork fields, puffy cumulus.
- Camera: FPV fly-overs along the rails, follow-the-train, whip pans with heavy motion blur, low grass-level
  pushes on characters, crane reveals over walls. Every place change is a flight.
