// Render an episode's frames with headless Chromium and pipe them to ffmpeg.
// Usage: node render.js <episode_dir> [--from s] [--to s] [--still t1,t2,...] [--fps 30]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');

const args = process.argv.slice(2);
const ep = path.resolve(args[0]);
const opt = n => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : null; };
const fps = +(opt('fps') || 30);
const TL = JSON.parse(fs.readFileSync(path.join(ep, 'timeline.json')));
const [Wd, Hd] = TL.format === 'short' ? [1080, 1920] : [1920, 1080];
const eng = __dirname;
const html = `<!doctype html><html><body style="margin:0;background:#000">
<svg id="svg" xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Hd}" viewBox="0 0 ${Wd} ${Hd}"></svg>
<script>var FW = ${Wd}, FH = ${Hd};</script>
<script>${fs.readFileSync(path.join(eng, 'lib.js'))}</script>
<script>${fs.readFileSync(path.join(eng, 'blocky.js'))}</script>
<script>${fs.readFileSync(path.join(ep, 'scenes.js'))}</script>
<script>${fs.readFileSync(path.join(eng, 'frame.js'))}</script>
<script>var TL = ${JSON.stringify(TL)};</script></body></html>`;

async function makePage(browser) {
  const page = await browser.newPage({ viewport: { width: Wd, height: Hd }, deviceScaleFactor: 1 });
  page.on('pageerror', e => { console.error('PAGE ERROR', e.message); process.exit(1); });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  return page;
}

(async () => {
  const browser = await chromium.launch();
  const stills = opt('still');
  if (stills) {
    const page = await makePage(browser);
    fs.mkdirSync(path.join(ep, 'stills'), { recursive: true });
    for (const s of stills.split(',')) {
      await page.evaluate(t => render(t), +s);
      await page.screenshot({ path: path.join(ep, 'stills', `t${(+s).toFixed(2)}.png`) });
    }
    await browser.close(); return;
  }
  const from = +(opt('from') || 0), to = +(opt('to') || TL.duration);
  const N = Math.round((to - from) * fps);
  const workers = +(opt('workers') || 4);
  const per = Math.ceil(N / workers);
  const parts = [];
  const t0 = Date.now();
  await Promise.all([...Array(workers).keys()].map(async w => {
    const a = w * per, b = Math.min(N, a + per);
    if (a >= b) return;
    const page = await makePage(browser);
    const out = path.join(ep, `part${w}.mp4`); parts[w] = out;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out]);
    for (let f = a; f < b; f++) {
      await page.evaluate(t => render(t), from + f / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (w === 0 && f % 60 === 0) console.log(`frame ${f}/${b} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }));
  fs.writeFileSync(path.join(ep, 'parts.txt'), parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(ep, 'parts.txt'), '-c', 'copy', path.join(ep, 'video_noaudio.mp4')]).on('close', r));
  parts.filter(Boolean).forEach(p => fs.unlinkSync(p)); fs.unlinkSync(path.join(ep, 'parts.txt'));
  console.log('done in', ((Date.now() - t0) / 1000).toFixed(0), 's');
  await browser.close();
})();
