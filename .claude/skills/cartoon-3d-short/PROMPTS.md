# Prompts für den cartoon-3d-short Skill (v2)

> Für jeden neuen Chat: siehe `MASTER_PROMPT.md` im Repo-Root.

## 1. Neuer Short (Standard)
```
Nutze den Skill cartoon-3d-short (v2). Thema: "<Titel / Story-Idee>".
Referenzen liegen in refs/ (Screenshots/MP4 der Vorbild-Shorts).
Ablauf: Fakten + Skript zuerst zeigen, nach meinem OK alles durchziehen.
Pflicht: Selbstkorrektur-Schleife (lookcheck + motion_profile + Side-by-Side) bis alles PASS ist,
max. 4 Runden pro Shot. Zeig mir am Ende die Messtabelle (Referenz vs. unser Video).
```

## 2. Wenn das Licht/der Look nicht passt
```
Look-Schleife nochmal für Shot(s) <X>: <zu dunkel / zu flach / zu bunt / Schatten braun / zu blockig>.
Vergleiche erneut mit refs/ per lookcheck.py und sbs_sheet.py, wende die vorgeschlagenen Regler an,
render neu und zeig mir vorher/nachher nebeneinander.
```

## 3. Wenn die Kamera zu statisch / zu hektisch ist
```
Kamera-Check: motion_profile.py auf unser Video und die Referenzen. Ziel: hold ~20 %, fast 30-40 %,
keine harten Schnitte, Ortswechsel als Kamerafahrt (Fly-through / Follow / Whip-Pan).
Passe den sequence()-Plan in der Story an und render die betroffenen Sekunden neu.
```

## 4. Wenn Figuren steif wirken
```
Figuren-Check Shot <X>: mehr Antizipation vor Gesten, Gewichtsverlagerung im Idle, Overshoot,
Hut/Kleidung mit Nachschwingen, Gesten 3-5 Frames vor dem Wort. Kontaktbogen mit 12 Frames zeigen.
```

## Tools, die der Skill dabei benutzt
| Tool | Zweck |
|---|---|
| `scripts/lookcheck.py` | misst Helligkeit, Kontrast, Sättigung, Schattenfarbe, Detail, Himmel gegen refs/ → konkrete Regler |
| `scripts/motion_profile.py` | misst Kamerasprache (Stillstand, Tempo, Zoom, Schnitte) |
| `scripts/sbs_sheet.py` | Side-by-Side unser Frame vs. Referenz zum Anschauen |
| `scripts/voice_env.py` | Lautstärke pro Frame → Mundbewegung |
| `harness/run_seq.sh` | schnelle Test-Renders ohne Remotion (headless) |
| Skill `eyes` | Video als Agent "anschauen" für die finale Sichtprüfung |
