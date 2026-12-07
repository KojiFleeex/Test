# REF_TARGETS – messbare Ziele aus dem Miko-Original (i6uMvou3VYI)

Quelle: 7 Gemini-3.5-flash-Abfragen (07.12.2026), Rohtexte in `/tmp/claude-0/s/782454053287/scratchpad/ref/*.md` (A–F; Scratchpad, nicht dauerhaft).
Eigene Messungen an unseren Stills: PIL-Pixelzählung an `w03_zed/stills/t1.50.png` und `t0.70.png`.
`[u]` = unsicher (Gemini-Schätzung, nicht frame-genau messbar, oder widersprüchlich). Zeitstempel = Belegstellen im Original.

## 0. Grundsatzbefund (wichtig für alle)
- **Technik Hauptfigur: 3D-Toon-Modell (Cel-Shading) mit aufprojizierter, hart getauschter 2D-Gesichtstextur.** Belege: Schattengrenze wandert stufenlos über Kopf/Torso beim Kameraschwenk (00:05.5), perspektivische Verkürzung der Beine beim Gehen (00:28), stufenlose Kopfneigung (06:01–06:03), Locke läuft auf 3D-Ellipse (06:13). Gesicht folgt der Kugelkrümmung (kein flaches Overlay davor).
- **Widerspruch [u]:** Ältere Analysen (`analyse/01`, `04`, STYLE_BIBLE) und Abfrage C/D sagen „2D-Cut-out, Kopfdrehung per Asset-Tausch". Abfrage F (gezielte Klärung, 2 Ausschnitte) sagt beide Male 3D für die Hauptfigur, 2D-Cut-out nur bei manchen Nebenfiguren (07:48–07:53, 06:33). Ich werte: **Hauptfigur 3D, Gesicht 2D-Textur-Swap, Bewegung gestuft (on twos)**. Das passt zum Brief.
- **Das Original sieht „gezeichnet" aus, weil:** Bewegung auf 12 fps gestuft ist, Figuren in Ruhe komplett stillstehen, Schatten hart 2-stufig, keine Glanzlichter, Outlines dick und dunkel. Nicht wegen 2D-Geometrie.
- Gesamtnote unseres Stands laut Gemini-Gegenprobe (E): **4/10** (Figur 4, Gesicht 5, Outline/Shading 4, Licht/Farbe 5, Set 4).

## 1. MODEL (Körper, Proportionen, Material)
| Ziel | Referenz | Wir jetzt | Beleg |
|---|---|---|---|
| Gesamthöhe | **4,5 Kopfhöhen** [u] | ca. 3 Kopfhöhen (t0.70, eigene Messung [u]) | 00:30 |
| Schulterbreite | ≈ 1,0 Kopfbreite [u] | ≈ 0,9–1,0 (ok) | 01:22 |
| Oberarm-Breite | 14–20 % Kopfbreite [u] | ≈ 15–18 % (ok) | 00:05, 06:00 |
| Unterschenkel inkl. Hose | 20–28 % Kopfbreite [u] | ≈ 20 % (ok) | 00:28, 06:05 |
| Armlänge / Beinlänge | 1,8 / 2,0 Kopfhöhen [u] | Beine ≈ 1,2 KH (zu kurz) [u] | 02:22 |
| Hände | **5 Finger** (Daumen + 4), Größe ≈ 0,65 Kopfbreite [u] | Kugelhände ohne Finger | 00:10, 06:44, 07:21 |
| Torso | kompakt, Volumen, Kleidung mit Innenlinien (Nähte/Falten) | langer Quader-Torso mit Bauchtasche, ≈ +20 % zu lang (Gemini E) | 00:28 |
| Gelenke | durchgehende Gliedmaßen, keine sichtbaren Segmentfugen | sichtbare Zylinder-Segmente/Ellbogenfugen | – |
| Material | **matt, 0 Specular**, kein Plastikglanz | Glanz/Weichverlauf sichtbar | 00:00 |
| Kontaktschatten | harte, flache Ellipse unter den Füßen, Farbe ≈ #1F1B24 [u] | weich/kaum sichtbar | 01:28 |
| Haar-Element | Haarlocke als festes 3D-Mesh, Follow-through | gelbe „Krone" (liest sich nicht als Blitz-Tuft) | Zielbild |

