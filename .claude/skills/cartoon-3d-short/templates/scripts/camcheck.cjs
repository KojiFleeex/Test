// camcheck.cjs (2026-12-13): camera MATH per engine frame, no rendering. Evaluated by `regie_qa.py camcheck`.
// usage: node camcheck.cjs <out.json> "<query, e.g. story=ice>" [f0=0] [f1=last]
// Per frame: camera position, forward, look point, fov, near, DOF (focus/range/bokeh), motion blur, and from a tiny
// GPU probe render (72x128, own camera near = near/25, DoubleSide override material writing depth, facing and object id):
//   clipF  = share of drawn pixels CLOSER than the real near plane (= geometry the real camera cuts open), clip = object names
//   backF  = share of drawn pixels showing BACK faces (BackSide materials = seen from inside on purpose, not counted) (> .5 = camera inside or behind an object / under the ground), back = names
//   inF    = share of the frame lying in the sharp zone (|depth - focus| < max(.4 range, 5 % focus)); ~0 = focus on empty depth
//   dc     = depth at the frame centre, dmin = closest surface in view
// Limits: material clipping planes (dollhouse cuts) are ignored by the probe; points/sprites/lines and spheres > 400 m
// (sky dome), materials without depthWrite (glows, god-ray sun, FX) and objects with userData.noCamCheck are hidden.
const path = require("path"), fs = require("fs"), http = require("http");
const ENG = path.resolve(__dirname, "../engine_v2");
const { chromium } = require(ENG + "/node_modules/playwright");
const [, , OUT, Q = "story=demo", F0 = "0", F1 = "-1"] = process.argv; const DBG = !!process.env.CCDBG;
const html = fs.readFileSync(path.join(ENG, "t_story.html"), "utf8").replace("<!--#importmap-->", fs.readFileSync(path.join(ENG, "importmap.html"), "utf8"));
fs.writeFileSync(path.join(ENG, "_run_t_story.html"), html);
const types = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json" };
const srv = http.createServer((rq, r) => { const p = path.join(ENG, decodeURIComponent(rq.url.split("?")[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "Content-Type": types[path.extname(p)] || "application/octet-stream" }); r.end(d); }); }).listen(0, async () => {
  const b = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] });
  const pg = await b.newPage({ viewport: { width: 360, height: 640 } });
  pg.on("pageerror", (e) => console.log("[err]", e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=360&h=640&${Q}`);
  await pg.waitForFunction("window.__ready===true", null, { timeout: 600000 });
  const t0 = Date.now();
  if (DBG) await pg.evaluate(() => { globalThis.__CCDBG = 1; });
  const res = await pg.evaluate(async ([f0, f1]) => {
    const THREE = await import("three"), { applyCam } = await import("/v2/camera.js");
    const E = window.__eng, S = E.story, cam = E.camera, scene = E.scene;
    if (!S) return { error: "engine.js gibt story nicht heraus (return { ..., story: S })" };
    const N = f1 < 0 ? E.frames : f1 + 1, out = [], R = E.renderer, W = 72, H = 128;
    const meshes = [], hide = []; let id = 0;
    scene.traverse((o) => { if (o.isPoints || o.isLine || o.isSprite) { hide.push(o); return; }
      if (!(o.isMesh || o.isInstancedMesh) || !o.geometry) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      if (o.userData.noCamCheck || [].concat(o.material).every((x) => !x || x.depthWrite === false || x.visible === false) || (o.geometry.boundingSphere && o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 400)) { hide.push(o); return; }
      o.userData.__cc = ++id; meshes.push(o); });
    const inner = new Set(meshes.filter((m) => [].concat(m.material).some((x) => x && x.side === THREE.BackSide)).map((m) => m.userData.__cc));   // seen from inside on purpose
    const names = {}; for (const m of meshes) { let n = null; for (let x = m; x; x = x.parent) if (x.name) { n = x.name; break; } names[m.userData.__cc] = n || m.geometry.type; }
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, uniforms: { oid: { value: 0 } },
      vertexShader: `#include <common>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
varying float vD;
void main(){
#include <begin_vertex>
#include <morphtarget_vertex>
#include <skinning_vertex>
#include <project_vertex>
#include <clipping_planes_vertex>
vD = -mvPosition.z; }`,
      fragmentShader: `#include <clipping_planes_pars_fragment>
uniform float oid; varying float vD;
void main(){
#include <clipping_planes_fragment>
gl_FragColor = vec4(gl_FrontFacing ? 1.0 : 0.0, vD, oid, 1.0); }` });
    const before = (m, s) => { if (s.overrideMaterial === mat) { mat.uniforms.oid.value = m.userData.__cc || 0; mat.uniformsNeedUpdate = true; } };
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: true }), px = new Float32Array(W * H * 4);
    const P = new THREE.Vector3(), FW = new THREE.Vector3();
    for (let f = f0; f < N; f++) {
      const r = S.rig(f); applyCam(cam, r); S.update(f, cam); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
      cam.getWorldPosition(P); cam.getWorldDirection(FW); const near = cam.near;
      const vis0 = hide.map((o) => o.visible), bg = scene.background, cb = [...meshes.map((m) => m.onBeforeRender)];
      hide.forEach((o) => (o.visible = false)); scene.background = null; meshes.forEach((m) => (m.onBeforeRender = (r, sc) => before(m, sc)));
      scene.overrideMaterial = mat; cam.near = Math.max(1e-4, near / 25); cam.updateProjectionMatrix();
      const cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), rt0 = R.getRenderTarget(), at = R.autoClear;
      R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.autoClear = true; R.clear(); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px);
      R.setRenderTarget(rt0); R.setClearColor(cc, ca); R.autoClear = at;
      scene.overrideMaterial = null; cam.near = near; cam.updateProjectionMatrix(); hide.forEach((o, i) => (o.visible = vis0[i])); scene.background = bg; meshes.forEach((m, i) => (m.onBeforeRender = cb[i]));
      const d = S.dofAt ? S.dofAt(f) : null, fz = d && d.bokeh > 0.3 ? +d.focus : null, fb = d ? Math.max(0.4 * +d.range, 0.05 * +d.focus) : 0;
      let n = 0, nc = 0, nb = 0, nf = 0, dmin = 1e9; const cn = {}, bn = {};
      for (let i = 0; i < W * H; i++) { if (px[i * 4 + 3] < 0.5) continue; n++; const d = px[i * 4 + 1], o = Math.round(px[i * 4 + 2]); if (d < dmin) dmin = d;
        if (fz !== null && Math.abs(d - fz) < fb) nf++;
        if (d < near) { nc++; cn[o] = (cn[o] || 0) + 1; } if (px[i * 4] < 0.5 && !inner.has(o)) { nb++; bn[o] = (bn[o] || 0) + 1; } }
      if (globalThis.__CCDBG && f === f0) globalThis.__BN = bn;
      const ci = ((H >> 1) * W + (W >> 1)) * 4, dc = px[ci + 3] > 0.5 ? +px[ci + 1].toFixed(3) : null;
      const top = (h) => Object.entries(h).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => names[k] || k);
      const L = r.look ? new THREE.Vector3(...r.look) : null;
      out.push({ f, p: [P.x, P.y, P.z].map((v) => +v.toFixed(4)), fw: [FW.x, FW.y, FW.z].map((v) => +v.toFixed(5)),
        dl: L ? +L.sub(P).dot(FW).toFixed(3) : null, fov: +cam.fov.toFixed(3), near: +near.toFixed(4),
        focus: d ? +(+d.focus).toFixed(3) : null, range: d ? +(+d.range).toFixed(3) : null, bokeh: d ? +(+d.bokeh).toFixed(2) : 0,
        mb: +(S.mbAt ? S.mbAt(f) : 0.5).toFixed(2), dc, dmin: n ? +dmin.toFixed(3) : null,
        clipF: n ? +(nc / n).toFixed(3) : 0, inF: fz !== null ? +(nf / (W * H)).toFixed(3) : null, backF: n ? +(nb / n).toFixed(3) : 0, clip: nc ? top(cn) : [], back: nb / Math.max(1, n) > 0.2 ? top(bn) : [] });
    }
    const dbg = globalThis.__CCDBG ? Object.entries(globalThis.__BN || {}).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, c]) => { const m = meshes.find((q) => q.userData.__cc == k); if (!m) return [k, c];
      const ws = new THREE.Vector3(); m.getWorldScale(ws); const ch = []; for (let x = m.parent; x && ch.length < 4; x = x.parent) ch.push(x.name || x.type);
      return [k, c, m.material?.type, m.material?.side, m.geometry.type, m.geometry.parameters ? JSON.stringify(m.geometry.parameters) : "", ws.toArray().map((v) => +v.toFixed(2)).join(","), ch.join("<"), m.isInstancedMesh ? "inst" + m.count : ""]; }) : null;
    return { frames: out, meshes: meshes.length, dbg };
  }, [+F0, +F1]);
  if (res.error) console.log("FEHLER", res.error); else console.log(`camcheck: ${res.frames.length} Frames, ${res.meshes} Meshes, ${((Date.now() - t0) / 1000) | 0} s`);
  if (DBG) console.log(JSON.stringify(res.dbg)); fs.writeFileSync(OUT, JSON.stringify(res)); await b.close(); srv.close();
});
