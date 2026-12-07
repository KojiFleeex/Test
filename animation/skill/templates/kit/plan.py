#!/usr/bin/env python3
"""plan.py - Shot-/Timing-Planer (Python 3, nur Standardbibliothek).

Aufruf:  python3 plan.py words.json [beats.json] [--out DIR] [--name NAME] [--ref t1,t2,...]
Eingabe: words.json = [{"w","s","e"}] (Sekunden); beats.json optional:
         {"hook_end": s, "pivot": s, "payoff": s}  (Sekunden)  oder
         {"hook_end_sentence": i, "pivot_sentence": i, "payoff_sentence": i} (Satz-Index ab 0,
         Zeit = Satzanfang; bei hook_end: Satzende).  Ohne beats.json werden Beats geschaetzt.
Ausgabe: plan.json + plan.md (30 fps; Kamera-Namen passen zu camera.ts: pushIn, pushPunch,
         move, whip, xfadeOnWord, lightning, craneZoom).

Regeln (aus analysis/shots_v01-07.md, v05 = Basis; motion.md 5/8/9; effects.md 4):
  Shot-Median 2.5-3.2 s, min 0.8, max ~8; Grenzen an Satz-/Teilsatzanfaengen; Crossfade 6 f,
  Mitte = Wortbeginn +-2 f (xfadeOnWord); harter Schnitt nur bei Reaktion/Punch (max 2/min,
  5-8 f VOR dem Wort); 1 Whip/~60 s (vertikal, 12 f, Schnitt im Peak); ~8 Moves/10 s;
  Hold-Push r=0.003, Punch-Word 0.006-0.012; Effekt alle 2-3 s, Start 0-3 f vor Triggerwort,
  Payoff-Effekt im letzten Satz; Licht-/Stimmungswechsel am Pivot.

TESTERGEBNIS (Auto-Grenzen vs. echte Shot-Grenzen, Toleranz +-0.5 s; Referenz = Mitte der
Ueberblendung/Schnittzeit aus shots_v05.md / shots_v07.md, siehe REFS; Aufruf mit --ref v05|v07):
  v05: 10/17 echte Grenzen getroffen (59 %); 20 Auto-Grenzen, davon 9 treffend (Praezision 45 %)
  v07:  6/15 echte Grenzen getroffen (40 %); 13 Auto-Grenzen, davon 6 treffend (Praezision 46 %)
  Gesamt 16/32 = 50 %. Shot-Median Auto: v05 3.17 s, v07 2.98 s (Ziel 2.5-3.2) -> Statistik ok.
  Grenzen der Methode: Reaktions-Cluster (0.4-1.0 s Shots, v05 S5/S7/S9/S11; v07 A1-A3, I) und
  Orts-/Lichtwechsel mitten im Satz lassen sich aus Wortzeiten allein nicht ableiten; v07 schneidet
  deutlich dichter (Median 1.8 s) als die Zielregel (~3 s). Der Plan ist ein Entwurf zum Nachschaerfen.
"""
import json, math, os, re, sys

FPS = 30
TARGET, MIN_LEN, MAX_LEN = 2.9, 0.8, 8.0
STOP = set("""a an the and or but so if then than that this these those of to in on at by for with from as is are was
were be been being am it its it's he she they them his her their we you your i me my our us not no do does did
have has had will would can could should might must just very really also there here what when where which who
whom how why into out up down over about all some any each one more most only even still ever never again""".split())
CONJ = {"but", "and", "then", "so", "because", "now", "meanwhile", "while", "when", "until", "if", "or", "see", "still", "instead", "that's"}
PLACE = {"but", "then", "now", "meanwhile", "later", "inside", "outside", "suddenly", "so", "see", "because"}  # Orts-/Zeitsprung-Marker
REACT = re.compile(r"^(no|what|wait|oops|uh|oh|yes|nope|wow|help|boom|bang|ha)\b", re.I)

