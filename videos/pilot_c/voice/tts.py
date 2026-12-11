import sys, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro("/root/tts/kokoro-v1.0.onnx", "/root/tts/voices-v1.0.bin")
voice, speed, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
text = sys.stdin.read()
s, sr = k.create(text, voice=voice, speed=speed, lang="en-us" if voice[0]=="a" else "en-gb")
sf.write(out, s, sr); print(out, len(s)/sr, "s")
