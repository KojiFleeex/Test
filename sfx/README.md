# SFX-Workflow: Openverse → earshot → Video

1. **Openverse** sucht passende Sounds (nur CC0 / Public Domain / CC BY, also auch für monetarisierte Videos).
2. **earshot** (github.com/Leonxlnx/earshot) hört sich alle Kandidaten an und bewertet sie gegen deine Beschreibung (z-Wert, „strong / plausible / weak“). Der beste gewinnt.
3. **ffmpeg** legt den Gewinner an die Sekunde im Video, mit eigener Lautstärke, über die vorhandene Tonspur.

## Cue-Datei (pro Video)
```json
[
  {"time": 3.0,  "query": "ceramic pot shatter",    "volume": 0.6},
  {"time": 10.0, "query": "distant thunder rumble", "volume": 0.5, "max_seconds": 8}
]
```
`query` auf Englisch, so konkret wie möglich: earshot bewertet gegen den vollen Text, die Openverse-Suche kürzt ihn bei Bedarf.

## Starten
```bash
python3 sfx/sfx_workflow.py run "Video.mp4" cues.json -o "Video (sfx).mp4"
```
Einzelschritte: `search "query"` und `rank "query" DATEIEN...`.

Bei CC-BY-Sounds entsteht neben dem Video eine `.credits.txt` mit der Namensnennung für die Videobeschreibung.

## Einrichtung
Passiert automatisch: Das Setup-Skript der Cloud-Umgebung installiert earshot nach `~/.earshot` und lädt die Hör-Modelle (ca. 1,1 GB). Openverse braucht keine Installation und keinen Key.
Prüfen: `~/.earshot/venv/bin/earshot doctor`
