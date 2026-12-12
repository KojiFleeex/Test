// node scripts/stills.mjs S6 [S7 ...] [--frames=0,30,60] [--scale=0.5] [--out=out/stills] [--tag=_v2] [--props={"captions":false}] [--sheet]
// Renders test stills per shot from the PilotC composition on the GPU (ANGLE).
// Frames are LOCAL to the shot (default: 2, middle, end-3). Output: out/stills/<shot>_<localframe><tag>.png
// --sheet also writes out/stills/<shot><tag>_sheet.png (all frames side by side) for quick review.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const a = args.find((x) => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const ids = args.filter((a) => !a.startsWith('--'));
const scale = Number(opt('scale', '0.5'));
const outDir = path.resolve(root, opt('out', 'out/stills'));
const frameList = opt('frames', '');
const inputProps = { audio: false, captions: true, ...JSON.parse(opt('props', '{}')) };
const tag = opt('tag', '');
fs.mkdirSync(outDir, { recursive: true });

// shot table from src/shots.ts
const src = fs.readFileSync(path.join(root, 'src/shots.ts'), 'utf8');
const SH = Object.fromEntries([...src.matchAll(/id: '(\w+)', from: (\d+), to: (\d+)/g)].map((m) => [m[1], { from: +m[2], to: +m[3] }]));

const serveUrl = await bundle({ entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public') });
const chromiumOptions = { gl: opt('gl', 'angle') };
const comp = await selectComposition({ serveUrl, id: 'PilotC', chromiumOptions, inputProps });
for (const id of ids) {
  const s = SH[id]; if (!s) { console.log('unknown shot', id); continue; }
  const n = s.to - s.from + 1;
  const frames = frameList ? frameList.split(',').map(Number) : [2, Math.floor(n / 2), n - 3];
  const outs = [];
  for (const f of frames) {
    const out = path.join(outDir, `${id}_${String(f).padStart(3, '0')}${tag}.png`);
    const t = Date.now();
    await renderStill({ serveUrl, composition: comp, frame: s.from + f, output: out, inputProps, scale, chromiumOptions, imageFormat: 'png',
      timeoutInMilliseconds: 120000, onBrowserLog: (l) => { if (l.type === 'error') console.log('[browser]', l.text.slice(0, 300)); } });
    console.log(`${out}  ${Date.now() - t} ms`);
    outs.push(out);
  }
  if (args.includes('--sheet') && outs.length > 1) {
    const sheet = path.join(outDir, `${id}${tag}_sheet.png`);
    execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...outs.flatMap((o) => ['-i', o]), '-filter_complex', `hstack=inputs=${outs.length}`, sheet]);
    console.log(sheet);
  }
}
