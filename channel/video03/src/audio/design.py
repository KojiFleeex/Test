"""design.py -- the episode timeline for the soundtrack of W05 "10x Gravity II" (everything time-related lives here).

    from design import Timeline
    T = Timeline(cue_files)          # reads ../vo_lines.json, ../words.json and the shot cue files
    T.dur, T.N                       # video length (vo_lines "total" + 0.4 s, snapped to the 15 fps frame grid)
    T.L(i) / T.E(i)                  # start / end of VO line i (1-based, as in vo_lines.json "i")
    T.W(i, "word", n=0, end=False)   # start (or end) of the n-th word of line i starting with "word" (case/punct.
                                     # insensitive); falls back to the line start if words.json lacks it
    T.C("name", n=0, default=None)   # time of the n-th shot cue with that name (sfx_cues_all.json)
    T.design_cues()                  # extra sound design [(t, name, gain_db)] on top of the shot cues
    T.amb_sets()                     # location / ambience timeline [(t0, t1, kind)] (kinds in sfxlib.AMB)

Anchoring rule: picture events that only exist in the cut are absolute seconds (measured on video_noaudio.mp4:
scene cuts + text/MG pops). Everything that follows the voice (gags, stops, music sections, lines 43-51 at the
end that are still placeholders) is anchored to VO lines / words / shot cues, so re-running build_mix.py after
the VO or the shot cues change keeps the soundtrack in sync.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
FPS = 15
SR = 48000


def _norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


class Timeline:
    def __init__(self, cue_files=None):
        vl = json.load(open(os.path.join(EP, "vo_lines.json")))
        self.lines = {int(l["i"]): l for l in vl["lines"]}
        frames = int(round((float(vl["total"]) + 2.0) * FPS))
        self.dur = frames / FPS
        self.N = int(round(self.dur * SR))
        # words, re-aligned per line to vo_lines (words.json may be stale for re-recorded lines)
        self.words = {}
        wp = os.path.join(EP, "words.json")
        if os.path.exists(wp):
            for w in json.load(open(wp)):
                self.words.setdefault(int(w["line"]), []).append(w)
        for i, ws in self.words.items():
            if i not in self.lines or not ws: continue
            l = self.lines[i]
            span_w = ws[-1]["e"] - ws[0]["s"]; span_l = l["end"] - l["start"]
            if abs(ws[0]["s"] - l["start"]) > .3 or abs(span_w - span_l) > .4:   # stale -> stretch onto the line
                k = span_l / max(span_w, 1e-3); s0 = ws[0]["s"]
                self.words[i] = [dict(w, s=l["start"] + (w["s"] - s0) * k, e=l["start"] + (w["e"] - s0) * k) for w in ws]
        self.cue_files = cue_files or [os.path.join(HERE, "sfx_cues_all.json")]
        self.cues = []
        for f in self.cue_files:
            for c in json.load(open(f)):
                self.cues.append((float(c["t"]), str(c["name"]), float(c.get("gain_db", 0))))
        self.cues.sort()

    # ------------------------------------------------------------ anchors
    def L(self, i): return float(self.lines[i]["start"])

    def E(self, i): return float(self.lines[i]["end"])

    def W(self, i, word, n=0, end=False):
        k = 0
        for w in self.words.get(i, []):
            if _norm(w["w"]).startswith(_norm(word)):
                if k == n: return float(w["e"] if end else w["s"])
                k += 1
        return self.E(i) if end else self.L(i)

    def C(self, name, n=0, default=None):
        ts = [t for t, nm, _ in self.cues if nm == name]
        if default is not None:   # P7: shots changed -> take the cue nearest the expected time (within 4 s)
            near = [t for t in ts if abs(t - default) <= 4.0]
            return min(near, key=lambda t: abs(t - default)) if near else default
        return ts[n] if n < len(ts) else default

    # ------------------------------------------------------------ extra sound design
    def design_cues(self):
        W, L, E, C = self.W, self.L, self.E, self.C
        d = []
        def add(t, name, g=0.0):
            if t is not None and 0 <= t < self.dur - .05: d.append((float(t), name, float(g)))
        # S01 bedroom: snore + tuft boing
        add(.05, "snore", -2); add(E(1) + .05, "boing", -6)
        # S02 shockwave / 10G / whip into the window
        add(W(2, "stronger") + .1, "text_slam", -3)              # "10G" lands
        add(8.75, "whoosh", -2)                                  # whip into the window
        add(11.25, "whoosh", -3)                                 # MG kg scale slides in
        add(W(2, "horse"), "text_pop", -2)                       # = 1 HORSE
        add(W(2, "horse", 1) + .05, "stamp", -5)                 # (GRUMPY)
        add(14.45, "swish", -3); add(14.85, "text_pop", -4)      # MG out, DAY 1
        # S04 inside the body
        add(17.40, "xray_zap", -2)
        add(18.55, "swish", -3)
        add(W(4, "ten") + .1, "text_slam", -4)                   # 10x PRESSURE
        add(W(4, "blood"), "alarm", -3)
        add(W(4, "pumping"), "pump_wheeze", -2)
        add(W(5, "manager"), "text_slam", -2)                    # MANAGER!
        add(24.35, "whoosh", -2)                                 # MG blood column whips in
        add(W(6, "lights") - .05, "lights_out", 0)
        add(30.25, "whoosh", -2)                                 # MG fact cards wipe in
        add(W(6, "nine"), "text_pop", -3)                        # 9G
        add(W(6, "stapp") - .05, "swish", -4)                    # Stapp card
        add(W(6, "forty"), "text_pop", -3)                       # 46G
        add(W(7, "real") + .05, "text_slam", -3)                 # REAL LIFE: LIGHTS OUT
        add(38.25, "swish", -4)
        add(39.70, "text_slam", -2)                              # ZED = TOAST
        add(W(7, "adapts"), "glock_up", -6)
        # S06 fall
        add(47.85, "whoosh", -3)                                 # MG fall ruler
        add(W(10, "feels"), "text_pop", -4)                      # 1 m = 10 m FALL
        add(W(10, "ouch"), "cartoon_hit", -4)                    # OUCH
        add(50.45, "swish", -4)
        add(W(11, "valves"), "text_slam", -3)                    # VALVES!
        # S07 stairs + Pete #1
        add(W(12, "ten") , "text_pop", -4)                       # 14 STEPS = 10 STOREYS
        for k in range(3): add(W(12, "bump", k), "xylo_bump", -2 + k)
        add(W(12, "bump", 2) + .05, "text_slam", -6)             # BUMP!
        add(W(13, "package") - .45, "doorbell", -4)
        add(W(13, "sign"), "text_pop", -4)                       # SIGN HERE
        add(65.0, "swish", -4)
        # S08 kitchen, week 1
        add(W(16, "week"), "text_slam", -2)                      # WEEK 1
        add(W(16, "cardio"), "text_pop", -4)                     # EATING = CARDIO
        add(W(16, "eating"), "fork_clank", -3)                   # forks like dumbbells
        add(70.25, "whoosh", -3)                                 # MG split: pizza
        add(W(16, "one"), "counter_click", -4)
        add(W(16, "glass") - .05, "swish", -4)
        add(W(16, "two"), "counter_click", -4)
        add(74.30, "swish", -4)
        add(W(17, "union"), "text_slam", -3)                     # UNION!
        add(W(18, "eat"), "pan_flip", -4); add(W(18, "well"), "pan_flip", -5)
        # S09 street
        add(W(19, "pro"), "text_pop", -4)                        # "PRO"
        add(86.19, "splat", -2)                                  # SPLAT! face plant
        add(W(22, "biceps"), "text_pop", -4); add(W(22, "balance"), "text_slam", -4)
        # S10 porch, Pete #2
        add(96.20, "stamp", -5)                                  # FRAGILE
        add(C("pizza_box", 0, 97.0), "splat", -3)                # Pete pancaked
        # S11 backyard, month 1
        add(W(24, "month"), "text_slam", -2)                     # MONTH 1
        add(98.60, "whoosh", -3)                                 # MG split: muscle + bone
        add(W(24, "bones"), "bone_grow", -4)
        add(103.25, "swish", -4); add(W(24, "wolff"), "text_pop", -4)
        add(W(24, "real"), "text_pop", -5)
        add(W(25, "standing"), "text_slam", -3)                  # STANDING!
        add(W(25, "film"), "rec_beep", -4)                       # REC
        add(110.0, "birds_land", -4)
        add(112.30, "swish", -5); add(113.65, "swish", -5)
        add(W(26, "bark"), "text_slam", -3)                      # BARK
        # S12-14 street month 6
        add(W(27, "month"), "text_slam", -2)                     # MONTH 6
        add(W(27, "everyone"), "text_pop", -4)
        add(W(27, "probably"), "text_pop", -5)
        add(W(28, "zed"), "text_pop", -6)
        add(W(30, "biscuit"), "text_pop", -4)                    # BISCUIT 64 kg
        add(W(30, "two"), "counter_click", -4)
        add(W(30, "purse") + .15, "squeak", -3)                  # dog squeak
        add(W(31, "package") + .05, "text_pop", -5)              # SAME BOX
        # S15 park, year 1
        add(W(33, "year"), "text_slam", -1)                      # YEAR 1
        add(W(33, "one") + .2, "text_pop", -4)                   # STRENGTH x10
        add(W(33, "cars"), "car_lift", -3)
        add(W(33, "neighbours"), "text_pop", -4)
        add(W(33, "pigeon") - .4, "text_pop", -4); add(W(33, "pigeon"), "pigeon_coo", -4)
        add(140.15, "whoosh", -3)                                # bus bench + chart
        add(W(33, "lose"), "gym_clang", -3); add(W(33, "reverse") - .3, "gym_clang", -2)
        add(W(34, "ready") - .1, "text_slam", -3)                # YEAR 1: REMATCH
        add(W(36, "respect"), "text_pop", -6)
        add(C("splash", 0, 147.87) + 1.0, "water_drip", -6)
        add(W(37, "table") - .05, "text_slam", -3)               # TABLE: DESTROYED
        # S17 gravity returns
        add(156.80, "swish", -4)                                 # GRAVITY gauge pip
        add(W(38, "gravity"), "shimmer", -3)
        add(C("record_scratch", 0, W(38, "normal")) + .15, "text_slam", -4)   # 1G
        add(W(39, "light") - .3, "text_pop", -5)
        add(W(39, "wait"), "sparkle", -4)
        add(164.45, "text_slam", -3)                             # ONE JUMP
        add(W(40, "whoa") + .05, "text_slam", -4)                # WHOAAAA!
        add(C("crash", 0, W(40, "whoa")) + .15, "plaster_fall", -2)
        # S19 flight
        add(W(42, "leg") , "text_pop", -4)                       # 10x LEG POWER
        add(W(42, "times", 1), "text_slam", -3)                  # ~10x HEIGHT
        add(173.70, "whoosh", -3)                                # MG split: jump compare
        add(W(42, "about") + .2, "counter_click", -5)
        # S20-22 rooftop (placeholder lines: anchored to words)
        add(W(43, "package") + .1, "text_pop", -6)
        add(180.75, "text_pop", -5)                              # PETE DELIVERY #5
        add(W(44, "way"), "text_pop", -4)                        # ALWAYS FINDS A WAY
        add(W(45, "how") - .2, "swish", -5)
        add(W(46, "ladder"), "text_pop", -4)                     # LADDER
        add(W(47, "coming"), "paper_rustle", -5)                 # note out of the box
        add(W(48, "terms"), "text_pop", -5)                      # *TERMS
        add(W(49, "respect"), "crowd_cheer_far", -8)             # Brock far below
        add(W(50, "next"), "text_pop", -3)                       # NEXT TIME...
        add(W(50, "off") - .1, "text_slam", -4)                  # 0G?!
        add(W(51, "pete") - .1, "gulp", -4)
        return d

    # ------------------------------------------------------------ ambience / locations (cuts measured on the picture)
    def amb_sets(self):
        e = self.dur + 1
        return [(0, 5.67, "bed_night"), (5.67, 8.85, "town_night"), (8.85, 17.4, "bed_night"),
                (17.4, 18.5, "bed_night"), (18.5, 24.4, "body"), (24.4, 29.73, "mg"), (29.73, 30.27, "bed_night"),
                (30.27, 38.27, "mg"), (38.27, 41.67, "bed_day"), (41.67, 43.53, "kitchen"), (43.53, 50.45, "bed_day"),
                (50.45, 54.4, "body"), (54.4, 61.6, "house"), (61.6, 67.9, "porch"), (67.9, 74.33, "kitchen"),
                (74.33, 78.73, "body"), (78.73, 83.0, "kitchen"), (83.0, 96.13, "street"), (96.13, 98.0, "porch"),
                (98.0, 112.33, "yard"), (112.33, 113.67, "body"), (113.67, 116.4, "yard"), (116.4, 135.0, "street"),
                (135.0, 156.47, "park"), (156.47, 160.73, "town_golden"), (160.73, 164.4, "body"),
                (164.4, 166.8, "bed_golden"), (166.8, 169.8, "kitchen"), (169.8, 178.8, "sky"), (178.8, e, "rooftop")]
