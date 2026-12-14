# Copper · Analyse V1 → V2 und Projektabschluss (2026-12-14)

V1 = Tag `copper-v1` (9f8a267, nach EINER Korrekturrunde aus dem ChatGPT-Review). V2 = 5a9e2b5 (Regie V2 von ChatGPT, ein Vollrender).
Grundlage: Vorher/Nachher-Bögen `qa/v2/01…11_*.jpg` (oben V1, unten V2, gleiche Sprecherframes), selbst angesehen. Keine Noten.
Gleich geblieben: Figuren, Sockel, Diorama, Sprechertext, Timing, Untertitel. An diesem Video wird nichts mehr geändert oder gerendert.

## Was V2 nachweislich besser macht (Beleg = gleicher Frame V1 vs. V2)
| Bereich | V1 | V2 | Beleg | Allgemeine Regel → wo dauerhaft |
|---|---|---|---|---|
| Hook / Loop | Hose an Wäscheleine, Kupfer als oranger Ziegel-Look | Figur hält das Requisit neben dem Gesicht vor glänzender Kupferhaut, Ende = Bild 0 | 01, f 24/52/1905 | Hook = Requisit + Figur + Material, Requisit-Loop → REGIE_TEMPLATE Mindeststandard, ANIMATION_LIBRARY Übergänge, `refs/copper_v2_hook_hose` |
| Metall | flach, ziegelartig (heller Kai im Env) | Platten mit Lichtkante, breites weiches Glanzband | 01, 02 f 180/192 | `reflect.js studioEnv` + `glossBand` (Modul), VISUAL_STANDARDS Material |
| Mechanismus | Muschel auf Holz, Tunnel nur behauptet | Schnittmakro, Tunnel wächst hinter der Muschel, Auge im Loch | 03, f 366/392/420 | Schnittmakro + Gag durchs Loch → ANIMATION_LIBRARY, `refs/copper_v2_bohrmakro` |
| Aufzählung | Requisitenparade (Teer/Haar/Haut nebeneinander) | ein Brett, jedes Mittel mit eigener Bewegung, Hände greifen | 04, f 500-620 | Mittel-Werkbank → ANIMATION_LIBRARY, Mindeststandard, `refs/copper_v2_werkbank` |
| Zeit / Wirkung | Bewuchs als Zustand | Zeitraffer an fester Kamera + Zwillingsrennen | 05, f 650-735 | Zeitraffer + Vergleich zweier Gleicher → ANIMATION_LIBRARY, Mindeststandard |
| Vorbote | Rost erst mit dem Wort | Krümel fällt, Blick folgt, dann hoch zum Bolzen | 06, f 951/955/960 | Vorbote vor dem Ursachensatz → ANIMATION_LIBRARY, Mindeststandard |
| Schilder | übereinander, unteres in der Untertitelzone | nebeneinander auf ~45-50 % | 09, f 1560/1600 | VISUAL_STANDARDS Komposition, [CM-27] |
| Übergang | Schnitt Schmiede → Ende | Glanz auf neuem Bolzen → Glanz an der Hose | 11, f 1804/1826 | Glanz-Übergabe → ANIMATION_LIBRARY |
| Kamera | Kriechen schob Figur aus Halten | `noCreep`-Halte, Kamera aus reinen Posen | 01, 11 | `camera.js camTrack` (Modul), [CM-28] [CM-29] |

## Nicht besser oder offen (bleibt so, kein weiterer Render)
- Werft 5,8 s: Arbeiter-Abgang nur angeschnitten · Kerbe 48,5 s schwach · weiße französische Wimpel 56-57 s schwach ·
  Teerrumpf 21-24 s liest sich nicht als Holz · Krümel auf dem Handy klein (ungeprüft).
- Ungeprüft: Echtzeit-Fluss (U3, v. a. Peitschenschwenk 6,9 s und Loop), Wirkung (U4), Ton (U1), Handy-Farbe (U5).
- Extern: ChatGPT-Review von V2 (X1) und Creator-Freigabe (X2) ausstehend.

## Was der nächste First Take dadurch automatisch hat
1. `REGIE_TEMPLATE.md`: Spalte „Beleg-Frame“ und Abschnitt **Erstdurchgang-Mindeststandard** (10 Punkte aus dieser Tabelle).
   `regie_qa.py gate` lehnt ab, solange Sinneinheiten ohne `f <nr>` sind oder ein Punkt weder abgehakt noch „entfällt: Grund“ ist.
2. Module: `camera.js camTrack/burstEase/camS` (statt Kopie pro Story), `reflect.js studioEnv/glossBand`.
   Beleg: Copper-Frames vor/nach der Umstellung pixelgleich (6 Picks), `?glosstest=1` zeigt das Band auf der Hose.
3. Referenzszenen `refs/copper_v2_*` für `refcompare`; Regressionsbasis auf V2 übernommen (`regress` 0 verändert).
4. QA_TEMPLATE P16 (Satz-Tabelle, Handygröße) und P17 (Pick = Sequenz); COMMON_MISTAKES CM-28/29, CM-03/07 an der Ursache behoben.
