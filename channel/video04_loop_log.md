# Video 04 Pilot – nächtliche Verbesserungs-Schleife

The critic is our own Opus agent, which compares against the Miko analyses. Gemini's quota is used up (402).

| Round | Time (UTC) | Anim | Angles | Moves | Look | Light | World | Story | Text/FX | Overall |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 01:00 | 4 | 5 | 4 | 6 | 5 | 5 | 5 | 6 | **5** |
| 2 | 01:55 | 4 | 5 | 4 | 6 | 5 | 5 | 5 | 6 | **5** |
| 3 | 02:55 | 5 | 6 | 5 | 6 | 5 | 5 | 6 | 6 | **5+** |
| 4 | 02:13 | 5 | 6 | 5 | 6 | 5 | 5 | 6 | 6 | **5** |
| 5 | 02:36 | 5 | 6 | 5 | 6 | 5 | 6 | 6 | 6 | **5** |
| 6 | 03:09 | 5 | 6 | 5 | 6 | 5 | 6 | 6 | 6 | **5** |
| 7 | 03:25 | 5 | 6 | 6 | 6 | 5 | 6 | 6 | 6 | **6** |
| 8 | 03:44 | 5 | 6 | 6 | 6 | 5 | 6 | 6 | 6 | **6** |
| 9 | 04:07 | 5 | 6 | 6 | 6 | 6 | 6 | 6 | 6 | **6** |
| 10 | 04:28 | 5.5 | 6 | 6 | 6 | 6 | 6.5 | 6 | 6.5 | **6** |
| 11 | 04:50 | 6 | 6 | 6 | 6 | 6 | 6.5 | 6.5 | 6.5 | **6** |
| 12 | 05:10 | 6 | 6.5 | 6 | 6 | 6.5 | 6.5 | 6.5 | 6.5 | **6** |
| 13 | 05:31 | 6.5 | 6.5 | 6.5 | 6 | 6.5 | 6.5 | 6.5 | 6.5 | **6** |
| 14 | 05:51 | 6.5 | 7 | 6.5 | 6 | 6.5 | 7 | 6.5 | 6.5 | **6.5** |

## Round 1: main criticisms
- Toaster lift: no hand contact and no anticipation.
- Hook: Zed shrinks to a dot.
- The info graphic covers the gag.
- The kitchen wide shot runs 7 s with no faces.
- 87 cm doesn't read (the door handle is missing).
- Porch: Zed is hidden.
- The cat tail is blurred over Zed.
- The ending is too wide.

## Round 2: Learning
- Patching individual items doesn't raise the score. What matters is the structure:
  - **Cutting:** the reference averages 1.8–2.5 s per shot, ours 7–10 s.
  - **Faces:** Zed's face has to be visible in every beat.
  - **Anticipation:** every gag needs contact and wind-up.
- Low-poly models (Biscuit) look rough in macro close-ups. Subdivide them and give the eyes a highlight.

## Round 3: Learning
- The new cutting into 29 shots of about 2.1 s, with the pattern wide → medium → reaction, raised animation, camera and story by +1 each.
- What's still missing:
  - **Hook:** the scale has to be readable from the image itself (whole silhouette of the giant, floor tiles as a scale cue), not only from the info card.
  - **Shrinking:** show the moment of change on screen (before/after in one locked shot).
  - **Acting:** one gesture or expression beat per second, never a frozen pose.
  - **Labels:** at least 28 px cap height.

## Round 4: Learning
- Critiques can contradict each other (R3: Zed ≤ 12 % of the frame → builder made it 5 % → R4: too small). Fix such limits as a range, e.g. "a speaking or reacting figure takes 12–35 % of frame height".
- Props have to hang on the hand anchors; otherwise they float.
- Zed's arms don't reach over his head. For lifts, use cartoon stretch of the arm chain.
- Effects such as shrinking only work if the character is visible in the frame.

## Round 5: Learning
- The scale ladder (cereal box, toaster, fruit bowl in one shot) makes the shrinking readable: world building +1.
- The critiques kept contradicting each other (cards 56 % → 35 %), so the overall score stagnated. There is now a fixed rule book (`video04_RULES.md`) with number ranges that both the builder and the critic follow.
- A lift has to happen on screen: anticipation, push, overshoot. Arm stretch of at most 130 %, with bent elbows.

## Round 6: Learning
- Light has stayed at 5 since round 1, our weakest constant. Next push: a lighting plan per location (key:fill 3:1, rim light on the silhouette, motivated sources, visible sun shafts).
- Physics continuity:
  - A released prop needs a fall/bounce beat.
  - Props never appear out of nowhere.
- The toaster can't be lifted overhead with Zed's short arms, so it's carried on the shoulder instead (decided by me).

