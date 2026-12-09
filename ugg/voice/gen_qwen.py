"""Generate one clip per segment with Qwen3-TTS (Apache-2.0), two voices.

1) design   : create a reference clip per speaker from a text description (VoiceDesign model)
2) clone    : speak every segment with the Base model, cloning that speaker's reference
              (keeps the voice identical across all lines)
usage:
  python gen_qwen.py design <outdir>
  python gen_qwen.py clone  <outdir> <segments.json> [ids...]
Output: <outdir>/<id>.wav  -> then: python3 voice/build_voice.py qwen <outdir>
"""
import json, os, sys, time
import soundfile as sf, torch
from qwen_tts import Qwen3TTSModel

torch.set_num_threads(4)
VOICES = {
    "narrator": dict(
        instruct="Warm, deep male documentary narrator in his forties, American accent, relaxed and playful with a dry sarcastic wit, natural conversational rhythm, close to the microphone, like a popular YouTube storyteller.",
        text="Rome. The biggest empire the world had ever seen. Roads, aqueducts, public toilets with running water. And then, one day, it was simply gone. Krog has questions."),
    "krog": dict(
        instruct="Very low-pitched, booming bass male voice of a big dim-witted but lovable caveman, rough and gravelly, slow heavy words in short simple bursts, chesty and loud, comic and expressive.",
        text="Krog confused. Why big city on fire? Big city have roads. Roads good. Krog just walk. Too many boss. Nobody do job!"),
}
mode, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

if mode == "design":
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map="cpu", dtype=torch.float32)
    for k, v in VOICES.items():
        if os.path.exists(f"{out}/ref_{k}.wav"): continue
        w, sr = m.generate_voice_design(text=v["text"], instruct=v["instruct"], language="English")
        sf.write(f"{out}/ref_{k}.wav", w[0], sr); print("designed", k, flush=True)
else:
    segs = json.load(open(sys.argv[3])); only = sys.argv[4:]
    m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-Base", device_map="cpu", dtype=torch.float32)
    prompts = {k: m.create_voice_clone_prompt(ref_audio=f"{out}/ref_{k}.wav", ref_text=v["text"]) for k, v in VOICES.items()}
    for s in segs:
        if (only and s["id"] not in only) or (not only and os.path.exists(f"{out}/{s['id']}.wav")): continue
        t = time.time()
        w, sr = m.generate_voice_clone(text=s["t"], language="English", voice_clone_prompt=prompts[s.get("speaker", "narrator")])
        sf.write(f"{out}/{s['id']}.wav", w[0], sr)
        print(s["id"], s.get("speaker"), f"{len(w[0]) / sr:.1f}s audio in {time.time() - t:.0f}s", flush=True)
