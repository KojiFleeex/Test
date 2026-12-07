# Kamera & Übergänge (7 Videos, gemessen)

Einheiten: **px/f in 720x1280-Äquivalent** (gemessen bei 480x854, x1,5; gleiche Einheit wie `references/reports/motion.md`). Zoom in %/f
(+ = Push-in). Skripte/Rohdaten: `analysis/motion/` (`extract.py` Rohmessung, `an2`-`an9.py` Statistik, `*_raw.json`, `S.pkl`, `B.pkl`, Montagen `m_*.jpg`).

## 0. Methode (und Grenzen)
- Pro Frame vs. Vorframe: LK-Optical-Flow (bis 400 Features, Pyramide 5, Fenster 31) + RANSAC-Ähnlichkeitsfit (Verschiebung, Zoom, Roll um Bildmitte).
  Captions-Band (52-84 % Höhe) maskiert. Fallback bei Fast-Blur/Whip: `cv2.phaseCorrelate` (nur Verschiebung). Geschwindigkeit = |t| + |Δzoom|·Eckenradius (490 px bei 480x854).
- Schnitte: Diff-Spike relativ zur Nachbarschaft + Histogramm-Korrelation (hc) < 0,5; Länge einer Überblendung = Lauf von hc < 0,85. Flashes: Luma/Sättigung gg. 41-Frame-Median.
- Grenzen: Features auf bewegten Figuren werden von RANSAC meist verworfen; "Hold" (<0,3 px/f) ist wegen LK-Rauschboden (~0,05-0,1 px/f) eher unterschätzt.
  Bursts (σ=1 f geglättet, Peak ≥ 6 px/f, Prominenz ≥ 4) verschmelzen aufeinanderfolgende Moves, daher Dauern eher zu lang. Die statische Dutch-Tilt-Neigung (Horizont-Winkel) ist mit Frame-zu-Frame-Fit nicht messbar, nur Roll-Bewegungen.
- Zählungen von Schnitten/Flashes sind Detektor-Ergebnisse (stichprobenhaft per Montage geprüft: v05 22-26, 39, 377, 575-579, 797-803, 866, 1181; v04 880-927; v02/v04/v01 Whips).

## 1. Holds vs. Moves (alle Frames, Schnitt-Frames ausgeschlossen)

| Video | gültig | Hold <0,3 | Drift 0,3-2 | Move ≥2 | Median px/f | p90 | Bursts/10 s | Burst-Peak med (p25-p75, max) | Attack/Release med (f) |
|---|---|---|---|---|---|---|---|---|---|
| v01 | 98 % | 4 % | 26 % | 70 % | 4,3 | 18 | 7,3 | 14,8 (10,7-29, 134) | 19 / 16 |
| v02 | 98 % | 2 % | 11 % | 86 % | 7,7 | 32 | 9,4 | 23,4 (13-41, 74) | 23 / 22 |
| v03 | 96 % | 4 % | 25 % | 71 % | 4,9 | 33 | 10,0 | 26,5 (14-46, 124) | 12 / 14 |
| v04 | 97 % | 3 % | 17 % | 81 % | 6,2 | 28 | 9,0 | 24,4 (15-37, 99) | 21 / 19 |
| v05 | 97 % | 1 % | 23 % | 76 % | 4,8 | 24 | 8,3 | 16,9 (11-30, 71) | 24 / 28 |
| v06 | 99 % | 1 % | 23 % | 76 % | 3,1 | 11 | 2,5 | 17,6 (12-20, 23) | 66 / 82 |
| v07 | 99 % | 2 % | 31 % | 68 % | 3,3 | 19 | 5,2 | 20,7 (11-32, 72) | 25 / 27 |
| **Alle** | | **~2-3 %** | **~22 %** | **~75 %** | 4,3-7,7 | 11-33 | **~8** | **20,9 (12,4-35,3; p90 57)** | **19 / 20 (p25 8, p75 43-47)** |

