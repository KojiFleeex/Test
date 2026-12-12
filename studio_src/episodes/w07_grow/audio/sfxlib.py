"""sfxlib.py -- SFX library (W04 realistic set + W05 cartoon/comedy accents) + per-location ambience beds.

    from sfxlib import render_sfx, SFX, ambience
    x, sync = render_sfx("bonk", seed=0)       # (2, n) float, loudness-normalised to its class (see LEVEL)

Every cue name allowed by CONTRACTS.md (Phase 2) is a function here. Placement rule (build_mix.put_cue):
the cue time t is the SYNC point of the sound = its main transient / peak. sync (s) = offset of that point
inside the clip, so the clip starts at t - sync. Special cases:
  riser                  -> ENDS at t (builds into a hit placed at t)
  whoosh / whoosh_big    -> pass-by peak at t (pre-roll ~0.25 / 0.45 s)
  swoosh_up              -> peak at t (pre-roll 0.4 s)
  long beds start at t:  rocket_rumble 3.5 s, centrifuge_down 3.2 s, tinnitus 3.0 s, clock_tick_fast 2.0 s,
                         chalk 2.2 s, crawl_scrape 1.6 s, water_pour_heavy 1.8 s, dial_spin 1.0 s,
                         footsteps_light 4 steps / 1.3 s, sparkle 1.2 s, heartbeat_fast 1 beat
heartbeat / heartbeat_fast are ONE lub-dub each (cue them repeatedly for a pulse).

Loudness classes (max momentary loudness relative to the VO's integrated loudness, before cue gain_db):
  big +2, hit +1, med -6, vocal -8, foley -13, soft -17   (REF_TARGETS: hits ~ voice level, foley -12..-18)
Samples: src/*.wav (CC0 1.0, see src/manifest.json, written to credits.txt by build_mix.py).
W05 additions (bottom of the file): every cue name of sfx_cues_all.json (boing, wind_rush, stamp, sip, splash,
crash, pigeon_flap, ladder_creak, parachute_flutter, ding, record_scratch, drumroll[_short], end_sting,
crowd_murmur, squeak, grab, reverse_whoosh, reverse_suction, wood_crack, tiny_footsteps) + the design accents
used by design.py (text_slam/text_pop/swish, xylo_bump, splat, ...). Sync points: end_sting = the downbeat
(0.16 s after its pickup), reverse_whoosh peaks ~1 s after t, text_slam = the landing thump, swish = pass-by.
Ambience: ambience(N, [(t0, t1, kind)], ...) with kinds AMB_LEVEL (bed_night, kitchen, street, park, rooftop, ...).
"""
import os
import wave
import zlib

import numpy as np
from scipy.signal import resample_poly, fftconvolve

from sfx2 import (SR, _N, _t, lp, hp, bp, peq, pink, brown, white, adsr, chirp, tv_bandpass, modal,
                  _whoosh, _thump, _footstep, _glass_tick, momentary_max_lufs, room_ir)
import score

HERE = os.path.dirname(os.path.abspath(__file__))
_cache = {}


# ---------------------------------------------------------------- helpers
def load(name):
    if name not in _cache:
        w = wave.open(os.path.join(HERE, "src", name + ".wav"))
        assert w.getframerate() == SR
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        _cache[name] = x.reshape(-1, w.getnchannels()).T
    return _cache[name].copy()


