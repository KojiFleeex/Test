# Audio-Analyse der 7 Referenz-Shorts (v01-v07)

Methode: `ffmpeg -ac 1 -ar 48000` -> `analysis/audio/v0N.wav`; Lautheit per ffmpeg `loudnorm print_format=json`; STFT-Analysen in numpy/scipy
(Skripte `an2.py`, `an3.py`, `tempo.py`, `whoosh.py`, `match.py`, `zoom.py` in `analysis/audio/`). Sprechtempo und Satzpausen aus `transcripts/v0N_words.json`,
Sprachaktivität (VAD, 10 ms, Band 150-4000 Hz, Otsu-Schwelle) gegen-geprüft. Spektrogramme: `analysis/audio/v0N_spec.png` (0-12 kHz, 0-5 s-Raster),
Zooms `v01_zoom_0-10.png`, `v01_zoom_low.png`.
Grenze: Es gibt nur den fertigen Stereo/Mono-Mix, keine Stems. Musik unter der Stimme und SFX unter der Stimme sind nicht trennbar; Aussagen zu Musikpegel sind
daher OBERGRENZEN (aus den Sprechpausen). SFX-Zuordnung zu Bildereignissen ist nur für wenige Fälle belastbar (siehe 5).

## 1. Lautheit (Gesamt-Mix)
| Video | Dauer s | I (LUFS) | LRA (LU) | True Peak (dBTP) |
|---|---|---|---|---|
| v01 | 64.9 | -17.0 | 2.3 | -2.2 |
| v02 | 60.6 | -17.1 | 1.8 | -2.2 |
| v03 | 66.7 | -17.2 | 1.9 | -2.3 |
| v04 | 65.2 | -17.1 | 3.1 | -2.4 |
| v05 | 64.6 | -17.1 | 2.4 | -2.1 |
| v06 | 45.1 | -17.4 | 2.4 | -1.3 |
| v07 | 39.1 | -18.7 | 3.3 | -3.1 |

Ziel der Referenz: ca. -17.1 LUFS (+-0.1 bei 5 von 7), LRA 1.8-3.3, TP -1.3 bis -3.1 (Mittel -2.2). Unser Standard: -15.0 LUFS, TP -1.2, LRA 2.6
-> wir sind ca. 2 LU lauter; LRA passt.

## 2. Stimme
| Video | Wörter | Wörter/s (Gesamt) | Pausen >0.25 s (Wortlücken) | mittl. Länge s | Summe s | VAD-Lücken >0.25 | 1. Ton s | Ende nach letztem Ton s |
|---|---|---|---|---|---|---|---|---|
| v01 | 235 | 3.62 | 12 | 0.30 | 3.6 | 19 | 0.13 | 0.15 |
| v02 | 225 | 3.72 | 15 | 0.33 | 5.0 | 16 | 0.10 | 0.33 |
| v03 | 245 | 3.67 | 11 | 0.32 | 3.5 | 12 | 0.10 | 0.30 |
| v04 | 218 | 3.34 | 10 | 0.29 | 2.9 | 15 | 0.12 | 0.32 |
| v05 | 246 | 3.81 | 7 | 0.35 | 2.5 | 16 | 0.11 | 0.19 |
| v06 | 161 | 3.57 | 11 | 0.35 | 3.8 | 13 | 0.09 | 0.13 |
| v07 | 145 | 3.71 | 8 | 0.34 | 2.7 | 12 | 0.25 | 0.52 |

