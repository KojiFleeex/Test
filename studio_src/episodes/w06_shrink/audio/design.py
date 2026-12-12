"""design.py -- the episode timeline for the soundtrack of W06 "What if you shrank by half every midnight" (video 04).

    from design import Timeline
    T = Timeline(cue_files)          # reads ../vo_lines.json, ../words.json (+ optional extra shot-cue files)
    T.dur, T.N                       # video length = ceil((vo_lines "total" + 2.0) * 30) / 30  (= world.js TL.duration
                                     # rendered by render3d.js at 30 fps: N frames = ceil(dur * fps))
    T.L(i) / T.E(i)                  # start / end of VO line i (1-based, = S.Ls / S.Le in the shot code)
    T.W(i, "word", n=0, end=False)   # start (or end) of the n-th word of line i starting with "word" (case/punct. insensitive)
    T.Wx(i, ["w1", "w2"], frac)      # = shot code Wx(): first word found, else line start + frac * line length
    T.gap(i)                         # middle of the pause after line i (= S.gap)
    T.beats()                        # named gag beats shared with score.py (stops, stings)
    T.design_cues()                  # ALL sound design cues [(t, name, gain_db)]
    T.cue_table()                    # [(t, name, gain_db, category, anchor, note)] -> cues_v04.md
    T.amb_sets()                     # location / ambience timeline [(t0, t1, "kind@day")]; day = world-size scaling

Anchoring rule (W06): EVERY cue and every location change is an expression of VO lines / words, copied from the
shot code (shots/pilot.js, ep_b.js, ep_c.js: S.Ls / S.Le / S.W / Wx / gap + frame offsets F = 1/30), so a VO
re-install with new pauses only needs `python3 audio/build_mix.py`. No absolute seconds anywhere.
The shot code's own S.sfx() registrations (exported as ../sfx_cues_w*.json) are NOT played: they were placeholder
names; this file re-implements those beats with the W06 sound set.
`python3 audio/design.py` rewrites the audit list cues_v04.md.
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
    """exact video length: frame count / fps of ../video_noaudio.mp4 if it exists (render3d: N = ceil(TL.duration * fps));
    else world.js TL.duration = end of the last line + 3.15 s on the 30 fps grid."""
    vid = os.path.join(EP, "video_noaudio.mp4")
    if os.path.exists(vid):
        import subprocess
        r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=nb_frames,r_frame_rate",
                            "-of", "csv=p=0", vid], capture_output=True, text=True).stdout.strip().split(",")
        try:
            a, b = r[0].split("/"); return int(r[1]) / (float(a) / float(b))
        except (ValueError, IndexError):
            pass
    tl = max(float(l["end"]) for l in vl["lines"]) + 3.15
    return math.ceil(tl * FPS - 1e-6) / FPS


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

    # ------------------------------------------------------------ the gag beats (shared with score.py)
    def beats(self):
        L, E, W, Wx, gap = self.L, self.E, self.W, self.Wx, self.gap
        b = {}
        b["scratch"] = gap(2) - .2                                   # S01 -> S02 record scratch
        b["mid1"] = E(6) - .3; b["pop1"] = b["mid1"] + .25            # S04 midnight gong + shrink pop (day 1)
        b["day1"] = Wx(7, ["Eighty-seven", "Eighty", "87"], .143) - .1
        b["s07"] = gap(11); b["pop2"] = b["s07"] + 4 * F               # S07a day-2 midnight cutaway
        b["lift"] = W(13, "lifting") - .15                            # toaster hoist
        b["toast"] = gap(14) + .3                                     # toast pops
        b["hop"] = W(15, "Less") - .365                               # TIP.tH: hop onto the stack ("Less easy" beat)
        b["tipA"] = b["hop"] + 12 * F
        b["squash"] = b["tipA"] + 12 * F                              # toaster lands on his head
        b["tuft"] = b["tipA"] + 24 * F                                # tuft pops through the slot: ding
        b["knock"] = W(15, "Less") + 1.33 + .1                        # Pete knocks the window
        b["day3"] = Wx(17, ["three"], .1); b["day4"] = Wx(22, ["four"], .1); b["day5"] = Wx(28, ["five"], .1)
        b["day6"] = Wx(34, ["six"], .1); b["day7"] = Wx(40, ["seven"], .1)
        b["pounce"] = Wx(20, ["barely"], .3)
        b["bark"] = L(26) - .05; b["blow"] = b["bark"] + 3 * F; b["land"] = b["blow"] + 2.05
        b["thuds"] = [E(32) + .1, E(32) + .85]
        b["release"] = Wx(35, ["two"], .6) - .1; b["splat"] = b["release"] + 1.05
        b["boop"] = Wx(44, ["Boop"], .95); b["sneeze"] = b["boop"] + .30                    # builder: inhale 174.35-174.55, blast = boop+.30
        b["s25"] = b["boop"] + .42 + 4 * F
        b["read"] = W(49, "read")
        b["end"] = E(49)
        return b

    # ------------------------------------------------------------ sound design
    def cue_table(self):
        if self._table is not None: return self._table
        L, E, W, Wx, gap = self.L, self.E, self.W, self.Wx, self.gap
        B = self.beats()
        d = []

        def add(t, name, g, cat, anchor, note=""):
            if t is not None and 0 <= t < self.dur - .05: d.append((float(t), name, float(g), cat, anchor, note))

        def ticks(t0, dur, a, g=-12, step=.07):
            """size counter roll: 4 clicks at -16 dB spread over the roll, starting .15 s late so the whoomp leads."""
            for j in range(4):
                add(t0 + .15 + j * max(dur - .15, .2) / 4, "counter_click", -16, "counter", a if j == 0 else "",
                    "size counter roll" if j == 0 else "")

        def whoomp(t, g, a, note):
            add(t, "shrink_whoomp", g, "gag", a, note); add(t + .05, "sparkle", g - 10, "gag", "", "")

        # ---------------- S01 hook: Day 7 kitchen floor, Biscuit sniffs
        add(.2, "heartbeat_fast", -10, "foley", "t0+0.2 (shot S01 start)", "nervous pulse")
        add(.62, "heartbeat_fast", -11, "foley", "t0+0.62", "")
        sniffs = [W(1, "Meet") + .3, W(1, "four"), W(1, "Biscuit", 1), W(2, "Lovely"), W(2, "lovely", 1)]
        for k, s in enumerate(sniffs):
            add(s, "sniff_big", -5, "creature", ["W1 Meet+.3", "W1 four", "W1 Biscuit#2", "W2 Lovely", "W2 lovely#2"][k], "Biscuit sniff (giant)")
            add(s + .12, "parachute_flutter", -20, "foley", "sniff+.12", "hoodie/tuft flap in sniff wind")
        add(W(1, "hungry") + .3, "squelch", -8, "creature", "W1 hungry+.3", "Biscuit licks lips")
        add(W(1, "And") + .6, "swish", -14, "card", "W1 And+.6", "hookCompare card")
        t = L(2)
        while t < B["scratch"] - .3:
            add(t, "heartbeat_fast", -9, "foley", "L2 .. scratch, every .42 s", "terrified heartbeat"); t += .42
        add(B["scratch"], "record_scratch", -2, "gag", "gap(2)-.2", "flash-back scratch (music hard stop)")
        # ---------------- S02 porch Day 0
        s02 = gap(2)
        add(s02 - .1, "whoosh", -6, "card", "gap(2)-.1", "whip pan to the porch")
        add(s02 + .45, "footsteps_light", -12, "foley", "gap(2)+.45", "Pete jogs up")
        add(W(3, "earlier") - .1, "groan", -14, "foley", "W3 earlier-.1", "Zed yawns")
        add(L(4) - .55, "doorbell", -8, "foley", "L4-.55", "doorbell")
        add(W(4, "Fragile"), "stamp", -6, "foley", "W4 Fragile", "FRAGILE stamp")
        add(W(4, "Fragile") + .25, "rec_beep", -10, "foley", "W4 Fragile+.25", "tablet signature beep")
        # ---------------- S03 bedroom night
        s03 = gap(4)
        add(s03 + .05, "swish", -12, "card", "gap(4)", "crane down")
        t = s03 + .4
        while t < B["mid1"] - 1.0:
            add(t, "clock_tick_fast", -14, "foley", "gap(4)+.4 .. mid, every 2 s", "bedside clock"); t += 2.0
        add(W(5, "Side") - .1, "text_pop", -12, "card", "W5 Side-.1", "magnifier pops in")
        add(W(5, "halves"), "swish", -13, "card", "W5 halves", "magnifier slides")
        tOne = Wx(6, ["one"], .375)
        add(tOne + .1, "sip", -6, "foley", "W6 one+.1", "drinks the water")
        add(tOne + .55, "gulp_cartoon", -4, "foley", "W6 one+.55", "GULP")
        add(tOne + .55, "gulp", -8, "foley", "W6 one+.55", "")
        # ---------------- S04 midnight
        add(B["mid1"], "gong_low", -3, "gag", "E6-.3", "midnight gong")
        whoomp(B["pop1"], 0, "E6-.05", "MIDNIGHT SHRINK #1 whoomp")
        add(B["pop1"] + .1, "slide_down", -8, "gag", "E6+.05", "tiny 'whoop' slide")
        ticks(B["pop1"], .8, "E6-.05 .. +.8")
        add(B["pop1"] + 20 * F, "text_pop", -10, "card", "pop+20f", "-50% callout")
        # ---------------- S05 Day 1 bedroom
        add(B["day1"], "swish", -12, "card", "W7 Eighty-.1", "cut to Day 1")
        add(W(7, "Half"), "text_pop", -11, "card", "W7 Half", "1/2 HEIGHT")
        add(W(7, "eighth"), "text_pop", -11, "card", "W7 eighth", "1/8 WEIGHT")
        tLift = L(8) + .12; tTop = tLift + 8 * F
        add(tLift - .2, "strain", -14, "foley", "L8-.08", "mattress lift")
        add(tLift, "mattress_creak", -6, "foley", "L8+.12", "")
        add(tTop, "bass_hit", -10, "impact", "L8+.12+8f", "mattress up")
        tMG = W(8, "quarter") + .1
        add(max(tMG, tTop + 14 * F + .5), "swish", -12, "card", "max(W8 quarter+.1, lift+.97)", "cube-split card")
        add(tMG + .35, "ding", -8, "gag", "W8 quarter+.45", "cube split ding")
        add(W(8, "eighth"), "ding", -8, "gag", "W8 eighth", "cube split ding")
        add(E(8) - .35 + 8 * F, "thud_heavy", -8, "impact", "E8-.35+8f", "mattress drops")
        add(E(8) - .35 + 9 * F, "wood_creak", -12, "foley", "E8-.35+9f", "")
        # ---------------- S06 kitchen
        s06 = gap(8)
        add(s06 + .05, "tiny_footsteps", -8, "foley", "gap(8)", "Zed pads in")
        add(s06, "sizzle", -10, "foley", "gap(8)", "pancake pan")
        add(L(10) - .2, "sizzle", -10, "foley", "L10-.2", "")
        add(L(9) + .05, "slide_up", -10, "gag", "L9+.05", "voice slide-up")
        add(L(9) + .4, "text_pop", -11, "card", "L9+.4", "120 Hz -> 240 Hz")
        add(W(10, "eggs"), "fork_clank", -10, "foley", "W10 eggs", "plate clink")
        add(L(11) - .05, "swish", -12, "card", "L11-.05", "octave MG")
        add(W(11, "octave"), "glock_up", -8, "card", "W11 octave", "keyboard glissando")
        add(W(11, "One") - .05 + 24 * F, "stamp", -10, "card", "W11 One+.75", "EXTRAPOLATION stamp")
        # ---------------- S07 midnight day 2 + giant kitchen
        add(B["s07"], "gong_low", -10, "gag", "gap(11)", "23:59 cutaway")
        whoomp(B["pop2"], -1, "gap(11)+4f", "MIDNIGHT SHRINK #2 whoomp")
        ticks(B["pop2"], .35, "gap(11)+4f", -11, .05)
        add(B["s07"] + .6, "swoosh_up", -10, "card", "gap(11)+.6", "crane up to the giant kitchen")
        tBox = Wx(12, ["Taller"], .4)
        add(tBox - .2, "swish", -13, "card", "W12 Taller-.2", "cereal box ruler")
        add(Wx(12, ["Barely"], .9), "text_pop", -9, "card", "W12 Barely", "+14 cm BARELY")
        # ---------------- S08 toaster
        add(B["lift"] - .3, "strain", -9, "foley", "W13 lifting-.45", "toaster lift strain")
        add(B["lift"], "fork_clank", -8, "foley", "W13 lifting-.15", "toaster rattles")
        add(B["lift"] + .2, "bass_hit", -8, "impact", "W13 lifting+.05", "hoist")
        add(B["lift"] + .45, "text_pop", -12, "card", "lift+.45", "ZED 1.1 kg")
        add(B["lift"] + .6, "text_pop", -12, "card", "lift+.6", "TOASTER")
        add(B["toast"], "toaster_pop", -2, "gag", "gap(14)+.3", "toast pops")
        add(L(15) - .05, "swish", -12, "card", "L15-.05", "capacity card")
        ticks(L(15) + .5, .6, "L15+.5", -14, .1)
        add(W(15, "Easy"), "ding", -6, "gag", "W15 Easy", "EASY")
        add(W(15, "cat") - .2, "whoosh", -10, "card", "W15 cat-.2", "rack to the cat tail")
        add(W(15, "cat") + .1, "purr", -6, "creature", "W15 cat+.1", "ominous purr")
        add(B["hop"] + 2 * F, "boing", -9, "gag", "W15 Less-.365+2f", "hop onto the stack")
        add(B["squash"], "squash", 0, "gag", "W15 Less+.435", "TOASTER SQUASH (music stopped)")
        add(B["squash"], "metal_ping", -8, "impact", "", "")
        add(B["tuft"], "ding", -3, "gag", "W15 Less+.835", "tuft pops through the slot: DING")
        add(B["tuft"], "text_pop", -12, "card", "TIP.tA+24f (builder: card in on the tuft ding)", "LESS EASY card")
        add(E(15) + .15, "meow", -3, "creature", "E15+.15", "cat meow sting (in the new pause)")
        add(B["knock"], "knock", -5, "foley", "W15 Less+1.43", "Pete knocks the window")
        add(W(16, "Fragile"), "stamp", -8, "foley", "W16 Fragile", "SAME BOX")
        add(W(16, "Fragile") + .2, "text_pop", -10, "card", "W16 Fragile+.2", "TOMORROW: 22 cm")
        # ---------------- S09-S11 living room, Day 3
        whoomp(B["day3"] - .05, -6, "W17 three-.05", "day 3 shrink (off-screen) whoomp")
        ticks(B["day3"] + .25, .8, "W17 three+.25")
        s09 = L(17) - .05; tStop = Wx(17, ["cat"], .45) - .1
        t = s09 + .1
        while t < tStop - .3:
            add(t, "tiny_footsteps", -12, "foley", "L17+.05 .. W17 cat", "tiptoe"); t += 1.3
        add(tStop, "squeak", -10, "gag", "W17 cat-.1", "freeze")
        add(Wx(17, ["taller"], .55) - .15, "purr", -4, "creature", "W17 taller-.15", "cat rises")
        add(Wx(17, ["thirty"], .75) - .45, "swish", -12, "card", "W17 thirty-.45", "see-saw card")
        add(Wx(17, ["heavier"], .9), "bass_hit", -8, "impact", "W17 heavier", "see-saw tips (gulp)")
        add(Wx(18, ["murderous"], .75), "cat_hiss", -1, "creature", "W18 murderous", "CAT HISS")
        add(E(18) + .05, "whistle", -10, "foley", "E18+.05", "Brock's whistle")
        add(L(19) - .12, "whoosh", -8, "card", "L19-.12", "whip to the window")
        add(Wx(19, ["Respect"], .8) + .1, "sparkle", -12, "gag", "W19 Respect+.1", "tank-top sparkle")
        tP = B["pounce"]; tJ = tP + 3 * F
        add(tP - .1, "cat_hiss", -6, "creature", "W20 barely-.1", "pounce")
        add(tP, "whoosh", -6, "impact", "W20 barely", "")
        add(tJ, "boing", -6, "gag", "W20 barely+3f", "Zed jumps")
        add(tJ + .5, "xylo_bump", -8, "foley", "jump+.5", "lands on the shelf")
        add(tP + .62, "cushion", -1, "impact", "W20 barely+.62", "cat into the cushion")
        add(tP + .9, "thud_heavy", -12, "foley", "pounce+.9", "books fall")
        add(tP + 1.1, "thud_heavy", -14, "foley", "pounce+1.1", "")
        add(Wx(20, ["clears"], .55) - .3, "swish", -12, "card", "W20 clears-.3", "jump card")
        add(Wx(20, ["two"], .8), "text_pop", -11, "card", "W20 two", "2 ZEDS")
        add(L(21) - .5, "door_open", -12, "foley", "L21-.5", "Mom in the doorway")
        # ---------------- S12-S13 dog bowl, Day 4
        s12 = gap(21)
        whoomp(B["day4"] - .05, -5, "W22 four-.05", "day 4 shrink whoomp")
        ticks(B["day4"] + .25, .8, "W22 four+.25")
        for o in (.3, 1.1, 1.9): add(s12 + o, "crunch", -9, "foley", f"gap(21)+{o}", "munching kibble")
        add(Wx(22, ["Eleven"], .3) + .35, "text_pop", -12, "card", "W22 Eleven+.35", "SMARTPHONE")
        tG = Wx(22, ["eight"], .6) - .3
        add(tG, "swish", -12, "card", "W22 eight-.3", "food gauge card")
        ticks(tG + .3, .6, "W22 eight", -13, .075)
        add(W(22, "kibble") + .35, "crunch", -1, "gag", "W22 kibble+.35", "'Hello, kibble' CRUNCH")
        add(L(23) + .25, "kibble_pour", -1, "gag", "L23+.25", "Mom pours kibble on him")
        add(L(23) + 1.55, "boing", -10, "gag", "L23+1.55", "Zed pops out of the pile")
        add(L(24) - .3, "wood_creak", -12, "foley", "L24-.3", "garden gate")
        s13 = gap(24)
        add(s13 + .1, "thud_heavy", -10, "creature", "gap(24)+.1", "giant paw step")
        add(s13 + .55, "thud_heavy", -12, "creature", "gap(24)+.55", "giant paw step")
        add(Wx(25, ["four"], .3) - .3, "swish", -12, "card", "W25 four-.3", "Biscuit 4.4 m card")
        add(Wx(25, ["tall"], .5), "sniff_big", -5, "creature", "W25 tall", "Biscuit sniffs")
        tPot = Wx(25, ["small"], .8) - .45
        add(tPot - .15, "whoosh", -8, "foley", "W25 small-.6", "tail whomp")
        add(tPot, "bonk", -6, "impact", "W25 small-.45", "tail hits the pot")
        add(tPot + 8 * F, "plate_crack", -4, "impact", "W25 small-.18", "pot smashes")
        add(E(25) + .1, "growl", -8, "creature", "E25+.1", "low growl")
        # ---------------- S14 bark -> porch fall
        add(B["bark"], "bark_big", -8, "creature", "L26-.05", "BISCUIT BARK (shockwave)")
        add(B["bark"], "bass_hit", -14, "impact", "L26-.05", "")
        add(B["blow"], "whoosh_big", -10, "impact", "bark+3f", "blown off the roof")
        add(B["blow"] + .35, "wind_rush", -14, "foley", "bark+3f+.35", "falling wind")
        add(B["blow"] + 6 * F, "parachute_flutter", -9, "gag", "bark+9f", "hoodie parachute flap")
        add(B["blow"] + 6 * F + .1, "slide_down", -14, "gag", "bark+9f+.1", "")
        add(Wx(26, ["Top"], .15) - .15, "swish", -12, "card", "W26 Top-.15", "terminal speed card")
        add(B["land"], "grass_land", -6, "impact", "bark+3f+2.05", "soft landing in the thatch")
        add(Wx(27, ["not"], .65), "boing", -13, "gag", "W27 not", "bounces up")
        # ---------------- S15-S17 lawn jungle, Day 5
        s15 = gap(27)
        add(s15 + .1, "whoosh_big", -10, "card", "gap(27)+.1", "crane down into the grass")
        whoomp(B["day5"] - .05, -5, "W28 five-.05", "day 5 shrink whoomp")
        ticks(B["day5"] + .25, .8, "W28 five+.25")
        add(Wx(28, ["half"], .3) + .2, "text_pop", -12, "card", "W28 half+.2", "AA BATTERY")
        add(Wx(28, ["Etruscan"], .85) - .55, "swish", -12, "card", "W28 Etruscan-.55", "shrew card")
        add(W(28, "grams"), "chatter", -10, "foley", "W28 grams", "teeth chatter (cold)")
        add(L(29) + .3, "chatter", -11, "foley", "L29+.3", "")
        tHr = Wx(29, ["heart"], .65) - .35
        add(tHr, "swish", -12, "card", "W29 heart-.35", "heart-rate card")
        t = tHr + .2
        while t < E(29) + .3:
            add(t, "heartbeat_fast", -10, "foley", "W29 heart .. E29, every .27 s", "racing heart"); t += .27
        for w in ("Second", "Third", "Fourth"):
            add(W(30, w) + .15, "crunch", -11, "foley", f"W30 {w}+.15", "breakfast")
        add(gap(29) + .3, "ant_chitter", -6, "creature", "gap(29)+.3", "ants")
        add(E(30) + .1, "ant_chitter", -6, "creature", "E30+.1", "ants deadpan")
        tGr = Wx(31, ["lifts"], .3) - .2; tUpL = tGr - .25 + 18 * F
        add(tGr, "strain", -8, "foley", "W31 lifts-.2", "strawberry lift strain")
        add(tGr + .05, "wood_creak", -14, "foley", "", "berry stem creak")
        add(tUpL - .3, "swoosh_up", -10, "gag", "lift+.05", "")
        add(tUpL, "cartoon_hit", -6, "gag", "W31 lifts-.45+18f", "strawberry overhead POP")
        add(Wx(31, ["thirty"], .45) - .25, "swish", -12, "card", "W31 thirty-.25", "berry card")
        add(Wx(31, ["Easy"], .9), "ding", -7, "gag", "W31 Easy", "EASY")
        add(Wx(31, ["Easy"], .9) + .3, "ant_chitter", -8, "creature", "W31 Easy+.3", "ants impressed")
        tS2 = gap(31) + .45; tS = tS2 - 6 * F             # builder: hand-plant 6 f before the boom (~123.91)
        add(tS - .25, "whoosh_big", -10, "impact", "gap(31)+.45-6f-.25", "Brock's arms plunge")
        add(tS, "thud_heavy", -10, "impact", "gap(31)+.45-6f", "hand-plant")
        add(tS2, "impact_boom", -18, "impact", "gap(31)+.45", "hand pillar boom (held >=6 dB under 'Brock!' by sfx_protect)")
        for k, th in enumerate(B["thuds"]):
            add(th, "thud_heavy", -8 - 4 * k, "impact", f"E32+{[.1, .85][k]}", "Brock push-up THUD")
            add(th, "impact_boom", -12, "impact", "", "")
            add(th + .1, "strain", -15, "foley", "", "Brock grunt")
        add(B["thuds"][1] + .42, "wind_rush", -12, "foley", "E32+1.27", "push-up draft")
        add(Wx(33, ["Birds"], .5) + .4, "pigeon_coo", -8, "creature", "W33 Birds+.4", "bird")
        # ---------------- S18-S21 sink, Day 6
        s18 = L(34) - .05
        add(s18 + .1, "tiny_footsteps", -12, "foley", "L34+.05", "")
        add(s18 + .3, "water_drip", -10, "foley", "L34+.25", "faucet drip echo")
        whoomp(B["day6"] - .05, -5, "W34 six-.05", "day 6 shrink whoomp")
        ticks(B["day6"] + .25, .8, "W34 six+.25")
        add(Wx(34, ["Coin-sized", "Coin"], .1), "metal_ping", -10, "foley", "W34 Coin", "coin")
        add(Wx(34, ["No"], .2) - .15, "swish", -12, "card", "W34 No-.15", "mammal chart card")
        add(Wx(34, ["extrapolating"], .85), "stamp", -3, "card", "W34 extrapolating", "EXTRAPOLATION stamp")
        add(Wx(35, ["fifty"], .3) - .2, "swish", -12, "card", "W35 fifty-.2", "water-is-glue card")
        add(B["release"] - .5, "gloop", -14, "foley", "W35 two-.6", "drop swells at the faucet")
        add(B["release"], "water_drip", -5, "gag", "W35 two-.1", "drop lets go")
        add(B["splat"] - .25, "swish", -13, "foley", "release+.8", "drop falls")
        add(B["splat"], "splat", 0, "gag", "W35 two+.95", "WATER DROP SPLAT")
        add(B["splat"], "splash", -8, "impact", "", "")
        add(B["splat"] + .15, "gloop", -3, "gag", "splat+.15", "gloop")
        add(Wx(36, ["holding"], .2), "squelch", -4, "foley", "W36 holding", "stuck, hoodie stretch")
        add(Wx(36, ["holding"], .7, 1), "squelch", -5, "foley", "W36 holding#2", "")
        add(Wx(36, ["holding"], .2) + .3, "squeak", -12, "foley", "", "")
        tShake = E(36) - .35
        add(tShake, "swish", -8, "gag", "E36-.35", "mouse shake")
        add(tShake + .1, "splash", -9, "foley", "E36-.25", "spray")
        add(L(37) + .05, "skitter", -2, "creature", "L37+.05", "SPIDER SKITTER out of the drain")
        add(Wx(37, ["eight"], .1), "sparkle", -12, "card", "W37 eight", "8 sharp eyes")
        add(Wx(37, ["Tiny"], .7) - .25, "swish", -12, "card", "W37 Tiny-.25", "vision card")
        add(Wx(37, ["Zed"], .4) + .3, "water_drip", -14, "foley", "W37 Zed+.3", "wet drip")
        add(Wx(38, ["spider"], .3), "skitter", -8, "creature", "W38 spider", "spider leg wave")
        add(Wx(38, ["Please"], .5) + .2, "skitter", -10, "creature", "W38 Please+.2", "")
        add(L(39) - .1, "sponge", -2, "foley", "L39-.1", "Mom's sponge sweeps by")
        add(Wx(39, ["compact"], .7), "sponge", -5, "foley", "W39 compact", "")
        # ---------------- S22-S24 kitchen floor, Day 7
        s22 = L(40) - .1
        add(s22 + .2, "pump_wheeze", -9, "foley", "L40+.1", "wheeze")
        whoomp(B["day7"] - .05, -4, "W40 seven-.05", "day 7 shrink whoomp")
        ticks(B["day7"] + .25, .8, "W40 seven+.25")
        add(Wx(40, ["Biscuit"], .9), "sniff_big", -5, "creature", "W40 Biscuit", "nose returns")
        add(Wx(41, ["lungs"], .2) - .15, "swish", -12, "card", "W41 lungs-.15", "lungs card")
        add(Wx(41, ["lungs"], .2), "pump_wheeze", -8, "foley", "W41 lungs", "")
        add(Wx(41, ["improvises"], .85) + .2, "sip", -8, "gag", "W41 improvises+.2", "straw snorkel")
        tSc = Wx(42, ["screams"], .1)
        add(tSc, "hf_whine", -2, "gag", "W42 screams", "15 kHz SCREAM (thin whine)")
        add(tSc, "squeak", -14, "gag", "", "")
        add(tSc + .5, "swish", -13, "card", "W42 screams+.5", "hearing card")
        add(Wx(42, ["Biscuit"], .85) - .05, "ear_perk", -2, "creature", "W42 Biscuit-.05", "Biscuit's ears perk")
        add(E(42) + .15, "hf_whine", -6, "gag", "E42+.15", "scream again in the pause")
        add(Wx(43, ["Please"], .7), "growl", -12, "creature", "W43 Please", "")
        tBoop = B["boop"]; tJ = tBoop - 8 * F
        add(tJ, "boing", -4, "gag", "W44 Boop-8f", "JUMP")
        add(tJ + .05, "whoosh", -8, "gag", "", "")
        add(Wx(44, ["half"], .5), "swish", -12, "card", "W44 half", "jump card")
        ticks(Wx(44, ["Thirty"], .6) - .1, .5, "W44 Thirty-.1", -13, .06)
        add(tBoop, "boop", 0, "gag", "W44 Boop", "BOOP (music hard stop)")
        add(tBoop, "cartoon_hit", -10, "gag", "", "")
        add(B["sneeze"], "sneeze", 0, "gag", "W44 Boop+.30 (blast; 6 f hhh- inhale before)", "BIG SNEEZE")
        add(B["sneeze"], "bass_hit", -5, "impact", "", "")
        tFl = B["s25"] + 2 * F
        add(tFl, "flap_swing", -2, "gag", "Boop+.42+6f", "dog flap swings")
        add(tFl, "whoosh", -6, "impact", "", "Zed rockets out")
        add(L(45) - .05, "text_pop", -12, "card", "L45-.05", "BLESS YOU")
        # ---------------- S25 porch, van, end card
        tLand = B["s25"] + .62 + 4 * F
        add(tLand, "pizza_box", -6, "foley", "s25+.62+4f", "lands in the box")
        add(tLand + F, "boing", -14, "gag", "", "")
        tTp = L(46) - .15 + 1.5
        add(L(46) - .73, "swish", -14, "foley", "L46-.73 (builder: flaps 176.85-177.25)", "flaps swing shut")
        add(L(46) - .33, "pizza_box", -7, "foley", "L46-.33", "flaps close")
        add(L(46) - .26, "tape_zip", -1, "gag", "L46-.26 (builder insert 177.32-177.77)", "TAPE ZIP")
        add(L(46) + .2, "stamp", -10, "foley", "L46+.2", "FRAGILE")
        tVan = L(47) - .2; tDo = tVan + .55; tW0 = tDo + .35; tEnter = tW0 + 1.45; tGo = tEnter + .35
        add(tVan + .45, "pizza_box", -10, "foley", "L47+.25", "box loaded")
        add(tDo, "van_door", -2, "foley", "L47+.35", "VAN DOOR")
        add(tW0, "footsteps_light", -12, "foley", "L47+.7", "Pete walks round")
        add(tEnter, "van_door", -6, "foley", "L47+2.15", "driver door")
        add(tGo - .7, "van_engine", -3, "foley", "L47+1.8", "ENGINE start + drive off")
        add(L(47) + .1, "swish", -12, "card", "L47+.1", "size ladder card")
        add(L(48), "tiny_footsteps", -14, "foley", "L48", "inside the box")
        add(L(49), "text_pop", -10, "card", "L49", "LESSON callout")
        add(E(49) - .69, "swish", -12, "card", "E49-.69 (builder: NEXT card in ~E49-.69)", "NEXT card")
        d.sort(key=lambda r: r[0])
        self._table = d
        return d

    def design_cues(self):
        return [(t, n, g) for t, n, g, *_ in self.cue_table()] + list(self.cues)

    # ------------------------------------------------------------ scene dynamics (whole-mix rides, dB)
    def scene_rides(self):
        """quiet scenes quieter, big gags louder -> mix LRA ~5-6 LU (the TTS VO alone is ~2.5 LU)."""
        L, E, gap = self.L, self.E, self.gap
        B = self.beats()
        return [(0, gap(2), -2.5, "hook whisper"), (gap(4), B["mid1"], -5, "night, tiny print"),
                (L(17) - .05, gap(19), -1.5, "cat sneak"), (gap(29), L(31), -2, "cold breakfasts"),
                (L(34) - .05, B["release"], -2.5, "sink, extrapolating"), (L(37) - .1, L(40) - .1, -4, "spider + Mom"),
                (L(40) - .1, L(42), -2, "Day 7 wheeze"), (B["bark"], B["land"] + .3, 0, "bark + fall"),
                (gap(31), E(33), 2, "Brock push-ups"), (B["boop"] - .3, B["s25"] + .5, 2.5, "boop + sneeze"),
                (L(48) - .2, E(48) + .3, -5, "inside the box"), (E(49) + .2, self.dur, 3, "end sting")]

    # ------------------------------------------------------------ ambience / locations (cuts from the shot code)
    def amb_sets(self):
        L, E, gap = self.L, self.E, self.gap
        B = self.beats(); e = self.dur + 1
        return [(0, gap(2), "kitchen_floor@7"),
                (gap(2), gap(4), "porch"),
                (gap(4), B["day1"], "bed_night"),
                (B["day1"], gap(8), "bed_day@1"),
                (gap(8), gap(11), "kitchen@1"),
                (gap(11), B["s07"] + .6, "bed_night@1"),
                (B["s07"] + .6, L(17) - .05, "kitchen@2"),
                (L(17) - .05, gap(21), "living@3"),
                (gap(21), B["bark"], "porch@4"),
                (B["bark"], gap(27), "yard@4"),
                (gap(27), L(34) - .05, "lawn@5"),
                (L(34) - .05, L(39) - .1, "sink@6"),
                (L(39) - .1, L(40) - .1, "kitchen@6"),
                (L(40) - .1, B["s25"], "kitchen_floor@7"),
                (B["s25"], L(48) - .2, "street"),
                (L(48) - .2, E(48) + .3, "box"),
                (E(48) + .3, e, "street")]


if __name__ == "__main__":     # writes cues_v04.md (audit list)
    T = Timeline()
    rows = T.cue_table()
    cats = {}
    for r in rows: cats[r[3]] = cats.get(r[3], 0) + 1
    out = [f"# W06 shrink - cue list v04 ({len(rows)} cues, video {T.dur:.3f} s)", "",
           "Generated by `python3 audio/design.py`. Times are resolved from the CURRENT vo_lines.json / words.json;",
           "the anchor column is what each time is tied to (Ln = line n start, En = end, Wn word = word in line n,",
           "gap(n) = middle of the pause after line n, f = 1/30 s; empty = same anchor as the row above).",
           "Gain = dB on top of the sfxlib loudness class.", "",
           "By category: " + ", ".join(f"{k} {v}" for k, v in sorted(cats.items())), "",
           "| t (s) | sfx | gain | cat | anchor | note |", "|---:|---|---:|---|---|---|"]
    for t, n, g, c, a, note in rows:
        out.append(f"| {t:7.3f} | {n} | {g:+.0f} | {c} | {a} | {note} |")
    import sys
    sys.path.insert(0, os.path.abspath(os.path.join(HERE, "../../../engine")))
    import score
    secs, stops = score.plan(T)
    out += ["", "## Music sections", "", "| section | t0 | t1 |", "|---|---:|---:|"]
    out += [f"| {k} | {a:.2f} | {b:.2f} |" for k, (a, b) in sorted(secs.items(), key=lambda x: x[1][0])]
    out += ["", "## Music hard stops (silence from t0 to t1)", "", "| t0 | t1 | gag |", "|---:|---:|---|"]
    out += [f"| {a:.2f} | {b:.2f} | {n} |" for a, b, n in stops]
    out += ["", "## Ambience", "", "| t0 | t1 | location@day (day = world-size scaling) |", "|---:|---:|---|"]
    out += [f"| {a:.2f} | {min(b, T.dur):.2f} | {k} |" for a, b, k in T.amb_sets()]
    open(os.path.join(HERE, "cues_v04.md"), "w").write("\n".join(out) + "\n")
    print("cues_v04.md:", len(rows), "cues", cats)