REFS = {  # Mitte der Ueberblendung / Schnittzeit (s), aus den shots_vXX.md Tabellen
    "v05": [f / 30 for f in (181, 387, 496, 566, 578, 683, 714, 799, 814, 896, 924, 1101, 1172, 1285, 1496, 1573, 1682)],
    "v07": [0.93, 2.67, 3.93, 10.60, 12.33, 17.87, 18.77, 20.67, 23.90, 24.70, 26.50, 28.43, 28.80, 31.50, 36.33],
}


def clean(w):
    return re.sub(r"[^\w']", "", w.lower())


def fr(t):
    return int(round(t * FPS))


def sentences(words):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(i)
        last = i == len(words) - 1
        if re.search(r"[.!?…]['\")]*$", w["w"]) or last:
            out.append(cur); cur = []
    res = []
    for k, idx in enumerate(out):
        ws = [words[i] for i in idx]
        res.append({"i": k, "start": ws[0]["s"], "end": ws[-1]["e"], "n_words": len(idx), "w0": idx[0], "w1": idx[-1],
                    "text": " ".join(x["w"] for x in ws), "question": ws[-1]["w"].rstrip("\"')").endswith("?"),
                    "exclaim": ws[-1]["w"].rstrip("\"')").endswith("!")})
    return res


def candidates(words, sents):
    """Kandidaten (Zeit, Wortindex, Staerke): 0 = Satzanfang, 1 = Teilsatzanfang."""
    c = {}
    for s in sents:
        c[s["w0"]] = 0
    for i in range(1, len(words)):
        prev = words[i - 1]["w"]
        gap = words[i]["s"] - words[i - 1]["e"]
        if i in c:
            continue
        if re.search(r"[,;:—–-]$", prev) or (clean(words[i]["w"]) in CONJ and gap >= 0.1) or gap >= 0.45:
            if i + 1 < len(words) and (words[i]["w"].lower().strip(",") not in ("a", "the")):
                c[i] = 1
    return c


def pick_beats(sents, words, beats, dur):
    """Gibt dict hook_end, pivot, payoff (Sekunden) + Quelle zurueck."""
    b, src = {}, {}
    beats = beats or {}
    for k in ("hook_end", "pivot", "payoff"):
        if k in beats:
            b[k], src[k] = float(beats[k]), "beats.json"
        elif k + "_sentence" in beats:
            s = sents[min(int(beats[k + "_sentence"]), len(sents) - 1)]
            b[k], src[k] = (s["end"] if k == "hook_end" else s["start"]), "beats.json (Satz)"
    if "hook_end" not in b:
        s = next((s for s in sents if s["end"] >= 0.08 * dur), sents[0])
        b["hook_end"], src["hook_end"] = s["end"], "auto (~8 % / erster Satzschluss)"
    if "payoff" not in b:
        b["payoff"], src["payoff"] = sents[-1]["start"], "auto (letzter Satz)"
    if "pivot" not in b:
        cands = [s for s in sents if 0.2 * dur <= s["start"] <= 0.5 * dur]
        pick = next((s for s in cands if clean(words[s["w0"]]["w"]) in PLACE), None)
        if pick is None and cands:
            pick = min(cands, key=lambda s: abs(s["start"] - 0.33 * dur))
        b["pivot"] = pick["start"] if pick else 0.33 * dur
        src["pivot"] = "auto (Marker-Wort 20-50 % / 33 %)"
    return b, src