## Round 7: Learning
- First overall score of 6. Camera moves went up because every shot now moves (push-in or dolly with foreground parallax).
- Animation stays at 5 because characters freeze between gestures. Next round: a reusable idle layer (weight shift, breathing, tuft follow-through, blinks) under every pose.
- Morning light only reads with a warm key, visible light shafts and brighter wall paint. Changing the light alone isn't enough.

## Round 8: Learning
- A white character head plus bloom plus rim light blows out. Bloom threshold should be about 0.95, and the rim tinted toward the key light.
- Close-ups keep slipping into cropping. A close-up rule is needed in the shot code itself (automatic framing check), not only in the critique.

## Round 9: Learning
- Light rose to 6. It took a lighting plan per location with motivated sources (lamp and moon at night, a warm window in the morning).
- A side effect I caught myself (the critic missed it): fixing the blown-out head turned Zed's head grey. Design rules (white head) must be part of the critic's checklist, so after every look change I check a mid shot myself.
- Grouped objects (bed: mattress, frame and legs) need one shared pivot, otherwise they come apart during the animation.

## Round 10: Learning
- Animation went up once lifts got real weight: squat, impact dust, settling.
- Gags should be told by the body, not by text cards. The card only comes afterwards.
- A white head drifts toward cream in warm light. Characters with a fixed colour need their own neutral fill light.

## Round 11: Learning
- Animation reached 6 through clear key poses on every cut and a visible shrink pop.
- A gag can be animated well and still fail if the camera hides it (toaster in front of the body). Choose the angle for the action, side-on for lifts.
- Check the script's logic: it shrinks only "every midnight", so never shrink in daylight.
- Stage directions must never end up in the graphics.

## Round 12: Learning
- Light reached 6.5. The morning finally reads with a warm key light, a sun patch on the floor and a warm wall fill.
- Camera angles reached 6.5 with side-on shots of actions at eye height and over-the-shoulder shots with parallax.
- Repeated poses (hand over mouth 3×) wear out. Every reaction needs its own pose.
- Next skill: a reusable "liftBeat" helper (squat → strain → lift → overshoot → settle) for all lifts.

## Round 13: Learning
- The reusable liftBeat helper lifted animation to 6.5. Building skills as helpers works better than fixing individual shots.
- Camera moves are at 6.5: push-ins on every shot plus short cutaways (23:59) for story jumps.
- The pay-off of a line ("EASY") needs the face from the front. Check the angle on every punchline.

## Round 14: Learning
- First overall score of 6.5. Camera angles and world building reached 7, because a known object of known size (30 cm box, door) and the small character are in the same frame at eye height.
- Look has been stuck at 6 since round 1. Cause: soft gradients, specular highlights and dust particles on the sets. Next step: a central 2-step toon material pass instead of per-object fixes.
| 15 | 06:20 | 6.5 | 7 | 6.5 | 6.5 | 6.5 | 7 | 7 | 6.5 | 6.5 |

**R15 learnings:** A central toon material pass made the world look cleaner (Look 6→6.5), but it also darkened Zed's white head. Hero colours need their own shading step that is protected from global passes. The payoff gag still moves too fast: put the ~12 f hold *before* the text card.
| 16 | 06:50 | 6.5 | 7 | 6.5 | 7 | 6.5 | 7 | 7 | 7 | 6.5 |

**R16 learnings:** A separate toon step for hero colours fixed the white head (Look +0.5). Rack focus in the hook blurred Zed's face, so focus effects must never leave the main face. An animation beat that plays across a cut is invisible: the whole beat has to stay inside one shot.
| 17 | 07:20 | 6.5 | 7 | 6.5 | 7 | 7 | 7 | 7 | 7 | 6.5 |

**R17 learnings:** Night now reads through 3 things together: no sun shaft, a dark blue window, and a warm lamp point light on the face (Light 6.5→7). Frame counts that look right in the code can still be too short on screen, so check every gag's real duration in seconds; at least 0.7–1.2 s for a payoff. Numbers on cards have to match the props (2 kg vs 4.4 kg).
| 18 | 07:45 | 7 | 7 | 6.5 | 7 | 7 | 7 | 7 | 7 | 6.5 |

**R18 learnings:** The builder reported "done", but the render showed something else: the cut and the gag are timed in separate places. After a timing fix, always check stills every 2 f around the cut. A prop "on the head" needs contact cues: sinking in, a contact shadow and a squash.
| 19 | 08:00 | 7 | 7 | 6.5 | 7 | 7 | 7 | 7 | 7 | 6.5 |

**R19 learnings:** The "cut in the middle of the gag" was not a cut. A hidden auto-framing helper (keepTuft) was pulling the camera back. When a fix doesn't show in the render after 3 rounds, look for hidden automatic camera or framing logic. A layering mistake (tuft over toaster) can be turned into a gag: the tuft pops out of the toaster slot like toast.
| 20 | 08:10 | 7 | 7 | 6.5 | 7 | 7 | 7 | 7.5 | 7 | 6.5 |

