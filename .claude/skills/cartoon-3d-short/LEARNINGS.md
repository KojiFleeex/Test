# LEARNINGS – Logbuch pro Short (neuester Eintrag unten = Messlatte für den nächsten)

Format pro Eintrag:
## <Datum> – <Titel>
- Bewerter-Noten final (1-10): Licht · Schatten · Farbe · Terrain · Hintergrund · Props · Kamerafahrten · Winkel · Bewegung
- lookcheck (biome): FIX-Anzahl Runde 1 → final; motion: hold % / fast % / cuts
- Neu verbessert (in den Skill eingebaut): …
- Bugs gefunden + Ursache: …
- Nächstes Mal besser: …

## 2026-12-11 – v2-Demo "Snow Rail" (5 s Test, kein Voll-Short)
- Bewerter-Noten: noch keine (Demo vor Einführung des Bewerter-Agenten)
- lookcheck (snow): 7 FIX → 4 FIX nach 3 Runden (offen: Spitzlichter, Detail, Himmelsanteil)
- motion: hold 46 % (Ziel ~20 %), fast 7 % (Ziel 30-40 %), 1 Sprung (Whip-Pan)
- Neu: v2-Renderkern (Licht, Terrain, Props, 2D-Rig, Kamera), lookcheck/motion_profile/voice_env, targets.json
- Bugs: Env-Map wurde pro Frame neu gebacken (50 s/Frame); Schattenbereich sprang (wirkte wie Schnitt);
  Kamera tauchte beim Rig-Übergang durch die Schienen → `move(prevRig(f0), …, arc)` mit blend 0
- Nächstes Mal besser: mehr Kamerabewegung (Ziel-Profil treffen), Szenen dichter füllen (Detail-Wert),
  Weitwinkel nach oben neigen (Himmel 20-30 %), Dampf/Schnee-Partikel fehlen noch

## 2026-12-11 – "The Tower That War Saved" (Pisa, 66,6 s, erster Voll-Short mit v2 + Bewerter-Loop)
- Bewerter-Noten (frische Opus-Agenten, 1-10) R1 → R2 → R3 → final:
  Licht 4→6→5→6 · Schatten 3→5→4→4 · Farbe 4→6→6→6 · Terrain 4→4→4→4 · Hintergrund 4→4→4→5 ·
  Props 5→6→6→7 · Kamerafahrten 4→5→5→6 · Winkel 4→5→5→5 · Bewegung 4→5→6→7 · Figuren-Animation 3→4→5→4
- lookcheck (green): 5 FIX → 0 FIX (alle PASS, detail 4,1 → 6,6 mit Nachschärfen)
- motion: Sprünge 39 → 2; hold 49 % → 20 % (Ref 24); fast 19 % → 24 % (Ref 29); 3,9 Moves/10 s
- Neu verbessert (im Skill): `campanile()` + `scaffold()` Props; GPU-Harness (ANGLE d3d11, 0,15 s/Frame);
  `t_story.html?story=`, `stills.cjs`, `sheet.py`, `scripts/review_sheets.py`; Engine-Hooks `timeAt`/`afterLook`,
  `localClippingEnabled` (Gruben-Schnitt); Vignette milder (.22); Abschnitt "Camera + light continuity" in SKILL.md
  (Richtungs-Slerp, Burst-Ease statt outExpo, Drohnen-Drift, Licht-Crossfade, Lampen mitblenden, aus Grube erst steigen);
  Nachschärfen beim Encode; Turm-Innenräume warm statt schwarz.
- Bugs + Ursache: 39 "Schnitte" = harte Preset-Wechsel (Licht/Lampen in 1 Frame), outExpo (20 % Weg im 1. Frame),
  gelerpter Blickpunkt (180°-Schwenk in 2 Frames), Kamera durch Grubenkante; schwarze "Löcher" im Turm = dunkle Türfüllungen;
  Ranken wuchsen durch Gruppen-Skalierung in die Wand; Sound: `widen()` auf 66-s-Bett → 12 GB (nur auf kurze Events anwenden).
- Ziel ≥ 8 in allen Kategorien NICHT erreicht (Stopp nach 4 Runden). Schwächste: Schatten 4, Terrain 4, Figuren 4.
- Final-Messung (2K): lookcheck ALL PASS (nach Encode-Lift), motion 0 Schnitte, hold 17 %, fast 25 %, 3,8 Moves/10 s; -15 LUFS.
- Bewerter-Streuung: verschiedene frische Bewerter weichen ±1 ab - Trends über Runden zählen, nicht einzelne Noten.
- Nächstes Mal besser (größte offene Lücken laut Bewertern): Terrain als Patchwork-Felder mit Wegen/Baumgruppen statt
  flacher Ebene; Mittelgrund-Ebenen (Dorf, Hecken) vor den Bergen; mehr Figuren im Vordergrund mit Neben-Aktionen
  (Tragen, Zeigen, Reagieren) und Gesichter zur Kamera; eine hohe Luftaufnahme (green_13) statt vieler Turm-Untersichten;
  Requisiten-Gags (Banane, Schwamm) mit Textur/Form statt Grundkörper; Bewegungsunschärfe max .15.
- Größte Hebel laut Abschluss-Bewerter: Kontaktschatten unter JEDER Figur/Prop sichtbar machen; satter Kobalt-Himmel,
  Dunst nur auf Fernbergen; dichtes Set-Dressing ohne sichtbare Asset-Wiederholung; Dialog-Beats mit 3-5 Figuren auf
  Augenhöhe; Neben-Bewegung aller Figuren; kurzes Settle (hold) auf jeder Pointe (Ziel hold ~24 %).