def seg(x, a, b, fi=.004, fo=.03):
    y = x[:, _N(a):_N(b)].copy(); n = y.shape[1]
    fi = max(1, min(n // 3, _N(fi))); fo = max(1, min(n // 2, _N(fo)))
    y[:, :fi] *= .5 - .5 * np.cos(np.pi * np.arange(fi) / fi)
    y[:, n - fo:] *= .5 + .5 * np.cos(np.pi * np.arange(fo) / fo)
    return y


def st(m, pan=0.0, width=0.0):
    m = np.asarray(m, float); a = (pan + 1) * np.pi / 4
    L, R = np.cos(a) * m * np.sqrt(2), np.sin(a) * m * np.sqrt(2)
    if width:
        d = np.roll(m, 29); d[:29] = 0
        side = hp(d - m, 300) * width * .35
        L, R = L + side, R - side
    return np.vstack([L, R])


def ch(x, f): return np.vstack([f(c) for c in x])


def nk(x): return x / (np.max(np.abs(x)) + 1e-12)


def pitch(x, semis):
    r = 2 ** (semis / 12); up, down = int(round(1000 / r)), 1000
    if x.ndim == 1: return resample_poly(x, up, down)
    return np.vstack([resample_poly(c, up, down) for c in x])


def mix_into(n, parts):
    """parts: [(t, (2,k) or mono, gain)] -> (2, n)"""
    out = np.zeros((2, _N(n)))
    for t, y, g in parts:
        if y.ndim == 1: y = st(y)
        p = _N(t); k = min(y.shape[1], out.shape[1] - p)
        if k > 0: out[:, p:p + k] += g * y[:, :k]
    return out


def space(x, wet=.18, rt=.6, bright=3500, seed=1):
    """stereo room: two decorrelated IRs."""
    out = []
    for i, c in enumerate(x):
        ir = room_ir(rt, bright, np.random.default_rng(seed + i))
        y = fftconvolve(c, ir)[:len(c) + len(ir) - 1]
        cc = np.pad(c, (0, len(y) - len(c)))
        out.append(cc + wet * y * np.sqrt(np.sum(c ** 2) / (np.sum(y ** 2) + 1e-12)))
    return np.vstack(out)


def fade_tail(x, fo=.03):
    k = min(x.shape[1] // 2, _N(fo)); x[:, -k:] *= np.linspace(1, 0, k); return x


# ---------------------------------------------------------------- sample-based
def s_heartbeat(rng, fast=False):
    hb = seg(load("heartbeat"), 0, .33, fi=.002, fo=.06).mean(0)
    def thump(f0, tau):
        n = .14; t = _t(n)
        return np.tanh(2.5 * chirp(f0 * (1 + .6 * np.exp(-t / .01))) * adsr(n, .002, tau))
    lay = np.zeros(len(hb) + _N(.15))
    lay[_N(.022):_N(.022) + _N(.14)] += thump(62, .04)
    d2 = .16 if fast else .19
    lay[_N(d2):_N(d2) + _N(.14)] += .75 * thump(55, .035)
    beat = np.pad(nk(hb), (0, len(lay) - len(hb))) * .8 + nk(lay)
    if fast: beat = pitch(beat, 2.5)
    beat = lp(beat, 900)
    return space(st(beat), .08, .3), .025


def s_vocal(name, a, b, sync, semis=0.0, hpf=90):
    def f(rng):
        x = seg(load(name), a, b, fi=.01, fo=.08)
        if semis: x = pitch(x, semis)
        x = ch(x, lambda c: peq(hp(c, hpf), 3500, -2, .8))
        return space(x, .06, .3), sync
    return f


def s_mattress(rng):
    x = seg(load("bed_creak"), 0, 1.8, fo=.15)
    x = ch(x, lambda c: peq(hp(c, 70), 250, 3, .8))           # more spring/frame body
    return x, .05


def s_wood_creak(rng):
    x = seg(load("wood_creak"), 0, .95, fo=.1)
    x = ch(x, lambda c: peq(lp(hp(c, 80), 7000), 400, 4, .9))
    x = pitch(x, -3)                                          # heavier floorboard
    return space(x, .1, .4), .02


def s_joint_crack(rng):
    x = seg(load("knuckles"), .28, .78, fi=.002, fo=.06)
    x = ch(x, lambda c: lp(hp(c, 150), 9000))
    t = _t(.12)
    pop = np.tanh(2 * chirp(140 * (1 + .5 * np.exp(-t / .005))) * adsr(.12, .0005, .015)) * .5
    p = int(np.argmax(np.abs(x).sum(0)))
    out = x.copy(); k = min(len(pop), out.shape[1] - p)
    out[:, p:p + k] += st(pop)[:, :k] * np.max(np.abs(x))
    return out, p / SR


def s_door(rng):
    x = seg(load("door"), 0, 1.15, fo=.15)
    return space(ch(x, lambda c: hp(c, 60)), .12, .45), .05


def s_pizza_box(rng):
    x = seg(load("cardboard"), 0, 1.85, fo=.2)
    return ch(x, lambda c: hp(c, 80)), .25


def s_chalk(rng):
    x = seg(load("chalk"), .4, 2.6, fi=.02, fo=.1)
    return space(ch(x, lambda c: hp(c, 200)), .1, .5), 0.0


def s_plaster(rng):
    d = seg(load("debris"), 0, 2.1, fo=.3)
    d = ch(d, lambda c: hp(c, 120))
    n = 1.6; t = _t(n)
    grains = np.zeros(len(t))
    for i in range(70):            # small plaster chunks bouncing, density decays
        tt = .02 + rng.exponential(.3)
        if tt > n - .1: continue
        g = lp(white(_N(.03), rng), rng.uniform(1500, 4000)) * adsr(.03, .0005, .006) * rng.uniform(.2, 1)
        p = _N(tt); grains[p:p + len(g)] += g[:len(grains) - p]
    dust = bp(pink(len(t), rng), 2000, 9000) * np.exp(-t / .5) * .15
    body = lp(brown(len(t), rng), 300) * adsr(n, .005, .12) * .6
    syn = st(nk(grains + dust + body), width=.6)
    out = mix_into(2.2, [(0, nk(d), .7), (0, syn, .8)])
    return out, .02


def s_water_pour(rng):
    x = seg(load("pour"), .8, 2.45, fi=.05, fo=.25)
    x = pitch(x, -4)                                          # heavier, denser
    t = _t(x.shape[1] / SR)
    glug = np.zeros(len(t))
    for k in range(9):
        tt = .1 + k * .17 + rng.uniform(-.03, .03)
        if tt > t[-1] - .2: break
        n = .09; tg = _t(n)
        b = np.sin(2 * np.pi * np.cumsum(180 * (1 + 1.2 * tg / n)) / SR) * adsr(n, .004, .03)
        p = _N(tt); glug[p:p + len(b)] += b[:len(glug) - p]
    x = x + st(nk(glug) * np.max(np.abs(x)) * .5)
    return ch(x, lambda c: hp(c, 70)), .05


def s_gulp(rng):
    a = seg(load("gulp_a"), .02, .28, fo=.05)
    a = pitch(a, -2)
    a = ch(a, lambda c: peq(hp(c, 80), 250, 4, .9))
    return a, .09


# ---------------------------------------------------------------- synthetic: impacts
def sub_hit(rng, n, f0, f1, tau, sat=2.2):
    t = _t(n)
    f = f1 + (f0 - f1) * np.exp(-t / .045)
    return np.tanh(sat * chirp(f) * adsr(n, .001, tau)) / np.tanh(sat)


def s_bass_hit(rng):
    n = 2.2; t = _t(n)
    x = nk(sub_hit(rng, n, 120, 38, .45)) + .5 * nk(lp(brown(len(t), rng), 220) * adsr(n, .01, .5))
    x += .15 * nk(bp(white(len(t), rng), 1500, 6000) * adsr(n, .0005, .008))
    return space(st(x, width=.3), .15, 1.4, 2000), 0.0


def s_impact_boom(rng):
    n = 3.5; t = _t(n)
    sub = sub_hit(rng, n, 160, 32, .7, 3.0)
    punch = lp(brown(len(t), rng), 900, 2) * adsr(n, .001, .07)
    crack = bp(white(len(t), rng), 1800, 8000) * adsr(n, .0005, .014)
    rumble = lp(pink(len(t), rng), 180) * adsr(n, .03, 1.0)
    debris = bp(pink(len(t), rng), 600, 4000) * adsr(n, .02, .4) * (1 + .5 * lp(rng.standard_normal(len(t)), 15) / .05)
    x = nk(sub) + .55 * nk(punch) + .35 * nk(crack) + .6 * nk(rumble) + .12 * nk(debris)
    return space(st(x, width=.5), .25, 2.2, 1800), 0.0


def floor_modes(rng, n, f=(92, 171, 263, 380), tau=.09):
    return modal(list(f), [1, .6, .4, .25], [tau, tau * .8, tau * .6, tau * .4], n, rng, strike=.002)


def s_thud_heavy(rng):
    n = 1.2; t = _t(n)
    x = nk(_thump(rng, n, 150, 52, .14, noise_lp=700)) + .6 * nk(floor_modes(rng, n))
    rattle = np.zeros(len(t))
    for i in range(12):
        tt = .03 + rng.uniform(0, .25); g = bp(white(_N(.02), rng), 2000, 6000) * adsr(.02, .0003, .004)
        p = _N(tt); rattle[p:p + len(g)] += g * rng.uniform(.2, 1)
    x += .12 * nk(rattle)
    return space(st(x, width=.2), .15, .6, 2500), 0.0


def s_body_fall(rng):
    n = 1.4; t = _t(n)
    a = _thump(rng, n, 130, 60, .08, noise_lp=900)            # knees / hip
    b = _thump(rng, n, 110, 48, .14, noise_lp=600)             # torso, 90 ms later
    cloth = bp(pink(len(t), rng), 900, 5000) * np.exp(-((t - .12) / .09) ** 2)
    x = mix_into(n, [(0, nk(a) * .7, 1), (.09, nk(b), 1)])
    x += st(.6 * nk(floor_modes(rng, n, tau=.12)) + .25 * nk(cloth))
    return space(x, .15, .55, 2500), 0.0


def splinter(rng, n=.5, count=26):
    """wood splintering: dense burst of short stiff modal cracks."""
    out = np.zeros(_N(n))
    for i in range(count):
        tt = rng.exponential(.06)
        if tt > n - .05: continue
        f = rng.uniform(700, 3500)
        c = modal([f, f * 1.83, f * 2.9], [1, .5, .3], [.01, .007, .004], .05, rng, strike=.00015)
        c += bp(white(_N(.05), rng), 1000, 7000) * adsr(.05, .0003, .003) * .6
        p = _N(tt); out[p:p + len(c)] += c[:len(out) - p] * rng.uniform(.3, 1) * np.exp(-tt / .15)
    return out


def s_floor_break(rng):
    n = 3.0
    sp = st(nk(splinter(rng, .6, 40)), width=.6)
    th, _ = s_thud_heavy(rng)
    pl, _ = s_plaster(rng)
    boom = sub_hit(rng, 2.0, 110, 35, .4)
    x = mix_into(n, [(0, sp, .8), (.03, th, 1.0), (.03, st(nk(boom)), .7), (.12, pl, .6)])
    return space(x, .15, 1.0, 2500), .01


def s_drop_plop(rng):
    n = .6; t = _t(n)
    slap = lp(white(len(t), rng), 2500) * adsr(n, .0008, .018)
    bub = chirp(140 + 260 * np.clip(t / .07, 0, 1)) * adsr(n, .002, .035)
    th = _thump(rng, n, 120, 60, .06, noise_lp=500)
    x = .8 * nk(slap) + .45 * nk(bub) + .8 * nk(th)
    return space(st(x), .08, .3), 0.0


def s_plate_crack(rng):
    n = 1.2; t = _t(n)
    ring = modal([1240, 2910, 4630, 6180, 8020], [1, .7, .5, .3, .2], [.22, .15, .1, .07, .05], n, rng, strike=.0002, detune=.004)
    crack = splinter(rng, .25, 14)
    knock = _thump(rng, n, 200, 110, .04, noise_lp=1500)
    x = mix_into(n, [(0, st(nk(ring) * .5), 1), (.008, st(nk(crack), pan=.1, width=.4), .8), (0, st(nk(knock)), .6)])
    return space(x, .12, .5, 4000), 0.0


def s_bonk(rng):
    """head hits the ceiling: dull skull knock + plaster/joist resonance + a little dust. Not a cartoon bonk."""
    n = 1.5; t = _t(n)
    skull = modal([210, 540, 1180], [1, .5, .2], [.035, .02, .01], n, rng, strike=.0012)
    th = _thump(rng, n, 160, 70, .06, noise_lp=1200)
    joist = modal([75, 128, 196], [1, .7, .4], [.18, .12, .08], n, rng, strike=.003)
    dust = bp(pink(len(t), rng), 2500, 9000) * np.exp(-np.maximum(0, t - .08) / .35) * (t > .05) * .1
    x = .9 * nk(skull) + .8 * nk(th) + .6 * nk(joist) + nk(dust) * .12
    return space(st(x, width=.2), .12, .45, 3000), 0.0


# ---------------------------------------------------------------- synthetic: air / motion
def s_whoosh(rng, big=False):
    n = .9 if big else .55
    w = _whoosh(rng, n)
    if big:
        low = tv_bandpass(brown(len(w), rng), np.full(len(w), 120.0), 1.5) * np.sin(np.pi * np.linspace(0, 1, len(w))) ** 2
        w = nk(w) + .5 * nk(low)
    t = np.arange(len(w)) / SR / n
    L = w * (1.15 - .3 * t); R = w * (.85 + .3 * t)                    # moves L -> R
    return np.vstack([L, R]), .58 * n


def s_swoosh_up(rng):
    n = .65; t = _t(n); u = t / n
    fc = 300 * (5000 / 300) ** (u ** 1.3)
    air = tv_bandpass(pink(len(t), rng), fc, 1.4)
    e = np.sin(.5 * np.pi * np.clip(u / .7, 0, 1)) ** 2 * np.clip((1 - u) / .3, 0, 1) ** 1.2
    return st(nk(air * e), width=.6), .62 * n


def s_crawl_scrape(rng):
    n = 1.6; t = _t(n)
    motion = np.clip(.5 + .5 * np.sin(2 * np.pi * 1.6 * t - 1.2) + .25 * lp(rng.standard_normal(len(t)), 6) / .02, 0, 1.4)
    cloth = bp(pink(len(t), rng), 1200, 6000) * motion
    scrape = bp(white(len(t), rng), 350, 1600) * motion ** 2 * (1 + .6 * lp(rng.standard_normal(len(t)), 40) / .05)
    x = .7 * nk(cloth) + .5 * nk(scrape)
    for tt in (.15, .78, 1.4):                                    # knee / hand plants
        p = _N(tt); k = _thump(rng, .2, 110, 70, .03, noise_lp=700)
        x[p:p + len(k)] += .6 * nk(k)[:len(x) - p]
    return space(st(x, .1, .3), .1, .4), 0.0


def s_footsteps(rng):
    out = np.zeros(_N(1.6))
    for i in range(4):
        f = _footstep(rng, scuff=.5) * (.8 if i % 2 else 1)
        f = lp(f, 6000)
        p = _N(i * .32 + rng.uniform(-.015, .015)); out[p:p + len(f)] += f[:len(out) - p]
    return space(st(out, .05), .12, .45), 0.0


# ---------------------------------------------------------------- synthetic: mechanics / lab
def s_ui_blip(rng):
    n = .2; out = np.zeros(_N(n))
    for tt, f in ((0, 1320), (.065, 1760)):
        k = _t(.07)
        y = (np.sin(2 * np.pi * f * k) + .2 * np.sin(4 * np.pi * f * k)) * np.sin(np.pi * np.clip(k / .07, 0, 1)) ** .6
        p = _N(tt); out[p:p + len(y)] += y[:len(out) - p]
    return space(st(lp(out, 6000)), .1, .3), 0.0


def click(rng, f=3200, tau=.004, body=900):
    n = .06
    y = modal([f, f * 1.6, f * 2.3], [1, .6, .3], [tau, tau * .7, tau * .5], n, rng, strike=.0001)
    y += _thump(rng, n, body, body * .7, .006, noise_lp=2000) * .4
    return y


def s_counter_click(rng):
    x = mix_into(.15, [(0, st(click(rng, 3400)), 1), (.045, st(click(rng, 2900) * .6), 1)])
    return x, 0.0


def s_dial_click(rng):
    x = st(click(rng, 2600, .005, 600) + .3 * bp(white(_N(.06), rng), 800, 3000) * adsr(.06, .001, .01))
    return space(x, .08, .25), 0.0


def s_dial_spin(rng):
    n = 1.0; out = np.zeros(_N(n + .1)); tt = 0.0; k = 0
    while tt < n:
        c = click(rng, rng.uniform(2400, 3000), .003, 700) * (.6 + .4 * rng.random())
        p = _N(tt); out[p:p + len(c)] += c[:len(out) - p]
        rate = 26 * (1 - tt / n) ** 1.3 + 5                        # decelerating detents
        tt += 1 / rate; k += 1
    return space(st(out), .08, .25), 0.0


def s_metal_ping(rng):
    n = 1.6
    x = modal([1650, 4380, 6210, 8460], [1, .45, .3, .15], [.9, .45, .3, .15], n, rng, strike=.00015, detune=.003)
    return space(st(x, .15), .15, .6, 6000), 0.0


def s_clock_tick_fast(rng):
    n = 2.0; out = np.zeros(_N(n + .1))
    for i in range(20):
        c = click(rng, 3100 if i % 2 == 0 else 2500, .003, 1100) * (1 if i % 2 == 0 else .7)
        p = _N(i * .1); out[p:p + len(c)] += c[:len(out) - p]
    return space(st(out), .06, .25), 0.0


def s_centrifuge_down(rng):
    n = 3.2; t = _t(n)
    f = 20 + 380 * np.exp(-t / .9)                               # motor spin-down
    ph = 2 * np.pi * np.cumsum(f) / SR
    whine = sum(np.sin(k * ph) / k for k in (1, 2, 3, 5)) * np.exp(-t / 1.4)
    air = tv_bandpass(pink(len(t), rng), f * 6 + 200, 1.5) * np.exp(-t / 1.0)
    rum = lp(brown(len(t), rng), 120) * (np.exp(-t / 1.6)) * (1 + .3 * np.sin(ph / 4))
    x = .6 * nk(whine) + .5 * nk(air) + .4 * nk(rum)
    x *= np.minimum(1, t / .02)
    return space(st(x, width=.4), .12, .7), 0.0


def s_rocket(rng):
    n = 3.5; t = _t(n)
    e = np.minimum(1, t / .35) ** 1.5 * np.clip((n - t) / 1.2, 0, 1)
    roar = bp(pink(len(t), rng), 150, 1400) * (1 + .3 * lp(rng.standard_normal(len(t)), 8) / .01)
    low = lp(brown(len(t), rng), 160)
    imp = (rng.random(len(t)) < .004) * rng.standard_normal(len(t))
    crackle = bp(imp, 1200, 6000)
    x = (nk(roar) + .9 * nk(low) + .25 * nk(crackle)) * e
    x = np.tanh(1.5 * nk(x))
    return space(st(x, width=.7), .15, 1.0, 2000), 0.0


def s_tinnitus(rng):
    n = 3.0; t = _t(n)
    y = np.sin(2 * np.pi * 4200 * t) + .25 * np.sin(2 * np.pi * 4212 * t) + .06 * np.sin(2 * np.pi * 8400 * t)
    e = np.minimum(1, t / .06) * np.clip((n - t) / 1.8, 0, 1) ** 1.5
    return st(y * e), 0.0


def s_sparkle(rng):
    n = 1.2; out = np.zeros(_N(n + .2))
    for i in range(22):
        tt = rng.exponential(.25)
        if tt > n: continue
        g = _glass_tick(rng, .2, f=rng.uniform(3500, 7000), tau=rng.uniform(.05, .12))
        p = _N(tt); out[p:p + len(g)] += g[:len(out) - p] * np.exp(-tt / .5) * rng.uniform(.4, 1)
    t = np.arange(len(out)) / SR
    shim = bp(pink(len(out), rng), 5000, 12000) * np.exp(-t / .4) * .05
    x = out + shim
    L = x * (1 + .3 * np.sin(2 * np.pi * 3 * t)); R = x * (1 - .3 * np.sin(2 * np.pi * 3 * t))
    return space(np.vstack([L, R]), .2, .9, 8000), 0.0


# ---------------------------------------------------------------- musical SFX (share the score's instruments)
def s_sting_brass(rng):
    M = score.M
    x = score.brass([M("D3"), M("A3"), M("D4"), M("Fs4")], 1.1, vel=.95, att=.015, rel=.6)
    x += score.timpani(M("D2"), .9)[:, :x.shape[1]] if x.shape[1] <= _N(2.2) else 0
    x = mix_into(2.0, [(0, x, 1), (0, score.pizz(M("D2"), 1.0), .8)])
    return space(x, .3, 1.6, 5000), .01


def s_riser(rng):
    d = 2.5
    x = score.riser(d, 1.0, 55, 650)
    return x, d                                                    # ends at the cue time


# ---------------------------------------------------------------- registry


# ================================================================ W05 additions: cartoon / comedy accents
_SEED = [0]          # occurrence variant of the cue being rendered (set by render_sfx)


def bell(f, n, rng, tau=1.0, ratios=(1, 2.0, 2.76, 4.07, 5.4), amps=(1, .5, .35, .2, .1)):
    return modal([f * r for r in ratios], list(amps), [tau, tau * .6, tau * .45, tau * .3, tau * .2], n, rng,
                 strike=.0002, detune=.002)


def s_boing(rng):
    n = .7; t = _t(n)
    f = 150 * (1 + .08 * t / n) * (1 + .35 * np.exp(-t / .18) * np.sin(2 * np.pi * 11 * t))
    x = (chirp(f) + .3 * chirp(2 * f) + .1 * chirp(3.01 * f)) * adsr(n, .003, .25)
    zip_ = chirp(2400 * np.exp(-t / .02) + 300) * adsr(n, .001, .03) * .2
    th = _thump(rng, n, 140, 90, .03, noise_lp=600) * .4
    return space(st(lp(x, 3000) + zip_ + th), .08, .3), 0.0


def s_wind_rush(rng):
    n = 2.6; t = _t(n); u = t / n
    fc = np.where(u < .2, 400 + 1400 * u / .2, 1800 * (600 / 1800) ** ((u - .2) / .8))
    gust = 1 + .35 * lp(rng.standard_normal(len(t)), 4) / .02
    air = tv_bandpass(pink(len(t), rng), fc, 1.6) * gust
    low = lp(brown(len(t), rng), 250)
    e = np.minimum(1, t / .2) ** 1.5 * np.exp(-np.maximum(0, t - .5) / .8)
    x = (nk(air) + .5 * nk(low)) * e
    return np.vstack([x * (1 + .3 * np.sin(2 * np.pi * .7 * t)), np.roll(x, 61) * (1 - .3 * np.sin(2 * np.pi * .7 * t))]), .15


def s_stamp(rng):
    n = .5; t = _t(n)
    th = _thump(rng, n, 170, 80, .04, noise_lp=1200, sweep_tau=.008)
    slap = bp(white(len(t), rng), 700, 5000) * adsr(n, .0003, .012)
    ink = bp(white(len(t), rng), 2500, 8000) * adsr(n, .002, .03) * .15
    return space(st(nk(th) + .7 * nk(slap) + ink), .1, .3), 0.0


def s_sip(rng):
    x = seg(load("sip"), .25, 1.35, fi=.02, fo=.1)
    x = ch(x, lambda c: peq(hp(c, 250), 2500, 3, 1))
    return x, .05


def s_splash(rng):
    x = seg(load("splash"), .95, 3.3, fi=.005, fo=.4)
    x = ch(x, lambda c: hp(c, 60))
    n = 1.2
    plunge = _thump(rng, n, 120, 50, .15, noise_lp=500)
    bub = np.zeros(_N(n))
    for i in range(14):
        tt = .15 + rng.exponential(.25)
        if tt > n - .1: continue
        k = _t(.05); f0 = rng.uniform(400, 1200)
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 2 * k / .05)) / SR) * adsr(.05, .002, .015)
        p = _N(tt); bub[p:p + len(b)] += b[:len(bub) - p] * rng.uniform(.2, .6)
    out = mix_into(2.4, [(0, nk(x), 1), (0, st(nk(plunge)), .6), (0, st(nk(bub), .2, .5), .2)])
    p = int(np.argmax(np.abs(out).sum(0)[:_N(.6)]))
    return out, p / SR


def s_crash(rng):
    """ceiling/roof bursts: splinter + boom + plaster + debris rain."""
    n = 3.0
    sp = st(nk(splinter(rng, .9, 70)), width=.8)
    boom = sub_hit(rng, 2.0, 130, 40, .35)
    th, _ = s_thud_heavy(rng)
    pl, _ = s_plaster(rng)
    x = mix_into(n, [(0, sp, 1.0), (0, st(nk(boom)), .8), (0, th, .7), (.1, pl, .9)])
    return space(x, .18, 1.0, 3000), .01


def s_pigeon_flap(rng):
    x = seg(load("pigeons"), 0, 3.0, fi=.02, fo=.5)
    x = ch(x, lambda c: hp(c, 150))
    return x, .1


def s_ladder_creak(rng):
    a = pitch(seg(load("wood_creak"), 0, .9, fo=.1), 3)
    b = pitch(seg(load("wood_creak"), .05, .8, fo=.1), 5)
    knock = st(_thump(rng, .2, 300, 180, .02, noise_lp=2000))
    x = mix_into(1.5, [(0, a, .9), (.02, knock, .4), (.5, b, .7), (.52, knock, .3)])
    return space(ch(x, lambda c: hp(c, 120)), .1, .35), .02


