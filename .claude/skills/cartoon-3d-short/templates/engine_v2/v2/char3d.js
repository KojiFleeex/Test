// ===== char3d.js — REAL 3D low-poly cartoon characters (S09+) =====
// Faceted, flat-shaded chibi figures (head ≈ 1/3 of height) with a joint rig, eased pose keys, readable
// geometric faces (big eyes, brows, swappable mouth shapes, blush), talk/blink, walk/run cycles, hop/shake/laugh.
// Plus a 3D low-poly EMU with run/peck/alert and cartoon eyes. Ink outlines come from the outline pass.
//
//   const C3 = makeChar3D(THREE, core);
//   const sgt = C3.person({ shirt:'#8A7A4A', hat:'slouch', mustache:true });  scene.add(sgt);
//   C3.act(sgt, t, { pose:[[0,'idle'],[K.aim,'aim']], expr:[[0,'neutral'],[K.jam,'shocked']], gaze:'L', talk:TALK,
//                    walk:{from:[x,z],to:[x,z],t0,t1,run:true}, face: yaw | V3, hop:{t0}, shake:{t0,t1}, laugh:{t0,t1} });
//   const e = C3.emu({ seed:3 });  C3.emuAct(e, t, { run:{from,to,t0,t1}, mode:'idle'|'peck'|'alert'|'run', expr:'smug' });
// Everything is STATELESS (a pure function of t), so any frame can be rendered alone (workers render out of order).
import * as CA from './charanim.js';
import { makeFacet } from './facet3d.js';

