// gaze test: figure faces +z (camera at +z). targets: frame 0 -> world +x (viewer's right), 1 -> -x, 2 -> up (+y), 3 -> the camera
import * as THREE from "three";
import { CharV2 } from "../charv2.js";
import { camTrack, camS } from "../camera.js";
export const frames = 8, fps = 30, preset = "day";
export async function build({ scene }) {
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: "#caa47a" })); fl.rotation.x = -Math.PI / 2; scene.add(fl);
  const c = new CharV2({ type: "C", personality: "deadpan", seed: 7, face: { eyes: Q().get("eyes") || "white" } }); scene.add(c.object); c.object.rotation.y = 0;
  c.face(0, "curious", { dur: 1 });
  const T = [new THREE.Vector3(3, 1.6, 2), new THREE.Vector3(-3, 1.6, 2), new THREE.Vector3(0, 4, 2), new THREE.Vector3(0, 1.6, 6)];
  for (let i = 0; i < 4; i++) c.look(1.0 + i * 2 / 30, T[i], { dur: 1, hdur: 1 });
  const rig = camTrack([[0, camS([0, 1.75, 2.6], [0, 1.75, 0], 30)]], { drift: false });
  return { rig, update(f) { c.update(f / 30 + 1.0, null); }, lookAt: () => "day", dofAt: () => ({ focus: 3, range: 9, bokeh: 0 }) };
}
const Q = () => new URLSearchParams(globalThis.location?.search || "");
