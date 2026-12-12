"""design.py -- the episode timeline for the soundtrack of W07 "What if you doubled in size every night" (video 05).

    from design import Timeline
    T = Timeline(cue_files)          # reads ../vo_lines.json, ../words.json (+ optional extra shot-cue files)
    T.dur, T.N                       # video length = ceil((end of last line + 3.0) * 30) / 30  (= world.js TL.duration
                                     # rendered by render3d.js at 30 fps: N frames = ceil(dur * fps))
    T.L(i) / T.E(i)                  # start / end of VO line i (1-based, = S.Ls / S.Le in the shot code)
    T.W(i, "word", n=0, end=False)   # start (or end) of the n-th word of line i starting with "word" (case/punct. insensitive)
    T.Wx(i, ["w1", "w2"], frac)      # = shot code Wx(): first word found, else line start + frac * line length
    T.gap(i)                         # middle of the pause after line i (= S.gap)
    T.beats()                        # named gag beats shared with score.py (stops, stings)
    T.design_cues()                  # ALL sound design cues [(t, name, gain_db)]
    T.cue_table()                    # [(t, name, gain_db, category, anchor, note)] -> cues_v05.md
    T.amb_sets()                     # location / ambience timeline [(t0, t1, "kind@day")]; day = world-size scaling

Anchoring rule (W07): EVERY cue and every location change is an expression of VO lines / words, copied from the
shot code (shots/pilot.js, day3.js, day45.js, day68.js: S.Ls / S.Le / S.W / Wx / gap + frame offsets F = 1/30), so a VO
re-install with new pauses only needs `python3 audio/build_mix.py`. No absolute seconds anywhere.
The shot code's own S.sfx() registrations (exported as ../sfx_cues_w*.json) are NOT played: they were placeholder
names; this file re-implements those beats with the W06 sound set.
`python3 audio/design.py` rewrites the audit list cues_v05.md.
"""
import json
import math
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
EP = os.path.dirname(HERE)
FPS = 30
SR = 48000
F = 1 / 30


def _norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def video_length(vl):
    """video length = world.js TL.duration = end of the last line + 3.0 s, frames = ceil(dur * 30) (render3d).
    ../video_noaudio.mp4 is only trusted if it agrees within .5 s (the current one is a partial 12 fps preview)."""
    tl = max(float(l["end"]) for l in vl["lines"]) + 3.0
    dur = math.ceil(tl * FPS - 1e-6) / FPS
    vid = os.path.join(EP, "video_noaudio.mp4")
    if os.path.exists(vid):
        import subprocess
        r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames,r_frame_rate",
                            "-of", "csv=p=0", vid], capture_output=True, text=True).stdout.strip().split(",")
        try:
            a, b = r[0].split("/"); v = int(r[1]) / (float(a) / float(b))
            if abs(v - dur) < .5: return v
        except (ValueError, IndexError):
            pass
    return dur


