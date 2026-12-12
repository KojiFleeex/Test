"""Script -> voice.wav + timeline.json, energetic storyteller voice + ASR-aligned word timings.

Usage: python3 engine/tts2.py <episode_dir> [--out DIR] [--voice SPEC] [--speed S]
                                [--shift ST] [--expand K] [--no-align]

Drop-in replacement for engine/tts.py (same outputs, same timeline.json format).
Pipeline (all offline):
  1. Kokoro v1.0 (kokoro-onnx) with a blended style vector, default
     "0.5*am_fenrir+0.5*am_eric" at speed 1.15 (per-segment override: seg["speed_mul"],
     optional spoken-text override seg["say"]; displayed words always come from seg["text"]).
  2. Internal pauses compressed to <= 0.12 s, segment gaps = min(0.16, gap*0.55)
     (reference narrator: ~0.15 s median pauses, ~3.6 words/s).
  3. PSOLA (Praat via parselmouth): +2 semitones and log-F0 range x1.25 around the median
     (reference narrator: median F0 ~185 Hz, F0 SD ~5.4 st). Timing is preserved.
  4. Mastering: HPF 75, -2 dB @250, +1.5 dB @3k presence, de-esser, 2.5:1 RMS comp,
     -16 LUFS, soft limit -1 dBFS.
  5. Word timestamps: NVIDIA Parakeet-TDT 0.6b v2 (sherpa-onnx, int8) transcribes each
     segment of the final audio; recognized words are matched to the script words
     (difflib) and unmatched words are interpolated. Falls back to the length-weighted
     estimate of tts.py if the ASR model is missing (or --no-align).
Models: KOKORO_DIR (kokoro-v1.0.onnx, voices-v1.0.bin), PARAKEET_DIR (sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8:
  https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8.tar.bz2)
pip: kokoro-onnx praat-parselmouth sherpa-onnx scipy soundfile pyloudnorm
"""
import difflib, json, os, re, sys, warnings
import numpy as np
import soundfile as sf

warnings.filterwarnings("ignore")
SCR = "/tmp/claude-0/s/714727588067/scratchpad"
KOKORO_DIR = os.environ.get("KOKORO_DIR", SCR + "/tts")
PARAKEET_DIR = os.environ.get("PARAKEET_DIR", SCR + "/p2/voice/models/sherpa-onnx-nemo-parakeet-tdt-0.6b-v2-int8")
SR = 24000
LEAD = 0.12  # refs start speaking on frame 0-3


def arg(name, default, cast=str):
    return cast(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default


# ---------------------------------------------------------------- synthesis
def parse_voice(spec, voices):
    st = 0
    for p in spec.split("+"):
        w, n = p.split("*") if "*" in p else ("1", p)
        st = st + float(w) * voices[n.strip()]
    return st


def trim(x, thr=0.012, pre=0.02, post=0.03):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    return x[max(0, idx[0] - int(pre * SR)): min(len(x), idx[-1] + int(post * SR))]


def compress_pauses(x, sr, maxp=0.12, thr_db=-42):
    """Shorten internal silences longer than maxp to maxp."""
    hop = int(0.005 * sr); n = len(x) // hop
    e = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    sil = 20 * np.log10(e / (e.max() + 1e-9)) < thr_db
    out, i, last = [], 0, 0
    while i < n:
        if sil[i]:
            j = i
            while j < n and sil[j]:
                j += 1
            if i > 0 and j < n and (j - i) * hop / sr > maxp:
                keep = int(maxp * sr); h = keep // 2; a, b = i * hop, j * hop
                out += [x[last:a + h], x[b - (keep - h):b]]; last = b
            i = j
        else:
            i += 1
    out.append(x[last:])
    return np.concatenate(out)


def psola(x, sr, shift_st, expand, floor=60, ceil=400):
    import parselmouth
    from parselmouth.praat import call
    if shift_st == 0 and expand == 1:
        return x
    snd = parselmouth.Sound(x.astype(np.float64), sr)
    f = snd.to_pitch_ac(0.01, floor, ceil).selected_array["frequency"]
    m = float(np.median(f[f > 0]))
    man = call(snd, "To Manipulation", 0.01, floor, ceil)
    pt = call(man, "Extract pitch tier")
    call(pt, "Formula", f"{m}*(self/{m})^{expand}*{2 ** (shift_st / 12)}")
    call([pt, man], "Replace pitch tier")
    y = call(man, "Get resynthesis (overlap-add)").values[0].astype(np.float32)
    return y[:len(x)] if len(y) >= len(x) else np.pad(y, (0, len(x) - len(y)))


def _peq(f0, g, q, sr):
    A = 10 ** (g / 40); w = 2 * np.pi * f0 / sr; al = np.sin(w) / (2 * q); c = np.cos(w)
    a0 = 1 + al / A
    return np.array([1 + al * A, -2 * c, 1 - al * A]) / a0, np.array([a0, -2 * c, 1 - al / A]) / a0


def _shelf_hi(f0, gain_db, sr):
    A = 10 ** (gain_db / 40); w = 2 * np.pi * f0 / sr; c = np.cos(w); al = np.sin(w) / 2 * np.sqrt(2)
    b = [A * ((A + 1) + (A - 1) * c + 2 * np.sqrt(A) * al), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - 2 * np.sqrt(A) * al)]
    a = [(A + 1) - (A - 1) * c + 2 * np.sqrt(A) * al, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - 2 * np.sqrt(A) * al]
    return np.array(b) / a[0], np.array(a) / a[0]