- **Es gibt praktisch keine Standbild-Holds.** 97 % der Frames bewegen sich (≥ 0,3 px/f), ~75 % bewegen sich spürbar (≥ 2 px/f). v06 (ruhigster, 2,5 Bursts/10 s, Moves 66-82 f lang) und v07 sind die langsamen Ausreißer, v02/v03/v04 die schnellsten.
- Burst-Peak nach Klasse (306 Bursts): 6-15 px/f: 106 Stück, Attack/Release 31/31 f, FWHM 45 f; 15-30: 99 Stück, 22/21 f, FWHM 26 f; 30-60: 75 Stück, 14/15 f, FWHM 14 f. Faustregel **Dauer (10 %-10 %) ≈ 600-700 px Gesamtweg / Peak x 0,9**: schneller Move = kürzer, nicht weiter.
- Speed bei ±15 f vom Peak (Median-Profil, normiert auf Peak=1): `.38 .39 .38 .41 .42 .43 .46 .46 .51 .54 .56 .60 .68 .79 .95 | 1.0 | .95 .80 .72 .64 .61 .59 .59 .54 .50 .50 .47 .46 .46 .46 .45`. Heißt: breite Schulter (Kamera ist nie in Ruhe), Spitze nur ±2 f breit, danach langsames Abklingen auf ~0,5 (Peak-Frame wirkt wie "Anstoß", ruhiger Ausklang mit weiter laufendem Drift).
- **Profil-Form**: Attack/Release-Verhältnis: 41 % kürzerer Attack (Ease-out), 39 % längerer Attack (Ease-in), 21 % symmetrisch (0,67-1,5). Anteil des Weges im ersten Drittel der Dauer: Median 0,32 (= gleichmäßig, also KEIN extremer Ease-out-Burst). Peak-Speed liegt in der Mitte, nicht am Anfang (Median-Attack 19 f vs. 1-3 f bei unserem alten Quartic-Ease-out).

## 2. Push-in in Holds (Frames mit Verschiebung < 2 px/f)

| Video | Frames | mit Zoom ≥0,05 %/f | davon Push-in | Rate Median | p75 | p90 |
|---|---|---|---|---|---|---|
| v01 | 1048 | 81 % | 53 % | 0,27 | 0,42 | 0,70 |
| v02 | 734 | 90 % | 91 % | 0,58 | 0,90 | 1,51 |
| v03 | 913 | 75 % | 89 % | 0,21 | 0,43 | 0,88 |
| v04 | 641 | 79 % | 82 % | 0,33 | 0,72 | 1,41 |
| v05 | 896 | 89 % | 83 % | 0,30 | 0,77 | 1,37 |
| v06 | 1018 | 96 % | 91 % | 0,32 | 0,58 | 1,21 |
| v07 | 667 | 86 % | 85 % | 0,19 | 0,35 | 0,49 |

- Typisch **0,2-0,6 %/f (Median ~0,3), p75 ~0,6, p90 ~1,2 bei Punch-Words**. 30 f Hold = +9 % (0,3 %/f). Anteil Push-in vs. Pull-out ≈ 85/15 (v01 Ausnahme 53/47: viele Pull-backs).
- Hand-held-Float: Median |Δtx| zwischen Frames 0,06-0,09 px (v01, v06, v07) bis 0,2-0,4 (v02-v05, dort durch Shakes/Moves mitbestimmt) = **kein Float**. Bestätigt alte Regel "kein Wackeln".

## 3. Whips, Fly-throughs, Schnelle Zooms
- 55 Moves mit Peak ≥ 45 px/f in 12 175 Frames (6,8 min); **8 davon mit klarem Motion-Blur** (Laplace-Schärfe fällt auf 0,05-0,4 der Umgebung): v01 26 (55 px/f), 63 (134), 1455 (46); v02 32 (71), 65 (68), 764 (65); v04 266 (99), 1098 (87). = **~1,2 blur-Whips/min** (alt: 0,45/min).
  Profil: Attack 1-7 f, Release 1-14 f (Gesamt 7-18 f), Peak 55-134 px/f. 7 von 8 sind **vertikal** (Tilt ±90°, `ty`), nur v04 1098 ist diagonal (30°). Blur-Länge ≈ Peak-Speed x 0,5-1 (Verschlusswinkel) = 30-60 px bei 720p, in Bewegungsrichtung. Hauptsächlich als Verbindung zweier Einstellungen (Cut versteckt im Blur-Frame, z. B. v02 62-69 Tilt-up Büro, v04 262-270 Himmel-Tilt).
- **Fly-through / Crane-Zoom** (|Gesamtzoom| ≥ 80 % in einem Move): v01 2 (1785/1794: −35 %/−76 %), v02 3 (308: −153 %, 1082: −102 %, 1517: +163 %), v03 3 (867: +110 %, 928: +80 %, 1472: +115 %), v04 0, v05 2 (98: +254 % in 42 f Attack, 1298: −81 %), v06 0, v07 1 (865: −105 %). Typische Dauer 40-70 f, Peak-Zoom ~2-6 %/f. Das ist die Reveal-Grammatik: Push durch Objekt (Fenster, Drachenkopf, Wolke) oder Pull-out aus Detail.
- Fast-Move-"Cuts": v05 575-579 (Schwenk nach unten in dunkles Vordergrund-Objekt, danach neues Bild), v05 797-803 (Kopf wird zum Vordergrund, Cut auf Weitwinkel). Cut liegt auf dem Frame mit max. Verdeckung/Blur, nie in ruhigem Bild.

