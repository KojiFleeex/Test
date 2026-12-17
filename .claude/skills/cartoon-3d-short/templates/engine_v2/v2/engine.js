// v2 ENGINE: one renderer + scene + look + post, driven by a STORY module. Identical code runs in the test harness
// (window.renderFrame) and in Remotion (V2Short.tsx) - what you test is what you ship.
//
// A story module exports:
//   frames: number (total), fps = 30
//   async build(ctx) -> { rig(f) -> camera state {pos,look,fov,roll}   (camera.js rigs)
//                         update(f, camera) -> void                     (pose world + characters for frame f)
//                         lookAt?(f) -> preset name | {preset, over}    (light per beat; changes rebake the env map)
//                         dofAt?(f) -> {focus (m), range, bokeh}        (0 bokeh = sharp; ref: DOF on CU/MS only)
//                         shadowFocus?(f) -> [x,y,z], shadowRadius?(f)
//                         mbAt?(f) -> motion blur strength (default 0.5 = 180 deg shutter)   [only used if shutter accumulation is off]
//                         shutterAt?(f) -> {deg, n} temporal shutter (DEFAULT ON, see SHUTTER below): n sub-frames inside the
//                                          shutter are rendered and averaged -> real blur of SUBJECTS (bird, wings), not only of
//                                          the camera. n omitted = adaptive from camera + motionPx. {n:1} = sharp.
//                         motionPx?(f) -> fastest subject speed in px/frame at 1080 wide (drives adaptive n; camera is measured)
//                         cutAt?(f) -> true if f is the first frame of a shot (shutter never reaches across a cut)
//                         timeAt?(f) -> sky/cloud time in s (time-lapse: run faster than f/30)
//                         afterLook?(f, camera) -> per-frame tweaks after look.update (e.g. animated sun)
//                         post?(post, ctx) -> once, after makePost (extra passes, e.g. sunfx.addSunFlare) }
//   ctx = { THREE, scene, camera, renderer, look, w, h }
import * as THREE from "three";
import { Look, makeRenderer } from "./look.js";
import { makePost } from "./post.js";
import { applyCam, vpAt } from "./camera.js";

// [CM-44] Shared motion-blur standard (2026-12-17, Cher Ami V3 root cause): the old post MotionBlurEffect only reprojects the
// CAMERA, so a tracked subject (bird in a follow shot) got smeared while the world it flies past stayed sharp, and stories set
// mbAt=0 in previews, so nobody saw it before the final export. Now every frame is a real shutter: n sub-frames at
// f + (i/(n-1) - 0.5) * deg/360, averaged in float. Previews and finals go through the same path (no PICK switch).
export const SHUTTER = { deg: 144, maxN: 24, minN: 4, pxPerSample: 3 };   // <= 3 px between samples: no visible copies (V3 test F885: 9 samples on wings = stepped)

