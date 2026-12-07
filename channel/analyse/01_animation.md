<!-- Modell: gemini-3.5-flash -->
Hier ist die detaillierte technische Analyse der **Charakter-Animation** des Videos im Stil des Kanals „Miko“.

---

### 1. Hauptanimationstechnik & Timing
* **Animatik/Stil:** Hybride 2.5D **Cut-Out/Rig-Animation** (Puppet Rigging) kombiniert mit selektiver **Frame-by-Frame-Animation** (für FX, Smears und extreme Treffer-Poses).
* **Framerate / Timing:**
  * **Standbilder / statische Poses:** 1 fps (Holding Poses mit Kamera-Parallax).
  * **Standard-Dialog/Rigging:** *On Twos* (12 fps) bis *On Threes* (8 fps).
  * **Action / Impact-Momente:** *On Ones* (24 fps) für maximale Geschwindigkeit bei Treffern.
* **Verhältnis Bewegung vs. Standbild:**
  * ~**35%** Echte Rigged-/Frame-by-Frame-Bewegung.
  * ~**45%** Cut-Out mit minimalem Limbs-Keyframing (Posenwechsel).
  * ~**20%** Statische Standbilder mit Kamera-Zoom/Parallax.

---

### 2. Animationselemente & Lip-Sync
* **Lip-Sync:** Kein flüssiger Mund-Mouth-Chart. Es wird mit **2 bis 4 statischen Mund-Assets** gearbeitet, die passend zur Tonspur hart ausgetauscht werden (Swap-Assets).
* **Idle-Animationen:** Sehr reduziert. Seltenes Atmen durch leichtes Skalieren des Torsos. Blinzeln erfolgt über 3-Frame-Ersetzung der Augen-Assets.
* **Key-Techniken:**
  * **Smear Frames / Motion Blur:** Einsatz bei extrem schnellen Hantel- und Armbewegungen (z. B. 00:00, 11:20).
  * **Anticipation & Follow-Through:** Starkes Ausholen bei Schlägen/Sprüngen; Kleidung/Scharpe bewegt sich verzögert nach.

---

### 3. 15 Konkrete Animationsbeispiele

| Timestamp | Technik / Prinzip | Kurzbeschreibung der Bewegung |
| :--- | :--- | :--- |
| **00:00 - 00:02** | Smear & Rotation | Rotiere Hantelscheibe mit radialem Blur und Frame-by-Frame Wischlinien. |
| **00:07 - 00:08** | Freeze-Frame & Impact | Stange trifft Nacken: Stopp-Frame mit radiellem Impact-FX und Kamera-Shaking. |
| **00:10 - 00:12** | Mechanical Cut-Out | Gewichtsmanschette klappt über rotierten Vektor-Ebenen auf. |
| **00:27 - 00:30** | Walk-Cycle (Loop) | Rig-Beine/Arme bewegen sich in kontinuierlichem Schwenk-Loop über die Laufbahn. |
| **00:41 - 00:43** | Rig-Deformation | Charakter zieht sich hoch; Klimmzugstange biegt sich über Pfad-Deformation. |
| **01:23 - 01:29** | Push-Physics | Riese drückt Hauptfigur: Hauptfigur starr, Riese rutscht über Pfad-Translate rückwärts. |
| **01:40 - 01:42** | Micro-Impact | Schlag gegen Kiefer: 2-Frame-Kopf-Vibration ohne Positionsänderung des Torsos. |
| **02:04 - 02:09** | Asset-Swapping | Kern trifft Kopf: Flugbahn via Parabel-Translate, Kopf wechselt sofort auf Schmerz-Asset. |
| **02:43 - 02:46** | Impact-Stop | Faust trifft Fels: Abruppte Stop-Pose ohne Bounce (Instant Freeze). |
| **03:03 - 03:05** | Crater-Impact | Gewicht schlägt ein: Boden-Form transformiert sich + Partikel-Burst-Ebene. |
| **04:28 - 04:33** | Frame-by-Frame FX | Dachbrand animiert als flüssiger 12-fps-Elementar-Loop über dem Haus-Layer. |
| **04:56 - 04:58** | Snap-Anticipation | Schnippen an Stirn: Kurz Ausholen (2 Frames), gefolgt von Instant-Trefferpose. |
| **05:44 - 05:49** | Eye-Reflection | Zoom in Augapfel-Asset mit integrierter Maskierungsebene für die feurige Reflexion. |
| **11:21 - 11:23** | Heavy Swing | Barbell-Schwung mit 360°-Bewegungsbogen und extremen Smear-Vektoren. |
| **14:08 - 14:14** | Bullet Catch | 4 Kugel-Assets erscheinen Frame-by-Frame in den Finger-Zwischenräumen mit Rauch-FX. |

---

### 4. Benötigte Asset- & Rig-Struktur (Beispiel Hauptfigur)

Für die Rekonstruktion im Cut-Out-Rig werden folgende getrennte Ebenen/Layer benötigt:

* **Kopf-Gruppe:**
  * Basis-Kopf (Outline + Color)
  * Augen (Assets: Normal, Wütend, Geschlossen, Schockiert)
  * Augenbrauen (getrennt steuerbar für Mimik)
  * Mund (Assets: Zu, Offen, Zähne knirschend, Schmerz)
  * Haarlocke (mit Bone-Rig für Follow-Through)
* **Torso-Gruppe:**
  * Oberkörper/T-Shirt (Deformierbar für Atmung)
  * Gürtel & Scharpe (mit 2-3 IK-Bones für Stoffbewegung)
* **Arme (Links/Rechts getrennt):**
  * Oberarm, Unterarm, Hand (Assets: Faust, Offen, Greifend, Schnippend)
  * **Gewichte:** Basis-Cuff, Scharnier Top, Scharnier Bottom, Verschluss-Tab
* **Beine (Links/Rechts getrennt):**
  * Oberschenkel, Unterschenkel, Schuhe/Füße
  * Fuß-Gewichte (separat an/abschaltbar)