def plan_shots(words, sents, cand, beats, dur):
    forced = []
    for k in ("pivot", "payoff"):
        t = beats[k]
        i = min(cand, key=lambda j: abs(words[j]["s"] - t))
        if abs(words[i]["s"] - t) < 1.0:
            forced.append(i)
    pts = sorted(set([0] + list(cand.keys())))
    pts = [i for i in pts if words[i]["s"] < dur - MIN_LEN or i == 0]
    n = len(pts)
    T = [words[i]["s"] for i in pts] + [dur]
    INF = float("inf")
    best = [INF] * (n + 1); prev = [-1] * (n + 1)
    best[0] = 0.0
    short_sent = {s["w0"] for s in sents if s["n_words"] <= 4}
    for j in range(1, n + 1):
        for i in range(j):
            if best[i] == INF:
                continue
            L = T[j] - T[i]
            if L < MIN_LEN and j != n:
                continue
            if L > MAX_LEN + 0.3:
                continue
            cost = ((L - TARGET) / 1.4) ** 2
            if L < MIN_LEN:
                cost += 8
            # Auslassen erzwungener Beats verbieten
            for fi in forced:
                k = pts.index(fi) if fi in pts else None
                if k is not None and i < k < j:
                    cost += 40
            if j < n:
                st = cand[pts[j]]
                cost += 0.9 if st else 0.0
                if pts[j] in short_sent:
                    cost -= 0.5
            if best[i] + cost < best[j]:
                best[j] = best[i] + cost; prev[j] = i
    if best[n] == INF:  # Notloesung: Raster
        bounds = [0] + [k for k in range(1, n) if T[k] - T[0] > 0]
    else:
        bounds, j = [], n
        while j > 0:
            j = prev[j]; bounds.append(j)
        bounds = sorted(bounds)
    return [pts[k] for k in bounds]  # Wortindizes der Shot-Anfaenge (erste = 0)


def punch_scores(words, sents):
    sc = {}
    last_of = {s["w1"] for s in sents}
    for i, w in enumerate(words):
        c = clean(w["w"])
        if not c or c in STOP:
            continue
        s = 1.0
        if len(c) >= 5: s += 0.5
        if w["e"] - w["s"] >= 0.4: s += 0.7
        if i in last_of: s += 1.5
        elif re.search(r"[,;:]$", w["w"]): s += 1.0
        if i > 0 and w["s"] - words[i - 1]["e"] >= 0.25: s += 0.8
        if i + 1 < len(words) and words[i + 1]["s"] - w["e"] >= 0.3: s += 0.5
        if re.search(r"\d", c) or (w["w"][0].isupper() and i not in {s_["w0"] for s_ in sents}): s += 1.0
        if re.search(r"[!?]$", w["w"]): s += 1.0
        sc[i] = s
    return sc


def effect_kind(word, sent):
    c = clean(word)
    if sent["exclaim"] or sent["question"] and c in ("why", "how"): return "speedlines+sweat"
    if c in ("storm", "wave", "waves", "thunder", "lightning", "dark", "night", "clouds"): return "lightning/wetter-overlay"
    if c in ("light", "idea", "bright", "sun", "lamp", "glow", "genius"): return "glow/halo"
    if c in ("explode", "explodes", "smash", "smashes", "crash", "crashes", "hit", "drops", "falls", "fall", "boom"): return "impact/burst"
    if c in ("angry", "mad", "yells", "screams", "scared", "sweat", "shocked"): return "sweat+dampf"
    return "pop-prop"


