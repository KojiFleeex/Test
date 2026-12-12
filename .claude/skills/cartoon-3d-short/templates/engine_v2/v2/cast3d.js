// cast3d.js - drop-in replacement for rig2d.js Puppet: the SAME story API (new Puppet(spec), .object, .update(cam, sunDir),
// .pose(t, {action, emotion, actionStart, prev, talk, lookAt, speed, dist, heading}), .anchor('handA'|'handB', outV3))
// but the figure is our REAL 3D low-poly character (char3d.js: faceted chibi, joint rig, geometric faces, mouth shapes).
// Swap a story from 2D cards to 3D figures by changing one import:  import { Puppet } from "../cast3d.js";
import * as THREE from "three";
import { makeChar3D } from "./char3d.js";
import { StickPuppet } from "./stick3d.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";

// v3: ink outline on the figures (inverted hull). The references read as lively largely because every figure carries
// a dark contour; the world stays ink-free. Hull = smooth-normal copy of each mesh pushed out, back faces only.
const INK = new THREE.MeshBasicMaterial({ color: "#16100c", side: THREE.BackSide });
INK.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * 0.016;"); };
function addInk(root) {
  const list = []; root.traverse((m) => { if (m.isMesh && !m.userData.noOutline && !m.userData.isInk && m.material?.isMeshStandardMaterial && !m.material.transparent) list.push(m); });
  for (const m of list) {
    const g = m.geometry.clone(); for (const k of Object.keys(g.attributes)) if (k !== "position") g.deleteAttribute(k);
    const mg = mergeVertices(g, 1e-4); mg.computeVertexNormals();
    const h = new THREE.Mesh(mg, INK); h.userData.isInk = true; h.userData.noAO = true; h.castShadow = false; h.receiveShadow = false; m.add(h);
  }
}

let C3 = null;
export let DEFAULT_STYLE = "facet";
export const setDefaultStyle = (st) => { DEFAULT_STYLE = st; };
const ACTION = { idle: "idle", walk: "idle", run: "idle", talk: "idle", point: "point", shrug: "shrug", cheer: "cheer",
  facepalm: "facepalm", shock: "cheeks", sit: "idle", hold: "hold", push: "reach", climb: "reach", wave: "wave", hips: "hips", think: "think", holdup: "holdUp" };
const VARIANTS = { shock: ["cheeks", "flail", "cover"], cheer: ["cheer1", "wave", "cheer2", "pump"], shrug: ["shrug", "hips"],
  point: ["point", "pointL", "pointUp"], hold: ["hold", "carry"], push: ["reachOne", "fists", "reach"] };
// held poses get a small gesture beat every 1.4 s (life instead of frozen idles)
const BEATS = { idle: ["hips", "idle", "think", "idle"], talk: ["pointL", "idle", "thinkPoint", "shrug", "idle"] };
const EMOTION = { neutral: "neutral", happy: "happy", smug: "smug", angry: "angry", scared: "scared", surprised: "surprised",
  sad: "sad", deadpan: "exhausted", shocked: "shocked", laugh: "laugh", determined: "determined", worried: "worried" };
const HATS = { none: "none", cap: "cap", beanie: "beanie", helmet: "helm", hardhat: "hardhat", tophat: "top", conductor: "cap" };

/** map a rig2d spec ({outfit:{kind,color,color2}, hat:{kind,color}, hair:{kind,color}, facial, height, seed, skin}) to char3d */
function toPerson(sp) {
  const of = sp.outfit || {}, kind = of.kind || "tunic", c1 = of.color || "#7b5a3a", c2 = of.color2 || "#5a3f28";
  const o = { h: sp.height || 1.7, seed: sp.seed, skin: sp.skin || "#F1C39A", hat: HATS[sp.hat?.kind || "none"] || "none", hatCol: sp.hat?.color || "#8a6a3a",
    hair: sp.hair?.color || "#4a3222", mustache: sp.facial === "mustache", beard: sp.facial === "beard", belt: "#4a3424", boots: "#3e2c20" };
  if (kind === "overalls") Object.assign(o, { shirt: c2, pants: c1, apron: c1, sleeves: true });
  else if (kind === "suit") Object.assign(o, { shirt: c1, pants: c1, collar: c2 });
  else Object.assign(o, { shirt: c1, pants: c2 });   // tunic / plaid / armour / tshirt
  if (sp.hair?.kind === "bald") o.hair = o.skin;
  // FACET style (default since 2026-12-12): grown-up low-poly figures; spec.style = "classic" keeps the old chibi
  if ((sp.style || DEFAULT_STYLE) === "facet") {
    const f = { style: "facet", h: o.h, seed: o.seed, skin: sp.skin || "#E8B48C", hat: o.hat, hatCol: o.hatCol, hair: o.hair, mustache: o.mustache, beard: o.beard,
      accent: sp.accent || sp.hat?.color || "#E0702A", hairStyle: sp.hair?.kind === "bald" ? "bald" : sp.hair?.style, shoes: sp.shoes || "#1C1C20",
      // body variety by seed unless given: slim / average / stocky, small height spread
      girth: sp.girth || [1.05, 1, .92, 1.18, 1.22, .96][(sp.seed || 0) % 6], h: sp.height || 1.7 * [1, .97, 1.04, .95, 1.01, 1.06][(sp.seed || 0) % 6] };
    if (kind === "jacket" || kind === "suit") Object.assign(f, { jacket: c1, shirt: sp.outfit?.shirt || (kind === "suit" ? "#E8E2D6" : "#2A2A2E"), pants: of.pants || c2, hood: kind === "jacket", strings: kind === "jacket" });
    else if (kind === "armour") Object.assign(f, { jacket: c1, shirt: c2, pants: of.pants || c2, hood: false });
    else if (kind === "overalls") Object.assign(f, { jacket: null, shirt: c2, pants: c1, hood: false });
    else Object.assign(f, { jacket: null, shirt: c1, pants: c2, hood: false });
    return f;
  }
  return o;
}

