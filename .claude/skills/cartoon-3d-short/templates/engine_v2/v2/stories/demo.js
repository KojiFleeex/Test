// DEMO story (5 s): one continuous camera, no cuts - drone follow of a train -> swoop down to two characters ->
// whip pan to the tunnel as the train heads in. Template for new shorts: copy, keep the structure.
import * as THREE from "three";
import { makeTerrain, scatterTrees, scatterRocks, makeRidges } from "../terrain.js";
import * as P from "../props.js";
import { Puppet } from "../rig2d.js";
import { sequence, follow, move, hold, whipPan, withShake } from "../camera.js";

export const frames = 150, fps = 30;
const TRAIN_Z0 = 40, SPEED = 0.42;                    // m per frame, train runs toward -Z
const trainZ = (f) => TRAIN_Z0 - SPEED * f;

export async function build({ scene, look }) {
  look.p = { ...look.p }; look.apply({ fogDensity: 0.0022 });
  const ter = makeTerrain({ biome: "snow", seed: 7, height: 46, size: 900, seg: 360, flat: [{ x: 0, z: 10, r: 52 }] });
  scene.add(ter.group);
  const y0 = ter.heightAt(0, 10);
  const root = new THREE.Group(); root.position.y = y0; scene.add(root);

  const track = P.track({ length: 130 }); track.position.set(0, 0, 0); root.add(track);
  const portal = P.tunnelPortal({ width: 5.2, height: 5.8, icicles: true }); portal.position.set(0, 0, -44); root.add(portal);
  // rock mass the portal sits in
  const rnd = P.rng(5), rockM = P.M("#6b7284", 0.95), snowM = P.M("#f4f6fb", 0.9);
  for (let i = 0; i < 26; i++) {                          // layered rock massif with snow ledges (not a wall)
    const row = i % 3, w = 6 + rnd() * 9, h = 4 + rnd() * 4, d = 6 + rnd() * 6;
    const x = -26 + (i / 26) * 52 + (rnd() - 0.5) * 4, y = row * 4.2, z = -50 - row * 2.5 - rnd() * 2;
    if (Math.abs(x) < 4.5 && row === 0) continue;         // keep the tunnel mouth free
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 1), rockM); r.scale.set(w, h * 1.3, d); r.position.set(x, y + h / 2, z); r.rotation.y = (rnd() - 0.5) * 0.3; root.add(r);
    const sn = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), snowM); sn.scale.set(w * 0.8, 1.2, d * 0.75); sn.position.set(x, y + h * 1.05, z); root.add(sn);
  }
  for (const lp of portal.userData.lampPositions) look.addLamp(root, lp.clone().add(portal.position), "#ffb45e", 25, 10, 0.08);

  const loco = P.locomotive({ body: "#1d2b4f", seed: 3, wheels: "#a32a2a" }); loco.rotation.y = Math.PI; root.add(loco);
  const car = P.railCar({ kind: "passenger", color: "#8c2f25" }); car.rotation.y = Math.PI; root.add(car);
  const railTop = track.userData.railTop ?? 0.505;
  loco.position.y = car.position.y = railTop;
  const headlamp = new THREE.SpotLight("#ffd9a0", 60, 40, 0.5, 0.6, 1.5); root.add(headlamp, headlamp.target);

  scene.add(scatterTrees(ter, { kind: "snowpine", count: 260, area: { x: 0, z: -40, r: 260 }, minDist: 6.5, seed: 4, scale: [0.7, 1.35] }));
  scene.add(scatterTrees(ter, { kind: "snowpine", points: [[9, 18, 1.1], [-8, 4, 1.25], [11, -12, 0.95], [-12, -20, 1.2]] }));
  scene.add(scatterRocks(ter, { count: 30, area: { x: 0, z: 0, r: 90 }, color: "#8d93ab" }));
  for (const [x, z, s] of [[6.8, -4.4, 1], [7.4, -3.2, 2]]) { const b = P.barrel({ seed: s }); b.position.set(x, 0, z); root.add(b); }
  const crt = P.crate({ seed: 4 }); crt.position.set(6.2, 0, -3.2); root.add(crt);
  const lan = P.lantern({}); lan.position.set(3.6, 0, 3.4); root.add(lan);
  const ridges = makeRidges({ look, layers: 3, distance: 650, height: 150, color: "#6c7ba3", color2: "#9aa9cc", snowLine: 0.5 });
  scene.add(ridges);

  const A = new Puppet({ outfit: { kind: "plaid", color: "#c0392b", color2: "#7a1f1f" }, hat: { kind: "beanie", color: "#b03030" }, facial: "beard", seed: 3 });
  const B = new Puppet({ outfit: { kind: "overalls", color: "#3d6fb6", color2: "#e9e2d0" }, hat: { kind: "conductor", color: "#1f2a44" }, seed: 8 });
  A.object.position.set(3.4, 0, 0); B.object.position.set(4.6, 0, -1.4); root.add(A.object, B.object);
  P.shadowAll(root);

  const locoAt = (f) => [0, y0 + 2.2, trainZ(f)];
  const W = (x, y, z) => [x, y0 + y, z];
  const trainCam = follow(locoAt, { offset: [-9, 9, 12], lookOffset: [0, -0.5, -4], lag: 4, fov: 50, orbitDeg: 30 });
  const SHOT2 = { pos: W(8.5, 1.1, 5.5), look: W(3.4, 1.4, -1.2), fov: 38 };
  const rig = withShake(sequence([
    { f: 0, rig: trainCam },
    // hand-over starts EXACTLY where the follow cam is at f52 (no blend through the scene), swoops up and down
    { f: 52, blend: 0, rig: move(trainCam(52), SHOT2, 52, 40, "inOutSine", 9) },
    { f: 92, blend: 0, rig: hold({ ...SHOT2, push: 0.9, drift: [-0.03, 0, 0] }, 92) },
    { f: 116, blend: 3, rig: whipPan({ pos: W(7.4, 1.1, 4.8), look: W(3.4, 1.4, -1.2), fov: 38 }, W(0, 3, -44), 116, 12) },
    { f: 128, blend: 4, rig: move({ pos: W(7.4, 1.1, 4.8), look: W(0, 3, -44), fov: 38 }, { pos: W(2.5, 2.4, -14), look: W(0, 2.6, -44), fov: 42 }, 128, 40, "outCubic") },
  ]), [{ f: 104, amp: 0.05 }]);

  return {
    rig,
    // shadow area glides with the shot (a hard switch pops every shadow = reads as a cut)
    shadowFocus: (f) => { const k = Math.min(1, Math.max(0, (f - 50) / 40)); return [3 * k, y0, (trainZ(f) - 6) * (1 - k) - 4 * k]; },
    shadowRadius: (f) => 30 - 8 * Math.min(1, Math.max(0, (f - 50) / 40)),
    dofAt: (f) => (f > 80 && f < 118 ? { focus: 6.8, range: 4, bokeh: 1.6 } : { focus: 10, range: 6, bokeh: 0 }),
    mbAt: () => 0.5,
    update(f, cam) {
      const t = f / fps;
      loco.position.z = trainZ(f); car.position.z = trainZ(f) + 11.2;
      loco.userData.animate?.(t, SPEED * fps); car.userData.animate?.(t, SPEED * fps);
      headlamp.position.set(0, 3, trainZ(f) - 4.5); headlamp.target.position.set(0, 0, trainZ(f) - 30);
      ridges.update?.(cam);
      const sd = look.sunDir();
      A.update(cam, sd); B.update(cam, sd);
      A.pose(t, { action: f < 70 ? "idle" : "point", emotion: f < 70 ? "deadpan" : "smug", actionStart: 70 / fps, lookAt: { x: -1, y: 0 }, talk: f > 74 && f < 100 ? 0.5 + 0.5 * Math.sin(f * 1.3) : 0 });
      B.pose(t, { action: f < 98 ? "idle" : "shock", emotion: f < 98 ? "neutral" : "surprised", actionStart: 98 / fps, prev: { action: "idle", actionStart: 0 }, lookAt: { x: -1, y: 0.2 } });
    },
  };
}
