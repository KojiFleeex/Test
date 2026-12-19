# Krog-Kanal – Playbook für neue Chats

Kurz: Animierte Geschichts-Videos im Stil von „monke“ (@monkebiznis). Englisch, 16:9, ca. 5–7 min.
Erzähler (trocken-sarkastisch, „you“) + Maskottchen **Krog** (Höhlenmensch, spricht in 3. Person: „Krog hungry.“).
Gebaut mit Remotion 4 (React/TS) in `ugg/`. Antworten an den User: Deutsch, kurz, im Ton eines YouTube-Analysten.

Fertige Videos (als Vorlage nutzen):
| Video | Ordner | Composition | Upload-Paket |
|---|---|---|---|
| Rom | `src/video/full/` | `Full` | `publish/rome.md` |
| Wikinger | `src/video/viking/` | `Viking` | `publish/vikings.md` |
| Sparta | `src/video/spartan/` | `Spartan` | `publish/spartan.md` |
| Emu War | `src/video/emu/` | `Emu` | `publish/emu.md` |
| Cleopatra / Time is fake | `src/video/cleo/` | `Cleo` | `publish/cleo.md` |
| Tanzwut 1518 | `src/video/dance/` | `Dance` | `publish/dance.md` |

Ideen-Liste: `IDEAS.md` (✅ = gemacht). Stil + Fehler-Checkliste: `LEARNINGS.md`. monke-Analyse: `../monke_visual_rules.md`, `../analyse_monke.md`.

## Wenn der User „mach ein Video zu Idee X“ sagt – Ablauf (bewährt bei Wikinger + Sparta)

Arbeitsverzeichnis `ugg/`. `<v>` = neuer Ordnername (z. B. `emu`), `<V>` = Composition-Id (z. B. `Emu`).

1. **Skript + Shot-Liste (Sonnet-Subagent, im Hintergrund).** Brief wie beim Sparta-Video: Vorlage
   `src/video/spartan/segments.json` + `shots.json` lesen, gleiches Format, ~44 Zeilen / ~800 Wörter,
   Kapitel: hook → 5 Regeln/Beweise → twist → recap → outro („Stay Krog.“), ~110 Shots, jede `cue` = wörtlicher Teilstring,
   Framing nie zweimal hintereinander gleich, `krog`-Feld nur mit dem Vokabular aus `src/KrogFlat.tsx` (Zeile 25–50).
   Fakten vorsichtig („probably“, „the story goes“), Quellen-Notiz zurückgeben. → Danach selbst Fakten prüfen.
2. **Kostüm/Figuren parallel selbst bauen** (während Schritt 1 läuft):
   - Krog: `costume`/`hat`/`hold` in `src/KrogFlat.tsx` ergänzen (Muster: `spartan`, `viking`).
   - Nebenfiguren: neue `RomanKind` in `src/video/kit.tsx`.
   - Gemeinsame Requisiten: `src/video/<v>/props.tsx` (Muster: `spartan/props.tsx`).
   - Testbögen in `src/CostumeSheet.tsx` + `Root.tsx` registrieren, rendern:
     `npx remotion still src/index.ts <Sheet> <out.png> --browser-executable=/opt/pw-browsers/chromium` → anschauen, fixen.
3. **Gerüst:** `src/video/<v>/<V>Video.tsx` = Kopie von `spartan/SpartanVideo.tsx` (Namen ersetzen), leere `shots_A/B/C.tsx`
   (`export const SHOTS_A: Record<string, React.FC> = {};`), Composition `<V>` in `src/Root.tsx`.
4. **Stimme (Gemini TTS, 2 Requests):** siehe Abschnitt „Stimme“ unten.
5. **Shots bauen: 3 Agenten parallel** (je ein Drittel der Kapitel, nur ihre Datei `shots_A/B/C.tsx`). Brief-Vorlage:
   Ziel, Dateien zum Lesen (`LEARNINGS.md`, shots.json, Referenz `viking/shots_A.tsx` bzw. `spartan/shots_*.tsx`,
   `full/common.tsx`, `kit.tsx`, `props.tsx`), Kostüm-Kontinuität pro Kapitel, Sicherheitsregeln (Cartoon, nichts Blutiges),
   Selbstprüfung mit `VIDEO=<v> node fullstills.mjs /tmp/.../sp<G> <prefixe>` (rendert Stills + `sheet*.png`), nur eigene Datei committen.
