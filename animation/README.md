# Animation (Cartoon-3D-Shorts, v2)

Hier liegt alles, um künftige Videos im Referenzstil in besserer Qualität zu produzieren.

| Ordner | Inhalt |
|---|---|
| `skill/` | Der Skill `cartoon-3d-short`, aktualisiert auf v2. Vor jedem neuen Video nach `~/.claude/skills/cartoon-3d-short/` kopieren. Einstieg: `skill/SKILL.md`, Abschnitt "v2 upgrade". |
| `skill/references/STYLE_BIBLE_v2.md` | Die konsolidierte Stil-Bibel v2 mit Zahlen und Top-15-Regeln. |
| `skill/templates/kit/` | Neue Bausteine: Kamera, Licht-Stimmungen, Effekte, Gesichter, Infografiken, Captions, Shot-Planer. |
| `skill/templates/bridge/` | Das 3D-Template. Neu: Nacht-Stimmung, eingefärbte Ink-Linien, Meer-Modus mit Schaum. |
| `skill/templates/audio/` | Mix-Zielwerte v2 und `music_pad.py`, ein beatloses Musikbett. |
| `analysis/` | 14 Analyse-Berichte zu den 7 Referenzvideos sowie Transkripte mit Wortzeiten. Bilder und Videos liegen nur lokal und werden nicht committet. |
| `proof/` | Test-Renders der neuen Bausteine. |

Vergleichsbasis (v5) ist "Why Sailors Carried Storm Oil", siehe `analysis/shots_v05.md`.

Installieren in einer neuen Sitzung:

```bash
mkdir -p ~/.claude/skills && cp -r animation/skill ~/.claude/skills/cartoon-3d-short
```
