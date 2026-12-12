// node render3d.js <ep> [--still t1,t2] [--workers 4] [--fps 30]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path'), fs = require('fs');
const args = process.argv.slice(2); const ep = args[0];
const opt = k => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : null; };
const FPS = +(opt('fps') || 30), WORKERS = +(opt('workers') || 4);
const epDir = path.resolve(__dirname, '../episodes', ep);
const WIDE = args.includes('--wide');
const url = 'file://' + path.resolve(__dirname, 'page.html') + '?ep=' + ep + (WIDE ? '&wide=1' : '');
const FLAGS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files', '--ignore-gpu-blocklist'];
async function openPage(browser) {
  const page = await browser.newPage({ viewport: WIDE ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 } });
  page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
  page.on('pageerror', e => console.error('[pageerror]', e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.READY || window.ERR, null, { timeout: 300000 });
  const err = await page.evaluate(() => window.ERR); if (err) throw new Error(err);
  return page;
}
const grab = async (page, t) => { await page.evaluate(t => window.renderAt(t), t); return page.locator('#wrap').screenshot({ type: 'png' }); };   // v5b: lossless grabs (JPEG q92 + grain smeared edges)
(async () => {
  const browser = await chromium.launch({ args: FLAGS });
  const still = opt('still');
  if (still) {
    const page = await openPage(browser); fs.mkdirSync(path.join(epDir, 'stills'), { recursive: true });
    const info = await page.evaluate(() => ({ n: window.NCARDS, shots: window.SHOTLIST || [], dur: window.DUR }));
    console.log('cards', info.n); if (args.includes('--list')) console.log(JSON.stringify(info.shots));
    let ts = still.split(',');
    if (still === 'shots') { ts = []; const S = info.shots; S.forEach((s, i) => { const e = i + 1 < S.length ? S[i + 1].start : info.dur; ts.push(s.start + .05, (s.start + e) / 2, e - .05); }); }
    for (const t of ts.map(Number)) { const c0 = Date.now(); fs.writeFileSync(path.join(epDir, 'stills', `t${t.toFixed(2)}.png`), await grab(page, t)); console.log('still', t.toFixed(2), (Date.now() - c0) + 'ms'); }
    await browser.close(); return;
  }
  const page0 = await openPage(browser); const dur = +(opt('dur') || await page0.evaluate(() => window.DUR)); const t0 = +(opt('from') || 0); await page0.close();
  const N = Math.ceil((dur - t0) * FPS); const per = Math.ceil(N / WORKERS);
  const parts = [];
  await Promise.all([...Array(WORKERS)].map(async (_, w) => {
    const a = w * per, b = Math.min(N, a + per); if (a >= b) return;
    const file = path.join(epDir, `part${w}.mp4`); parts[w] = file;
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-pix_fmt', 'yuv420p', file], { stdio: ['pipe', 'inherit', 'inherit'] });
    const br = await chromium.launch({ args: FLAGS });
    const page = await openPage(br);
    for (let f = a; f < b; f++) { const buf = await grab(page, t0 + f / FPS); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (w === 0 && f % 30 === 0) console.log(`w0 ${f - a}/${b - a}`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); try { fs.writeFileSync(path.join(epDir, `sfx_cues_w${w}.json`), JSON.stringify(await page.evaluate(() => window.SFX || []))); } catch (e) {} await br.close();
  }));
  await browser.close();
  const list = path.join(epDir, 'parts.txt'); fs.writeFileSync(list, parts.filter(Boolean).map(p => `file '${p}'`).join('\n'));
  await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', path.join(epDir, 'video_noaudio.mp4')], { stdio: 'inherit' }).on('close', r));
  parts.filter(Boolean).forEach(p => fs.unlinkSync(p)); fs.unlinkSync(list);
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
