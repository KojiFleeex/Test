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

## Einmalige Einrichtung (pro Cloud-Session)
```bash
git clone --depth 1 https://github.com/Leonxlnx/earshot /home/user/leonxlnx/earshot
python3 -m venv /home/user/earshot-venv
/home/user/earshot-venv/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
/home/user/earshot-venv/bin/pip install "earshot[listen] @ file:///home/user/leonxlnx/earshot"
HF_HUB_DISABLE_XET=1 /home/user/earshot-venv/bin/earshot doctor --fetch   # Hör-Modelle, ca. 1,1 GB
```
