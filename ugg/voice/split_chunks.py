# split chunk wavs into per-line clips via whisper alignment. args: gemdir segments.json pylib outdir
import sys, json, re, subprocess, numpy as np, difflib, os
sys.path.insert(0, sys.argv[3])
from faster_whisper import WhisperModel
G, out = sys.argv[1], sys.argv[4]; os.makedirs(out, exist_ok=True)
S = {s['id']: s for s in json.load(open(sys.argv[2]))}
m = WhisperModel("small.en", device="cpu", compute_type="int8")
norm = lambda t: re.sub(r"[^a-z0-9 ]", " ", t.lower()).split()
for ci, ids in enumerate(json.load(open(f"{G}/chunks.json"))):
    f = f"{G}/c{ci}.wav"
    raw = subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout
    a = np.frombuffer(raw, np.float32); dur = len(a)/16000
    ws = [(w.start, w.end, w.word) for s in m.transcribe(a, word_timestamps=True, beam_size=1)[0] for w in s.words]
    hyp = []; hw = []
    for i,(st,en,t) in enumerate(ws):
        for tok in norm(t): hyp.append(tok); hw.append(i)
    ref = []; rs = []
    for k, sid in enumerate(ids):
        for tok in norm(S[sid]['t']): ref.append(tok); rs.append(k)
    sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
    r2h = {}
    for blk in sm.get_matching_blocks():
        for j in range(blk.size): r2h[blk.a+j] = blk.b+j
    print(f"chunk {ci}: {dur:.0f}s match {sm.ratio():.2f}  words ref {len(ref)} hyp {len(hyp)}")
    # boundaries
    cuts = [0.0]
    for k in range(1, len(ids)):
        first = [i for i in range(len(ref)) if rs[i] == k and i in r2h]
        last = [i for i in range(len(ref)) if rs[i] == k-1 and i in r2h]
        if not first or not last: print("  !! cannot place boundary before", ids[k]); cuts.append(None); continue
        e = ws[hw[r2h[max(last)]]][1]; s = ws[hw[r2h[min(first)]]][0]
        cuts.append((e + s)/2)
    lastm=[i for i in range(len(ref)) if rs[i]==len(ids)-1 and i in r2h]
    cuts.append(min(dur, ws[hw[r2h[max(lastm)]]][1]+0.35) if lastm else dur)
    for k, sid in enumerate(ids):
        if cuts[k] is None or cuts[k+1] is None: continue
        subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-ss',f"{cuts[k]:.3f}",'-to',f"{cuts[k+1]:.3f}",f"{out}/{sid}.wav"])
        seg = [i for i in range(len(ref)) if rs[i]==k]; got = sum(1 for i in seg if i in r2h)
        flag = "" if got/len(seg) > .85 else "  <-- CHECK"
        print(f"  {sid} {cuts[k+1]-cuts[k]:5.1f}s matched {got}/{len(seg)}{flag}")
