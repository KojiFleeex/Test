### 1. Effektive Bildrate der Charakterbewegung (Step-Timing)
* **Standard-Charakteranimation:** Hauptsächlich **On Twos** (12 getrennte Posen/Sekunde bei 24 fps Basisrate).
* **Kamera & Hintergründe:** Continuous 24 fps (On Ones).
* **Konkrete Posenwechsel-Beispiele:**
  * **05:00.000 – 05:03.249:** Bewegung des Ninjas/Alten Mannes schaltet alle 2 Videoframes um (~0,083 s pro Pose).
  * **05:07.415 – 05:07.915 (Ninja-Sprung):** Wechsel zu **On Ones** (24 fps) für den schnellen Akrobatik-Sprung in den Bamboo-Hain.

---

### 2. Mundbewegung beim Sprechen (Lip-Sync)
* **Zeitfenster:** 05:08.832 – 05:11.249 (Altar Mann spricht).
* **Wechselrate:** 3 bis 5 Mund-Formenwechsel pro Sekunde.
* **Anzahl Formen:** 3 visuelle Mund-Phonem-Assets [unsicher] (Geschlossen/Neutral, Halb-Offen, Weit/O-Form).
* **Synchronität:** Direkt auf die Audiospur (Sprachausgabe) getimed, Asset-Basiertes Cutout-Switching.

---

### 3. Blinzeln
* **Häufigkeit:** 1 bis 2 Blinzelvorgänge pro 10 Sekunden.
* **Konkrete Zeitstempel & Dauer:**
  * **05:09.999 – 05:10.165:** Dauer 3 Frames (~0,12 s).
  * **05:16.082 – 05:16.499:** Augen schliessen/verengen, Dauer 4 Frames (~0,16 s).

---

### 4. Körpermechanik (Gewichtsverlagerung, Idle, Atmen)
* **Atmen / Idle in Ruhe:** Keine kontinuierliche Atmungs-Amplitude sichtbar (0% Höhenveränderung in Ruhephasen). Die Figuren verharren in statischen Vektor-Keyframes (z.B. 05:10.749 – 05:11.749).
* **Gewichtsverlagerung:** 
  * **05:07.332:** Deutliches Absenken des Körpersschwerpunkts um [unsicher] 8 % der Körperhöhe vor dem Abstoßen vom Rücken des alten Mannes.
  * **05:22.332:** Anheben des Fußes und Schwerpunktsverlagerung nach vorne um [unsicher] 12 % beim Betreten der Veranda.

---

### 5. Animationstechniken (Squash & Stretch, Smears, Anticipation, Overshoot)
* **Anticipation:**
  * **Zeitstempel:** 05:07.249 – 05:07.415
  * **Dauer:** 2 Frames (~0,08 s)
  * **Stärke:** Ecken des Körpers stauchen sich vertikal um [unsicher] 10 % vor dem Sprung.
* **Smear / Motion Stretch:**
  * **Zeitstempel:** 05:07.499 – 05:07.749
  * **Dauer:** 3 Frames (~0,12 s)
  * **Stärke:** Vertikale Verzerrung/Stretching des Ninja-Körpers entlang des Bewegungsvektors um [unsicher] 140 %.
* **Overshoot:**
  * **Zeitstempel:** 05:07.832 – 05:08.332 (Bambusstangen bei Landung)
  * **Dauer:** 6 Frames (~0,25 s)
  * **Stärke:** Auslenkung der Bambusstangen um [unsicher] 15° über die Ruheposition hinaus.

---

### 6. Kopfdrehungen
* **Technik:** Hybrider **Asset-Tausch mit 2D-Rigging/Interpolation**.
* **Beispiel (05:15.332 – 05:16.332):** Der Kopf des alten Mannes dreht sich von einer Dreiviertel-Ansicht zur Profilansicht. Es findet kein stufenloser 3D-Turn statt, sondern ein Asset-Switch der Gesichtsfeatures mit minimalem 2D-Warping über 4 Frames.

---

### 7. Tabelle Sekunde für Sekunde (05:00 – 05:30)

| Zeitspanne (mm:ss) | Figur / Element | Bewegung / Aktion | Dauer (s) | Angewendete Technik |
| :--- | :--- | :--- | :--- | :--- |
| **05:00 – 05:03** | Ninja & Alter Mann | Ninja trägt alten Mann im Huckepack-Grip vorwärts | 3,0 s | Cutout-Rigging, On Twos (12 fps) |
| **05:03 – 05:06** | Kamera / Fokus | Kamera schwenkt/zoomt auf Brunnen | 3,0 s | Lineare Kamera-Interpolation, 24 fps |
| **05:06 – 05:07** | Ninja & Alter Mann | Ninja stoppt am Brunnen, Vorbereitung Abstrung | 1,0 s | Keyframe-Pose, 12 fps |
| **05:07 – 05:08** | Ninja | Abstoßen, Salto rückwärts in den Bambus | 1,0 s | On Ones (24 fps), Smear Stretch |
| **05:08 – 05:11** | Alter Mann | Steht am Brunnen, spricht Richtung Angreifer | 3,0 s | Lip-Sync Cutout-Switches, Idle-Freeze |
| **05:11 – 05:15** | Gruppe / Umfeld | Totale: Angreifer am Boden / weichen zurück, Haus brennt | 4,0 s | Multi-Character Rig, Partikel/Feuer-FX |
| **05:15 – 05:17** | Alter Mann | Nahaufnahme: Blickt zur Seite nach unten (Bemerken) | 2,0 s | 2D-Asset-Tausch (Kopfdrehung), Blink-Keyframes |
| **05:17 – 05:21** | Hund | Blinder Hund läuft im brennenden Haus in die falsche Richtung | 4,0 s | Quadrupel-Walk-Cycle, On Twos |
| **05:21 – 05:24** | Alter Mann | Läuft entschlossen zurück in das brennende Haus | 3,0 s | Vorwärts-Z-Achsen-Animation, Layer-Depth-Pass |
| **05:24 – 05:26** | 4 Angreifer | Beobachten das brennende Haus erstaunt | 2,0 s | Statische Posen, minimales Augenzucken |
| **05:26 – 05:30** | Alter Mann & Hund | Alter Mann kommt mit dem Hund auf dem Arm herausgetragen | 4,0 s | Combined-Rig-Animation, Vordergrund-Rauch-FX |