## 2. FACE (Augen, Brauen, Mund)
Hinweis: Unser Zielbild (Zed: rote Augen, Augenringe) weicht bewusst vom Miko-Held (schwarze Ovale) ab. Proportionen trotzdem als Orientierung.
| Ziel | Referenz | Wir jetzt |
|---|---|---|
| Auge Breite / Höhe | **16–19 % / 22–30 %** Kopfbreite (hochovales Auge) [u] | ≈ 26 % breit, kreisrund, sehr groß |
| Augenhöhe | Augenmitte bei **48–52 %** von Kopfoberkante [u] | ≈ 45 % [u] |
| Augenabstand | ≈ 1,2 Augenbreiten [u] | ≈ 0,5 Augenbreiten (zu eng/zu groß) |
| Pupille | schwarz gefüllt, keine Iris, **1 weißer Glanzpunkt** oben links | rote Iris + schwarzer Punkt, kein Glanzpunkt |
| Brauen | schwarz, Dicke ≈ 0,9 % Kopfbreite in Halbtotale bis 2× bei Emotion [u], eigene Ebene, tragen die Emotion | dünne, gerade Striche |
| Mund in Ruhe | kurzer Strich, **13–18 %** Kopfbreite | ovaler offener Mund ≈ 12 % |
| Mund offen | 15–40 % Kopfbreite, Innen ≈ #2A1A1A, Zähne #FFFFFF, Zunge ≈ #E88A8A [u] | nur dunkles Oval |
| Mundformen | **4–6 diskrete Formen** (zu, halb, O, weit, Zähne/Wut, Schrei) | – |
| Extras | Schweißtropfen hellblau, rote Wut-Ader, Tränen, rosa Wangen | Augenringe vorhanden (gut) |
| Zed-spezifisch (Zielbild) | rote, blutunterlaufene Augen mit schweren Lidern (Lid deckt ≈ 30–40 % des Auges) | Augen weit offen, keine Lider |

## 3. ANIM (Bewegung)
| Ziel | Referenz | Beleg |
|---|---|---|
| Figuren-Bildrate | **12 fps (on twos)** Standard; **24 fps (on ones)** nur für schnelle Action/Sprünge; 8 fps bei langsamem Gehen [u] | 00:03.08–00:03.33, 05:07.4–05:07.9, 00:27.3 |
| Kamera/FX | 24 fps durchgehend glatt (Figur gestuft, Kamera nicht!) | 00:17.8 |
| Idle | **0 % Bewegung in Ruhe** – kein Atmen, kein Wippen; Posen werden gehalten | 00:05.3–00:06.3, 05:10.7–05:11.7 |
| Mund beim Sprechen | 3–5 Wechsel/s, Mouth-Flap ohne Phonem-Sync | 00:24.6–00:26.0, 05:08.8–05:11.2 |
| Blinzeln | 0,3–2 pro 10 s; Dauer **3–5 Frames** (0,12–0,21 s) | 05:10.0, 00:26.4 |
| Anticipation | 2 Frames bei Sprung (Stauchen ≈ 10 % [u]); bis 22 Frames bei großem Schwung | 05:07.25, 00:02.1–00:03.0 |
| Smear/Stretch | 3 Frames, Streckung ≈ 140 % entlang Bewegung [u] | 05:07.5–05:07.75 |
| Impact-Frame | 1 Frame Weiß/Schwarz-Kontrast | 00:06.42 |
| Overshoot | 6–8 Frames | 05:07.8, 00:19.2 |
| Gewichtsverlagerung | Schwerpunkt senkt sich 8–12 % Körperhöhe vor Absprung/Schritt [u] | 05:07.3, 05:22.3 |
| Gesichtswechsel | harter Textur-Tausch ohne Zwischenbilder | 00:26.5, 00:41.5 |
Konsequenz für uns: pose(t) auf 1/12 s quantisieren (Kamera nicht), Idle-Wackeln/Atmen entfernen, Posen 0,5–2 s halten.