class Timeline:
    def __init__(self, cue_files=None):
        vl = json.load(open(os.path.join(EP, "vo_lines.json")))
        self.lines = {int(l["i"]): l for l in vl["lines"]}
        self.dur = video_length(vl)
        self.N = int(round(self.dur * SR))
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
        self.cue_files = cue_files or []        # optional extra absolute cues; default none (all design lives here)
        self.cues = []
        for f in self.cue_files:
            for c in json.load(open(f)):
                self.cues.append((float(c["t"]), str(c["name"]), float(c.get("gain_db", 0))))
        self.cues.sort()
        self._table = None

    # ------------------------------------------------------------ anchors
    def L(self, i): return float(self.lines[i]["start"])

    def E(self, i): return float(self.lines[i]["end"])

    def gap(self, i): return (self.E(i) + self.L(i + 1)) / 2 if i + 1 in self.lines else self.E(i) + .3

    def _find(self, i, word, n=0, end=False):
        k = 0
        for w in self.words.get(i, []):
            if _norm(w["w"]).startswith(_norm(word)):
                if k == n: return float(w["e"] if end else w["s"])
                k += 1
        return None

    def W(self, i, word, n=0, end=False):
        t = self._find(i, word, n, end)
        if t is not None: return t
        return self.E(i) if end else self.L(i)

    def Wx(self, i, words, frac, n=0):
        for w in words:
            t = self._find(i, w, n)
            if t is not None: return t
        return self.L(i) + frac * (self.E(i) - self.L(i))

    def C(self, name, n=0, default=None):
        ts = [t for t, nm, _ in self.cues if nm == name]
        return ts[n] if n < len(ts) else default

    # ------------------------------------------------------------ shot starts + beats (copied from shots/*.js)
    def beats(self):
        L, E, W, gap = self.L, self.E, self.W, self.gap
        b = {}
        # pilot.js
        b["s02"] = gap(3); b["s03"] = gap(4); b["s04"] = gap(6); b["s05"] = gap(9); b["s06"] = E(11) + .45
        b["s07"] = L(12) - .7; b["s08"] = gap(15); b["s09"] = gap(17); b["s10"] = E(19) + 2.4
        b["scratch"] = b["s02"] - .25
        D6 = b["s07"] - b["s06"]; b["gong"] = b["s06"] + D6 * .38; b["pop1"] = b["s06"] + D6 * .52
        b["fantasy"] = W(10, "fantasy") + .1                         # TX.callout stamp: st.hit ~ +.1 (builder 37.52 HIT)
        D8 = b["s09"] - b["s08"]; b["crane"] = b["s08"] + D8 * .45
        D9 = b["s10"] - b["s09"]; b["chair"] = b["s09"] + D9 * .5
        # day3.js
        b["s11"] = gap(20); b["s12"] = gap(22); b["s13"] = gap(24); b["s14"] = gap(27); b["s15"] = E(28) + 1.8
        b["drop"] = E(21) + .5; b["hop"] = b["drop"] + 1.3; b["snap"] = b["hop"] + .55
        b["fire"] = b["s12"] + .9; b["shell"] = b["fire"] + .35; b["grab"] = L(24) - .6
        b["slide"] = b["s13"] + .6; b["edge"] = b["slide"] + 1.0; b["catch"] = b["edge"] + .55
        # day45.js
        b["s16"] = gap(29); b["s17"] = gap(32); b["s18"] = gap(33); b["s19"] = gap(34); b["s20"] = gap(36)
        b["s21"] = gap(37); b["s22"] = gap(39); b["s23"] = gap(40); b["s24"] = gap(42); b["s25"] = gap(44)
        b["s26"] = gap(46); b["s27"] = E(48) + 2.5
        b["whip"] = L(32) - .35; b["punch"] = b["s17"] + 2.4; b["side"] = b["s17"] + 3.0; b["up"] = b["s17"] + 4.6
        b["hit2"] = b["up"] + .45; b["land2"] = b["s18"] + 1.4; b["crouch"] = W(34, "Muscles") - .2
        b["rocket"] = E(34) + .7; b["rhit"] = b["rocket"] + .5; b["stomp"] = b["s19"] + 1.2
        b["kick"] = W(36, "Wait") - .9; b["creak"] = b["kick"] + .35; b["arm"] = E(36) + .2
        b["run"] = E(41) - .2; b["fires"] = [b["s23"] + 1.6, b["s23"] + 3.4, b["s23"] + 5.2]
        b["stepT"] = [b["s24"] + .6 + k * 1.25 for k in range(6)]
        b["bolt"] = W(43, "half") + .2; b["vex"] = L(44) - .4; b["jump"] = E(45) + .2; b["land5"] = b["jump"] + 2.4
        b["pod"] = b["s26"] + .5; b["podcatch"] = b["pod"] + 1.4; b["van5"] = b["podcatch"] + 2.2
        # day68.js
        b["s28"] = gap(50); b["s29"] = L(53) - .6; b["s30"] = gap(54); b["s31"] = gap(56); b["s32"] = gap(59)
        b["s33"] = gap(61); b["fall"] = E(51) + .1; b["land6"] = b["fall"] + 2.9; b["push"] = L(64) - .8
        b["ominous"] = self.Wx(61, ["Ominous"], .8)
        b["end"] = E(65)
        return b

    # ------------------------------------------------------------ sound design
    def cue_table(self):
        if self._table is not None: return self._table
        L, E, W, Wx, gap = self.L, self.E, self.W, self.Wx, self.gap
        B = self.beats()
        d = []

        def add(t, name, g, cat, anchor, note=""):
            if t is not None and 0 <= t < self.dur - .05: d.append((float(t), name, float(g), cat, anchor, note))

        def steps(t0, t1, size, period, g, a, note, steel=False, max_n=99):
            """giant footfalls: one per `period` s (period from the shot's gait, ~ sqrt(size)); step sfx sized."""
            nm = (f"step_titan{30 if size < 45 else 60}" if steel else
                  "step_zed" + str(min((3, 7, 14, 28, 56, 112), key=lambda s: abs(s - size))))
            k = 0; t = t0
            while t < t1 - .05 and k < max_n:
                add(t, nm, g - (1.5 if k % 2 else 0), "giant", a if k == 0 else "", note if k == 0 else "")
                k += 1; t = t0 + k * period

        def tag(t, a, note, g=-12):            # info-panel graphics
            add(t, "text_pop", g, "panel", a, note)

        def mg(t, a, note, g=-13):
            add(t, "swoosh_up", g, "panel", a, note)

        def day(t, a, note):                  # DAY n | size tag
            add(t, "text_pop", -10, "panel", a, note); add(t + .08, "ui_blip", -14, "panel", "", "")

        # ======== S01 HOOK: harbour docks at sunset, Day 5 flash-forward (Titan 60 m charges, Zed 56 m backpedals)
        add(L(1), "engine_roar", -2, "machine", "L1 (shot: engine_roar Ls(1))", "Titan engines")
        steps(L(1) + .25, B["scratch"] - .3, 60, 1.25, -2, "L1+.25, every 1.25 s (S24 Titan gait)", "Titan steel footfalls", steel=True)
        steps(L(1) + .9, B["scratch"] - .6, 56, 2.56, -6, "L1+.9, every 2.56 s (56 m, time ~ sqrt size)", "Zed backpedals")
        add(L(1) + 1.6, "servo", -4, "machine", "L1+1.6", "Titan arm servos")
        add(L(1) + 4.2, "hydraulic_hiss", -8, "machine", "L1+4.2", "")
        add(L(1) + .5, "crowd_scream", -8, "crowd", "L1+.5", "dockers flee")
        tag(L(1) + .2, "L1+.2 (tag DAY 5 | 56 m)", "DAY 5 tag")
        tag(W(1, "Fifty-six"), "W1 Fifty-six", "callout ZED 56 m")
        tag(Wx(1, ["VEX-TITAN", "Vex"], .5), "W1 VEX-TITAN (real VO: 'Vex Titan' -> W1 Vex)", "callout TITAN 60 m")
        add(L(2) - .3, "feedback_ping", -2, "machine", "L2-.3", "loudspeaker feedback")
        add(L(3) + .2, "gulp", -10, "foley", "L3+.2", "Zed gulps")
        add(B["scratch"], "record_scratch", -2, "gag", "s02-.25 (s02 = gap(3))", "record scratch, music hard stop")
        # ======== S02 title card + whip rewind
        add(B["s02"], "tape_rewind", -3, "gag", "s02", "rewind squeal")
        add(B["s02"] + .05, "whoosh", -5, "card", "s02+.05", "whip")
        add(B["s02"] + .45, "text_slam", -8, "card", "s02+.45", "title card WHAT IF YOU DOUBLED...")
        add(L(4) + .1, "reverse_whoosh", -10, "card", "L4+.1", "REWIND callout")
        # ======== S03 bedroom Day 0
        day(B["s03"] + .3, "s03+.3", "DAY 0 | 1.75 m | 70 kg")
        add(L(5), "phone_jingle", -4, "foley", "L5 (shot: phone_jingle Ls(5))", "phone ad jingle")
        add(W(6, "Finally"), "ui_blip", -8, "foley", "W6 Finally", "order ping + ORDER callout")
        add(W(6, "Finally") + .12, "ding", -12, "foley", "", "")
        # ======== S04 porch Day 0
        add(B["s04"] + .2, "doorbell", -8, "foley", "s04+.2", "doorbell")
        add(E(7), "ui_blip", -10, "foley", "E7", "Pete's tablet beep")
        add(L(8) - 1, "footsteps_light", -10, "foley", "L8-1", "Mom jogs past")
        add(L(9), "fork_clank", -10, "foley", "L9", "plate clink")
        # ======== S05 bedroom night
        tag(L(10), "L10", "WARNING: DOUBLES YOU. DAILY.")
        add(B["fantasy"], "stamp", -2, "card", "W10 fantasy+.1 (stamp hit)", "FANTASY stamp thud")
        add(E(10) - 1, "gloop", -9, "foley", "E10-1", "chewy gummy")
        for k in range(4):
            add(L(11) + k * 1.0, "dial_click", -14, "foley", "L11, every 1 s" if k == 0 else "", "clock tick" if k == 0 else "")
        # ======== S06 midnight grow #1
        add(B["gong"], "gong_low", -2, "gag", "s06+D*.38 (s06 = E11+.45)", "midnight gong")
        add(B["pop1"], "grow_pop", 0, "gag", "s06+D*.52 (tPop, impact)", "GROW pop x2")
        add(B["pop1"] + .05, "slide_up", -6, "gag", "tPop+.05", "slide whistle up")
        add(B["pop1"] + .15, "tiles_clatter", -4, "gag", "tPop+.15", "roof tiles")
        tag(B["pop1"], "tPop", "x2 callout", -14)
        # ======== S07 house exterior Day 1 (3.5 m)
        add(B["s07"] + .3, "tiles_clatter", -8, "foley", "s07+.3", "tile rolls off the roof")
        add(B["s07"] + 1.2, "bark", -6, "creature", "s07+1.2", "Noodle barks")
        day(L(12) + .1, "L12+.1", "DAY 1 | 3.5 m | 560 kg")
        steps(L(13) - .4, L(13) + 1.6, 3.5, .7, -10, "L13-.4", "Zed shuffles (3.5 m)")
        mg(W(14, "Eight") - .5, "W14 Eight-.5", "square-cube insert")
        add(W(14, "Eight"), "ding", -8, "panel", "W14 Eight", "ding on the cube x8")
        add(W(14, "four"), "ding", -8, "panel", "W14 four", "ding on the bone x4")
        tag(W(14, "Real"), "W14 Real", "REAL BONES: SAFETY FACTOR 2-4")
        add(W(14, "snap"), "joint_crack", -8, "panel", "W14 snap", "bone snap graphic")
        add(L(15), "fork_clank", -10, "foley", "L15", "spatula tap")
        # ======== S08 garden Day 2 (7 m)
        add(B["s08"] + .2, "water_pour_heavy", -10, "foley", "s08+.2", "eggs slosh (bucket)")
        day(L(16) + .1, "L16+.1", "DAY 2 | 7 m | 4.5 t")
        tag(W(16, "Six"), "W16 Six", "EGGS 630/day")
        add(W(16, "eggs") + .1, "stamp", -10, "card", "W16 eggs+.1", "EXTRAPOLATION stamp")
        add(B["crane"], "whoosh_big", -6, "foley", "s08+D*.45", "crane swings")
        steps(B["crane"] + .6, B["s09"] - .2, 7, 1.0, -8, "crane+.6", "Zed steps (7 m)", max_n=3)
        add(L(17) - .3, "doorbell", -12, "foley", "L17-.3", "Pete again")
        # ======== S09 VEXCORP control room
        add(L(18), "ui_blip", -10, "machine", "L18", "GROWTH: ON TARGET")
        add(B["chair"], "wood_creak", -10, "foley", "s09+D*.5", "Vex's chair swivels")
        add(B["chair"], "rotor", -12, "machine", "s09+D*.5", "helicopter on the monitor")
        add(E(19), "bass_hit", -2, "gag", "E19", "cliffhanger sting hit (with the score)")
        # ======== S10 city streets Day 3 (14 m): footfalls every 1.477 s from s10 (walkPlants: .5*stride/v)
        steps(B["s10"], B["s11"], 14, 1.477, 0, "s10, every .5*stride/v = 1.477 s (shot impacts)", "Zed walks (14 m)")
        add(B["s10"] + .4, "crowd_scream", -2, "crowd", "s10+.4", "crowd flees")
        add(B["s10"] + 1.2, "car_alarm", -6, "foley", "s10+1.2", "")
        add(B["s10"] + 4.2, "car_alarm", -10, "foley", "s10+4.2", "second alarm")
        day(L(20) + .1, "L20+.1", "DAY 3 | 14 m | 36 t")
        tag(W(20, "Six"), "W20 Six", "= 6 ELEPHANTS")
        # ======== S11 fight 1: the net
        add(B["s11"], "rotor", 0, "machine", "s11", "helicopters")
        add(B["s11"] + 3.0, "rotor", -3, "machine", "s11+3", "second helicopter")
        add(L(21) - .2, "feedback_ping", -6, "machine", "L21-.2", "megaphone click")
        add(B["drop"], "whoosh_big", -2, "fight", "E21+.5 (tDrop)", "net whoosh")
        add(B["drop"] + .35, "parachute_flutter", -10, "fight", "tDrop+.35", "net flaps over Zed")
        add(B["hop"], "step_zed14", -2, "giant", "tDrop+1.3 (tHop)", "Zed hops")
        add(B["snap"], "rope_snap", 0, "fight", "tHop+.55 (tSnap)", "net ropes snap")
        tag(W(22, "twenty"), "W22 twenty", "HELICOPTER ~20 t")
        tag(W(22, "thirty-six"), "W22 thirty-six", "ZED 36 t")
        # ======== S12 tank
        add(B["fire"], "tank_cannon", 0, "fight", "s12+.9 (tFire)", "cannon boom")
        add(B["shell"], "shell_clang", 0, "gag", "tFire+.35 (tHit, impact)", "shell bonks off the hoodie")
        add(B["shell"] + .05, "boing", -6, "gag", "tHit+.05", "BOINK")
        add(B["grab"] + .4, "metal_groan", -4, "fight", "L24-.6+.4 (tGrab+.4)", "Zed lifts the tank")
        # ======== S13 the falling van
        add(B["s13"], "metal_groan", -6, "fight", "s13", "bridge creak")
        add(L(25) - .1, "text_slam", -12, "card", "L25-.1", "PACKAGE FOR ZED! callout")
        add(B["slide"], "tyre_squeal", 0, "fight", "s13+.6 (tSlide)", "van slides")
        add(B["edge"], "metal_ping", -8, "fight", "tSlide+1 (tEdge)", "van tips over the edge")
        add(B["edge"] + .05, "whoosh", -6, "fight", "tEdge+.05", "fall")
        add(B["catch"], "van_catch", 0, "fight", "tEdge+.55 (tCatch, impact)", "Zed catches the van")
        mg(W(26, "Strength") - .3, "W26 Strength-.3", "area vs lift insert")
        tag(W(26, "lifts"), "W26 lifts", "ASSUMPTION: DAY 0 LIFT 100 kg x 64")
        add(W(26, "van") - .4, "thud_heavy", -12, "foley", "W26 van-.4 (tSet0)", "van set down")
        # ======== S14 aftermath
        add(B["s14"] + .4, "crowd_cheer", 0, "crowd", "s14+.4", "")
        add(B["s14"] - .6 + .1, "text_slam", -10, "card", "s14-.5", "GAINS! callout")
        add(L(28), "camera_shutter", -4, "foley", "L28", "")
        add(L(28) + .25, "camera_shutter", -6, "foley", "L28+.25", "")
        tag(L(28) - .2, "L28-.2", "BREAKING NEWS banner")
        # ======== S15 day 4 skyline (28 m)
        add(B["s15"], "wind_rush", -6, "amb", "s15", "wind at 28 m")
        steps(B["s15"] + .5, B["s16"] - .3, 28, 2.09, -2, "s15+.5, every 2.09 s (1.477*sqrt2)", "Zed walks (28 m)", max_n=3)
        day(L(29) + .1, "L29+.1", "DAY 4 | 28 m | 287 t")
        add(W(29, "whale") - .2, "billboard_buzz", -2, "foley", "W29 whale-.2", "billboard buzz")
        tag(W(29, "blue"), "W29 blue", "BLUE WHALE ~190 t")
        # ======== S16 downtown plaza, Vex reveals the Titan
        add(L(30), "sting_brass", -8, "card", "L30", "villain sting (sfx layer; score plays the motif)")
        add(W(30, "mascot"), "text_slam", -12, "card", "W30 mascot", "MASCOT? OR WEAPON?")
        add(B["whip"], "rocket_rumble", 0, "machine", "L32-.35 (tWhip)", "harbour rumble: Titan rises")
        add(B["whip"] + .2, "water_pour_heavy", -4, "machine", "tWhip+.2", "water pours off the Titan")
        add(B["whip"] + 1.4, "hydraulic_hiss", 0, "machine", "tWhip+1.4", "")
        tag(B["whip"] + 1.2, "tWhip+1.2", "VEX-TITAN | 30 m | ~400 t")
        add(B["s17"] - .8, "steel_clang", 0, "fight", "s17-.8", "Titan slams fists together")
        # ======== S17 fight 2, first clash (Zed 28 m vs Titan 30 m)
        add(B["s17"] + .4, "step_titan30", -2, "giant", "s17+.4", "Titan charges")
        add(B["s17"] + 1.6, "step_titan30", -2, "giant", "s17+1.6", "")
        add(B["punch"] - .2, "servo", 0, "machine", "tPunch-.2", "arm servo")
        add(B["punch"], "slowmo_whoosh", 0, "fight", "s17+2.4 (tPunch)", "WHIFF slow-mo")
        add(B["side"], "step_zed28", -2, "giant", "s17+3.0 (tSide)", "Zed sidesteps")
        add(B["up"], "servo", -2, "machine", "s17+4.6 (tUp)", "uppercut wind-up")
        add(B["hit2"], "steel_thud", 2, "fight", "tUp+.45 (tHit, hold + impact .03)", "punch lands")
        add(B["hit2"] + .05, "impact_boom", 0, "fight", "tHit+.05", "shockwave boom")
        add(B["hit2"] + .3, "debris", -4, "fight", "tHit+.3", "")
        tag(L(33) + .1, "L33+.1", "time ~ sqrt(size) panel", -14)
        # ======== S18 thrown through the city
        add(B["land2"], "huge_collapse", -2, "fight", "s18+1.4 (tLand, hold + impact .03)", "tower crunch")
        add(B["land2"] + .1, "groan", -4, "creature", "tLand+.1", "Zed grunts")
        add(B["land2"] + .4, "dust_whoosh", -6, "fight", "tLand+.4", "")
        add(B["crouch"] + .9, "step_titan30", 0, "giant", "W34 Muscles-.2+.9", "Titan stomps closer")
        mg(W(34, "Muscles") - .2, "W34 Muscles-.2", "area/volume insert")
        add(W(34, "sixteen") - .3, "ding", -10, "panel", "W34 sixteen-.3", "x16 bar")
        add(B["rocket"] - .3, "rocket_whine", 0, "fight", "E34+.4", "rocket punch charges (sync = launch)")
        add(B["rocket"], "rocket_whoosh", 0, "fight", "E34+.7 (tRocket)", "rocket punch")
        add(B["rhit"], "steel_thud", 2, "fight", "tRocket+.5 (impact .03)", "rocket fist hits")
        add(B["rhit"] + .1, "debris", -4, "fight", "tRHit+.1", "")
        # ======== S19 pinned (Zed loses)
        add(B["stomp"], "step_titan30", 2, "giant", "s19+1.2 (tStomp, hold + impact .035)", "Titan pins Zed")
        add(B["stomp"] + .02, "impact_boom", -2, "fight", "tStomp+.02", "")
        add(L(35), "metal_groan", -4, "machine", "L35", "steel groan")
        add(W(35, "Titan"), "hydraulic_hiss", -8, "machine", "W35 Titan", "")
        add(B["kick"], "servo", -6, "machine", "W36 Wait-.9", "leg flexes")
        add(B["creak"], "creak_sting", 0, "gag", "tKick+.35 (tCreak)", "knee creaks: music hard stop")
        mg(B["creak"] - .1, "tCreak-.1", "knee pip insert", -15)
        add(B["arm"] + .3, "rocket_whine", -2, "machine", "E36+.2+.3", "Titan jets away")
        add(B["arm"] + .5, "rocket_whoosh", -4, "machine", "E36+.5", "")
        # ======== S20 hilltop night
        add(L(37) - .4, "water_pour_heavy", -14, "foley", "L37-.4", "thermos pour")
        add(L(37) + 1.0, "sip", -12, "foley", "L37+1.0", "")
        # ======== S21 day 5 harbour, titan rises (60 m)
        day(L(38) + .1, "L38+.1", "DAY 5 | 56 m | 2,290 t")
        add(L(38) + .5, "rocket_rumble", -2, "machine", "L38+.5", "harbour rumble")
        add(L(39) - .5, "hydraulic_hiss", -2, "machine", "L39-.5", "")
        add(L(39), "steel_clang", -4, "fight", "L39", "villain sting hit (score: Vex motif)")
        tag(W(39, "doubled"), "W39 doubled", "TITAN 60 m | ~3,200 t (ASSUMPTION)")
        add(L(39) + 1.2, "step_titan60", -4, "giant", "L39+1.2", "Titan steps forward")
        # ======== S22 Zed realises (MG)
        mg(L(40) - .1, "L40-.1", "x4 / x8 bars insert")
        add(L(40) + .3, "ui_blip", -10, "panel", "L40+.3", "stat blip")
        add(L(40) + .7, "ui_blip", -12, "panel", "L40+.7", "stat blip")
        add(W(40, "Steel"), "ding", -4, "gag", "W40 Steel", "lightbulb ding")
        # ======== S23 fight 3 bait: Zed (56 m) runs, stride 38.4 m @ 7.5 m/s -> plant every 2.56 s
        add(L(42) - .2, "feedback_ping", -4, "machine", "L42-.2", "megaphone squeal")
        add(L(42) + .1, "text_slam", -10, "card", "L42+.1", "HE SKIPPED LEG DAY!")
        for k, f in enumerate(B["fires"]):
            add(f, "rocket_whoosh", -2, "fight", "s23+1.6/3.4/5.2" if k == 0 else "", "Titan fires rockets" if k == 0 else "")
        steps(B["run"] + .4, B["s24"], 56, 2.56, -2, "E41-.2+.4 (tRun+.4), every 2.56 s", "Zed runs (56 m)")
        # ======== S24 the sprint: Titan steps stepT(k) = s24+.6+1.25k (impact each)
        mg(W(43, "Running") - .2, "W43 Running-.2", "leg-load insert")
        for k, t in enumerate(B["stepT"]):
            add(t, "step_titan60", 0 + .4 * k, "giant", "s24+.6+1.25k (impact)" if k == 0 else "", "Titan sprint, heavier each step" if k == 0 else "")
            if k >= 1: add(t + .15, "metal_groan", -12 + 1.5 * k, "machine", "", "legs groan more" if k == 1 else "")
        add(B["bolt"], "bolt_pop", 0, "fight", "W43 half+.2 (tBolt)", "bolts pop")
        add(B["bolt"] + .35, "bolt_pop", -4, "fight", "tBolt+.35", "")
        tag(W(43, "body"), "W43 body", "STRESS 5.0 | LIMIT 3.0")
        add(B["vex"] + .2, "alarm", -6, "machine", "L44-.4+.2 (tVex+.2)", "alarm beeps")
        # ======== S25 the jump and collapse
        add(B["jump"] - .3, "servo", -2, "machine", "E45-.1", "legs crouch")
        add(B["jump"], "boost_roar", 0, "fight", "E45+.2 (tJump)", "boost jump")
        add(B["land5"], "leg_buckle", 2, "fight", "tJump+2.4 (tLand, hold 2f + impact .04)", "legs buckle (sync = crunch)")
        add(B["land5"] + .2, "steel_scream", 0, "fight", "tLand+.2", "")
        add(B["land5"] + .6, "huge_collapse", 2, "fight", "tLand+.6", "huge crash")
        add(B["land5"] + .9, "debris", -2, "fight", "tLand+.9", "")
        add(B["land5"] + 1.2, "dust_whoosh", -4, "fight", "tLand+1.2", "dust cloud")
        # silence beat tLand+2.4 (music + sfx gap)
        # ======== S26 the pod
        add(B["pod"], "pod_whirl", -2, "machine", "s26+.5 (tPop)", "escape pod launches")
        add(B["pod"] + .1, "rocket_whoosh", -8, "machine", "tPop+.1", "")
        add(B["podcatch"], "grab", 0, "fight", "tPop+1.4 (tCatch, hold + impact .03)", "Zed catches the pod")
        add(B["podcatch"] + .02, "thud_heavy", -6, "fight", "tCatch+.02", "")
        add(L(47), "tape_zip", -6, "foley", "L47", "Fragile tape")
        add(B["van5"], "van_door", -8, "foley", "tCatch+2.2 (tVan)", "police van")
        add(B["van5"] + .4, "crowd_cheer", -2, "crowd", "tVan+.4", "")
        # ======== S27 day 6 beach (112 m)
        add(B["s27"] + .5, "gull", -4, "creature", "s27+.5", "seagulls")
        day(L(49) + .1, "L49+.1", "DAY 6 | 112 m | 18,350 t")
        tag(W(49, "football"), "W49 football", "A FOOTBALL PITCH, STANDING UP")
        mg(L(50) - .1, "L50-.1", "blood column insert")
        tag(W(50, "seventeen"), "W50 seventeen", "BLOOD PRESSURE x17")
        hb = L(50); k = 0
        while hb < self.L(51) - .2:
            add(hb, "heartbeat", -8 + min(k, 8) * .5, "foley", "L50 .. L51, accelerating" if k == 0 else "",
                "heartbeat rising" if k == 0 else "")
            hb += max(.45, .95 - .06 * k); k += 1
        # ======== S28 the faint: "Timber"
        add(L(51) - .3, "woozy", 0, "gag", "L51-.3", "woozy tone")
        mg(W(51, "spinning") - .4, "W51 spinning-.4", "spin insert", -15)
        add(B["land6"], "timber_fall", 0, "fight", "E51+.1 .. +2.9 (sync = landing)", "Timber: creak + falling rush")
        add(B["land6"], "thud_heavy", 2, "fight", "E51+.1+2.9 (tLand, hold + impact .045)", "Zed hits the beach")
        add(B["land6"], "impact_boom", 0, "fight", "tLand", "")
        add(B["land6"] + .05, "sand_wave", 0, "fight", "tLand+.05", "sand-wave rumble")
        add(B["land6"] + .1, "dust_whoosh", -4, "fight", "tLand+.1", "dust roar")
        add(B["land6"] + .3, "debris", -8, "fight", "tLand+.3", "sand debris")
        # ======== S29 waking up
        add(L(53) - .2, "sigh", -6, "creature", "L53-.2", "relief sigh")
        add(B["s29"] + .3, "gull", -6, "creature", "s29+.3", "seagulls")
        # ======== S30 day 7 sea (224 m)
        add(B["s30"], "huge_splash", 0, "fight", "s30 (impact)", "Zed into the sea")
        day(L(55) + .1, "L55+.1", "DAY 7 | 224 m | 146,800 t")
        add(E(55), "sigh", -8, "creature", "E55", "relief sigh")
        mg(L(56) - .1, "L56-.1", "displacement insert")
        add(L(56), "whale_song", -2, "creature", "L56", "whale song")
        # ======== S31 the island
        add(B["s31"] + .4, "gull", -6, "creature", "s31+.4", "pelican / gulls")
        tag(W(58, "Four"), "W58 Four", "ABOVE WATER ~4%")
        mg(W(58, "Four") - .1, "W58 Four-.1", "iceberg insert", -15)
        add(L(59) - .4, "paddle_splash", -4, "foley", "L59-.4", "paddle splash")
        add(L(59) + .1, "text_slam", -12, "card", "L59+.1", "ISLAND GAINS!")
        # ======== S32 Pete's boat
        add(B["s32"], "motor_putter", -4, "machine", "s32", "Pete's boat")
        tag(E(60) - .4, "E60-.4", "BOX: 3 mm")
        add(W(61, "Inside"), "box_rattle", -4, "foley", "W61 Inside", "box rattle")
        mg(W(61, "Inside") - .1, "W61 Inside-.1", "mask pip", -15)
        add(W(61, "oxygen"), "text_slam", -10, "card", "W61 oxygen", "OXYGEN MASK?!")
        # ======== S33 day 8 tease above the clouds (448 m) + end card
        add(B["s33"], "wind_rush", -2, "amb", "s33", "high wind")
        add(B["s33"] + .5, "rocket_rumble", -8, "amb", "s33+.5", "low rumble below the clouds")
        day(L(62) + .1, "L62+.1", "DAY 8 | 448 m | -3 C")
        add(W(62, "clouds") - .2, "stamp", -12, "card", "W62 clouds-.2", "FANTASY: STANDS UP stamp")
        mg(W(63, "twelve") - .4, "W63 twelve-.4", "altitude insert")
        add(B["push"], "whoosh_big", -6, "foley", "L64-.8", "head pushes through the cloud")
        add(L(65) - .1, "text_pop", -12, "card", "L65-.1", "\"Wear a hat, sweetie.\" callout")
        d.sort(key=lambda r: r[0])
        self._table = d
        return d

    def design_cues(self):
        return [(t, n, g) for t, n, g, *_ in self.cue_table()] + list(self.cues)

    # ------------------------------------------------------------ scene dynamics (whole-mix rides on music/sfx/amb, dB)
    def scene_rides(self):
        B = self.beats(); L, E = self.L, self.E
        return [(B["s05"], B["gong"], -3, "night bedroom"), (B["s11"], B["s14"], 1.0, "fight 1"),
                (B["s17"], B["s20"], 2.0, "fight 2"), (B["s20"], B["s21"], -3, "hilltop night"),
                (B["s23"], B["land5"] + 1.6, 1.0, "rematch"), (B["s27"], B["s28"], -2, "beach dawn"),
                (B["s29"], B["s30"], -2, "lying flat"), (B["s30"] + 2, B["s33"], -2.5, "ocean"),
                (B["s33"], E(65), -2, "above the clouds"), (E(65) + .2, self.dur, 2.5, "end sting")]

    # ------------------------------------------------------------ ambience / locations (cuts from the shot code)
    def amb_sets(self):
        B = self.beats(); e = self.dur + 1
        return [(0, B["scratch"], "harbour"),
                (B["s02"], B["s04"], "bed_day"),
                (B["s04"], B["s05"], "porch"),
                (B["s05"], B["s07"], "bed_night"),
                (B["s07"], B["s09"], "yard"),
                (B["s09"], B["s10"], "control"),
                (B["s10"], B["s15"], "city"),
                (B["s15"], B["s16"], "skyline"),
                (B["s16"], B["s20"], "plaza"),
                (B["s20"], B["s21"], "hill_night"),
                (B["s21"], B["s27"], "harbour"),
                (B["s27"], B["s30"], "beach"),
                (B["s30"], B["s33"], "sea"),
                (B["s33"], e, "clouds")]


