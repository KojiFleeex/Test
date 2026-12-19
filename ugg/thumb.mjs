import fs from 'fs';
import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
const [id, out] = process.argv.slice(2);
const browserExecutable = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : null;
const serveUrl = await bundle({entryPoint: 'src/index.ts'});
const composition = await selectComposition({serveUrl, id, browserExecutable});
await renderStill({composition, serveUrl, output: out, frame: 0, scale: 1, browserExecutable});
console.log('done', out);
