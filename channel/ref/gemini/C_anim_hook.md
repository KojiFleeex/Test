### Technische Animationsanalyse (00:00 - 00:30)

---

### 1. Effektive Bildrate (Key-Step-Rate)
* **Kamera & Hintergründe:** 24 fps (*On Ones*), z. B. Kamerafahrt im Stadion bei 00:17.833–00:18.833.
* **Charakter-Hauptanimation:** 12 fps (*On Twos*, Posenwechsel alle 2 Frames / 0,083 s) während dynamischer Aktionen.
  * *Beispiel Posenwechsel Strongman (00:03.083–00:05.000):* 00:03.083, 00:03.167, 00:03.250, 00:03.333.
* **Langsame Geh- und Ruheszenen:** 8 fps (*On Threes*, Posenwechsel alle 3–4 Frames / 0,125 s) [unsicher].
  * *Beispiel Gehen auf der Laufbahn (00:27.333–00:29.917):* Posenupdates bei 00:27.333, 00:27.500, 00:27.667, 00:27.833.

---

### 2. Mundbewegung & Lip-Sync
* **Sprechsequenz:** 00:24.583–00:26.000 (Strichfigur spricht).
* **Wechselrate:** 3–4 Mundformwechsel pro Sekunde.
* **Anzahl Mundformen:** 4 diskrete Formen (Neutral/geschlossen, leicht geöffnet, O-Form, weit geöffnet).
* **Synchronität:** *Anime Mouth-Flap*-Prinzip; rhythmisch zur Audiospur getaktet, keine phonemgenaue Lippensynchronisation.

---

### 3. Blinzeln
* **Frequenz:** 0,33 Blinzelvorgänge pro 10 Sekunden (insgesamt 1 Blinzeln im Abschnitt 00:00–00:30).
* **Zeitstempel:** 00:26.417–00:26.833 (Zusammenkneifen der Augen beim Übergang zur Rückblende).
* **Dauer:** 5 Frames (~0,21 s).

---

### 4. Körperdynamik & Idle
* **Ruhephasen (00:05.333–00:06.333 & 00:09.417–00:10.167):** Amplitude von Atmung/Idle liegt bei **0 % Körperhöhe**. 
* **Bewegung in Ruhe:** Die Figuren bewegen sich in Haltedurchläufen gar nicht; es handelt sich um statische Grafikebenen (*Held Frames*).
* **Gewichtsverlagerung:** Findet ausschließlich während expliziter Posenwechsel statt (z. B. Strongman beim Schwung 00:03.083–00:05.000).

---

### 5. Animationsprinzipien
* **Anticipation:** 00:02.083–00:03.000 | Dauer: 22 Frames | Strongman holt zum Schwung aus.
* **Impact Frame (Grafischer Treffer):** 00:06.417 | Dauer: 1 Frame | 100 % weißer/schwarzer Kontrasteffekt beim Aufprall der Stange auf den Hals.
* **Smears (Bewegungsunschärfe):** 00:07.167–00:07.667 | Dauer: 12 Frames | Verzerrung der fliegenden Hantelscheiben um ~150 % [unsicher] der Originalbreite.
* **Overshoot / Aufprall:** 00:19.167–00:19.500 | Dauer: 8 Frames | Mittenaufprall des Gewichts auf die Anzeigetafel mit 100 % Materialdeformation.

---

### 6. Kopfdrehungen
* **Umsetzung:** Gelöst durch **Asset-Tausch** (diskreter Wechsel zwischen Vektorebenen/Zeichnungen). Es erfolgt keine kontinuierliche 2D-Interpolation oder 3D-Rotation.
  * *Beispiel:* Schnitt/Asset-Wechsel von Frontalansicht (00:06.000) zur Seitenansicht (00:06.500).

---

### 7. Sekunde-für-Sekunde-Tabelle

| Zeit | Figur | Bewegung | Dauer | Technik |
| :--- | :--- | :--- | :--- | :--- |
| **00:00–00:02** | Hantel / Strongman | Hantel dreht sich, Close-up Strongman grinst | 2,0 s | 12 fps, Rotationseffekt |
| **00:02–00:05** | Strongman | Ausholen und Zirkelschwung mit Hantel | 3,0 s | 12 fps, *On Twos*, Cut-Out |
| **00:05–00:06** | Strichfigur | Statische Frontalpose, Kamera zoomt heran | 1,0 s | Statisches Asset (*Held Frame*) |
| **00:06–00:08** | Strongman & Strichfigur | Schlag trifft Hals, Stange verbiegt sich, Scheiben fliegen ab | 2,0 s | 12 fps, Impact Frame (00:06.417), Smear-Shapes |
| **00:08–00:10** | Strongman & Strichfigur | Strongman blickt erstaunt; Close-up Hals der Strichfigur | 2,0 s | 8 fps [unsicher], Minimal-Animation |
| **00:10–00:13** | Strichfigur | Löst 1000-LB-Gewichtsmanschette vom Handgelenk | 3,0 s | 12 fps, Objekt-Transformation |
| **00:13–00:17** | Hologramm-Grafik | Erklärgrafik (Kraftsportler hebt Gewicht vs. Fall) | 4,0 s | Line-Art Animation, Partikeleffekte |
| **00:17–00:20** | Hantelgewicht | Gewicht fällt zu Boden, erzeugt Schockwelle, trifft Wand | 3,0 s | 24 fps (Kamera/Effekte), Overshoot |
| **00:20–00:22** | Strichfigur | Nahaufnahme Hand- und Fußgelenke mit 1000-LB-Gewichten | 2,0 s | Statische Bildausschnitte |
| **00:22–00:26** | Strichfigur | Hält Speer/Nadel an die Wangen, Mund bewegt sich beim Sprechen | 4,0 s | 12 fps, *Mouth-Flap*-Synthese |
| **00:26–00:30** | Strichfigur | Rückblende: Schwerfälliges Gehen im Regen auf Laufbahn | 4,0 s | 8 fps (*On Threes*), Schleifen-Gehzyklus |