def s_parachute(rng):
    n = 1.8; t = _t(n)
    rate = 9 + 14 * np.exp(-t / .5)
    flut = .5 + .5 * np.sin(2 * np.pi * np.cumsum(rate) / SR)
    cloth = bp(pink(len(t), rng), 250, 3500) * (.3 + .7 * flut) * np.minimum(1, t / .05) * np.exp(-t / .8)
    whump = _thump(rng, n, 110, 55, .18, noise_lp=400) * (t > 0)
    snap = bp(white(len(t), rng), 600, 4000) * adsr(n, .001, .02)
    x = nk(cloth) + .6 * nk(whump) + .4 * nk(snap)
    return space(st(x, width=.6), .12, .5), 0.0


def s_ding(rng):
    n = 2.2
    x = bell(1760, n, rng, 1.1) + .3 * bell(1760 * 2.01, n, rng, .5)
    x += _thump(rng, n, 900, 700, .004, noise_lp=4000) * .2
    return space(st(x, .1), .15, 1.0, 8000), 0.0


def s_record_scratch(rng):
    x = seg(load("scratch"), .66, 1.3, fi=.002, fo=.08)
    x = ch(x, lambda c: hp(c, 120))
    return x, .02


def s_drumroll(rng, dur=2.7, end=False):
    x = score.snare_roll(dur, .08, .7)
    if end:
        x = mix_into(dur + 1.5, [(0, x, 1), (dur, score.snare(.9), 1.0), (dur, score.kick(.8), 1), (dur, score.crash(.8, .1, 1.5), .9)])
    return space(x, .12, .5), 0.0


def s_end_sting(rng):
    M = score.M
    hit = .16
    x = mix_into(2.2, [
        (0, score.brass([M("A3")], .13, vel=.8, att=.005, rel=.04), 1), (0, score.pizz(M("A3"), .9), .8),
        (hit, score.brass([M("D3"), M("A3"), M("D4"), M("Fs4"), M("A4")], 1.2, vel=1.0, att=.01, rel=.7), 1.2),
        (hit, score.timpani(M("D2"), 1.0), 1), (hit, score.crash(.9, 0, 2.0), .9), (hit, score.kick(.9), .8),
        (hit, score.pizz(M("D2"), 1.0), 1), (hit, score.mallet(M("D6"), .6, "glock"), 1),
        (hit + .05, score.mallet(M("A6"), .4, "glock"), 1)])
    return space(x, .25, 1.4, 5000), hit


def s_crowd_murmur(rng):
    x = seg(load("crowd"), .5, 3.8, fi=.3, fo=.6)
    x = ch(x, lambda c: lp(hp(c, 150), 5000))
    return space(x, .15, .8), .3


def s_squeak(rng):
    x = seg(load("squeak_toy"), .38, .78, fi=.003, fo=.05)
    return pitch(x, 3), .03


def s_grab(rng):
    n = .4; t = _t(n)
    slap = bp(white(len(t), rng), 900, 6000) * adsr(n, .0005, .01)
    th = _thump(rng, n, 220, 140, .025, noise_lp=1500)
    cloth = bp(pink(len(t), rng), 1000, 5000) * np.exp(-((t - .05) / .04) ** 2) * .5
    grit = bp(white(len(t), rng), 2000, 7000) * adsr(n, .01, .05) * .15     # brick grit
    return space(st(nk(slap) + .8 * nk(th) + .4 * nk(cloth) + grit), .1, .3), 0.0


def s_reverse_whoosh(rng):
    w = nk(_whoosh(rng, 1.4))[::-1]
    t = _t(len(w) / SR)
    cym = hp(white(len(t), rng), 3000) * np.exp(-t / .5)
    cym = cym[::-1]
    low = lp(brown(len(t), rng), 200) * (t / t[-1]) ** 3
    x = nk(w) + .5 * nk(cym) + .5 * nk(low)
    x[-_N(.01):] *= np.linspace(1, 0, _N(.01))
    return space(st(x, width=.7), .15, .8), .4


def s_reverse_suction(rng):
    n = 1.3; t = _t(n); u = t / n
    f = 180 * (1100 / 180) ** (u ** 1.4)
    tone = chirp(f) * u ** 1.5 * .5 + chirp(f * 1.5) * u ** 2 * .2
    air = tv_bandpass(pink(len(t), rng), 300 + 5000 * u ** 1.6, 1.2) * u ** 2
    x = nk(tone) * .6 + nk(air)
    x[-_N(.006):] *= np.linspace(1, 0, _N(.006))
    pop = np.zeros(_N(1.5)); pk = _thump(rng, .15, 500, 900, .02, noise_lp=3000)
    out = np.zeros(_N(1.5)); out[:len(x)] += x; out[len(x) - _N(.01):len(x) - _N(.01) + len(pk)] += .6 * nk(pk)
    return space(st(out, width=.6), .15, .7), 0.0


def s_wood_crack(rng):
    n = 2.5
    sp = st(nk(splinter(rng, .7, 60)), width=.7)
    th = _thump(rng, n, 160, 55, .12, noise_lp=800)
    crack = bp(white(_N(n), rng), 1500, 9000) * adsr(n, .0003, .01)
    x = mix_into(n, [(0, sp, 1), (0, st(nk(th)), .9), (0, st(nk(crack)), .6)])
    return space(x, .15, .8, 3000), 0.0


def s_tiny_footsteps(rng):
    out = np.zeros(_N(1.0))
    for i in range(7):
        f = pitch(_footstep(rng, .3), -5) * (.8 if i % 2 else 1)
        p = max(0, _N(i * .11 + rng.uniform(-.008, .008))); m = min(len(f), len(out) - p); out[p:p + m] += f[:m]
    return space(st(lp(out, 7000), .1), .1, .35), 0.0


# ---------------------------------------------------------------- design accents (design.py)
def s_snore(rng):
    n = 2.0; t = _t(n)
    inh = bp(pink(len(t), rng), 200, 1800) * np.clip(t / .9, 0, 1) ** 1.5 * (t < .95)
    rattle = 1 + .8 * np.sin(2 * np.pi * 28 * t)
    inh *= rattle
    k = np.clip((t - 1.05) / .7, 0, 1)
    whistle = np.sin(2 * np.pi * np.cumsum(1700 - 500 * k) / SR) * np.sin(np.pi * k) ** 1.5 * (t > 1.05)
    x = nk(inh) + .35 * whistle
    return space(st(lp(x, 5000)), .12, .4), 0.0


def s_text_slam(rng):
    n = .6; w = nk(_whoosh(rng, .28)) * .6
    th = _thump(rng, n, 180, 70, .05, noise_lp=1500, sweep_tau=.01)
    slap = bp(white(_N(n), rng), 1200, 6000) * adsr(n, .0005, .01) * .5
    x = mix_into(.9, [(0, st(w, width=.5), 1), (.17, st(nk(th) + slap), 1)])
    return space(x, .1, .35), .17


def s_text_pop(rng):
    n = .25; t = _t(n)
    f = 320 + 900 * np.clip(t / .035, 0, 1)
    x = chirp(f) * adsr(n, .001, .03) + bp(white(len(t), rng), 2000, 8000) * adsr(n, .0003, .002) * .3
    return space(st(x, .15), .08, .25), 0.0


def s_swish(rng):
    w = _whoosh(rng, .32)
    t = np.arange(len(w)) / len(w)
    return np.vstack([w * (1.2 - .4 * t), w * (.8 + .4 * t)]), .2


def s_xray_zap(rng):
    n = 1.0; t = _t(n)
    ph = 2 * np.pi * 110 * t
    buzz = np.sign(np.sin(ph)) * .3 + np.sin(3 * ph) * .3
    buzz = bp(buzz, 150, 4000) * (.6 + .4 * (rng.random(len(t)) < .02).astype(float).cumsum() % 2)
    zap = chirp(300 + 2500 * t / n) * .3
    crackle = bp((rng.random(len(t)) < .01) * rng.standard_normal(len(t)), 2000, 9000)
    e = np.minimum(1, t / .02) * np.exp(-t / .5)
    return space(st((nk(buzz) + nk(zap) * .5 + nk(crackle) * .4) * e, width=.5), .1, .3), 0.0


def s_alarm(rng):
    n = 2.0; t = _t(n)
    f = np.where((t * 4).astype(int) % 2 == 0, 880, 660)
    x = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 3000) * np.minimum(1, t / .01) * np.clip((n - t) / .2, 0, 1)
    return space(st(x * .5), .12, .4), 0.0


def s_pump_wheeze(rng):
    n = 2.4; out = np.zeros(_N(n))
    for i in range(3):
        k = _t(.55); u = k / .55
        air = bp(pink(len(k), rng), 700, 4000) * np.sin(np.pi * u) ** 1.5
        sq = np.sin(2 * np.pi * np.cumsum(900 + 500 * u) / SR) * np.sin(np.pi * u) ** 3 * .25
        y = nk(air) + sq
        p = _N(i * .78); out[p:p + len(y)] += y[:len(out) - p]
    return space(st(out, .1), .1, .3), 0.0


def s_lights_out(rng):
    n = 1.4; t = _t(n)
    clk = click(rng, 2400, .006, 500)
    down = chirp(40 + 380 * np.exp(-t / .2)) * adsr(n, .002, .5) * .7
    th = _thump(rng, n, 120, 45, .2, noise_lp=300)
    x = mix_into(n, [(0, st(clk), .8), (.02, st(nk(down)), .6), (.02, st(nk(th)), .6)])
    return space(x, .15, .6), 0.0


def s_glock_up(rng):
    M = score.M
    x = mix_into(1.6, [(i * .07, score.mallet(M(m), .5, "glock", pan=.3 - .2 * i), 1) for i, m in enumerate(["D5", "Fs5", "A5", "D6"])])
    return space(x, .2, .9, 8000), 0.0


def s_cartoon_hit(rng):
    n = .6; t = _t(n)
    wb = np.sin(2 * np.pi * 820 * t) * np.exp(-t / .03) + .4 * np.sin(2 * np.pi * 1890 * t) * np.exp(-t / .015)
    th = _thump(rng, n, 160, 90, .04, noise_lp=900)
    spring = chirp(300 * (1 + .25 * np.sin(2 * np.pi * 14 * t))) * adsr(n, .005, .12) * .3
    return space(st(nk(wb) + .7 * nk(th) + spring), .08, .3), 0.0


def s_xylo_bump(rng):
    M = score.M
    k = _SEED[0] % 3
    a, b = [("G5", "D5"), ("E5", "B4"), ("C5", "G4")][k]
    x = mix_into(.9, [(0, score.xylo(M(a), .7), 1), (.07, score.xylo(M(b), .6), 1)])
    return space(x, .1, .4), 0.0


def s_doorbell(rng):
    n = 2.0
    x = mix_into(n, [(0, st(bell(659.3, 1.4, rng, .9)), 1), (.45, st(bell(523.3, 1.5, rng, 1.0)), 1)])
    return space(x, .2, .6), 0.0


def s_fork_clank(rng):
    n = .9
    m = modal([620, 1450, 2870, 4100], [1, .6, .4, .2], [.25, .15, .1, .06], n, rng, strike=.0003, detune=.004)
    th = _thump(rng, n, 200, 110, .03, noise_lp=1500)
    return space(st(nk(m) + .6 * nk(th), .1), .1, .4), 0.0


def s_pan_flip(rng):
    n = 1.0; t = _t(n)
    sw = np.zeros(len(t)); w = _whoosh(rng, .22); sw[:len(w)] = nk(w) * .5
    slap = _thump(rng, n, 260, 150, .02, noise_lp=2500)
    sizz = bp(white(len(t), rng), 3000, 10000) * (1 + 3 * (rng.random(len(t)) < .004)) * adsr(n, .02, .35) * (t > .2)
    x = sw + mix_into(n, [(.2, st(nk(slap)), .6)])[0] + .35 * nk(sizz)
    return space(st(x, .2), .1, .3), .2


def s_splat(rng):
    n = .8; t = _t(n)
    wet = lp(white(len(t), rng), 2200) * adsr(n, .0008, .04)
    squelch = bp(pink(len(t), rng), 300, 2000) * (.5 + .5 * np.sin(2 * np.pi * (60 - 40 * t) * t)) * adsr(n, .01, .15)
    th = _thump(rng, n, 140, 60, .06, noise_lp=600)
    return space(st(nk(wet) + .6 * nk(squelch) + .8 * nk(th), width=.4), .08, .3), 0.0


def s_bone_grow(rng):
    n = 1.5; out = np.zeros(_N(n))
    for i in range(18):
        tt = i * .075 + rng.uniform(0, .03)
        c = modal([rng.uniform(900, 2500)], [1], [.012], .05, rng, strike=.0002)
        p = _N(tt); out[p:p + len(c)] += c[:len(out) - p] * rng.uniform(.4, 1)
    t = _t(n)
    creak = bp(pink(len(t), rng), 300, 1200) * (.5 + .5 * np.sin(2 * np.pi * (30 + 20 * t) * t)) * np.sin(np.pi * t / n) * .4
    tone = chirp(200 + 300 * t / n) * np.sin(np.pi * t / n) * .15
    return space(st(nk(out) + creak + tone, width=.4), .1, .4), 0.0


def s_rec_beep(rng):
    out = np.zeros(_N(.5)); k = _t(.09)
    b = np.sin(2 * np.pi * 2000 * k) * np.sin(np.pi * k / .09) ** .3
    out[:len(b)] += b; out[_N(.16):_N(.16) + len(b)] += b
    return space(st(out), .05, .2), 0.0


def s_birds_land(rng):
    x = seg(load("birds_a"), 2.0, 4.2, fi=.05, fo=.3)
    flaps = np.zeros(_N(2.2))
    for i in range(6):
        k = _t(.06); f = bp(pink(len(k), rng), 400, 3000) * np.sin(np.pi * k / .06)
        p = _N(.05 + i * .07); flaps[p:p + len(f)] += f
    return mix_into(2.3, [(0, ch(x, lambda c: hp(c, 1500)), 1), (0, st(nk(flaps), .2), .3)]), 0.0


def s_car_lift(rng):
    n = 1.8; t = _t(n)
    groan = modal([95, 210, 330], [1, .6, .3], [.6, .4, .3], n, rng, strike=.002)
    creak = bp(pink(len(t), rng), 500, 2500) * (.5 + .5 * np.sin(2 * np.pi * (18 + 10 * t) * t)) * np.sin(np.pi * t / n) * .5
    springs = chirp(700 * (1 + .1 * np.sin(2 * np.pi * 7 * t))) * adsr(n, .2, .4) * .08
    return space(st(nk(groan) * .6 + creak + springs, width=.4), .12, .5), 0.0


def s_pigeon_coo(rng):
    n = 1.3; out = np.zeros(_N(n))
    for tt, d, f0 in ((0, .25, 360), (.32, .5, 400)):
        k = _t(d); u = k / d
        f = f0 * (1 + .12 * np.sin(np.pi * u))
        y = (np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * u) ** 1.5
        y *= 1 + .4 * np.sin(2 * np.pi * 32 * k)
        p = _N(tt); out[p:p + len(y)] += y
    return space(st(lp(out, 2500), .25), .1, .3), 0.0


