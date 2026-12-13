// Blur probe (2026-12-13): per engine frame, how blurred every visible piece's HEAD is under the story's DOF - no rendering.
// usage (from anywhere): node blur_probe.cjs <out.json> [story=molasses] [frames=1999]   then: python blur_report.py <out.json>
// Needs in the story: "const cast = [...]; globalThis.__CH = { X, kid, crowd };" and the build ending in "    return out;\n}" (patched on the fly).
const ENG = require("path").resolve(__dirname, "../engine_v2");
const [,, OUT, STORY = "molasses", NF = "1999"] = process.argv; const MOL = ENG + "/v2/stories/" + STORY + ".js";
const { chromium } = require(ENG + "/node_modules/playwright"); const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const srv = http.createServer((rq, r) => { let p = path.join(ENG, decodeURIComponent(rq.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return }
  if (path.resolve(p) === path.resolve(MOL)) { let s = d.toString(); s = s.replace("    return out;\n}", "    globalThis.__MOL = out; return out;\n}").replace("globalThis.__CH = { X, kid, crowd };", "globalThis.__CH = { X, kid, crowd }; globalThis.__CAST = cast;");
    if (!s.includes("__MOL = out") || !s.includes("__CAST = cast")) { console.log("ANCHOR MISSING"); } d = Buffer.from(s); }
  r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); r.end(d) }) }).listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 540, height: 960 } });
  pg.on('pageerror', e => console.log('[err]', e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=540&h=960&story=${STORY}`);
  await pg.waitForFunction('window.__ready===true', null, { timeout: 600000 });
  const res = await pg.evaluate(async (nf) => {
    const THREE = await import("three"), { applyCam } = await import("/v2/camera.js");
    const M = globalThis.__MOL, cam = window.__eng.camera, out = [], bx = new THREE.Box3(), v = new THREE.Vector3(), h = new THREE.Vector3();
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let f = 0; f < nf; f++) {
      const r = M.rig(f); applyCam(cam, r); M.update(f, cam); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      const d = M.dofAt(f), figs = [];
      for (const p of globalThis.__CAST) { if (!p.object.visible) continue; p.object.updateMatrixWorld(true); bx.setFromObject(p.object);
        const c = []; for (const x of [bx.min.x, bx.max.x]) for (const y of [bx.min.y, bx.max.y]) for (const z of [bx.min.z, bx.max.z]) { v.set(x, y, z).project(cam); c.push(v.clone()); }
        if (c.every((q) => q.z > 1)) continue;
        const ys = c.map((q) => q.y), xs = c.map((q) => q.x), y0 = Math.max(-1, Math.min(...ys)), y1 = Math.min(1, Math.max(...ys)), x0 = Math.max(-1, Math.min(...xs)), x1 = Math.min(1, Math.max(...xs));
        if (y1 <= y0 || x1 <= x0) continue;
        p.anchor("head", h); const hs = h.clone().project(cam); const inF = Math.abs(hs.x) < 1 && Math.abs(hs.y) < 1 && hs.z < 1;
        const z = -h.clone().applyMatrix4(cam.matrixWorldInverse).z;   // view depth of the head
        const Rr = Math.max(1e-3, d.range - cam.near), m = d.bokeh > 0 ? ss(0.4 * Rr, Rr, Math.abs(z - d.focus)) : 0;
        const n = cam.near, F = cam.far, dep = (F * (z - n)) / (z * (F - n)), z0 = (0.1 * F) / (F - (F - 0.1) * dep), mo = d.bokeh > 0 ? ss(0, Math.max(1e-3, d.range - 0.1), Math.abs(z0 - d.focus)) : 0;
        figs.push({ old: +(mo * d.bokeh).toFixed(2), i: globalThis.__CAST.indexOf(p), sz: +((y1 - y0) / 2).toFixed(3), inF, z: +z.toFixed(2), blur: +(m * d.bokeh).toFixed(2), sx: +hs.x.toFixed(2), sy: +hs.y.toFixed(2) });
      }
      out.push({ f, bokeh: +d.bokeh.toFixed(2), focus: +d.focus.toFixed(2), range: +d.range.toFixed(2), near: +cam.near.toFixed(3), mb: +(M.mbAt ? M.mbAt(f) : 0).toFixed(2), figs });
    } return out; }, +NF);
  fs.writeFileSync(OUT, JSON.stringify(res)); await b.close(); srv.close(); });