- Tempo: 3.3-3.8 Wörter/s (Mittel 3.6 = ca. 215 wpm), eher schnell. Wörter/s ohne Pausen ca. 3.7-3.8.
- Pausen: nur 7-15 Wortlücken >0.25 s pro Video (1 alle 4-6 s), mittlere Länge 0.30-0.35 s, maximal 0.54 s (v07: 0.79 s VAD, v06 0.62 s Satzende). Pausen >0.4 s: 0-2 pro Video. Pausen liegen fast nur an Satzenden (0.26-0.62 s, typ. 0.3 s). Kein Pausen-Drama, Rhythmus kommt vom Schnitt.
- Einstieg: erster Ton nach 0.09-0.13 s (v07: 0.25 s); Hook-Satz beginnt praktisch im ersten Frame (3-4 Frames). Ende: 0.13-0.52 s nach dem letzten Wort, danach hartes Ende (kein Ausklang, keine Outro-Stille).
- Grundton: Median F0 189-210 Hz (p10 129-142, p90 284-313 Hz) -> helle Stimme, breiter Umfang (ca. 1.2 Oktaven).
- Spektrum Sprache (Median-Pegel je Band, dB rel. zum Band 150-500 Hz): 40-150 Hz -7..-14; 500-1500 Hz -9; 1.5-4 kHz -16; 4-8 kHz -21; 8-16 kHz -26.
  Anteil Leistung: 150-500 Hz 54-66 %, <150 Hz 14-26 %, 500-2000 Hz 13-19 %, >4 kHz nur 2.6-6 % (Brillanz/Luft >8 kHz 0.7-1.8 %). Spektraler Schwerpunkt 440-750 Hz, 85 %-Rolloff 520-800 Hz. Stimme ist also warm/dunkel mit wenig Luft, kein Präsenz-Boost.