def s_gym_clang(rng):
    n = 1.6
    m = modal([380, 1020, 2240, 3450], [1, .7, .45, .25], [.5, .35, .2, .12], n, rng, strike=.0002, detune=.003)
    th = _thump(rng, n, 150, 70, .06, noise_lp=900)
    return space(st(nk(m) + .7 * nk(th), -.1), .15, .6), 0.0


def s_water_drip(rng):
    out = np.zeros(_N(1.6))
    for i, tt in enumerate((0, .35, .55, 1.0)):
        k = _t(.06); f0 = rng.uniform(700, 1400)
        b = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 1.5 * k / .06)) / SR) * adsr(.06, .001, .015)
        p = _N(tt); out[p:p + len(b)] += b * rng.uniform(.5, 1)
    return space(st(out, .2), .15, .5), 0.0


def s_shimmer(rng):
    M = score.M
    n = 2.0; t = _t(n)
    sw = hp(white(len(t), rng), 4000) * (t / n) ** 2
    x = mix_into(n + .8, [(0, st(nk(sw) * .4, width=.8), 1)] +
                 [(.25 + i * .13, score.mallet(M(m), .35, "celesta", pan=(-1) ** i * .4), 1)
                  for i, m in enumerate(["A5", "D6", "E6", "A6", "Cs7", "E7"])])
    return space(x, .25, 1.2, 9000), 0.0


def s_paper_rustle(rng):
    n = .9; t = _t(n)
    env = np.zeros(len(t))
    for i in range(12):
        p = _N(rng.uniform(0, .7)); k = _N(rng.uniform(.01, .05)); env[p:p + k] += rng.uniform(.3, 1)
    env = lp(env, 120)
    x = bp(white(len(t), rng), 1500, 9000) * env
    return space(st(x, .1), .08, .3), 0.0


def s_crowd_cheer_far(rng):
    x = seg(load("crowd"), 1.0, 3.0, fi=.1, fo=.5)
    x = ch(x, lambda c: lp(hp(c, 300), 1800))
    return space(x, .4, 1.2, 1500), .1


SFX = {
    "heartbeat": (lambda r: s_heartbeat(r), "med"),
    "heartbeat_fast": (lambda r: s_heartbeat(r, True), "med"),
    "mattress_creak": (s_mattress, "foley"),
    "wood_creak": (s_wood_creak, "foley"),
    "joint_crack": (s_joint_crack, "foley"),
    "groan": (s_vocal("groan", .85, 2.0, .08), "vocal"),
    "strain": (s_vocal("strain", 1.4, 2.8, .1), "vocal"),
    "bass_hit": (s_bass_hit, "hit"),
    "whoosh": (lambda r: s_whoosh(r), "med"),
    "whoosh_big": (lambda r: s_whoosh(r, True), "hit"),
    "thud_heavy": (s_thud_heavy, "hit"),
    "body_fall": (s_body_fall, "hit"),
    "floor_break": (s_floor_break, "big"),
    "plaster_fall": (s_plaster, "foley"),
    "drop_plop": (s_drop_plop, "med"),
    "plate_crack": (s_plate_crack, "med"),
    "water_pour_heavy": (s_water_pour, "foley"),
    "gulp": (s_gulp, "foley"),
    "cough": (s_vocal("cough", 0.0, .95, .02), "vocal"),
    "chalk": (s_chalk, "foley"),
    "ui_blip": (s_ui_blip, "soft"),
    "counter_click": (s_counter_click, "soft"),
    "rocket_rumble": (s_rocket, "hit"),
    "sigh": (s_vocal("sigh", 0.0, 2.0, .05), "vocal"),
    "clock_tick_fast": (s_clock_tick_fast, "soft"),
    "metal_ping": (s_metal_ping, "foley"),
    "dial_click": (s_dial_click, "foley"),
    "dial_spin": (s_dial_spin, "foley"),
    "centrifuge_down": (s_centrifuge_down, "med"),
    "bonk": (s_bonk, "hit"),
    "door_open": (s_door, "foley"),
    "crawl_scrape": (s_crawl_scrape, "foley"),
    "footsteps_light": (s_footsteps, "foley"),
    "sting_brass": (s_sting_brass, "hit"),
    "riser": (s_riser, "med"),
    "impact_boom": (s_impact_boom, "big"),
    "tinnitus": (s_tinnitus, "soft"),
    "gasp": (s_vocal("gasp", .12, .9, .2), "vocal"),
    "pizza_box": (s_pizza_box, "foley"),
    "swoosh_up": (s_swoosh_up, "med"),
    "sparkle": (s_sparkle, "soft"),
}
LEVEL = {"big": 2, "hit": 1, "med": -6, "vocal": -8, "foley": -13, "soft": -17}
SYNTHETIC = {"bass_hit", "whoosh", "whoosh_big", "thud_heavy", "body_fall", "drop_plop", "plate_crack", "ui_blip",
             "counter_click", "rocket_rumble", "clock_tick_fast", "metal_ping", "dial_click", "dial_spin",
             "centrifuge_down", "bonk", "crawl_scrape", "footsteps_light", "sting_brass", "riser", "impact_boom",
             "tinnitus", "swoosh_up", "sparkle"}


SFX.update({
    # W05 shot cues
    "boing": (s_boing, "med"), "wind_rush": (s_wind_rush, "hit"), "stamp": (s_stamp, "med"),
    "sip": (s_sip, "foley"), "splash": (s_splash, "hit"), "crash": (s_crash, "big"),
    "pigeon_flap": (s_pigeon_flap, "med"), "ladder_creak": (s_ladder_creak, "foley"),
    "parachute_flutter": (s_parachute, "med"), "ding": (s_ding, "med"), "record_scratch": (s_record_scratch, "hit"),
    "drumroll": (lambda r: s_drumroll(r, 2.7), "med"), "drumroll_short": (lambda r: s_drumroll(r, .85, True), "med"),
    "end_sting": (s_end_sting, "hit"), "crowd_murmur": (s_crowd_murmur, "foley"), "squeak": (s_squeak, "med"),
    "grab": (s_grab, "foley"), "reverse_whoosh": (s_reverse_whoosh, "hit"), "reverse_suction": (s_reverse_suction, "med"),
    "wood_crack": (s_wood_crack, "big"), "tiny_footsteps": (s_tiny_footsteps, "foley"),
    # W05 design accents (design.py)
    "snore": (s_snore, "vocal"), "text_slam": (s_text_slam, "med"), "text_pop": (s_text_pop, "soft"),
    "swish": (s_swish, "med"), "xray_zap": (s_xray_zap, "med"), "alarm": (s_alarm, "soft"),
    "pump_wheeze": (s_pump_wheeze, "foley"), "lights_out": (s_lights_out, "med"), "glock_up": (s_glock_up, "soft"),
    "cartoon_hit": (s_cartoon_hit, "med"), "xylo_bump": (s_xylo_bump, "med"), "doorbell": (s_doorbell, "med"),
    "fork_clank": (s_fork_clank, "foley"), "pan_flip": (s_pan_flip, "foley"), "splat": (s_splat, "med"),
    "bone_grow": (s_bone_grow, "foley"), "rec_beep": (s_rec_beep, "soft"), "birds_land": (s_birds_land, "soft"),
    "car_lift": (s_car_lift, "foley"), "pigeon_coo": (s_pigeon_coo, "soft"), "gym_clang": (s_gym_clang, "med"),
    "water_drip": (s_water_drip, "soft"), "shimmer": (s_shimmer, "soft"), "paper_rustle": (s_paper_rustle, "foley"),
    "crowd_cheer_far": (s_crowd_cheer_far, "soft"),
})
SYNTHETIC |= {"boing", "wind_rush", "stamp", "crash", "parachute_flutter", "ding", "drumroll", "drumroll_short",
              "end_sting", "grab", "reverse_whoosh", "reverse_suction", "wood_crack", "tiny_footsteps", "snore",
              "text_slam", "text_pop", "swish", "xray_zap", "alarm", "pump_wheeze", "lights_out", "glock_up",
              "cartoon_hit", "xylo_bump", "doorbell", "fork_clank", "pan_flip", "splat", "bone_grow", "rec_beep",
              "car_lift", "pigeon_coo", "gym_clang", "water_drip", "shimmer", "paper_rustle"}
SAMPLED = {"sip": "sip", "splash": "splash", "pigeon_flap": "pigeons", "ladder_creak": "wood_creak",
           "record_scratch": "scratch", "crowd_murmur": "crowd", "squeak": "squeak_toy", "birds_land": "birds_a",
           "crowd_cheer_far": "crowd"}


