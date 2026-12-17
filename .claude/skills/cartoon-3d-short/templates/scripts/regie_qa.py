# regie_qa.py - Sichtprüfung nach docs/SHORTS_REGIE.md (Abschnitt 3), ersetzt die alte Notenschleife.
# Erzeugt PRÜFDATEIEN (Kontaktbogen, Empfehlungskarten, Bewegungsproben, Vorher/Nachher, Exportbericht) und
# prüft die Reihenfolge (gate). Es BEWERTET NICHTS: ob ein Bild funktioniert, entscheidet die Sichtprüfung
# (Bilder ansehen, Befund mit Zeitcode in QA.md). Alle Zeiten = Zeit im fertigen Video (Sekunden).
# Engine-Frame F = round(t * fps) (stories mit PRE: Stimme-Frame = F - PRE, das Video beginnt bei F 0).
#
#   python regie_qa.py init    <folgen_ordner>                      REGIE.md, QA.md, qa_plan.json anlegen (nie überschreiben)
#   python regie_qa.py frames  <qa_plan.json>                       Frameliste für Kontaktbogen + Karten
#   python regie_qa.py stills  <qa_plan.json> [--w 360 --h 640]     diese Frames mit dem ECHTEN Renderer (stills.cjs) rendern
#   python regie_qa.py render  <qa_plan.json> [--w 540 --h 960] [--probe ID]   Frame-Folgen der Bewegungsproben (seq.cjs)
#   python regie_qa.py sheet   <qa_plan.json> [--src dir|video.mp4] [--out file]  Kontaktbogen, Zeitcode AUSSERHALB des Bildes
#   python regie_qa.py cards   <qa_plan.json> [--src ...] [--title "TEXT"]          Empfehlungstest 160x284, Farbe + Graustufen
#   python regie_qa.py probe   <qa_plan.json> [--id ID]             Proben-Clips stumm + mit Ton, Wendepunkt- und Kontakt-Streifen
#   python regie_qa.py compare <vorher_dir> <nachher_dir> <out.jpg> --t 2.1,5.0 [--fps 30] [--plan qa_plan.json]
#   python regie_qa.py final   <qa_plan.json> <video.mp4>           Länge/Format/FPS/Ton, Ende letztes Wort, Tonlücken, Übergänge,
#                                                                   Sprachprüfung (qa_plan "voice": Dauer, Zeitmaßstab, Stichwörter per faster-whisper)
#   python regie_qa.py check    <qa_plan.json> <video.mp4> [--fresh]  EIN Befehl nach dem Vollrender: final + review + camcheck + dense
#   python regie_qa.py review   <qa_plan.json> <video.mp4>          externer Review-Export 720p mit Ton (< 30 MB)
#   python regie_qa.py camcheck <qa_plan.json> [--fresh]            Kamera-Mathematik: Sprünge, Hänger, Clipping, in Objekt, Fokus
#   python regie_qa.py dense    <qa_plan.json> <video.mp4>          adaptive Prüfbögen (ruhig 2/s, dynamisch 6-12/s, Verdacht frameweise)
#   python regie_qa.py lint     <dateien|ordner ...>                 CM-18: Code hinter einem // auf derselben Zeile (node --check sieht das nicht)
#   python regie_qa.py briefing <folgen_ordner>                     Phase 1: REGIE_BRIEFING.md mit Skript, VO-Zeitmarken, Assets, Technik
#   python regie_qa.py ndc --pos x,y,z --look x,y,z --fov 56 --pts "x,y,z;..."   NDC-Lage von Punkten im 9:16-Bild (Endbild vorab rechnen, CM-05)
#   python regie_qa.py reviewpack <qa_plan.json> <video.mp4>        Phase 4: review/ (720p, Kontaktbogen, 3 Thumbnails, REVIEW.md) + ZIP
#   python regie_qa.py patch <qa_plan.json> <frames_dir> --t0 --t1 [--id] Phase 5: Teilrender eines Bereichs + Vorher/Nachher
#   Lernsystem (docs/knowledge): kb <regex> · refshot <plan> --t --id [--tags --why] · regress [--only --accept] ·
#   refcompare <plan> <video|frames> --t [--tags|--refs] · learn <folge> · analytics <folge> <retention.csv> [--duration]
#   python regie_qa.py gate    <folgen_ordner> [--stage full|review|final|abschluss] Reihenfolge + QA.md-Status prüfen (Exit 1 = nicht freigegeben)
import argparse, glob, json, math, os, re, shutil, subprocess, sys
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass
from PIL import Image, ImageDraw, ImageFont, ImageOps, ImageChops, ImageStat

HERE = os.path.dirname(os.path.abspath(__file__))
SKILL = os.path.dirname(os.path.dirname(HERE))
ENGINE = os.path.join(SKILL, "templates", "engine_v2")
TPL = os.path.join(SKILL, "templates", "regie")


def font(sz):
    for f in ("arial.ttf", "segoeui.ttf", "DejaVuSans.ttf"):
        try:
            return ImageFont.truetype(f, sz)
        except OSError:
            pass
    return ImageFont.load_default()


def tc(t, nd=1):  # 2.1 -> "02,1 s"; nd=2 for neighbouring frames
    return f"{t:0{3 + nd}.{nd}f}".replace(".", ",") + " s"


