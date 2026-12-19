// usage: node stills.mjs <outdir> <offsetSec> [ids...]  -> one png per scene at start+offset
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
import fs from 'fs';
const [outdir, off = '2', ...ids] = process.argv.slice(2);
const timing = JSON.parse(fs.readFileSync('src/video/shot_timing.json')); timing.segs = timing.shots.map((s,i,a)=>({id:s.k,start:s.start,dur:(a[i+1]?a[i+1].start:timing.total)-s.start}));
fs.mkdirSync(outdir, {recursive: true});
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const browserExecutable = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : null;
const composition = await selectComposition({serveUrl, id: 'Rome', inputProps: {audio: false}, browserExecutable});
for (const s of timing.segs) {
  if (ids.length && !ids.includes(s.id)) continue;
  const fr = Math.min(Math.round((s.start + Math.min(+off, s.dur - 0.2)) * 30), composition.durationInFrames - 1);
  await renderStill({composition, serveUrl, output: `${outdir}/${s.id}.png`, frame: fr, inputProps: {audio: false}, browserExecutable, scale: 0.5});
  console.log(s.id, fr);
}