6. **Selbst prüfen:** alle `sheet*.png` ansehen (schwebende Figuren, Text über Gesicht, falsches Kostüm, Pfeile).
7. **SFX:** in `src/video/<v>/shot_timing.json` Feld `sfx`: `{"<shot>": ["stamp|pop|bonk|whistle|boom", delayFrames, vol]}`, ~16–20 Stück.
8. **Render:** `npx remotion render src/index.ts <V> out/krog_<v>.mp4 --crf=20 --browser-executable=/opt/pw-browsers/chromium --concurrency=4`
   (läuft ~15–20 min, im Hintergrund starten). Danach Dauer + `ffmpeg -af volumedetect` (Ziel mean ≈ −20 dB) + Stichproben-Frames prüfen.
9. **Upload-Paket (Pflicht, siehe CLAUDE.md):** `publish/<v>.md` mit Titel (monke-Formel: Behauptung, 1 CAPS-Wort, Klammer-Twist),
   2 Alternativ-Titeln, Beschreibung mit Kapitel-Timestamps (Start der ersten Zeile je Kapitel aus `src/video/<v>/timing.gemini.json`),
   Quellen, Hashtags; Thumbnails als Compositions `Thumb<V>A..` in `src/Thumb.tsx` → `node thumb.mjs Thumb<V>A publish/<v>_thumbnail.png`.
   Per SendUserFile schicken. **Das Video selbst nur schicken, wenn der User danach fragt.**
10. `IDEAS.md` Idee mit ✅ markieren, committen, pushen.

## Stimme (Gemini 3.8 Flash TTS, kostenlos)

- Erzähler: Voice **Charon**, Krog: Voice **Algenib** (Style-Prompts in `voice/gemini_voice.sh`).
- Free Tier: 10 Requests/Tag/Modell (Reset Mitternacht Pacific). Ein Video = 2 Requests.
- **API-Key:** liegt NICHT im Repo (nie committen!). Der User trägt ihn selbst in den Umgebungs-Einstellungen ein
  (Umgebungsmenü in der Titelleiste → Edit → Network secrets: Host `generativelanguage.googleapis.com`, Header `x-goog-api-key`,
  ohne Prefix). `request_credential` kann diesen Header NICHT speichern. Mit Network secret setzt `gemini_voice.sh` einen
  Dummy-Key, den der Proxy ersetzt. Fehlt das Secret: User den Key einmal geben lassen, nur im Scratchpad speichern (`chmod 600`),
  als `GEMINI_API_KEY` exportieren.
- Das Tool `voice.py` kommt aus dem Plugin/Skill „free-voice“; `voice/gemini_voice.sh` findet es automatisch.

Befehle (W = Scratchpad-Ordner, L = Ort für faster-whisper):
```bash
bash voice/setup_whisper.sh $L                       # einmal pro neuer Umgebung (~400 MB)
python3 voice/make_chunks.py <v> $W/voice_<v>        # c0.txt Erzähler, c1.txt Krog
bash voice/gemini_voice.sh $W/voice_<v>              # 2 Gemini-Requests → c0.wav, c1.wav
python3 voice/split_chunks.py $W/voice_<v> src/video/<v>/segments.json $L $W/voice_<v>/lines   # Whisper schneidet pro Zeile
python3 voice/build_voice.py gemini $W/voice_<v>/lines --video <v> --whisper-lib $L
```
- `split_chunks.py` markiert Zeilen mit „CHECK“: meist nur Schreibweise von „Krog“ oder Eigennamen → mit Whisper gegenhören, ok.
- `build_voice.py` schreibt `public/voice/<v>/gemini/narration.wav` (git-ignoriert), `shot_timing.json`, `timing.gemini.json`, `words.gemini.json`.
- Archiv committen: `voice/tracks/<v>/narration.flac` + `lines/*.flac` (per ffmpeg aus den wavs).
- In einer frischen Umgebung fehlen die wavs → vor einem Re-Render aus `voice/tracks/<v>/` zurückwandeln (`ffmpeg -i x.flac x.wav`).
- ElevenLabs-Connector: liefert eine Key-ID statt `sk_`-Key → Fehler „api_key_id_used_as_api_key“, nicht nutzbar.
  Lokale Modelle (Qwen3-TTS, Chatterbox, Kokoro) klangen schlechter als Gemini.