## 4. Shake / Impact
Eindeutige Flip-Shakes (≥4 Frames Vorzeichenwechsel mit ≥1 px/f): v02 148-153 (y: 8,2 → 6,7 → 5,7 → 1,3 → 0,4, Faktor ~0,8/f, 5 f), v03 137-142 (x: ±9-14 konstant 6 f, kein Abklingen, Schlagserie), v03 1122 (y 43 → ~1-2 (1 Frame Kick, dann Ruhe)), v04 (Zug-Rütteln 880-927).
- **Impact-Kick**: amplitude (Versatz zwischen Frames) 5-15 px/f, Vorzeichen wechselt jeden Frame, Abklingen ×0,6-0,8 pro Frame, Länge 4-7 f; Roll dabei ±0,4-1°, Zoom-Puls ±1 %. Einzel-Kick (v03 1122) ist ein 1-Frame-Schlag ohne Nachschwingen.
- **Rütteln (v04 ~880-925, "Zug")**: wiederholte Gruppen von 5-8 Frames, tx ±10-28 px/f (Spitzen 38-49), ty ±2-20, Roll −0,8..+1°, Zoom ±1-3 %/f, Pausen dazwischen. Nur horizontal dominiert = Schienenstoß-Gefühl.
- Roll-Moves (|rot| > 0,12°/f ≥ 6 f): v01 4 (med 10,6°, max 22°), v02 3 (3,9°, max 12°), v03 6 (3,3°), v04 7 (2,3°), v05 15 (1,8°, max 41° = Spin), v06 2 (3,5°), v07 0. Gesamt 0,4-2,4/10 s, Dauer 8-20 f. 62-80 % aller Frames haben |Δroll| < 0,03°/f. Dutch-Tilt-Standwinkel nicht aus Δ messbar; Roll-Moves enden meist bei 2-5°, nur 3 Videos mit > 10°.

## 5. Übergänge (Detektor, pro Video)

| Video | Harte Cuts (≤2 f) | Dissolves/Crossfades (≥4 f, Länge) | Flashes (Weiß/Farbe) | Fly-through/Fast-Zoom |
|---|---|---|---|---|
| v01 | 1 (92 = 3,1 s) | 4: 405 (7 f, Luma 65→138), 805 (5 f), 892 (5), 1659 (8 f, mit Fly) | 0 | 2 |
| v02 | 0 | 4: 139 (8 f), 577 (4), 1095 (6), 1488 (11, Luma 165→78) | 1 Weiß-Sky 753 (13 f, Luma 244) | 3 |
| v03 | 6 (176, 32, 1242, 1249, 1268, 1271: Cut-Salve in 41-43,6 s) | 4: 957 (8), 1283 (4), 1298 (5), 1307 (5) | Weißflash 1272 (9 f), 1873 (34 f weiße Sky) | 3 |
| v04 | 6 (112, 276, 297, 790, 1321, 1927) | 0 | 1: 1929 (5 f Aufhellung Luma 165→218 am Ende) | 0 |
| v05 | ~7 (39, 377, 578, 768, 800, 803, 1359) | 1 (800, 4 f) | **5 Blitze**: 866, 889, 1181, 1219, 1259 (Luma +30-40, bläulich-weiß, Muster 2 f an / 1 f aus / 2 f an) | 2 |
| v06 | 2 (74, 151) | 1 (493, 6 f), 141 (10 f Helligkeitsrampe) | 0 | 0 |
| v07 | 1 (536) | 1 (859, 5 f, mit schnellem Move) | 0 | 1 |

- **Gesamt ~25 harte Cuts, ~15 Dissolves, 9 Flashes in ~7 min = ca. 7 Cuts/min, davon aber nur ~3 echte Szenenwechsel/min** (der Rest sind Cut-Cluster im Finale und Motion-Cuts). Der Stil schneidet wenig, die Kamera trägt den Rhythmus.
- **Crossfade-Länge 4-11 f, Median 5-6 f (0,2 s)**, oft mit Helligkeits-Rampe (Luma-Änderung 30-70 Level über 6 f = Dissolve durch Hell/Dunkel, nicht Weiß).
- **Kein Flash nach dem Hook** gefunden (alte Annahme `FLASH_AT` im Stack: nur wenn motiviert; Blitz in v05 ist Wetter, nicht Hook-Flash).
- Erstes/letztes Frame: kein Fade-in/-out von Schwarz (Luma Frame 0 ≈ 57-130, steigt ~1 f/Frame wegen Auto-Look), harter Start und Stopp.