def render_sfx(name, ref_lufs, seed=0):
    """-> ((2,n) clip, sync seconds), max momentary loudness = ref_lufs + LEVEL[class]."""
    fn, cls = SFX[name]
    rng = np.random.default_rng((zlib.crc32(name.encode()) + 7919 * seed) & 0xFFFFFFFF)
    _SEED[0] = seed
    x, sync = fn(rng)
    x = np.asarray(x, float)
    if x.ndim == 1: x = st(x)
    x = ch(x, lambda c: hp(c, 25))
    x -= x.mean(axis=1, keepdims=True)
    x = fade_tail(x, .02)
    k = min(x.shape[1] // 4, _N(.001)); x[:, :k] *= np.linspace(0, 1, k)
    mm = momentary_max_lufs(x.mean(0)) + 10 * np.log10(2)        # stereo: L+R power ~ 2x mid power
    x *= 10 ** ((ref_lufs + LEVEL[cls] - mm) / 20)
    cap = 10 ** (min(-1.0, ref_lufs + LEVEL[cls] + 14) / 20)       # crest limit: short clicks stay in their class
    pk = np.max(np.abs(x))
    if pk > cap: x *= cap / pk
    return x, sync


# ---------------------------------------------------------------- ambience beds (one generator per location kind)
def _loop(x, N, xf=1.0):
    """loop a (2,k) clip with equal-power crossfades to length N."""
    k = x.shape[1]; f = _N(xf); out = np.zeros((2, N)); p = 0
    w = np.sin(.5 * np.pi * np.arange(f) / f)
    while p < N:
        y = x.copy(); y[:, :f] *= w; y[:, -f:] *= w[::-1]
        m = min(k, N - p); out[:, p:p + m] += y[:, :m]; p += k - f
    return out


def _clip(name, a, b, N, f=None, xf=1.0):
    x = load(name)[:, _N(a):_N(b)]
    if f: x = ch(x, f)
    return _loop(nk(x), N, xf)


def room_tone(N, rng, lpf=180):
    return st(lp(brown(N, rng), lpf) * .5 + lp(pink(N, rng), 1500) * .08, width=.5)


def crickets(N, rng, count=4):
    t = np.arange(N) / SR; out = np.zeros((2, N))
    for c in range(count):
        f = rng.uniform(4200, 5200); period = rng.uniform(.45, .9); ph0 = rng.uniform(0, period)
        pulses = (np.mod(t + ph0, period) < .12) * (.5 + .5 * np.sin(2 * np.pi * 32 * t)) ** 2
        y = np.sin(2 * np.pi * f * t) * lp(pulses, 300) * rng.uniform(.4, 1)
        out += st(y, rng.uniform(-.8, .8))
    return out


def wind(N, rng, lo=150, hi=1200, gust_rate=.25, whistle=.0):
    t = np.arange(N) / SR
    g = lp(rng.standard_normal(N), gust_rate); g = 1 + .6 * g / (np.std(g) + 1e-9)
    w = bp(pink(N, rng), lo, hi) * np.clip(g, .2, 3)
    out = st(w, width=.8)
    if whistle:
        fc = 900 + 300 * np.sin(2 * np.pi * .05 * t)
        out += st(tv_bandpass(pink(N, rng), fc, .15) * np.clip(g - .8, 0, 2) * whistle, .3)
    return out


def clock_ticks(N, rng, rate=1.0):
    out = np.zeros(N); c = click(rng, 3000, .003, 1200) * .5
    for i in range(int(N / SR * rate)):
        p = _N(i / rate); out[p:p + len(c)] += c[:N - p] * (1 if i % 2 else .7)
    return st(lp(out, 6000), .4)


def body_bed(N, rng):
    t = np.arange(N) / SR
    pulse = np.mod(t, .8) / .8
    swell = np.exp(-pulse / .18) + .6 * np.exp(-np.maximum(0, pulse - .2) / .12) * (pulse > .2)
    flow = bp(pink(N, rng), 80, 500) * (.4 + .6 * lp(swell, 20))
    lub = lp(np.sin(2 * np.pi * 50 * t) * (np.exp(-pulse / .05) + .7 * np.exp(-np.maximum(0, pulse - .2) / .05) * (pulse > .2)), 150)
    gurgle = bp((rng.random(N) < .0006) * rng.standard_normal(N), 300, 1500) * 3
    return st(nk(flow) + .5 * nk(lub) + .1 * gurgle, width=.6)


def amb_kind(kind, N, rng):
    near_city = lambda: _clip("street", 5, 65, N, lambda c: lp(c, 450), 2.0)
    birds = lambda name="birds_a", lpf=None: _clip(name, 0, 13.8 if name == "birds_a" else 20.5, N,
                                                   (lambda c: lp(hp(c, 1200), lpf)) if lpf else (lambda c: hp(c, 1200)), 1.5)
    if kind == "bed_night": return room_tone(N, rng) + .15 * crickets(N, rng) + .06 * near_city()
    if kind == "town_night": return .6 * crickets(N, rng, 7) + .2 * wind(N, rng) + .3 * near_city()
    if kind in ("bed_day", "bed_golden"): return room_tone(N, rng) + .08 * birds(lpf=4000) + .05 * near_city()
    if kind == "house": return room_tone(N, rng, 220) + .05 * birds(lpf=3000) + .05 * clock_ticks(N, rng)
    if kind == "kitchen":
        fr = _clip("fridge", .2, 8.8, N, lambda c: hp(c, 60), 1.0)
        sz = bp(white(N, rng), 3000, 10000) * (1 + 4 * (rng.random(N) < .003)) * .02
        return room_tone(N, rng) + .35 * fr + .12 * clock_ticks(N, rng) + st(sz, .3) + .04 * birds(lpf=3500)
    if kind == "porch": return .5 * _clip("street", 12, 98, N, lambda c: lp(hp(c, 60), 2500), 2.0) + .25 * birds() + .1 * wind(N, rng)
    if kind == "street":
        return _clip("street", 12, 98, N, lambda c: hp(c, 50), 2.0) + .22 * birds("birds_b") + .15 * birds() + .05 * wind(N, rng)
    if kind == "yard": return .45 * birds() + .35 * birds("birds_b") + .25 * wind(N, rng, 200, 2000, .3) + .1 * near_city()
    if kind == "park":
        lap = bp(pink(N, rng), 300, 1500) * (1 + lp(rng.standard_normal(N), 2) * 20) * .3
        return .4 * birds("birds_b") + .3 * birds() + .2 * wind(N, rng, 200, 2000, .3) + .2 * near_city() + st(lap * .15, -.4)
    if kind == "town_golden": return .6 * wind(N, rng, 150, 1500, .3, .4) + .2 * birds(lpf=5000) + .3 * near_city()
    if kind == "sky":
        gust = _clip("wind_gust", .9, 4.5, N, lambda c: hp(c, 80), 1.0)
        return wind(N, rng, 200, 2500, .6, .8) + .5 * gust
    if kind == "rooftop":
        gust = _clip("wind_gust2", .3, 5.0, N, lambda c: hp(c, 100), 1.2)
        return (.55 * wind(N, rng, 150, 1400, .2, .5) + .35 * gust + .25 * near_city() + .15 * birds(lpf=5000)
                + .2 * _clip("pigeons", .2, 2.9, N, lambda c: lp(hp(c, 300), 3000), 1.0) * .3)
    if kind == "body": return body_bed(N, rng)
    return np.zeros((2, N))


AMB_LEVEL = {"bed_night": -32, "town_night": -27, "bed_day": -31, "bed_golden": -31, "house": -32, "kitchen": -29,
             "porch": -27, "street": -25, "yard": -26, "park": -25, "town_golden": -25, "sky": -19, "rooftop": -25,
             "body": -28, "mg": None}
AMB = set(AMB_LEVEL)


def ambience(N, sets, ref_lufs, lufs_integrated, xfade=.25):
    """sets: [(t0, t1, kind)] -> dict kind -> (2,N) masked bed, levels relative to ref_lufs (AMB_LEVEL)."""
    t = np.arange(N) / SR
    out = {}
    for kind in sorted({s for _, _, s in sets}):
        rel = AMB_LEVEL.get(kind)
        if rel is None: continue
        mask = np.zeros(N)
        for a, b, s in sets:
            if s != kind: continue
            m = np.clip(np.minimum((t - a) / xfade + .5, (b - t) / xfade + .5), 0, 1)
            mask = np.maximum(mask, m)
        if not mask.any(): continue
        rng = np.random.default_rng(zlib.crc32(kind.encode()))
        lo = max(0, int(np.nonzero(mask)[0][0]) - _N(1)); hi = min(N, int(np.nonzero(mask)[0][-1]) + _N(1))
        bed = amb_kind(kind, hi - lo, rng)
        bed *= 10 ** ((ref_lufs + rel - lufs_integrated(bed[:, :min(bed.shape[1], _N(30))])) / 20)
        full = np.zeros((2, N)); full[:, lo:hi] = bed
        out[kind] = full * np.sin(.5 * np.pi * mask)[None, :]
    return out


# ================================================================ W06 "Shrink" additions (video 04)
# Cartoon / creature / household foley for the shrinking episode. All synthesised (no new samples).
# Sync = main transient unless noted: shrink_whoomp = the low "whoomp" peak (.10 s in), sneeze = the CHOO blast
# (after a ~.55 s inhale), van_door = the clunk, tape_zip = start of the rip, hf_whine/van_engine/kibble_pour/
# skitter/chatter/sizzle/purr/gloop start at t.
def _formant_voice(rng, n, f0, formants, breath=.15, rough=0.0):
    """buzz source (f0 array) through parallel formant resonators -> mono."""
    t = np.arange(len(f0)) / SR
    ph = 2 * np.pi * np.cumsum(f0) / SR
    src = sum(np.sin(k * ph) / k for k in range(1, 40) if True) * 1.0
    src = src + breath * white(len(t), rng) + rough * lp(white(len(t), rng), 300) * np.sin(ph)
    y = sum(a * bp(src, f * .85, f * 1.15) for f, a in formants)
    return y


def s_shrink_whoomp(rng):
    n = 1.4; t = _t(n)
    f = 40 + 260 * np.exp(-t / .09)
    body = np.tanh(2.2 * chirp(f) * adsr(n, .02, .28))
    air = _whoosh(rng, .5)[::-1]
    air = np.pad(nk(air), (0, _N(n) - len(air)))
    air = np.roll(air, -_N(.32))                                          # reverse air ends on the whoomp
    air[_N(n) - _N(.32):] = 0
    f2 = 1800 * np.exp(-t / .12) + 500
    zip_ = chirp(f2) * adsr(n, .005, .08) * .15
    sp = np.zeros(_N(n))
    for i in range(10):
        tt = .12 + rng.uniform(0, .7); k = _t(.25)
        b = np.sin(2 * np.pi * rng.uniform(3000, 7000) * k) * np.exp(-k / .06)
        p = _N(tt); m = min(len(b), len(sp) - p); sp[p:p + m] += b[:m] * rng.uniform(.1, .3)
    x = mix_into(n, [(0, st(nk(body)), 1), (0, st(air, width=.6), .35), (0, st(zip_), 1), (0, st(sp, .2, .6), .25)])
    return space(x, .2, .8), .10


def s_gong_low(rng):
    n = 3.5
    x = bell(98, n, rng, 2.2, ratios=(1, 1.48, 2.02, 2.71, 3.6), amps=(1, .6, .4, .25, .12))
    x = nk(x) + .3 * nk(_thump(rng, n, 120, 70, .08, noise_lp=500))
    return space(st(x), .25, 1.6, 3000), 0.0


def s_toaster_pop(rng):
    n = .9; t = _t(n)
    clack = modal([1450, 2380, 3900], [1, .6, .3], [.05, .03, .02], n, rng, strike=.0003)
    f = 380 * (1 + .25 * np.exp(-t / .12) * np.sin(2 * np.pi * 14 * t))
    spring = chirp(f) * adsr(n, .002, .18) * .5
    x = nk(clack) + .6 * nk(spring)
    return space(st(x, .1), .1, .4), 0.0


def s_squash(rng):
    n = .6; t = _t(n)
    th = _thump(rng, n, 150, 60, .05, noise_lp=700)
    f = 700 * np.exp(-t / .1) + 180
    sq = chirp(f) * adsr(n, .004, .09) * (1 + .4 * np.sin(2 * np.pi * 35 * t))
    x = nk(th) + .45 * nk(lp(sq, 2500))
    return space(st(x), .08, .3), 0.0


def s_meow(rng):
    n = .85; t = _t(n); u = t / n
    f0 = 420 + 260 * np.sin(np.pi * np.clip(u * 1.2, 0, 1)) ** 1.5 - 80 * u
    fa = np.interp(u, [0, .25, .6, 1], [500, 1100, 900, 600])
    y = _formant_voice(rng, n, f0, [(1000, 1.0), (2600, .5), (3800, .2)], breath=.1)
    y += .8 * tv_bandpass(y, fa, .8)
    y = y * np.sin(np.pi * np.clip(u, 0, 1)) ** .6
    return space(st(lp(nk(y), 6000)), .1, .4), .08


def s_cat_hiss(rng):
    n = 1.1; t = _t(n)
    h = bp(white(len(t), rng), 2200, 9000) * np.minimum(1, t / .03) * np.exp(-np.maximum(0, t - .35) / .25)
    h *= 1 + .25 * np.sin(2 * np.pi * 23 * t)
    spit = bp(white(len(t), rng), 800, 5000) * adsr(n, .001, .015)
    return space(st(nk(h) + .5 * nk(spit), width=.3), .08, .3), .02


def s_purr(rng):
    n = 2.2; t = _t(n)
    am = np.clip(np.sin(2 * np.pi * 24 * t), 0, 1) ** 2
    y = bp(pink(len(t), rng), 60, 600) * am * np.sin(np.pi * t / n) ** .5
    return space(st(nk(y)), .05, .3), 0.0


def s_bark(rng, big=False):
    n = .55; t = _t(n); u = t / n
    f0 = 380 * np.exp(-t / .25) + 160
    y = _formant_voice(rng, n, f0, [(650, 1), (1300, .6), (2700, .3)], breath=.6, rough=.5)
    y = nk(y) * adsr(n, .006, .09)
    y = np.tanh(2 * y)
    if big:
        y = pitch(y, -6)
        b = _thump(rng, len(y) / SR, 110, 45, .18, noise_lp=300)
        y = nk(y) + .7 * nk(b)
        return space(st(y, width=.3), .3, 1.1, 3000), .01
    return space(st(y), .1, .4), .01


def s_growl(rng):
    n = 1.4; t = _t(n)
    f0 = 85 + 10 * np.sin(2 * np.pi * 3 * t)
    y = _formant_voice(rng, n, f0, [(500, 1), (1100, .5)], breath=.8, rough=1.0) * np.sin(np.pi * t / n) ** .5
    return space(st(nk(pitch(y, -3)[:_N(n)])), .15, .6), 0.0


def s_sniff_big(rng):
    """giant dog sniff (2 quick inhales, pitched down): the world is huge."""
    n = .7; out = np.zeros(_N(n))
    for k, t0 in enumerate((0, .2)):
        d = .16; tt = _t(d)
        s = tv_bandpass(white(len(tt), rng), 900 + 1500 * tt / d, 1.5) * np.sin(np.pi * tt / d) ** 1.5
        p = _N(t0); out[p:p + len(s)] += s * (1 if k else .8)
    low = lp(brown(len(out), rng), 180) * np.sin(np.pi * np.clip(np.arange(len(out)) / SR / .4, 0, 1))
    x = nk(out) + .6 * nk(low)
    return space(st(x, width=.5), .15, .6), 0.0


def s_grass_land(rng):
    n = 1.2; t = _t(n)
    th = _thump(rng, n, 120, 55, .09, noise_lp=450)
    rust = bp(pink(len(t), rng), 1200, 7000) * np.exp(-t / .25) * (1 + 2 * (rng.random(len(t)) < .002))
    x = nk(th) + .35 * nk(rust)
    return space(st(x, width=.5), .1, .4), 0.0


def s_crunch(rng):
    n = .5; out = np.zeros(_N(n))
    for i in range(18):
        tt = rng.exponential(.06)
        if tt > n - .05: continue
        k = _t(.02); b = bp(white(len(k), rng), 1500, 9000) * np.exp(-k / .003)
        p = _N(tt); out[p:p + len(b)] += b * rng.uniform(.3, 1)
    body = _thump(rng, n, 260, 150, .03, noise_lp=1500)
    return space(st(nk(out) + .5 * nk(body)), .06, .25), 0.0


def s_kibble_pour(rng):
    """kibble avalanche from Zed's POV: big hard chunks + rumble, ~1.6 s."""
    n = 1.9; out = np.zeros(_N(n)); rate = 60
    for i in range(int(rate * 1.6)):
        tt = rng.uniform(0, 1.6) ** 1.3
        k = _t(.06); f = rng.uniform(500, 2500)
        b = (np.sin(2 * np.pi * f * k) * np.exp(-k / .012) + bp(white(len(k), rng), 1500, 7000) * np.exp(-k / .003))
        p = _N(tt); out[p:p + len(b)] += b * rng.uniform(.2, 1)
    t = _t(n)
    rum = lp(brown(len(t), rng), 160) * np.exp(-np.maximum(0, t - .4) / .5)
    return space(st(nk(out), width=.7) + st(nk(rum)) * .6, .12, .5), 0.0


def s_skitter(rng):
    n = 1.3; out = np.zeros((2, _N(n)))
    tt = 0.0
    while tt < 1.1:
        k = _t(.015); b = bp(white(len(k), rng), 2500, 9000) * np.exp(-k / .0015)
        p = _N(tt); pan = np.sin(tt * 5)
        out[:, p:p + len(b)] += st(b * rng.uniform(.4, 1), pan)
        tt += rng.uniform(.012, .045)
    return space(out, .1, .3), 0.0


def s_hf_whine(rng):
    """the 15 kHz scream: thin high whine (13.5 -> 15 kHz, warble), 1.8 s. Mostly felt on phone speakers."""
    n = 1.8; t = _t(n)
    f = 13500 + 1500 * np.clip(t / .3, 0, 1) + 250 * np.sin(2 * np.pi * 7 * t)
    y = chirp(f) * np.minimum(1, t / .05) * np.clip((n - t) / .3, 0, 1)
    y += .25 * chirp(f / 2) * np.minimum(1, t / .05) * np.clip((n - t) / .3, 0, 1) * np.exp(-t / .3)   # audible onset
    return st(y, width=.2), 0.0


def s_ear_perk(rng):
    n = .6; t = _t(n)
    a = bp(pink(len(t), rng), 700, 4000) * np.exp(-((t - .03) / .02) ** 2)
    b = bp(pink(len(t), rng), 900, 5000) * np.exp(-((t - .13) / .02) ** 2)
    f = 900 + 700 * np.clip((t - .13) / .1, 0, 1)
    bl = chirp(f) * (t > .13) * np.exp(-np.maximum(0, t - .13) / .12) * .3
    return space(st(nk(a) + nk(b) + bl), .1, .4), .03


def s_boop(rng):
    n = .5; t = _t(n)
    f = 330 + 420 * np.exp(-t / .04)
    y = (chirp(f) + .25 * chirp(2 * f)) * adsr(n, .002, .12)
    th = _thump(rng, n, 200, 120, .02, noise_lp=1000) * .4
    return space(st(lp(y, 4000) + th), .1, .3), 0.0


def s_sneeze(rng):
    pre = 6 / 30; n = 1.5; t = _t(n)            # builder: 6 f inhale shot before the blast -> short "hhh-"
    inh = bp(white(len(t), rng), 500, 2500) * np.clip(t / pre, 0, 1) ** 1.5 * (t < pre) * 1.0
    u = np.maximum(0, t - pre)
    blast = bp(white(len(t), rng), 300, 6000) * (t >= pre) * np.exp(-u / .2) * (1 + 1.5 * np.exp(-u / .02))
    f0 = 260 * np.exp(-u / .3) + 120
    voice = _formant_voice(rng, n, f0, [(500, 1), (1500, .4)], breath=.3) * (t >= pre) * np.exp(-u / .12)
    boom = _thump(rng, n, 90, 40, .25, noise_lp=300) * 0
    b = np.zeros(_N(n)); bb = _thump(rng, n - pre, 90, 40, .25, noise_lp=300); b[_N(pre):_N(pre) + len(bb)] = bb[:_N(n) - _N(pre)]
    x = .45 * nk(inh) + nk(blast) + .4 * nk(voice) + .8 * nk(b) + boom
    return space(st(x, width=.6), .2, .8), pre


def s_flap_swing(rng):
    n = 1.2; out = np.zeros(_N(n))
    for k, (tt, a) in enumerate([(0, 1), (.22, .6), (.38, .35), (.5, .2), (.58, .1)]):
        c = modal([420, 980, 1900], [1, .5, .25], [.04, .025, .015], .15, rng, strike=.0005)
        p = _N(tt); out[p:p + len(c)] += nk(c) * a
    sw = bp(pink(_N(n), rng), 300, 2000) * np.exp(-_t(n) / .2) * .3
    return space(st(out + sw), .1, .35), 0.0


def s_tape_zip(rng):
    n = .55; t = _t(n)
    am = .5 + .5 * np.sign(np.sin(2 * np.pi * np.cumsum(60 + 140 * t / n) / SR))
    y = tv_bandpass(white(len(t), rng), 1500 + 2500 * t / n, 1.2) * am * np.minimum(1, t / .01) * np.clip((n - t) / .05, 0, 1)
    slap = _thump(rng, .2, 300, 180, .02, noise_lp=2500)
    x = mix_into(.75, [(0, st(nk(y), width=.3), 1), (n - .02, st(nk(slap)), .5)])
    return space(x, .08, .3), 0.0


def s_van_door(rng):
    roll = .5; n = 1.4; t = _t(n)
    r = bp(pink(len(t), rng), 200, 2000) * (t < roll) * np.sin(np.pi * np.clip(t / roll, 0, 1)) * (1 + .3 * np.sin(2 * np.pi * 30 * t))
    cl = np.zeros(len(t)); c = modal([95, 170, 410, 900], [1, .7, .4, .2], [.2, .12, .06, .03], 1.0, rng, strike=.001)
    cl[_N(roll):_N(roll) + len(c)] = c[:len(t) - _N(roll)]
    th = np.zeros(len(t)); tt = _thump(rng, .6, 140, 60, .05, noise_lp=800); th[_N(roll):_N(roll) + len(tt)] = tt
    x = .4 * nk(r) + nk(cl) + .7 * nk(th)
    return space(st(x, .2), .12, .5), roll


def s_van_engine(rng):
    """crank, idle, pull away (~4.5 s, stays low)."""
    n = 4.6; t = _t(n)
    rpm = np.interp(t, [0, .5, .7, 1.6, 2.0, 3.5, 4.6], [8, 9, 25, 14, 14, 38, 30])     # firing Hz
    ph = 2 * np.pi * np.cumsum(rpm) / SR
    eng = sum(np.sin(k * ph) / k for k in range(1, 12)) + .4 * lp(brown(len(t), rng), 300)
    eng = lp(eng, 900) * np.interp(t, [0, .5, .7, 2, 3.5, 4.6], [.3, .3, 1, .8, 1, .0])
    crank = bp(white(len(t), rng), 300, 2500) * (t < .6) * (.5 + .5 * np.sign(np.sin(2 * np.pi * 9 * t))) * .4
    x = st(nk(eng)) + st(nk(crank), .1) * .4
    pan = np.clip((t - 2.8) / 1.8, 0, 1)
    x[0] *= 1 - .5 * pan; x[1] *= 1 + .2 * pan
    return space(x, .1, .5), 0.0


def s_knock(rng):
    n = .7; out = np.zeros(_N(n))
    for tt in (0, .16, .3):
        c = modal([1900, 3100, 4600], [1, .5, .3], [.03, .02, .012], .12, rng, strike=.0004)
        k = _thump(rng, .12, 300, 200, .012, noise_lp=2000)
        p = _N(tt); out[p:p + len(c)] += nk(c) * .6 + nk(k)
    return space(st(out), .1, .35), 0.0


def s_gloop(rng):
    n = .9; t = _t(n)
    f = 90 + 220 * np.clip(t / .25, 0, 1) ** .7
    y = chirp(f) * adsr(n, .01, .2) * (1 + .3 * np.sin(2 * np.pi * 18 * t))
    bub = np.zeros(len(t))
    for i in range(6):
        tt = rng.uniform(.05, .6); k = _t(.06); fb = rng.uniform(250, 700)
        b = np.sin(2 * np.pi * np.cumsum(fb * (1 + 3 * k / .06)) / SR) * np.exp(-k / .02)
        p = _N(tt); bub[p:p + len(b)] += b * rng.uniform(.3, .7)
    return space(st(lp(nk(y), 1500) + .3 * bub, width=.3), .12, .45), 0.02


def s_squelch(rng):
    n = .7; t = _t(n)
    f = 200 + 600 * (t / n) ** .5
    y = tv_bandpass(white(len(t), rng), f, .7) * np.sin(np.pi * t / n) * (1 + .6 * np.sin(2 * np.pi * 26 * t))
    return space(st(nk(y)), .08, .3), .1


def s_chatter(rng):
    n = 1.0; out = np.zeros(_N(n)); tt = 0
    while tt < .9:
        c = modal([2300, 3800], [1, .5], [.006, .004], .03, rng, strike=.0002)
        p = _N(tt); out[p:p + len(c)] += nk(c) * rng.uniform(.5, 1); tt += 1 / 19
    return space(st(out), .05, .2), 0.0


def s_ant_chitter(rng):
    n = 1.4; out = np.zeros((2, _N(n)))
    for i in range(22):
        tt = rng.uniform(0, 1.2); k = _t(.04); f = rng.uniform(3500, 6500)
        b = np.sin(2 * np.pi * f * k * (1 + .3 * k / .04)) * np.exp(-k / .008)
        p = _N(tt); out[:, p:p + len(b)] += st(b * rng.uniform(.3, 1), rng.uniform(-.7, .7))
    return space(out, .08, .3), 0.0


def s_sizzle(rng):
    n = 2.5; t = _t(n)
    y = bp(white(len(t), rng), 3000, 11000) * (.5 + (rng.random(len(t)) < .004) * 3) * np.minimum(1, t / .3) * np.clip((n - t) / .6, 0, 1)
    return st(lp(y, 9000), width=.5), 0.0


def s_sponge(rng):
    n = .7; t = _t(n)
    y = bp(pink(len(t), rng), 500, 4000) * np.sin(np.pi * t / n) ** 2 * (1 + .5 * np.sin(2 * np.pi * 40 * t))
    w = t / n
    return np.vstack([y * (1.2 - .4 * w), y * (.8 + .4 * w)]) / (np.max(np.abs(y)) + 1e-9), .3


def s_cushion(rng):
    n = .8; t = _t(n)
    th = _thump(rng, n, 100, 50, .1, noise_lp=350)
    fab = bp(pink(len(t), rng), 300, 2500) * np.exp(-t / .12)
    return space(st(nk(th) + .3 * nk(fab)), .1, .4), 0.0


def s_slide_whistle(rng, up=True):
    n = .7; t = _t(n); u = t / n
    f = 600 * (2.4 if up else 1 / 2.4) ** (u ** .8)
    y = chirp(f * (1 + .01 * np.sin(2 * np.pi * 6 * t))) * np.sin(np.pi * np.clip(u, 0, 1)) ** .5
    y += .03 * bp(white(len(t), rng), 1000, 4000)
    return space(st(lp(y, 5000)), .12, .4), 0.0


def s_whistle(rng):
    n = .9; t = _t(n)
    f = np.where(t < .3, 1400 + 1400 * t / .3, 2600 - 1700 * np.clip((t - .38) / .45, 0, 1))
    e = np.where(t < .3, np.clip(np.sin(np.pi * t / .3), 0, 1) ** .5, np.where(t < .38, 0, np.clip(np.sin(np.pi * np.clip((t - .38) / .5, 0, 1)), 0, 1) ** .5))
    return space(st(chirp(f) * e + .02 * white(len(t), rng) * e), .15, .5), 0.0


def s_gulp_cartoon(rng):
    n = .4; t = _t(n)
    y = chirp(300 * np.exp(-t / .1) + 120) * adsr(n, .005, .06)
    return space(st(nk(lp(y, 2000))), .05, .2), 0.0


SFX.update({
    "shrink_whoomp": (s_shrink_whoomp, "hit"), "gong_low": (s_gong_low, "med"), "toaster_pop": (s_toaster_pop, "med"),
    "squash": (s_squash, "med"), "meow": (s_meow, "vocal"), "cat_hiss": (s_cat_hiss, "med"), "purr": (s_purr, "foley"),
    "bark": (s_bark, "med"), "bark_big": (lambda r: s_bark(r, True), "hit"), "growl": (s_growl, "med"),
    "sniff_big": (s_sniff_big, "med"), "grass_land": (s_grass_land, "med"), "crunch": (s_crunch, "med"),
    "kibble_pour": (s_kibble_pour, "med"), "skitter": (s_skitter, "foley"), "hf_whine": (s_hf_whine, "med"),
    "ear_perk": (s_ear_perk, "soft"), "boop": (s_boop, "med"), "sneeze": (s_sneeze, "hit"),
    "flap_swing": (s_flap_swing, "med"), "tape_zip": (s_tape_zip, "med"), "van_door": (s_van_door, "med"),
    "van_engine": (s_van_engine, "med"), "knock": (s_knock, "med"), "gloop": (s_gloop, "med"),
    "squelch": (s_squelch, "foley"), "chatter": (s_chatter, "foley"), "ant_chitter": (s_ant_chitter, "soft"),
    "sizzle": (s_sizzle, "foley"), "sponge": (s_sponge, "foley"), "cushion": (s_cushion, "med"),
    "slide_up": (lambda r: s_slide_whistle(r, True), "med"), "slide_down": (lambda r: s_slide_whistle(r, False), "med"),
    "whistle": (s_whistle, "med"), "gulp_cartoon": (s_gulp_cartoon, "foley"),
})
SYNTHETIC |= {"shrink_whoomp", "gong_low", "toaster_pop", "squash", "meow", "cat_hiss", "purr", "bark", "bark_big",
              "growl", "sniff_big", "grass_land", "crunch", "kibble_pour", "skitter", "hf_whine", "ear_perk", "boop",
              "sneeze", "flap_swing", "tape_zip", "van_door", "van_engine", "knock", "gloop", "squelch", "chatter",
              "ant_chitter", "sizzle", "sponge", "cushion", "slide_up", "slide_down", "whistle", "gulp_cartoon"}


# ---------------------------------------------------------------- W06 ambience: new locations + size scaling
def insect_drones(N, rng, count=3, f_lo=70, f_hi=160):
    """big (=pitched-down) flies / bees drifting past: buzzing saws with doppler-ish swells."""
    t = np.arange(N) / SR; out = np.zeros((2, N))
    for c in range(count):
        f0 = rng.uniform(f_lo, f_hi); per = rng.uniform(5, 11); ph = rng.uniform(0, per)
        sw = np.clip(np.sin(np.pi * np.mod(t + ph, per) / per), 0, 1) ** 3
        f = f0 * (1 + .06 * np.sin(2 * np.pi * 4.3 * t + c) + .04 * (sw - .5))
        y = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.sin(2 * np.pi * np.cumsum(f) / SR), 1200)
        y *= sw * (1 + .3 * np.sin(2 * np.pi * 31 * t))
        out += np.vstack([y * (1 - .7 * np.sin(2 * np.pi * t / per + c)), y * (1 + .7 * np.sin(2 * np.pi * t / per + c))]) * .5
    return out