export function makeChar3D(THREE, core = {}) {
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const MF = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, metalness: 0, flatShading: true, envMapIntensity: .12, ...o });
  const MB = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
  // soft contact-shadow blob (radial gradient, no hard polygon edge)
  let _blobTex = null; const softBlob = (op) => { if (!_blobTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.7)'); g.addColorStop(.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); _blobTex = new THREE.CanvasTexture(c); }
    return new THREE.MeshBasicMaterial({ color: '#1A1410', alphaMap: _blobTex, transparent: true, opacity: op, depthWrite: false }); };
  const mats = new Map(); const M = (c, o) => { const k = c + JSON.stringify(o || {}); if (!mats.has(k)) mats.set(k, MF(c, o)); return mats.get(k); };
  const mesh = (p, geo, mat, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = sh; o.receiveShadow = true; p.add(o); return o; };
  const grp = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };
  const noInk = o => { o.userData.noOutline = true; return o; };
  // limb segment hanging DOWN from its pivot (top at y=0)
  const seg = (r0, r1, len, sides = 6) => { const g = new THREE.CylinderGeometry(r0, r1, len, sides); g.translate(0, -len / 2, 0); return g; };
  const jit = (geo, amt, seed) => { const p = geo.attributes.position; const map = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!map.has(k)) { const h = CA.hash(i * 7.31 + seed * 13.7); map.set(k, [CA.hash(h * 91) - .5, CA.hash(h * 37) - .5, CA.hash(h * 53) - .5]); } const d = map.get(k); p.setXYZ(i, p.getX(i) + d[0] * amt, p.getY(i) + d[1] * amt, p.getZ(i) + d[2] * amt); } geo.computeVertexNormals(); return geo; };
  const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

  // ---------------- mouth shapes (flat shapes on the face) ----------------
  const MW = .085;
  function mouthShapes() {
    const S = {};
    const sh = f => { const s = new THREE.Shape(); f(s); return new THREE.ShapeGeometry(s, 6); };
    S.smile = sh(s => { s.moveTo(-MW, .012); s.quadraticCurveTo(0, -.05, MW, .012); s.quadraticCurveTo(0, -.075, -MW, .012); });
    S.big = sh(s => { s.moveTo(-MW * 1.1, .02); s.lineTo(MW * 1.1, .02); s.quadraticCurveTo(MW * .9, -.1, 0, -.105); s.quadraticCurveTo(-MW * .9, -.1, -MW * 1.1, .02); });
    S.open = sh(s => s.absellipse(0, -.02, .05, .055, 0, TAU));
    S.O = sh(s => s.absellipse(0, -.02, .03, .036, 0, TAU));
    S.flat = sh(s => { s.moveTo(-.045, -.006); s.lineTo(.045, -.006); s.lineTo(.045, .008); s.lineTo(-.045, .008); });
    S.frown = sh(s => { s.moveTo(-MW * .8, -.03); s.quadraticCurveTo(0, .03, MW * .8, -.03); s.quadraticCurveTo(0, .005, -MW * .8, -.03); });
    S.smirk = sh(s => { s.moveTo(-.05, -.01); s.quadraticCurveTo(.02, -.03, .075, .025); s.quadraticCurveTo(.02, -.05, -.05, -.01); });
    S.wavy = sh(s => { s.moveTo(-.06, -.012); s.lineTo(-.03, .004); s.lineTo(0, -.012); s.lineTo(.03, .004); s.lineTo(.06, -.012); s.lineTo(.06, -.002); s.lineTo(.03, .014); s.lineTo(0, -.002); s.lineTo(-.03, .014); s.lineTo(-.06, -.002); });
    S.teeth = sh(s => { s.moveTo(-.07, .015); s.lineTo(.07, .015); s.lineTo(.065, -.035); s.lineTo(-.065, -.035); });
    S.ee = sh(s => { s.moveTo(-.07, .005); s.quadraticCurveTo(0, -.03, .07, .005); s.lineTo(.07, .015); s.quadraticCurveTo(0, -.012, -.07, .015); });
    return S;
  }
  const MOUTH_GEO = mouthShapes();
  const TEETH_GEO = { big: (() => { const s = new THREE.Shape(); s.moveTo(-MW * 1.02, .015); s.lineTo(MW * 1.02, .015); s.lineTo(MW * .9, -.015); s.lineTo(-MW * .9, -.015); return new THREE.ShapeGeometry(s); })(),
    teeth: (() => { const s = new THREE.Shape(); s.moveTo(-.06, .008); s.lineTo(.06, .008); s.lineTo(.057, -.027); s.lineTo(-.057, -.027); return new THREE.ShapeGeometry(s); })() };
  const TONGUE_GEO = (() => { const s = new THREE.Shape(); s.absellipse(0, -.06, .045, .025, 0, TAU); return new THREE.ShapeGeometry(s, 8); })();

  // expression table: brow angle (+ = inner end UP), brow lift, eye scale, lid openness, pupil scale, mouth, blush
  const EXPR = {
    neutral: { ba: 0, by: 0, es: 1, lid: 1, ps: 1, m: 'smile', bl: 0 },
    happy: { ba: .1, by: .01, es: 1, lid: 1, ps: 1, m: 'big', bl: .5 },
    laugh: { ba: .25, by: .02, es: 1, lid: 0, ps: 1, m: 'big', bl: .8, arc: true },
    proud: { ba: -.05, by: .015, es: 1, lid: 0, ps: 1, m: 'smile', bl: .5, arc: true },
    smug: { ba: -.15, by: 0, es: 1, lid: .55, ps: 1, m: 'smirk', bl: .2, browUp: 'R' },
    shocked: { ba: .35, by: .045, es: 1.3, lid: 1, ps: .55, m: 'O', bl: 0 },
    surprised: { ba: .25, by: .035, es: 1.18, lid: 1, ps: .75, m: 'open', bl: 0 },
    scared: { ba: .5, by: .03, es: 1.25, lid: 1, ps: .5, m: 'wavy', bl: 0 },
    angry: { ba: -.5, by: -.015, es: 1, lid: .85, ps: .9, m: 'teeth', bl: 0, red: .25 },
    determined: { ba: -.35, by: -.01, es: 1, lid: .85, ps: 1, m: 'flat', bl: 0 },
    worried: { ba: .45, by: .015, es: 1.05, lid: 1, ps: .9, m: 'wavy', bl: 0 },
    sad: { ba: .45, by: 0, es: 1, lid: .7, ps: 1, m: 'frown', bl: 0 },
    confused: { ba: .2, by: .01, es: 1.05, lid: 1, ps: .9, m: 'flat', bl: 0, browUp: 'L' },
    excited: { ba: .2, by: .03, es: 1.15, lid: 1, ps: 1.1, m: 'big', bl: .6 },
    exhausted: { ba: .3, by: -.01, es: 1, lid: .4, ps: 1, m: 'open', bl: 0 },
    dizzy: { ba: .3, by: .01, es: 1.1, lid: 1, ps: .4, m: 'wavy', bl: 0 },
    grit: { ba: -.4, by: -.01, es: 1.05, lid: .9, ps: .9, m: 'teeth', bl: 0 },
  };
  // arm poses: [fwd pitch, outward raise, elbow bend, twist]  (radians; same numbers for both sides, mirrored)
  const A = (f, o, e, w = 0) => [f, o, e, w];
  const IDLE = A(.06, .13, .22, 0);
  const POSES = {
    idle: { L: IDLE, R: IDLE },
    hips: { L: A(-.25, .62, 1.75, 1.35), R: A(-.25, .62, 1.75, 1.35) },
    point: { L: IDLE, R: A(1.5, .2, .05, 0) },
    pointL: { L: A(1.5, .2, .05, 0), R: IDLE },
    pointUp: { L: IDLE, R: A(2.7, .25, .1, 0) },
    raise: { L: A(.15, 2.85, .15, 0), R: A(.15, 2.85, .15, 0) },
    cheer: { L: A(.45, 2.45, .7, .4), R: A(.45, 2.45, .7, .4) },
    wave: { L: IDLE, R: A(.25, 2.3, .9, .3) },
    shrug: { L: A(.35, .45, 1.55, -1.25), R: A(.35, .45, 1.55, -1.25) },
    cheeks: { L: A(1.25, .32, 2.45, .55), R: A(1.25, .32, 2.45, .55) },
    think: { L: A(.75, .15, 1.6, 1.0), R: A(1.05, .2, 2.4, .7) },
    salute: { L: IDLE, R: A(.45, 2.4, 2.35, 1.55) },
    aim: { L: A(1.42, -.3, .35, .2), R: A(1.15, .08, 1.05, .35) },
    hold: { L: A(.95, .12, 1.0, .5), R: A(.95, .12, 1.0, .5) },
    carry: { L: A(.6, .2, 1.8, .4), R: A(.6, .2, 1.8, .4) },
    fists: { L: A(.35, .3, 1.9, .6), R: A(.35, .3, 1.9, .6) },
    facepalm: { L: IDLE, R: A(1.3, .1, 2.6, .5) },
    cover: { L: A(1.4, .35, 2.5, .3), R: A(1.4, .35, 2.5, .3) },      // hands over eyes/head (duck)
    reach: { L: A(1.6, .25, .2, 0), R: A(1.6, .25, .2, 0) },
    flail: { L: A(.6, 1.9, .5, 0), R: A(.3, 2.3, .9, 0) },
    binoc: { L: A(1.35, .25, 2.35, .7), R: A(1.35, .25, 2.35, .7) },
  };
  // asymmetric variants (evaluators: "symmetric T/Y arm poses everywhere")
  POSES.cheer1 = { L: POSES.fists.L, R: POSES.raise.R }; POSES.cheer2 = { L: POSES.cheer.L, R: POSES.hips.R };
  POSES.holdUp = { L: A(2.25, .3, .15, 0), R: A(2.25, .3, .15, 0) };
  POSES.reachOne = { L: POSES.fists.L, R: POSES.reach.R }; POSES.thinkPoint = { L: POSES.think.L, R: POSES.point.R };
  const POSE_LEGS = { crouch: { th: .9, kn: 1.5, hip: -.45 }, sit: { th: 1.45, kn: 1.5, hip: 0 }, wide: { spread: .18 } };

  // hats (shared by the classic and the facet builder; built in nominal head units)
  function addHat(head, HC, headR, s, o, R) {
    if (o.hat === 'slouch') {   // Australian slouch hat: one side of the brim pinned up, rising-sun badge, puggaree
      const hm = M(o.hatCol), bm = M(o.band); const hat = grp(head, 0, HC.y + headR * .6, 0); hat.rotation.z = .06; R.hat = hat;
      for (const sd of [1, -1]) { const st = mesh(hat, new THREE.BoxGeometry(.012 * s, .3 * s, .012 * s), M('#4A3624'), sd * .25 * s, -.16 * s, .04 * s, false); st.rotation.z = sd * -.15; }
      mesh(hat, jit(new THREE.CylinderGeometry(.2 * s, .27 * s, .2 * s, 8), .008, o.seed), hm, 0, .1 * s, 0);
      mesh(hat, new THREE.CylinderGeometry(.272 * s, .275 * s, .06 * s, 8), bm, 0, .03 * s, 0);
      const brim = mesh(hat, new THREE.CylinderGeometry(.4 * s, .42 * s, .03 * s, 12, 1, false, 0, PI), hm, 0, 0, 0); brim.rotation.y = PI;   // right half flat (−x side)
      const up = grp(hat, .24 * s, 0, 0); up.rotation.set(-.1, 0, 1.3); const ub = mesh(up, new THREE.CylinderGeometry(.4 * s, .42 * s, .03 * s, 12, 1, false, 0, PI), hm, 0, 0, 0); ub.scale.set(.3, 1, .72);
      mesh(up, new THREE.CylinderGeometry(.045 * s, .045 * s, .015 * s, 10), M('#D8B848', { metalness: .3, roughness: .5 }), .09 * s, .022 * s, 0);
    } else if (o.hat === 'akubra' || o.hat === 'brim') {
      const hm = M(o.hatCol), bm = M(o.band); const hat = grp(head, 0, HC.y + headR * .7, 0); R.hat = hat;
      mesh(hat, jit(new THREE.CylinderGeometry(.19 * s, .25 * s, .2 * s, 8), .008, o.seed), hm, 0, .1 * s, 0);
      mesh(hat, new THREE.CylinderGeometry(.252 * s, .255 * s, .05 * s, 8), bm, 0, .03 * s, 0);
      const b = mesh(hat, jit(new THREE.CylinderGeometry(.46 * s, .48 * s, .025 * s, 12), .008, o.seed), hm, 0, 0, 0); b.rotation.x = .04;
    } else if (o.hat === 'top') {   // 1860s stovepipe: tall slightly flared crown, curled brim, ribbon band
      const hm = M(o.hatCol), bm = M(o.band); const hat = grp(head, 0, HC.y + headR * .72, 0); R.hat = hat;
      mesh(hat, jit(new THREE.CylinderGeometry(.2 * s, .18 * s, .46 * s, 10), .006, o.seed), hm, 0, .25 * s, 0);
      mesh(hat, new THREE.CylinderGeometry(.183 * s, .183 * s, .07 * s, 10), bm, 0, .06 * s, 0);
      const b = mesh(hat, new THREE.CylinderGeometry(.3 * s, .3 * s, .025 * s, 14), hm, 0, 0, 0); b.scale.set(1, 1, .86);
    } else if (o.hat === 'bowler') {
      const hm = M(o.hatCol), bm = M(o.band); const hat = grp(head, 0, HC.y + headR * .66, 0); R.hat = hat;
      const c = mesh(hat, new THREE.SphereGeometry(.2 * s, 10, 6, 0, TAU, 0, PI / 2), hm, 0, .03 * s, 0); c.scale.set(1, 1.15, .95);
      mesh(hat, new THREE.CylinderGeometry(.203 * s, .203 * s, .05 * s, 10), bm, 0, .045 * s, 0);
      const b = mesh(hat, new THREE.CylinderGeometry(.29 * s, .29 * s, .022 * s, 14), hm, 0, 0, 0); b.scale.set(1, 1, .85);
    } else if (o.hat === 'helm') {   // bronze Montefortino-style helmet (Carthage/Rome): dome + knob + neck guard + cheek plates + optional crest
      const hm = M(o.hatCol || '#B8893A', { metalness: .55, roughness: .35 }); const hat = grp(head, 0, HC.y + headR * .25, -.01 * s); R.hat = hat;
      mesh(hat, new THREE.SphereGeometry(headR * 1.1, 12, 7, 0, TAU, 0, PI * .5), hm, 0, 0, 0);
      mesh(hat, new THREE.CylinderGeometry(headR * 1.14, headR * 1.18, .05 * s, 12), hm, 0, .0, 0);
      mesh(hat, new THREE.ConeGeometry(.04 * s, .09 * s, 6), hm, 0, headR * 1.12, 0);
      const ng = mesh(hat, new THREE.BoxGeometry(headR * 1.6, .03 * s, headR * .5), hm, 0, -.02 * s, -headR * .95); ng.rotation.x = .35;
      for (const sd of [-1, 1]) { const ch = mesh(hat, new THREE.BoxGeometry(.03 * s, headR * .8, headR * .5), hm, sd * headR * 1.08, -headR * .45, headR * .25); ch.rotation.z = sd * .12; }
      if (o.crest) { const cm = M(o.crest); for (let k = 0; k < 7; k++) { const a = -1.1 + k * .37; const f = mesh(hat, new THREE.BoxGeometry(.05 * s, .16 * s, .1 * s), cm, 0, headR * 1.15 + Math.cos(a) * .12 * s, Math.sin(a) * headR * .95); f.rotation.x = a; } }
    } else if (o.hat === 'bonnet') {   // 1860s bonnet: deep brim framing the face, ribbon bow under the chin
      const hm = M(o.hatCol), bm = M(o.band); const hat = grp(head, 0, HC.y + headR * .1, -.02 * s); R.hat = hat;
      const shell = mesh(hat, new THREE.SphereGeometry(headR * 1.12, 10, 6, 0, TAU, 0, PI * .55), hm, 0, 0, -.02 * s); shell.rotation.x = -.5;
      const brim = mesh(hat, new THREE.TorusGeometry(headR * 1.05, .045 * s, 5, 12), hm, 0, .02 * s, headR * .45); brim.scale.set(1, 1.08, 1);
      const bow = mesh(hat, new THREE.IcosahedronGeometry(.05 * s, 0), bm, 0, -headR * 1.0, headR * .55); bow.scale.set(1.6, .8, .8);
    } else if (o.hat === 'beanie') {   // knitted skull cap with a turned-up rim (medieval masons)
      const hm = M(o.hatCol); const hat = grp(head, 0, HC.y + headR * .32, -.01 * s); R.hat = hat;
      const c = mesh(hat, jit(new THREE.SphereGeometry(headR * 1.08, 9, 5, 0, TAU, 0, PI / 2), .01, o.seed + 7), hm, 0, 0, 0); c.scale.set(1, .95, 1);
      mesh(hat, new THREE.CylinderGeometry(headR * 1.1, headR * 1.12, .07 * s, 9), M(shade(o.hatCol, .82)), 0, .01 * s, 0);
    } else if (o.hat === 'hardhat') {  // modern safety helmet: dome, ridge, full brim with a longer peak
      const hm = M(o.hatCol, { roughness: .55 }); const hat = grp(head, 0, HC.y + headR * .4, 0); R.hat = hat;
      const c = mesh(hat, new THREE.SphereGeometry(headR * 1.1, 12, 6, 0, TAU, 0, PI / 2), hm, 0, 0, 0); c.scale.set(1, .92, 1.02);
      mesh(hat, new THREE.BoxGeometry(.05 * s, .05 * s, headR * 2.0), hm, 0, headR * .95, 0);
      const b = mesh(hat, new THREE.CylinderGeometry(headR * 1.22, headR * 1.24, .025 * s, 14), hm, 0, .0, .03 * s); b.scale.set(1, 1, 1.12);
    } else if (o.hat === 'cap') {
      const hm = M(o.hatCol); const hat = grp(head, 0, HC.y + headR * .55, 0); R.hat = hat;
      const c = mesh(hat, new THREE.SphereGeometry(headR * 1.04, 8, 4, 0, TAU, 0, PI / 2), hm, 0, 0, 0); c.scale.set(1, .7, 1);
      mesh(hat, new THREE.CylinderGeometry(.2 * s, .2 * s, .02 * s, 8, 1, false, -PI / 2, PI), hm, 0, .0, .2 * s).scale.z = .9;
    }
  }

  // ---------------- the person builder ----------------
  let SEED = 0;
  function person(o = {}) {
    if (o.style === 'facet') return FACET.person(o);
    o = { h: 1.7, skin: '#F1C39A', shirt: '#9A8A58', pants: '#7A6A48', boots: '#4A3626', belt: '#5A4230', hat: 'none', hatCol: '#8A7650', band: '#3A3024',
      hair: '#5A3A22', mustache: false, beard: false, brows: null, girth: 1, seed: ++SEED, nose: 'ball', sleeves: true, medal: false, collar: null, ...o };
    const H = o.h, s = H / 1.7, G = o.girth;
    const root = new THREE.Group(); root.userData.c3 = true; root.hgt = H; root.name = o.name || 'c3_' + o.seed;
    const R = root.userData.rig = {}; root.userData.o = o;
    const skinM = M(o.skin), shirtM = M(o.shirt), pantsM = M(o.pants), bootM = M(o.boots), beltM = M(o.belt), hairM = M(o.hair), darkM = M('#24160F');
    // S09 v2 'cartoon-funny' proportions: long torso, stubby legs, long dangly arms, big mitts + boots, neck stalk
    const PR = { torso: o.torsoK ?? 1.55, legs: o.legK ?? .42, arms: o.armK ?? 1.42, hands: o.handK ?? 1.7, feet: o.footK ?? 1.8, neck: o.neckK ?? 1.7, belly: o.belly ?? 0 };
    const legLen = .5 * s * PR.legs, torsoLen = .5 * s * PR.torso, headR = .3 * s;
    // hips / legs
    const hips = R.hips = grp(root, 0, legLen, 0);
    mesh(hips, jit(new THREE.CylinderGeometry(.215 * s * G, .2 * s * G, .14 * s, 7), .008, o.seed), pantsM, 0, .03 * s, 0);
    for (const side of [1, -1]) {
      const L = grp(hips, side * .1 * s * G, 0, 0);
      mesh(L, seg(.095 * s, .085 * s, .27 * s * PR.legs), pantsM);
      const knee = grp(L, 0, -.26 * s * PR.legs, 0);
      mesh(knee, seg(.082 * s, .074 * s, .2 * s * PR.legs + .02 * s), o.puttees ? M(o.puttees) : pantsM);
      const ank = grp(knee, 0, -.2 * s * PR.legs, 0);
      mesh(ank, new THREE.CylinderGeometry(.08 * s, .085 * s, .09 * s, 6), bootM, 0, -.02 * s, 0);
      const boot = mesh(ank, jit(new THREE.BoxGeometry(.15 * s * PR.feet, .085 * s, .24 * s * PR.feet), .008, o.seed + side), bootM, 0, -.045 * s, .06 * s * PR.feet); boot.scale.y = 1.05;
      mesh(ank, new THREE.IcosahedronGeometry(.085 * s * PR.feet, 0), bootM, 0, -.03 * s, .17 * s * PR.feet).scale.set(1, .55, .8);
      R[side > 0 ? 'legL' : 'legR'] = { hip: L, knee, ank };
    }
    if (o.dress) {   // 1860s hoop skirt: a wide bell from the waist to the ankles (funny silhouette), apron optional
      const dm = M(o.dress), sk = mesh(hips, jit(new THREE.CylinderGeometry(.21 * s * G, .42 * s * G, legLen * .93, 10, 2), .01, o.seed + 9), dm, 0, -legLen * .44 + .04 * s, 0); R.skirt = sk;
      mesh(hips, new THREE.CylinderGeometry(.425 * s * G, .43 * s * G, .05 * s, 10), M(shade(o.dress, .7)), 0, -legLen * .89 + .06 * s, 0);
      if (o.apron) { const ap = mesh(hips, new THREE.BoxGeometry(.34 * s, legLen * .7, .02 * s), M(o.apron), 0, -legLen * .36, .3 * s * G); ap.rotation.x = -.36; }
    }
    // spine / torso
    const spine = R.spine = grp(hips, 0, .08 * s, 0);
    const torso = mesh(spine, jit(new THREE.CylinderGeometry(.185 * s * G, .235 * s * G, torsoLen * .9, 7, 2), .012, o.seed + 3), shirtM, 0, torsoLen * .45, 0);
    torso.scale.z = .82;
    if (PR.belly) { const b = mesh(spine, jit(new THREE.IcosahedronGeometry(.2 * s * G * PR.belly, 1), .01, o.seed + 5), shirtM, 0, torsoLen * .32, .06 * s * G); b.scale.set(1.1, 1, .9); }
    for (let k = 1; k <= 3; k++) mesh(spine, new THREE.BoxGeometry(.025 * s, .025 * s, .02 * s), M('#C8A850'), 0, torsoLen * (.2 + k * .2), .2 * s * G * (1 + (PR.belly ? .25 : 0) * (k === 1)));
    mesh(spine, new THREE.CylinderGeometry(.228 * s * G, .228 * s * G, .05 * s, 7), beltM, 0, .02 * s, 0).scale.z = .84;
    mesh(spine, new THREE.BoxGeometry(.07 * s, .05 * s, .03 * s), M('#C8A850', { metalness: .4, roughness: .4 }), 0, .02 * s, .19 * s * G);
    if (o.pockets !== false) for (const side of [1, -1]) mesh(spine, new THREE.BoxGeometry(.09 * s, .08 * s, .02 * s), M(shade(o.shirt, .86)), side * .095 * s * G, torsoLen * .7, .165 * s * G);
    if (o.medal) { mesh(spine, new THREE.CylinderGeometry(.028 * s, .028 * s, .012 * s, 8), M('#E8C048', { metalness: .5, roughness: .3 }), .1 * s * G, torsoLen * .55, .19 * s * G).rotation.x = PI / 2; mesh(spine, new THREE.BoxGeometry(.04 * s, .045 * s, .01 * s), M('#C0303A'), .1 * s * G, torsoLen * .55 + .05 * s, .185 * s * G); }
    const chest = R.chest = grp(spine, 0, torsoLen * .88, 0);
    mesh(chest, new THREE.CylinderGeometry(.06 * s, .075 * s, .09 * s * PR.neck, 6), skinM, 0, .04 * s * PR.neck, 0);
    if (o.collar) mesh(chest, new THREE.CylinderGeometry(.13 * s, .17 * s, .06 * s, 7), M(o.collar), 0, -.01 * s, 0);
    if (o.tabs) for (const sd of [1, -1]) mesh(chest, new THREE.BoxGeometry(.06 * s, .04 * s, .02 * s), M(o.tabs), sd * .09 * s, -.04 * s, .14 * s);
    // head
    const head = R.head = grp(chest, 0, .06 * s * PR.neck, 0);
    const hg = new THREE.IcosahedronGeometry(headR, 1); jit(hg, .012 * s, o.seed + 9);
    const skull = mesh(head, hg, skinM, 0, headR * .98, 0); skull.scale.set(1, 1.04, .94);
    const HC = new THREE.Vector3(0, headR * .98, 0), ax = headR, ay = headR * 1.04, az = headR * .94;
    const surf = (x, y, out = .004) => { const u = 1 - (x * x) / (ax * ax) - (y * y) / (ay * ay); const z = az * Math.sqrt(Math.max(.02, u)); const n = new THREE.Vector3(x / (ax * ax), y / (ay * ay), z / (az * az)).normalize(); return { p: new THREE.Vector3(x, HC.y + y, z).addScaledVector(n, out), n }; };
    const onFace = (obj, x, y, out = .004) => { const { p, n } = surf(x, y, out); obj.position.copy(p); obj.lookAt(p.clone().add(n)); return obj; };
    // ears + nose
    for (const side of [1, -1]) { const e = mesh(head, new THREE.IcosahedronGeometry(.06 * s, 0), skinM, side * ax * .98, HC.y - .02 * s, 0); e.scale.set(.5, 1, .8); }
    if (o.nose !== 'none') { const n = mesh(head, new THREE.IcosahedronGeometry((o.nose === 'big' ? .07 : .05) * s, 0), M(shade(o.skin, .93)), 0, 0, 0); onFace(n, 0, -.035 * s, .02 * s); n.scale.set(1, .9, .8); }
    // eyes (white + pupil + glint), lids as scale; happy-arcs as a separate mesh
    const eyes = [];
    for (const side of [1, -1]) {
      const eg = grp(head); onFace(eg, side * .11 * s, .045 * s, .0); eg.userData.k = 1.18;
      const white = noInk(mesh(eg, new THREE.SphereGeometry(.068 * s, 10, 8), MB('#E6E2DA'), 0, 0, 0, false)); white.scale.set(.95, 1.18, .42);
      const rim = noInk(mesh(eg, new THREE.SphereGeometry(.068 * s, 10, 8), MB('#1A120E'), 0, 0, -.004 * s, false)); rim.scale.set(1.05, 1.26, .4);
      const pup = mesh(eg, new THREE.SphereGeometry(.036 * s, 10, 8), MB('#1A120E'), 0, 0, .024 * s, false); pup.scale.set(1, 1.15, .45);
      const glint = noInk(mesh(pup, new THREE.SphereGeometry(.012 * s, 6, 4), MB('#D8D8D8'), .014 * s, .018 * s, .02 * s, false));
      const arc = mesh(eg, new THREE.TorusGeometry(.05 * s, .011 * s, 3, 8, PI), MB('#1A120E'), 0, -.02 * s, .02 * s, false); arc.visible = false;
      const brow = grp(head); onFace(brow, side * .11 * s, .15 * s, .014 * s);
      mesh(brow, new THREE.BoxGeometry(.12 * s, .048 * s, .03 * s), M(o.brows || shade(o.hair, .7)), 0, 0, 0, false);
      eyes.push({ side, eg, white, pup, glint, arc, brow, brow0: brow.position.clone(), q0: brow.quaternion.clone() });
    }
    R.eyes = eyes;
    // blush
    R.blush = [1, -1].map(side => { const b = noInk(mesh(head, new THREE.CircleGeometry(.045 * s, 8), MB('#FF7A7A', { transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, false)); onFace(b, side * .15 * s, -.04 * s, .006 * s); b.scale.y = .6; return b; });
    // mouth
    const mouth = R.mouth = grp(head); onFace(mouth, 0, -.145 * s, .006 * s);
    const mouthM = MB('#3A1410', { side: THREE.DoubleSide }), teethM = MB('#E8E4DC', { side: THREE.DoubleSide }), tongueM = MB('#D8505A', { side: THREE.DoubleSide });
    R.mouths = {}; for (const k in MOUTH_GEO) { const g = grp(mouth); g.scale.setScalar(s * 1.35); const m = mesh(g, MOUTH_GEO[k], mouthM, 0, 0, 0, false);
      if (TEETH_GEO[k]) mesh(g, TEETH_GEO[k], teethM, 0, 0, .002, false); if (k === 'big' || k === 'open') mesh(g, TONGUE_GEO, tongueM, 0, k === 'open' ? .02 : 0, .001, false); g.visible = false; R.mouths[k] = g; }
    // facial hair
    if (o.mustache) { const big = o.mustache === 'big'; const m = mesh(head, jit(new THREE.BoxGeometry((big ? .26 : .17) * s, (big ? .055 : .04) * s, .045 * s), .01, o.seed), hairM); onFace(m, 0, -.085 * s, .016 * s); if (big) for (const sd of [1, -1]) { const tip = mesh(head, new THREE.ConeGeometry(.025 * s, .09 * s, 4), hairM); onFace(tip, sd * .15 * s, -.07 * s, .02 * s); tip.rotateZ(sd * 2.2); } }
    if (o.beard) { const b = mesh(head, jit(new THREE.IcosahedronGeometry(.2 * s, 1), .02, o.seed), hairM, 0, HC.y - .17 * s, .1 * s); b.scale.set(1.25, .8, .7); }
    // hair + hats
    if (o.hat === 'none' || o.hat === 'bonnet' || o.hairVisible) { const hc = mesh(head, jit(new THREE.IcosahedronGeometry(headR * 1.03, 1), .015, o.seed + 4), hairM, 0, HC.y + .03 * s, -.03 * s); hc.scale.set(1.02, .88, .98); }
    addHat(head, HC, headR, s, o, R);
    // arms
    for (const side of [1, -1]) {
      const sh = grp(chest, side * .27 * s * G, -.07 * s, 0);
      mesh(sh, new THREE.IcosahedronGeometry(.085 * s, 0), shirtM, 0, -.02 * s, 0);
      mesh(sh, seg(.066 * s, .058 * s, .25 * s * PR.arms), shirtM);
      const el = grp(sh, 0, -.24 * s * PR.arms, 0);
      mesh(el, seg(.056 * s, .048 * s, .22 * s * PR.arms), o.sleeves ? shirtM : skinM);
      mesh(el, new THREE.CylinderGeometry(.056 * s, .056 * s, .03 * s, 6), M(shade(o.shirt, .85)), 0, -.17 * s * PR.arms, 0);
      const wr = grp(el, 0, -.22 * s * PR.arms, 0);
      const hand = mesh(wr, jit(new THREE.IcosahedronGeometry(.072 * s * PR.hands, 0), .008, o.seed + side), skinM, 0, -.05 * s * PR.hands, .01 * s); hand.scale.set(.9, 1.05, .8);
      mesh(wr, new THREE.IcosahedronGeometry(.032 * s * PR.hands, 0), skinM, side * -.065 * s * PR.hands, -.03 * s, .035 * s);   // thumb
      R[side > 0 ? 'armL' : 'armR'] = { sh, el, wr };
    }
    // contact shadow blob
    const blob = noInk(mesh(root, new THREE.CircleGeometry(.4 * s * G, 24), softBlob(.45), 0, .012, 0, false)); blob.rotation.x = -PI / 2; blob.renderOrder = 1; R.blob = blob;
    root.userData.headTop = () => headR * 2.1 + .06 * s * PR.neck + torsoLen * .88 + .08 * s + legLen;
    root.userData.rest = { legLen, s };
    return root;
  }

  const FACET = makeFacet(THREE, { M, MB, mesh, grp, noInk, jit, shade, MOUTH_GEO, TEETH_GEO, TONGUE_GEO, addHat, nextSeed: () => ++SEED });

  // ---------------- keys: [[t0, value], ...] → value at t (+ blend info) ----------------
  function keyAt(keys, t) { if (!Array.isArray(keys)) return { cur: keys, prev: keys, u: 1, t0: -1e9 }; let i = 0; for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k; const cur = keys[i][1], prev = i > 0 ? keys[i - 1][1] : cur; return { cur, prev, t0: keys[i][0], u: i > 0 ? (t - keys[i][0]) : 1e9 }; }
  const blendArm = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
  const backOut = x => { x = clamp(x); const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  function setArm(arm, side, v) { const [f, o, e, w] = v; arm.sh.rotation.set(-f, side > 0 ? w : -w, side > 0 ? o : -o, 'XZY'); arm.el.rotation.set(-e, 0, 0); }
  const ROT = { L: 1, R: -1 };

  // ---------------- act(): the per-frame driver ----------------
  function act(c, t, s = {}) {
    const R = c.userData.rig, o = c.userData.o, sc = c.userData.rest.s, seed = o.seed, H = c.hgt;
    c.visible = true;
    // --- base placement / facing ---
    let yaw = s.face != null ? (typeof s.face === 'number' ? s.face : Math.atan2(s.face.x - c.position.x, s.face.z - c.position.z)) : c.rotation.y;
    let moving = false, run = false, steps = 0, speed = 0;
    if (s.walk) { const w = s.walk, t0 = w.t0 ?? 0, t1 = w.t1 ?? t0 + 1, u = clamp((t - t0) / (t1 - t0)); run = !!w.run;
      c.position.x = lerp(w.from[0], w.to[0], u); c.position.z = lerp(w.from[1], w.to[1], u);
      moving = t >= t0 && t < t1; if (w.face !== false && (w.to[0] !== w.from[0] || w.to[1] !== w.from[1])) yaw = Math.atan2(w.to[0] - w.from[0], w.to[1] - w.from[1]);
      speed = Math.hypot(w.to[0] - w.from[0], w.to[1] - w.from[1]) / Math.max(.01, t1 - t0); steps = Math.max(0, t - t0) * (w.cadence ?? (run ? 3.4 : 2.1)); if (!moving && w.stopFace != null) yaw = w.stopFace; }
    if (s.march) { moving = true; steps = t * (s.march.cadence ?? 2.0); run = !!s.march.run; }
    c.rotation.set(0, yaw, 0); c.scale.set(1, 1, 1);
    // --- pose (keys, eased blend with overshoot) ---
    const pk = keyAt(s.pose ?? 'idle', t); const P0 = POSES[pk.prev] || POSES.idle, P1 = POSES[pk.cur] || POSES.idle;
    const kb = pk.u < .22 ? backOut(pk.u / .22) : 1;
    let aL = blendArm(P0.L, P1.L, kb), aR = blendArm(P0.R, P1.R, kb);
    // cyclic arm life: wave / pump / talk gestures
    if (pk.cur === 'wave') aR = [aR[0], aR[1], aR[2] + .45 * Math.sin(t * 2.6 * TAU), aR[3]];
    if (s.pump) { const hz = s.pump.hz ?? 2, k = .5 - .5 * Math.cos(TAU * hz * t); aL = [aL[0], aL[1] - .35 * k, aL[2] + .5 * k, aL[3]]; aR = [aR[0], aR[1] - .35 * k, aR[2] + .5 * k, aR[3]]; }
    const tk = CA.talkingAt(t, s.talk);
    if (tk != null && pk.cur === 'idle' && !moving && s.gest !== false) { const g = .5 + .5 * Math.sin(t * 1.7 * TAU + seed); aR = [aR[0] + .5 + .35 * g, aR[1] + .1, aR[2] + .9 + .4 * g, aR[3] + .5]; if (CA.hash(Math.floor(t * .8) + seed) > .5) aL = [aL[0] + .4 + .3 * (1 - g), aL[1] + .1, aL[2] + .8, aL[3] + .5]; }
    // legs
    let thL = 0, thR = 0, knL = 0, knR = 0, bob = 0, lean = 0, rz = 0, hipY = 0;
    if (moving) { const ph = steps * PI, A = run ? .95 : .55; thL = A * Math.sin(ph); thR = -thL; knL = (run ? 1.5 : .7) * Math.max(0, -Math.sin(ph - .6)); knR = (run ? 1.5 : .7) * Math.max(0, Math.sin(ph - .6));
      bob = (run ? .06 : .03) * sc * Math.abs(Math.sin(ph)); lean = run ? .28 : .06; rz = .04 * Math.sin(ph);
      if (pk.cur === 'idle' || s.armSwing) { const sw = (run ? 1.0 : .5) * Math.sin(ph); aL = [aL[0] - sw, aL[1], aL[2] + (run ? 1.3 : .3), aL[3]]; aR = [aR[0] + sw, aR[1], aR[2] + (run ? 1.3 : .3), aR[3]]; } }
    if (s.legs && POSE_LEGS[s.legs]) { const L = POSE_LEGS[s.legs]; if (L.th) { thL = thR = L.th; knL = knR = L.kn; lean += L.hip; } }
    // idle breathing / weight shift
    if (s.idle !== false && !moving) { const b = Math.sin(t * 2.1 + seed); R.spine.scale.y = 1 + .012 * b; rz += CA.weightShift(t, seed) * .5; }
    // hop / shake / laugh / lean / recoil
    let dx = 0, dy = 0, sx = 1, sy = 1;
    if (s.hop != null) { const h = typeof s.hop === 'number' ? { t0: s.hop } : s.hop; const q = CA.hopOffsets(t, h.t0, h.h ?? .12, h.dur ?? .3, H); dy += q.y; sx *= q.sx; sy *= q.sy; }
    if (s.shake && t >= (s.shake.t0 ?? -1e9) && t < (s.shake.t1 ?? 1e9)) { const q = CA.shakeOffsets(t, s.shake.amp ?? .012, s.shake.hz ?? 14, H, seed); dx += q.x; rz += q.rz; }
    if (s.laugh && t >= s.laugh.t0 && t < (s.laugh.t1 ?? 1e9)) { const q = CA.laughOffsets(t, s.laugh.t0, H); rz += q.rz; dy += q.y * .6; lean -= .12 + .06 * Math.sin(t * 22); }
    if (s.lean != null) { const L = typeof s.lean === 'number' ? { deg: s.lean } : s.lean; const k = L.t0 != null ? ease((t - L.t0) / (L.dur || .2)) : 1; lean += k * L.deg * PI / 180; }
    if (s.recoil) for (const r0 of [].concat(s.recoil)) { const u = t - r0; if (u >= 0 && u < .25) { const k = Math.exp(-u * 14) * Math.sin(u * 40); dx += 0; lean -= .08 * k; aR = [aR[0] + .25 * k, aR[1], aR[2], aR[3]]; } }
    // anticipation squash on pose change
    if (pk.u < .3) { const u = pk.u, a = .08 * Math.exp(-u * 12) * Math.cos(u * 28); sx *= 1 + a * .5; sy *= 1 - a; }
    // apply rig
    R.hips.position.y = c.userData.rest.legLen + bob + hipY; R.hips.position.x = dx;
    R.spine.rotation.set(lean, 0, rz); R.hips.rotation.y = moving ? .12 * Math.sin(steps * PI) : 0;
    R.legL.hip.rotation.x = -thL; R.legR.hip.rotation.x = -thR; R.legL.knee.rotation.x = knL; R.legR.knee.rotation.x = knR;
    R.legL.hip.rotation.z = s.legs === 'wide' ? .14 : .02; R.legR.hip.rotation.z = s.legs === 'wide' ? -.14 : -.02;
    R.legL.ank.rotation.x = -knL * .4 + (thL - knL) * 0; R.legR.ank.rotation.x = -knR * .4;
    setArm(R.armL, 1, aL); setArm(R.armR, -1, aR);
    { const kS = (pk.cur === 'salute' ? kb : 0) + (pk.prev === 'salute' && pk.cur !== 'salute' ? 1 - kb : 0); R.armR.sh.scale.set(1, 1 + .12 * Math.max(0, Math.min(1, kS)), 1); }
    c.position.y = (s.y ?? c.userData.baseY ?? 0) + dy; c.scale.set(sx, sy, sx);
    if (R.blob) { R.blob.position.y = .012 - dy; R.blob.scale.setScalar(1 - Math.min(.5, dy * 1.2)); }
    if (R.hat) { if (R.hat.userData.y0 == null) R.hat.userData.y0 = R.hat.position.y; let lag = 0; if (s.hop != null) { const h = typeof s.hop === 'number' ? { t0: s.hop } : s.hop; const a = CA.hopOffsets(t - .07, h.t0, h.h ?? .12, h.dur ?? .3, H).y, b = CA.hopOffsets(t, h.t0, h.h ?? .12, h.dur ?? .3, H).y; lag = Math.max(-.02, (a - b) * -1.4); } R.hat.position.y = R.hat.userData.y0 + Math.max(0, lag) * 1.0 + (moving && run ? .015 * Math.abs(Math.sin(steps * PI)) : 0); R.hat.rotation.x = (moving && run ? -.08 : 0) + lag * .8; }
    // --- head: gaze / nod / talk bob ---
    const gz = s.gaze || '';
    let hy = gz.includes('L') ? .45 : gz.includes('R') ? -.45 : 0, hx = gz.includes('U') ? -.3 : gz.includes('D') ? .3 : 0;
    if (s.look) { const wp = new THREE.Vector3(); c.updateMatrixWorld(); R.head.getWorldPosition(wp); const d = s.look.clone().sub(wp); const yawW = Math.atan2(d.x, d.z) - yaw; hy = Math.atan2(Math.sin(yawW), Math.cos(yawW)); hy = clamp(hy, -1.1, 1.1); hx = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -.6, .6); }
    if (tk != null) { const b = Math.sin((t - tk) * 7.5 + seed); hx += .05 * b; hy += .04 * Math.sin((t - tk) * 3.1 + seed); }
    R.head.rotation.set(hx * .8, hy * .8, rz * -1.2 + (s.tilt || 0));
    // --- face ---
    const ek = keyAt(s.expr ?? 'neutral', t), E = EXPR[ek.cur] || EXPR.neutral;
    const FX = o.style === 'facet' ? 1 : 0;   // facet faces are small: exaggerate brows/eyes/mouth so expressions read
    let lid = E.lid, mouthK = s.mouth || E.m;
    if (tk != null && !s.mouth) { const mm = CA.mouthAt(t, seed, tk); mouthK = { A: 'open', E: 'ee', O: 'O', M: 'flat', S: E.m === 'big' ? 'big' : 'flat', F: 'teeth', '': E.m }[mm] ?? (CA.hash(Math.floor(t * 9) + seed) > .5 ? 'open' : 'ee'); if (/smile|big|smirk/.test(E.m) && mouthK === 'flat') mouthK = E.m; }
    const bl = s.blink === false ? null : CA.blinkAt(t, seed, 'full', ek.u < .1 ? [ek.t0] : []);
    let blinkK = bl === 'closed' ? .08 : bl === 'half' ? .45 : 1;
    const change = ek.u < .25 ? 1 + .25 * Math.exp(-ek.u * 14) * Math.sin(ek.u * 30) : 1;
    for (const e of R.eyes) {
      const arc = E.arc && blinkK > .5; e.arc.visible = arc; e.white.visible = e.pup.visible = !arc;
      const ls = Math.max(.06, lid * blinkK);
      { const es = 1 + (E.es - 1) * (1 + .8 * FX); e.eg.scale.set(1.32 * es * change, 1.32 * es * change * ls, 1); }
      // pupils: gaze within the eye
      let px = gz.includes('L') ? .018 : gz.includes('R') ? -.018 : 0, py = gz.includes('U') ? .02 : gz.includes('D') ? -.02 : 0;
      if (s.look) { px = clamp(hy * .03, -.02, .02); py = clamp(-hx * .03, -.02, .02); }
      if (ek.cur === 'dizzy') { px = .015 * Math.cos(t * 9 + e.side); py = .015 * Math.sin(t * 9 + e.side); }
      e.pup.position.set(px * sc, py * sc, .024 * sc); e.pup.scale.set(E.ps, E.ps * 1.15, .45);
      // brows: angle (+ inner up), lift
      const up = E.browUp && ((E.browUp === 'L' && e.side > 0) || (E.browUp === 'R' && e.side < 0)) ? .03 : 0;
      e.brow.position.copy(e.brow0); e.brow.position.y += ((E.by + up) * (1 + .9 * FX) + (tk != null ? .006 * Math.max(0, Math.sin((t - tk) * 6)) : 0)) * sc;
      e.brow.quaternion.copy(e.q0); e.brow.rotateZ(-e.side * E.ba * (1 + .35 * FX) * (ek.u < .25 ? change : 1));
    }
    for (const b of R.blush) b.material.opacity = (E.bl || 0) * .55;
    for (const k in R.mouths) R.mouths[k].visible = k === mouthK;
    const mg = R.mouths[mouthK]; if (mg) { const sq = tk != null ? 1 + .12 * Math.sin((t - tk) * 17 + seed) : 1; const mk = FX && /O|open|wavy|frown|teeth|big/.test(mouthK) ? 1.3 : 1; mg.scale.set(1.35 * sc * change * mk, 1.35 * sc * sq * change * mk, sc); }
    return { moving };
  }

  // ---------------- EMU ----------------
  function emu(o = {}) {
    o = { s: 1, seed: ++SEED, body: '#6E5840', body2: '#56442E', neck: '#8A98B0', head: '#5A5048', legs: '#7A766C', ...o };
    const s = o.s, root = new THREE.Group(); root.userData.emu = true; root.hgt = 1.8 * s; const R = root.userData.rig = {}; root.userData.o = o;
    const bm = M(o.body), bm2 = M(o.body2), nm = M(o.neck), hm = M(o.head), lm = M(o.legs);
    const body = R.body = grp(root, 0, 1.0 * s, 0);
    const bg = jit(new THREE.IcosahedronGeometry(.46 * s, 1), .07 * s, o.seed); const bmesh = mesh(body, bg, bm, 0, 0, -.05 * s); bmesh.scale.set(.98, .82, 1.25);
    const top = jit(new THREE.IcosahedronGeometry(.36 * s, 1), .06 * s, o.seed + 2); mesh(body, top, bm2, 0, .14 * s, -.12 * s).scale.set(1, .6, 1.2);
    // shaggy feather skirt: hanging jagged cones around the back half
    for (let i = 0; i < 16; i++) { const a = PI * .1 + i / 15 * PI * 1.8, r = .38 * s; const c = mesh(body, new THREE.ConeGeometry(.11 * s, .36 * s, 4), i % 2 ? bm2 : bm, Math.sin(a) * r * .9, -.2 * s, -.08 * s + Math.cos(a) * r * 1.05); c.rotation.set(PI + Math.cos(a) * .35, CA.hash(i + o.seed) * 2, -Math.sin(a) * .35); }
    const tail = mesh(body, new THREE.ConeGeometry(.16 * s, .4 * s, 5), bm2, 0, .02 * s, -.55 * s); tail.rotation.x = -1.9;
    R.wings = [1, -1].map(side => { const w = grp(body, side * .44 * s, .2 * s, .16 * s); const f = mesh(w, jit(new THREE.ConeGeometry(.15 * s, .55 * s, 5), .02 * s, side + 3), M('#8A7052'), 0, -.25 * s, 0); f.rotation.x = PI; f.scale.z = .45; w.rotation.z = side * .25; return { side, w }; });
    // neck chain (3 segments) + head
    const n0 = R.n0 = grp(body, 0, .16 * s, .32 * s);
    const n1 = R.n1 = grp(n0, 0, .26 * s, 0); const n2 = R.n2 = grp(n1, 0, .26 * s, 0);
    const neckSeg = (p, r0, r1, len, m) => { const g = new THREE.CylinderGeometry(r1, r0, len, 6); g.translate(0, len / 2, 0); return mesh(p, g, m); };
    neckSeg(n0, .14 * s, .1 * s, .28 * s, bm); neckSeg(n1, .095 * s, .08 * s, .28 * s, nm); neckSeg(n2, .08 * s, .075 * s, .22 * s, nm);
    mesh(n1, new THREE.IcosahedronGeometry(.098 * s, 1), nm); mesh(n2, new THREE.IcosahedronGeometry(.083 * s, 1), nm);
    for (let i = 0; i < 5; i++) { const f = mesh(n0, new THREE.ConeGeometry(.05 * s, .14 * s, 4), bm2, Math.sin(i * 1.3) * .08 * s, .05 * s + i * .045 * s, -.04 * s); f.rotation.set(-2.2, i, 0); }
    const head = R.head = grp(n2, 0, .24 * s, 0); mesh(head, new THREE.IcosahedronGeometry(.08 * s, 1), hm, 0, -.02 * s, 0);
    const hd = mesh(head, jit(new THREE.IcosahedronGeometry(.17 * s, 1), .012 * s, o.seed), hm, 0, .04 * s, .04 * s); hd.scale.set(1, .92, 1.05);
    const tuft = mesh(head, new THREE.ConeGeometry(.05 * s, .12 * s, 4), M('#2E2620'), 0, .2 * s, 0); tuft.rotation.x = -.4;
    const beak = mesh(head, new THREE.ConeGeometry(.07 * s, .22 * s, 5), M('#C89A58'), 0, -.01 * s, .26 * s); beak.rotation.x = PI / 2; beak.scale.set(1.35, 1, .55);
    // cartoon eyes on the sides-front
    R.eyes = [1, -1].map(side => { const eg = grp(head, side * .075 * s, .085 * s, .155 * s); eg.rotation.y = side * .32; eg.userData.k = 1.75;
      const w = mesh(eg, new THREE.SphereGeometry(.05 * s, 10, 8), MB('#E6E2DA'), 0, 0, 0, false); w.scale.set(1, 1.1, .5);
      const iris = mesh(eg, new THREE.SphereGeometry(.028 * s, 10, 8), MB('#3A2414'), 0, 0, .02 * s, false); iris.scale.z = .4;
      const pup = mesh(iris, new THREE.SphereGeometry(.018 * s, 8, 6), MB('#140C08'), 0, 0, .012 * s, false);
      noInk(mesh(pup, new THREE.SphereGeometry(.007 * s, 6, 4), MB('#D8D8D8'), .007 * s, .008 * s, .008 * s, false));
      const brow = mesh(eg, new THREE.BoxGeometry(.085 * s, .022 * s, .02 * s), MB('#14100C'), 0, .062 * s, .015 * s, false);
      return { side, eg, iris, brow }; });
    // legs: hidden thigh in the feathers, long shank, foot with 3 toes
    for (const side of [1, -1]) {
      const hip = grp(body, side * .14 * s, -.12 * s, .05 * s);
      mesh(hip, seg(.09 * s, .065 * s, .32 * s, 6), bm2);
      const knee = grp(hip, 0, -.3 * s, 0); mesh(knee, seg(.04 * s, .032 * s, .5 * s, 5), lm);
      const ank = grp(knee, 0, -.5 * s, 0);
      for (const a of [-.45, 0, .45]) { const toe = mesh(ank, new THREE.BoxGeometry(.035 * s, .025 * s, .17 * s), lm, Math.sin(a) * .06 * s, -.01 * s, .08 * s); toe.rotation.y = a; }
      R[side > 0 ? 'legL' : 'legR'] = { hip, knee, ank };
    }
    const blob = noInk(mesh(root, new THREE.CircleGeometry(.42 * s, 14), MB('#1A1410', { transparent: true, opacity: .3, depthWrite: false }), 0, .012, 0, false)); blob.rotation.x = -PI / 2; blob.renderOrder = 1;
    return root;
  }
  const EMU_EXPR = { neutral: { es: 1, lid: 1, ba: 0 }, smug: { es: 1, lid: .5, ba: -.25 }, angry: { es: 1, lid: .8, ba: -.5 }, shocked: { es: 1.35, lid: 1, ba: .3 }, happy: { es: 1, lid: .75, ba: .15 }, curious: { es: 1.15, lid: 1, ba: .25 } };
  function emuAct(e, t, s = {}) {
    const R = e.userData.rig, o = e.userData.o, sc = o.s, seed = o.seed; e.visible = true;
    let yaw = s.face != null ? (typeof s.face === 'number' ? s.face : Math.atan2(s.face.x - e.position.x, s.face.z - e.position.z)) : e.rotation.y;
    let mode = s.mode || 'idle', steps = 0, moving = false;
    if (s.run) { const w = s.run, u = clamp((t - w.t0) / (w.t1 - w.t0)); const ue = w.ease ? ease(u) : u; e.position.x = lerp(w.from[0], w.to[0], ue); e.position.z = lerp(w.from[1], w.to[1], ue);
      moving = t >= w.t0 && t < w.t1; if (moving) { mode = w.walk ? 'walk' : 'run'; yaw = Math.atan2(w.to[0] - w.from[0], w.to[1] - w.from[1]); } steps = Math.max(0, t - w.t0) * (w.walk ? 1.8 : 3.6); }
    if (s.trot) { mode = s.trot.walk ? 'walk' : 'run'; steps = t * (s.trot.walk ? 1.8 : 3.6) + CA.hash(seed) * 2; moving = true; }
    e.rotation.set(0, yaw, 0);
    const ph = steps * PI + CA.hash(seed) * 6;
    let bodyY = 1.0 * sc, bodyX = 0, n0 = -.15, n1 = .1, n2 = .15, hx = -.1, hy = 0, thL = 0, thR = 0, knL = .3, knR = .3;
    const idleBob = Math.sin(t * 1.6 + seed) * .05;
    if (mode === 'run' || mode === 'walk') { const run = mode === 'run', A = run ? .9 : .5; thL = A * Math.sin(ph); thR = -thL; knL = .3 + (run ? 1.1 : .6) * Math.max(0, Math.sin(ph + 1.2)); knR = .3 + (run ? 1.1 : .6) * Math.max(0, -Math.sin(ph + 1.2));
      bodyY += (run ? .08 : .03) * sc * Math.abs(Math.cos(ph)); bodyX = run ? .25 : .08; n0 = run ? .55 : .15; n1 = run ? -.25 : -.1; n2 = run ? -.25 : .0; hx = run ? -.05 : -.05; hy = .06 * Math.sin(ph * .5); }
    else if (mode === 'peck') { const k = Math.pow(Math.max(0, Math.sin(t * 5 + seed)), 3); bodyX = .3 + .2 * k; n0 = .8 + .4 * k; n1 = .4 + .3 * k; n2 = .3; hx = .4; }
    else if (mode === 'alert') { n0 = -.3; n1 = .1; n2 = .15; hx = .05 + .05 * Math.sin(t * 3); hy = .6 * Math.sin(t * 1.3 + seed) * (s.scan === false ? 0 : 1); bodyY += .04 * sc; }
    else { n0 = .3 + idleBob; n1 = -.45 - idleBob; n2 = .1; hy = .3 * Math.sin(t * .9 + seed); hx = .05 + .08 * Math.sin(t * 2.3 + seed * 2); }
    if (s.look) { const wp = new THREE.Vector3(); R.head.getWorldPosition(wp); const d = s.look.clone().sub(wp); let yw = Math.atan2(d.x, d.z) - yaw; yw = Math.atan2(Math.sin(yw), Math.cos(yw)); hy = clamp(yw, -1.2, 1.2); }
    if (s.hop != null) { const q = CA.hopOffsets(t, s.hop, s.hopH ?? .15, .32, 1.8); bodyY += q.y; }
    if (s.lean) bodyX += s.lean;
    R.body.position.y = bodyY; R.body.rotation.set(bodyX, 0, moving ? .05 * Math.sin(ph) : 0);
    R.n0.rotation.set(n0, 0, 0); R.n1.rotation.set(n1, hy * .3, 0); R.n2.rotation.set(n2, hy * .3, 0); R.head.rotation.set(hx, hy * .4, s.tilt || 0);
    { const bob = (mode === 'walk' || mode === 'run') ? Math.sin(ph * 2) : (mode === 'peck' ? 0 : .3 * Math.sin(t * 3.1 + seed)); R.head.position.z = (mode === 'walk' ? .07 : mode === 'run' ? .04 : .015) * sc * bob; R.n2.rotation.x += (mode === 'walk' ? .12 : .05) * bob; }
    R.legL.hip.rotation.x = -thL - bodyX + .35; R.legR.hip.rotation.x = -thR - bodyX + .35; R.legL.knee.rotation.x = -knL - .45; R.legR.knee.rotation.x = -knR - .45;
    R.legL.ank.rotation.x = knL + thL * .3 + .1; R.legR.ank.rotation.x = knR + thR * .3 + .1;
    // wings: 0 folded, 'up' cheer flap, 'salute' right wing to the brow
    for (const q of R.wings) { let a = q.side * .25, x = 0; if (s.wings === 'up') { a = q.side * (1.6 + .35 * Math.sin(t * 14 + q.side)); } else if (s.wings === 'salute' && q.side < 0) { a = -2.85; x = .7; q.w.scale.setScalar(1.5); } else if (moving && mode === 'run') a = q.side * (.5 + .25 * Math.sin(ph * 2)); q.w.rotation.set(x, 0, a); if (s.wings !== 'salute') q.w.scale.setScalar(1); }
    const ek = keyAt(s.expr ?? 'neutral', t), E = EMU_EXPR[ek.cur] || EMU_EXPR.neutral;
    const bl = CA.blinkAt(t, seed + 5, 'full', []); const blk = bl === 'closed' ? .1 : bl === 'half' ? .5 : 1;
    for (const q of R.eyes) { const k0 = q.eg.userData.k || 1; q.eg.scale.set(k0 * E.es, k0 * E.es * Math.max(.08, E.lid * blk), k0); q.brow.rotation.z = -q.side * E.ba; q.brow.position.y = (.058 + (E.ba > 0 ? .01 : 0)) * sc;
      let px = 0, py = 0; if (s.pupils) { px = s.pupils[0]; py = s.pupils[1]; } q.iris.position.set(px * .015 * sc, py * .015 * sc, .018 * sc); }
    return { moving };
  }

  // ---------------------------------------------------------------- ELEPHANT (S11): body, head with flapping ears, 5-segment trunk, tusks, columnar legs
  function elephant(o = {}) {
    o = { s: 1, seed: ++SEED, skin: '#8C8882', skin2: '#7A766F', tusk: '#F2EAD8', blanket: null, ...o };
    const s = o.s, root = new THREE.Group(); root.userData.eleph = true; root.hgt = 3.2 * s; const R = root.userData.rig = {};
    const sk = M(o.skin), sk2 = M(o.skin2), tm = M(o.tusk), dk = M('#1E1A18');
    const body = R.body = grp(root, 0, 2.05 * s, 0);
    const bg = jit(new THREE.IcosahedronGeometry(1.0 * s, 2), .05 * s, o.seed); mesh(body, bg, sk).scale.set(.95, .88, 1.35);
    mesh(body, jit(new THREE.IcosahedronGeometry(.7 * s, 1), .04 * s, o.seed + 1), sk2, 0, .45 * s, -.2 * s).scale.set(1.05, .55, 1.4);
    if (o.blanket) {   // draped saddle cloth: a spherical cap hugging the back (trim peeks out below)
      const cap = (r, th, c) => { const m = mesh(body, new THREE.SphereGeometry(r * s, 20, 8, 0, TAU, 0, PI * th), M(c, { side: THREE.DoubleSide })); m.scale.set(.95, .88, 1.2); return m; };
      cap(1.035, .40, o.trim || '#C9A24A'); cap(1.05, .36, o.blanket); }
    const head = R.head = grp(body, 0, .45 * s, 1.25 * s);
    mesh(head, jit(new THREE.IcosahedronGeometry(.62 * s, 1), .03 * s, o.seed + 2), sk).scale.set(.95, 1.0, .85);
    mesh(head, new THREE.IcosahedronGeometry(.32 * s, 1), sk, 0, .38 * s, -.05 * s).scale.set(1.3, .6, 1);
    R.ears = [1, -1].map(sd => { const e = grp(head, sd * .48 * s, .1 * s, -.15 * s); const ear = mesh(e, jit(new THREE.CircleGeometry(.62 * s, 9), .03 * s, o.seed + sd), M(o.skin2, { side: THREE.DoubleSide }), sd * .42 * s, -.1 * s, -.05 * s); ear.rotation.y = sd * 1.35; ear.scale.set(1, 1.15, 1); return { e, sd }; });
    R.eyes = [1, -1].map(sd => { const eg = grp(head, sd * .33 * s, .2 * s, .42 * s); const w = mesh(eg, new THREE.SphereGeometry(.1 * s, 10, 8), MB('#F2F0EA'), 0, 0, 0, false); const pu = mesh(eg, new THREE.SphereGeometry(.055 * s, 8, 6), MB('#141010'), 0, 0, .06 * s, false); const br = mesh(eg, new THREE.BoxGeometry(.2 * s, .035 * s, .04 * s), dk, 0, .13 * s, .04 * s); return { eg, pu, br, sd }; });
    for (const sd of [-1, 1]) { const tk = mesh(head, new THREE.ConeGeometry(.06 * s, .75 * s, 7), tm, sd * .22 * s, -.42 * s, .38 * s); tk.rotation.set(1.9, 0, -sd * .25); }
    const trunk = R.trunk = []; let par = grp(head, 0, -.15 * s, .52 * s);
    for (let i = 0; i < 6; i++) { const r0 = (.22 - i * .028) * s, len = .34 * s; const sg = grp(par, 0, i ? -len : 0, 0); const g = new THREE.CylinderGeometry(r0 * .88, r0, len, 8); g.translate(0, -len / 2, 0); mesh(sg, g, sk); trunk.push(sg); par = sg; }
    R.legs = []; for (const [x, z] of [[-.55, .75], [.55, .75], [-.55, -.8], [.55, -.8]]) { const lg = grp(root, x * s, 1.75 * s, z * s); const g = new THREE.CylinderGeometry(.27 * s, .3 * s, 1.72 * s, 9); g.translate(0, -.86 * s, 0); mesh(lg, g, sk); mesh(lg, new THREE.CylinderGeometry(.33 * s, .34 * s, .14 * s, 9), M('#B8B0A0'), 0, -1.68 * s, 0); R.legs.push(lg); }
    const tail = R.tail = grp(body, 0, .2 * s, -1.3 * s); const tg = new THREE.CylinderGeometry(.03 * s, .05 * s, .9 * s, 5); tg.translate(0, -.45 * s, 0); mesh(tail, tg, sk); mesh(tail, new THREE.ConeGeometry(.08 * s, .2 * s, 5), dk, 0, -.95 * s, 0).rotation.x = PI;
    const blob = noInk(mesh(root, new THREE.CircleGeometry(1.4 * s, 16), MB('#1A1410', { transparent: true, opacity: .3, depthWrite: false }), 0, .02, 0, false)); blob.rotation.x = -PI / 2; blob.scale.y = 1.4;
    return root;
  }
  // elephantAct(e, t, { walk:{from,to,t0,t1}, march:{cadence}, face, trunk:'sway'|'up'|'curl'|'down', expr:'neutral'|'happy'|'scared'|'sad', flap, y, tilt, lie })
  function elephantAct(e, t, s = {}) {
    const R = e.userData.rig, sd = e.userData.seed ?? (e.userData.seed = Math.random() * 0 + (e.id % 7));
    let moving = false, steps = 0, yaw = typeof s.face === 'number' ? s.face : e.rotation.y;
    if (s.walk) { const w = s.walk, u = clamp((t - w.t0) / (w.t1 - w.t0)); e.position.x = lerp(w.from[0], w.to[0], u); e.position.z = lerp(w.from[1], w.to[1], u); moving = t > w.t0 && t < w.t1; yaw = Math.atan2(w.to[0] - w.from[0], w.to[1] - w.from[1]); steps = Math.max(0, t - w.t0) * 1.1; }
    if (s.march) { moving = true; steps = t * (s.march.cadence ?? 1.1) + sd; }
    e.rotation.set(s.tilt || 0, yaw, s.lie ? 1.35 : 0); e.position.y = s.y ?? 0;
    const ph = steps * PI * 2, A = moving ? .32 : 0;
    R.legs.forEach((lg, i) => { lg.rotation.x = A * Math.sin(ph + (i === 0 || i === 3 ? 0 : PI)); });
    R.body.position.y = 2.05 * (e.userData.sc || 1) + (moving ? .05 * Math.abs(Math.sin(ph)) : .02 * Math.sin(t * 1.3 + sd));
    R.body.rotation.z = moving ? .03 * Math.sin(ph) : 0;
    const flap = (s.flap ?? 1) * (.25 + .2 * Math.sin(t * 2.4 + sd)); R.ears.forEach(({ e: ee, sd: q }) => ee.rotation.y = q * flap);
    const mode = s.trunk || 'sway'; R.trunk.forEach((g, i) => { let rx = 0, rz = 0;
      if (mode === 'sway') { rx = .12 + .06 * Math.sin(t * 1.6 + i * .7 + sd); rz = .08 * Math.sin(t * 1.1 + i * .5 + sd); }
      if (mode === 'up') { rx = -(.35 + i * .02) - .05 * Math.sin(t * 6 + i); }
      if (mode === 'curl') { rx = .35 + i * .05; }
      if (mode === 'down') rx = .03;
      g.rotation.set(i === 0 ? rx * .6 + (mode === 'up' ? -.5 : .25) : rx, 0, rz); });
    R.tail.rotation.z = .2 * Math.sin(t * 2.2 + sd); R.tail.rotation.x = .25;
    const ex = s.expr || 'neutral'; R.eyes.forEach(({ eg, pu, br, sd: q }) => { const k = ex === 'scared' ? 1.35 : ex === 'sad' ? .85 : 1; eg.scale.setScalar(k); br.rotation.z = q * (ex === 'scared' ? .5 : ex === 'sad' ? -.45 : ex === 'happy' ? -.15 : 0); br.position.y = (ex === 'scared' ? .17 : .13) * (e.userData.sc || 1); pu.position.y = ex === 'sad' ? -.03 : 0; });
    if (s.blink !== false && ((t * 1.3 + sd) % 3.1) < .12) R.eyes.forEach(({ eg }) => eg.scale.y = .1);
  }
  // ---------------------------------------------------------------- HORSE (S11; same build as the S10 carriage horse, with a rider seat)
  function horse(o = {}) { o = { col: ['#6A4028', '#3A2A20', '#8A5A34', '#D8D0C4', '#5A4A40'][Math.floor(Math.random() * 0 + (o.seed || 0) % 5)], saddle: '#7A2A1E', ...o };
    const g = new THREE.Group(), cm = M(o.col), dk = M('#1E1812'); const R = g.userData.rig = {};
    const body = mesh(g, new THREE.IcosahedronGeometry(.55, 1), cm, 0, 1.35, 0); body.scale.set(.85, .82, 1.85);
    const neck = mesh(g, new THREE.CylinderGeometry(.2, .3, 1.0, 7), cm, 0, 1.85, .95); neck.rotation.x = .65;
    const head = mesh(g, new THREE.BoxGeometry(.3, .32, .72), cm, 0, 2.2, 1.42); head.rotation.x = .55;
    mesh(g, new THREE.BoxGeometry(.06, .5, .9), dk, 0, 2.05, .85).rotation.x = .65;
    for (const sd of [-1, 1]) { mesh(g, new THREE.ConeGeometry(.05, .16, 4), cm, sd * .1, 2.42, 1.3); mesh(g, new THREE.SphereGeometry(.035, 6, 4), MB('#0E0A08'), sd * .15, 2.27, 1.55, false); }
    mesh(g, new THREE.ConeGeometry(.12, .8, 5), dk, 0, 1.25, -1.1).rotation.x = -2.6;
    mesh(g, new THREE.BoxGeometry(.75, .12, .8), M(o.saddle), 0, 1.82, -.05);
    R.legs = []; for (const [x, z] of [[-.24, .72], [.24, .72], [-.24, -.72], [.24, -.72]]) { const p = grp(g, x, 1.12, z); const lg = new THREE.CylinderGeometry(.13, .1, 1.0, 7); lg.translate(0, -.5, 0); mesh(p, lg, cm); mesh(p, new THREE.CylinderGeometry(.08, .09, .12, 6), dk, 0, -1.04, 0); R.legs.push(p); }
    const blob = noInk(mesh(g, new THREE.CircleGeometry(.7, 14), MB('#1A1410', { transparent: true, opacity: .3, depthWrite: false }), 0, .02, 0, false)); blob.rotation.x = -PI / 2; blob.scale.y = 1.6;
    return g; }
  function horseAct(h, t, s = {}) { const R = h.userData.rig; let moving = !!s.march, steps = s.march ? t * (s.march.cadence ?? 1.6) : 0;
    if (s.walk) { const w = s.walk, u = clamp((t - w.t0) / (w.t1 - w.t0)); h.position.x = lerp(w.from[0], w.to[0], u); h.position.z = lerp(w.from[1], w.to[1], u); moving = t > w.t0 && t < w.t1; h.rotation.y = Math.atan2(w.to[0] - w.from[0], w.to[1] - w.from[1]); steps = Math.max(0, t - w.t0) * 1.6; }
    else if (typeof s.face === 'number') h.rotation.y = s.face; h.position.y = s.y ?? h.position.y;
    R.legs.forEach((lg, k) => lg.rotation.x = (moving ? .5 : .04) * Math.sin(steps * PI * 2 + (k === 0 || k === 3 ? 0 : PI) + (moving ? 0 : t)) ); }
  return { person, act, emu, emuAct, elephant, elephantAct, horse, horseAct, POSES, EXPR, keyAt };
}