## Thumbnails (monke Top-12-Regeln)
- Text 2–3 Wörter, schwarz, Marker-Font, ergänzt den Titel (nicht wiederholen).
- Formate, die funktionieren: Held mittig + Requisiten links/rechts · Vorher/Nachher-Split („AGE 7 | AGE 20“) ·
  zwei Farbhälften mit je einem Wort · Mock-Zahl („DINNER: 1 PEA“) · Rätsel-Stempel („BABY CLIFF?“ + „FAKE?“) · Konter-Gag.
- Immer 3+ Varianten, Empfehlung für YouTube „Test & Compare“ (max. 3).
- Checks: nichts kreuzt den Text, keine schwebenden Requisiten, Labels zeigen aufs Richtige.

## Lokal auf Windows (ab Tanzwut-Video, Dez 2026)
- Worktree `Test - Krog` (Branch `claude/krog-dance`), `npm install` in `ugg/`. Remotion lädt seinen eigenen Browser; die Skripte setzen `browserExecutable` nur, wenn `/opt/pw-browsers/chromium` existiert.
- Stimme: `voice.py` aus dem Skill free-voice direkt aufrufen (Key liegt dort in `key.txt`), `gemini_voice.sh` nicht nötig. Python heißt `python`, nicht `python3`; `PYTHONIOENCODING=utf-8` setzen.
- `split_chunks.py ... . <out>` (Whisper-Lib-Pfad `.`, faster_whisper ist global installiert). Bei Zahlwörtern ("four hundred") kann eine Grenze mitten im Wort landen → Whisper gegenhören, Clip-Ende in die Folgezeile verschieben.
- `fullstills.mjs` ruft `sheet.py` auf Windows ohne `-I` auf (sonst fehlt PIL).

## Stolperfallen
- **Festplatte voll:** Jeder Render/Still-Lauf legt `/tmp/remotion-webpack-bundle-*` an (~400 MB, kopiert alle Stimmen).
  Vor großen Läufen aufräumen: `find /tmp -maxdepth 1 -name 'remotion-*' -mmin +20 -exec rm -rf {} +` und `df -h /` prüfen.
- Ein Shot länger als ~8 s: in `shots.json` einen weiteren Cue einfügen (Shot teilen), dann `build_voice.py` erneut laufen lassen.
- Secret-Check: `curl -s -o /dev/null -w "%{http_code}" -H "x-goog-api-key: dummy" https://generativelanguage.googleapis.com/v1beta/models?pageSize=1` → 200 = Secret wirkt, 400 = kein Secret.
- Agenten-Commits: Stop-Hook verlangt commit+push bei Änderungen → WIP-Dateien laufender Agenten ruhig als „(WIP)“ committen.
- `faster_whisper` mit Dateipfad scheitert (av) → Audio als numpy-Array via ffmpeg übergeben (so macht es split_chunks.py).
- HF-Download: `HF_HUB_DISABLE_XET=1` setzen (xet-Host ist im Proxy gesperrt).
- Krog sitzt auf Holz statt Stein: Prop `seat: '<farbe>'` (nie globale Farben wie `F.rock` umschreiben).
- Krog-Wrapper (`Krog` aus kit) hat kein `flip`-Prop → `p={{..., flip: true}}`.
- Nach Push auf Branch `claude/...` arbeiten; Commits enden mit Co-Authored-By/Claude-Session-Zeilen.