def master(x, sr, presence=1.5, mud=-2.0, ratio=2.5, deess=6.0, lufs=-16.0, ds_thr=4.0, ds_lo=5000, hshelf=0.0, lpf=None):
    """hshelf/lpf/ds_*: anti-hiss options (v5b, Gemini voices have harsh 'S' and grainy 7-9 kHz)."""
    from scipy.signal import butter, sosfilt, lfilter
    from scipy.ndimage import uniform_filter1d as uf
    import pyloudnorm as pyln
    x = sosfilt(butter(2, 75, "hp", fs=sr, output="sos"), x)
    for b, a in [_peq(250, mud, 1.0, sr), _peq(3000, presence, 0.9, sr)]:
        x = lfilter(b, a, x)
    for _ in range(2):  # two passes: sibilants are split-band reduced by up to `deess` dB
        s = sosfilt(butter(2, [ds_lo, min(11000, sr / 2 - 100)], "bp", fs=sr, output="sos"), x)
        es = np.sqrt(uf(s ** 2, int(0.008 * sr)) + 1e-10); ef = np.sqrt(uf(x ** 2, int(0.008 * sr)) + 1e-10)
        over = uf(np.clip(20 * np.log10(es / ef) + ds_thr, 0, deess), int(0.004 * sr))
        x = x - s * (1 - 10 ** (-over / 20))
    if hshelf: b, a = _shelf_hi(6500, hshelf, sr); x = lfilter(b, a, x)
    if lpf: x = sosfilt(butter(4, lpf, "lp", fs=sr, output="sos"), x)
    lvl = 10 * np.log10(uf(x ** 2, int(0.02 * sr)) + 1e-10)
    thr = np.percentile(lvl[lvl > -60], 70)
    gr = uf(np.where(lvl > thr, (lvl - thr) * (1 - 1 / ratio), 0), int(0.03 * sr))
    x = x * 10 ** (-gr / 20)
    L = pyln.Meter(sr).integrated_loudness(x)
    x = x * 10 ** ((lufs - L) / 20)
    lim = 10 ** (-1 / 20)
    return (np.tanh(x / lim) * lim).astype(np.float32)


# ---------------------------------------------------------------- timings
def estimate_words(text, start, dur):
    """Fallback (same as tts.py): length-weighted estimate with punctuation pauses."""
    words = text.split()
    weights = [max(1.0, len(re.sub(r"[^A-Za-z0-9']", "", w)) * 0.9 + 1.5) for w in words]
    pauses = [4.0 if re.search(r"[.?!:]$", w) else 2.0 if w.endswith(",") else 0.0 for w in words]
    total = sum(weights) + sum(pauses[:-1]); t = start; out = []
    for w, wt, p in zip(words, weights, pauses):
        d = dur * wt / total
        out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d + dur * p / total
    return out


_NUM = {"0": "zero", "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six",
        "7": "seven", "8": "eight", "9": "nine"}


def norm(w):
    w = w.lower().replace("’", "'")
    return re.sub(r"[^a-z0-9']", "", w).strip("'")


