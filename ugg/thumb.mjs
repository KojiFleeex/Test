import {bundle} from '@remotion/bundler';
import {selectComposition, renderStill} from '@remotion/renderer';
const [id, out] = process.argv.slice(2);
const browserExecutable = '/opt/pw-browsers/chromium';
const serveUrl = await bundle({entryPoint: new URL('./src/index.ts', import.meta.url).pathname});
const composition = await selectComposition({serveUrl, id, browserExecutable});
await renderStill({composition, serveUrl, output: out, frame: 0, scale: 1, browserExecutable});
console.log('done', out);
