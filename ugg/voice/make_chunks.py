# Write Gemini TTS input from a video's segments.json: c0.txt (narrator), c1.txt (Krog), chunks.json.
# usage: python3 voice/make_chunks.py <video> <outdir>
import json, sys, os
v, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
s = json.load(open(f'src/video/{v}/segments.json'))
groups = [[x for x in s if x['speaker'] == 'narrator'], [x for x in s if x['speaker'] == 'krog']]
for i, g in enumerate(groups):
    open(f'{out}/c{i}.txt', 'w').write('\n\n'.join(x['t'] for x in g) + '\n')
json.dump([[x['id'] for x in g] for g in groups], open(f'{out}/chunks.json', 'w'))
print('words narrator/krog:', [sum(len(x['t'].split()) for x in g) for g in groups])
