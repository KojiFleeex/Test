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
//                         mbAt?(f) -> motion blur strength (default 0.5 = 180 deg shutter)
//                         timeAt?(f) -> sky/cloud time in s (time-lapse: run faster than f/30)
//                         afterLook?(f, camera) -> per-frame tweaks after look.update (e.g. animated sun)
//                         post?(post, ctx) -> once, after makePost (extra passes, e.g. sunfx.addSunFlare) }
//   ctx = { THREE, scene, camera, renderer, look, w, h }
import * as THREE from "three";
import { Look, makeRenderer } from "./look.js";
import { makePost } from "./post.js";
import { applyCam, vpAt } from "./camera.js";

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
    applyCam(camera, S.rig(f));
    S.update(f, camera);
    const sf = S.shadowFocus ? new THREE.Vector3(...S.shadowFocus(f)) : undefined;
    look.update(camera, sf, S.shadowRadius ? S.shadowRadius(f) : 40, S.timeAt ? S.timeAt(f) : f / 30);
    if (S.afterLook) S.afterLook(f, camera);
    const d = S.dofAt ? S.dofAt(f) : { focus: 10, range: 6, bokeh: 0 };
    post.update({ ...d, prevVP: f > 0 ? vpAt(S.rig, f - 1, camera) : null, mb: S.mbAt ? S.mbAt(f) : 0.5 });
    post.render();
    if (overlay.children.length) { const ac = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(overlay, camera); renderer.autoClear = ac; }
  }
  return { renderFrame, frames: story.frames, renderer, scene, camera, look, post, story: S };   // story: S for probes (camcheck.cjs)
}
