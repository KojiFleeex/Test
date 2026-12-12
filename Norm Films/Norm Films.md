# Norm Films – Wissensstand (Stand 11.12.2026)

Alles, was beim Bau von Pilot C („Why Egyptians Threw Away The Brain? 🧠“) gelernt, gebaut und herausgefunden wurde.
Konzept-Details: `format_bible.md`. Titel und Skripte: `scripts/pilot_scripts.md`.

---

## 1. Kanal-Konzept (kurz)
- **Format:** 3D-Kurzvideos im Stil von Zack D. Films, aber mit **schwarzem Humor**. Themen sind Geschichte und der menschliche Körper, gemischt. Sprache Englisch, neuer Kanal, 3 Videos pro Woche, 30–45 s.
- **Hauptfigur Norm:** ein zeitreisender Durchschnittstyp (Mitte 30, beiges Polo). Er trägt immer seinen Ausweis „NORM – ACCOUNTS“, sogar als Mumie. Running Gag: „It's fine.“ mit Daumen hoch.
- **Enden rotieren:** Twist, Loop zum ersten Bild oder Running Gag.
- **Workflow:** komplett Claude. Skripte und Titel schreibt Sonnet, das Video baut Opus.
- **Humor-Härte:** entscheidet der Nutzer nach dem ersten fertigen Pilot (steht noch aus).

## 2. Was der Nutzer will und was nicht (Feedback-Log)
| Feedback | Konsequenz |
|---|---|
| Kokoro-Stimme (bm_george) „echt schlecht“ | Lokale Gratis-TTS klingt zu flach. Nicht mehr verwenden. |
| ElevenLabs George mit Regie-Tags immer noch „scheiße“ | Erzählerstimme mit Flüstern und Kunstpausen ist falsch. |
| Von 4 Proben (Callum, Liam, Brian, Charlie) war **Brian** am besten, aber noch nicht gut genug | |
| Chatterbox (lokal, gratis) „scheiße“ | Lokale Open-Source-TTS ist raus. |
| Wunsch: Stimme „wie bei den 3D-Cartoon-Shorts“ | Deren Sprechweise: ein Mann, **schnell und gleichmäßig, 3,5–4,1 Wörter/s, fast keine Pausen, stark komprimiert** |
| **Gewählt: Adam** (ElevenLabs, über vidIQ) im schnellen Shorts-Schnitt | **Standardstimme für Norm Films** |
| „mehr Kontrast im Hintergrund“ | Warmer Sandstein-Hintergrund ist raus, jetzt **dunkles Türkis/Petrol** |
| „Gehirnstücke sind fatal“ | Runde Kugeln mit Wellenmuster sind raus, jetzt echtes Gewebe-Material (Abschnitt 5) |
| „Kamerafahrten nicht gut“ | Neue Kamera-Grammatik (Abschnitt 6) |
| Render soll auf dem eigenen PC (TMJ) laufen | Klappt bisher nicht (Abschnitt 9) |