def grass_wind(N, rng):
    g = lp(rng.standard_normal(N), .4); g = np.clip(1 + .8 * g / (np.std(g) + 1e-9), .1, 3)
    rust = bp(pink(N, rng), 900, 5000) * g * (1 + 1.5 * (rng.random(N) < .002))
    return st(rust, width=.9) + wind(N, rng, 100, 700, .3) * .8


def drips(N, rng, rate=.7):
    out = np.zeros(N); t = 0.0
    while True:
        t += rng.exponential(1 / rate)
        p = _N(t)
        if p >= N - _N(.3): break
        k = _t(.25); f = rng.uniform(700, 1500)
        b = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.5 * k / .25)) / SR) * np.exp(-k / .03)
        b += .3 * lp(white(len(k), rng), 3000) * np.exp(-k / .003)
        out[p:p + len(b)] += b * rng.uniform(.4, 1)
    return space(st(out, .15), .35, 1.0, 4000)[:, :N]


def pipe_hum(N, rng):
    t = np.arange(N) / SR
    y = (np.sin(2 * np.pi * 58 * t) + .4 * np.sin(2 * np.pi * 117 * t)) * (1 + .2 * lp(rng.standard_normal(N), 1) * 20)
    gur = bp((rng.random(N) < .0004) * rng.standard_normal(N), 150, 700) * 6
    return st(lp(y, 300) * .3 + gur, width=.4)


def amb_kind_w06(kind, N, rng):
    if kind == "living":
        return room_tone(N, rng, 200) + .12 * clock_ticks(N, rng) + .05 * _clip("birds_a", 0, 13.8, N, lambda c: lp(hp(c, 1200), 3000), 1.5)
    if kind == "lawn":
        birds = _clip("birds_b", 0, 20.5, N, lambda c: lp(hp(c, 900), 3500), 1.5)
        return .9 * grass_wind(N, rng) + .55 * insect_drones(N, rng) + .25 * crickets(N, rng, 3) + .2 * birds
    if kind == "sink":
        fr = _clip("fridge", .2, 8.8, N, lambda c: lp(hp(c, 50), 1500), 1.0)
        return .6 * room_tone(N, rng, 150) + .5 * drips(N, rng) + .5 * pipe_hum(N, rng) + .3 * fr
    if kind == "kitchen_floor":
        fr = _clip("fridge", .2, 8.8, N, lambda c: hp(c, 40), 1.0)
        return room_tone(N, rng, 160) + .5 * fr + .08 * clock_ticks(N, rng, .9) + .03 * _clip("birds_a", 0, 13.8, N, lambda c: lp(hp(c, 1200), 2500), 1.5)
    if kind == "box":    # inside Pete's van, muffled
        return lp(brown(N, rng), 120)[None, :].repeat(2, 0) * .8 + .3 * room_tone(N, rng, 100)
    return amb_kind(kind, N, rng)


AMB_LEVEL.update({"living": -32, "lawn": -24, "sink": -28, "kitchen_floor": -29, "box": -27, "bed_day": -30})
# snd1 critique: ambience was inaudible (-42 LUFS) -> +9 dB overall, +11 dB on the outdoor cuts (porch/yard/street/lawn)
AMB_LEVEL.update({k: (v + (11 if k in ("porch", "yard", "street", "lawn") else 9)) for k, v in AMB_LEVEL.items() if v is not None})
AMB = set(AMB_LEVEL)


AMB_FN = [None]          # set to the newest dispatcher (amb_kind_w07) at the bottom of the file


def make_bigger(x, day):
    """'the smaller Zed gets, the bigger the world': pitch down 0.8 semitone/day + low shelf + sub weight."""
    if day <= 0: return x
    y = pitch(x, -.8 * day)                    # slower + lower: output is ~2^(.8*day/12) x longer
    y = ch(y, lambda c: peq(peq(c, 110, 1.4 * day, .7), 6000, -.8 * day, .7))
    return y