if __name__ == "__main__":     # writes cues_v05.md (audit list)
    import sys
    sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../../engine")))
    T = Timeline()
    rows = T.cue_table()
    cats = {}
    for r in rows: cats[r[3]] = cats.get(r[3], 0) + 1
    out = [f"# W07 grow - cue list v05 ({len(rows)} cues, video {T.dur:.3f} s)", "",
           "Generated by `python3 audio/design.py`. Times are resolved from the CURRENT vo_lines.json / words.json",
           "(placeholder VO until the real VO is installed: re-run build_mix.py, nothing else changes).",
           "Anchor column = what each time is tied to, copied from shots/*.js (Ln = line n start, En = end,",
           "Wn word = word in line n, gap(n) = middle of the pause after line n, sNN = shot start, tX = shot beat);",
           "empty = same anchor as the row above. Gain = dB on top of the sfxlib loudness class.", "",
           "By category: " + ", ".join(f"{k} {v}" for k, v in sorted(cats.items())), "",
           "| t (s) | sfx | gain | cat | anchor | note |", "|---:|---|---:|---|---|---|"]
    for t, n, g, c, a, note in rows:
        out.append(f"| {t:7.3f} | {n} | {g:+.0f} | {c} | {a} | {note} |")
    import score
    secs, stops = score.plan(T)
    out += ["", "## Music sections", "", "| section | t0 | t1 | cue |", "|---|---:|---:|---|"]
    out += [f"| {k} | {a:.2f} | {b:.2f} | {score.SEC_DESC.get(k, '')} |" for k, (a, b) in sorted(secs.items(), key=lambda x: x[1][0])]
    out += ["", "## Music hard stops (silence from t0 to t1)", "", "| t0 | t1 | gag |", "|---:|---:|---|"]
    out += [f"| {a:.2f} | {b:.2f} | {n} |" for a, b, n in stops]
    out += ["", "## Ambience", "", "| t0 | t1 | location |", "|---:|---:|---|"]
    out += [f"| {a:.2f} | {min(b, T.dur):.2f} | {k} |" for a, b, k in T.amb_sets()]
    out += ["", "## Scene rides (music/sfx/amb only, dB)", "", "| t0 | t1 | dB | scene |", "|---:|---:|---:|---|"]
    out += [f"| {a:.2f} | {b:.2f} | {g:+.1f} | {n} |" for a, b, g, n in T.scene_rides()]
    open(os.path.join(HERE, "cues_v05.md"), "w").write("\n".join(out) + "\n")
    print("cues_v05.md:", len(rows), "cues", cats)