export async function createEngine(canvas, story, { w = 1080, h = 1920, msaa = 4, preset } = {}) {
  const renderer = makeRenderer({ canvas });
  renderer.setPixelRatio(1);
  renderer.localClippingEnabled = true;
  renderer.setSize(w, h, false);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 6000);
  const first = story.lookAt ? null : preset;
  const look = new Look(renderer, preset ?? "day").attach(scene);
  const overlay = new THREE.Scene();   // drawn AFTER post: labels/plaques never get DOF or motion blur
  const ctx = { THREE, scene, camera, renderer, look, w, h, overlay };
  const S = await story.build(ctx);
  const post = makePost(renderer, scene, camera, look, w, h, { msaa });
  if (S.post) S.post(post, ctx);                 // opt-in: story adds its own post passes (sunfx.js flare)
  let lastLook = first;
  // accumulation canvas lies over the GL canvas (screenshot = what the viewer sees); float sum in JS for precision
  let acc = null, accSum = null;
  function accCanvas() {
    if (acc) return acc;
    acc = document.createElement("canvas"); acc.width = w; acc.height = h;
    const r = canvas.getBoundingClientRect();
    Object.assign(acc.style, { position: "absolute", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", pointerEvents: "none" });
    canvas.parentNode.appendChild(acc); accSum = new Float32Array(w * h * 4); return acc;
  }
  const camPx = (fa, fb) => {   // screen motion of 5 probe points at focus depth between fa and fb (px at 1080 wide)
    const A = vpAt(S.rig, fa, camera), B = vpAt(S.rig, fb, camera), inv = A.clone().invert(); let m = 0;
    for (const [x, y] of [[0, 0], [-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
      const p = new THREE.Vector4(x, y, 0.98, 1).applyMatrix4(inv); p.divideScalar(p.w);
      const q = p.clone().applyMatrix4(B); q.divideScalar(q.w);
      m = Math.max(m, Math.hypot(q.x - x, q.y - y) * 540);
    }
    return m;
  };
  function shutterFor(f) {
    const sh = { deg: SHUTTER.deg, ...(S.shutterAt ? S.shutterAt(f) || {} : {}) };
    const open = sh.deg / 360;
    if (sh.n == null) {
      let px = S.motionPx ? S.motionPx(f) || 0 : 0;
      try { px = Math.max(px, camPx(f - 0.5, f + 0.5)); } catch (e) {}
      sh.n = Math.max(1, Math.min(SHUTTER.maxN, Math.ceil((px * open) / SHUTTER.pxPerSample)));
      if (sh.n < SHUTTER.minN) sh.n = 1;   // V3 v560: 2 samples on a near-static camera turned a fast head turn into TWO sharp faces.
                                           // Below minN the camera blur is < ~9 px (invisible) -> render sharp; real blur only with enough samples.
    }
    let a = f - open / 2, b = f + open / 2;
    if (S.cutAt && S.cutAt(f)) a = f;                       // first frame of a shot: no samples from the previous shot
    if (S.cutAt && S.cutAt(f + 1)) b = Math.min(b, f + 0.49);
    return { ...sh, a, b };
  }

  async function drawAt(fs, fCam, mbOn) {   // one full render at (fractional) story time fs
    const f = fs;
    applyCam(camera, S.rig(f));
    S.update(f, camera);
    const sf = S.shadowFocus ? new THREE.Vector3(...S.shadowFocus(fCam)) : undefined;
    look.update(camera, sf, S.shadowRadius ? S.shadowRadius(fCam) : 40, S.timeAt ? S.timeAt(f) : f / 30);
    if (S.afterLook) S.afterLook(f, camera);
    const d = S.dofAt ? S.dofAt(fCam) : { focus: 10, range: 6, bokeh: 0 };   // focus/DOF from the frame centre: no focus breathing inside the shutter
    post.update({ ...d, prevVP: mbOn && f > 0 ? vpAt(S.rig, f - 1, camera) : null, mb: mbOn ? (S.mbAt ? S.mbAt(f) : 0.5) : 0 });
    post.render();
    if (overlay.children.length) { const ac = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(overlay, camera); renderer.autoClear = ac; }
  }

  async function renderFrame(f) {
    if (S.lookAt) {
      const L = S.lookAt(f), key = JSON.stringify(L);
      if (key !== lastLook) {
        const name = typeof L === "string" ? L : L.preset;
        look.p = structuredClone((await import("./look.js")).LOOKS[name]);
        look.apply(typeof L === "string" ? {} : L.over || {});
        post.bloom.luminanceMaterial.threshold = look.p.bloom.threshold; post.bloom.intensity = look.p.bloom.intensity;
        post.rays.blendMode.opacity.value = look.p.godrays;
        post.ao.configuration.aoRadius = look.p.ao.radius; post.ao.configuration.intensity = look.p.ao.intensity;
        lastLook = key;
      }
    }
    const sh = globalThis.__NO_SHUTTER ? { n: 0 } : shutterFor(f);
    renderFrame.last = sh;
    if (sh.n <= 1) { await drawAt(f, f, sh.n === 0); if (acc) acc.style.display = "none"; return; }   // n 0 = legacy reprojection blur (opt-out only)
    applyCam(camera, S.rig(f)); globalThis.__FACE_LOCK = 0; S.update(f, camera); globalThis.__FACE_LOCK = 1;   // [CM-51] faces fixed at the frame centre
    const c2 = accCanvas().getContext("2d", { willReadFrequently: true }); accSum.fill(0);
    for (let i = 0; i < sh.n; i++) {
      await drawAt(sh.a + ((sh.b - sh.a) * i) / (sh.n - 1), f, false);
      c2.drawImage(canvas, 0, 0, w, h);
      const px = c2.getImageData(0, 0, w, h).data;
      for (let k = 0; k < px.length; k++) accSum[k] += px[k];
    }
    const img = c2.createImageData(w, h), inv = 1 / sh.n;
    for (let k = 0; k < accSum.length; k++) img.data[k] = accSum[k] * inv + 0.5;
    globalThis.__FACE_LOCK = 0;
    c2.putImageData(img, 0, 0); acc.style.display = "block";
    applyCam(camera, S.rig(f)); S.update(f, camera);          // leave the scene at the frame centre for probes
  }
  return { renderFrame, frames: story.frames, renderer, scene, camera, look, post, story: S };   // story: S for probes (camcheck.cjs)
}