## 3. Musik
- Vorhanden: ja, aber sehr leise und unauffällig. In Sprechpausen sind tonale, teils oktav-/quintgestapelte Linien sichtbar (z. B. v01-Pause 5.0-5.2 s: Spitzen bei 74/144/294/589/1174 Hz = D-Oktaven plus 350/1395 Hz = F; v03 D-F-A; v02 D/A#/A; v06 C/E; v07 B/E). Jeweils andere Tonart je Video. Horizontale, lang gehaltene Linien (0.2-1 s) im Spektrogramm bei 1-6 kHz, keine Drums, keine Bassline.
- Instrumentierung (Spektrogramm-Lesart): weiches Pad/Drone mit Oktav-Grundtönen (60-300 Hz) + glockig/zupfende Einzeltöne 0.8-2.4 kHz (Celesta/Mallet/Pluck) + HF-Schimmer 4-8 kHz. Kein Marsch, kein Beat.
- Tempo: Onset-Autokorrelation (Gesamt, <110 Hz, 1-4 kHz, 5-12 kHz) liefert in allen 7 Videos keinen stabilen Puls (Korrelationsspitzen <= 0.06, nur v07 0.09-0.11 bei ca. 65 BPM); die Peaks streuen zwischen 62-190 BPM je Band. Ergebnis: beatloses Ambient-Bett, kein BPM-Raster, Musik nicht auf Schnitt/Schritte gelockt.
- Pegel: Gesamtpegel (1024er-Fenster, Median) in Sprechpausen -28.5..-33 dB gegenüber Sprache -17..-19 dB = Pausenpegel 11.5-15 dB unter Sprache (Mittel -14.0: v01 -14.9, v02 -15.5, v03 -11.5, v04 -14.8, v05 -12.6, v06 -14.9, v07 -13.9). Das ist die Obergrenze für Musik+Raum+SFX-Reste; 10. Perzentil der Pausen liegt bei -50..-80 dB je Band (Musik/Hall klingt zwischen den Wörtern also teils komplett aus). -> Musik ca. 14 LU oder tiefer unter der Stimme.
- Ducking: nicht trennbar. Die Pausen sind nur 0.25-0.5 s lang, Stimme füllt 63-70 % (VAD) bzw. praktisch 100 % (Wortgrenzen) der Zeit. Kein erkennbares Anschwellen in Pausen >0.4 s (nur 1-3 solche Pausen je Video) -> Musik verhält sich wie konstantes Bett, kein hörbares Pumpen/Aufblühen.
- Keine digitale Stille im Video (nur die ersten 50 ms).

## 4. Sprachfreie Segmente / SFX (Wortzeiten-Maske)
Wortfreie Segmente >=60 ms: 13-26 pro Video (Summe 2.2-3.9 s). Medianer Spitzenpegel darin -19..-28 dB (Stimmspitze ca. -12 dB), also meist 8-15 dB unter der Stimme. Ausreißer mit Spitze >-15 dB und breitbandigem 3-14 kHz-Anteil (Whoosh-/Impact-Kandidaten, 0.2-0.5 s): v01 28.59 (0.28 s), 32.77 (0.21 s), 38.33; v02 4.31 (0.23 s), 21.41, 49.59 (0.47 s); v03 4.11 (0.32 s), 43.84; v05 7.53, 12.71 (0.39 s), 17.62, 61.51; v06 4.33 (0.48 s), v07 30.98 (0.43 s). Das sind ca. 1-3 pro Video, d. h. SFX sind selten und kurz (0.1-0.5 s). Einschränkung: Whisper-Wortzeiten sind auf ca. 0.05-0.1 s ungenau, ein Teil (Zischlaute, Atmer) ist Stimme.
- Bildabgleich (Frame-Diff + Phasenkorrelation, `match.py`): Zuordnung SFX->Schnitt/Kamerabewegung ist statistisch nicht von Zufall zu trennen (Treffer +-8 Frames: 25-31 % gegen 13-28 % Zufallsrate); der Detektor ist mit Dauer-Bewegung (Median Frame-Diff 8-9) zu grob. Belegt durch Sichtprüfung sind nur 2 Fälle: v01 Überblendung Tag->Nacht (Dissolve 33.03-33.2 s) mit breitbandigem Ereignis 32.77-32.98 s (-12.9 dB) -> SFX läuft dem Bild ca. 6-8 Frames voraus; v02 Überblendung Büro 4.5-4.8 s mit Ereignis 4.31-4.54 s -> 3-8 Frames voraus (unsicher, evtl. Wort). Übergänge sind weiche Überblendungen (ca. 0.1-0.2 s), keine harten Schnitte; harte Cuts sind selten (v01: 8, v04: 10 erkannte Peaks).
- Kein klarer Riser vor Payoff gefunden; nirgends wiederholte Impact-Salven; keine Foley-Dichte wie in unserem Bridge-Short (dort 100+ Cues).
- Laute LF-Impacts (<110 Hz) sind nicht eindeutig von Stimm-Sub (Wort-Einsätze) trennbar.

## 5. Vergleich mit SKILL.md / mix.py
| Parameter | unser Standard (mix.py/sfx.py) | Referenz | Abweichung |
|---|---|---|---|
| Integrierte Lautheit | TARGET_LUFS -15.0 | -17.1 (-17.0..-18.7) | wir +2 LU |
| True-Peak-Decke | CEIL_DBTP -1.2 | -2.2 (-1.3..-3.1) | wir lauter/dichter |
| LRA | 2.6 | 1.8-3.3 | gleich |
| Musik rel. Stimme | MUSIC_TARGET -9.5..-12 (Standard "+3 dB") | <= -14 (Pause als Obergrenze) | wir mind. 2-5 dB zu laut |
| Ducking | DUCK_DB -3, att 0.07 s, rel 0.45 s + DIPS | keines erkennbar, konstantes Bett | wir pumpen hörbar |
| Musikstil | Marsch 120 BPM, Beatraster = Bildschritt | beatloses Pad/Pluck, Tonart je Video, kein Puls | anderer Charakter |
| SFX | -6 dB ggü. "naive" je Event, viele Cues, Ambiencebetten | wenige (1-3 / Video), kurz, in Wortlücken, Pegel nahe Stimmspitze in den Lücken | wir deutlich dichter |
| Stille | Dropout/Stop vor "Then," und stumme Passagen | nie Stille, Bett läuft durch | |
| Stimme | nur Gain | F0 ca. 200 Hz, 4-8 kHz -21 dB rel. 150-500 | Spektrum prüfen (gleiche Skripte) |

## 6. Konkrete Zielwerte / Änderungen
- `mix.py`: `TARGET_LUFS = -16.5` (Referenz -17.1; -16.5 bleibt knapp lauter, Plattform normalisiert ohnehin), `CEIL_DBTP = -2.0`, LRA Ziel 2-3 LU beibehalten.
- `mix.py` `MUSIC_TARGET`: alle Sektionen auf ca. -14 LU rel. Voice (Spanne -13 laute Hook/Payoff bis -16 ruhige Passagen); statt "+3 dB" künftig "Bett -14 LU, kein +3". `DUCK_DB`: von -3 auf -1.5 dB, `rel` 0.45 -> 0.25 s, DIPS-Liste nur noch für Payoff-Wörter (max 2 pro Video). Keine Dropout-Stille (Bridge-"dead stop") als Standardmuster; Bett läuft durch.
- Musikpegel messen mit den Pausen-Median-Skripten (`an2.py`): Gesamtpegel in Wortlücken soll 12-15 dB unter Sprachmedian liegen (gleich für unser Master prüfen).
- `music.py`: Marsch/BPM-Raster ersetzen durch beatloses Ambient-Bett: 1 Tonart pro Video (Drone Oktaven 60-300 Hz, 2-4 Akkordtöne als Pad, 0.8-2.4 kHz weiche Pluck/Mallet-Einzeltöne alle 0.5-2 s ohne Raster, leichter 4-8 kHz-Schimmer); Akkordwechsel nur alle 8-16 s; Lautstärke konstant (+-2 dB), kein Crescendo.
- `sfx.py`: SFX_DB -6 beibehalten nur für Events, die auf Stimme fallen; Events, die in eine Wortlücke (>=0.25 s) gelegt werden, 0 dB (Pegel bis Nähe Stimmspitze, -3 dB unter Voice-Peak). Anzahl: 1-3 breitbandige Whoosh/Impact (0.2-0.5 s) pro 10-20 s statt Dauer-Foley; Ambiencebetten weglassen oder <= -30 LUFS-Stem. Lead: Übergangs-SFX 6-8 Frames (0.2-0.25 s) VOR Dissolve-Beginn starten (aus 2 Belegen, unsicher).
- Stimme: Einstieg 3-4 Frames nach Beginn (0.1 s), Ende 0.15-0.3 s nach letztem Wort hart schneiden; Satzende-Pause ca. 0.3 s, Wortlücken >0.25 s nur 1 alle 4-6 s; Sprechtempo 3.6 Wörter/s anpeilen (v04 niedrigster 3.3, v05 höchster 3.8).

## 7. Neu gegenüber altem Skill
- Lautheit/Ceiling lauter als Referenz (-15 vs -17.1), Musik nicht +3 dB sondern leiser (<= -14 LU).
- Referenz-Musik beatlos, tonal, ohne Marschraster; kein Ducking-Pumpen; keine Stille-Dropouts.
- SFX sehr sparsam; Überblendungen statt Cuts; SFX eher kurz davor.
- Stimme: F0 ca. 200 Hz, warm (nur 3-6 % >4 kHz), 3.6 Wörter/s, harter Einstieg bei 0.1 s.

## 8. Top-5 Verbesserungen
1. `TARGET_LUFS -16.5`, `CEIL_DBTP -2.0` in mix.py (Referenz -17.1/-2.2).
2. `MUSIC_TARGET` auf ca. -14 LU rel. Voice für alle Sektionen; "+3 dB"-Regel in SKILL.md streichen.
3. `music.py`: beatloses Pad/Pluck-Bett pro Video-Tonart statt Marsch/BPM-Raster.
4. `sfx.py`: SFX-Anzahl auf 1-3 pro 10-20 s reduzieren, in Wortlücken platzieren, 6-8 Frames vor Überblendung starten.
5. Ducking mild (-1.5 dB, 0.25 s Release), keine Stille-Dropouts; Voice-Einstieg 0.1 s, Ende 0.15-0.3 s nach letztem Wort.