## 4. LOOK (Shading, Outline, Farbe, Licht)
| Ziel | Referenz | Wir jetzt (Messung) |
|---|---|---|
| Schattenstufen | **genau 2** (Basis + 1 Schatten), harte Kante | weicher Verlauf, violetter Stich |
| Kopf weiß / Schatten | #EBEBEF / #AAA2B8 [u] | rosa-violett verlaufen |
| Outline-Farbe | #100E14 (fast schwarz) [u] | schwarz (ok) |
| **Outline-Dicke Kontur** | **1,5–2,0 % der Kopfbreite** (konstant über Einstellungsgrößen) | **≈ 0,4 %** (3–4 px bei ≈ 850 px Kopf in t1.50) → **4–5× zu dünn** |
| → in Pixeln | Kopf 850 px ⇒ 13–17 px; Kopf 300 px ⇒ 5–6 px | 3–4 px |
| Innenlinien | ja (Nähte, Falten, Brauen), ≈ 50–65 % der Konturdicke | kaum |
| Rim-Light | ja, farbig nach Umgebung (Nacht: blau, Abend: gelb-orange) [u] | keins |
| Glanzlichter | keine | sichtbar |
| Gesamtpalette | gesättigt, Szene-abhängig (Color-Script siehe STYLE_BIBLE §5) | monochrom Nachtblau ≈ #1A1A3A [u] |
| Zed (Zielbild) | Hoodie türkis (≈ #1E7A7A–#2A8A8A [u], aus Zielbild geschätzt), Hose dunkel, Schuhe weiß, Blitz-Tuft gelb ≈ #FFD21F [u] | Hoodie hellblau #0099DD [u] – zu hell/zu blau |

## 5. SET (Hintergrund)
| Ziel | Referenz | Wir jetzt |
|---|---|---|
| Hintergrund-Outlines | ja, schwarz, **≈ 50–65 % der Figuren-Konturdicke** (≈ 1,0–1,2 % Kopfbreite) | keine sichtbaren Outlines an Gebäuden |
| Detailgrad | Comic-illustriert, gleiche Cel-Logik wie Figuren | glatte Blöcke mit Fensterraster |
| Tiefenunschärfe | **widersprüchlich [u]:** 00:00–01:30 ≈ 95 % scharf; 06:00–08:00 ≈ 70 % mit leichter DoF | starke DoF + Bokeh-Kugeln |
| Empfehlung | leichte DoF nur auf ferne Ebenen, Mittelgrund scharf mit Outlines; keine Bokeh-Bälle | – |

## 6. CAMERA
| Ziel | Referenz | Wir jetzt |
|---|---|---|
| Wackeln im Normalfall | **0 %** – glatte Bahnen, Bezier-Ease-in/out | Shake bei 1.0 s, 2.0 s und 2.5 s (3 Shakes in 3 s) |
| Shake-Häufigkeit | ≈ 14× in 14:52 min (≈ 1 pro 60 s) [u], nur bei echtem Impact | 1 pro s |
| Shake-Dauer / Amplitude | 8–12 Frames (0,27–0,40 s) / 1,0–2,5 % Bildbreite [u] | – |
| Push-in | 100 → 112 % in 2,0 s | – |
| Pan | ≈ 15 % Bildbreite pro s | – |
| Statische Shots | ≈ 65 % [u] | 0 % (immer Bewegung) |
| Shot-Länge / Schnitte | Ø 2,8 s; 18–22 Schnitte/min; 97 % harte Schnitte | 3 Shots in 3 s (ok für Hook) |
| Einstellungsgrößen | 35 % Nah, 45 % Halbnah, 20 % Totale | – |
| 3D-Kamera | echte 3D-Kamera mit Parallaxe/Orbit (00:02–00:06, 11:15–11:21) | ja (ok) |
Regel für 3 s Test: max. **1 Shake** (beim Jolt 1.0 s), 8–10 Frames, ≤ 2 % Bildbreite; Orbit ohne Noise.

## 7. FX
- Impact: 1 Frame Weiß/Schwarz-Invert (00:06.42), danach Smear-Formen 12 Frames (00:07.2–00:07.7).
- Schockwelle/Overshoot beim Aufprall 8 Frames (00:19.2–00:19.5).
- Partikel: Rauch/Feuer im Vordergrund (05:11–05:30), Regen (00:26–00:30).
- Gesichts-Sticker: Schweißtropfen hellblau, Wut-Ader rot (00:26.5).
- Glow/Bloom nur auf Lichtquellen und Energie-Elementen (Zielbild: Dose mit blauem Blitz-Logo ≈ #00BFFF [u], schwarze Dose).
- Unsere Dose: grüner Zylinder ≈ #2E8B57 [u] → schwarz mit blauem leuchtenden Blitz.

## 8. SOUND
| Ziel | Referenz |
|---|---|
| Musik | orchestraler Cinematic-Underscore (Celli, Violinen, Blech, Synth-Pads, Percussion), ≈ 85 BPM [u], **≈ −14 dB unter Stimme** [u], fast durchgehend, harter Stopp/Duck bei großen Impacts (03:04, 12:26) |
| SFX-Art | Whoosh (00:00, 00:22, 11:19), Impact/Hit (00:07, 02:43, 11:22), Foley Schritte/Metall/Ketten (00:10, 01:21, 09:50) |
| **Cartoon-SFX** | **0 %** – kein Boing, keine Slide-Whistle; 85 % cineastisch-realistisch |
| SFX-Dichte | ≈ 35 pro Minute [u] (Action), Hits auf Stimmpegel (0 dB), Foley −12 bis −18 dB |
| Stimme | trocken, stark komprimiert, 132 Wörter/min (gezählt 00:00–01:00) |
Für den 3-s-Test: 1 tiefer Impact-Hit + Whoosh beim Jolt (1.0 s), 3 Schluck-Foley (1.55/1.70/1.85), Riser 1.9→2.0 s, dann Musik-Hit; keine Cartoon-Sounds. Unser aktueller Sound wurde von mir nicht gehört (nur Stills) [u].

## 9. Top 10 Abweichungen (Gegenprobe Gemini E + eigene Messung, nach Wichtigkeit)
1. Outline 4–5× zu dünn (0,4 % statt 1,5–2 % Kopfbreite), ohne Innenlinien. (LOOK)
2. Weicher Verlauf statt harter 2-Stufen-Cel-Schatten. (LOOK)
3. Plastik-Glanz statt matt. (LOOK/MODEL)
4. Haar-Tuft liest sich als Krone, nicht als Blitz. (MODEL)
5. Augen zu groß, kreisrund, zu eng; keine Lider/Glanzpunkte; Brauen zu dünn. (FACE)
6. Dose grün statt schwarz mit leuchtendem blauem Blitz. (FX/MODEL)
7. Körper: Torso ≈ 20 % zu lang, Segmentfugen, Kugelhände statt 5 Finger, ≈ 3 statt 4,5 Kopfhöhen [u]. (MODEL)
8. Licht monochrom nachtblau, keine Rim-Lights, Sättigung zu niedrig. (LOOK)
9. Hintergrund ohne Outlines, starke Bokeh-DoF statt Comic-Set. (SET)
10. Kamera wackelt (3 Shakes in 3 s statt ≈ 1/min); Bewegung vermutlich zu glatt statt on twos [u]. (CAMERA/ANIM)
Brauchbar laut Gegenprobe: Kugelkopf-Grundform, Augenringe/Müdigkeitsidee, echte 3D-Kamera.