def ambience(N, sets, ref_lufs, lufs_integrated, xfade=.35):
    """W06: sets [(t0, t1, 'kind@day')] -> dict key -> (2,N) bed. day scales the world (make_bigger) and adds
    +0.4 dB/day; base levels AMB_LEVEL relative to ref_lufs."""
    t = np.arange(N) / SR
    out = {}
    for key in sorted({s for _, _, s in sets}):
        kind, _, d = key.partition("@"); day = int(d or 0)
        rel = AMB_LEVEL.get(kind)
        if rel is None: continue
        mask = np.zeros(N)
        for a, b, s in sets:
            if s != key: continue
            m = np.clip(np.minimum((t - a) / xfade + .5, (b - t) / xfade + .5), 0, 1)
            mask = np.maximum(mask, m)
        if not mask.any(): continue
        rng = np.random.default_rng(zlib.crc32(key.encode()))
        nz = np.nonzero(mask)[0]
        lo = max(0, int(nz[0]) - _N(1)); hi = min(N, int(nz[-1]) + _N(1))
        L = hi - lo
        r = 2 ** (.8 * day / 12)
        bed = AMB_FN[0](kind, int(L / r) + _N(.5) if day else L, rng)
        bed = make_bigger(bed, day)[:, :L]
        if bed.shape[1] < L: bed = np.pad(bed, ((0, 0), (0, L - bed.shape[1])), mode="wrap")
        bed *= 10 ** ((ref_lufs + rel + .4 * day - lufs_integrated(bed[:, :min(L, _N(30))])) / 20)
        full = np.zeros((2, N)); full[:, lo:hi] = bed
        out[key] = full * np.sin(.5 * np.pi * mask)[None, :]
    return out


# ================================================================ W07 "Grow" additions (video 05): giants, machines, sea
# Giant footsteps scale with size: pitch ~ size^-0.35, decay ~ sqrt(size) (time ∝ √size, as world.js S.zedT).
def s_giant_step(rng, size=14.0, steel=False):
    k = np.sqrt(size / 14.0)
    n = 1.2 + 1.0 * k; t = _t(n)
    f0 = 95 * (14.0 / size) ** .35
    body = np.tanh(2.0 * chirp(f0 * (1 + 1.2 * np.exp(-t / (.03 * k)))) * np.exp(-t / (.22 * k)))
    grit = bp(pink(len(t), rng), 300, 3000) * np.exp(-t / (.08 * k)) * .5
    rattle = np.zeros(len(t))
    for i in range(int(14 * k)):
        tt = rng.uniform(.05, .6 * k); c = _t(.04)
        b = bp(white(len(c), rng), 1500, 6000) * np.exp(-c / .005)
        p = _N(tt); m = min(len(b), len(rattle) - p); rattle[p:p + m] += b[:m] * rng.uniform(.1, .4)
    x = nk(body) + .4 * nk(grit) + .25 * nk(rattle)
    if steel:
        clank = modal([180 / k ** .3, 410 / k ** .3, 930 / k ** .3, 1720 / k ** .3], [1, .7, .4, .25],
                      [.25 * k, .18 * k, .1 * k, .06 * k], n, rng, strike=.0006)
        hiss = bp(white(len(t), rng), 2000, 7000) * np.exp(-np.maximum(0, t - .08) / .15) * (t > .08) * .2
        x = x + .6 * nk(clank) + hiss
    return space(st(x, width=.5), .2, .9 * k, 2500), 0.0


def s_engine_roar(rng):
    n = 3.2; t = _t(n)
    f = 38 + 14 * np.clip(t / 1.2, 0, 1)
    eng = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + .5 * lp(brown(len(t), rng), 200), 800)
    roar = bp(pink(len(t), rng), 150, 1500) * (1 + .3 * np.sin(2 * np.pi * f * t))
    e = np.minimum(1, t / .4) * np.clip((n - t) / .8, 0, 1)
    return space(st((nk(eng) + .6 * nk(roar)) * e, width=.5), .15, .6), .2


def s_feedback(rng):
    n = .9; t = _t(n)
    f = 2600 + 300 * np.clip(t / .5, 0, 1)
    y = chirp(f) * np.clip(t / .5, 0, 1) ** 2 * np.clip((n - t) / .1, 0, 1)
    click = bp(white(len(t), rng), 500, 4000) * adsr(n, .001, .01)
    return space(st(.6 * y + click), .1, .4), 0.0


def s_tape_rewind(rng):
    n = 1.4; t = _t(n)
    f = 300 * (12 ** (t / n)) * (1 + .1 * np.sin(2 * np.pi * 23 * t))
    y = (chirp(f) + .5 * chirp(f * 1.51)) * np.sin(np.pi * t / n) ** .5
    y += bp(white(len(t), rng), 2000, 8000) * .15 * np.sin(np.pi * t / n)
    return space(st(lp(y, 9000), width=.3), .08, .3), 0.0


def s_phone_jingle(rng):
    x = mix_into(1.4, [(i * .12, score.mallet(score.M(n), .5, "glock"), 1) for i, n in enumerate(["C6", "E6", "G6", "C7"])])
    return x, 0.0


def s_grow_pop(rng):
    n = 1.0; t = _t(n)
    f = 60 + 300 * (1 - np.exp(-t / .12))
    y = np.tanh(2 * chirp(f) * adsr(n, .01, .2))
    pop = _thump(rng, n, 400, 200, .02, noise_lp=3000) * .6
    return space(st(nk(y) + pop), .15, .6), .05


def s_tiles(rng):
    n = 1.6; out = np.zeros((2, _N(n)))
    for i in range(40):
        tt = rng.exponential(.25)
        if tt > n - .2: continue
        c = modal([rng.uniform(1500, 3500), rng.uniform(3500, 6000)], [1, .5], [.03, .015], .1, rng, strike=.0003)
        p = _N(tt); out[:, p:p + len(c)] += st(nk(c) * rng.uniform(.2, 1), rng.uniform(-.8, .8))
    return space(out, .12, .5), 0.0


def s_rotor(rng):
    """helicopter pass: 5 s of blade chop (~11 Hz) with turbine whine and doppler swell."""
    n = 5.0; t = _t(n)
    sw = np.sin(np.pi * t / n) ** 1.5
    chop = (.5 + .5 * np.cos(2 * np.pi * 11 * t)) ** 6
    y = lp(pink(len(t), rng), 600) * chop * 2 + lp(brown(len(t), rng), 120)
    whine = chirp(1800 * (1 + .03 * (1 - 2 * t / n))) * .05
    x = (nk(y) + whine) * sw
    pan = np.clip(-1 + 2 * t / n, -1, 1)
    return np.vstack([x * (1 - .5 * pan), x * (1 + .5 * pan)]), 0.0


def s_rope_snap(rng):
    n = .8; t = _t(n)
    crack = bp(white(len(t), rng), 800, 7000) * adsr(n, .0005, .012)
    twang = chirp(180 * (1 + .5 * np.exp(-t / .05))) * np.exp(-t / .15) * (1 + .5 * np.sin(2 * np.pi * 30 * t))
    return space(st(nk(crack) + .5 * nk(twang)), .1, .4), 0.0


def s_cannon(rng):
    n = 2.5; t = _t(n)
    crack = bp(white(len(t), rng), 400, 6000) * adsr(n, .0005, .03)
    boom = sub_hit(rng, n, 120, 35, .5)
    tail = lp(brown(len(t), rng), 300) * np.exp(-t / .8)
    return space(st(nk(crack) + nk(boom) + .5 * nk(tail), width=.4), .25, 1.4, 2500), 0.0


def s_shell_clang(rng):
    n = 1.5
    ring = modal([620, 1460, 2310, 3800], [1, .6, .4, .2], [.4, .25, .15, .08], n, rng, strike=.0003)
    th = _thump(rng, n, 120, 70, .05, noise_lp=500)
    return space(st(nk(ring) + .5 * nk(th), .2), .15, .7), 0.0


def s_metal_groan(rng, n=2.2, f0=70):
    t = _t(n)
    f = f0 * (1 + .25 * np.sin(2 * np.pi * .7 * t) + .1 * rng.standard_normal() * t / n)
    stick = .5 + .5 * np.sign(np.sin(2 * np.pi * np.cumsum(9 + 6 * np.sin(2 * np.pi * .9 * t)) / SR))
    y = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 14))
    y = bp(y * (.4 + .6 * stick), 120, 2500) * np.sin(np.pi * t / n) ** .6
    return space(st(nk(y), width=.4), .2, 1.0, 3000), 0.0


def s_creak_sting(rng):
    g, _ = s_metal_groan(rng, .8, 140)
    sp = np.zeros(_N(1.0))
    for i in range(30):
        c = bp(white(_N(.01), rng), 3000, 10000) * np.exp(-_t(.01) / .002); p = _N(rng.uniform(.25, .6))
        sp[p:p + len(c)] += c * rng.uniform(.2, 1)
    return mix_into(1.4, [(0, g, 1), (0, st(nk(sp), .3), .4)]), 0.1


def s_tyre(rng):
    n = 1.6; t = _t(n)
    f = 1100 + 150 * np.sin(2 * np.pi * 3 * t)
    y = tv_bandpass(white(len(t), rng), f, .25) * np.sin(np.pi * t / n) ** .5
    return space(st(nk(y)), .1, .5), 0.0


def s_van_catch(rng):
    n = 1.6
    th, _ = s_thud_heavy(rng)
    metal = modal([240, 530, 1170], [1, .6, .3], [.2, .12, .06], n, rng, strike=.001)
    glass = bp(white(_N(n), rng), 3000, 9000) * np.exp(-_t(n) / .15) * .2
    return mix_into(n, [(0, th, 1), (0, st(nk(metal), .1), .7), (.02, st(glass, -.2), .3)]), 0.01


def s_crowd_scream(rng):
    x = seg(load("crowd"), .3, 3.3, fi=.2, fo=.5)
    hi = pitch(x, 5)[:, :x.shape[1]]
    hi = ch(hi, lambda c: hp(c, 400))
    n = hi.shape[1]; t = np.arange(n) / SR
    scream = sum(chirp(np.full(n, rng.uniform(700, 1100)) * (1 + .08 * np.sin(2 * np.pi * rng.uniform(4, 7) * t))) * rng.uniform(.3, .8)
                 for _ in range(5))
    scream = bp(scream, 600, 3500) * np.sin(np.pi * t / t[-1]) * .3
    return space(hi + st(nk(scream) * .3, width=.8), .25, 1.2, 4000), .2


def s_crowd_cheer(rng):
    x = seg(load("crowd"), .3, 3.3, fi=.2, fo=.6)
    return space(ch(pitch(x, 2)[:, :x.shape[1]], lambda c: hp(c, 200)), .25, 1.0), .2


def s_shutter(rng):
    n = .3; out = np.zeros(_N(n))
    for tt in (0, .06):
        c = bp(white(_N(.03), rng), 1500, 8000) * np.exp(-_t(.03) / .004); p = _N(tt); out[p:p + len(c)] += c
    return st(out), 0.0


def s_car_alarm(rng):
    n = 2.4; t = _t(n)
    f = np.where(np.mod(t, .5) < .25, 1400, 1050)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5
    return space(st(lp(y, 4000) * np.clip((n - t) / .3, 0, 1), .4), .3, 1.0), 0.0


def s_buzz(rng):
    n = 1.2; t = _t(n)
    flick = (rng.random(len(t)) < .0006).astype(float); flick = lp(flick, 20) * 30
    y = (np.sign(np.sin(2 * np.pi * 100 * t)) * .3 + bp(white(len(t), rng), 2000, 6000) * .2) * np.clip(.3 + flick, 0, 1)
    return space(st(lp(y, 6000)), .1, .4), 0.0


def s_servo(rng, f0=300, n=1.0):
    t = _t(n)
    f = f0 * (1 + .6 * np.sin(np.pi * t / n))
    y = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k ** 1.5 for k in range(1, 8)) * np.sin(np.pi * t / n) ** .4
    y += bp(white(len(t), rng), 3000, 8000) * .05
    return space(st(nk(y), .2), .1, .4), 0.0


def s_hydraulic(rng):
    n = 1.6; t = _t(n)
    hiss = bp(white(len(t), rng), 1500, 9000) * np.minimum(1, t / .03) * np.exp(-t / .5)
    thunk = _thump(rng, n, 90, 50, .12, noise_lp=400)
    return space(st(nk(hiss) * .7 + nk(thunk), width=.5), .15, .6), 0.0


def s_steel_clang(rng):
    n = 2.5
    ring = modal([140, 330, 710, 1240, 2100], [1, .8, .5, .3, .2], [.9, .6, .4, .25, .15], n, rng, strike=.0008)
    th = _thump(rng, n, 100, 50, .1, noise_lp=500)
    return space(st(nk(ring) + .6 * nk(th), width=.3), .25, 1.4, 3000), 0.0


def s_slowmo_whoosh(rng):
    w = nk(_whoosh(rng, 1.6))
    w = pitch(st(w), -7)
    return w, .6 * w.shape[1] / SR


def s_steel_thud(rng):
    n = 1.8
    boom = sub_hit(rng, n, 110, 40, .35)
    clank = modal([210, 470, 980], [1, .6, .3], [.3, .2, .1], n, rng, strike=.0008)
    return space(st(nk(boom) + .5 * nk(clank), width=.3), .2, .9), 0.0


def s_rocket_whine(rng):
    n = 1.4; t = _t(n)
    f = 400 * 6 ** (t / n)
    y = (chirp(f) * .3 + bp(white(len(t), rng), 800, 6000)) * (t / n) ** 1.5
    return space(st(nk(y), .2), .1, .4), n


def s_rocket_whoosh(rng):
    n = 1.4; t = _t(n)
    burn = bp(pink(len(t), rng), 200, 4000) * (1 + .5 * rng.standard_normal(len(t)) * .2)
    e = np.exp(-((t - .5) / .25) ** 2)
    x = nk(burn) * e
    pan = np.clip(-1 + 2 * t / n, -1, 1)
    return np.vstack([x * (1 - .6 * pan), x * (1 + .6 * pan)]), .5


def s_bolt_pop(rng):
    n = .8
    ping = modal([2100, 3900, 6200], [1, .5, .3], [.12, .07, .04], n, rng, strike=.0002)
    pop = _thump(rng, n, 500, 250, .01, noise_lp=5000)
    whiz = chirp(3000 * np.exp(-_t(n) / .2) + 800) * np.exp(-_t(n) / .25) * .15
    return space(st(nk(ping) + .7 * nk(pop) + whiz, .3), .15, .6), 0.0


