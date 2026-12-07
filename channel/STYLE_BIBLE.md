# Style-Bibel (Rückbau des Miko-Videos "1,000-Pound Weights", 14:52)
Quelle: 9 Gemini-Analysen in `analyse/` (Gemini 3.5 Flash; Pro-Modell war nicht verfügbar).
ACHTUNG: Zahlen sind Näherungen und widersprechen sich teils (z.B. Schnittlänge 1,8–2,5 s vs. 4,5 s Ø). Vor dem Nachbauen Stichproben im Original prüfen.

## 1. Kern-Erkenntnis
Das ist KEIN reines Erklärvideo, sondern ein **animierter Anime-Kurzfilm** mit Held, Mentor, Verlust, Rache-Finale und 5 kurzen Wissenschafts-Einschüben (je ~4–10 s).
Look = **Hybrid: flache 2D-Charaktere (Cut-out-Rig) in einer 3D-Toon-Welt** (Blender-artig, schwarze Outlines, Kamerafahrten im echten Raum), Compositing/VFX wie After Effects.
=> Genau das kann unser vorhandenes Setup (Remotion + three.js, Skill `cartoon-3d-short`). Das ist unser Produktionsweg.

## 2. Pipeline (geschätzt) und unser Gegenstück
| Miko (vermutet) | Wir |
|---|---|
| Spine/Moho-Rig für 2D-Figuren | Figuren als Layer-Karten (Kopf, Augen, Mund, Arme, Beine) in three.js/Remotion, per Code animiert |
| Blender Toon-3D-Sets | three.js Toon-Shader + Outline-Pass, wiederverwendbare Sets (3–6 pro Video) |
| After Effects (Shake, Partikel, Overlays) | Remotion-Komponenten: Shake, Speedlines, Partikel, Impact-Flash |
| Premiere Schnitt | Remotion-Timeline / ffmpeg |
| Sprecher + Sound-Layering | ElevenLabs-Stimme + eigene SFX-Bibliothek + Musik |
Original-Aufwand laut Gemini ~360 h/Folge im Team. Wir müssen Assets maximal wiederverwenden.

## 3. Animation (Regeln)
- Bildrate der Figuren: Standard **on twos (12 fps)**, Action/Impacts **on ones (24 fps)**, ruhige Szenen Posen halten + Kamera.
- Grobe Verteilung: ~35 % echte Bewegung, ~45 % Pose-Wechsel mit wenigen Keyframes, ~20 % Standbild + Kamera.
- Lip-Sync: nur **2–4 Mund-Assets**, hart getauscht (kein Phonem-Sync). Blinzeln = 3-Frame-Augentausch. Atmen = leichtes Torso-Scale.
- Techniken: Anticipation (2 Frames ausholen), Smear-Frames/Radial-Blur bei Schlägen, Follow-through (Kleidung/Haarlocke), Freeze-Frame + weißer Impact-Flash, 2-Frame-Kopfvibration bei Treffern, Asset-Swap (Gesicht wechselt sofort auf Schmerz-Pose).
- Wiederverwenden: gleiche Animationen (Handgriff, Fingerschnipp, Gehzyklus) mehrfach einsetzen.
- Pro Figur nötig: Kopf ohne Gesicht, Augen (normal, wütend, zu, schockiert), Brauen getrennt, Münder (zu, offen, Zähne, Schrei), Haar-Tuft mit Follow-through, Torso, 2 Arme (je Ober/Unterarm), 2 Beine, Hände (Faust/offen/zeigen).

## 4. Kamera & Schnitt
- Schnitte/Min: ruhig 15–20, Action 35–50. Hard Cuts ~80 %.
- Häufigste Bewegung: **Push-in 100 → 110–120 % in 1,5–3 s, Ease-out**. Dazu Tracking-Pan (linear 2–4 s), Tilt, Whip-Pan, Low-Angle, Dutch-Angle.
- Impact: Snap-Zoom + weißer Flash + Shake (3–8 Frames) + Freeze-Frame; Silhouetten/weiße Outline-Illustration bei Krafteinwirkung.
- Tiefe: unscharfer Vordergrund (Gras, Passanten), Hintergrund-Blur, Parallax in 3+ Ebenen.
- Match Cuts über Augenspiegelung. Figuren auf Drittellinien.
- Ruhige Dialogszenen: alle 3–4 s Mikrozoom 100 → 105 %, sonst wird es zäh (Schwachstelle im Original bei 01:55–02:30).

