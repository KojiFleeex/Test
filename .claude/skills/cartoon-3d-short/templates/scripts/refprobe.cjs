// refprobe.cjs (2026-12-14): PARAMETERS of one rendered frame for the reference-scene library (`regie_qa.py refshot`).
// usage: node refprobe.cjs <out.json> "<query, e.g. story=ice>" <frame>
// Renders the frame through the real engine (renderFrame), then records: camera (pos, look, fov, roll, near), DOF, motion blur,
// the active look preset (light/grade values), the visible lights, tone mapping, and - from a 144x256 id probe - the meshes
// that cover most of the frame with their material parameters (type, colour, emissive, roughness, metalness, opacity, ...).
const path = require("path"), fs = require("fs"), http = require("http");
const ENG = path.resolve(__dirname, "../engine_v2");
const { chromium } = require(ENG + "/node_modules/playwright");
const [, , OUT, Q = "story=demo", FR = "0"] = process.argv;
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
  const res = await pg.evaluate(async (f) => {
    const THREE = await import("three");
    const E = window.__eng, S = E.story, cam = E.camera, scene = E.scene, R = E.renderer;
    if (!S) return { error: "engine.js gibt story nicht heraus" };
    await E.renderFrame(f);
    const r3 = (v) => (typeof v === "number" ? +v.toFixed(3) : v), hex = (c) => (c && c.isColor ? "#" + c.getHexString() : undefined);
    const clean = (o, d = 0) => { if (o === null || typeof o !== "object") return r3(o); if (o.isColor) return hex(o); if (d > 3) return undefined;
      if (Array.isArray(o)) return o.slice(0, 8).map((x) => clean(x, d + 1)); const q = {}; for (const [k, v] of Object.entries(o)) { if (typeof v === "function" || (v && v.isTexture)) continue; const c = clean(v, d + 1); if (c !== undefined) q[k] = c; } return q; };
    const rig = S.rig(f), dof = S.dofAt ? S.dofAt(f) : null;
    const lights = []; scene.traverse((o) => { if (!o.isLight || !o.visible || o.intensity <= 0) return; const p = new THREE.Vector3(); o.getWorldPosition(p);
      lights.push({ type: o.type, name: o.name || undefined, color: hex(o.color), ground: hex(o.groundColor), intensity: r3(o.intensity), pos: p.toArray().map(r3), castShadow: o.castShadow || undefined }); });
    // id probe: which meshes cover the frame
    const meshes = []; let id = 0; const hide = [];
    scene.traverse((o) => { if (o.isPoints || o.isLine || o.isSprite) { hide.push(o); return; } if (!(o.isMesh || o.isInstancedMesh) || !o.geometry) return;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      if (o.geometry.boundingSphere && o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() > 400) { hide.push(o); return; }   // sky dome = sky share
      o.userData.__rp = ++id; meshes.push(o); });
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, clipping: true, uniforms: { oid: { value: 0 } },
      vertexShader: `#include <common>
#include <clipping_planes_pars_vertex>
void main(){
#include <begin_vertex>
#include <project_vertex>
#include <clipping_planes_vertex>
}`, fragmentShader: `#include <clipping_planes_pars_fragment>
uniform float oid;
void main(){
#include <clipping_planes_fragment>
gl_FragColor = vec4(oid, 0.0, 0.0, 1.0); }` });
    const W = 144, H = 256, rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: true }), px = new Float32Array(W * H * 4);
    const cb = meshes.map((m) => m.onBeforeRender), vis = hide.map((o) => o.visible), bg = scene.background;
    meshes.forEach((m) => (m.onBeforeRender = (r, sc) => { if (sc.overrideMaterial === mat) { mat.uniforms.oid.value = m.userData.__rp; mat.uniformsNeedUpdate = true; } }));
    hide.forEach((o) => (o.visible = false)); scene.background = null; scene.overrideMaterial = mat;
    const rt0 = R.getRenderTarget(), at = R.autoClear; R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.autoClear = true; R.clear(); R.render(scene, cam); R.readRenderTargetPixels(rt, 0, 0, W, H, px);
    R.setRenderTarget(rt0); R.autoClear = at; scene.overrideMaterial = null; scene.background = bg; hide.forEach((o, i) => (o.visible = vis[i])); meshes.forEach((m, i) => (m.onBeforeRender = cb[i]));
    const cnt = {}; let sky = 0; for (let i = 0; i < W * H; i++) { if (px[i * 4 + 3] < 0.5) { sky++; continue; } const o = Math.round(px[i * 4]); cnt[o] = (cnt[o] || 0) + 1; }
    const byId = Object.fromEntries(meshes.map((m) => [m.userData.__rp, m]));
    const nameOf = (m) => { for (let x = m; x; x = x.parent) if (x.name) return x.name; return m.geometry.type; };
    const grp = {}; for (const [k, c] of Object.entries(cnt)) { const m = byId[k]; if (!m) continue; const n = nameOf(m); const g = (grp[n] = grp[n] || { c: 0, best: null, bc: 0 }); g.c += c; if (c > g.bc) { g.bc = c; g.best = m; } }
    const cover = Object.entries(grp).sort((a, b) => b[1].c - a[1].c).slice(0, 8).map(([n, g]) => { const m = g.best, c = g.c; const M = [].concat(m.material)[0] || {};
      return { name: n, share: +(c / (W * H)).toFixed(3), material: { type: M.type, color: hex(M.color), emissive: hex(M.emissive), emissiveIntensity: r3(M.emissiveIntensity),
        roughness: r3(M.roughness), metalness: r3(M.metalness), opacity: M.transparent ? r3(M.opacity) : undefined, transmission: r3(M.transmission || undefined), ior: M.transmission ? r3(M.ior) : undefined,
        clearcoat: r3(M.clearcoat || undefined), envMapIntensity: r3(M.envMapIntensity), vertexColors: M.vertexColors || undefined, map: M.map ? true : undefined } }; }).filter(Boolean);
    const L0 = S.lookAt ? S.lookAt(f) : null, preset = L0 ? (typeof L0 === "string" ? L0 : L0.preset) : null;
    return { frame: f, preset, camera: { pos: cam.position.toArray().map(r3), look: rig.look ? rig.look.map(r3) : null, fov: r3(cam.fov), roll: r3(rig.roll || 0), near: r3(cam.near), far: r3(cam.far) },
      dof: dof ? clean(dof) : null, motionBlur: r3(S.mbAt ? S.mbAt(f) : null), look: clean(E.look.p), lights: lights.slice(0, 12),
      render: { toneMapping: R.toneMapping, exposure: r3(R.toneMappingExposure) }, skyShare: +(sky / (W * H)).toFixed(3), cover };
  }, +FR);
  if (res.error) console.log("FEHLER", res.error); else console.log(`refprobe: Frame ${FR}, ${res.cover.length} Hauptflächen, ${res.lights.length} Lichter`);
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1)); await b.close(); srv.close();
});
