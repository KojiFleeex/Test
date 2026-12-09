"""sfxlib.py -- SFX library for W04 (cinematic-realistic, no cartoon sounds) + ambience beds.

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


def render_sfx(name, ref_lufs, seed=0):
    """-> ((2,n) clip, sync seconds), max momentary loudness = ref_lufs + LEVEL[class]."""
    fn, cls = SFX[name]
    rng = np.random.default_rng((zlib.crc32(name.encode()) + 7919 * seed) & 0xFFFFFFFF)
    x, sync = fn(rng)
    x = np.asarray(x, float)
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


# ---------------------------------------------------------------- ambience beds
DEFAULT_SETS = [(0, 39.9, "A"), (39.9, 48.6, "C"), (48.6, 68, "A"), (68, 79.2, "B"), (79.2, 90.7, "A"),
                (90.7, 108.7, "C"), (108.7, 112.4, "A"), (112.4, 124.4, "A"), (124.4, 128.4, "C"),
                (128.4, 131.5, "A"), (131.5, 141.4, "C")]


def _loop(x, N, xf=1.0):
    """loop a (2,k) clip with equal-power crossfades to length N."""
    k = x.shape[1]; f = _N(xf); out = np.zeros((2, N)); p = 0
    w = np.sin(.5 * np.pi * np.arange(f) / f)
    while p < N:
        y = x.copy(); y[:, :f] *= w; y[:, -f:] *= w[::-1]
        m = min(k, N - p); out[:, p:p + m] += y[:, :m]; p += k - f
    return out


def amb_bedroom(N, rng):
    t = np.arange(N) / SR
    tone = lp(brown(N, rng), 180) * .5 + lp(pink(N, rng), 1500) * .08
    ph = 2 * np.pi * 50 * t                                     # fridge / mains hum, very low
    hum = bp(sum(np.sin(k * ph) / k for k in range(1, 8)), 45, 500) * .05
    city = ch(load("street")[:, _N(5):_N(65)], lambda c: lp(c, 450))   # far away through the window
    city = _loop(nk(city), N, 2.0) * .08
    return st(tone + hum, width=.5) + city


def amb_street(N, rng):
    x = ch(load("street")[:, _N(12):_N(98)], lambda c: hp(c, 50))
    x = _loop(nk(x), N, 2.0)
    wind = bp(pink(N, rng), 150, 1200) * (1 + .4 * np.sin(2 * np.pi * .13 * np.arange(N) / SR))
    return x + st(wind, width=.6) * .03


def amb_lab(N, rng):
    t = np.arange(N) / SR
    ph = 2 * np.pi * 60 * t
    buzz = sum(np.sin(k * ph + .7 * k) / k ** 1.2 for k in range(1, 24))
    buzz = bp(buzz, 55, 2500) * (1 + .05 * np.sin(2 * np.pi * .3 * t))
    air = bp(pink(N, rng), 120, 2200) * .9                       # air handling
    fans = bp(pink(N, rng), 600, 900) * .15 * (1 + .2 * np.sin(2 * np.pi * 1.3 * t))
    return st(.25 * nk(buzz) + nk(air) * .6 + nk(fans) * .2, width=.6)


def ambience(N, sets, ref_lufs, lufs_integrated, xfade=.6):
    """sets: [(t0, t1, 'A'|'B'|'C')] -> dict set -> (2,N) masked bed, levels relative to ref_lufs."""
    rng = np.random.default_rng(77)
    gens = {"A": (amb_bedroom, -30), "B": (amb_street, -21), "C": (amb_lab, -26)}
    t = np.arange(N) / SR
    out = {}
    for key, (g, rel) in gens.items():
        mask = np.zeros(N)
        for a, b, s in sets:
            if s != key: continue
            m = np.clip(np.minimum((t - a) / xfade + .5, (b - t) / xfade + .5), 0, 1)
            mask = np.maximum(mask, m)
        if not mask.any(): out[key] = np.zeros((2, N)); continue
        bed = g(N, rng)
        # level: integrated loudness of the bed itself -> ref + rel
        bed *= 10 ** ((ref_lufs + rel - lufs_integrated(bed[:, :_N(30)])) / 20)
        out[key] = bed * np.sin(.5 * np.pi * mask)[None, :]
    return out