## 5. Umgebung & Farbe (Color-Script)
- Niederlage/Isolation: Blaugrau-Violett, entsättigt (#455A64, #37474F, #2E1C40).
- Bedrohung/Feuer: Orange/Gelb gegen Fast-Schwarz (#FF5722, #FFC107, #101014).
- Trauer: Aschgrau + Dusty Rose + gedämpftes Gold (#546E7A, #D81B60, #C0CA33).
- Triumph/Action: maximal gesättigt Grün/Himmelblau/Rot (#4CAF50, #4FC3F7, #E53935).
- 2-Step-Toon-Shading, harte Schatten, Rim-Light (weiß/gold) bei Action, Glow bei Feuer.
- Partikel: Regen, Blütenblätter, Staub/Trümmer, Funken. Tag/Nacht/Wetterwechsel als Zeitmarker.
- Nur ~6 Hauptlocations, per Licht/Textur in mehreren Zuständen wiederverwendet (intakt/brennend/Ruine). Das ist der Spar-Trick.

## 6. Figuren
- Held = einfacher weißer Kugelkopf + Markenzeichen (Locke), restlicher Körper je nach Szene muskulös. Nebenfiguren realistischer/comic-haft, klare Archetypen mit je EINER Farbe und EINEM Merkmal (Riese rot/Bart, Sprinter blond/Sommersprossen ...).
- Emotions-Bibliothek: ~23 Ausdrücke. Brauen tragen die Emotion; Schweiß (hellblau), Wut-Ader (rot), Tränen, Glanzpunkte in den Augen, rosa Wangen. Regel: Mimik immer übertreiben.
- Power-Darstellung: Bodenrisse, weiße Schockwellen-Linien, Zahlen-Einblendungen, Diagramm-Overlays.

## 7. Overlays & Grafik
Digitale Zähler (Timer, "REACTION 0.110"), Countdown-Marker "FINALS: 21 DAYS" -> "TODAY", Zahlen-Pop-ins ("1000 LB", "98 METERS"), weiße Kreide-/Blueprint-Strichzeichnungen (Röntgen, Skelett, Hydraulikpresse), Scoreboards, Comic-Onomatopoeia/Ink-Splatter. Jede Einblendung hat ein UI-SFX.

## 8. Sound
- Sprecher: tiefer Bariton, ~110–140 Wörter/Min., kurze Stakkato-Sätze, Du-Form, Pausen 0,5–1,5 s vor Reveals, trocken, kaum Hall.
- Musik wechselt je Akt (Riser/Percussion -> melancholische Streicher -> asiatische Flöte -> Drums -> Trailer-Hype) und **stoppt hart** bei Impacts/Stille-Momenten.
- SFX: Action 25–35/Min., ruhig 5–10/Min., frame-synchron. Whoosh bei Kamera, Sub-Bass-Hit bei Impact, Riser vor Wendepunkten.

## 9. Skript-Formel (übertragbar)
1. Hook (0–26 s): stärkster Moment der Geschichte, Du-Form, dann Rückblende "3 Wochen früher".
2. Underdog-Setup + sichtbares Handicap/"Tankanzeige" (bei ihm: 4 Gewichte).
3. Countdown-Rahmen (Tage bis zum Finale) als roter Faden.
4. 4–5 Wissenschafts-Einschübe à 4–10 s, mit Zeichnung, NICHT länger.
5. Verlust des Mentors als emotionaler Wendepunkt (~Minute 4–6).
6. Schrittweise Power-Freischaltung im Finale (ein Handicap pro Eskalation).
7. Moralische Auflösung statt bloßer Zerstörung. CTA als Gag in der Story ("Subscribe. It weighs nothing.").
8. Callbacks (Pflaumenstein -> Kugeln fangen).

## 10. Wo wir besser werden (Upgrade-Liste)
Impact-Frames (1–2 Frames Invert), dynamisches Licht von Feuer auf Figuren, 3-Ebenen-Parallax, echter Motion-Blur statt nur Speedlines, Binaural-Panning der Schritte, Sidechain-Ducking der Musik unter Sprecher, Fortschrittsanzeige im Eck, Foreshadowing früh im Video, Mikrozooms im Dialog, Ende, das in den Anfang loopt, Wissens-Einschübe auf ≤8 s kürzen, Mentor-Bindung durch kurzen Flashback stärken. Zusätzlich unser Alleinstellungsmerkmal: echte Quellen im Bild + Dr. Nutmeg + "Der Körper"-Crew für Wissenschaft mit Humor.
