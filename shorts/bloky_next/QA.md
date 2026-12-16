# QA · Qualitätstest "Die Hochzeitstorte" (Stand 2026-12-16)

Status je Punkt: **belegt** · **Mangel** · **ungeprüft** · **entfällt**. Beleg = Datei in `qa/` oder Video. Keine Note, keine Zuschauerprognose.
Videos: `torte_A_1080.mp4`, `torte_B_1080.mp4`, Review `torte_*_review_720p.mp4` (< 2 MB), Vergleich `torte_AB_vergleich_720p.mp4` (links A, rechts B, Ton aus A = gleich).
Bögen (alle selbst geöffnet): `qa/A_180_sheet.jpg`, `qa/B_180_sheet.jpg` (8-Frame-Takt, 180 × 320), `qa/B_180_sheet_grau.jpg`,
`qa/A_dicht_kontakt.jpg` / `qa/B_dicht_kontakt.jpg` (jeder 2. Frame 0,27-1,33 s), `qa/neutral_vs_licht_B_f14_f26.jpg`, `qa/blicktest_augen_weiss.jpg`,
`qa/haende_finger_B_A_5-6s.jpg`, `qa/A_180x320_stumm.mp4`, `qa/B_180x320_stumm.mp4`, `qa/audio_nur_mono16k.wav`.

## Ziel des Auftrags: stummes Bild reicht für Ziel, Einwand, Folge
| Prüffrage | Status | Beobachtung (Zeitcode) |
|---|---|---|
| Ausgangslage erkennbar (180 × 320) | belegt | A 0,00: Tobi hinten links mit Spritzbeutel, Torte, gestreifter Halm, Maras Kopf rechts. B 0,27: Halm + Hand im Makro, Tobi unscharf links |
| Frage bis 3 s | belegt | Halm kommt in die Creme (0,45), Tobi stoppt und reißt Augen/Mund auf (A 0,53, B 0,87-1,33) |
| Ziel stumm | belegt | Mara drückt den Halm durch die Creme (A 0,27-0,60, B 0,27-0,80, Hand umfasst den Halm) |
| Einwand stumm | belegt | B 1,07-2,40: Schreck → Sorge → gekränkte Mundwinkel; 3,2-4,5: Brauen runter, Mund spricht |
| Konsequenz stumm | belegt (teilweise) | 6,4-7,7: sechs Halme stehen im Ring, Creme-Kragen am Fuß, Torte steht. Dass die Torte **trägt**, sagt erst das spätere Schnittmodell (nicht im Test) |
| Wer reagiert worauf | belegt | Tobis Blick folgt dem Halm (Pupillen 3 Frames nach dem Stopp), Mara wirft ab 4,78 einen Blick zu Tobi, Tobi reagiert erst danach (Hand 5,3-5,6 s) |
| Ende verändert frühe Geste | entfällt im 8-s-Test | gepflanzt: Becher mit Halm links ab 0,00 (A 0,00 Tischrand, B 1,07-2,13 unten), Fleck auf Tobis Schürze (B 1,07 ff.) |
| Graustufen | belegt | `qa/B_180_sheet_grau.jpg`: Gesichter, Hand, gestreifter Halm, Perlen bleiben getrennt lesbar |
| Neutral vs. Licht (Kontakt ohne Material) | belegt | `qa/neutral_vs_licht...`: Hand-um-Halm und Tobis Gesicht lesen sich im Tonbild gleich; die Bewegung trägt, nicht das Material |

