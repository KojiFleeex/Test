### 1. Hauptfigur (Junge mit Kugelkopf)

#### (a) Proportionen
* **Gesamthöhe:** 4,5 Kopfhöhen [unsicher] (00:30).
* **Schulterbreite:** 1,0 Kopfbreiten [unsicher] (01:22).
* **Armlänge:** 1,8 Kopfhöhen [unsicher] (02:22).
* **Beinlänge:** 2,0 Kopfhöhen [unsicher] (00:30).

#### (b) Augen
* **Form & Größe:** Ovals, flach. Breite: 22% der Kopfbreite [unsicher] (00:24).
* **Pupille/Iris:** Durchgehend schwarz, keine getrennte Iris.
* **Glanzpunkte:** 1 weißer Kreis oben links (00:24).
* **Augenabstand:** 1,2 Augenbreiten [unsicher] (00:24).
* **Brauen:** Schwarz, Stärke 4 px [unsicher], leicht gebogen, überlagern die Stirn als 2D-Overlay.

#### (c) Mund
* **Formen:** Bogen (neutral), Trapez mit Zähnen (Wut, 02:06), Kreis (Erstaunen).
* **Größe:** 15% bis 40% der Kopfbreite [unsicher] (01:36).
* **Innenfarbe:** `#2A1A1A` [unsicher]. Zähne: `#FFFFFF`. Zunge: `#E88A8A` [unsicher].
* **Mundformen-Anzahl:** 6 diskrete Zustände.

#### (d) Hände
* **Fingeranzahl:** 5 Finger (semirealistisch).
* **Größe:** 0,65 der Kopfbreite [unsicher] (02:14).
* **Stil:** Anatomisch gezeichnet mit Knöchellinien, kontrastiert zum einfachen Kugelkopf.

#### (e) Outline
* **Farbe:** `#100E14` [unsicher].
* **Dicke (1080p):** 3 px (Halbtotale, 00:30), 6 px (Nahaufnahme, 00:24).
* **Eigenschaften:** Variable Strichstärke via Cel-Shader Edge Detection; Innenlinien für Muskel- und Tuchfalten vorhanden.

#### (f) Schattierung
* **Stufen:** 2 Stufen (Basis + 1 Schattenebene).
* **Schattenfarbe:** `#AAA2B8` [unsicher] (auf weißem Kopf).
* **Kante:** Hart (Cel-Shading).
* **Effekte:** Gelb-oranges Rim-Light bei Abendlicht (02:22), blaues Rim-Light bei Nacht (04:34).

#### (g) Farbpalette (Hex)
* **Kopf/Haut:** `#EBEBEF` [unsicher]
* **Schatten Haut:** `#AAA2B8` [unsicher]
* **Oberteil:** `#E5A93C` [unsicher]
* **Hose:** `#2B3856` [unsicher]
* **Gewichte:** `#3A3D45` [unsicher]
* **Outline:** `#100E14` [unsicher]

#### (h) Technik & Belege
* **Typ:** 3D-Cel-Shading (NPR) mit 2D-Facial-Texture-Overlays.
* **Beleg:** Perspektivisch stufenlose Kugelrotation des Kopfes und der Gewichtsarmbänder (00:08, 01:23, 06:44).

#### (i) Raumintegration
* **Kontaktschatten:** Elipsoider Bodenschatten `#1F1B24` [unsicher] (01:28).
* **Lichteinfluss:** Umgebungsfarbtöne ändern Modell-Color-Grading je nach Tageszeit (00:30 Regen/Grau vs. 02:22 Sonnenuntergang).

---

### 2. Relevante Nebenfiguren

#### Der Meister (Alter Mann)
* **Proportionen:** 3,2 Kopfhöhen [unsicher] (01:56).
* **Gesicht:** Augen als geschlossene Bögen/Schlitze, buschige weiße Brauen `#ECECEC` [unsicher].
* **Palette:** Haut `#D89B6C` [unsicher], Robe `#2C3342` [unsicher].
* **Technik:** 3D-Toon-Modell mit Holzpuppen-Ästhetik (02:02).

#### Der Riese (Muskelprotz)
* **Proportionen:** 7,5 Kopfhöhen [unsicher], Schulterbreite 2,8 Kopfbreiten [unsicher] (01:14).
* **Palette:** Haut `#C9825B` [unsicher], Haare `#A24223` [unsicher], Anzug `#1D4088` [unsicher].
* **Technik:** 3D-Modell mit ausgeprägter Muskel-Outline (11:15).

#### Der Sprinter
* **Proportionen:** 6,8 Kopfhöhen [unsicher] (00:54).
* **Palette:** Haare `#E2C475` [unsicher], Jacke `#D13636` [unsicher] / `#FFFFFF`.
* **Technik:** 3D-Modell mit dynamischen Cel-Shader-Schlagschatten (12:38).

---

### 3. Messbare Ziele für einen Nachbau

| Nr. | Parameter | Zielwert / Spezifikation | Zeitstempel-Beleg |
| :--- | :--- | :--- | :--- |
| 1 | Render-Engine / Stil | 3D Cel-Shading (NPR) mit harten Schattenkanten | 00:08 |
| 2 | Hauptfigur Gesamthöhe | 4,5 Kopfhöhen [unsicher] | 00:30 |
| 3 | Hauptfigur Kopf-Form | Perfekte Kugel, Textur-Mapping für Gesicht | 02:20 |
| 4 | Augen-Design Hauptfigur | Oval, 22% Kopfbreite [unsicher], schwarze Füllung, 1 Glanzpunkt | 00:24 |
| 5 | Outline-Dicke (1080p) | 3 px (Halbtotale) bis 6 px (Nahaufnahme) | 00:30, 00:24 |
| 6 | Outline-Farbe | `#100E14` [unsicher] | 01:22 |
| 7 | Schattierungs-Stufen | Genau 2 Stufen (1 Base, 1 Shadow) | 02:22 |
| 8 | Rim-Light Intensität | 15% Breite der Kontur [unsicher], farblich angepasst an Skybox | 02:22, 04:34 |
| 9 | Hauptfigur Haut-Hex | `#EBEBEF` [unsicher] (Schatten: `#AAA2B8` [unsicher]) | 01:36 |
| 10 | Oberteil-Hex | `#E5A93C` [unsicher] | 02:16 |
| 11 | Riese Proportions-Verhältnis | Schulterbreite = 2,8-fache Kopfbreite [unsicher] | 01:14 |
| 12 | Mund-Animations-Typ | Diskrete 2D-Textur-Wechsel (6 Hauptformen) | 01:36, 02:06 |
| 13 | Hand-Anatomie | 5 Finger, semirealistisch mit Gelenklinien | 02:14 |
| 14 | Bodenschatten-Integration| Abgeflachte Ovale mit harter Kante, umgebungsangepasst | 01:28 |
| 15 | Bildfrequenz / Timing | Stepped Keys auf 12 fps (On Twos) bei 24 fps Projekt-Basis | 00:32 |