class Aligner:
    def __init__(self, d):
        import sherpa_onnx as so
        self.rec = so.OfflineRecognizer.from_transducer(
            encoder=d + "/encoder.int8.onnx", decoder=d + "/decoder.int8.onnx", joiner=d + "/joiner.int8.onnx",
            tokens=d + "/tokens.txt", model_type="nemo_transducer", num_threads=min(4, os.cpu_count() or 2))

    def asr_words(self, x, sr):
        """-> list of (word, start, end) in seconds relative to x."""
        from scipy.signal import resample_poly
        y = resample_poly(x, 2, 3).astype(np.float32) if sr == 24000 else x
        st = self.rec.create_stream(); st.accept_waveform(16000, y); self.rec.decode_stream(st)
        r = st.result
        toks, ts = list(r.tokens), list(r.timestamps)
        du = list(getattr(r, "durations", []) or []) or [0.08] * len(toks)
        words = []
        for tok, t, d in zip(toks, ts, du):
            if tok.startswith(" ") or not words:
                words.append([tok.strip(), t, t + max(d, 0.04)])
            else:
                words[-1][0] += tok; words[-1][2] = t + max(d, 0.04)
        out = []
        for w, a, b in words:  # split "glass," -> "glass"; drop pure punctuation
            n = norm(w)
            if n:
                out.append((n, a, b))
            elif out:
                pass
        return out

    def align(self, text, x, sr, offset):
        script = text.split()
        sw = [norm(w) for w in script]
        hw = self.asr_words(x, sr)
        dur = len(x) / sr
        res = [None] * len(script)
        sm = difflib.SequenceMatcher(None, sw, [h[0] for h in hw], autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "equal":
                for k in range(i2 - i1):
                    res[i1 + k] = [hw[j1 + k][1], hw[j1 + k][2]]
            elif tag == "replace" and j2 > j1:  # e.g. "sixteen sixty" <-> "1660": share the span
                a, b = hw[j1][1], hw[j2 - 1][2]
                L = [max(1, len(sw[i])) for i in range(i1, i2)]; tot = sum(L); t = a
                for k, i in enumerate(range(i1, i2)):
                    d = (b - a) * L[k] / tot; res[i] = [t, t + d]; t += d
        # interpolate unmatched runs between neighbours
        i = 0
        while i < len(res):
            if res[i] is None:
                j = i
                while j < len(res) and res[j] is None:
                    j += 1
                a = res[i - 1][1] if i > 0 else 0.0
                b = res[j][0] if j < len(res) else dur
                L = [max(1, len(sw[k])) for k in range(i, j)]; tot = sum(L); t = a
                for k in range(i, j):
                    d = (b - a) * L[k - i] / tot; res[k] = [t, t + d]; t += d
                i = j
            else:
                i += 1
        # monotonic, ends extend to next start if gap tiny, clip to segment
        out = []
        for k, (w, (a, b)) in enumerate(zip(script, res)):
            a = max(a, out[-1]["end"] - offset if out else 0.0)
            b = max(b, a + 0.04)
            if k + 1 < len(res) and 0 < res[k + 1][0] - b < 0.06:
                b = res[k + 1][0]
            b = min(b, dur)
            out.append({"w": w, "start": round(offset + a, 3), "end": round(offset + b, 3)})
        return out, " ".join(h[0] for h in hw)


# ---------------------------------------------------------------- main
def main():
    ep = sys.argv[1]
    out_dir = arg("--out", ep)
    os.makedirs(out_dir, exist_ok=True)
    script = json.load(open(os.path.join(ep, "script.json")))
    spec = arg("--voice", script.get("voice2", "0.5*am_fenrir+0.5*am_eric"))
    speed = arg("--speed", script.get("speed2", 1.15), float)
    shift = arg("--shift", 2.0, float)
    expand = arg("--expand", 1.25, float)

    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(KOKORO_DIR, "kokoro-v1.0.onnx"), os.path.join(KOKORO_DIR, "voices-v1.0.bin"))
    style = parse_voice(spec, k.voices)
    lang = "en-gb" if spec.replace("1*", "").split("*")[-1].strip().startswith("b") else "en-us"

    audio = [np.zeros(int(LEAD * SR), np.float32)]
    t = LEAD
    spans = []
    for i, seg in enumerate(script["segments"]):
        say = seg.get("say", seg["text"])
        nw = len(say.split())
        sp = speed * seg.get("speed_mul", 0.96 if nw <= 3 else 1.0)
        s, sr = k.create(say, voice=style, speed=sp, lang=lang)
        assert sr == SR
        s = compress_pauses(trim(s.astype(np.float32)), SR)
        d = len(s) / SR
        spans.append((t, d))
        audio.append(s)
        gap = min(0.16, seg.get("gap", 0.25) * 0.55)
        audio.append(np.zeros(int(gap * SR), np.float32))
        t += d + gap
    voice = np.concatenate(audio)
    voice = psola(voice, SR, shift, expand)
    voice = master(voice, SR)
    voice[:int(LEAD * SR) - 240] = 0  # keep the lead clean of filter ringing

    aligner = None
    if "--no-align" not in sys.argv and os.path.exists(os.path.join(PARAKEET_DIR, "encoder.int8.onnx")):
        try:
            aligner = Aligner(PARAKEET_DIR)
        except Exception as e:  # pragma: no cover
            print("aligner unavailable:", e)
    if aligner is None:
        print("WARNING: using estimated word timings (no aligner)")

    timeline = []
    for i, (seg, (st, d)) in enumerate(zip(script["segments"], spans)):
        if aligner:
            pad = int(0.05 * SR)
            a0 = int(st * SR) - pad
            chunk = voice[a0: int((st + d) * SR) + pad]
            words, heard = aligner.align(seg["text"], chunk, SR, a0 / SR)
            words = [{**w, "start": max(w["start"], round(st, 3)), "end": min(w["end"], round(st + d, 3))} for w in words]
        else:
            words, heard = estimate_words(seg["text"], st, d), ""
        timeline.append({**seg, "i": i, "start": round(st, 3), "end": round(st + d, 3), "words": words})
        print(f"{i:02d} {seg.get('scene', ''):6s} {st:6.2f}-{st + d:6.2f}  {seg['text']}" + (f"   [asr: {heard}]" if heard else ""))

    sf.write(os.path.join(out_dir, "voice.wav"), voice, SR)
    json.dump({"title": script["title"], "format": script["format"], "duration": round(len(voice) / SR, 3),
               "segments": timeline}, open(os.path.join(out_dir, "timeline.json"), "w"), indent=1)
    print("duration", round(len(voice) / SR, 3), "voice", spec, "speed", speed, "shift", shift, "expand", expand)


if __name__ == "__main__":
    main()
