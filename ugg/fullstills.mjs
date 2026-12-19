// usage: [VIDEO=viking] node fullstills.mjs <outdir> <shotIdPrefix...>   e.g. node fullstills.mjs out/A h r
// renders one PNG per matching shot (frame = shot start + 1 s) at half size + contact sheets.
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import fs from 'fs';
import {execFileSync} from 'child_process';
const [outdir, ...pre] = process.argv.slice(2);
const V = process.env.VIDEO || 'full';
const t = JSON.parse(fs.readFileSync(`src/video/${V}/shot_timing.json`));
fs.mkdirSync(outdir, {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browserExecutable = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : null;
const composition = await selectComposition({serveUrl, id: V === 'full' ? 'Full' : V[0].toUpperCase() + V.slice(1), inputProps: {voice: null}, browserExecutable});
for (const [i, s] of t.shots.entries()) {
	if (pre.length && !pre.some((p) => s.k.startsWith(p))) continue;
	const end = t.shots[i + 1] ? t.shots[i + 1].start : t.total;
	const fr = Math.round((s.start + Math.min(1.0, (end - s.start) / 2)) * 30);
	await renderStill({composition, serveUrl, output: `${outdir}/${s.k}.png`, frame: fr, inputProps: {voice: null}, browserExecutable, scale: 0.5});
}
execFileSync(process.platform === 'win32' ? 'python' : 'python3', process.platform === 'win32' ? ['sheet.py', outdir] : ['-I', 'sheet.py', outdir]);
console.log('done', outdir);