def build(words, beats_in=None):
    dur = words[-1]["e"]
    sents = sentences(words)
    cand = candidates(words, sents)
    beats, bsrc = pick_beats(sents, words, beats_in, dur)
    starts = plan_shots(words, sents, cand, beats, dur)
    starts = sorted(set(starts))
    bounds_t = [words[i]["s"] if i else 0.0 for i in starts] + [dur]
    sid = lambda wi: next(s["i"] for s in sents if s["w0"] <= wi <= s["w1"])
    pscore = punch_scores(words, sents)
    n_shots = len(starts)
    mins = dur / 60.0

    # --- Uebergaenge ---
    trans = [{"type": "start"}]
    n_whip = max(0, round(dur / 60.0)) if dur >= 30 else 0
    n_hard_max = max(1, int(round(2 * mins))) if dur >= 20 else 0
    cand_hard, cand_x = [], []
    for k in range(1, n_shots):
        wi = starts[k]; w0 = clean(words[wi]["w"]); s = sents[sid(wi)]
        prev_len = bounds_t[k] - bounds_t[k - 1]
        is_sent = cand[wi] == 0
        react = is_sent and (s["n_words"] <= 4 or REACT.match(s["text"]) or s["exclaim"])
        place = is_sent and (w0 in PLACE or abs(words[wi]["s"] - beats["pivot"]) < 0.3)
        sc = (2 if react else 0) + (1 if prev_len > 3.5 and react else 0)
        cand_hard.append((sc, k)) if react else None
        trans.append({"type": "crossfade", "reason": "Ortswechsel/Satzanfang" if place else "Satz-/Teilsatzanfang"})
    for sc, k in sorted(cand_hard, reverse=True)[:n_hard_max]:
        wi = starts[k]
        trans[k] = {"type": "cut", "reason": "Reaktion/Punch (kurzer Satz)", "frame": fr(words[wi]["s"]) - 6}
    # Whip: bevorzugt Ortswechsel-Grenze nahe Pivot..Mitte der Erklaerung, nicht Hook, nicht Payoff
    if n_whip:
        pool = [k for k in range(2, n_shots - 1) if trans[k]["type"] == "crossfade" and bounds_t[k] > beats["hook_end"]]
        place_pool = [k for k in pool if trans[k]["reason"].startswith("Ort")]
        mid = 0.55 * dur
        for _ in range(n_whip):
            pp = place_pool or pool
            if not pp: break
            k = min(pp, key=lambda x: abs(bounds_t[x] - mid))
            trans[k] = {"type": "whip", "reason": "1 vertikaler Whip/~60 s", "T": 12, "peak": 70,
                        "frame": fr(words[starts[k]]["s"]) - 6}
            pool.remove(k); place_pool = [x for x in place_pool if x != k]; mid += 0.1 * dur
    for k in range(1, n_shots):
        t = trans[k]; ws = words[starts[k]]["s"]
        if t["type"] == "crossfade":
            t.update(len=6, frame=int(round(ws * FPS - 3)), mid_frame=fr(ws), tolerance_f=2)
        t["time"] = round(ws, 3)

    # --- Kamera ---
    shots = []
    n_moves_total = 0
    for k in range(n_shots):
        a, b = bounds_t[k], bounds_t[k + 1]
        L = b - a
        wi0 = starts[k]; wi1 = (starts[k + 1] - 1) if k + 1 < n_shots else len(words) - 1
        idxs = list(range(wi0, wi1 + 1))
        nm = max(1, int(round(0.8 * L + 0.35)))
        # Punch-Worte: Top-Scorer, min 0.6 s Abstand
        ranked = sorted([i for i in idxs if i in pscore], key=lambda i: -pscore[i])
        punch = []
        for i in ranked:
            if all(abs(words[i]["s"] - words[j]["s"]) >= 0.6 for j in punch):
                punch.append(i)
            if len(punch) >= max(1, nm // 2): break
        punch.sort()
        moves = []
        for i in punch:
            r = round(min(0.012, 0.006 + 0.002 * (pscore[i] - 1)), 4)
            moves.append({"kind": "pushPunch", "t_f": max(0, fr(words[i]["s"]) - fr(a)), "dur_f": 24, "r": r, "word": words[i]["w"].strip(".,?!"),
                          "fn": "pushPunch(C, f, 0.003, fp, %s)" % r})
        # restliche Moves gleichmaessig auf freie Zeitpunkte
        free = nm - len(moves)
        kinds = ["glide", "pan", "tilt", "orbit"]
        for q in range(max(0, free)):
            tt = (q + 0.5) / max(1, free) * L
            if all(abs(tt - m["t_f"] / FPS) > 0.5 for m in moves):
                kind = "pullOut" if (k + q) % 7 == 3 else kinds[(k + q) % 4]
                moves.append({"kind": kind, "t_f": fr(tt), "dur_f": 18 + 6 * ((k + q) % 4), "ease": "smoother",
                              "fn": "move(A, B, f, T, smoother)" if kind != "pullOut" else "pushIn(C, f, -0.003)"})
        moves.sort(key=lambda m: m["t_f"])
        n_moves_total += len(moves)
        shots.append({"i": k + 1, "start": round(a, 3), "end": round(b, 3), "len": round(L, 3), "f0": fr(a), "f1": fr(b),
                      "sentences": sorted({sid(i) for i in idxs}), "text": " ".join(words[i]["w"] for i in idxs),
                      "transition_in": trans[k], "hold_push_r": 0.003, "moves": moves,
                      "long_hold": L >= 4.5, "role": "hook" if a < beats["hook_end"] - 1e-6 else ("payoff" if a >= beats["payoff"] - 0.3 else "body")})

    # --- Effekte ---
    effects = []
    slots, t = [], 1.2
    allp = sorted(pscore, key=lambda i: words[i]["s"])
    last_t = -9
    for i in allp:
        w = words[i]
        if w["s"] < 0.8 or w["s"] - last_t < 2.0: continue
        if pscore[i] < 2.0 and w["s"] - last_t < 3.0: continue
        s = sents[sid(i)]
        effects.append({"word": w["w"].strip(".,?!"), "word_t": w["s"], "start_f": fr(w["s"]) - 2, "kind": effect_kind(w["w"], s), "sentence": s["i"]})
        last_t = w["s"]
    ps = sents[-1]
    if not any(e["sentence"] == ps["i"] for e in effects):
        wi = max(range(ps["w0"], ps["w1"] + 1), key=lambda i: pscore.get(i, 0))
        effects.append({"word": words[wi]["w"].strip(".,?!"), "word_t": words[wi]["s"], "start_f": fr(words[wi]["s"]) - 2, "kind": "payoff", "sentence": ps["i"]})
    else:
        e = [e for e in effects if e["sentence"] == ps["i"]][-1]; e["kind"] = "payoff (" + e["kind"] + ")"
    pw = words[min(range(len(words)), key=lambda i: abs(words[i]["s"] - beats["pivot"]))]
    light = {"time": round(beats["pivot"], 2), "frame": fr(beats["pivot"]), "word": pw["w"],
             "suggestion": "Stimmungswechsel am Pivot: Palette/Farbtemperatur wechseln (z. B. Tag Luma~115/Sat~150 -> Sturm/Nacht Luma 50-105/Sat 190-210, "
                           "oder warm/kalt R/B-Verhaeltnis drehen); 6-12 f Helligkeitsrampe in der Crossfade-Mitte; Lichtstrahlen erst im Payoff-Satz."}

    # --- Statistik ---
    lens = sorted(s["len"] for s in shots)
    med = lens[len(lens) // 2] if len(lens) % 2 else (lens[len(lens) // 2 - 1] + lens[len(lens) // 2]) / 2
    spk = sum(w["e"] - w["s"] for w in words)
    ntr = {}
    for t in trans[1:]: ntr[t["type"]] = ntr.get(t["type"], 0) + 1
    stats = {"duration_s": round(dur, 2), "words": len(words), "words_per_s": round(len(words) / dur, 2), "words_per_speech_s": round(len(words) / spk, 2),
             "sentences": len(sents), "shots": n_shots, "shot_median_s": round(med, 2), "shot_mean_s": round(dur / n_shots, 2),
             "shot_min_s": lens[0], "shot_max_s": lens[-1], "transitions": ntr, "joins_per_min": round((n_shots - 1) / mins, 1),
             "hard_cuts_per_min": round(ntr.get("cut", 0) / mins, 1), "whips": ntr.get("whip", 0),
             "moves": n_moves_total, "moves_per_10s": round(n_moves_total / dur * 10, 1), "effects": len(effects), "effect_every_s": round(dur / max(1, len(effects)), 2)}
    warn = []
    if not 3.3 <= stats["words_per_s"] <= 3.8: warn.append("Woerter/s %.2f ausserhalb 3.3-3.8 (v05: 3.9 inkl. Pausen)" % stats["words_per_s"])
    if not 2.5 <= med <= 3.2: warn.append("Shot-Median %.2f s ausserhalb 2.5-3.2" % med)
    if lens[0] < MIN_LEN - 1e-6: warn.append("Shot < %.1f s: %.2f" % (MIN_LEN, lens[0]))
    if lens[-1] > MAX_LEN + 0.5: warn.append("Shot > ~8 s: %.2f (ggf. Beat-Wechsel/Move im Shot planen)" % lens[-1])
    if not 12 <= stats["joins_per_min"] <= 22: warn.append("Uebergaenge/min %.1f ausserhalb 12-22 (v05: 16)" % stats["joins_per_min"])
    if ntr.get("cut", 0) > max(2, 2 * mins + 0.5): warn.append("zu viele harte Schnitte")
    if ntr.get("whip", 0) > max(1, math.ceil(mins)): warn.append("zu viele Whips")
    if not 6 <= stats["moves_per_10s"] <= 10: warn.append("Moves/10 s %.1f ausserhalb 6-10 (Ziel 8)" % stats["moves_per_10s"])
    if not 2.0 <= stats["effect_every_s"] <= 3.2: warn.append("Effekt-Abstand %.1f s ausserhalb 2-3 s" % stats["effect_every_s"])
    if not any(e["kind"].startswith("payoff") for e in effects): warn.append("kein Payoff-Effekt")
    if not any(s["long_hold"] for s in shots): warn.append("kein langer Hold-Shot (>=4.5 s) fuer Mimik/Erklaerung")
    return {"meta": {"fps": FPS, "beats": {k: round(v, 3) for k, v in beats.items()}, "beats_source": bsrc},
            "sentences": sents, "shots": shots, "effects": effects, "light": light, "stats": stats, "warnings": warn}


def match(auto, ref, tol=0.5):
    hit = sum(1 for r in ref if any(abs(a - r) <= tol for a in auto))
    phit = sum(1 for a in auto if any(abs(a - r) <= tol for r in ref))
    return hit, len(ref), phit, len(auto)


def to_md(p, name, ref=None):
    L = ["# Shot-Plan-Entwurf: %s" % name, "", "Frames bei %d fps. Entwurf aus Wortzeiten; Bildentscheidungen bleiben manuell." % p["meta"]["fps"], ""]
    st = p["stats"]
    L += ["## Statistik", "", "| Wert | Ist | Ziel |", "|---|---|---|",
          "| Dauer | %.1f s | |" % st["duration_s"], "| Woerter/s | %.2f | 3.3-3.8 |" % st["words_per_s"],
          "| Shots | %d | |" % st["shots"], "| Shot-Median / Mittel | %.2f / %.2f s | 2.5-3.2 |" % (st["shot_median_s"], st["shot_mean_s"]),
          "| Shot min / max | %.2f / %.2f s | 0.8 / ~8 |" % (st["shot_min_s"], st["shot_max_s"]),
          "| Uebergaenge/min | %.1f (%s) | ~16 (v05) |" % (st["joins_per_min"], ", ".join("%s %d" % kv for kv in st["transitions"].items())),
          "| Moves/10 s | %.1f | ~8 |" % st["moves_per_10s"], "| Effekt alle | %.1f s | 2-3 s |" % st["effect_every_s"], ""]
    L += ["## Warnungen", ""] + (["- " + w for w in p["warnings"]] or ["- keine"]) + [""]
    L += ["## Beats", "", ", ".join("%s %.2f s (%s)" % (k, v, p["meta"]["beats_source"][k]) for k, v in p["meta"]["beats"].items()), ""]
    L += ["## Saetze", "", "| # | Start | Ende | Woerter | Text |", "|---|---|---|---|---|"]
    for s in p["sentences"]:
        L.append("| %d | %.2f | %.2f | %d | %s |" % (s["i"], s["start"], s["end"], s["n_words"], s["text"][:90]))
    L += ["", "## Shots", "", "| # | Start-Ende (s) | Frames | Laenge | Uebergang rein | Moves (t_f/Art) | Text |", "|---|---|---|---|---|---|---|"]
    for s in p["shots"]:
        t = s["transition_in"]
        tt = t["type"] if t["type"] in ("start", "cut") and t["type"] == "start" else ("%s f%d%s" % (t["type"], t.get("frame", 0), " (%d f)" % t["len"] if "len" in t else ""))
        mv = ", ".join("%d %s%s" % (m["t_f"], m["kind"], "[%s %.3f]" % (m["word"], m["r"]) if m["kind"] == "pushPunch" else "") for m in s["moves"])
        L.append("| %d | %.2f-%.2f | %d-%d | %.2f | %s | %s | %s |" % (s["i"], s["start"], s["end"], s["f0"], s["f1"], s["len"], tt, mv, s["text"][:60]))
    L += ["", "Hold-Push je Hold: pushIn r=0.003; Crossfade: xfadeOnWord(wordStart, 30, 6) -> frame = Wortstart*30-3 (+-2 f).", "",
          "## Effekt-Slots", "", "| Frame | Wort (s) | Art |", "|---|---|---|"]
    for e in p["effects"]:
        L.append("| %d | %s (%.2f) | %s |" % (e["start_f"], e["word"], e["word_t"], e["kind"]))
    L += ["", "## Licht / Stimmung", "", "%.2f s (f%d, Wort \"%s\"): %s" % (p["light"]["time"], p["light"]["frame"], p["light"]["word"], p["light"]["suggestion"]), ""]
    if ref:
        auto = [s["start"] for s in p["shots"][1:]]
        h, n, ph, na = match(auto, ref)
        L += ["## Vergleich mit echten Shot-Grenzen (+-0.5 s)", "", "Recall %d/%d (%.0f %%), Praezision %d/%d (%.0f %%)." % (h, n, 100 * h / n, ph, na, 100 * ph / na), ""]
    return "\n".join(L)


def main(argv):
    args, opt = [], {}
    it = iter(argv)
    for a in it:
        if a in ("--out", "--name", "--ref"): opt[a] = next(it)
        else: args.append(a)
    if not args:
        print(__doc__); return 1
    words = json.load(open(args[0]))
    beats = json.load(open(args[1])) if len(args) > 1 else None
    out = opt.get("--out", ".")
    name = opt.get("--name", os.path.splitext(os.path.basename(args[0]))[0])
    ref = None
    if "--ref" in opt:
        r = opt["--ref"]
        ref = REFS[r] if r in REFS else [float(x) for x in r.split(",")]
    p = build(words, beats)
    if ref:
        h, n, ph, na = match([s["start"] for s in p["shots"][1:]], ref)
        p["reference_match"] = {"tolerance_s": 0.5, "ref_boundaries": n, "hit": h, "auto_boundaries": na, "auto_hit": ph}
    os.makedirs(out, exist_ok=True)
    json.dump(p, open(os.path.join(out, "plan.json"), "w"), indent=1, ensure_ascii=False)
    open(os.path.join(out, "plan.md"), "w").write(to_md(p, name, ref))
    st = p["stats"]
    print("%s: %d Shots, Median %.2f s, %.2f W/s, %d Warnungen" % (name, st["shots"], st["shot_median_s"], st["words_per_s"], len(p["warnings"])))
    if ref: print("Treffer +-0.5 s: %d/%d, Praezision %d/%d" % (h, n, ph, na))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