## Figuren
| Punkt | Status | Beobachtung |
|---|---|---|
| Blickziel im Raum | belegt | Blicktest: Ziel rechts → Pupillen rechts, links → links, oben → oben, Kamera → Mitte. Mara blickt 5,1-5,9 s hoch zu Tobi (er ist 0,3 größer; Probe `probe_gaze`) |
| Auge zeigt Blick bei Halblid | Mangel | Mara („deadpan", Lid 48 %) verdeckt Pupille bei Blick nach oben (Blicktest erste Fassung, `deadpan`) → bei Blick-Schlüsselmomenten `open` höher setzen |
| Reaktion gestaffelt | belegt | B 0,87-1,33 s: Stopp (3 f) → Pupillen → Kiefer → Tülle hoch (0,84-1,0) → Blick zu Mara (1,15) |
| Silben | belegt (Technik), ungeprüft (Wirkung) | Mundformen wechseln mit der Tonspur (3,0-4,4 / 4,8-6,3 s); ob es im Takt wirkt, braucht Echtzeit mit Ton |
| Hand gebunden | belegt | Probe: Abstand Hand–Griffpunkt Mara 0,00-0,04 (0,25 nur beim 3. Nachgreifen 6,5 s); Tobi 0,00 |
| Hand deckt Augen | belegt | B 5,6-6,1: Handfläche vor den Augen, Finger gespreizt, Pupillen schauen durch |
| Finger sehen aus wie Finger | belegt nach Runde 2 | Hände jetzt off-white mit dünner Kontur (`handColor`), Griff am Halm 0,47 s und offene Hand vor den Augen 5,67 s lesen sich klar (`qa/runde2_haende_licht.jpg`); B-Videos noch mit schwarzen Händen |
| Kleidung nachschwingen | ungeprüft | Schürzenbänder mit 0,11 s Verzögerung gebaut, in keinem Shot sichtbar (hinter dem Körper) |
| Sockel am Boden | belegt | A 5,0-6,1: beide Sockel stehen auf dem Boden, Tobis Schritt 2,75 s rutscht (Gleiten, kein Schweben) |

## Kamera
| Punkt | Status | Beobachtung |
|---|---|---|
| A: Wissen/Beziehung ändert sich | belegt | 0-0,8: Fehler und Reaktion im selben Bild (Beziehung); 5,0-6,1: beide Gesichter im Bild; 6,33: Wechsel zur Ringansicht |
| A: Gesichtslesbarkeit | belegt nach Korrektur (2026-12-16) | vorher 1,07-2,40 s Gesicht halb geschnitten; jetzt Tobi komplett im Bild 0-2,3 s (Schreck 0,8, Sorge 1,33, gekränkt 1,83), Gesicht bei 180 px klein aber lesbar (`qa/A_180_sheet.jpg`) |
| B: Reihenfolge Fehler → Helfer → Absicht | belegt | Makro 0-0,8 (Fehler), Tobi mittel 0,8-3,0 (Helfer), Tobi Nah 3-5 (Einwand), Mara Nah 5,0-5,5 (Absicht, Blick + Braue), Tobi durch die Finger 5,6-6,3, Ringansicht 6,3-8 |
| B: Makro-Störung | Mangel | 0,0-0,8: schwarzer Kopfbogen von Maras Mütze ragt oben rechts ins Bild, unruhig |
| Draufsicht 6,3-8: Köpfe | Mangel (gering) | beide Köpfe am Bildrand als Vordergrund; nicht störend, aber sie verdecken die linke Torte |
| Near-Plane, Sprünge, Fokus | ungeprüft | `camcheck.cjs` nicht auf diese Story angepasst; Projektionsprobe zeigt Köpfe im Bild; kein Einzelframe mit Clipping gesehen |
| Schärfeführung | belegt | A/B: Fokus folgt Halm → Tobi → Mara; 8-Frame-Rack, Hintergrund weich |

## Material, Licht, Welt
| Punkt | Status | Beobachtung |
|---|---|---|
| Creme glaubwürdig | belegt | zwei Eigenschaften: Dellenpit mit Rand am Halmfuß (A 0,47 1080 p) und Creme-Kragen am Halmfuß (Ringansicht A/B 6,4-7,7 s) |
| Holz/Tisch | gebessert (Runde 2), Restmangel gering | Tischplatte wirkt dunkel gestreift, Kante gebändert (B 6,4 ff. unten) |
| Raum vollständig | belegt (Kulisse) | Wand, Fenster, Regal, Töpfe, Tür, Sack, Rückkonter, Tisch; nur von hinten/links gesehen, Tür und Sack nie im Bild |
| Sonne durch Fenster | gebessert (Runde 2): Sonne 3,8 → 5,2, Env 0,9; Torte warm modelliert, Schatten klarer | Gesichter weiter ohne eigenes Kantenlicht; Fensterkühl gegen Raumwarm nur angedeutet (Backlog) |
| Hintergrund-Rauschen/Flimmern | ungeprüft | im Standbild keins; Echtzeit nicht beurteilbar |

## Ton (nur Technik prüfbar)
- belegt: Integriert −16,3 LUFS, True Peak −2,6 dBFS (ebur128); vier Zeilen, keine Überlappung; **alle vier Zeilen mit unserer Erzählerstimme** (Bloky Algenib, Creator-Regel 2026-12-16), Tobi und Mara nur über Tempo/Betonung unterschieden (`instruct`); ob das ohne Stimmwechsel als Sprecherwechsel lesbar ist, ist **ungeprüft (U1)**. Erste Fassung mit drei Profilen verworfen.
- **ungeprüft (U1, U2):** Klang, Betonung, Lippensynchronität in Echtzeit, Geräusche auf kleinen Lautsprechern. `qa/audio_nur_mono16k.wav` liegt bereit.
- Geräusche aus Ereignissen (0,45 / 0,78 / 1,05 / 1,62 / 5,12 / 6,46-7,72): synthetisch, provisorisch.

## Nicht gebaut / ungeprüft
Tür-Lichtstreifen, Tablett-Verdeckung, Becher-Schwappen, Schnittmodell, Rückblende, Profil-/3/4-Test der Gesichtsebene, Loslassen mit Gegenspannen, Musik.

## Externe Schritte
X1 (ChatGPT) und X2 (Creator) stehen aus. Kameraentscheidung unten ist meine technische Empfehlung.

## Entscheidung Kamera
Creator hat A gewählt (siehe `ENTSCHEIDUNGSLOG.md`, E-01 bleibt meine technische Empfehlung B). A wurde einmal korrigiert und neu gerendert; Ton und übrige Shots unverändert.