## 6. Abweichungen vom alten Skill / `reports/motion.md`
| Punkt | Alt (20 Shorts) | Neu (7 Videos) | Urteil |
|---|---|---|---|
| Move-Anteil | 65 % Moves / 10 % Hold | ~75 % Moves / 2-3 % Hold / 22 % Drift | Hold-Anteil kleiner (anderes Verfahren, Rauschboden) |
| Peak | Median 13,7 (p75 24,6) | Median 20,9 (p75 35, p90 57) | neue Videos schneller, v02-v04 besonders |
| Attack/Release | je ~10 f | je ~19-20 f (Fast-Moves 14/15) | meine Bursts verschmolzen, daher eher lang; Reihenfolge "kürzer bei schnellen Moves" bestätigt |
| Form | 62 % symmetrisch | 21 % symm. / 40 % ease-out / 39 % ease-in (engeres Band ±33 %) | **keine feste Ease-out-Regel**, mischen |
| Push-in Median | 0,14 %/f (ruhige Frames) | 0,2-0,6 (~0,3) %/f | etwas stärker; SKILL-Wert 0,15-0,35 ok |
| Moves/10 s | 6,0 | 2,5-10 (Ø 8) | ok |
| Whips | 0,45/min | ~1,2/min mit Blur, 7/8 vertikal | **häufiger und vertikal** |
| Impact-Shake | 15 Hz Flip, 6-8 f | Flip jedes Frame, ×0,6-0,8/f, 4-7 f; plus periodisches Rütteln | bestätigt |
| Roll | 3,2/10 s, 3,6° | 0,4-2,4/10 s, 2-4° (bis 10-40° nur v01/v05) | weniger Roll nötig, nie Dauer-Dutch |
| Flash | `FLASH_AT` nach Hook | nicht beobachtet; nur Blitz-Flashes (v05) und Hell-Dissolves | `FLASH_AT` optional/Wetter |
| SKILL "smootherstep 18-40 f, ≤25 px/f" | | passt für p50-p75; für 30-60-px/f-Moves 14 f verwenden | ok |
| SKILL "Rolls 4-5°" | | Median 2-4° | auf 2-4° senken |

## 7. Konkrete Kurven (T = Dauer in Frames, x = f/T)
Alle Werte T=24, jede 2. Frame (Anteil des Wegs):
- **smootherstep** (Standard-Glide, Peak-Speed 1,875·D/T; für 25 px/f Peak: T ≥ 0,075·D px): `0 .005 .035 .104 .210 .347 .500 .653 .790 .896 .965 .995 1`; Speed/f (Anteil) `.001 .011 .029 .049 .065 .076 .078 .071 .058 .039 .019 .004`.
- **easeOutExpo** `y = (1-2^(-10x)) / (1-2^-10)` (für Snaps/Anstoß mit langem Ausklang): `0 .439 .686 .824 .902 .945 .970 .983 .991 .995 .998 .999 1`; Frame-1-Anteil 0,25 (gemessene Fast-Moves ≥ 30 px/f haben 14 f Attack: lieber T=30 benutzen, nicht 14).
- **Push-in (Hold)** `s(f) = (1+r)^f`, r = 0,003 (0,3 %/f): f=10 1,030; 20 1,062; 30 1,094; 45 1,144; Punch-Word r=0,006 ab Wort-Onset−3 f.
- **Flip-Kick** `off(k) = A·(-1)^k·e^(-k/τ)`, A 3-8 px (720p), τ 2,5 → k=0..7: `3,0 −2,0 1,35 −0,9 0,61 −0,41 0,27 −0,18`; Roll `0,35°·(-1)^k·decay`, Zoom-Puls `0,6 %·decay`; Push-in pausiert während des Kicks.