export class Puppet {
  constructor(spec = {}) {
    if (globalThis.__DIO) return new StickPuppet(spec);   // diorama look: our stick game pieces
    if (!C3) C3 = makeChar3D(THREE, {});
    this.spec = spec;
    this.object = C3.person(toPerson(spec));
    this.object.traverse((m) => { if (m.isMesh && m.material?.isMeshStandardMaterial) m.material.envMapIntensity = globalThis.__V3 ? 0.35 : 0.55; });   // v2 IBL fill
    if (globalThis.__V3) addInk(this.object);
    this.camYaw = 0; this.H = spec.height || 1.7;
  }
  /** keep the rig2d call order; 3D figures need no billboard - we only remember where the camera is */
  update(cam) { const d = new THREE.Vector3(); cam.getWorldPosition(d); this.camYaw = Math.atan2(d.x - this.object.position.x, d.z - this.object.position.z); }
  pose(t, s = {}) {
    const action = s.action || "idle", start = s.actionStart ?? 0;
    // variety: the same story action reads differently per character (evaluator: "same arms-up / arms-out pose everywhere")
    const vary = (a) => { const v = VARIANTS[a]; return v ? v[(this.spec.seed || 0) % v.length] : ACTION[a] || "idle"; };
    const cur = vary(action), prev = s.prev ? vary(s.prev.action) : null;
    const pose = prev ? [[s.prev.actionStart ?? 0, prev], [start, cur]] : [[start, cur]];
    { const B = BEATS[action], sd = this.spec.seed || 0; if (B && s.beats !== false) { const t0 = start + 0.7 + (sd % 3) * 0.25; for (let j = 0, tk = t0; tk <= t && j < 40; j++, tk += 1.4) pose.push([tk, B[(j + sd) % B.length]]); } }
    const moving = action === "walk" || action === "run";
    const spec = { pose, expr: [[start, EMOTION[s.emotion] || "neutral"]], y: this.object.position.y };
    // heading: given -> use it; otherwise turn 3/4 toward the camera (2D cards always faced the lens)
    spec.face = s.heading ?? (this.camYaw + (this.spec.seed % 2 ? 0.35 : -0.35));
    if (moving) { const stride = action === "run" ? 0.62 : 0.42; spec.march = { run: action === "run", cadence: Math.max(0.01, (s.dist ?? t * (s.speed || 1)) / stride) / Math.max(0.05, t) }; }
    if ((s.talk || 0) > 0.06 || action === "talk") spec.talk = true;
    if (s.lookAt) { const x = s.lookAt.x || 0, y = s.lookAt.y || 0; spec.gaze = (x > 0.3 ? "L" : x < -0.3 ? "R" : "") + (y > 0.3 ? "U" : y < -0.3 ? "D" : ""); }
    if (action === "climb") spec.legs = "crouch";
    if (action === "sit") spec.legs = "sit";
    if (spec.pose[spec.pose.length - 1][1] === "pump") { spec.pose[spec.pose.length - 1][1] = "fists"; spec.pump = { hz: 2.2 }; }
    if (action === "cheer") spec.hop = { t0: start + 0.05 + 0.1 * ((this.spec.seed || 0) % 3), h: 0.08 + 0.03 * ((this.spec.seed || 0) % 2) };
    if (action === "shrug") spec.tilt = 0.18 * (((this.spec.seed || 0) % 2) ? 1 : -1);
    if (action === "shock") spec.lean = { deg: -8, t0: start, dur: 0.15 };
    if (action === "talk" || spec.talk) spec.lean = spec.lean ?? { deg: 3 * Math.sin(t * 0.9 + (this.spec.seed || 0)) };
    spec.tilt = spec.tilt ?? 0.07 * Math.sin(t * 0.8 + (this.spec.seed || 0) * 1.3);   // idle head life
    if (s.lookAtWorld) spec.look = s.lookAtWorld;   // THREE.Vector3: head + pupils track a world point (two-shots: look at each other)
    if (action === "cheer") spec.hop = spec.hop;
    if (action === "shock") spec.recoil = [start];
    C3.act(this.object, t, spec);
  }
  /** world position of a hand (handA = character's right hand, handB = left) */
  anchor(which = "handA", out = new THREE.Vector3()) {
    const R = this.object.userData.rig, arm = which === "handB" ? R.armL : R.armR;
    this.object.updateMatrixWorld(true); const h = arm.wr.children[0] || arm.wr; return h.getWorldPosition(out);
  }
}
