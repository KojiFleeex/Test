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