def s_boost_roar(rng):
    n = 2.6; t = _t(n)
    roar = bp(pink(len(t), rng), 80, 5000) * np.minimum(1, t / .08) * np.exp(-t / 1.0)
    low = lp(brown(len(t), rng), 150) * np.exp(-t / 1.2)
    return space(st(nk(roar) + .8 * nk(low), width=.6), .2, 1.0), .05


def s_steel_scream(rng):
    n = 2.0; t = _t(n)
    f = 900 * (1 + .3 * np.sin(2 * np.pi * 1.3 * t)) * (1 - .3 * t / n)
    y = tv_bandpass(white(len(t), rng), f, .08) * 2 + .3 * chirp(f) * (1 + np.sign(np.sin(2 * np.pi * 37 * t))) * .5
    y *= np.sin(np.pi * t / n) ** .5
    g, _ = s_metal_groan(rng, n, 55)
    return mix_into(n, [(0, st(nk(y), .1, .5), .7), (0, g, .8)]), 0.0


def s_huge_collapse(rng):
    n = 5.0
    cr, _ = s_crash(rng)
    boom = sub_hit(rng, 3.0, 90, 25, .9)
    g, _ = s_metal_groan(rng, 2.5, 45)
    t = _t(n)
    deb = bp(pink(len(t), rng), 800, 6000) * np.exp(-np.maximum(0, t - .3) / 1.4) * (t > .2)
    return space(mix_into(n, [(0, cr, 1), (0, st(nk(boom)), 1), (.05, g, .6), (0, st(nk(deb), width=.8), .35)]), .2, 1.6, 2500), .01


def s_leg_buckle(rng):
    g, _ = s_metal_groan(rng, 1.2, 90)
    crunch, _ = s_wood_crack(rng)
    return mix_into(1.8, [(0, g, 1), (.6, crunch, .8)]), .6


def s_debris(rng):
    n = 2.5; out = np.zeros((2, _N(n)))
    for i in range(70):
        tt = rng.exponential(.5)
        if tt > n - .2: continue
        c = bp(white(_N(.05), rng), rng.uniform(500, 2000), 7000) * np.exp(-_t(.05) / rng.uniform(.004, .015))
        p = _N(tt); out[:, p:p + len(c)] += st(c * rng.uniform(.1, 1), rng.uniform(-.8, .8))
    rum = lp(brown(_N(n), rng), 200) * np.exp(-_t(n) / .8)
    return space(out + st(nk(rum) * .5), .2, .8), 0.0


def s_dust_whoosh(rng):
    w = nk(_whoosh(rng, 1.1)); low = lp(brown(len(w), rng), 250) * np.sin(np.pi * np.linspace(0, 1, len(w))) ** 2
    x = nk(w) + .7 * nk(low)
    return st(x, width=.7), .6


def s_timber(rng):
    """the faint: long trunk-like creak, falling air rush, ends on the impact at 2.9 s (sync = impact)."""
    n = 2.9
    cr = pitch(seg(load("wood_creak"), 0, .9, fo=.2), -8)
    t = _t(n)
    fall = bp(pink(len(t), rng), 150, 1500) * (t / n) ** 2.5
    return mix_into(n + .3, [(0, cr, .8), (.9, cr, .5), (0, st(nk(fall), width=.6), .7)]), n


def s_sand_wave(rng):
    n = 4.0; t = _t(n)
    rum = lp(brown(len(t), rng), 120) * np.exp(-t / 1.4)
    wash = bp(pink(len(t), rng), 400, 6000) * np.sin(np.pi * np.clip((t - .2) / 3.2, 0, 1)) ** 1.5
    return space(st(nk(rum), width=.3) + st(nk(wash), width=.9) * .6, .2, 1.0), 0.0


def s_huge_splash(rng):
    x, sync = s_splash(rng)
    big = pitch(x, -7)
    boom = sub_hit(rng, 2.0, 80, 30, .6)
    return mix_into(4.5, [(0, big, 1), (0, st(nk(boom)), .8)]), sync * 1.5


def s_woozy(rng):
    n = 2.5; t = _t(n)
    f = 330 * (1 + .04 * np.sin(2 * np.pi * 1.7 * t)) * (1 - .25 * t / n)
    y = chirp(f) + chirp(f * 1.012) + .5 * chirp(f * 1.5 * (1 + .02 * np.sin(2 * np.pi * 2.3 * t)))
    return space(st(y * np.sin(np.pi * t / n) ** .5, width=.6), .3, 1.2), 0.0


def s_whale(rng):
    n = 3.5; t = _t(n)
    f = 180 + 120 * np.sin(np.pi * t / n) - 60 * (t / n) ** 2
    y = chirp(f) + .4 * chirp(2 * f) + .2 * chirp(3.01 * f)
    y *= np.sin(np.pi * t / n) ** .8 * (1 + .2 * np.sin(2 * np.pi * 5 * t))
    return space(st(lp(y, 1500), width=.4), .5, 2.5, 1500), 0.0


def s_paddle(rng):
    x = seg(load("splash"), 1.0, 1.8, fi=.005, fo=.2)
    return ch(pitch(x, 4)[:, :x.shape[1]], lambda c: hp(c, 300)), .05


def s_motor_putter(rng):
    n = 3.0; t = _t(n)
    pulses = (np.mod(t, 1 / 14) < .02).astype(float)
    y = bp(lp(pulses, 400) + .2 * pink(len(t), rng), 80, 2000) * np.sin(np.pi * t / n) ** .3
    return space(st(nk(y), .3), .1, .5), 0.0


def s_box_rattle(rng):
    n = .6; out = np.zeros(_N(n))
    for i in range(10):
        c = bp(white(_N(.02), rng), 1500, 6000) * np.exp(-_t(.02) / .003); p = _N(rng.uniform(0, .45))
        out[p:p + len(c)] += c * rng.uniform(.3, 1)
    return space(st(out), .05, .2), 0.0


def s_pod_whirl(rng):
    return s_servo(rng, 600, 1.2)


def s_gull(rng):
    n = 1.2; out = np.zeros(_N(n))
    for k in range(3):
        d = .25; tt = _t(d); f = 1600 + 700 * np.sin(np.pi * tt / d) - 500 * tt / d
        y = sum(np.sin(2 * np.pi * np.cumsum(f * h) / SR) / h for h in (1, 2, 3)) * np.sin(np.pi * tt / d) ** .7
        p = _N(.05 + k * .32); out[p:p + len(y)] += y * (1 - .2 * k)
    return space(st(bp(out, 800, 6000), .3), .25, 1.0), 0.0


def s_end_sting_w07(rng):
    M = score.M; hit = .16
    x = mix_into(3.0, [
        (0, score.brass([M("G3")], .13, vel=.8, att=.005, rel=.04), 1),
        (hit, score.brass([M("C3"), M("G3"), M("C4"), M("E4"), M("G4")], 1.6, vel=1.0, att=.01, rel=.9), 1.2),
        (hit, score.timpani(M("C2"), 1.0), 1), (hit, score.crash(.9, 0, 2.4), .9),
        (hit, score.mallet(M("C7"), .5, "glock"), 1), (hit + .08, score.mallet(M("G7"), .35, "glock"), 1)])
    return space(x, .3, 1.8, 5000), hit


SFX.update({
    "step_zed3": (lambda r: s_giant_step(r, 3.5), "med"), "step_zed7": (lambda r: s_giant_step(r, 7), "hit"),
    "step_zed14": (lambda r: s_giant_step(r, 14), "hit"), "step_zed28": (lambda r: s_giant_step(r, 28), "hit"),
    "step_zed56": (lambda r: s_giant_step(r, 56), "hit"), "step_zed112": (lambda r: s_giant_step(r, 112), "hit"),
    "step_titan30": (lambda r: s_giant_step(r, 30, True), "hit"), "step_titan60": (lambda r: s_giant_step(r, 60, True), "hit"),
    "engine_roar": (s_engine_roar, "med"), "feedback_ping": (s_feedback, "soft"), "tape_rewind": (s_tape_rewind, "med"),
    "phone_jingle": (s_phone_jingle, "soft"), "grow_pop": (s_grow_pop, "hit"), "tiles_clatter": (s_tiles, "med"),
    "rotor": (s_rotor, "med"), "rope_snap": (s_rope_snap, "med"), "tank_cannon": (s_cannon, "big"),
    "shell_clang": (s_shell_clang, "med"), "metal_groan": (lambda r: s_metal_groan(r), "med"),
    "creak_sting": (s_creak_sting, "med"), "tyre_squeal": (s_tyre, "foley"), "van_catch": (s_van_catch, "hit"),
    "crowd_scream": (s_crowd_scream, "foley"), "crowd_cheer": (s_crowd_cheer, "foley"), "camera_shutter": (s_shutter, "soft"),
    "car_alarm": (s_car_alarm, "foley"), "billboard_buzz": (s_buzz, "soft"), "servo": (lambda r: s_servo(r), "foley"),
    "hydraulic_hiss": (s_hydraulic, "med"), "steel_clang": (s_steel_clang, "hit"), "slowmo_whoosh": (s_slowmo_whoosh, "med"),
    "steel_thud": (s_steel_thud, "hit"), "rocket_whine": (s_rocket_whine, "med"), "rocket_whoosh": (s_rocket_whoosh, "med"),
    "bolt_pop": (s_bolt_pop, "med"), "boost_roar": (s_boost_roar, "hit"), "steel_scream": (s_steel_scream, "hit"),
    "huge_collapse": (s_huge_collapse, "big"), "leg_buckle": (s_leg_buckle, "hit"), "debris": (s_debris, "foley"),
    "dust_whoosh": (s_dust_whoosh, "med"), "timber_fall": (s_timber, "med"), "sand_wave": (s_sand_wave, "hit"),
    "huge_splash": (s_huge_splash, "big"), "woozy": (s_woozy, "soft"), "whale_song": (s_whale, "soft"),
    "paddle_splash": (s_paddle, "foley"), "motor_putter": (s_motor_putter, "foley"), "box_rattle": (s_box_rattle, "foley"),
    "pod_whirl": (s_pod_whirl, "foley"), "gull": (s_gull, "soft"), "end_sting_w07": (s_end_sting_w07, "hit"),
})
SYNTHETIC |= {k for k in SFX if k.startswith("step_")} | {
    "engine_roar", "feedback_ping", "tape_rewind", "phone_jingle", "grow_pop", "tiles_clatter", "rotor", "rope_snap",
    "tank_cannon", "shell_clang", "metal_groan", "creak_sting", "tyre_squeal", "van_catch", "camera_shutter", "car_alarm",
    "billboard_buzz", "servo", "hydraulic_hiss", "steel_clang", "slowmo_whoosh", "steel_thud", "rocket_whine",
    "rocket_whoosh", "bolt_pop", "boost_roar", "steel_scream", "huge_collapse", "leg_buckle", "debris", "dust_whoosh",
    "sand_wave", "woozy", "whale_song", "motor_putter", "box_rattle", "pod_whirl", "gull", "end_sting_w07"}
SAMPLED.update({"crowd_scream": "crowd", "crowd_cheer": "crowd", "timber_fall": "wood_creak", "huge_splash": "splash",
                "paddle_splash": "splash"})


# ---------------------------------------------------------------- W07 ambience
def surf(N, rng, period=(6, 9), lo=150, hi=4000):
    t = np.arange(N) / SR; env = np.zeros(N); p0 = 0.0
    while p0 < N / SR:
        per = rng.uniform(*period); u = np.clip((t - p0) / per, 0, 1)
        env += (u > 0) * (u < 1) * (np.sin(np.pi * u) ** 3 * (1 + 1.5 * np.exp(-((u - .55) / .05) ** 2)))
        p0 += per * rng.uniform(.6, .9)
    w = bp(pink(N, rng), lo, hi) * (.15 + env)
    return st(w, width=.9)


def gulls(N, rng, rate=.12):
    out = np.zeros((2, N)); t = 0.0
    while True:
        t += rng.exponential(1 / rate)
        if t > N / SR - 1.5: break
        g, _ = s_gull(rng); p = _N(t); m = min(g.shape[1], N - p)
        out[:, p:p + m] += g[:, :m] * rng.uniform(.3, 1) * np.array([[rng.uniform(.5, 1)], [rng.uniform(.5, 1)]])
    return out


def control_room(N, rng):
    t = np.arange(N) / SR
    hum = (np.sin(2 * np.pi * 60 * t) + .3 * np.sin(2 * np.pi * 180 * t)) * .3
    bubbles = bp((rng.random(N) < .002) * rng.standard_normal(N), 200, 900) * 4
    beeps = np.zeros(N); tt = 0.0
    while tt < N / SR - .3:
        tt += rng.exponential(1.5); p = _N(tt); b = np.sin(2 * np.pi * rng.choice([1200, 1600, 2000]) * _t(.07)) * .3
        m = min(len(b), N - p); beeps[p:p + m] += b[:m]
    return st(hum + bubbles, width=.3) + st(beeps, .4) * .3 + room_tone(N, rng, 200)


def amb_kind_w07(kind, N, rng):
    near_city = lambda lpf=600: _clip("street", 5, 65, N, lambda c: lp(c, lpf), 2.0)
    if kind == "harbour":
        return .8 * surf(N, rng, (4, 6), 100, 2000) + .3 * gulls(N, rng, .08) + .3 * near_city(500) + .3 * wind(N, rng)
    if kind == "control": return control_room(N, rng)
    if kind == "city":
        return _clip("street", 12, 98, N, lambda c: hp(c, 50), 2.0) + .2 * wind(N, rng)
    if kind == "skyline": return .8 * wind(N, rng, 150, 1500, .3, .5) + .4 * near_city(800)
    if kind == "plaza": return .7 * _clip("street", 12, 98, N, lambda c: lp(hp(c, 50), 3000), 2.0) + .4 * surf(N, rng, (5, 8), 100, 1200)
    if kind == "hill_night": return .5 * crickets(N, rng, 6) + .3 * wind(N, rng) + .1 * near_city(300)
    if kind == "beach": return surf(N, rng) + .45 * gulls(N, rng) + .15 * wind(N, rng, 300, 3000)
    if kind == "sea": return .8 * surf(N, rng, (7, 11), 80, 1500) + .25 * gulls(N, rng, .06) + .2 * wind(N, rng)
    if kind == "clouds":
        return wind(N, rng, 300, 4000, .4, 1.0) + .6 * wind(N, rng, 80, 400, .2) + .1 * surf(N, rng, (9, 13), 60, 300)
    return amb_kind_w06(kind, N, rng)


AMB_LEVEL.update({"harbour": -25 + 9, "control": -31 + 9, "city": -25 + 11, "skyline": -25 + 9, "plaza": -26 + 9,
                  "hill_night": -28 + 9, "beach": -24 + 11, "sea": -25 + 11, "clouds": -24 + 9})
AMB = set(AMB_LEVEL)
amb_kind_w06_base = amb_kind_w06
AMB_FN[0] = amb_kind_w07
