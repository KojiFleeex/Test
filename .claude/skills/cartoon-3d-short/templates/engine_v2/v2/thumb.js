// thumb.js - THUMBNAIL SYSTEM (since Copper V2, 2026-12-14). Every short gets its own composed thumbnail camera, independent
// of the video: `?tn=<variant>` in the story URL switches the story into a still "thumbnail scene" that may change object sizes,
// poses, light and camera, but keeps the BLOKY look (same models, materials, 2D faces, diorama, grade). Never used by the video.
//
// Story side (see stories/copper.js THUMBS):
//   export const THUMBS = { A: { frame, cam: {pos, look, fov, roll}, emo, face, pantsScale..., bokeh, text }, B: …, C: … };
//   const TN = thumbVariant(QS, THUMBS);                      // null in the video
//   rig  -> TN ? () => TN.cam : videoRig
//   thumbLight(scene, look, TN)                              // warm key fill from the lens side + warm rim, flare off
//   dofAt -> thumbDof(TN, camPos, subjectHead, BSC)          // subject sharp, background softly blurred
// Render + compare: templates/scripts/thumb_build.py (preview 360x640 -> look -> final 1080x1920 PNG + text + feed comparison).
// Rules: docs/knowledge/VISUAL_STANDARDS.md "Thumbnail".
import * as THREE from "three";

/** variant object from ?tn=, merged over THUMBS._base (null when not in thumbnail mode) */
export function thumbVariant(QS, THUMBS) {
  const id = QS.get("tn"); if (!id || !THUMBS || !THUMBS[id]) return null;
  return { id, ...(THUMBS._base || {}), ...THUMBS[id] };
}

/** soft warm fill from the camera side (removes the green grass/sky cast on white faces) + warm rim from behind.
 *  Deliberately weak: natural sunlight stays the key light; no flare, no glow. */
export function thumbLight(scene, TN, { fill = 0.9, fillColor = "#ffe6cc", rim = 1.4, rimColor = "#fff0dc", fillUp = 18 } = {}) {   // fillUp low = fill more frontal (cancels green ground bounce under the chin)
  const F = new THREE.DirectionalLight(TN.fillColor || fillColor, TN.fill ?? fill); F.castShadow = false;
  const R = new THREE.DirectionalLight(TN.rimColor || rimColor, TN.rim ?? rim); R.castShadow = false;
  scene.add(F, F.target, R, R.target);
  const c = TN.cam, d = new THREE.Vector3(c.look[0] - c.pos[0], 0, c.look[2] - c.pos[2]).normalize(), side = new THREE.Vector3(-d.z, 0, d.x);
  const L = new THREE.Vector3(...c.look);
  F.target.position.copy(L); F.position.copy(L).addScaledVector(d, -30).addScaledVector(side, -14).add(new THREE.Vector3(0, fillUp, 0));   // front-left, above
  R.target.position.copy(L); R.position.copy(L).addScaledVector(d, 30).addScaledVector(side, 16).add(new THREE.Vector3(0, 14, 0));    // behind-right
  F.target.updateMatrixWorld(); R.target.updateMatrixWorld();
  return { fill: F, rim: R };
}

/** DOF for the thumbnail: focus on the subject head, short range so the background blurs gently (bokeh in px at 1280 h). */
export function thumbDof(TN, camPos, head, BSC = 1) {
  const fd = Math.hypot(head[0] - camPos[0], head[1] - camPos[1], head[2] - camPos[2]);
  return { focus: fd, range: Math.max(0.25, fd * (TN.range ?? 0.16)), bokeh: (TN.bokeh ?? 3.2) * BSC };
}