def run(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    return r


# ---------------------------------------------------------------- plan
def load_plan(path):
    P = json.load(open(path, encoding="utf-8"))
    P["_dir"] = os.path.dirname(os.path.abspath(path))
    P.setdefault("fps", 30)
    P.setdefault("qa_dir", "qa")
    return P


def pabs(P, p):
    return p if os.path.isabs(p) else os.path.normpath(os.path.join(P["_dir"], p))


def qa_dir(P):
    d = pabs(P, P["qa_dir"]); os.makedirs(d, exist_ok=True); return d


def F(P, t):
    return int(round(t * P["fps"]))


def sheet_entries(P):
    """[(t, label)] in fixed order: hook times, key frames, critical shots (start/peak/end). Same frame -> labels merged."""
    E = [(t, "Hook") for t in (0, 0.5, 1, 2, 3)]
    for k in ("A", "B", "C", "preview"):
        if k in P.get("keyframes", {}):
            E.append((P["keyframes"][k], {"A": "A Rätsel", "B": "B Mechanismus", "C": "C Folge", "preview": "Vorschau"}[k]))
    for s in P.get("critical_shots", []):
        for key, nm in (("start", "Start"), ("peak", "stärkster"), ("end", "Ende")):
            if key in s:
                E.append((s[key], f"{s['id']} {nm}"))
    out, seen = [], {}
    for t, lab in E:
        f = F(P, t)
        if f in seen:
            out[seen[f]][1].append(lab)
        else:
            seen[f] = len(out); out.append([t, [lab]])
    return [(t, " + ".join(l)) for t, l in out]


def needed_frames(P):
    fr = {F(P, t) for t, _ in sheet_entries(P)}
    fr |= {F(P, t) for t in P.get("thumb_candidates", [])}
    return sorted(fr)


# ---------------------------------------------------------------- frame sources
def find_frame(src, f):
    for pat in (f"s_{f:05d}.png", f"f_{f:05d}.png"):
        p = os.path.join(src, pat)
        if os.path.exists(p):
            return p
    return None


def grab(P, src, t, cache):
    """PIL image of video time t from a stills/frames dir or an mp4."""
    f = F(P, t)
    if src.lower().endswith((".mp4", ".mov", ".mkv")):
        os.makedirs(cache, exist_ok=True)
        # cache is bound to the video (path + size + mtime): a re-mux after a patch must not show stale frames (Copper 37,2 s)
        st = os.stat(src); key = f"{os.path.abspath(src)}|{st.st_size}|{int(st.st_mtime)}"; kf = os.path.join(cache, "_source.txt")
        if not os.path.exists(kf) or open(kf, encoding="utf-8").read() != key:
            for old in glob.glob(os.path.join(cache, "v_*.png")):
                os.remove(old)
            open(kf, "w", encoding="utf-8").write(key)
        out = os.path.join(cache, f"v_{f:05d}.png")
        if not os.path.exists(out):
            r = run(["ffmpeg", "-y", "-v", "error", "-ss", f"{f / P['fps']:.4f}", "-i", src, "-frames:v", "1", out])
            if not os.path.exists(out):
                raise SystemExit(f"ffmpeg konnte Frame {f} nicht lesen: {r.stderr[:300]}")
        return Image.open(out).convert("RGB")
    p = find_frame(src, f)
    if not p:
        return None
    return Image.open(p).convert("RGB")


def default_src(P):
    return os.path.join(qa_dir(P), "stills")


# ---------------------------------------------------------------- renderer wrappers (real project renderer)
def run_page(P):
    page = P.get("page", "t_story.html")
    src = os.path.join(ENGINE, page)
    imp = open(os.path.join(ENGINE, "importmap.html"), encoding="utf-8").read()
    html = open(src, encoding="utf-8").read().replace("<!--#importmap-->", imp)
    name = "_run_" + page
    open(os.path.join(ENGINE, name), "w", encoding="utf-8").write(html)
    return name


def cmd_stills(a):
    P = load_plan(a.plan); out = a.out or default_src(P); os.makedirs(out, exist_ok=True)
    fr = [f for f in needed_frames(P) if a.force or not find_frame(out, f)]
    if not fr:
        print(f"alle Frames schon vorhanden in {out} (--force zum Neurendern)"); return
    r = subprocess.run(["node", "stills.cjs", run_page(P), out, ",".join(map(str, fr)), str(a.w), str(a.h), P.get("query", "")], cwd=ENGINE)
    miss = [f for f in needed_frames(P) if not find_frame(out, f)]
    print(f"{len(fr) - len(miss)} neu gerendert, fehlend {len(miss)} in {out}" + (f"  FEHLEN: {miss}" if miss else ""))
    sys.exit(1 if miss or r.returncode else 0)


def cmd_render(a):
    P = load_plan(a.plan)
    for pr in P.get("probes", []):
        if a.probe and pr["id"] != a.probe:
            continue
        out = os.path.join(qa_dir(P), f"probe_{pr['id']}_frames")
        f0, f1 = F(P, pr["start"]), F(P, pr["end"]) - 1
        print(f"Probe {pr['id']}: Frames {f0}-{f1} -> {out}")
        r = subprocess.run(["node", "seq.cjs", run_page(P), out, str(f0), str(f1), str(a.w), str(a.h), P.get("query", "")], cwd=ENGINE)
        if r.returncode:
            sys.exit(r.returncode)


# ---------------------------------------------------------------- contact sheet
def labelled_grid(tiles, cols, tw, th, title=None, strip=34):
    """tiles = [(img or None, [line1, line2])]; text sits BELOW each image (never on it)."""
    rows = max(1, math.ceil(len(tiles) / cols)); top = 30 if title else 0
    W, H = cols * (tw + 8) + 8, top + rows * (th + strip + 8) + 8
    c = Image.new("RGB", (W, H), (24, 24, 24)); d = ImageDraw.Draw(c)
    f1, f2 = font(15), font(12)
    if title:
        d.text((10, 7), title, fill=(230, 230, 230), font=font(16))
    for k, (im, lines) in enumerate(tiles):
        x = 8 + (k % cols) * (tw + 8); y = top + 8 + (k // cols) * (th + strip + 8)
        if im is None:
            d.rectangle([x, y, x + tw, y + th], outline=(200, 60, 60)); d.text((x + 8, y + th // 2), "FEHLT", fill=(220, 80, 80), font=f1)
        else:
            c.paste(im.resize((tw, th), Image.LANCZOS), (x, y))
        d.text((x + 2, y + th + 3), lines[0], fill=(255, 220, 90), font=f1)
        if len(lines) > 1:
            d.text((x + 2, y + th + 19), lines[1][:int(tw / 6.2)], fill=(200, 200, 200), font=f2)
    return c


def cmd_sheet(a):
    P = load_plan(a.plan); src = a.src or default_src(P); cache = os.path.join(qa_dir(P), "_vcache")
    tiles, miss = [], []
    for t, lab in sheet_entries(P):
        im = grab(P, src, t, cache)
        if im is None:
            miss.append(F(P, t))
        tiles.append((im, [f"{tc(t)}  F{F(P, t)}", lab]))
    out = a.out or os.path.join(qa_dir(P), "contact_sheet.jpg")
    tw = a.tw; th = tw * 16 // 9
    labelled_grid(tiles, a.cols, tw, th, f"Kontaktbogen {P.get('episode', '')}  Quelle: {os.path.basename(src)}").save(out, quality=90)
    print(out + (f"\nFEHLENDE Frames {miss}: erst 'regie_qa.py stills' laufen lassen" if miss else ""))
    sys.exit(1 if miss else 0)


# ---------------------------------------------------------------- recommendation cards
def title_on(im, text):
    im = im.copy(); d = ImageDraw.Draw(im); f = font(max(12, im.height // 14))
    bb = d.textbbox((0, 0), text, font=f, stroke_width=3); w = bb[2] - bb[0]
    d.text(((im.width - w) // 2, int(im.height * .66)), text, font=f, fill="white", stroke_width=3, stroke_fill="black")
    return im


def cmd_cards(a):
    P = load_plan(a.plan); src = a.src or default_src(P); cache = os.path.join(qa_dir(P), "_vcache")
    cands = P.get("thumb_candidates", [])
    if len(cands) < 2:
        raise SystemExit("qa_plan.json braucht thumb_candidates mit 2 Zeiten")
    CW, CH = 160, 284; tiles = []; miss = []
    for i, t in enumerate(cands):
        im = grab(P, src, t, cache)
        if im is None:
            miss.append(F(P, t)); tiles += [(None, [tc(t), "fehlt"])] * 2; continue
        card = im.resize((CW, CH), Image.LANCZOS)
        if a.title:
            card = title_on(card, a.title)
        tiles.append((card, [f"K{i + 1}  {tc(t)}", "Farbe" + (" + Titel" if a.title else "")]))
        tiles.append((ImageOps.grayscale(card).convert("RGB"), [f"K{i + 1}  {tc(t)}", "Graustufen"]))
        card.save(os.path.join(qa_dir(P), f"card_K{i + 1}{'_titel' if a.title else ''}.png"))
    out = a.out or os.path.join(qa_dir(P), "cards_titel.jpg" if a.title else "cards.jpg")
    labelled_grid(tiles, 4, CW, CH, "Empfehlungstest 160x284 - erst ohne Text beschreiben", strip=36).save(out, quality=92)
    print(out); print("Jetzt jede Karte ansehen und WÖRTLICH in QA.md (V2) notieren, was sichtbar ist - vor dem Titeltest.")
    sys.exit(1 if miss else 0)


# ---------------------------------------------------------------- motion probes
# [CM-48] colour contract for EVERY encode (probe, review, final mux): RGB frames -> BT.709 limited range, and the stream is TAGGED.
# Cause of the "paler export" findings: untagged x264 streams were decoded by players with a guessed matrix (BT.601 vs 709 shift,
# measured V3: mean abs diff 2.3-3.7 -> 1.4-1.8 against the source PNG with this path). -color_* flags alone leave trc/primaries unknown.
RGB_TO_709 = "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p"
TAG_709 = ["-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
           "-x264-params", "colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv"]
def color_tags(video):
    """returns (dict of the four tags, list of missing ones)"""
    st = json.loads(run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_range,color_space,color_transfer,color_primaries", "-of", "json", video]).stdout)["streams"][0]
    keys = ["color_range", "color_space", "color_transfer", "color_primaries"]
    return st, [k for k in keys if st.get(k, "unknown") in ("unknown", "unspecified")]


def encode(frames_dir, f0, n, fps, out, audio=None, a_off=0.0):
    pat = "f_%05d.png" if glob.glob(os.path.join(frames_dir, "f_*.png")) else "s_%05d.png"
    cmd = ["ffmpeg", "-y", "-v", "error", "-framerate", str(fps), "-start_number", str(f0), "-i", os.path.join(frames_dir, pat)]
    af = []
    if audio:
        t0 = f0 / fps - a_off; dur = n / fps
        if t0 >= 0:
            cmd += ["-ss", f"{t0:.3f}", "-t", f"{dur:.3f}", "-i", audio]
        else:
            cmd += ["-t", f"{dur + t0:.3f}", "-i", audio]; d = int(-t0 * 1000); af = ["-af", f"adelay={d}|{d},apad", "-t", f"{dur:.3f}"]
    cmd += ["-frames:v", str(n), "-vf", RGB_TO_709, "-c:v", "libx264", "-crf", "18"] + TAG_709
    cmd += (["-c:a", "aac", "-b:a", "160k"] + af + ["-shortest"] if audio else ["-an"]) + [out]
    r = run(cmd)
    if r.returncode or not os.path.exists(out):
        raise SystemExit(f"ffmpeg Fehler {out}: {r.stderr[:400]}")


def strip(P, frames_dir, ts, title, out, tw=180):
    tiles = []
    for t in ts:
        p = find_frame(frames_dir, F(P, t))
        tiles.append((Image.open(p).convert("RGB") if p else None, [f"{tc(t, 2)}  F{F(P, t)}", ""]))
    labelled_grid(tiles, len(tiles), tw, tw * 16 // 9, title).save(out, quality=90)


def cmd_probe(a):
    P = load_plan(a.plan); Q = qa_dir(P); fps = P["fps"]
    audio = pabs(P, P["audio"]) if P.get("audio") else None
    for pr in P.get("probes", []):
        if a.id and pr["id"] != a.id:
            continue
        fd = os.path.join(Q, f"probe_{pr['id']}_frames"); f0, f1 = F(P, pr["start"]), F(P, pr["end"])
        have = [f for f in range(f0, f1) if find_frame(fd, f)]
        if len(have) < f1 - f0:
            print(f"Probe {pr['id']}: {len(have)}/{f1 - f0} Frames vorhanden in {fd} -> erst 'regie_qa.py render --probe {pr['id']}'"); continue
        encode(fd, f0, f1 - f0, fps, os.path.join(Q, f"probe_{pr['id']}_stumm.mp4"))
        if audio:
            encode(fd, f0, f1 - f0, fps, os.path.join(Q, f"probe_{pr['id']}_ton.mp4"), audio, P.get("audio_offset_s", 0.0))
        turn = pr.get("turn", (pr["start"] + pr["end"]) / 2)
        strip(P, fd, [pr["start"], turn, pr["end"] - 1 / fps], f"Probe {pr['id']}: Anfang / Wendepunkt / Ende", os.path.join(Q, f"probe_{pr['id']}_punkte.jpg"))
        for c in pr.get("contacts", []):
            ts = [c + k / fps for k in range(-2, 3)]
            strip(P, fd, ts, f"Kontakt {tc(c)}: Nachbarframes -2..+2", os.path.join(Q, f"probe_{pr['id']}_kontakt_{F(P, c)}.jpg"), tw=200)
        print(f"Probe {pr['id']}: {Q}{os.sep}probe_{pr['id']}_*  (erst stumm in Echtzeit ansehen, dann mit Ton)")


# ---------------------------------------------------------------- before / after
def cmd_compare(a):
    fps = load_plan(a.plan)["fps"] if a.plan else a.fps
    ts = [float(x) for x in a.t.split(",")]; rows = []
    for t in ts:
        f = int(round(t * fps)); pa, pb = find_frame(a.before, f), find_frame(a.after, f)
        if not (pa and pb):
            raise SystemExit(f"Frame {f} ({tc(t)}) fehlt in {'vorher' if not pa else 'nachher'} - beide mit identischem Frame rendern")
        A, B = Image.open(pa).convert("RGB"), Image.open(pb).convert("RGB")
        if A.size != B.size:
            print(f"WARNUNG {tc(t)}: Größen verschieden {A.size} vs {B.size} - Vergleich nur bedingt gültig"); B = B.resize(A.size)
        D = ImageChops.difference(A, B).convert("L"); mean = sum(i * n for i, n in enumerate(D.histogram())) / (A.width * A.height)
        heat = Image.merge("RGB", (D.point(lambda v: min(255, v * 4)), D.point(lambda v: min(255, v * 1)), Image.new("L", A.size, 0)))
        rows += [(A, [f"{tc(t)} F{f}", a.label_a]), (B, [f"{tc(t)} F{f}", a.label_b]), (heat, [f"Differenz Ø {mean:.1f}", "rot = verändert"])]
        print(f"{tc(t)} F{f}: mittlere Pixeldifferenz {mean:.2f}" + ("  (keine sichtbare Änderung?)" if mean < .3 else ""))
    tw = a.tw
    labelled_grid(rows, 3, tw, tw * rows[0][0].height // rows[0][0].width, "Vorher / Nachher (gleicher Frame, gleicher Seed)").save(a.out, quality=90)
    print(a.out)


# ---------------------------------------------------------------- final export check
def last_word_end(P):
    w = P.get("words")
    if not w:
        return None
    W = json.load(open(pabs(P, w), encoding="utf-8"))
    if isinstance(W, dict):
        W = W.get("words", W.get("segments", []))
    ends = [x.get("e", x.get("end")) for x in W if isinstance(x, dict) and x.get("e", x.get("end")) is not None]
    if not ends:
        return None
    e = max(ends); unit = P.get("words_unit") or ("frames" if e > 200 else "seconds")
    return (e / P["fps"] if unit == "frames" else e) + P.get("words_offset_s", 0.0)


def speech_check(P, video):
    """Sprachdauer-Prüfung (seit Eiffel 2026-12-15, ChatGPT-Review: 24-kHz-Stimme als 48 kHz gemischt = doppelt so schnell, LUFS/Stille
    /words.json merkten nichts). Vergleicht die isolierte Stimme (qa_plan "voice") mit der Tonspur des Exports:
    1) Dauer der Stimme nach Decodierung (Header-Samplerate) vs. letztes Wort laut words.json,
    2) Zeitmaßstab: Hüllkurve der Stimme bei Faktor 0,5-2 gegen den Export korreliert, bester Faktor muss 1,00 sein,
    3) wenn faster-whisper lokal vorhanden: Transkript des Exports, Stichwörter (Anfang/Mitte/Ende) zur Sollzeit ±0,6 s."""
    import tempfile, wave
    import numpy as np
    vp = P.get("voice")
    if not vp:
        return ["| Sprachdauer | keine Stimme in qa_plan (\"voice\") | - | **UNGEPRÜFT** |"], True
    vp = pabs(P, vp); R = []; bad = False; ok = lambda b: "ok" if b else "**ABWEICHUNG**"
    with wave.open(vp) as w:
        vsr, vdur = w.getframerate(), w.getnframes() / w.getframerate()
    lw = last_word_end(P); off = P.get("words_offset_s", 0.0)
    good = lw is None or (lw - off) <= vdur + 0.05
    bad |= not good
    R.append(f"| Stimme decodiert | {vsr} Hz, {vdur:.2f} s | ≥ letztes Wort {('%.2f' % (lw - off)) if lw is not None else '-'} s | {ok(good)} |")
    tmp = tempfile.mkdtemp(); a16, v16 = os.path.join(tmp, "a.wav"), os.path.join(tmp, "v.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", video, "-map", "0:a:0", "-ac", "1", "-ar", "16000", a16])
    run(["ffmpeg", "-y", "-v", "error", "-i", vp, "-ac", "1", "-ar", "16000", v16])
    def env(path):
        with wave.open(path) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768.0
        h = 160; n = len(x) // h; e = np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(1) + 1e-12)
        e = np.log10(e); e = np.clip(e - np.percentile(e, 20), 0, None); return e - e.mean()   # 100 Hz, Pegel über Grundrauschen
    A, V = env(a16), env(v16); best = (None, -9, 0)
    for k in (0.5, 0.67, 0.8, 0.9, 1.0, 1.1, 1.25, 1.5, 2.0):
        Vk = np.interp(np.arange(0, len(V) * k) / k, np.arange(len(V)), V); Vk = Vk - Vk.mean()
        if len(Vk) >= len(A) + 1:
            Vk = Vk[:len(A) - 1]
        c = np.correlate(A, Vk, "valid"); i = int(np.argmax(c)); r = c[i] / (np.linalg.norm(Vk) * np.linalg.norm(A[i:i + len(Vk)]) + 1e-9)
        if r > best[1]:
            best = (k, r, i / 100.0)
    good = best[0] == 1.0
    bad |= not good
    R.append(f"| Zeitmaßstab Stimme im Export | Faktor {best[0]:.2f} (Korrelation {best[1]:.2f}, Versatz {best[2]:.2f} s) | 1,00 | {ok(good)} |")
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(P.get("asr_model", "small.en"), device="cpu", compute_type="int8", local_files_only=True)
        with wave.open(a16) as w:   # numpy statt Pfad: faster-whisper/av-Versionen decodieren Pfade nicht immer
            pcm = (np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768.0)
        segs, _ = m.transcribe(pcm, word_timestamps=True, vad_filter=False, language="en")
        T = [(w.word.strip().lower().strip(".,!?\"'"), w.start, w.end) for sg in segs for w in (sg.words or [])]
        W = json.load(open(pabs(P, P["words"]), encoding="utf-8")); W = W.get("words", W) if isinstance(W, dict) else W
        unit = P.get("words_unit") or ("frames" if max(x.get("e", 0) for x in W) > 200 else "seconds")
        sc = (1 / P["fps"]) if unit == "frames" else 1.0
        ref = [(str(x.get("w", x.get("word", ""))).lower().strip(".,!?\"'"), x.get("s", x.get("start")) * sc + off) for x in W]
        ref = [r for r in ref if len(r[0]) >= 4]
        picks = [ref[int(q * (len(ref) - 1))] for q in (0.05, 0.25, 0.5, 0.75, 1.0)] if ref else []
        hits = []
        for wd, t in picks:
            h = any(wd == tw and abs(ts - t) <= 0.6 for tw, ts, _ in T); hits.append(h)
            R.append(f"| Stichwort im Export | '{wd}' Soll {t:.2f} s, gefunden: {', '.join(f'{ts:.2f}' for tw, ts, _ in T if tw == wd) or 'nein'} | ±0,6 s | {ok(h)} |")
        last = T[-1] if T else None
        if last and lw is not None:
            good = abs(last[2] - lw) <= 0.6; bad |= not good
            R.append(f"| Letztes erkanntes Wort | '{last[0]}' endet {last[2]:.2f} s | {lw:.2f} s ±0,6 | {ok(good)} |")
        bad |= sum(hits) < max(1, len(hits) - 1)
    except Exception as ex:
        R.append(f"| Transkript | nicht verfügbar ({type(ex).__name__}) | - | ungeprüft |")
    try:   # [CM-31] hard word ends of a cloned/gated voice (-> 'abgehackt', SFX on top = click). Hint only, never blocks.
        with wave.open(v16) as w:
            x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768.0
        n = 80; m = len(x) // n; e = 20 * np.log10(np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1)) + 1e-9); hard = []
        for j in range(4, m):
            if e[j] < -62 and e[j - 4:j].max() > -36 and (not hard or j * n / 16000 - hard[-1] > 0.1): hard.append(j * n / 16000)
        R.append(f"| Harte Wortenden Stimme (Hinweis) | {len(hard)}: {', '.join(f'{t + off:.2f}' for t in hard[:12])}{' …' if len(hard) > 12 else ''} s | gehörte Stellen mit `dsp.soften_cuts(only=…)` glätten, kein SFX genau darauf | Hinweis |")
    except Exception:
        pass
    return R, bad


def cmd_final(a):
    P = load_plan(a.plan); Q = qa_dir(P); R = ["# Exportprüfung (automatisch messbar)", f"Datei: `{a.video}`", ""]
    pr = json.loads(run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,nb_frames,sample_rate,channels:format=duration", "-of", "json", a.video]).stdout)
    v = next(s for s in pr["streams"] if s["codec_type"] == "video"); au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
    dur = float(pr["format"]["duration"]); num, den = map(int, v["r_frame_rate"].split("/")); fps = num / den
    ok = lambda b: "ok" if b else "**ABWEICHUNG**"
    exp = P.get("export", {})
    R.append(f"| Merkmal | Ist | Soll | |\n|---|---|---|---|")
    R.append(f"| Format | {v['width']}x{v['height']} | {exp.get('width', '-')}x{exp.get('height', '-')} | {ok(not exp.get('width') or (v['width'], v['height']) == (exp['width'], exp['height']))} |")
    R.append(f"| Bildrate | {fps:.3f} | {P['fps']} | {ok(abs(fps - P['fps']) < .01)} |")
    R.append(f"| Länge | {dur:.2f} s | {exp.get('duration_s', '-')} | {ok(not exp.get('duration_s') or abs(dur - exp['duration_s']) <= exp.get('tolerance_s', .5))} |")
    R.append(f"| Tonspur | {', '.join(s['sample_rate'] + ' Hz ' + str(s['channels']) + 'ch' for s in au) or 'KEINE'} | vorhanden | {ok(bool(au))} |")
    tags, miss = color_tags(a.video)
    R.append(f"| Farbangaben [CM-48] | {', '.join(f'{k}={tags.get(k, '?')}' for k in ('color_range', 'color_space', 'color_transfer', 'color_primaries'))} | tv/bt709 | {ok(not miss)} |")
    low = P.get("low_shots", [])
    good = [x for x in low if all(str(x.get(k, "")).strip() for k in ("id", "t0", "t1", "hoehe", "fov", "vordergrund", "weg", "beleg"))]
    R.append(f"| Tiefe 0,5x-Shots (BILDREGIE) | {len(good)} belegt von {len(low)} geplant | >= 4 mit Höhe, FOV, Vordergrund, Weg, Beleg | {ok(len(good) >= 4)} |")
    lw = last_word_end(P)
    if lw is not None:
        tail = dur - lw
        R.append(f"| Ende letztes Wort | {lw:.2f} s, danach {tail:.2f} s | 0,3-3 s Nachlauf | {ok(.3 <= tail <= 3.0)} |")
    if au:
        e = run(["ffmpeg", "-i", a.video, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
        m = re.search(r"I:\s+(-?[\d.]+) LUFS", e[e.rfind("Summary"):]); R.append(f"| Lautheit | {m.group(1) if m else '?'} LUFS | ca. -14 | |")
        s = run(["ffmpeg", "-i", a.video, "-map", "0:a:0", "-af", "silencedetect=noise=-50dB:d=0.35", "-f", "null", "-"]).stderr
        gaps = [(float(x), float(y)) for x, y in zip(re.findall(r"silence_start: ([\d.]+)", s), re.findall(r"silence_end: ([\d.]+)", s))]
        lim = lw if lw is not None else dur
        inside = [(x, y) for x, y in gaps if x < lim]
        R.append(f"| Tonlücken < -50 dB vor Sprechende | {', '.join(f'{tc(x)}-{tc(y)}' for x, y in inside) or 'keine'} | keine | {ok(not inside)} |")
        SR_, sbad = speech_check(P, a.video); R += SR_
        if sbad:
            R.append("| **SPRACHE** | Stimme im Export weicht ab (Tempo/Dauer/Wörter) | - | **ABWEICHUNG: Export nicht weitergeben** |")
    R += ["", "Nicht automatisch prüfbar (Sichtprüfung in Echtzeit, mit Ton): Übergänge, Untertitel-Lage, Synchronität, Verständlichkeit.",
          "Schwarze/eingefrorene/springende Frames: `python short_qa.py <video> <out>` (technisch)."]
    tr = P.get("transitions", [])
    if tr:
        tiles = []
        for t in tr:
            for k in (-6, 0, 6):
                tt = t + k / P["fps"]; tiles.append((grab(P, a.video, tt, os.path.join(Q, "_vcache")), [f"{tc(tt)}", f"Übergang {tc(t)} {k:+d} f"]))
        labelled_grid(tiles, 6, 150, 266, "Übergänge im Export (-6 / 0 / +6 Frames)").save(os.path.join(Q, "final_transitions.jpg"), quality=88)
        R.append(f"\nÜbergangsbogen: `{os.path.join(P['qa_dir'], 'final_transitions.jpg')}`")
    if not getattr(a, "no_exit", False):
        o, size, st = review_export(P, a.video); R.append(f"\nReview-Export 720p ({st}): `{o}` ({size:.1f} MB) -> für die externe kreative Endabnahme")
    open(os.path.join(Q, "final_export.md"), "w", encoding="utf-8").write("\n".join(R) + "\n")
    print("\n".join(R))
    if not getattr(a, "no_exit", False):
        sys.exit(1 if "ABWEICHUNG" in "\n".join(R) else 0)


# ---------------------------------------------------------------- review export (rule 5)
def review_export(P, video, out=None, target_mb=25.0, limit_mb=30.0):
    """Compact external review copy: 720 px wide, H.264 + AAC, < 30 MB. Re-encodes only if the video is newer."""
    out = out or os.path.join(qa_dir(P), f"{re.sub(r'[^A-Za-z0-9_-]+', '_', P.get('episode', 'short')).strip('_')}_review_720p.mp4")
    if os.path.exists(out) and os.path.getmtime(out) >= os.path.getmtime(video):
        return out, os.path.getsize(out) / 2**20, "vorhanden (Video unverändert)"
    dur = float(json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", video]).stdout)["format"]["duration"])
    for mb in (target_mb, target_mb * .75, target_mb * .55):
        vk = max(600, int(mb * 8 * 1024 / dur - 128))
        r = run(["ffmpeg", "-y", "-v", "error", "-i", video, "-vf", "scale=720:-2:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709:in_range=tv:out_range=tv,format=yuv420p",
                 "-c:v", "libx264", "-preset", "medium", "-crf", "22", "-maxrate", f"{vk}k", "-bufsize", f"{2 * vk}k"] + TAG_709 +
                ["-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out])
        if r.returncode:
            raise SystemExit(f"Review-Export fehlgeschlagen: {r.stderr[:300]}")
        size = os.path.getsize(out) / 2**20
        if size < limit_mb:
            break
    for d in [P.get("review_copy_dir")] if P.get("review_copy_dir") else []:
        os.makedirs(d, exist_ok=True); shutil.copy(out, os.path.join(d, os.path.basename(out)))
    return out, size, "neu erstellt"


def cmd_mux(a):
    """SHARED final mux [CM-48]: PNG frames + mix.wav (+ .ass captions burned in) -> tagged BT.709 H.264/AAC. One path for every episode."""
    pat = "f_%05d.png" if glob.glob(os.path.join(a.frames, "f_*.png")) else "s_%05d.png"
    vf = RGB_TO_709 if not a.ass else "subtitles='" + a.ass.replace("\\", "/").replace(":", "\\:") + "'," + RGB_TO_709
    cmd = ["ffmpeg", "-y", "-v", "error", "-framerate", str(a.fps), "-start_number", str(a.start), "-i", os.path.join(a.frames, pat), "-i", a.audio,
           "-map", "0:v", "-map", "1:a", "-vf", vf, "-c:v", "libx264", "-preset", "slow", "-crf", str(a.crf)] + TAG_709 + \
          ["-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", a.out]
    r = run(cmd)
    if r.returncode:
        raise SystemExit(f"mux fehlgeschlagen: {r.stderr[:400]}")
    tags, miss = color_tags(a.out)
    print(a.out, "Farbangaben:", tags, "FEHLEN: " + str(miss) if miss else "vollständig")
    sys.exit(1 if miss else 0)


def cmd_review(a):
    P = load_plan(a.plan); out, size, st = review_export(P, a.video, a.out)
    print(f"Review-Export {st}: {out} ({size:.1f} MB)")


# ---------------------------------------------------------------- camera math (rule 4)
def runs_of(fr, gap=2):
    out = []
    for f in sorted(fr):
        if out and f - out[-1][1] <= gap:
            out[-1][1] = f
        else:
            out.append([f, f])
    return out


HOT = ("Geschwindigkeitssprung", "Positionssprung", "Brennweitensprung", "Hänger (Bild doppelt)", "Near-Clipping", "In/hinter Objekt", "Fokus daneben", "Fokussprung")


def cam_analyze(P, J):
    """Flags per frame from camcheck.cjs data. Returns {category: [(f, value, info)]}."""
    import numpy as np
    fr = J["frames"]; n = len(fr)
    if n < 3:
        return {}
    p = np.array([x["p"] for x in fr]); fw = np.array([x["fw"] for x in fr]); fov = np.array([x["fov"] for x in fr])
    dref = np.array([max(.05, x["dl"] or x["dc"] or 1.0) for x in fr])
    v = np.r_[0, np.linalg.norm(np.diff(p, axis=0), axis=1)]
    ang = np.r_[0, np.degrees(np.arccos(np.clip((fw[1:] * fw[:-1]).sum(1), -1, 1)))]
    dfov = np.r_[0, np.abs(np.diff(fov))]
    s = (ang + np.degrees(v / dref) + .5 * dfov) / fov * 100          # screen motion, % of frame height per frame
    fps = P["fps"]; planned = set()
    for t in P.get("cuts", []):
        planned.update(range(F(P, t) - 1, F(P, t) + 2))
    for t0, t1 in P.get("planned_jumps", []):
        planned.update(range(F(P, t0) - 1, F(P, t1) + 2))
    a = np.r_[0, np.abs(np.diff(s))]
    med = lambda arr, i, r: float(np.median(np.r_[arr[max(0, i - r):i], arr[i + 1:i + r + 1]])) if n > 1 else 0
    flags = {k: [] for k in ("Geschwindigkeitssprung", "Positionssprung", "Brennweitensprung", "Hänger (Bild doppelt)",
                             "Geisterbild-Risiko", "Near-Clipping", "In/hinter Objekt", "Rückseiten sichtbar", "Fokus daneben", "Fokussprung")}
    for i in range(1, n - 1):
        f = fr[i]["f"]
        if f in planned:
            continue
        if a[i] > max(2.5, 5 * med(a, i, 12)):
            flags["Geschwindigkeitssprung"].append((f, round(float(a[i]), 2), f"{s[i - 1]:.1f}->{s[i]:.1f} %/f"))
        if v[i] > 6 * med(v, i, 6) and v[i] > .004 * dref[i]:
            flags["Positionssprung"].append((f, round(float(v[i]), 4), "m/f"))
        if dfov[i] > 1.5 and dfov[i - 1] < .3 and dfov[i + 1] < .3:
            flags["Brennweitensprung"].append((f, round(float(dfov[i]), 2), "Grad"))
        if s[i] < .05 and s[i - 1] > .6 and s[i + 1] > .6:
            flags["Hänger (Bild doppelt)"].append((f, round(float(s[i]), 3), "Kamera steht 1 Frame"))
        x = fr[i]
        if x["mb"] >= .2 and s[i] > 5:
            flags["Geisterbild-Risiko"].append((f, round(float(s[i]), 1), f"mb {x['mb']}"))
        if x["clipF"] > .01:
            flags["Near-Clipping"].append((f, x["clipF"], ",".join(x["clip"])))
        if x["backF"] > .35:
            flags["In/hinter Objekt"].append((f, x["backF"], ",".join(x["back"])))
        elif x["backF"] > .2:
            flags["Rückseiten sichtbar"].append((f, x["backF"], ",".join(x["back"])))
        if x["bokeh"] > .5 and x.get("inF") is not None and x["inF"] < .02:
            flags["Fokus daneben"].append((f, x["inF"], f"nur {x['inF'] * 100:.1f} % des Bildes in der Schärfeebene (focus {x['focus']} m)"))
        if x["bokeh"] > .5 and fr[i - 1]["focus"] is not None and fr[i + 1]["focus"] is not None:
            d0, d1, rg = abs(x["focus"] - fr[i - 1]["focus"]), abs(fr[i + 1]["focus"] - x["focus"]), (x["range"] or 1)
            if d0 > rg and d1 < .1 * rg:
                flags["Fokussprung"].append((f, round(d0, 2), "m in 1 Frame, größer als die Schärfentiefe"))
    return flags


def cmd_camcheck(a):
    P = load_plan(a.plan); Q = qa_dir(P); js = os.path.join(Q, "camcheck.json")
    if a.fresh or not os.path.exists(js) or (a.video and os.path.getmtime(js) < os.path.getmtime(a.video)):
        r = subprocess.run(["node", os.path.join(HERE, "camcheck.cjs"), js, P.get("query", "")], capture_output=True, text=True, encoding="utf-8", errors="replace")
        line = [l for l in r.stdout.splitlines() if l.startswith(("camcheck", "FEHLER", "[err]"))]
        print("\n".join(line) or r.stdout[-400:])
    J = json.load(open(js, encoding="utf-8"))
    if J.get("error"):
        raise SystemExit(J["error"])
    flags = cam_analyze(P, J); fps = P["fps"]
    R = ["# Kamera-Mathematik (camcheck)", "Messung pro Frame ohne Rendern. Jeder Treffer ist ein VERDACHT: frameweise am Bild prüfen (dense-Bögen markieren ihn rot).",
         "", "| Kategorie | Frames (Zeit) | max. Wert | Objekte / Info |", "|---|---|---|---|"]
    crit = set()
    for k, L in flags.items():
        if not L:
            R.append(f"| {k} | keine | | |"); continue
        for f0, f1 in runs_of([x[0] for x in L])[:12]:
            sel = [x for x in L if f0 <= x[0] <= f1]; mx = max(sel, key=lambda x: x[1])
            R.append(f"| {k} | F{f0}-{f1} ({tc(f0 / fps, 2)}-{tc(f1 / fps, 2)}) | {mx[1]} | {mx[2][:60]} |")
            if k in HOT:
                pk = max(sel, key=lambda x: x[1])[0]; crit.update({f0 - 1, f0, f0 + 1, pk - 1, pk, pk + 1, f1})
        if len(runs_of([x[0] for x in L])) > 12:
            R.append(f"| {k} | ... {len(runs_of([x[0] for x in L])) - 12} weitere Abschnitte | | |")
    R += ["", "Frameweise geprüft (rot in den dense-Bögen): " + ", ".join(HOT) + ". Nur markiert: Rückseiten sichtbar, Geisterbild-Risiko.",
          "Grenzen: Clipping-Ebenen (Puppenhaus-Schnitt) ignoriert, Effekte ohne Tiefe ausgeblendet, Fokus = 'trifft die Schärfeebene eine sichtbare Fläche' (nicht: 'liegt sie auf dem richtigen Kopf' -> blur_probe), Kollisionen nur als Rückseiten-Anteil."]
    open(os.path.join(Q, "camcheck.md"), "w", encoding="utf-8").write("\n".join(R) + "\n")
    json.dump({k: [x[0] for x in L] for k, L in flags.items()} | {"_frames": sorted(crit)}, open(os.path.join(Q, "camcheck_flags.json"), "w"))
    print("\n".join(R[3:]))
    return flags


# ---------------------------------------------------------------- adaptive dense sheets (rules 1-3, 7)
def video_gray(video, w=64, h=114):
    import numpy as np
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, h, w).astype(np.float32)


def dense_plan(P, video):
    import numpy as np
    fps = P["fps"]; g = video_gray(video); n = len(g)
    m = np.r_[0, np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))]
    T1 = max(.8, float(np.percentile(m, 40))); T2 = max(T1 + .5, float(np.percentile(m, 90)))
    nz = float(np.median(m[m > 0])) if (m > 0).any() else 1
    dup = [i for i in range(1, n - 1) if m[i] < .05 * nz and m[i - 1] > T1 and m[i + 1] > T1]
    secs = []
    for k in range(int(math.ceil(n / fps))):
        seg = m[k * fps:(k + 1) * fps]; dyn = float(seg.mean()) if len(seg) else 0
        rate = 2 if dyn < T1 else int(2 * round((6 + 6 * min(1, (dyn - T1) / (T2 - T1))) / 2))
        secs.append((k, dyn, rate))
    fl = {}
    cf = os.path.join(qa_dir(P), "camcheck_flags.json")
    if os.path.exists(cf):
        J = json.load(open(cf)); why = {}
        for k in HOT:
            for f in J.get(k, []):
                why.setdefault(f, k)
        for f in J.get("_frames", []):
            if 0 <= f < n:
                fl.setdefault(f, why.get(f) or next((why[q] for q in range(f - 3, f + 4) if q in why), "Kamera-Verdacht"))
    for t in P.get("impacts", []):
        for f in range(F(P, t) - 6, F(P, t) + 7):
            if 0 <= f < n:
                fl.setdefault(f, "Aufprall")
    for f in dup:
        for q in (f - 1, f, f + 1):
            fl.setdefault(q, "Doppelbild im Video")
    budget = P.get("dense_budget", 480)

    def applied(rate, cap):   # keep the adaptivity, squeeze 6..12 into 6..cap
        return int(round(6 + (rate - 6) * (cap - 6) / 6))

    def pick(calm, cap):
        S = set()
        for k, dyn, rate in secs:
            r = calm if rate == 2 else applied(rate, cap)
            base = k * fps; S.update(int(base + (j + .5) * fps / r) for j in range(r))
        return {f for f in S if f < n}
    for calm, cap in ((2, 12), (1, 12), (1, 10), (1, 8), (1, 6)):   # dynamic never below 6/s (rule 3)
        S = pick(calm, cap)
        if len(S | set(fl)) <= budget:
            break
    if len(S | set(fl)) > budget:
        print(f"WARNUNG: {len(S | set(fl))} Bilder > Budget {budget} - zu viele Verdachtsfälle? camcheck.md prüfen statt Dichte zu senken")
    secs = [(k, dyn, calm if rate == 2 else applied(rate, cap)) for k, dyn, rate in secs]
    return {"n": n, "m": m, "secs": secs, "T": (T1, T2), "frames": sorted(S | set(fl)), "flag": fl, "dup": dup, "calm": calm, "cap": cap}


def scenes_of(P, n):
    fps = P["fps"]; sc = P.get("scenes")
    if sc:
        return [(s["id"], F(P, s["start"]), min(n, F(P, s["end"]))) for s in sc]
    return [(f"S{i + 1:02d}", f0, min(n, f0 + 4 * fps)) for i, f0 in enumerate(range(0, n, 4 * fps))]


def grab_frames(video, frames, w=180, h=320):
    import numpy as np
    want = set(frames); out = {}
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", video, "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    sz = w * h * 3; i = 0
    while True:
        b = p.stdout.read(sz)
        if len(b) < sz:
            break
        if i in want:
            out[i] = Image.frombuffer("RGB", (w, h), b, "raw", "RGB", 0, 1).copy()
        i += 1
    p.wait(); return out


def cmd_dense(a):
    P = load_plan(a.plan); Q = qa_dir(P); D = os.path.join(Q, "dense"); fps = P["fps"]
    idx = os.path.join(D, "index.md")
    if not a.fresh and os.path.exists(idx) and os.path.getmtime(idx) >= os.path.getmtime(a.video) and \
            (not os.path.exists(os.path.join(Q, "camcheck_flags.json")) or os.path.getmtime(idx) >= os.path.getmtime(os.path.join(Q, "camcheck_flags.json"))):
        print(f"dense: aktuell, nichts neu erzeugt ({idx})"); return
    if os.path.isdir(D):
        for f in glob.glob(os.path.join(D, "*.jpg")):
            os.remove(f)
    os.makedirs(D, exist_ok=True)
    DP = dense_plan(P, a.video); n = DP["n"]; imgs = grab_frames(a.video, DP["frames"])
    rate_at = {k: r for k, _, r in DP["secs"]}
    lines = ["# Adaptive Prüfdichte", f"Video `{a.video}` · {n} Frames · ruhig {DP['calm']}/s, dynamisch 6-{DP['cap']}/s, Aufprall/Verdacht frameweise (rot).",
             f"Schwellen Bilddifferenz: ruhig < {DP['T'][0]:.2f}, voll dynamisch ≥ {DP['T'][1]:.2f}. Doppelbilder im Video: {len(DP['dup'])}" + (f" ({', '.join(f'F{f}' for f in DP['dup'][:12])})" if DP['dup'] else ""),
             "", "| Szene | Zeit | Dichte (Bilder/s) | Bilder | Bögen |", "|---|---|---|---|---|"]
    total_px = 0; scen = []
    for sid, f0, f1 in scenes_of(P, n):
        fr = [f for f in DP["frames"] if f0 <= f < f1]
        if not fr:
            continue
        rates = sorted({rate_at.get(f // fps, 2) for f in fr})
        normal = [f for f in fr if f not in DP["flag"]]; hot = [f for f in fr if f in DP["flag"]]
        sheets = []
        for kind, L, tw, cols, per in (("", normal, 135, 8, 32), ("_frameweise", hot, 180, 6, 24)):
            for s in range(0, len(L), per):
                part = L[s:s + per]
                tiles = [(imgs.get(f), [f"{tc(f / fps, 2)} F{f}", DP["flag"].get(f, "")]) for f in part]
                g = labelled_grid(tiles, min(cols, len(part)), tw, tw * 16 // 9, f"{sid} {tc(f0 / fps)}-{tc(f1 / fps)}{' FRAMEWEISE: ' + ', '.join(sorted({DP['flag'][f] for f in part})) if kind else ''}")
                if kind:
                    d = ImageDraw.Draw(g)
                    for k2, f in enumerate(part):
                        x = 8 + (k2 % cols) * (tw + 8); y = 30 + 8 + (k2 // cols) * (tw * 16 // 9 + 34 + 8)
                        d.rectangle([x - 2, y - 2, x + tw + 1, y + tw * 16 // 9 + 1], outline=(230, 50, 50), width=2)
                nm = f"{sid}{kind}_{s // per + 1}.jpg"; g.save(os.path.join(D, nm), quality=82); sheets.append(nm); total_px += g.width * g.height
        rs = f"{rates[0]}-{rates[-1]}" if len(rates) > 1 else f"{rates[0]}"
        lines.append(f"| {sid} | {tc(f0 / fps)}-{tc(f1 / fps)} | {rs}{' + frameweise ' + str(len(hot)) if hot else ''} | {len(fr)} | {', '.join('dense/' + s for s in sheets)} |")
        scen.append((sid, f0, f1, rs, sheets, len(hot)))
    tok = total_px / 750
    lines += ["", f"Geschätzte Bildkosten beim Ansehen aller Bögen: ~{tok / 1000:.0f}k Tokens. Jeden Bogen GENAU EINMAL ansehen; nach Korrekturen nur betroffene Zeitcodes neu prüfen."]
    open(idx, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    bp = os.path.join(P["_dir"], "BEOBACHTUNGEN.md")
    old = open(bp, encoding="utf-8").read() if os.path.exists(bp) else ("# Beobachtungen pro Szene\nRegel: Bögen selbst öffnen. Pro Szene konkrete Beobachtungen mit Zeitcode "
                                                                       "(Motiv, Position, Kontakt/Sockel, Licht/Fokus, Bewegung, Fehler). 'sieht gut aus' zählt nicht.\n"
                                                                       "Status je Szene: belegt | Mangel | ungeprüft.\n")
    add = []
    for sid, f0, f1, rs, sheets, nh in scen:
        if re.search(r"^## " + re.escape(sid) + r"\b", old, re.M):
            continue
        add.append(f"\n## {sid} ({tc(f0 / fps)}-{tc(f1 / fps)}) · Dichte {rs}/s{' · ' + str(nh) + ' frameweise' if nh else ''} · Bögen: {', '.join(sheets)}\nStatus: ungeprüft\n- ")
    open(bp, "w", encoding="utf-8").write(old + "".join(add))
    print("\n".join(lines)); print(f"\nBeobachtungen eintragen in: {bp}")


# ---------------------------------------------------------------- one command for all automatic checks (rule 7)
def cmd_check(a):
    P = load_plan(a.plan)
    print("== 1/4 Exportprüfung"); 
    try:
        cmd_final(argparse.Namespace(plan=a.plan, video=a.video, no_exit=True))
    except SystemExit:
        pass
    print("\n== 2/4 Review-Export 720p"); out, size, st = review_export(P, a.video); print(f"{st}: {out} ({size:.1f} MB)")
    if P.get("query"):
        print("\n== 3/4 Kamera-Mathematik"); cmd_camcheck(argparse.Namespace(plan=a.plan, fresh=a.fresh, video=a.video))
    else:
        print("\n== 3/4 Kamera-Mathematik: übersprungen (qa_plan.json ohne query) -> ungeprüft")
    print("\n== 4/4 Adaptive Prüfbögen"); cmd_dense(argparse.Namespace(plan=a.plan, video=a.video, fresh=a.fresh))
    print("\nJetzt ansehen (je einmal): qa/final_transitions.jpg, alle Bögen aus qa/dense/index.md; Befunde in BEOBACHTUNGEN.md + QA.md.")


# ---------------------------------------------------------------- team workflow (docs/TEAM_WORKFLOW.md)
def set_auto(text, key, content):
    a, b = f"<!-- AUTO:{key} -->", "<!-- /AUTO -->"
    i = text.find(a)
    if i < 0:
        return text
    j = text.find(b, i)
    return text[:i + len(a)] + "\n" + content.strip() + "\n" + text[j:]


def from_template(src, dst, folge):
    if not os.path.exists(dst):
        open(dst, "w", encoding="utf-8").write(open(os.path.join(TPL, src), encoding="utf-8").read().replace("<Folge>", folge))
    return open(dst, encoding="utf-8").read()


def load_words(path, fps, off):
    W = json.load(open(path, encoding="utf-8"))
    if isinstance(W, dict):
        W = W.get("words", W.get("segments", []))
    out = []
    for x in W:
        if not isinstance(x, dict):
            continue
        w = x.get("w", x.get("word", x.get("text", ""))).strip()
        s, e = x.get("s", x.get("start", x.get("f"))), x.get("e", x.get("end"))
        if s is None:
            continue
        out.append([w, s, e if e is not None else s])
    if out and max(o[2] for o in out) > 200:          # frames
        out = [[w, s / fps, e / fps] for w, s, e in out]
    return [[w, s + off, e + off] for w, s, e in out]


def sentences(words):
    S, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.?!]['\")]?$", w[0]):
            S.append(cur); cur = []
    if cur:
        S.append(cur)
    return [(s[0][1], s[-1][2], " ".join(x[0] for x in s)) for s in S]


def cmd_briefing(a):
    E = os.path.abspath(a.episode); folge = os.path.basename(E); pp = os.path.join(E, "qa_plan.json")
    P = load_plan(pp) if os.path.exists(pp) else {"fps": 30, "_dir": E}
    T = from_template("REGIE_BRIEFING_TEMPLATE.md", os.path.join(E, "REGIE_BRIEFING.md"), folge)
    sk = next((p for p in [os.path.join(E, n) for n in ("SCRIPT.md", "script.md", "voice.txt")] + sorted(glob.glob(os.path.join(E, "script*.txt"))) if os.path.exists(p)), None)
    T = set_auto(T, "skript", f"Quelle: `{os.path.basename(sk)}`\n\n" + open(sk, encoding="utf-8").read().strip()[:6000] if sk else "FEHLT: SCRIPT.md / voice.txt im Folgenordner ablegen")
    wp = next((os.path.join(E, n) for n in ("words.json", "words_f.json") if os.path.exists(os.path.join(E, n))), None)
    if wp:
        W = load_words(wp, P["fps"], P.get("words_offset_s", 0.0))
        rows = ["| Zeit (Video) | Satz |", "|---|---|"] + [f"| {tc(s)}–{tc(e)} | {t} |" for s, e, t in sentences(W)]
        T = set_auto(T, "vo", f"Quelle: `{os.path.basename(wp)}` ({len(W)} Wörter, Versatz {P.get('words_offset_s', 0.0)} s)\n\n" + "\n".join(rows))
    else:
        T = set_auto(T, "vo", "Noch kein Voiceover mit Wortzeiten (words.json). Zeitmarken folgen nach der Stimmaufnahme.")
    vw = os.path.join(E, "voice.wav"); dur = None
    if os.path.exists(vw):
        r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vw]); dur = float(r.stdout.strip() or 0)
    ex = P.get("export", {})
    T = set_auto(T, "format", "\n".join([f"- Voiceover: {dur:.1f} s" if dur else "- Voiceover: noch nicht aufgenommen",
                                         f"- Geplante Länge: {dur + .8:.1f} s (VO + Nachlauf)" if dur else "- Geplante Länge: 55-70 s (Skriptformel ~3,7 Wörter/s)",
                                         f"- Format: 9:16, {ex.get('width', 1080)}x{ex.get('height', 1920)} gerendert, Auslieferung 2K 1440x2560 + 720p, {P['fps']} fps",
                                         "- Wortweise Untertitel (weiß, dunkle Kontur), Stimme Englisch, Musik leise (≥ 16 LU unter der Stimme)"]))
    V2 = os.path.join(ENGINE, "v2"); mods = []
    for f in sorted(glob.glob(os.path.join(V2, "*.js"))):
        first = next((l.strip("/ *\n") for l in open(f, encoding="utf-8") if l.strip().startswith(("//", "/*", "*"))), "")
        mods.append(f"- `{os.path.basename(f)}` – {first[:110]}")
    stories = sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(V2, "stories", "*.js")))
    root = os.path.dirname(os.path.dirname(os.path.dirname(SKILL)))
    sfx = len(glob.glob(os.path.join(root, "shorts", "molasses", "sfx_dl", "raw", "*.wav")))
    T = set_auto(T, "assets", "\n".join(["Module (`templates/engine_v2/v2/`):"] + mods + [
        f"\nStorys als Vorlage: {', '.join(stories)}",
        f"Geräusch-Bibliothek: {sfx} bereinigte CC0/CC-BY-Samples (`shorts/molasses/sfx_dl/raw/`, Quellen in CREDITS.md)",
        "Musik: nur freigegebene Tracks aus `references/MUSIC.md` · Figuren: eigene Bohnenkopf-Spielsteine (`stick3d.js`, viele Gesten/Mimiken)"]))
    T = set_auto(T, "technik", """- Engine: three.js r170 (PBR, weiche VSM-Schatten, AO, DOF, Bewegungsunschärfe, Bloom, God Rays, planare Spiegelungen),
  gerendert headless (Playwright/Chromium) auf RTX 3060, ~0,15 s/Frame bei 540x960; alles ist eine reine Funktion des Frames.
- Kamera frei programmierbar (Flüge, Ultraweitwinkel bis ~105°, Makro, Rack Focus, Zeitlupe/Rücklauf als Zeit-Remap).
- Flüssigkeiten/Stoffe: verformbare Meshes + Noise + instanzierte Tropfen + Röhrenfäden; KEINE echte Fluid-Simulation in Echtzeit
  (für wichtige Makros vorberechnet möglich, kostet Zeit). Kein Motion Capture; Figurenanimation prozedural.
- Teure Elemente: dichtes Gras/Partikel, Glas/Transmission, viele Lichter, Spiegelungen. Lange Kamerafahrten durch dichte Städte.
- Nur eigene Figuren, Story, Stimme; Assets nur CC0/CC BY; keine Referenzfiguren oder -szenen nachbauen.""")
    open(os.path.join(E, "REGIE_BRIEFING.md"), "w", encoding="utf-8").write(T)
    open_fields = len(re.findall(r"<[^>!\s][^>\n]*>", T))
    print(f"{os.path.join(E, 'REGIE_BRIEFING.md')} aktualisiert (AUTO-Blöcke). Offene Handfelder: {open_fields}")


def cmd_reviewpack(a):
    P = load_plan(a.plan); E = P["_dir"]; R = os.path.join(E, "review"); os.makedirs(R, exist_ok=True); fps = P["fps"]
    folge = P.get("episode", os.path.basename(E)); cache = os.path.join(qa_dir(P), "_vcache")
    vid, size, st = review_export(P, a.video, os.path.join(R, f"{re.sub(r'[^A-Za-z0-9_-]+', '_', folge).strip('_')}_review_720p.mp4"))
    SR_, sbad = speech_check(P, vid)   # die AUSGELIEFERTE Datei prüfen, nicht nur den Master (Eiffel-Review 2026-12-15)
    open(os.path.join(R, "SPRACHPRUEFUNG.md"), "w", encoding="utf-8").write("# Sprachprüfung der Review-Datei\n\n| Merkmal | Ist | Soll | |\n|---|---|---|---|\n" + "\n".join(SR_) + "\n")
    print("  Sprachprüfung 720p:", "ABWEICHUNG - Paket nicht weitergeben" if sbad else "ok")
    dur = float(json.loads(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "json", a.video]).stdout)["format"]["duration"])
    ents = [(P["keyframes"][k], f"Schlüsselbild {k}") for k in ("A", "B", "C", "preview") if k in P.get("keyframes", {})]
    for s in P.get("scenes", []):
        for k, t in (("Anfang", s["start"] + .3), ("Mitte", (s["start"] + s["end"]) / 2), ("Ende", s["end"] - .3)):
            ents.append((min(max(0, t), dur - .05), f"{s['id']} {k}"))
    ents = sorted({F(P, t): (t, l) for t, l in ents}.values())[:36]
    labelled_grid([(grab(P, a.video, t, cache), [f"{tc(t)} F{F(P, t)}", l]) for t, l in ents], 6, 150, 266, f"Kontaktbogen {folge}").save(os.path.join(R, "kontaktbogen.jpg"), quality=88)
    cands = list(dict.fromkeys(P.get("thumb_candidates", []) + [P.get("keyframes", {}).get(k) for k in ("preview", "A", "C") if P.get("keyframes", {}).get(k) is not None]))[:3]
    tiles = []
    tsrc = pabs(P, P["thumb_video"]) if P.get("thumb_video") and os.path.exists(pabs(P, P["thumb_video"])) else a.video
    if tsrc == a.video:
        print("  Hinweis: Thumbnails aus dem Export (mit Untertiteln). Für saubere Frames 'thumb_video' (Export ohne Untertitel) in qa_plan.json setzen.")
    for i, t in enumerate(cands, 1):
        out = os.path.join(R, f"thumb_{i}.png")
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{F(P, t) / fps:.4f}", "-i", tsrc, "-frames:v", "1", out])
        im = Image.open(out).convert("RGB").resize((160, 284), Image.LANCZOS)
        tiles += [(im, [f"T{i} {tc(t)}", "160x284 Farbe"]), (ImageOps.grayscale(im).convert("RGB"), [f"T{i} {tc(t)}", "Graustufen"])]
    labelled_grid(tiles, 6, 160, 284, "Thumbnail-Kandidaten (volle Auflösung: thumb_N.png)", strip=36).save(os.path.join(R, "thumbs_karten.jpg"), quality=92)
    T = from_template("REVIEW_TEMPLATE.md", os.path.join(R, "REVIEW.md"), folge)
    files = sorted(os.path.basename(f) for f in glob.glob(os.path.join(R, "*")) if not f.endswith(".zip"))
    T = set_auto(T, "dateien", "\n".join(f"- `{f}`" for f in files))
    fe = os.path.join(qa_dir(P), "final_export.md")
    T = set_auto(T, "specs", "\n".join(l for l in open(fe, encoding="utf-8").read().splitlines() if l.startswith("|")) if os.path.exists(fe) else f"Länge {dur:.2f} s (Exportprüfung `regie_qa.py final` noch nicht gelaufen)")
    probs, ung = [], []
    qp = os.path.join(E, "QA.md")
    if os.path.exists(qp):
        for i, c in qa_rows(open(qp, encoding="utf-8").read()).items():
            st_ = c[1].lower()
            if st_.startswith("mangel"):
                probs.append(f"- {c[2] or '?'} · {c[0]} · {(c[4] if len(c) > 4 else '')[:140]}")
            elif st_.startswith(("ungeprüft", "extern")) and not i.startswith("X"):
                ung.append(f"- {i}: {c[0]} ({c[1]})")
    bp = os.path.join(E, "BEOBACHTUNGEN.md")
    if os.path.exists(bp):
        for sec in re.split(r"^## ", open(bp, encoding="utf-8").read(), flags=re.M)[1:]:
            sid = sec.split()[0]; st_ = (re.search(r"^Status:\s*(\S+)", sec, re.M) or [None, ""])[1].lower()
            if st_.startswith("mangel"):
                probs += [f"- {sid} (Status Mangel): {l[2:].strip()}" for l in sec.splitlines() if l.startswith("- ") and re.search(r"\d,\d", l)]
            elif st_.startswith("ungeprüft"):
                ung.append(f"- Szene {sid}: noch nicht gesichtet")
    cm = os.path.join(qa_dir(P), "camcheck.md")
    if os.path.exists(cm):
        hot = [l for l in open(cm, encoding="utf-8").read().splitlines() if l.startswith("| ") and any(l.startswith(f"| {h} ") for h in HOT) and "| keine |" not in l]
        if hot:
            probs.append("\nKamera-Mathematik (Verdacht, frameweise geprüft siehe BEOBACHTUNGEN):\n\n| Kategorie | Frames (Zeit) | Wert | Info |\n|---|---|---|---|\n" + "\n".join(hot[:15]))
    T = set_auto(T, "probleme", "\n".join(probs) or "Keine dokumentierten Mängel (QA.md/BEOBACHTUNGEN.md prüfen, ob gesichtet).")
    T = set_auto(T, "ungeprueft", "\n".join(ung) or "Keine (prüfen, ob U1-U6 in QA.md stehen).")
    open(os.path.join(R, "REVIEW.md"), "w", encoding="utf-8").write(T)
    import zipfile
    zp = os.path.join(E, "review_paket.zip")
    with zipfile.ZipFile(zp, "w", zipfile.ZIP_STORED) as z:
        for f in glob.glob(os.path.join(R, "*")):
            z.write(f, os.path.join("review", os.path.basename(f)))
    print(f"Review-Paket: {R}\n  Video {size:.1f} MB ({st}), kontaktbogen.jpg ({len(ents)} Bilder), {len(cands)} Thumbnails, REVIEW.md\n  ZIP für ChatGPT: {zp} ({os.path.getsize(zp) / 2**20:.1f} MB)")
    print(f"  Offene Handfelder in REVIEW.md: {len(re.findall(r'<[^>!\s][^>\n]*>', T))} (Selbsteinschätzung, Schwächen, Fragen) -> danach gate --stage review")


def cmd_patch(a):
    P = load_plan(a.plan); fps = P["fps"]; fd = os.path.abspath(a.frames)
    f0, f1 = F(P, a.t0), F(P, a.t1)
    # [CM-33] the engine carries motion state (springs, idle) from earlier frames: a cold partial render that starts or ends
    # mid-shot jumps at its borders (Dazzle V6: sailor/arms at 37,6 + 39,0 s). Snap to the surrounding cuts (qa_plan "cuts").
    cf = sorted(F(P, c) for c in P.get("cuts", []))
    if cf and not a.no_snap:
        s0 = max([c for c in cf if c <= f0] or [0]); nx = [c - 1 for c in cf if c > f1]; s1 = min(nx) if nx else f1
        if (s0, s1) != (f0, f1):
            print(f"[CM-33] Bereich auf Schnittgrenzen erweitert: F{f0}-{f1} -> F{s0}-{s1} (ohne: --no-snap)")
        f0, f1 = s0, max(f1, s1)
    pat = "f_" if glob.glob(os.path.join(fd, "f_*.png")) else "s_"
    first = find_frame(fd, f0)
    if not first:
        raise SystemExit(f"Frame {f0} nicht in {fd}")
    w, h = Image.open(first).size
    B = os.path.join(qa_dir(P), f"patch_{a.id}"); vb, na = os.path.join(B, "vorher"), os.path.join(B, "nachher")
    os.makedirs(vb, exist_ok=True)
    for f in range(f0, f1 + 1):
        p = os.path.join(fd, f"{pat}{f:05d}.png")
        if os.path.exists(p) and not os.path.exists(os.path.join(vb, f"f_{f:05d}.png")):
            shutil.copy(p, os.path.join(vb, f"f_{f:05d}.png"))
    print(f"Teilrender F{f0}-{f1} ({f1 - f0 + 1} Frames, {w}x{h}) statt {len(glob.glob(os.path.join(fd, pat + '*.png')))} Frames komplett")
    r = subprocess.run(["node", "seq.cjs", run_page(P), na, str(f0), str(f1), str(w), str(h), P.get("query", "")], cwd=ENGINE, capture_output=True, text=True, encoding="utf-8", errors="replace")
    miss = [f for f in range(f0, f1 + 1) if not os.path.exists(os.path.join(na, f"f_{f:05d}.png"))]
    if r.returncode or miss:
        raise SystemExit(f"Teilrender unvollständig ({len(miss)} fehlen): {r.stdout[-300:]}")
    for f in range(f0, f1 + 1):
        shutil.copy(os.path.join(na, f"f_{f:05d}.png"), os.path.join(fd, f"{pat}{f:05d}.png"))
    ts = sorted({f0 / fps, (f0 + f1) / 2 / fps, f1 / fps})
    cmd_compare(argparse.Namespace(before=vb, after=na, out=os.path.join(B, "vorher_nachher.jpg"), t=",".join(f"{t:.4f}" for t in ts), fps=fps, plan=None, tw=260, label_a="vorher", label_b="nachher"))
    print(f"Frames ersetzt in {fd}. Originale: {vb}. Jetzt nur neu muxen (Ton/Untertitel unverändert).")


def cmd_ndc(a):
    """[CM-05] Where do points land in a 9:16 frame? Camera pos/look/fov (vertical, deg) + points 'x,y,z;x,y,z;...'.
    Prints NDC x/y per point (visible: |x|,|y| <= 1) - compose end frames with far-apart motifs BEFORE rendering."""
    import numpy as np
    P_ = np.array([float(v) for v in a.pos.split(",")]); f = np.array([float(v) for v in a.look.split(",")]) - P_; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(a.fov) / 2)
    for q in a.pts.split(";"):
        d = np.array([float(v) for v in q.split(",")]) - P_; z = d @ f
        x, y = (d @ r) / z / (t * a.aspect), (d @ u) / z / t
        print(f"{q:>22}  ndc x {x:+.2f}  y {y:+.2f}  dist {z:6.1f}  {'im Bild' if z > 0 and abs(x) <= 1 and abs(y) <= 1 else 'AUSSERHALB'}")


# ---------------------------------------------------------------- knowledge system (docs/knowledge, Lernregeln)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(SKILL)))
KB = os.environ.get("REGIE_KB") or os.path.join(ROOT, "docs", "knowledge")   # REGIE_KB = Test-Kopie
REFS = os.path.join(KB, "refs")


def sha_files(paths):
    import hashlib
    h = hashlib.sha1()
    for p in sorted(paths):
        if os.path.exists(p):
            h.update(os.path.basename(p).encode()); h.update(open(p, "rb").read())
    return h.hexdigest()[:12]


def story_of(query):
    m = re.search(r"story=([A-Za-z0-9_]+)", query or "")
    return os.path.join(ENGINE, "v2", "stories", m.group(1) + ".js") if m else None


def engine_hash():   # every shared module (not the stories)
    return sha_files(glob.glob(os.path.join(ENGINE, "v2", "*.js")) + [os.path.join(ENGINE, "t_story.html")])


def cmd_lint(a):
    """CM-18: a `// comment` in the middle of a one-line function silently comments out the code after it (valid syntax,
    node --check passes). Flags lines whose // comment text still looks like code (statements after ; or { )."""
    code_after = re.compile(r";\s*(?:if\s*\(|return\b|const\b|let\b|for\s*\(|[A-Za-z_$][\w$]*(?:\.[\w$\[\]]+)*\s*(?:[-+*/]?=(?!=)|\())")
    files = []
    for g in a.paths: files += sorted(glob.glob(os.path.join(g, "**", "*.js"), recursive=True)) if os.path.isdir(g) else glob.glob(g)
    hits = 0
    for fp in files:
        for n, line in enumerate(open(fp, encoding="utf-8", errors="replace"), 1):
            st, q = None, None   # find the first // outside strings / template literals / regex-ish
            i = 0
            while i < len(line) - 1:
                c = line[i]
                if q: q = None if c == q and line[i - 1] != "\\" else q
                elif c in "\"'`": q = c
                elif c == "/" and line[i + 1] == "/" and (i == 0 or line[i - 1] != ":"): st = i; break
                i += 1
            if st is None: continue
            com = line[st + 2:]
            if code_after.search(com) and com.count(";") >= 2:
                hits += 1; print(f"{fp}:{n}: Code hinter // ? -> {com.strip()[:110]}")
    print(f"lint: {len(files)} Dateien, {hits} Verdacht(e) [CM-18]"); return 1 if hits else 0

def cmd_kb(a):
    pat = a.pattern
    if re.fullmatch(r"[\wäöüÄÖÜß| -]+", pat):   # plain words -> match word starts (eis ≠ Beispiel)
        pat = "|".join(r"\b" + re.escape(x.strip()) for x in pat.split("|") if x.strip())
    rx = re.compile(pat, re.I); hits = 0
    files = sorted(glob.glob(os.path.join(KB, "*.md")))
    if a.files:
        files = [f for f in files if any(x.lower() in os.path.basename(f).lower() for x in a.files.split(","))]
    for fp in files:
        txt = open(fp, encoding="utf-8").read()
        secs = re.split(r"(?m)^(?=## )", txt)
        for sec in secs[1:]:
            lines = sec.rstrip().splitlines(); head = lines[0]
            if rx.search(head):
                body = lines if len(lines) <= a.max else lines[:a.max] + [f"… ({len(lines) - a.max} Zeilen mehr: {os.path.basename(fp)})"]
            else:
                tbl_head = [l for l in lines[1:4] if l.startswith("|")][:2]
                m = [l for l in lines[1:] if rx.search(l) and not l.startswith("|---")]
                if not m:
                    continue
                body = [head] + (tbl_head if any(l.startswith("|") for l in m) else []) + m[:a.max]
            hits += 1
            print(f"\n### {os.path.basename(fp)} · {head[3:]}\n" + "\n".join(body[1:] if body[0] == head else body))
    print(f"\n[kb] {hits} Abschnitte zu /{a.pattern}/ in {len(files)} Dateien")


def render_frames(page_query_groups, w, h, out):
    """{(page, query): [frames]} -> renders s_NNNNN.png into out/<slug>/ ; returns {(page,query,f): path}"""
    res = {}
    for (page, query), frs in page_query_groups.items():
        slug = re.sub(r"[^A-Za-z0-9]+", "_", query or page).strip("_"); d = os.path.join(out, slug); os.makedirs(d, exist_ok=True)
        P = {"page": page}
        subprocess.run(["node", "stills.cjs", run_page(P), d, ",".join(map(str, sorted(set(frs)))), str(w), str(h), query or ""], cwd=ENGINE, capture_output=True)
        for f in frs:
            p = find_frame(d, f)
            if p:
                res[(page, query, f)] = p
    return res


def update_ref_table():
    rows = ["| ID | Bild | Folge / Zeit | Tags | Warum gut | Kamera (fov, Fokus) | Licht | Hauptmaterial |", "|---|---|---|---|---|---|---|---|"]
    for jp in sorted(glob.glob(os.path.join(REFS, "*.json"))):
        J = json.load(open(jp, encoding="utf-8")); p = J.get("probe", {}); c = p.get("camera", {}); d = p.get("dof") or {}
        lk = p.get("look", {}); light = f"{p.get('preset') or ''} sunEl {lk.get('sunEl', '?')} exp {p.get('render', {}).get('exposure', '?')}"
        m = (p.get("cover") or [{}])[0]; mm = m.get("material", {})
        mat = f"{m.get('name', '?')} {int(100 * m.get('share', 0))} %: {mm.get('type', '')} {mm.get('color', '')} r{mm.get('roughness', '')} m{mm.get('metalness', '')}"
        rows.append(f"| {J['id']} | `refs/{J['id']}.jpg` | {J.get('episode', '')} {tc(J.get('t', 0))} F{J['frame']} | {', '.join(J.get('tags', []))} | {J.get('why', '')} | fov {c.get('fov')}, Fokus {d.get('focus', '-')} | {light} | {mat} |")
    vp = os.path.join(KB, "VISUAL_STANDARDS.md")
    T = set_auto(open(vp, encoding="utf-8").read(), "refs (von regie_qa.py refshot gepflegt)", "\n".join(rows))   # read BEFORE opening for write
    if "AUTO:refs" in T:
        open(vp, "w", encoding="utf-8").write(T)


def cmd_refshot(a):
    P = load_plan(a.plan); f = F(P, a.t); os.makedirs(REFS, exist_ok=True)
    rid = re.sub(r"[^A-Za-z0-9_-]+", "_", a.id); query = P.get("query", ""); page = P.get("page", "t_story.html")
    tmp = os.path.join(qa_dir(P), "_refshot"); got = render_frames({(page, query): [f]}, a.w, a.h, tmp)
    if (page, query, f) not in got:
        raise SystemExit("Render fehlgeschlagen")
    Image.open(got[(page, query, f)]).convert("RGB").save(os.path.join(REFS, rid + ".jpg"), quality=90)
    pj = os.path.join(tmp, "probe.json")
    r = subprocess.run(["node", os.path.join(HERE, "refprobe.cjs"), pj, query, str(f)], cwd=ENGINE, capture_output=True, text=True, encoding="utf-8", errors="replace")
    probe = json.load(open(pj, encoding="utf-8")) if os.path.exists(pj) else {"error": r.stdout[-300:]}
    sp = story_of(query)
    J = {"id": rid, "episode": P.get("episode", os.path.basename(P["_dir"])), "page": page, "query": query, "frame": f, "t": a.t,
         "w": a.w, "h": a.h, "tags": [x.strip() for x in (a.tags or "").split(",") if x.strip()], "why": a.why or "",
         "date": __import__("datetime").date.today().isoformat(), "story_hash": sha_files([sp]) if sp else None, "engine_hash": engine_hash(), "probe": probe}
    json.dump(J, open(os.path.join(REFS, rid + ".json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    update_ref_table()
    c = probe.get("camera", {})
    print(f"Referenzszene {rid}: refs/{rid}.jpg + .json (F{f}, fov {c.get('fov')}, {len(probe.get('cover', []))} Hauptflächen, {len(probe.get('lights', []))} Lichter); Tabelle in VISUAL_STANDARDS.md aktualisiert")


def cmd_regress(a):
    refs = [json.load(open(p, encoding="utf-8")) for p in sorted(glob.glob(os.path.join(REFS, "*.json")))]
    if a.only:
        refs = [J for J in refs if J["id"] in a.only.split(",")]
    if not refs:
        print("keine Referenzszenen (regie_qa.py refshot)"); return
    out = os.path.join(REFS, "_regress"); shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    groups = {}
    for J in refs:
        groups.setdefault((J["w"], J["h"]), {}).setdefault((J["page"], J["query"]), []).append(J["frame"])
    got = {}
    for (w, h), g in groups.items():
        got.update(render_frames(g, w, h, out))
    eh = engine_hash(); rows, tiles, changed = [], [], 0
    for J in refs:
        key = (J["page"], J["query"], J["frame"]); ref = os.path.join(REFS, J["id"] + ".jpg")
        if key not in got:
            rows.append(f"FEHLER   {J['id']}: nicht gerendert (Story fehlt/umbenannt?)"); changed += 1; continue
        A = Image.open(ref).convert("RGB"); B = Image.open(got[key]).convert("RGB").resize(A.size)
        import io; buf = io.BytesIO(); B.save(buf, "JPEG", quality=90); buf.seek(0); B = Image.open(buf).convert("RGB")   # same JPEG loss as the stored reference
        diff = ImageChops.difference(A, B); st = ImageStat.Stat(diff); md = sum(st.mean) / 3
        sp = story_of(J["query"]); s_now = sha_files([sp]) if sp else None
        why = [] if md < a.threshold else (["Story geändert"] if s_now != J.get("story_hash") else []) + (["Engine/Module geändert"] if eh != J.get("engine_hash") else []) or ["Ursache unklar (nicht deterministisch?)"]
        tag = "OK      " if md < a.threshold else "VERÄNDERT"
        rows.append(f"{tag} {J['id']}: mittlere Differenz {md:.2f} ({', '.join(why) or 'unverändert'})")
        if md >= a.threshold:
            changed += 1
            amp = diff.point(lambda v: min(255, v * 4))
            tiles += [(A.resize((180, 320)), [J["id"], "gespeichert"]), (B.resize((180, 320)), [J["id"], "jetzt"]), (amp.resize((180, 320)), [f"Diff x4", f"{md:.2f}"])]
        if a.accept and J["id"] in a.accept.split(","):
            B.save(ref, quality=90); J["engine_hash"] = eh; J["story_hash"] = s_now
            json.dump(J, open(os.path.join(REFS, J["id"] + ".json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
            rows.append(f"         {J['id']}: neues Bild als Referenz übernommen (--accept)")
    print("\n".join(rows))
    if tiles:
        sp = os.path.join(out, "regress.jpg"); labelled_grid(tiles, 6, 180, 320, "Regression: gespeichert | jetzt | Differenz x4").save(sp, quality=88); print(sp)
    print(f"\n[regress] {len(refs)} Referenzszenen, {changed} verändert (Schwelle {a.threshold}). Veränderte ansehen: gewollte Verbesserung -> --accept <id>, sonst Komponente zurückbauen.")
    sys.exit(1 if changed else 0)


def cmd_refcompare(a):
    P = load_plan(a.plan); cache = os.path.join(qa_dir(P), "_vcache"); ts = [float(x) for x in a.t.split(",")]
    refs = [json.load(open(p, encoding="utf-8")) for p in sorted(glob.glob(os.path.join(REFS, "*.json")))]
    if a.refs:
        refs = [J for J in refs if J["id"] in a.refs.split(",")]
    elif a.tags:
        want = {x.strip() for x in a.tags.split(",")}; refs = [J for J in refs if want & set(J.get("tags", []))]
    refs = refs[:max(len(ts), 3)]
    tiles = []
    for t in ts:
        src = grab(P, a.src, t, cache) if os.path.isfile(a.src) else Image.open(find_frame(a.src, F(P, t)))
        tiles.append((src, [f"NEU {tc(t)}", P.get("episode", "")]))
    while len(tiles) % len(ts):
        tiles.append((Image.new("RGB", (10, 10), (24, 24, 24)), ["", ""]))
    for J in refs:
        tiles.append((Image.open(os.path.join(REFS, J["id"] + ".jpg")), [f"REF {J['id']}", f"{J.get('episode', '')} {', '.join(J.get('tags', []))[:24]}"]))
    out = a.out or os.path.join(qa_dir(P), "refcompare.jpg")
    labelled_grid(tiles, max(len(ts), 3), 200, 356, "Oben: neue Produktion · unten: beste eigene Referenzszenen").save(out, quality=88)
    print(out + f"\n{len(ts)} neue Frames, {len(refs)} Referenzen" + ("" if refs else " (keine passenden Referenzszenen: refshot/Tags prüfen)"))


def cm_tags(E):
    n = {}
    for fn in ("QA.md", "BEOBACHTUNGEN.md", "VERBESSERUNG.md", "CHATGPT_REVIEW.md"):
        p = os.path.join(E, fn)
        if os.path.exists(p):
            for m in re.findall(r"\[CM-(\d+)\]", open(p, encoding="utf-8").read()):
                n["CM-%02d" % int(m)] = n.get("CM-%02d" % int(m), 0) + 1
    return n


def has_entry(path, folge):
    T = open(path, encoding="utf-8").read()
    for sec in re.split(r"(?m)^(?=## )", T)[1:]:
        if re.search(r"\b" + re.escape(folge) + r"\b", sec.splitlines()[0], re.I):
            return sec
    return None


def cmd_learn(a):
    E = os.path.abspath(a.episode); folge = os.path.basename(E); today = __import__("datetime").date.today().isoformat()
    tags = cm_tags(E); cmp_ = os.path.join(KB, "COMMON_MISTAKES.md"); C = open(cmp_, encoding="utf-8").read(); fix = []
    lines = C.splitlines()
    for i, l in enumerate(lines):
        m = re.match(r"^\| (CM-\d+) \|", l)
        if not m:
            continue
        c = l.strip().strip("|").split("|")
        if m.group(1) in tags and not re.search(r"\b" + re.escape(folge) + r"\b", c[2], re.I):
            c[2] = c[2].rstrip() + f", {folge}"; lines[i] = "|" + "|".join(c) + "|"
        occ = len([x for x in re.split(r",|\)", c[2]) if x.strip()])
        if m.group(1) in tags and occ >= 2 and not c[5].strip().lower().startswith("ja"):
            fix.append(f"{m.group(1)} ({c[1].strip()[:60]}): {occ}. Vorkommen, Ursache behoben = '{c[5].strip()}' -> technische/organisatorische Ursache JETZT beheben (Komponente, Vorlage, Gate)")
    open(cmp_, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    # facts for the drafts
    P = load_plan(os.path.join(E, "qa_plan.json")) if os.path.exists(os.path.join(E, "qa_plan.json")) else {"_dir": E, "qa_dir": "qa"}
    Q = os.path.join(E, P.get("qa_dir", "qa")); mangel = []
    if os.path.exists(os.path.join(E, "QA.md")):
        for i, c in qa_rows(open(os.path.join(E, "QA.md"), encoding="utf-8").read()).items():
            if c[1].lower().startswith("mangel"):
                mangel.append(f"{i} {c[2] if len(c) > 2 else ''} {c[0][:70]}")
    rv = os.path.join(E, "CHATGPT_REVIEW.md"); n_rev = len(re.findall(r"(?m)^\s*\d+[.)]\s", open(rv, encoding="utf-8").read())) if os.path.exists(rv) else 0
    vb = os.path.join(E, "VERBESSERUNG.md"); dec = {"umsetzen": 0, "später": 0, "ablehnen": 0}
    if os.path.exists(vb):
        for l in open(vb, encoding="utf-8").read().splitlines():
            if re.match(r"^\|\s*\d+\s*\|", l):
                for k in dec:
                    dec[k] += k in l.lower()
    patches = sorted(os.path.basename(p) for p in glob.glob(os.path.join(Q, "patch_*")))
    cam = os.path.join(Q, "camcheck_flags.json"); camn = {}
    if os.path.exists(cam):
        camn = {k: len(v) for k, v in json.load(open(cam, encoding="utf-8")).items() if not k.startswith("_") and v}
    facts = (f"- Fakten (automatisch): Mängel QA {len(mangel)}" + (f" ({'; '.join(mangel[:4])})" if mangel else "") +
             f" · ChatGPT-Punkte {n_rev} · Entscheidungen {dec} · Teilrender {len(patches)} ({', '.join(patches) or '-'})" +
             f" · camcheck {camn or '-'} · Fehler-Tags {tags or '-'}")
    made = []
    for fn, body in (("QUALITY_HISTORY.md", f"## {folge} – \"<Titel>\" ({today}) <!-- ENTWURF learn -->\n{facts}\n- Versionen: <First Take → Korrekturrunde>\n"
                      f"- Belege: review/kontaktbogen.jpg, qa/dense/index.md, qa/patch_*/vorher_nachher.jpg, qa/refcompare.jpg\n- Extern ChatGPT (X1): <Top-Punkte mit Zeitcode>\n"
                      f"- Extern Creator (X2): <Freigabe/Zitat>\n- Besser als bisher (mit Beleg): <…> · Schlechter/gleich: <…>\n- Neue Technik: <…> · Neue Referenzszene: <id>\n- Offen: <…>\n"),
                     ("LESSONS_LEARNED.md", f"## {today} – {folge} (<Titel>) <!-- ENTWURF learn -->\n{facts}\n- <Fehler, Zeitcode> → <Ursache> → <Lösung> [CM-xx]\n"
                      f"- ChatGPT/extern erkannt: <…>\n- Wiederverwendbar: <…>\n- In Komponenten behoben: <…> · OFFEN: <…>\n- Für künftige Videos: <…>\n"
                      f"- Korrekturrunden: <n> · Teilrender statt Komplettrender: {'ja' if patches else '<ja/nein>'}\n")):
        p = os.path.join(KB, fn)
        if has_entry(p, folge):
            print(f"{fn}: Eintrag für {folge} existiert schon (nicht überschrieben)"); continue
        T = open(p, encoding="utf-8").read(); k = T.find("\n## Eintrag pro Produktion")
        T = T[:k] + "\n" + body + T[k:] if k >= 0 else T.rstrip() + "\n\n" + body
        open(p, "w", encoding="utf-8").write(T); made.append(fn)
    print(f"Entwürfe angelegt: {', '.join(made) or '-'} (Platzhalter <…> ausfüllen, Marker 'ENTWURF learn' entfernen)")
    print(facts)
    for x in fix:
        print("URSACHE  " + x)
    print("Danach je nach Inhalt aktualisieren: COMMON_MISTAKES (neue/geänderte Fehler), ANIMATION_LIBRARY (neue Technik, Status), VISUAL_STANDARDS "
          "(bewährte Werte, refshot für die beste Szene), COMPONENT_LIBRARY (verallgemeinerte Lösungen), CREATIVE_MEMORY (Creator-Feedback). "
          "Abschluss: gate --stage abschluss")


def kb_gate(E, bad, warn):
    folge = os.path.basename(E)
    for fn in ("QUALITY_HISTORY.md", "LESSONS_LEARNED.md"):
        sec = has_entry(os.path.join(KB, fn), folge)
        if not sec:
            bad.append(f"{fn}: kein Eintrag für '{folge}' (regie_qa.py learn {E})")
        elif "ENTWURF learn" in sec or re.search(r"<[^>!][^>]*>", sec):
            bad.append(f"{fn}: Eintrag '{folge}' ist noch Entwurf (Platzhalter <…> / Marker)")
    rp = os.path.join(E, "REGIE.md")
    if os.path.exists(rp):
        m = re.search(r"\*\*Neue Technik[^*]*\*\*:?\s*(.*)", open(rp, encoding="utf-8").read())
        if m and m.group(1).strip() and not re.search(r"<", m.group(1)):
            t = m.group(1).strip()[:40]
            if t.lower().split()[0] not in open(os.path.join(KB, "ANIMATION_LIBRARY.md"), encoding="utf-8").read().lower():
                warn.append(f"ANIMATION_LIBRARY: neue Technik '{t}' dort nicht eingetragen?")
    for k, n in cm_tags(E).items():
        if n and k not in open(os.path.join(KB, "COMMON_MISTAKES.md"), encoding="utf-8").read():
            bad.append(f"COMMON_MISTAKES: getaggter Fehler {k} existiert nicht")
    if not glob.glob(os.path.join(REFS, "*.json")):
        warn.append("keine Referenzszene gespeichert (beste Szene mit refshot sichern)")


def cmd_analytics(a):
    import csv
    E = os.path.abspath(a.episode); folge = os.path.basename(E); pp = os.path.join(E, "qa_plan.json")
    P = load_plan(pp) if os.path.exists(pp) else {"_dir": E, "scenes": []}
    dur = a.duration or P.get("export", {}).get("duration_s")
    raw = open(a.csv, encoding="utf-8-sig").read(); dia = csv.Sniffer().sniff(raw.splitlines()[0], ",;\t")
    rows = list(csv.reader(raw.splitlines(), dia)); hdr = [h.lower() for h in rows[0]]
    ip = next((i for i, h in enumerate(hdr) if re.search(r"position|zeit|time|sekunde|second", h)), None)
    ir = next((i for i, h in enumerate(hdr) if re.search(r"retention|bindung|audience|zuschauer", h) and i != ip), None)
    if ip is None or ir is None:
        raise SystemExit(f"Spalten nicht erkannt: {rows[0]} (erwartet Position/Zeit + Zuschauerbindung/Retention)")
    pos_pct = "%" in hdr[ip] or "position" in hdr[ip]
    colv = []
    for r in rows[1:]:
        try:
            colv.append(float(r[ip].replace(",", ".").rstrip("%")))
        except (ValueError, IndexError):
            pass
    frac = bool(colv) and max(colv) <= 1.0          # 0..1 instead of 0..100
    pts = []
    for r in rows[1:]:
        try:
            x = float(r[ip].replace(",", ".").rstrip("%")) if ":" not in r[ip] else None
            t = (x * dur if frac else x / 100 * dur) if (pos_pct and x is not None and dur) else (sum(float(q) * 60 ** k for k, q in enumerate(reversed(r[ip].split(":")))) if ":" in r[ip] else x)
            y = float(r[ir].replace(",", ".").rstrip("%")); pts.append((t, y if y > 1.5 else y * 100))
        except (ValueError, TypeError, IndexError):
            continue
    if pos_pct and not dur:
        raise SystemExit("Position in Prozent: Videolänge nötig (--duration oder export.duration_s in qa_plan.json)")
    pts.sort()
    if len(pts) < 5:
        raise SystemExit("zu wenige Datenpunkte")
    at = lambda T: next((y for t, y in pts if t >= T), pts[-1][1])
    drops = []
    for (t0, y0), (t1, y1) in zip(pts, pts[1:]):
        if t1 > t0 and t0 >= 3:
            drops.append(((y0 - y1) / (t1 - t0), t0, t1, y0, y1))
    drops = sorted(drops, reverse=True)[:a.top]
    scene = lambda t: next((s["id"] for s in P.get("scenes", []) if s["start"] <= t < s["end"]), "?")
    print(f"{folge}: {len(pts)} Punkte · Start {pts[0][1]:.0f} % · bei 3 s {at(3):.0f} % (Hook) · Mitte {at(pts[-1][0] / 2):.0f} % · Ende {pts[-1][1]:.0f} %")
    new = []
    for sl, t0, t1, y0, y1 in drops:
        if sl < a.min_drop:
            continue
        print(f"  Einbruch {tc(t0)}-{tc(t1)}: {y0:.0f} → {y1:.0f} % ({sl:.1f} %/s) · Szene {scene(t0)}")
        new.append(f"| {folge} | {tc(t0)}-{tc(t1)} | {y0:.0f} → {y1:.0f} % ({sl:.1f} %/s) | {scene(t0)}: <was ist dort zu sehen> | <Entscheidung> | Beobachtung | <Störfaktoren> |")
    new.insert(0, f"| {folge} | 0-3 s (Hook) | {pts[0][1]:.0f} → {at(3):.0f} % | {scene(0.5)}: <Hook> | <Eröffnung laut REGIE.md> | Beobachtung | <Störfaktoren> |")
    hp = os.path.join(KB, "PERFORMANCE_HISTORY.md"); T = open(hp, encoding="utf-8").read()
    anchor = "|---|---|---|---|---|---|---|\n"; k = T.find("## Auffällige Abbruchstellen")
    j = T.find(anchor, k) + len(anchor)
    T = T[:j] + "\n".join(new) + "\n" + T[j:]
    open(hp, "w", encoding="utf-8").write(T)
    print(f"{len(new)} Zeilen (Stufe Beobachtung) in PERFORMANCE_HISTORY.md eingetragen; Übersichtszeile + Platzhalter von Hand ergänzen. "
          "Keine Regel ändern, bevor ein Muster (≥ 3 Folgen) vorliegt.")


# ---------------------------------------------------------------- gate
STAT = ("belegt", "mangel", "ungeprüft", "entfällt")
GENERIC = re.compile(r"^(alles )?(sieht (gut|ok|okay|super|schön) aus|passt( so)?|gut|ok|okay|in ordnung|keine auffälligkeiten|unauffällig|looks (good|fine)|fine|good|wie geplant)[.!]?$", re.I)


def concrete(text):
    """A finding counts if it has a timecode, >= 8 words and is not just a generic phrase."""
    t = re.sub(r"\d+[,.]\d+\s*s|F\d+", "", text).strip(" ·:-–")
    return bool(re.search(r"\d+[,.]\d+\s*s|\bF\d+", text)) and len(t.split()) >= 8 and not GENERIC.match(t)


def check_observations(E, bad, warn):
    bp = os.path.join(E, "BEOBACHTUNGEN.md")
    if not os.path.exists(bp):
        bad.append("BEOBACHTUNGEN.md fehlt (regie_qa.py dense / check)"); return
    for sec in re.split(r"^## ", open(bp, encoding="utf-8").read(), flags=re.M)[1:]:
        head = sec.splitlines()[0]; sid = head.split()[0]
        st = (re.search(r"^Status:\s*(\S+)", sec, re.M) or [None, ""])[1].lower()
        obs = [l[2:].strip() for l in sec.splitlines() if l.startswith("- ") and l[2:].strip()]
        good = [o for o in obs if concrete(o)]; weak = [o for o in obs if not concrete(o)]
        for w in weak:
            bad.append(f"BEOBACHTUNGEN {sid}: zu allgemein (Zeitcode + ≥ 8 Wörter, konkret): '{w[:60]}'")
        if not good:
            bad.append(f"BEOBACHTUNGEN {sid}: keine konkrete Beobachtung - Bögen öffnen und beschreiben")
        elif st.startswith("ungeprüft"):
            bad.append(f"BEOBACHTUNGEN {sid}: Beobachtungen vorhanden, aber Status 'ungeprüft' - belegt oder Mangel setzen")
        elif st.startswith("mangel"):
            warn.append(f"BEOBACHTUNGEN {sid}: Mangel offen")
REGIE_FIELDS = ["Kernfrage", "Überraschende Antwort", "Frage der ersten drei Sekunden", "Antwort-Ereignis", "Eröffnung 1",
                "Eröffnung 2", "Gewählte Eröffnung", "Erste Sekunde stumm", "Maßstab", "Beweis-Detail", "Farben", "Hauptlicht",
                "Riskanteste Bewegung", "Nur mit Miniaturbrett", "Neue Technik", "Schlüsselbild A", "Schlüsselbild B", "Schlüsselbild C", "Vorschau"]


def qa_rows(text):
    rows = {}
    for line in text.splitlines():
        if not line.startswith("|"):
            continue
        c = [x.strip() for x in line.strip().strip("|").split("|")]
        m = re.match(r"^([A-Z]\d+)\b", c[0]) if c else None
        if m and len(c) >= 2:
            rows[m.group(1)] = c
    return rows


def cmd_gate(a):
    E = os.path.abspath(a.episode); bad, warn, info = [], [], []; ext_done = False
    rp, qp, pp = (os.path.join(E, n) for n in ("REGIE.md", "QA.md", "qa_plan.json"))
    for p in (rp, qp, pp):
        if not os.path.exists(p):
            bad.append(f"{os.path.basename(p)} fehlt (regie_qa.py init)")
    if bad:
        print("\n".join("NEIN  " + b for b in bad)); sys.exit(1)
    R = open(rp, encoding="utf-8").read()
    for fld in REGIE_FIELDS:
        m = re.search(r"\*\*" + re.escape(fld) + r"[^*]*\*\*:?\s*(.*)", R)
        v = m.group(1).strip() if m else ""
        if not v or re.search(r"<[^>]*>|…|\bTODO\b", v):
            bad.append(f"REGIE.md: '{fld}' nicht ausgefüllt")
    # nur die Shot-Tabelle (Abschnitt "## Sinneinheiten"), nicht die nummerierte Abgleichtabelle (Eiffel 2026-12-15)
    RS = R.split("## Sinneinheiten", 1)[1].split("\n## ", 1)[0] if "## Sinneinheiten" in R else R
    shot_rows = [l for l in RS.splitlines() if l.startswith("|") and re.match(r"^\|\s*\d", l)]
    if len(shot_rows) < 3:
        bad.append(f"REGIE.md: Shot-Tabelle hat {len(shot_rows)} Zeilen mit Zeitmarke (mind. 3, eine pro Sinneinheit)")
    if "## Erstdurchgang-Mindeststandard" in R:   # ab Copper V2 (REGIE_TEMPLATE): pro Satz Beleg-Frame + Mindeststandard abgehakt [CM-03]
        nof = [l.split("|")[1].strip() for l in shot_rows if not re.search(r"\bf\s*\d{1,5}", l.rstrip(" |").rsplit("|", 1)[-1])]
        if nof:
            bad.append(f"REGIE.md: {len(nof)} Sinneinheit(en) ohne Beleg-Frame 'f <nr>' in der letzten Spalte (z. B. {', '.join(nof[:3])})")
        ms = R.split("## Erstdurchgang-Mindeststandard")[1].split("\n## ")[0]
        open_ = [l.strip()[6:60] for l in ms.splitlines() if l.strip().startswith("- [ ]") and "entfällt" not in l]
        if open_:
            bad.append(f"REGIE.md: Erstdurchgang-Mindeststandard {len(open_)} Punkt(e) weder abgehakt noch 'entfällt: Grund' ({open_[0]}…)")
    for fld in ("Hook-Mechanismus", "Vier Hook-Fragen"):   # seit Regie-Update V2, nur wenn das Feld in der Vorlage steht
        m = re.search(r"\*\*" + re.escape(fld) + r"[^*]*\*\*:?\s*(.*)", R)
        if m and (not m.group(1).strip() or re.search(r"<[^>]*>|…", m.group(1))):
            bad.append(f"REGIE.md: '{fld}' nicht ausgefüllt")
    if "## Erzählbogen" in R:   # seit Regie-Update V2 (REGIE_TEMPLATE); jedes Feld konkret oder "entfällt: Grund"
        eb = R.split("## Erzählbogen")[1].split("\n## ")[0]
        for l in eb.splitlines():
            m = re.match(r"^- \*\*([^*]+)\*\*:?\s*(.*)", l.strip())
            if m and (not m.group(2).strip() or re.search(r"<[^>]*>|…|\bTODO\b", m.group(2))):
                bad.append(f"REGIE.md: Erzählbogen '{m.group(1).rstrip(':')}' nicht ausgefüllt (oder 'entfällt: Grund')")
    if "## Spannung" in R:   # Creator 2026-12-17 (Cher Ami V3): 3 Hooks + 6 Storyboard-Felder vor der Aufnahme
        sp_ = R.split("## Spannung")[1].split("\n## ")[0]
        for l in sp_.splitlines():
            m = re.match(r"^- \*\*([^*]+)\*\*:?\s*(.*)", l.strip())
            if m and (not m.group(2).strip() or re.search(r"<[^>]*>|…|\bTODO\b", m.group(2))):
                bad.append(f"REGIE.md: Spannung '{m.group(1).rstrip(':')}' nicht ausgefüllt")
    elif os.path.getmtime(os.path.join(E, "REGIE.md")) > 1797465600:   # REGIE.md neuer als 2026-12-17: Abschnitt Pflicht
        bad.append("REGIE.md: Abschnitt '## Spannung' fehlt (3 Hooks + 6 Storyboard-Felder, REGIE_TEMPLATE)")
    if "## Zuschauerprüfung" in R:   # seit Creator-Feedback Eiffel (Unterhaltungswert vor Technik), REGIE_TEMPLATE
        zp = R.split("## Zuschauerprüfung")[1].split("\n## ")[0]
        for l in zp.splitlines():
            m = re.match(r"^- \*\*([^*]+)\*\*:?\s*(.*)", l.strip())
            if m and (not m.group(2).strip() or re.search(r"<[^>]*>|…|\bTODO\b", m.group(2))):
                bad.append(f"REGIE.md: Zuschauerprüfung '{m.group(1).rstrip(':')}' nicht ausgefüllt")
        lw = re.search(r"\*\*Drei langweiligste Stellen[^*]*\*\*:?\s*(.*)", zp)
        if lw and len(re.findall(r"\d+[,.]?\d*\s*(?:-|–)?\s*\d*[,.]?\d*\s*s\b", lw.group(1))) < 3:
            bad.append("REGIE.md: drei langweiligste Stellen je mit Zeitcode (… s) und Verbesserung nennen")
        beats = [l for l in zp.splitlines() if re.match(r"^\|\s*\d", l)]
        if len(beats) < 3 or any(len([x for x in l.strip().strip("|").split("|")[1:] if x.strip()]) < 6 for l in beats):
            bad.append(f"REGIE.md: Zuschauerprüfung-Tabelle: mind. 3 Beats, jede Spalte beantwortet ({len(beats)} Zeilen)")
    kp = os.path.join(E, "CHATGPT_KONZEPT.md")
    if os.path.exists(kp) and len([l for l in open(kp, encoding="utf-8").read().splitlines()[2:] if l.strip()]) >= 3:
        ab = R.split("## Abgleich mit dem ChatGPT-Regiekonzept")[-1] if "## Abgleich mit dem ChatGPT-Regiekonzept" in R else ""
        if not [l for l in ab.splitlines() if re.match(r"^\|\s*\d+\s*\|", l)]:
            bad.append("REGIE.md: Abgleichtabelle zum ChatGPT-Konzept leer (übernommen / angepasst / abgelehnt mit Grund)")
    P = load_plan(pp); Q = pabs(P, P["qa_dir"])
    if not all(k in P.get("keyframes", {}) for k in ("A", "B", "C", "preview")):
        bad.append("qa_plan.json: keyframes A, B, C, preview fehlen")
    if len(P.get("thumb_candidates", [])) < 2:
        bad.append("qa_plan.json: 2 thumb_candidates nötig")
    pr = P.get("probes", [])
    if not any(p["start"] <= 0.01 and p["end"] >= 3 for p in pr):
        bad.append("qa_plan.json: Probe für 0-3 s fehlt")
    if len(pr) < 2:
        bad.append("qa_plan.json: Probe für den schwierigsten Physik-/Kameramoment fehlt")
    need = [("contact_sheet.jpg", "Kontaktbogen (regie_qa.py stills + sheet)"), ("cards.jpg", "Empfehlungskarten (regie_qa.py cards)")]
    need += [(f"probe_{p['id']}_stumm.mp4", f"Bewegungsprobe {p['id']} (regie_qa.py render + probe)") for p in pr]
    for fn, what in need:
        if not os.path.exists(os.path.join(Q, fn)):
            bad.append(f"{what} fehlt: {P['qa_dir']}/{fn}")
    T = open(qp, encoding="utf-8").read(); rows = qa_rows(T)
    if re.search(r"\b\d{1,2}([.,]\d)?\s*/\s*10\b", T):
        warn.append("QA.md enthält Noten (x/10) - eine Note ist kein Beleg; Befund mit Zeitcode verwenden")

    def check(ids, block_unchecked):
        for i in ids:
            c = rows.get(i)
            if not c:
                bad.append(f"QA.md: Zeile {i} fehlt"); continue
            st = c[1].lower()
            if not st.startswith(STAT):
                bad.append(f"QA.md {i}: Status '{c[1]}' ungültig (belegt | Mangel | ungeprüft | entfällt mit Grund)"); continue
            beleg = " ".join(c[2:])
            if st.startswith("belegt") and not re.search(r"\d+[,.]\d+\s*s|\.(jpg|png|mp4)", beleg):
                bad.append(f"QA.md {i}: 'belegt' ohne Zeitcode oder Prüfdatei")
            if st.startswith("entfällt") and len(beleg.strip()) < 8:
                bad.append(f"QA.md {i}: 'entfällt' ohne Grund")
            if st.startswith("mangel"):
                (bad if block_unchecked else warn).append(f"QA.md {i}: offener Mangel - {c[0]}")
            if st.startswith("ungeprüft"):
                (bad if block_unchecked else info).append(f"QA.md {i}: ungeprüft - {c[0]}")

    if a.stage == "full":
        check(["V1", "V2", "V3", "V4"], True)
    elif a.stage == "review":
        check(["V1", "V2", "V3", "V4"], True)
        check_observations(E, bad, warn)
        Rv = os.path.join(E, "review")
        for pat_, what in (("*_review_720p.mp4", "720p-Video mit Ton"), ("kontaktbogen.jpg", "Kontaktbogen"), ("thumb_3.png", "drei Thumbnail-Frames"), ("REVIEW.md", "REVIEW.md")):
            if not glob.glob(os.path.join(Rv, pat_)):
                bad.append(f"Review-Paket: {what} fehlt (regie_qa.py reviewpack)")
        sp = os.path.join(Rv, "SPRACHPRUEFUNG.md")
        if not os.path.exists(sp):
            bad.append("Review-Paket: SPRACHPRUEFUNG.md fehlt (reviewpack neu ausführen)")
        elif "ABWEICHUNG" in open(sp, encoding="utf-8").read():
            bad.append("Sprachprüfung der Review-Datei: Stimme weicht ab (Tempo/Dauer/Stichwörter) - siehe review/SPRACHPRUEFUNG.md")
        if os.path.exists(os.path.join(Rv, "REVIEW.md")):
            RT = open(os.path.join(Rv, "REVIEW.md"), encoding="utf-8").read()
            if re.search(r"<[^>!\s][^>\n]*>", RT):
                bad.append("REVIEW.md: Handfelder offen (Selbsteinschätzung, Schwächen, Fragen)")
            qs = [l for l in RT.split("## Fragen an ChatGPT")[-1].splitlines() if re.match(r"^\d+\.\s.*\?\s*$", l)]
            if len(qs) < 3:
                bad.append(f"REVIEW.md: {len(qs)} konkrete Fragen an ChatGPT (mind. 3, mit '?')")
            if "## Zuschauerprüfung" in (open(os.path.join(E, "REGIE.md"), encoding="utf-8").read() if os.path.exists(os.path.join(E, "REGIE.md")) else "") and "## Unterhaltungswert" not in RT:
                bad.append("REVIEW.md: Abschnitt 'Unterhaltungswert' (7 Dimensionen + 8 feste Fragen aus REVIEW_TEMPLATE) fehlt")
            if re.search(r"\b\d{1,2}([.,]\d)?\s*/\s*10\b", RT):
                bad.append("REVIEW.md: Selbsteinschätzung mit Note - nur konkrete Stärken/Schwächen mit Zeitcode")
    else:
        check(["V1", "V2", "V3", "V4", "V5"] + [f"K{i}" for i in range(1, 10)] + ["F1"], False)
        if not os.path.exists(os.path.join(Q, "final_export.md")):
            bad.append("Exportprüfung fehlt (regie_qa.py final / check)")
        elif "SPRACHE" in open(os.path.join(Q, "final_export.md"), encoding="utf-8").read():
            bad.append("Exportprüfung: Stimme im Export weicht ab (qa/final_export.md, Zeile SPRACHE)")
        if not glob.glob(os.path.join(Q, "*_review_720p.mp4")):
            bad.append("Review-Export 720p fehlt (regie_qa.py review / check)")
        for fn, what in (("camcheck.md", "Kamera-Mathematik (regie_qa.py camcheck)"), (os.path.join("dense", "index.md"), "adaptive Prüfbögen (regie_qa.py dense)")):
            if not os.path.exists(os.path.join(Q, fn)):
                bad.append(f"{what} fehlt")
        check(["T1", "T2", "T3"], False)
        if any(k.startswith("R") for k in rows):   # Regiefragen seit Regie-Update V2 (ältere QA.md ohne R-Zeilen bleiben gültig)
            check([f"R{i}" for i in range(1, 8)], False)
        check_observations(E, bad, warn)
        for i, c in rows.items():
            if i.startswith("U") and not c[1].lower().startswith(("ungeprüft", "extern")):
                bad.append(f"QA.md {i}: technisch nicht zuverlässig beurteilbar - Status muss 'ungeprüft' oder 'extern …' sein, nicht '{c[1]}'")
        if any(re.match(r"^D\d$", k) for k in rows):   # Qualitätsdimensionen getrennt (Creator-Feedback Eiffel 2026-12-15)
            check(["D1", "D2", "D3", "D7"], False)
            for i in ("D4", "D5", "D6"):
                c = rows.get(i)
                if not c:
                    bad.append(f"QA.md: Zeile {i} fehlt")
                elif c[1].lower().startswith("belegt"):
                    bad.append(f"QA.md {i}: Wirkung beurteilen ChatGPT/Creator - Status 'ungeprüft', 'extern …' oder 'Mangel', nicht 'belegt'")
                elif c[1].lower().startswith("mangel"):
                    bad.append(f"QA.md {i}: Mangel im Unterhaltungswert - Technik gleicht das nicht aus, zuerst die Geschichte verbessern [CM-32]")
        for xi, what in (("X1", "ChatGPT-Review"), ("X2", "Creator-Freigabe")):
            if xi not in rows:
                bad.append(f"QA.md: Zeile {xi} ({what}) fehlt")
            elif not rows[xi][1].lower().startswith("extern"):
                bad.append(f"QA.md {xi}: externer Schritt - Status nur 'extern ausstehend' / 'extern abgenommen (Datum)'")
        ext_done = bool(rows.get("X2") and rows["X2"][1].lower().startswith("extern abgenommen"))
        for i, c in rows.items():
            if i.startswith("P") and c[1].lower().startswith("mangel"):
                warn.append(f"Prüffall {i} Mangel: {c[0]}")
        for line in T.split("## Korrekturprotokoll")[-1].splitlines() if "## Korrekturprotokoll" in T else []:
            c = [x.strip() for x in line.strip().strip("|").split("|")]
            if line.startswith("|") and len(c) >= 7 and re.match(r"^\d+$", c[0]) and "übernommen" in c[6].lower():
                f = c[5].strip("` ")
                if not f or not os.path.exists(os.path.join(E, f)):
                    bad.append(f"Korrektur {c[0]} übernommen ohne vorhandenen Vorher/Nachher-Vergleich ({f or 'leer'})")
    if a.stage == "abschluss":
        kb_gate(E, bad, warn)
        if not ext_done:
            warn.append("QA.md X2: Creator-Freigabe noch nicht eingetragen")
    for b in bad:
        print("NEIN     " + b)
    for w in warn:
        print("OFFEN    " + w)
    for i in info:
        print("UNGEPRÜFT " + i)
    verdict = "nicht freigegeben" if bad else ("freigegeben" + (" (mit offenen/ungeprüften Punkten, im Bericht nennen)" if warn or info else ""))
    if a.stage == "abschluss":
        verdict = "nicht freigegeben" if bad else "Produktion abgeschlossen, Wissen aktualisiert" + (" (offene Punkte im Bericht nennen)" if warn else "")
    if a.stage == "final" and not bad and not ext_done:
        verdict = "technisch freigegeben - finale Freigabe durch den Creator (X2) ausstehend"
    print(f"\nGATE {a.stage}: {verdict}")
    sys.exit(1 if bad else 0)


def cmd_init(a):
    E = os.path.abspath(a.episode); os.makedirs(os.path.join(E, "qa"), exist_ok=True)
    for src, dst in (("REGIE_BRIEFING_TEMPLATE.md", "REGIE_BRIEFING.md"), ("CHATGPT_KONZEPT_TEMPLATE.md", "CHATGPT_KONZEPT.md"),
                     ("REGIE_TEMPLATE.md", "REGIE.md"), ("QA_TEMPLATE.md", "QA.md"), ("qa_plan_template.json", "qa_plan.json"),
                     ("CHATGPT_REVIEW_TEMPLATE.md", "CHATGPT_REVIEW.md"), ("VERBESSERUNG_TEMPLATE.md", "VERBESSERUNG.md")):
        d = os.path.join(E, dst)
        if os.path.exists(d):
            print(f"bleibt: {d}")
        else:
            open(d, "w", encoding="utf-8").write(open(os.path.join(TPL, src), encoding="utf-8").read().replace("<Folge>", os.path.basename(E))); print(f"neu:    {d}")


def cmd_frames(a):
    P = load_plan(a.plan)
    for t, lab in sheet_entries(P):
        print(f"{tc(t):>8}  F{F(P, t):5d}  {lab}")
    print(",".join(map(str, needed_frames(P))))


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__); sp = ap.add_subparsers(dest="cmd", required=True)
    s = sp.add_parser("init"); s.add_argument("episode"); s.set_defaults(fn=cmd_init)
    s = sp.add_parser("frames"); s.add_argument("plan"); s.set_defaults(fn=cmd_frames)
    s = sp.add_parser("stills"); s.add_argument("plan"); s.add_argument("--out"); s.add_argument("--force", action="store_true"); s.add_argument("--w", type=int, default=360); s.add_argument("--h", type=int, default=640); s.set_defaults(fn=cmd_stills)
    s = sp.add_parser("render"); s.add_argument("plan"); s.add_argument("--probe"); s.add_argument("--w", type=int, default=540); s.add_argument("--h", type=int, default=960); s.set_defaults(fn=cmd_render)
    s = sp.add_parser("sheet"); s.add_argument("plan"); s.add_argument("--src"); s.add_argument("--out"); s.add_argument("--cols", type=int, default=6); s.add_argument("--tw", type=int, default=200); s.set_defaults(fn=cmd_sheet)
    s = sp.add_parser("cards"); s.add_argument("plan"); s.add_argument("--src"); s.add_argument("--out"); s.add_argument("--title"); s.set_defaults(fn=cmd_cards)
    s = sp.add_parser("probe"); s.add_argument("plan"); s.add_argument("--id"); s.set_defaults(fn=cmd_probe)
    s = sp.add_parser("compare"); s.add_argument("before"); s.add_argument("after"); s.add_argument("out"); s.add_argument("--t", required=True)
    s.add_argument("--fps", type=float, default=30); s.add_argument("--plan"); s.add_argument("--tw", type=int, default=300)
    s.add_argument("--label-a", default="vorher"); s.add_argument("--label-b", default="nachher"); s.set_defaults(fn=cmd_compare)
    s = sp.add_parser("final"); s.add_argument("plan"); s.add_argument("video"); s.set_defaults(fn=cmd_final)
    s = sp.add_parser("review"); s.add_argument("plan"); s.add_argument("video"); s.add_argument("--out"); s.set_defaults(fn=cmd_review)
    s = sp.add_parser("mux", help="frames + audio (+ ass) -> tagged BT.709 mp4 [CM-48]"); s.add_argument("frames"); s.add_argument("audio"); s.add_argument("out")
    s.add_argument("--ass"); s.add_argument("--fps", type=int, default=30); s.add_argument("--start", type=int, default=0); s.add_argument("--crf", type=int, default=17); s.set_defaults(fn=cmd_mux)
    s = sp.add_parser("camcheck"); s.add_argument("plan"); s.add_argument("--fresh", action="store_true"); s.add_argument("--video"); s.set_defaults(fn=cmd_camcheck)
    s = sp.add_parser("dense"); s.add_argument("plan"); s.add_argument("video"); s.add_argument("--fresh", action="store_true"); s.set_defaults(fn=cmd_dense)
    s = sp.add_parser("check"); s.add_argument("plan"); s.add_argument("video"); s.add_argument("--fresh", action="store_true"); s.set_defaults(fn=cmd_check)
    s = sp.add_parser("briefing"); s.add_argument("episode"); s.set_defaults(fn=cmd_briefing)
    s = sp.add_parser("reviewpack"); s.add_argument("plan"); s.add_argument("video"); s.set_defaults(fn=cmd_reviewpack)
    s = sp.add_parser("patch"); s.add_argument("plan"); s.add_argument("frames"); s.add_argument("--t0", type=float, required=True); s.add_argument("--t1", type=float, required=True); s.add_argument("--no-snap", action="store_true")
    s.add_argument("--id", default="1"); s.set_defaults(fn=cmd_patch)
    s = sp.add_parser("ndc"); s.add_argument("--pos", required=True); s.add_argument("--look", required=True); s.add_argument("--fov", type=float, required=True); s.add_argument("--pts", required=True); s.add_argument("--aspect", type=float, default=0.5625); s.set_defaults(fn=cmd_ndc)
    s = sp.add_parser("lint"); s.add_argument("paths", nargs="+"); s.set_defaults(fn=cmd_lint)
    s = sp.add_parser("kb"); s.add_argument("pattern"); s.add_argument("--files"); s.add_argument("--max", type=int, default=25); s.set_defaults(fn=cmd_kb)
    s = sp.add_parser("refshot"); s.add_argument("plan"); s.add_argument("--t", type=float, required=True); s.add_argument("--id", required=True); s.add_argument("--tags"); s.add_argument("--why")
    s.add_argument("--w", type=int, default=540); s.add_argument("--h", type=int, default=960); s.set_defaults(fn=cmd_refshot)
    s = sp.add_parser("regress"); s.add_argument("--only"); s.add_argument("--accept"); s.add_argument("--threshold", type=float, default=1.5); s.set_defaults(fn=cmd_regress)
    s = sp.add_parser("refcompare"); s.add_argument("plan"); s.add_argument("src"); s.add_argument("--t", required=True); s.add_argument("--tags"); s.add_argument("--refs"); s.add_argument("--out"); s.set_defaults(fn=cmd_refcompare)
    s = sp.add_parser("learn"); s.add_argument("episode"); s.set_defaults(fn=cmd_learn)
    s = sp.add_parser("analytics"); s.add_argument("episode"); s.add_argument("csv"); s.add_argument("--duration", type=float); s.add_argument("--top", type=int, default=5); s.add_argument("--min-drop", type=float, default=2.0); s.set_defaults(fn=cmd_analytics)
    s = sp.add_parser("gate"); s.add_argument("episode"); s.add_argument("--stage", choices=["full", "review", "final", "abschluss"], default="full"); s.set_defaults(fn=cmd_gate)
    a = ap.parse_args(); a.fn(a)