**R20 learnings:** The payoff works (Story 7.5). The structure: hop, then anticipation, arc, squash, overshoot, settle, a 14 f hold, and a surprise beat (the tuft popping). Every new gag element creates new continuity duties in the following shot (tuft position, pose, props). After a gag fix, always check the very next shot too.
| 21 | 08:25 | 7 | 7 | 6.5 | 7 | 7.5 | 7 | 7.5 | 7 | 6.5 |

**R21 learnings:** The fill light on the head fixes the last grey cases (Light 7.5). Critics sometimes demand things outside the hard limits (e.g. a cut after the VO end), so filter them against the actual constraints before forwarding. Counting numbers on cards have to match what you see (icons ×1…×4 instead of a counter on a constant weight).
| 22 (final) | 08:45 | 7 | 7 | 6.5 | 7 | 7.5 | 7 | 7.5 | 7.5 | **7** |

**Gap to Miko (final critique):** Miko's characters act all the time (new pose ~every 0.5 s, squash and stretch, smears, lip sync). The camera moves constantly, with punch-ins on gags, and the sets are denser with contact shadows.
**Top 5 for the full episode:**
1. A pose library of 12 or more key poses, each with anticipation and overshoot.
2. Every shot gets a push of at least 110 % or a dolly, plus a punch-in on each gag peak.
3. No props clipping into each other; contact shadows on everything.
4. Card layouts with no overlaps.
5. Lip sync with at least 5 visemes, and side characters that blink and have secondary motion.

## Full episode
| Round | Time (UTC) | Anim | Angles | Moves | Look | Light | World | Story | Text | Overall |
|---|---|---|---|---|---|---|---|---|---|---|
| A1 (S09–S17) | 13:40 | 5.5 | 6 | 5.5 | 6 | 6 | 6 | 6.5 | 6.5 | 6 |

**A1 learnings:** New sets start one point below the pilot level. The same mistakes come back: scale shots shot from too high, static holds, flat light. Next time, put the camera at the small character's eye height and give every shot a move from the very first draft.
| A2 (S09–S17) | 14:40 | 5.5 | 6 | 6 | 6 | 6 | 6 | 6.5 | 7 | 6 |

**A2 learnings:** "Eye height" alone is not enough. A giant character needs a 20–30° yaw so its face (eyes) reads, plus Zed in the foreground. Builder reports such as "curved blades", "dew" or "lift" often don't show in the render. Effects need minimum visibility values (opacity, size).
| B1 (S18–S25) | 15:10 | 6 | 6 | 5 | 6 | 5 | 4 | 5 | 6 | 5 |

**B1 learnings:** The payoff beats (boop, box, end card) happened off-screen. Every story action has to be visible in the frame: action, landing, reaction. A "macro" set such as the sink needs set dressing (tiles, chrome, soap, drops, window light), otherwise it reads as an empty grey box.
| F1 full cut (real VO) | 17:30 | 6 | 6 | 5 | 7 | 6 | 7 | 6 | 6 | **6** (Pilot 7 / A 6 / B 6, Sync 6) |

**F1 learnings:** A constant 0.35 s gap between VO lines kills the punchlines. Now 0.55–0.9 s after jokes, plus 0.8 s tail. Cards and gags have to be anchored to the exact word ("Boop", "thirty-six"), not to the start of the line. Round the card numbers to what is spoken (≈30 instead of ×29).
| F2 full cut + sound | 19:00 | 6 | 7 | 5 | 7 | 6 | 7 | 7 | 6 | **6.5** (Pilot 7 / A 7 / B 6, Sync 7, Sound 6) |

**F2 learnings:** The mix length has to match the video length, otherwise the end sting gets cut off. The sound was clean but flat: ambience at −42 LUFS can't be heard, so ~−33 LUFS. Music needs swells in the pauses. Too many counter clicks drown out the important hits. Every SFX needs an on-screen action, otherwise it sounds like a mistake (sneeze launch, tape).
| F3 full cut + sound v2 | 20:30 | 6 | 7 | 5.5 | 7 | 6 | 7 | 7 | 6 | **6.5** (Pilot 7 / A 7 / B 6.5, Sync 7, Sound 6.5) |

**F3 learnings:** Critic says it can be released once 3 small blockers are fixed. Several loud SFX stacked on the same beat add up (porch fall +14 dB). Set a per-gag level budget. TTS lines vary by up to 10 dB in level, so normalize every line on active speech to ±2 dB.
| FINAL 30 fps 1080p | 18:35 | – | – | – | – | – | – | – | – | Last critique F3: 6.5 → blockers fixed (fall loudness, VO levels, +14 cm card) |

**Final:** 3:11, 1920×1080 at 30 fps, −14.0 LUFS, peak −1.2 dBFS. No black or frozen frames, render segment seams are clean. Master (583 MB) stays in the container; the repo holds the 90 MB encode `video04/final.mp4` plus source in `video04/src`.
