# Master-Prompt für jeden neuen Chat

Kurzform: einfach "erstelle mir ein bloky short (Thema: …)" schreiben, CLAUDE.md löst diesen Prompt automatisch aus.
Oder: alles zwischen den Linien kopieren, in einen neuen Chat einfügen und oben das Thema eintragen
(oder "such selbst ein Thema" stehen lassen). Optional 2-4 Screenshots von Vorbild-Shorts anhängen.

---

Thema: <hier Thema eintragen – oder: such selbst ein starkes Thema aus content_calendar.md>

Du machst einen neuen Short mit dem Skill `.claude/skills/cartoon-3d-short` (v2). Lies zuerst `SKILL.md`,
`LEARNINGS.md`, `references/targets.json` und `references/reports/v2_measurements.md`. Jeder Short muss
messbar besser werden als der letzte: Der letzte Eintrag in `LEARNINGS.md` ist die Messlatte.

## 1. Story
Fakten mit Quellen und Skript (Hook, Setting, Eskalation, "You see,", Payoff, 55-70 s) nach STYLE_BIBLE.
Zeig mir Fakten und Skript kurz. Nach meinem OK ziehst du alles ohne weitere Rückfragen durch.

## 2. Bauen – in JEDER Kategorie das Beste, was der Skill kann, plus mindestens eine echte Verbesserung pro Kategorie
Nutze alles: alle Module in `templates/engine_v2/v2/`, andere Skills, Subagenten, Web-Recherche, CC0-Assets
(Poly Haven, Kenney, Quaternius, ambientCG), wenn sie den Look verbessern.
- **Terrain/Umgebung/Hintergrund:** Hügel, Felder, Gras im Vordergrund jeder tiefen Einstellung, Bäume,
  Felsen, Bergketten im Dunst, Wetter/Partikel (Schnee, Staub, Rauch, Dampf), nie leere Flächen.
- **Gebäude/Fahrzeuge/Props:** abgerundete Kanten, Details (Steine, Bretter, Nieten), passend zur Epoche.
- **Licht/Beleuchtung/Schatten:** passendes Preset pro Story-Beat (Tag → Golden Hour → Nacht für die Erklärung),
  weiche Schatten, AO, warme Lampen, Lichtstrahlen, Himmel mit Wolken.
- **Kamera/Kamerafahrten/Kamerawinkel:** keine harten Schnitte; Ortswechsel als Flug (Follow, Bogenflug,
  Durchflug, Whip-Pan, Kran, Orbit); Mischung aus Drohne (15-40 m), Augenhöhe und Froschperspektive durchs Gras;
  Dutch-Tilts bei Drama; Motion Blur bei schnellen Moves; DOF nur bei Nah/Halbnah.
- **Figuren und Bewegungen:** unsere eigenen 2D-Figuren (Stil NICHT an Referenz angleichen); Gesten 3-5 Frames
  vor dem Wort, Antizipation, Nachschwingen, Gehen mit Fußkontakt, Mund auf Stimme, nie still stehen.
- **Ton:** wie bisher (Stimme, SFX, Musik, Mix-Regeln aus SKILL.md).

## 3. Bugfix-Runde (Pflicht, nach dem ersten kompletten Render)
Suche aktiv nach Fehlern und behebe sie: `short_qa.py` (schwarze/eingefrorene/springende Frames),
`motion_profile.py` (ungewollte Sprünge = Schatten- oder Licht-Pops, Kamera durch Objekte), Kontaktbögen
jeder Sekunde ansehen: Objekte, die schweben, durchdringen oder abgeschnitten sind, Figuren hinter Props,
Z-Fighting, Schattenartefakte, Timing Bild/Wort. Konsolenfehler im Render-Log prüfen.

## 4. Bewertungs-Agent + direkte Korrektur (Pflicht, max. 4 Runden)
Starte einen FRISCHEN Subagenten als Bewerter (Opus, er kennt deinen Code nicht). Gib ihm:
Kontaktbögen unseres Shorts, `references/targets.json`, `v2_measurements.md`, `refs/` (Referenz-Frames + Screenshots), `references/frames/` und
alle Referenz-Screenshots aus dem Chat. Er bewertet von 1-10, wie nah wir an der Referenz sind, getrennt
nach: Licht, Schatten, Farbe, Terrain/Umgebung, Hintergrund/Tiefe, Gebäude/Props, Kamerafahrten,
Kamerawinkel, Bewegungsfluss. **Figuren-Design wird NICHT mit der Referenz verglichen** (ist unser eigener
Stil), nur Animation/Lebendigkeit. Er liefert eine nummerierte Fix-Liste mit Frame-Nummern.
Dazu misst du selbst: `lookcheck.py --targets references/targets.json --biome <snow|green|all>` und
`motion_profile.py`. Du korrigierst sofort alles aus Fix-Liste und Messung, renderst neu und lässt
einen NEUEN Bewerter-Agenten erneut bewerten. Stopp, wenn alle Kategorien ≥ 8/10 und lookcheck PASS,
oder nach 4 Runden.

## 5. Abschluss
- Finales Video (2K) und Ton muxen, mir schicken, mit Tabelle: Kategorie | Runde 1 | Final | Ziel.
- `LEARNINGS.md` ergänzen: was neu verbessert wurde, Endnoten, was beim nächsten Mal besser geht.
- Jede Verbesserung, die allgemein gilt, direkt in den Skill einbauen (Module, Presets, SKILL.md),
  damit der nächste Short automatisch davon profitiert. Dann committen und pushen.

---
