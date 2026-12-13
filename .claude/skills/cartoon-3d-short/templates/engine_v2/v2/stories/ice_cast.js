// ice_cast.js - look-dev / acting test for v2/icecast.js: every piece on a flat sunny board, camera medium-close on the featured piece.
// Render: node stills.cjs _run_t_story.html out_icecast 0,40,158,196,230,365,420,520,600,660,758,1040,1200,1330,1600,1640,1770,1860,1905 540 960 "story=ice_cast"
import * as THREE from "three";
import { makeIceCast } from "../icecast.js";
import { SPOT, R, END } from "./ice_layout.js";
export const frames = END + 1, fps = 30, preset = "day";
const OVR = {   // per-shot camera tweaks: [from, to, pos offset, look offset(y), fov]
  laugh: { pos: [1.2, 2.3, 55.8], look: [-4.2, 1.5, 48.6], fov: 42 },
  horse: { dist: 7, side: 2.5 },
  king: { pos: [1.2, 2.3, 55.8], look: [-4.2, 1.5, 48.6], fov: 42 },
};
export async function build({ scene }) {
  const words = await (await fetch("/shorts_ice_words.json")).json(), talk = await (await fetch("/shorts_ice_talk.json")).json();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: "#a8b878", roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wood = new THREE.MeshStandardMaterial({ color: "#a87a4a", roughness: 0.8 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(R.hero[1] - R.hero[0], 0.6, R.hero[3] - R.hero[2]), wood); deck.position.set((R.hero[0] + R.hero[1]) / 2, 0.3, (R.hero[2] + R.hero[3]) / 2); deck.receiveShadow = true; scene.add(deck);
  const jetty = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.6, 32), wood); jetty.position.set(SPOT.martDock[0], 0.3, SPOT.martDock[1]); jetty.receiveShadow = true; scene.add(jetty);
  const block = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.8, 2.6), new THREE.MeshPhysicalMaterial({ color: "#bfe8ff", roughness: 0.1, transmission: 0.3, transparent: true, opacity: 0.85 }));
  block.position.set(SPOT.heroBlock[0], 0.6 + 1.4, SPOT.heroBlock[1]); block.castShadow = true; scene.add(block);
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.9), wood); crate.position.set(SPOT.crate[0], 0.95, SPOT.crate[1]); scene.add(crate);
  const IC = makeIceCast(scene, { words, talk }); globalThis.__IC = IC;
  const marks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#ff2fb0" })); scene.add(m); return m; });
  const rig = (f) => {
    const name = IC.featured(f) || "tudor", p = IC.where(name, f) || IC.where("tudor", f) || [0, 0, 0];
    const sh = (() => { let n = null; for (const s of (globalThis.__SHOTS || [])) if (f >= s[1] - 2) n = s[0]; return n; })();
    const o = OVR[sh] || {};
    if (o.pos) return { pos: o.pos, look: o.look, fov: o.fov };
    const d = o.dist || 4.2, sd = o.side || 1.0;
    return { pos: [p[0] + sd, p[1] + 1.55, p[2] + d], look: [p[0], p[1] + 1.15, p[2]], fov: 44 };
  };
  const { SHOTS } = await import("./ice_layout.js"); globalThis.__SHOTS = SHOTS;
  return { rig, lookAt: () => ({ preset: "day", over: { relAz: 35, fogDensity: 0, envI: 0.9 } }),
    shadowFocus: (f) => { const r = rig(f); return r.look; }, shadowRadius: () => 10, mbAt: () => 0,
    update(f, camera) {
      IC.act(f, f / 30, { cam: camera });
      const H = IC.holds(); marks.forEach((m, i) => { m.visible = !!H[i]; if (H[i]) { if (H[i].hand === "hatTop") IC.hatTop(H[i].piece, m.position); else IC.handPos(H[i].piece, H[i].hand, m.position); } });
    } };
}