## 3. Referenz-Analyse (3 Zack-D-Shorts, je ein Agent)
**Blood Vessels (39,5 s, 28 Schnitte)**
- Kurve: ruhig (ca. 24 Schnitte/min), dann Maschinengewehr-Montage (20–30 s, 0,5–0,7 s pro Shot), am Ende 9 s statischer Halt.
- Die Kamera steht nie still. Jeder Shot beginnt mitten in einer Bewegung, mit **Ease-Out** (schneller Start, weicher Stopp). Ruhige Shots ändern die Größe um 10–15 % pro Sekunde, Flugshots um das 2–4-Fache.
- Ein roter Faden bleibt an derselben Bildstelle und dient als Match-Cut-Achse über Größensprünge hinweg (Mensch → Feld → USA → Globus).
- Hintergrund: unendlicher Verlauf (#3aa6f2 oben, #5ac8fa Mitte mit Glow, #1f9de8 unten) mit weicher Vignette. Das Motiv trennt sich über den **Farbkontrast (Rot gegen Cyan)**, nicht über Licht.
- Hook: ein Bild als Neugier-Lücke (Mensch plus seine eigenen Adern daneben), keine Schnitte in den ersten 3 s.

**Splinters (30,4 s, nur 3 harte Schnitte)**
- Die Kamera steht oft 2–10 s fest, die Objekte bewegen sich. Moves dauern nur 1–1,5 s, mit Ease-in-out und **Rack Focus**.
- Übergang von außen in den Querschnitt per **Zoom-Through**, zurück per Pull-out mit Tilt. Unscharfe Haare im Vordergrund geben Tiefe.
- Hoher Komplementärkontrast: kühles Blau gegen warme Haut (#DB8472 bis #C4633B).
- Querschnitt: Epidermis, Dermis, gelbe Fettzellen. Eiter ist emissiv (Bloom), die Pinzette aus Glas.

**Stitches (31,1 s, eine einzige Einstellung, keine Stimme)**
- Durchgehender Push vom ganzen Bein bis in die Extrem-Makro und wieder zurück, ein Loop am Ende. Bewegung als Bezier (0.4, 0, 0.2, 1), ca. 0,2° Handkamera-Schwanken.
- Geringe Schärfentiefe (f/1.8–2.8). Untertitel-Schutzzonen: oben 12 %, unten 20 %.
- Haut: SSS, Poren, Flaumhaare, Rauheit 0.45–0.65. Wunde nass (Rauheit 0.2), Blut #FF3A10 mit Gel-Look.
- Ton: −12 LUFS, LRA 1.6 (laute, komprimierte Musik plus SFX-Akzente).

**Allgemeine Muster**
- 1–3 Wörter pro Untertitel, weiß, fett, mit Kontur, bei ca. 78 % Bildhöhe.
- Neutrale, realistische Figuren und Querschnitt-Ansichten.
- Ein Farbakzent auf einem glatten Verlauf.

## 4. Stimme – Pipeline (bewährt)
- **Anbieter:** vidIQ-MCP `vidiq_voiceover_generate` (ElevenLabs-Premade-Stimmen, Tags wie `[whispers]` werden gespielt und nicht vorgelesen).
- **Kosten:** 14 Credits pro Auftrag bis ca. 1000 Zeichen. Der Free-Plan hat 150 Credits pro Monat (Reset am 26.12.), dazu 60 Add-on.
- **Stimme Adam:** `pNInz6obpgDQGcFmaJgB` (Brian als Alternative: `nPczCjzI2devNBz1zQrb`).
- **`scriptLines`** nutzen (eine Datei pro Satz), dann selbst eng schneiden: `videos/pilot_c/voice2/build.py <prefix> 1.22`
  - Stille an den Rändern weg (−42 dB).
  - Pausen 0,08–0,12 s zwischen Sätzen, 0,45 s und 0,35 s vor den Pointen.
  - atempo 1.22, sodass ca. 2,9 Wörter/s herauskommen.
  - Kette: Hochpass 80 Hz, −2 dB bei 250 Hz, +3 dB bei 3,5 kHz, +1,5 dB Höhen, Kompressor 4:1 bei −20 dB, Limiter.
  - **Keine Regie-Tags** im finalen Skript (klang dem Nutzer zu gekünstelt).
- **Download:** Die Audiodateien liegen unter `assets.vidiq.com`. Der Host ist jetzt in der Default-Umgebung freigegeben.
- **Wort-Timings:** faster-whisper base.en (`HF_HUB_DISABLE_XET=1`, Audio als numpy-Array übergeben). Fehler von Hand korrigieren (z. B. lag „Norm“ falsch, korrigiert auf 28,06 s).
- **Was nicht geht:**
  - ElevenLabs direkt: Der hinterlegte Schlüssel ist nur die Key-ID, und der Nutzer will keinen Key eingeben.
  - Gemini-TTS: nur auf dem PC des Nutzers erreichbar.
  - Kokoro und Chatterbox: abgelehnt.

## 5. Look v2 (Blender, `videos/pilot_c/blender/`)
- **Hintergrund** (`lib.world`): Verlauf nur für Kamerastrahlen, unten #010a0d (dunkel), Mitte bei 55 % (0.06, 0.33, 0.36) leuchtend, oben (0.01, 0.06, 0.075). Radiale Vignette auf 35 % Helligkeit. Umgebungslicht kühles Teal (0.10, 0.17, 0.19).
- **Licht:** Key warm (1, 0.9, 0.78) 100 W, Fill kühl 12 W, Rim cyan (0.65, 0.95, 1) 110 W für die Trennung vom Hintergrund.
- **Studioboden:** dunkles Teal (0.03, 0.15, 0.165), Rauheit 0.45.
- **Set-Materialien:** Stein (0.50, 0.35, 0.21), Leinen (0.68, 0.56, 0.40). Helles Weiß fraß vorher den Kontrast.
- **Gehirn-Rezept** (`brain_mat`):
  - Noise-Textur auf Objekt-Koordinaten, Wert −0.5 und davon der Betrag, als Ridged-Furchen.
  - MapRange 0–0.16 (Smoothstep) als echte Displacement (Objektraum, Stärke 0.11, `displacement_method='BOTH'`).
  - Farb-Ramp: Furche dunkelrot (0.20, 0.03, 0.04), Mitte (0.55, 0.24, 0.25), Windung (0.70, 0.46, 0.44).
  - Blutflecken über ein großes Noise-Muster. SSS 0.3, Coat 0.55 mit Rauheit 0.07 für den Nass-Glanz.
- **Ganzes Gehirn:** zwei Hälften mit Mittelspalt, Gyri-Skala 2.4. Im Röntgenkopf sieht das sehr gut aus.
- **Stücke** (`tissue()`): Icosphere mit Wolken-Beulen und Voronoi-Abbrüchen. Die Textur hängt an einem mitgeführten Empty, deshalb bleibt die Form stabil, während das Stück fällt. Größe unregelmäßig (0.022–0.03 × 0.016–0.022 × 0.012–0.017).
- **Blutlache:** in der Schale (abgeflachte Kugel, Rauheit 0.22).
- **Render:** AgX mit Look „Punchy“, Bewegungsunschärfe (Shutter 0.5), Cycles auf der CPU mit 10 Samples plus Denoise, 720x1280, hochskaliert auf 1080x1920.

## 6. Kamera-Grammatik v2
- Jede Kamera-Key-Phase läuft **CUBIC mit EASE_OUT**. Dadurch landet jeder Schnitt in einer Bewegung, die weich ausrollt.
- **Handkamera:** NOISE-F-Modifier auf Rotation (Skala 38, Stärke 0.007) und Position (Skala 55, Stärke 0.0025).
- **Schärfentiefe:** Ein Fokus-Empty folgt automatisch dem Blickpunkt (`camkeys`). Die Blende richtet sich nach der Entfernung, sodass die Tiefenschärfe ca. 15 % der Distanz beträgt.
- **Hook (S1):** startet sehr nah an Norms Gesicht, schneller Pull-out zur Totalen bis „Egypt“, Push zurück, Snap-Zoom (40 → 62 mm) auf „brain“.
- **Montage (S5b):** harte Schnitte auf Wort-Frames, jede Einstellung mit Ease-Out-Push.
- Noch nicht umgesetzt, aber laut Referenz sinnvoll:
  - Match-Cut über einen durchgehenden Gegenstand (z. B. der Haken oder Norms Ausweis).
  - Zoom-Through in den Röntgenkopf statt harter Schnitt.
  - Rack Focus.
  - Ein langer ruhiger Halt am Ende.

## 7. Timing
- Die Szenen wurden für die alte 38,5-s-Stimme gebaut. `blender/timemap.py` rechnet alte Frames stückweise linear auf die neue Stimme (32,6 s, 782 Frames) um, verankert an denselben Wörtern.
  - `scenes.py → finish()` verschiebt nach jedem Shot alle Keyframes (inklusive Handles).
  - `post/sound.py` nutzt `F = timemap.sec`.
- **Neue Stimme:** Neue Anker in `timemap.A` eintragen, dann passt sich alles an.

## 8. Pipeline-Befehle (Pilot C)
```
cd videos/pilot_c/blender
/root/venvs/blender/bin/python scenes.py all still        # Test-Standbilder -> ../stills/
/root/venvs/blender/bin/python scenes.py all render 10    # Voll-Render -> ../frames/f_####.png
cd ../post && python3 sound.py && python3 captions.py && ./assemble.sh
```
- **Untertitel:** `captions.ass`, Inter ExtraBold 86, max. 3 Wörter oder 13 Zeichen. Pointen-Wörter erscheinen gelb und poppen auf (82 → 100 % in 90 ms).
- **Ton:** SFX und Ambience per numpy synthetisiert, Ducking unter der Stimme. Am Ende Grillen („Egypt still hasn't replied“). Lautheit −14 LUFS.

## 9. Rendern – Erkenntnisse
- **Cloud-Container:** 4 CPU-Kerne, keine GPU. Mit Bewegungsunschärfe und Tiefenschärfe dauert ein Frame ca. 13 s, der ganze Short also ca. 2,8 h.
- **PC TMJ des Nutzers:** Die Ordner Test, Claude, Blender-Kit-1-Setup, Downloads und Sounds stehen in der Remote-Control-Liste, werden aber **nicht an Cloud-Sitzungen freigegeben**.
  - Lösung 1: Auf TMJ in der Claude-Desktop-App unter Einstellungen → Claude Code → Remote Control Cloud-Befehle erlauben und die App updaten. Sicher ist nicht, dass das reicht.
  - Lösung 2 (zuverlässiger): eine Claude-Code-Sitzung direkt auf TMJ im Ordner `Test` starten, den Branch `claude/beautiful-thompson-q4addp` holen und dort mit der GPU rendern (Python mit `bpy` nötig).
- **Abgebrochen:** Der v2-Render wurde am 11.12. auf Wunsch des Nutzers bei Frame 51 von 782 gestoppt.

## 10. Technische Stolpersteine
- **glTF-Import:** setzt den Rotationsmodus auf QUATERNION, deshalb vor `rotation_euler` auf `rotation_mode='XYZ'` umstellen.
- **Blender 5:** Actions haben Layer, die F-Curves liegen unter `action.layers[].strips[].channelbags[].fcurves`.
- **Kopf-Asset LeePerrySmith.glb** (CC-BY 3.0, Infinite-Realities): Die UV-Koordinaten müssen in V gespiegelt werden (Mapping-Skala y = −1, Position y = 1).
- **Skalierung:** Eine Skalier-Animation auf einem Objekt überschreibt dessen eigene Skalierung, deshalb ein Pivot-Empty animieren.
- **Netzwerk:**
  - Gesperrt: YouTube-Download (Bot-Check, googlevideo), kenney.nl, xethub CAS (`HF_HUB_DISABLE_XET=1`), generativelanguage.googleapis.com.
  - Offen: assets.vidiq.com.
- **Hook-Gate:** Vor Write und Edit verlangt es Fakten (Aufrufer, Zweck, Nutzerzitat).

## 11. Offene Punkte für Pilot C
1. **Herz (S6):** wirkt wie rotes Plastik, sollte anatomischer oder stilisiert-glänzend sein.
2. **„CUT HERE“-Shot (S5a):** ausgewaschen, zu viel Weiß. **Natron (S7):** Weiß auf hellem Leinen, zu wenig Kontrast.
3. **Gehirnstücke:** besser, aber noch etwas „Blumenkohl“. Mehr Schleim und Glanz, Fäden, dunklere Bruchflächen.
4. **Organe in der Montage:** fallen bisher als unscharfe Kleckse.
5. **Ton:** Laut Referenz besser mit einer durchgehenden, beat-getriebenen Musik plus SFX-Akzenten.
6. **Danach:** fertig rendern (am besten auf TMJ), dann entscheidet der Nutzer die Humor-Härte.

## 12. Videos & Titel

### Eigene Videos (Ordner `videos/`)
| Datei | Was | Status |
|---|---|---|
| `Pilot C v1 - erste 19s (alte Stimme).mp4` | erste Fassung: Sandstein-Look, Kokoro-Stimme | vom Nutzer abgelehnt (Stimme, Kontrast, Gehirn, Kamera) |
| `Pilot C v1 - Standbilder.jpg` | 7 Standbilder aus v1 | Referenz, „so nicht“ |
| `Pilot C v2 - Hook (erste 2s).mp4` | v2: Türkis-Look, Adam-Stimme, Hook-Pull-out, DoF und Bewegungsunschärfe (Render bei Bild 51 abgebrochen) | Zwischenstand |
| `Pilot C v2 - Standbilder aller Szenen.jpg` | Testbilder aller 12 Szenen von v2 (vor der Leinen- und Blutlache-Korrektur) | Zwischenstand |
| `Pilot C - Stimme Adam (final).mp3` | fertiges Voiceover von Pilot C (32,6 s, schneller Shorts-Schnitt) | vom Nutzer gewählt |

Die Referenzvideos (Zack D. Films: *How Long Are Your Blood Vessels?*, *How Splinters Get Unstuck*, *How Stitches Work*) liegen in `referenzen/` (vom Nutzer freigegeben). Ihre Analyse steht in Abschnitt 3.

### Titel-Stil (nach Zack D. Films / Zeck Felms)
- Eine Frage, 3–7 Wörter, Title Case, **ein Emoji am Ende** (😳 🤔 😨 🧠).
- Muster: „Why Did …?“, „How Did … Work?“, „What Happens If You …?“, „Could … Really …?“

### Die 15 Titel (Details, Prämissen und Pilot-Skripte: `Titel und Skripte.md`)
| # | Titel | Pointe | Status |
|---|---|---|---|
| 1 | Why Doctors Wore Bird Masks? 🐦 | Running Gag | Idee |
| 2 | Why Romans Taxed Urine? 😳 | Twist | Idee |
| 3 | How Did Trial By Water Work? 😨 | Loop | **Pilot B** – Skript fertig |
| 4 | Why Did Henry VIII Need A Toilet Assistant? 🚽 | Running Gag | Idee |
| 5 | Why Egyptians Threw Away The Brain? 🧠 | Twist | **Pilot C** – in Produktion (v2) |
| 6 | Why Was Mummy Powder Sold As Medicine? 😳 | Twist | Idee |
| 7 | Why Did People Drill Holes In Skulls? 🤔 | Running Gag | Idee |
| 8 | Could Knights Really Not Get Up? 🤔 | Loop | Idee |
| 9 | Why Doesn't Your Stomach Digest Itself? 😳 | Running Gag | **Pilot A** – Skript fertig |
| 10 | Why Do Fingers Wrinkle In Water? 🤔 | Twist | Idee |
| 11 | What Happens If You Hold A Sneeze? 🤧 | Twist | Idee |
| 12 | What Happens If You Never Sleep? 😴 | Running Gag | Idee |
| 13 | What Is Your Appendix For? 🤔 | Loop | Idee |
| 14 | How Long Does Swallowed Gum Stay? 😳 | Twist | Idee |
| 15 | Why Does Your Funny Bone Hurt? ⚡ | Loop | Idee |

### Pilot C – finales Voiceover-Skript (Adam)
> If you wake up on this table in ancient Egypt, you're about to lose your brain. / First, a long hook goes up your nose. / It cracks through a thin bone, and your brain comes out in pieces. / Then they throw it away, because they thought it was useless. / Next, a cut in your left side. Liver, lungs, stomach and intestines go straight into jars. / But the heart stays, because they believed it did the thinking. / Then you're buried in natron, a natural salt, for forty days. / Seventy days later, you're done. / *(Pause)* Norm left a one-star review. / *(Pause)* Egypt still hasn't replied.

## 13. Neue Sitzung: Umgebung wieder aufsetzen
Der Cloud-Container ist flüchtig. Gespeichert ist nur, was im Repo liegt (Branch `claude/beautiful-thompson-q4addp`).
```
# Blender als Python-Modul (Python 3.13)
python3.13 -m venv /root/venvs/blender && /root/venvs/blender/bin/pip install bpy==5.3.1 numpy
# Word-Timings
python3 -m venv /root/tts/venv && /root/tts/venv/bin/pip install faster-whisper numpy
export HF_HUB_DISABLE_XET=1
# Post: ffmpeg mit libass, Schrift Inter (apt: fonts-inter), python3 mit numpy, soundfile, librosa, Pillow
```
- Assets (Kopf-Scan, Texturen) liegen in `videos/pilot_c/assets/`.
- Stimme neu erzeugen: vidIQ-MCP, Adam `pNInz6obpgDQGcFmaJgB`, `scriptLines`, dann `voice2/build.py adam 1.22`.

## 14. Ablage-Übersicht
- `Norm Films/Norm Films.md`: dieses Dokument.
- `Norm Films/Titel und Skripte.md`: 15 Titel und die Skripte der Piloten A, B und C.
- `Norm Films/videos/`: eigene Videos, Standbilder v1, Voiceover Adam.
- `Norm Films/standbilder v2/`: Testbilder aller Szenen von v2 (`S<shot>_<frame>.jpg`) und der Gehirn-Test.
- `Norm Films/referenzen/`: die 3 Zack-D-Referenzvideos.
- `format_bible.md`: Konzept und Analyse.
- `videos/pilot_c/`:
  - `blender/`: Szenen-Code (lib, scenes, timemap).
  - `post/`: Untertitel, Ton und Zusammenbau.
  - `voice/`: alte Kokoro-Stimme.
  - `voice2/`: alle ElevenLabs-Proben und Adam final.