```ts
// story.ts — Helfer (f = Frame im Shot, T = Dauer)
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smoother = (x: number) => { x = clamp01(x); return x*x*x*(x*(6*x-15)+10); };
export const easeOutExpo = (x: number) => { x = clamp01(x); return (1 - Math.pow(2, -10*x)) / (1 - Math.pow(2, -10)); };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Move: Position/Look/FOV zwischen zwei Keys, Standard smootherstep, T 18-40 (Fast: T≥14)
export const move = (A: Cam, B: Cam, f: number, T: number, ease = smoother): Cam => {
  const t = ease(f / T);
  return { pos: A.pos.map((a, i) => lerp(a, B.pos[i], t)) as V3,
           look: A.look.map((a, i) => lerp(a, B.look[i], t)) as V3,
           fov: lerp(A.fov, B.fov, t), roll: lerp(A.roll, B.roll, t) };
};
// Push-in-Hold: Zoom über FOV (Faktor s=(1+r)^f → fov/s); r=0.003 ruhig, 0.006 Punch-Word
export const pushIn = (C: Cam, f: number, r = 0.003): Cam => ({ ...C, fov: C.fov / Math.pow(1 + r, f) });
// Flip-Kick: Versatz in Bildebene (px@720p -> umrechnen in Welt-Einheiten), ändert Vorzeichen jeden Frame
export const flipKick = (f: number, f0: number, A = 5, tau = 2.5, len = 7) => {
  const k = f - f0; if (k < 0 || k >= len) return { dx: 0, dy: 0, roll: 0, zoom: 0 };
  const d = Math.exp(-k / tau), s = k % 2 === 0 ? 1 : -1;
  return { dx: s * A * d, dy: -s * A * 0.4 * d, roll: s * 0.35 * d, zoom: 0.006 * s * d };
};
// Whip (vertikal, ~12 f, Peak ~70 px/f): smootherstep über 12 f + Blur-Strength = clamp(speed/70)
export const whipBlur = (f: number, T = 12, peak = 70) => {
  const s = (smoother((f+1)/T) - smoother(f/T)) * T * 0.8; return Math.min(1, s) * peak * 0.5; // Blurlänge px
};
// Crossfade 5-6 f: alpha = smoother(f/6)
// Beispiel-Keys:
// { f: 120, dur: 30, s: g => move(KEY_A, KEY_B, g, 30) }                       // Glide
// { f: 150, dur: 60, s: g => pushIn(KEY_B, g, 0.003) }                         // Hold mit Creep
// { f: 210, dur: 26, s: g => move(KEY_B, KEY_C, g, 24, easeOutExpo) }          // Anstoß
// KICKS: [{ f: 215, A: 6 }]  -> flipKick(f, 215, 6)
```

## 8. Umsetzungs-Regeln (Datei/Parameter)
1. `story.ts` CAMS: Glide-Dauer 18-40 f smootherstep, bei Peak > 25 px/f verlängern; Fast-Moves (>30 px/f) 14 f nur für Whips/Anstöße, nie größer als ~700 px Weg.
2. Jeder Hold: `pushIn` r = 0,002-0,006 (Median 0,003); Punch-Word 0,006-0,012; 85 % Push-in, 15 % Pull-out; kein Float.
3. Whips: ~1 pro Minute, vertikal (Tilt), 7-18 f, Peak 55-100 px/f, Blur 30-60 px in Bewegungsrichtung, Cut im Peak-Frame verstecken.
4. KICKS: Flip jedes Frame, A 5-15 px/f (nie > 15), Abklingen ×0,7/f, 4-7 f; Rütteln (Fahrzeug) in 5-8-f-Gruppen mit Pausen, horizontal ±10-25 px.
5. Übergänge: ~3 echte Szenenwechsel/min; Crossfade 5-6 f nur durch Helligkeit (Luma ±30-70), harte Cuts in Salven nur am Finale; kein Fade von Schwarz; Blitze (Gewitter) 2 f an / 1 f aus / 2 f an, +30-40 Luma, bläulich-weiß.

## 9. Top-5 Verbesserungen
1. Holds nie statisch: Push-in 0,3 %/f Standard (nur 2-3 % der Frames sind Hold).
2. Moves mit Peak-Speed ≤ 25 px/f, Attack ≈ Release (smootherstep); Anstoß-Easing (easeOutExpo) nur für Snaps.
3. Mehr Moves/10 s (8 statt 2,2) mit kleinen Strecken (Ø ~600 px kumuliert), statt weniger riesiger.
4. Vertikale Blur-Whips (~1/min) und Fly-through-/Crane-Zooms (2-3 pro Video, 40-70 f, 80-250 % Zoom) als Reveal-Mittel.
5. Kicks mit echtem Frame-Flip + Roll ±0,35° + Zoom-Puls 0,6 %, 4-7 f; Dissolve-Länge 5-6 f über Luma-Rampe.
