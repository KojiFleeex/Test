// hud.js — screen overlay compositor shared by text.js and mg.js (OWNER: MG). Shot authors never call this directly.
// Draws AFTER the whole post chain (outline / DoF / grade / grain) so MG + text stay crisp and keep their exact colours.
//   getHud(core) -> singleton { W, H, g (2D ctx of the full-screen HUD canvas), add(z, fn(g, cam)), plane(), clear(),
//                               project(world V3|[x,y,z]) -> [px, py, inFront] (call only inside add() callbacks) }
//   Layer order per frame: HUD canvas (all add() callbacks sorted by z, then call order) -> text planes (call order).
//   Queue lifetime: cleared by clear() (fx.reset() via S.use) and after each composer.render(); the dry pass in
//   page.html therefore never accumulates work.
let HUD = null;
export default function getHud(core) {
  if (HUD) return HUD;
  const { THREE, W, H, renderer, composer } = core;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const scene = new THREE.Scene();
  const D = 2200;                                            // overlay camera distance in px (mild perspective for tilts)
  const cam = new THREE.PerspectiveCamera(2 * Math.atan(H / 2 / D) * 180 / Math.PI, W / H, 10, 20000); cam.position.set(0, 0, D);
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
  quad.renderOrder = 0; quad.frustumCulled = false; scene.add(quad);
  // ---- text planes (pooled; each owns a canvas + texture, re-uploaded only when its key changes) ----
  const planes = []; let np = 0;
  function plane() {
    if (np >= planes.length) {
      const c = document.createElement('canvas'); c.width = 64; c.height = 64;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false }));
      m.frustumCulled = false; scene.add(m);
      planes.push({ mesh: m, canvas: c, g: c.getContext('2d'), tex: null, key: null, tw: 0, th: 0 });
    }
    const p = planes[np++]; p.mesh.visible = true; p.mesh.renderOrder = 10 + np; return p;
  }
  // set the plane's texture size (bucketed) and return true if it must be redrawn
  function prep(p, key, w, h) {
    if (p.key === key && p.tex) return false;
    const bw = Math.ceil(w / 128) * 128, bh = Math.ceil(h / 64) * 64;
    if (!p.tex || p.tw !== bw || p.th !== bh) {
      if (p.tex) p.tex.dispose();
      p.canvas.width = bw; p.canvas.height = bh; p.tw = bw; p.th = bh;
      p.tex = new THREE.CanvasTexture(p.canvas); p.tex.colorSpace = THREE.SRGBColorSpace; p.tex.anisotropy = 4;
      p.tex.minFilter = THREE.LinearMipmapLinearFilter; p.mesh.material.map = p.tex; p.mesh.material.needsUpdate = true;
    }
    p.g.setTransform(1, 0, 0, 1, 0, 0); p.g.clearRect(0, 0, bw, bh); p.key = key; p.tex.needsUpdate = true; return true;
  }
  const q = []; let seq = 0, worldCam = null;
  const add = (z, fn) => { q.push({ z, i: seq++, fn }); };
  function clear() { q.length = 0; seq = 0; for (let i = 0; i < np; i++) planes[i].mesh.visible = false; np = 0; }
  const _v = new THREE.Vector3();
  function project(p) {
    _v.set(...(Array.isArray(p) ? p : [p.x, p.y, p.z])).project(worldCam);
    return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * H, _v.z < 1];
  }
  function draw(c) {
    if (!q.length) return;
    worldCam = c; c.updateMatrixWorld();
    q.sort((a, b) => a.z - b.z || a.i - b.i);
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    let hudUsed = false;
    for (const e of q) { g.save(); const r = e.fn(g, c); g.restore(); if (r !== 'plane') hudUsed = true; }
    quad.visible = hudUsed; if (hudUsed) tex.needsUpdate = true;
    const ac = renderer.autoClear, tm = renderer.toneMapping;
    renderer.setRenderTarget(null); renderer.autoClear = false; renderer.toneMapping = THREE.NoToneMapping;
    renderer.render(scene, cam);
    renderer.autoClear = ac; renderer.toneMapping = tm;
  }
  const orig = composer.render.bind(composer);
  composer.render = function (dt) { orig(dt); try { draw(core.cam); } finally { clear(); } };
  // place a plane: centre (px,py) in screen px (y down), size (w,h) px, rotations in degrees, scale s
  function placePlane(p, px, py, w, h, { rx = 0, ry = 0, rz = 0, s = 1, sx = 1, sy = 1, opacity = 1 } = {}) {
    const m = p.mesh; m.position.set(px - W / 2, H / 2 - py, 0);
    m.rotation.set(rx * Math.PI / 180, ry * Math.PI / 180, -rz * Math.PI / 180, 'YXZ');
    m.scale.set(w * s * sx, h * s * sy, 1); m.material.opacity = opacity;
    if (p.tex) { p.tex.repeat.set(w / p.tw, h / p.th); p.tex.offset.set(0, 1 - h / p.th); }
  }
  HUD = { W, H, g, add, plane, prep, placePlane, clear, project, cam, scene };
  return HUD;
}
