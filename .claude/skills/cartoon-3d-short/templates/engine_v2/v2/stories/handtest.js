// look-dev bench for hand.js: f0-2 front (open/half/pinch), f3-5 side
import * as THREE from "three";
import { giantHand } from "../hand.js";
export const frames = 6, fps = 30, preset = "day";
export async function build({ scene }) {
  const H = giantHand(); H.position.set(0, 20, 0); scene.add(H);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: "#8a6a4a" })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const mark = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: "#ff0000" })); scene.add(mark);
  const cam = (f) => f < 3 ? { pos: [0, 12, 30], look: [0, 12, 0], fov: 40 } : { pos: [30, 12, 0], look: [0, 12, 0], fov: 40 };
  return { rig: cam, lookAt: () => ({ preset: "day", over: { relAz: 35, fogDensity: 0, envI: 0.9 } }), shadowFocus: () => [0, 10, 0], shadowRadius: () => 25, mbAt: () => 0,
    update(f) { H.userData.pose([0, 0.5, 1][f % 3]); mark.position.copy(H.userData.pinch()).add(H.position); if (f === 0) console.log("pinchErr", H.userData.pinchErr); } };
}
