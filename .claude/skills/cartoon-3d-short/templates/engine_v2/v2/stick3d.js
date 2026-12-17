// stick3d.js - DIORAMA cast: our own stick figures as game pieces (white bean head with ink, black line body, ONE colour
// accent per role = scarf + hat, round wooden base with a brass rim). Two APIs:
//   stick(opts) -> Group with userData.set(t, {arms, mouth, brow, nod, lean, headYaw})     (hand-animated scenes)
//   new StickPuppet(spec)  - drop-in for cast3d/rig2d Puppet: update(cam), pose(t, {action, emotion, talk, ...}), anchor()
// v10 ("alive" pass): ring eyes with pupils + lids + variants, asymmetric brows, rubber-hose arms with follow-through,
// pose-to-pose holds with closed-form springs, expression timeline (faces), beats, stepped lip sync, blinks/gaze holds,
// teeth mouths, sweat pop / sweat ring / vein, shock stretch, real walk legs, faceCam, base:false + contact shadow.
// Everything is a pure function of t (Remotion renders frames out of order).
import * as THREE from "three";
import * as P from "./props.js";
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const FPS = 30;
export const hash = (n) => { const x = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return x - Math.floor(x); };
/** closed-form damped spring step response: 0 at u<=0, overshoots, settles at 1 (u in seconds) */
export const spr = (u, z = 0.45, w = 2 * Math.PI * 2.6) => { if (u <= 0) return 0; const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * u) * (Math.cos(wd * u) + (z * w / wd) * Math.sin(wd * u)); };

// ---------------------------------------------------------------- our stick figure = game piece on a round base
const INK = new THREE.MeshBasicMaterial({ color: "#121010", side: THREE.BackSide });
function seg(parent, L, r, m) {   // a limb segment hanging DOWN (-Y) from its pivot, rounded ends
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m); c.position.y = -L / 2; parent.add(c);
  for (const y of [0, -L]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6), m); s.position.y = y; parent.add(s); }
}
function limb(g, a, b, r, m) {
  const d = b.clone().sub(a), L = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), m);
  c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(c);
  for (const p of [a, b]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 6), m); s.position.copy(p); g.add(s); }
}
const NL = 6, LL = 0.105, BW = [0, 0.1, 0.25, 0.3, 0.25, 0.1];   // rubber-hose arm: 6 links, elbow bend spread over the joints
const EW = 0.085, ERING = 0.016, PUP = 0.03;                       // eye white radius, ink ring tube, pupil radius
const BLINKS = [1, 0.45, 0.08, 0.08, 0.45, 1];
/** v11 PAINTED COLLECTIBLE head (opt-in, Dazzle V6 shader test): warm off-white matte lacquer; the DIRECT diffuse term runs through a
 *  soft ramp (clear graphic shadow shape, round mid-tones), specular + shadows + ambient stay physical; warm bounce from the table under
 *  the chin. opts = { rough, ramp: [lo, hi], bounce: "#hex", bounceK } */
export function paintedHead(m, o = {}) {
  m.roughness = o.rough ?? 0.7; m.metalness = 0; m.color.set(o.color || "#f5f0e5");
  const lo = (o.ramp || [-0.08, 0.62])[0].toFixed(3), hi = (o.ramp || [-0.08, 0.62])[1].toFixed(3), bc = new THREE.Color(o.bounce || "#ffc98a"), bk = (o.bounceK ?? 0.22).toFixed(3);
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBounce = { value: bc };
    const a = "vec3 irradiance = dotNL * directLight.color;", d0 = "reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );";
    const chunk = THREE.ShaderChunk.lights_physical_pars_fragment;   // includes resolve AFTER onBeforeCompile -> inline the patched chunk
    if (!chunk.includes(a) || !chunk.includes(d0)) { console.warn("paintedHead: three chunk changed, ramp off"); return; }
    const patched = chunk.replace(a, `${a}\n\tfloat nlR = dot( geometryNormal, directLight.direction ); vec3 irrD = ( smoothstep(${lo}, ${hi}, nlR) * 0.82 + 0.18 * dotNL ) * directLight.color;`)
      .replace(d0, "reflectedLight.directDiffuse += irrD * BRDF_Lambert( material.diffuseColor );");
    sh.fragmentShader = "uniform vec3 uBounce;\n" + sh.fragmentShader.replace("#include <lights_physical_pars_fragment>", patched)
      .replace("#include <lights_fragment_end>", `#include <lights_fragment_end>
        { vec3 wN = normalize((vec4(normal, 0.0) * viewMatrix).xyz); reflectedLight.indirectDiffuse += material.diffuseColor * uBounce * ${bk} * smoothstep(0.05, 0.85, -wN.y); }`);
  };
  m.customProgramCacheKey = () => `paintedHead${lo}${hi}${bk}`; m.needsUpdate = true; return m;
}
export function stick({ accent = "#d8432f", baseCol = "#8a5a30", hat = null, seed = 1, eyeStyle = "ring", base: hasBase = true, paint = null } = {}) {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const line = new THREE.MeshStandardMaterial({ color: "#151517", roughness: 0.45 }), acc = new THREE.MeshStandardMaterial({ color: accent, roughness: 0.55 });
  const baseG = new THREE.Group(); g.add(baseG);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.12, 48), new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.3, metalness: 0.05 })); base.position.y = 0.06; baseG.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.02, 8, 48), new THREE.MeshStandardMaterial({ color: "#e0b050", roughness: 0.3, metalness: 1 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.12; baseG.add(rim);
  baseG.visible = hasBase; g.userData.base = baseG; g.userData.hasBase = hasBase;
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.32, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1, 0.62, 1); shadow.position.y = 0.006; shadow.visible = !hasBase; g.add(shadow); g.userData.shadow = shadow;
  const hip = V(0, 0.98, 0), neck = V(0, 1.58, 0);
  limb(body, hip, neck, 0.05, line);
  const legs = [-1, 1].map((s) => { const hp = new THREE.Group(); hp.position.set(s * 0.03, 0.98, 0); body.add(hp); seg(hp, 0.43, 0.045, line);
    const kn = new THREE.Group(); kn.position.y = -0.43; hp.add(kn); seg(kn, 0.43, 0.045, line);
    const ft = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 6), line); ft.scale.set(0.8, 0.5, 1.4); ft.position.set(0, -0.43, 0.04); kn.add(ft); const ftip = new THREE.Object3D(); ftip.position.set(0, -0.45, 0.05); kn.add(ftip); return { s, hp, kn, ftip }; });
  g.userData.feet = legs.map((l) => l.ftip);
  // rubber-hose arms: shoulder pivot + 6 chained links, ink hand ball at the end
  const linkGeo = new THREE.CylinderGeometry(0.04, 0.04, LL, 10), jointGeo = new THREE.SphereGeometry(0.04, 10, 6);
  const arms = [-1, 1].map((s) => { const sh = new THREE.Group(); sh.position.set(s * 0.05, 1.5, 0); body.add(sh); const links = []; let par = sh;
    for (let k = 0; k < NL; k++) { const l = new THREE.Group(); if (k) l.position.y = -LL; par.add(l);
      const c = new THREE.Mesh(linkGeo, line); c.position.y = -LL / 2; l.add(c); l.add(new THREE.Mesh(jointGeo, line)); links.push(l); par = l; }
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), line); hand.position.y = -LL - 0.02; par.add(hand);
    const tip = new THREE.Object3D(); tip.position.y = -LL - 0.03; par.add(tip); return { s, sh, links, tip }; });
  g.userData.hands = arms.map((a) => a.tip);
  const head = new THREE.Group(); head.position.set(0, 1.95, 0); body.add(head);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 20), new THREE.MeshStandardMaterial({ color: "#f6f2ea", roughness: 0.55 })); sk.scale.set(1, 1.1, 0.95); head.add(sk);
  const ink = new THREE.Mesh(sk.geometry, INK); ink.scale.set(1.07, 1.17, 1.02); head.add(ink);
  if (paint) paintedHead(sk.material, paint === true ? {} : paint);
  const blk = new THREE.MeshBasicMaterial({ color: "#121010" }), wht = new THREE.MeshBasicMaterial({ color: "#ffffff" }), skinM = sk.material;
  const bean = eyeStyle === "bean";
  // ---- eyes. ring style: white disc + ink ring + pupil with glint, lid, variants (x, spiral, dot, happy arcs)
  const eyes = [], brows = [];
  const spiralGeo = (() => { const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = u * Math.PI * 5, r = 0.008 + 0.068 * u; pts.push(V(Math.cos(a) * r, Math.sin(a) * r, 0)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.011, 5); })();
  // half-lid = circular segment of the eye (skin) above a chord, pre-built in 5 % steps (swapped per frame, no state)
  const LR = EW + ERING + 0.003, LIDG = Array.from({ length: 21 }, (_, k) => { const y0 = EW * (1 - 2 * (k / 20)), a0 = Math.asin(Math.max(-0.999, Math.min(0.999, y0 / LR)));
    const sh = new THREE.Shape(); sh.absarc(0, 0, LR, a0, Math.PI - a0, false); sh.closePath(); return new THREE.ShapeGeometry(sh, 16); });
  const barGeo = P.rbox(0.1, 0.026, 0.01, 0.012);
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.105, 0.02, 0.318); e.rotation.y = s * 0.32; head.add(e);
    const inner = new THREE.Group(); e.add(inner);
    const ring = new THREE.Group(); inner.add(ring);
    const white = new THREE.Mesh(new THREE.CircleGeometry(EW, 32), wht); ring.add(white);
    const rr = new THREE.Mesh(new THREE.TorusGeometry(EW, ERING, 6, 36), blk); rr.position.z = 0.004; ring.add(rr);
    const pup = new THREE.Group(); pup.position.z = 0.008; ring.add(pup);
    pup.add(new THREE.Mesh(new THREE.CircleGeometry(PUP, 18), blk));
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.009, 10), wht); gl.position.set(0.01, 0.011, 0.002); pup.add(gl);
    const lid = new THREE.Group(); lid.position.z = 0.024; inner.add(lid);
    const lidSkin = new THREE.Mesh(LIDG[10], skinM); lidSkin.name = "lidSkin"; lid.add(lidSkin);
    const lidLine = new THREE.Mesh(P.rbox(0.2, 0.024, 0.01, 0.01), blk); lidLine.position.z = 0.004; lid.add(lidLine);
    const xg = new THREE.Group(); inner.add(xg);   // ">" (left eye) / "<" (right eye)
    for (const sg of [-1, 1]) { const b = new THREE.Mesh(barGeo, blk); b.position.set(-s * 0.012, sg * 0.024, 0.006); b.rotation.z = sg * s * -0.55; xg.add(b); }
    const sp = new THREE.Mesh(spiralGeo, blk); sp.position.z = 0.006; inner.add(sp);
    const spW = new THREE.Mesh(new THREE.CircleGeometry(EW, 28), wht); sp.add(spW); spW.position.z = -0.004;
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.036, 16), blk); dot.position.z = 0.006; inner.add(dot);
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.02, 6, 16, Math.PI), blk); arc.position.set(0, -0.015, 0.006); inner.add(arc);
    const old = new THREE.Group(); inner.add(old);   // eyeStyle "bean" (v9 look)
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 8), blk); ball.scale.set(0.8, 1.15, 0.4); old.add(ball);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 6), wht); hl.position.set(0.016, 0.025, 0.025); old.add(hl);
    eyes.push({ s, e, inner, ring, pup, lid, lidSkin, lidLine, xg, sp, dot, arc, old });
    const br = new THREE.Mesh(P.rbox(0.13, 0.045, 0.02, 0.018), blk); br.position.set(s * 0.11, 0.15, 0.29); br.rotation.y = s * 0.33; head.add(br); brows.push({ br, s });
  }
  // ---- mouths live in a group pitched down the chin (below the bigger eyes)
  const mg = new THREE.Group(); mg.rotation.x = 0.24; mg.position.z = 0.02; head.add(mg);
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.017, 6, 16, Math.PI), blk); smile.position.set(0, -0.09, 0.31); smile.rotation.z = Math.PI; mg.add(smile);
  const open = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); open.position.set(0, -0.08, 0.325); mg.add(open);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 20, Math.PI), blk); ring.position.copy(open.position); ring.rotation.z = Math.PI; mg.add(ring);
  const openTop = new THREE.Mesh(P.rbox(0.15, 0.018, 0.01, 0.008), blk); openTop.position.set(0, -0.08, 0.326); mg.add(openTop);
  const flat = new THREE.Mesh(P.rbox(0.13, 0.026, 0.02, 0.01), blk); flat.position.set(0, -0.1, 0.32); mg.add(flat);
  const oh = new THREE.Mesh(new THREE.CircleGeometry(0.055, 20), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); oh.position.set(0, -0.12, 0.32); oh.scale.set(0.8, 1.25, 1); mg.add(oh);
  const ohR = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.014, 6, 20), blk); ohR.position.copy(oh.position); ohR.scale.copy(oh.scale); mg.add(ohR);
  const frown = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.017, 6, 16, Math.PI), blk); frown.position.set(0, -0.15, 0.31); mg.add(frown);
  const smirk = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 6, 16, Math.PI * 0.7), blk); smirk.position.set(0.04, -0.08, 0.315); smirk.rotation.z = Math.PI + 0.35; mg.add(smirk);
  const grin = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#3a0c0c" })); grin.position.set(0, -0.06, 0.322); mg.add(grin);
  const tongue = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16, Math.PI, Math.PI), new THREE.MeshBasicMaterial({ color: "#e0606a" })); tongue.position.set(0, -0.13, 0.324); tongue.scale.y = 0.6; mg.add(tongue);
  const grinR = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.016, 6, 20, Math.PI), blk); grinR.position.copy(grin.position); grinR.rotation.z = Math.PI; mg.add(grinR);
  const grinTop = new THREE.Mesh(P.rbox(0.2, 0.02, 0.01, 0.005), blk); grinTop.position.set(0, -0.06, 0.324); mg.add(grinTop);
  const wavy = (() => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(V((u - 0.5) * 0.17, 0.014 * Math.sin(u * Math.PI * 3), 0)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.013, 5), blk); m.position.set(0, -0.11, 0.322); mg.add(m); return m; })();
  const teethBox = (w, h, n) => { const t = new THREE.Group(); t.position.set(0, -0.1, 0.322); mg.add(t);
    const ol = new THREE.Mesh(P.rbox(w + 0.036, h + 0.036, 0.008, 0.03), blk); t.add(ol);
    const wb = new THREE.Mesh(P.rbox(w, h, 0.008, 0.02), wht); wb.position.z = 0.005; t.add(wb);
    const hl = new THREE.Mesh(P.rbox(w, 0.012, 0.006, 0.004), blk); hl.position.z = 0.01; t.add(hl);
    for (let i = 1; i < n; i++) { const v = new THREE.Mesh(P.rbox(0.011, h, 0.006, 0.004), blk); v.position.set(-w / 2 + (w * i) / n, 0, 0.01); t.add(v); } return t; };
  const teeth = teethBox(0.15, 0.065, 4), teethWide = teethBox(0.22, 0.085, 6);
  // ---- extras
  const sweatM = new THREE.MeshStandardMaterial({ color: "#7fc8ff", roughness: 0.1, emissive: "#3a7ab0", emissiveIntensity: 0.45 });
  const sweatG = new THREE.SphereGeometry(0.045, 12, 8);
  const sweat = new THREE.Group(); sweat.position.set(0.3, 0.16, 0.18); head.add(sweat);
  { const d = new THREE.Mesh(sweatG, sweatM); d.scale.set(0.8, 1.3, 0.6); sweat.add(d); const di = new THREE.Mesh(sweatG, INK); di.scale.set(0.8 * 1.25, 1.3 * 1.18, 0.6 * 1.2); sweat.add(di); }
  const ringDrops = Array.from({ length: 6 }, () => { const d = new THREE.Group(); head.add(d); const m = new THREE.Mesh(sweatG, sweatM); m.scale.set(0.55, 1.0, 0.5); d.add(m);
    const mi = new THREE.Mesh(sweatG, INK); mi.scale.set(0.7, 1.18, 0.6); d.add(mi); return d; });
  const vein = new THREE.Group(); vein.position.set(0.2, 0.26, 0.2); vein.rotation.set(-0.4, 0.6, 0); head.add(vein);
  { const vm = new THREE.MeshBasicMaterial({ color: "#d8202a" }); for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + Math.PI / 4;
      const b = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 5, 10, Math.PI * 0.6), vm); b.position.set(Math.cos(a) * 0.05, Math.sin(a) * 0.05, 0); b.rotation.z = a + Math.PI * 0.7; vein.add(b); } }
  const blush = [-1, 1].map((sd) => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.05, 16), new THREE.MeshBasicMaterial({ color: "#ff8a8a", transparent: true, opacity: 0.7 })); b.position.set(sd * 0.2, -0.11, 0.27); b.rotation.y = sd * 0.5; b.scale.y = 0.6; head.add(b); return b; });
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.045, 8, 20), acc); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.6; body.add(scarf);
  const tail = new THREE.Mesh(P.rbox(0.09, 0.28, 0.04, 0.015), acc); tail.position.set(0.07, 1.45, 0.1); tail.rotation.z = 0.25; body.add(tail);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshStandardMaterial({ color: "#f3c9b4", roughness: 0.55 })); nose.position.set(0, -0.085, 0.32); nose.scale.set(0.8, 0.7, 0.9); nose.visible = false; head.add(nose);
  const noseInk = new THREE.Mesh(nose.geometry, INK); noseInk.scale.setScalar(1.18); nose.add(noseInk);
  g.userData.scarf = [scarf, tail]; g.userData.head = head; g.userData.body = body; g.userData.accent = accent;
  if (hat === "top") { const hm = new THREE.MeshStandardMaterial({ color: "#1b1b20", roughness: 0.4 }); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 24), hm); h.position.y = 0.46; head.add(h);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.03, 24), hm); b.position.y = 0.3; head.add(b);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.06, 24), acc); band.position.y = 0.34; head.add(band); }
  if (hat === "cap") { const h = new THREE.Mesh(new THREE.SphereGeometry(0.35, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), acc); h.position.y = 0.2; head.add(h);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.025, 20, 1, false, -Math.PI / 2, Math.PI), acc); v.position.set(0, 0.21, 0.24); head.add(v); }
  if (hat === "beanie") { const h = new THREE.Mesh(new THREE.SphereGeometry(0.355, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), acc); h.position.y = 0.19; h.scale.y = 1.0; head.add(h);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), acc); pom.position.y = 0.57; head.add(pom); }
  const browMax = hat === "cap" || hat === "beanie" ? 0.168 : 9;   // brows stay visible under a brim
  P.shadowAll(g); ink.castShadow = false; shadow.castShadow = false; shadow.receiveShadow = false;
  /** s = { arms: [[shoulder, elbow, fwd], [..]] (L, R; radians, 0 = hanging), armsK: [arms x6] per hose link (follow-through),
   *  talk 0-1, talkShape 0-3 (stepped lip sync), mouth "smile"|"talk"|"oh"|"flat"|"frown"|"smirk"|"grin"|"wavy"|"teeth"|"teethWide",
   *  eyes "open"|"wide"|"half"|"happy"|"x"|"spiral"|"dot", lid 0-1, pupil [x,y] -1..1, blinkY 0-1 (or blink bool), squint 0-1,
   *  brow -1..1 (−worried +angry) or browLR [L,R] radians-ish, nod, lean, sweat, sweatAge, sweatRing, vein, blush, stretch } */
  g.userData.set = (t, s) => {
    const fr = Math.floor(t * FPS + 1e-4);
    for (const a of arms) { const idx = a.s < 0 ? 0 : 1, K = s.armsK;
      let pv = null;
      for (let k = 0; k < NL; k++) { const [sa, ea, fw = 0] = (K ? K[k] : s.arms)[idx]; const l = a.links[k];
        if (!k) l.rotation.set(-fw, 0, a.s * sa);
        else { const [psa, , pfw = 0] = pv; l.rotation.set(-(fw - pfw) - 0.5 * fw * BW[k], 0, a.s * ((sa - psa) + ea * BW[k])); }
        pv = [sa, ea, fw]; } }
    const lg = s.legs || [[0, 0, 0.16], [0, 0, 0.16]];
    for (const l of legs) { const [hf, kb, sp = 0.16] = lg[l.s < 0 ? 0 : 1]; l.hp.rotation.set(-hf, 0, l.s * sp); l.kn.rotation.set(kb, 0, -l.s * sp * 0.6); }
    // ---- eyes
    const eye = s.eyes || "open", wideK = eye === "wide" ? 1.2 : 1, eS = s.eyeS || 1;
    const blinkY = s.blinkY != null ? s.blinkY : s.blink ? 0.12 : bean ? (((t + seed * 0.83) % 3.3) < 0.1 ? 0.12 : 1) : 1;
    const lidK = s.lid != null ? s.lid : eye === "half" ? 0.5 : 0, sq = s.squint || 0;
    const pu = s.pupil || [s.eyeX || 0, s.eyeY || 0];
    for (const E of eyes) { const i = E.s;
      if (bean) { E.old.visible = eye !== "happy"; E.ring.visible = E.lid.visible = E.xg.visible = E.sp.visible = E.dot.visible = false; E.arc.visible = eye === "happy";
        E.inner.scale.set(1 + (wideK * 1.17 - 1) * 0.35, blinkY * wideK * 1.17 * (eye === "half" ? 0.8 : 1), 1); E.e.position.x = i * 0.11 + (s.eyeX || 0) * 0.045; E.e.position.y = 0.05 + (s.eyeY || 0) * 0.03; continue; }
      E.old.visible = false;
      const ringV = eye === "open" || eye === "wide" || eye === "half";
      E.ring.visible = ringV; E.xg.visible = eye === "x"; E.sp.visible = eye === "spiral"; E.dot.visible = eye === "dot"; E.arc.visible = eye === "happy";
      const lb = !!s.lidBlink, ss = eS * wideK, sy = (lb ? 1 : blinkY) * (1 - 0.6 * sq);   // v11 lidBlink: the upper lid closes, pupils stay round
      E.inner.scale.set(ss * (1 + 0.08 * sq), ss * sy, 1);
      const pm = 0.052 / (wideK * (s.eyeS || 1));   // keep pupil travel inside the white
      const px = cl(pu[0] + (s.pupilCross ? -i * 1.1 : 0), -1, 1), py = cl(pu[1], -1, 1);
      E.pup.position.set(px * pm, py * pm, 0.008); E.pup.scale.setScalar((eye === "wide" ? 0.78 : 1) * (s.pupS || 1));
      if (eye === "spiral") E.sp.rotation.z = -t * 9 * i;
      let lk = ringV ? (s.lidLR ? s.lidLR[i < 0 ? 0 : 1] : lidK) : 0; if (lb && ringV) lk = Math.max(lk, cl((1 - blinkY) / 0.92, 0, 1));
      E.lid.visible = lk > 0.02 && (lb || blinkY > 0.3);
      if (E.lid.visible) { const kq = Math.round(cl(lk, 0, 1) * 20), y0 = EW * (1 - 2 * kq / 20); E.lidSkin.geometry = LIDG[kq];
        E.lidLine.position.set(0, y0, 0.004); E.lidLine.scale.x = Math.max(0.2, 2 * Math.sqrt(Math.max(0, LR * LR - y0 * y0)) / 0.2); E.lid.rotation.z = i * (s.lidTilt || 0);
        const full = kq >= 19; E.lidSkin.visible = !full; if (full) { E.ring.visible = false; E.lidLine.position.y = -EW * 0.3; } }   // 2026-12-15 (Dazzle V7b): a fully closed eye is just the lid line - the flat skin disc read as a pale circle on the curved head (AO/shading)
      E.e.position.y = 0.02 + (s.eyeShiftY || 0) * 0.02;
    }
    // ---- brows (per side)
    const bLR = s.browLR || [(s.brow || 0) * 0.55, (s.brow || 0) * 0.55];
    for (const { br, s: sd } of brows) { const a = cl(bLR[sd < 0 ? 0 : 1] + 0.3 * sq, -0.6, 0.6);
      br.rotation.set(0, sd * 0.33, sd * a - sd * 0.04);
      br.position.y = Math.min(browMax, (bean ? 0.18 : 0.15) + (eye === "wide" ? 0.04 : 0) - a * 0.035 - 0.02 * sq + (s.browPop || 0) * 0.025 + (s.browY ? s.browY[sd < 0 ? 0 : 1] * 0.03 : 0)); }
    // ---- mouth
    const m = s.mouth;
    let talk = 0; const stepped = m === "talk" && s.talkShape != null;
    if (m === "talk" && !stepped) talk = s.talkAmp != null ? 0.1 + 1.25 * s.talkAmp : 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + seed)) * (0.6 + 0.4 * Math.sin(t * 3.1));
    const ts = stepped ? s.talkShape : -1;
    smile.visible = m === "smile"; flat.visible = m === "flat" || ts === 0; open.visible = ring.visible = openTop.visible = (m === "talk" && ts !== 0); oh.visible = ohR.visible = m === "oh";
    frown.visible = m === "frown"; smirk.visible = m === "smirk"; wavy.visible = m === "wavy"; grin.visible = grinR.visible = grinTop.visible = m === "grin"; tongue.visible = m === "grin" || (!!s.tongue && m === "talk");
    teeth.visible = m === "teeth"; teethWide.visible = m === "teethWide";
    if (stepped) { const SY = [0, 0.5, 0.95, 1.35][ts], SX = [0, 0.8, 1.0, 1.12][ts]; open.scale.set(SX, SY, 1); ring.scale.set(SX, SY, 1); openTop.scale.x = SX; flat.scale.x = 0.7; }
    else { open.scale.y = ring.scale.y = 0.35 + talk; open.scale.x = ring.scale.x = 0.9 + 0.25 * talk; openTop.scale.x = open.scale.x; flat.scale.x = 1; }
    const ms = s.mouthS || 1; for (const o of [smile, frown, smirk, grin, grinR, grinTop, tongue, wavy, teeth, teethWide]) o.scale.x = ms; if (!stepped) flat.scale.x = ms;
    for (const o of [oh, ohR]) o.scale.set(0.8 * ms, 1.25 * ms, 1); for (const o of [grin, grinR]) o.scale.y = ms; teeth.scale.y = teethWide.scale.y = ms;
    // v11 face layer: crooked mouth (mouthTilt, rad), trembling corner (mouthWob, stepped on 2s so it reads as a twitch), jaw (open-mouth height)
    { const st = Math.floor(fr / 2), wob = (s.mouthWob || 0) * (hash(st * 3.7 + seed) - 0.5) * 2; mg.rotation.z = (s.mouthTilt || 0) + 0.18 * wob; mg.position.x = 0.012 * wob;
      if (s.jaw != null) { for (const o of [oh, ohR]) o.scale.y *= s.jaw; open.scale.y *= s.jaw; ring.scale.y *= s.jaw; teeth.scale.y *= s.jaw; teethWide.scale.y *= s.jaw; } }
    // ---- extras: sweat pops in (1.3 -> 1 in 2 frames) and holds; ring of drops jitters on 2s; vein pulses every 8 frames
    sweat.visible = !!s.sweat; if (s.sweat) { const fa = s.sweatAge != null ? Math.floor(s.sweatAge * FPS) : 9; sweat.scale.setScalar(fa <= 0 ? 1.3 : fa === 1 ? 1.15 : 1); }
    ringDrops.forEach((d, i) => { d.visible = !!s.sweatRing; if (!d.visible) return; const st = Math.floor(fr / 2), j = hash(st * 7 + i * 3.1 + seed) - 0.5, j2 = hash(st * 5 + i * 1.7) - 0.5;
      const a = Math.PI * (0.08 + (0.84 * i) / 5) + j * 0.12, r = 0.42 + j2 * 0.04; d.position.set(Math.cos(a) * r, 0.05 + Math.sin(a) * r * 1.05, 0.12); d.rotation.z = a - Math.PI / 2; });
    vein.visible = !!s.vein; if (s.vein) vein.scale.setScalar((fr % 8) < 4 ? 1.25 : 0.95);
    blush.forEach((b) => (b.visible = !!s.blush));
    nose.visible = !!s.nose; if (s.nose) { const k = 1 + 0.25 * (s.noseK || 0); nose.scale.set(0.8 * k, 0.7 * k, 0.9 * k); }
    head.scale.set(1 + (s.headSq || 0) * 0.5, 1 - (s.headSq || 0), 1 + (s.headSq || 0) * 0.5);
    const talkBob = s.talkShape != null ? 0.02 * s.talkShape : (m === "talk" ? 0.07 * Math.sin(t * 6.5) : 0);
    head.rotation.set((s.nod || 0) + talkBob, (s.headYaw || 0) + (s.headTwist || 0), ((seed % 3) - 1) * 0.1 + (bean ? 0.04 * Math.sin(t * 1.3 + seed) : 0.01 * Math.sin(t * 1.3 + seed)) + (s.tilt || 0));
    body.rotation.set(s.leanF || 0, s.twist || 0, s.lean || 0); body.position.y = 0.006 * Math.sin(t * 2.2 + seed) + (s.bodyY || 0) + (hasBase ? 0 : -0.1);
  };
  g.userData.set(0, { arms: [[0.3, 0.2], [0.3, 0.2]], mouth: "smile" });
  return g;
}

// ---------------------------------------------------------------- Puppet-compatible wrapper (story API of cast3d/rig2d)
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { const t = cl(x); return t * t * (3 - 2 * t); };
const ARMS = {   // [[shoulder, elbow, forward] left, [..] right]; t-dependent ones are functions
  idle: (t, sd) => [[0.28 + 0.03 * Math.sin(t * 1.3 + sd), 0.2], [0.28 + 0.03 * Math.sin(t * 1.1 + sd), 0.2]],
  walk: (t) => [[0.25, 0.25, 0.35 * Math.sin(t * 9)], [0.25, 0.25, -0.35 * Math.sin(t * 9)]],
  talk: (t, sd) => [[0.35 + 0.15 * Math.max(0, Math.sin(t * 1.7 + sd + 2)), 0.4 + 0.5 * Math.max(0, Math.sin(t * 1.7 + sd + 2)), 0.4], [0.8 + 0.45 * Math.sin(t * 2.3 + sd), 1.2 + 0.4 * Math.sin(t * 3.1), 0.6]],
  point: (t) => [[0.35, 0.5, -0.2], [1.55 + 0.06 * Math.sin(t * 7), 0.0, 1.0]],
  shrug: () => [[1.15, 1.9, 0.35], [1.15, 1.9, 0.35]],
  cheer: (t) => [[2.75 + 0.15 * Math.sin(t * 9), 0.25 + 0.35 * Math.sin(t * 11)], [2.75 + 0.15 * Math.sin(t * 9 + 2), 0.25 + 0.35 * Math.sin(t * 11 + 1)]],
  facepalm: (t) => [[0.25, 0.25], [0.6, 2.55 + 0.05 * Math.sin(t * 3), 1.05]],
  shock: (t) => [[2.25 + 0.1 * Math.sin(t * 17), 0.9, 0.2], [2.25 + 0.1 * Math.sin(t * 17 + 1), 0.9, 0.2]],   // v5: hands fly up
  hold: () => [[0.3, 0.25], [0.45, 1.45, 1.0]],
  push: () => [[1.0, 0.3, 1.3], [1.0, 0.3, 1.3]],
  climb: (t) => [[1.8 + 0.4 * Math.sin(t * 6), 0.6], [1.8 - 0.4 * Math.sin(t * 6), 0.6]],
  think: () => [[0.5, 1.5, 0.9], [0.4, 2.3, 0.8]],
  wave: (t) => [[0.3, 0.2], [2.3, 0.7 + 0.5 * Math.sin(t * 9)]],
  sit: () => [[0.55, 0.7, 0.5], [0.55, 0.7, 0.5]],
  swing: () => [[2.75, -0.35, 0.2], [2.75, -0.35, 0.2]],                       // hands up on the swing chains
  scratch: (t) => [[0.3, 0.25], [2.1, 2.3 + 0.18 * Math.sin(t * 14), 0.3]],    // scratches the back of the head
  count: (t) => [[0.6, 1.6, 1.0], [0.55 + 0.1 * Math.sin(t * 5), 1.9, 1.1]],   // ticks points off on the other hand
  beat: (t, sd) => [[0.45 + 0.25 * Math.abs(Math.sin(t * 4.2 + sd)), 1.2, 0.8], [0.45 + 0.25 * Math.abs(Math.sin(t * 4.2 + sd + 0.6)), 1.2, 0.8]],   // two-hand talk beats
  clap: (t) => [[0.9, 1.5 + 0.25 * Math.max(0, Math.sin(t * 16)), 1.2], [0.9, 1.5 + 0.25 * Math.max(0, Math.sin(t * 16)), 1.2]],
  tada: () => [[2.1, 0.1, 0.35], [2.1, 0.1, 0.35]],                             // "ta-da" presenting, arms out and up
  hips: () => [[0.75, 1.9, -0.3], [0.75, 1.9, -0.3]],
  holdup: () => [[2.4, 0.2], [2.4, 0.2]],
};
// v9 (additive, molasses chars): world-interaction actions. Functions get (t, seed, since) - since = s since the action began.
const cyc = (x) => x - Math.floor(x), bump = (u, a, b) => sm((u - a) / (b - a));
const L3a = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
Object.assign(ARMS, {
  eat: (t, sd, si = t) => { const u = cyc(si / 1.7), k = bump(u, 0.05, 0.3) * (1 - bump(u, 0.55, 0.8)), chew = k * 0.08 * Math.sin(t * 22);
    return [[0.45, 1.45, 0.95], [0.5 + chew, 1.5 + 1.05 * k, 0.8 + 0.25 * k]]; },                  // L holds the sandwich, R brings it to the mouth
  read: (t) => [[0.6, 1.4 + 0.05 * Math.sin(t * 1.3), 1.05], [0.6, 1.4 + 0.05 * Math.sin(t * 1.3 + 1), 1.05]],
  shiver: (t) => [[0.95 + 0.06 * Math.sin(t * 41), 2.3, 1.25 + 0.12 * Math.sin(t * 9)], [0.95 + 0.06 * Math.sin(t * 43 + 1), 2.3, 1.25 - 0.12 * Math.sin(t * 9)]],   // hugs itself, rubs arms
  rub: (t) => [[0.55, 1.85 + 0.25 * Math.sin(t * 19), 1.25], [0.55, 1.85 - 0.25 * Math.sin(t * 19), 1.25]],   // rubs the hands in front of the mouth
  fan: (t) => [[0.35, 0.3], [0.55, 2.15 + 0.4 * Math.sin(t * 17), 1.0]],
  pinch: (t) => [[0.6, 1.3 + 0.55 * Math.sin(t * 11), 1.0], [0.6, 2.62, 1.12]],
  sniff: (t) => [[0.45, 0.35, -0.45], [0.45, 0.35, -0.45]],
  lick: (t) => [[0.75, 1.9, -0.3], [0.55, 2.4 + 0.08 * Math.sin(t * 15), 1.05]],
  paint: (t) => [[1.25, 0.6, 1.2], [1.55 + 0.6 * Math.sin(t * 5), 0.55 + 0.35 * Math.sin(t * 5 + 1.2), 1.15]],
  crumple: (t) => [[0.75, 1.75 + 0.3 * Math.sin(t * 19), 1.2], [0.75, 1.75 + 0.3 * Math.sin(t * 19 + 2), 1.2]],
  toss: (t, sd, si = 0) => { const k = sm(si / 0.18), k2 = sm((si - 0.18) / 0.16); return [[0.4, 0.4, 0.3], L3a(L3a([0.7, 1.8, 1.0], [0.9, 2.6, 1.3], k), [2.7, 0.2, -0.7], k2)]; },   // wind up, fling over the shoulder
  waveoff: (t) => [[0.75, 1.9, -0.3], [0.9 + 0.35 * Math.sin(t * 11), 1.7 + 0.3 * Math.sin(t * 11 + 1), 0.9]],
  duck: (t) => [[2.65, 2.45 + 0.08 * Math.sin(t * 30), 0.7], [2.65, 2.45 + 0.08 * Math.sin(t * 31), 0.7]],
  lookup: () => [[0.4, 0.3, -0.25], [0.4, 0.3, -0.25]],
  pointup: (t) => [[0.4, 0.45, 0.2], [2.55 + 0.06 * Math.sin(t * 9), 0.05, 0.7]],
  flee: (t, sd) => { const p = t * 12 + sd; return [[0.35, 1.5, 0.9 * Math.sin(p)], [0.35, 1.5, -0.9 * Math.sin(p)]]; },
  flail: (t, sd) => [[2.3 + 0.45 * Math.sin(t * 13 + sd), 0.6 + 0.6 * Math.sin(t * 17 + sd), 0.35 * Math.sin(t * 9 + sd)], [2.3 + 0.45 * Math.sin(t * 12 + sd + 2), 0.6 + 0.6 * Math.sin(t * 15 + sd + 1), 0.35 * Math.sin(t * 8 + sd + 1)]],
  cling: (t) => [[2.05 + 0.08 * Math.sin(t * 7), 0.75, 1.05], [1.75 + 0.08 * Math.sin(t * 7 + 1), 0.95, 1.1]],
  wade: (t, sd) => { const p = t * 2.6 + sd; return [[1.3 + 0.3 * Math.sin(p), 0.35 + 0.2 * Math.sin(p * 2), 0.2], [1.3 - 0.3 * Math.sin(p), 0.35 + 0.2 * Math.sin(p * 2 + 1), 0.2]]; },
  pull: (t) => [[1.15, 0.25, 1.35 + 0.12 * Math.sin(t * 7)], [1.15, 0.25, 1.35 + 0.12 * Math.sin(t * 7)]],
  shovel: (t, sd, si = t) => { const u = cyc(si / 1.5), dig = bump(u, 0, 0.35) * (1 - bump(u, 0.45, 0.62)), thr = bump(u, 0.45, 0.62) * (1 - bump(u, 0.8, 1));
    return [[0.35 + 0.9 * thr, 0.6 - 0.2 * dig, 0.75 + 0.35 * dig - 0.3 * thr], [0.55 + 1.2 * thr, 0.7 - 0.3 * dig, 1.0 + 0.3 * dig - 0.5 * thr]]; },
  carry: (t) => [[0.25, 0.25, 0.3 * Math.sin(t * 8)], [2.5, 2.6, 0.25]],
  bucket: () => [[0.18, 0.05, 0.05], [0.18, 0.05, 0.05]],
  hose: (t) => [[1.25 + 0.04 * Math.sin(t * 29), 0.35, 1.25], [1.2 + 0.04 * Math.sin(t * 31), 0.25, 1.3]],
  gavel: (t, sd, si = 0) => { const u = cyc(si / 0.62), up = bump(u, 0, 0.55), dn = bump(u, 0.6, 0.72); return [[0.75, 1.9, -0.3], L3a(L3a([1.1, 0.4, 1.2], [2.55, 1.3, 0.6], up), [1.05, 0.3, 1.25], dn)]; },
  stuck: (t, sd) => [[1.7 + 0.5 * Math.sin(t * 5 + sd), 0.5, 0.4 * Math.sin(t * 5 + sd)], [1.7 + 0.5 * Math.sin(t * 5 + sd + 2.5), 0.5, 0.4 * Math.sin(t * 5 + sd + 2.5)]],
  lift: (t) => [[2.6 + 0.05 * Math.sin(t * 37), 0.55, 0.55], [2.6 + 0.05 * Math.sin(t * 39), 0.55, 0.55]],
  grab: (t) => [[1.0, 0.25, 1.45 + 0.08 * Math.sin(t * 6)], [1.0, 0.25, 1.45 + 0.08 * Math.sin(t * 6 + 1)]],
  scarf: (t) => [[0.3, 0.25], [2.55 + 0.2 * Math.sin(t * 9), 0.4 + 0.5 * Math.sin(t * 9 + 1), 0.3]],   // swings the scarf over the head
  fall: (t) => [[2.8, 0.25 + 0.2 * Math.sin(t * 15), 0.4], [2.8, 0.25 + 0.2 * Math.sin(t * 14), 0.4]],
  reach: (t) => [[0.4, 0.4, 0.3], [1.35, 0.15, 1.35 + 0.05 * Math.sin(t * 6)]],
});
// legs for the v9 actions ([hip fwd, knee bend, splay] L, R); body offsets (added to the emotion body language)
const LEGS2 = {
  flee: (t, sd) => { const p = t * 12 + sd; return [[0.75 * Math.sin(p), 0.25 + 1.1 * Math.max(0, Math.sin(p + 1.3)), 0.12], [-0.75 * Math.sin(p), 0.25 + 1.1 * Math.max(0, -Math.sin(p + 1.3)), 0.12]]; },
  wade: (t, sd) => { const p = t * 2.6 + sd, a = Math.max(0, Math.sin(p)), b = Math.max(0, -Math.sin(p)); return [[1.25 * a, 1.7 * a, 0.18], [1.25 * b, 1.7 * b, 0.18]]; },
  stuck: (t, sd) => { const a = Math.max(0, Math.sin(t * 2.4 + sd)); return [[0.9 * a, 1.3 * a, 0.2], [-0.15, 0.1, 0.2]]; },
  duck: () => [[0.8, 1.5, 0.22], [0.8, 1.5, 0.22]],
  pull: () => [[0.55, 0.35, 0.2], [-0.35, 0.15, 0.2]],
  cling: (t) => [[0.9, 1.3 + 0.3 * Math.sin(t * 6), 0.25], [0.7, 1.5 - 0.3 * Math.sin(t * 6), 0.25]],
  lift: () => [[0.45, 0.8, 0.3], [0.45, 0.8, 0.3]],
  shovel: () => [[0.35, 0.45, 0.24], [-0.15, 0.1, 0.24]],
  grab: () => [[0.25, 0.35, 0.25], [0.25, 0.35, 0.25]],
  flail: (t, sd) => [[0.5 + 0.4 * Math.sin(t * 9 + sd), 0.6, 0.25], [0.5 - 0.4 * Math.sin(t * 9 + sd), 0.6, 0.25]],
  fall: (t) => [[-0.2 + 0.25 * Math.sin(t * 12), 0.4, 0.2], [-0.2 - 0.25 * Math.sin(t * 12), 0.4, 0.2]],
};
const BODY2 = {
  duck: () => ({ bodyY: -0.33, leanF: 0.38, nod: 0.3 }), flee: () => ({ leanF: 0.32 }), wade: (t, sd) => ({ leanF: 0.12, lean: 0.08 * Math.sin(t * 2.6 + sd) }),
  pull: (t) => ({ leanF: -0.32 + 0.05 * Math.sin(t * 7) }), lift: (t) => ({ bodyY: -0.12, leanF: -0.05, lean: 0.03 * Math.sin(t * 37) }), grab: () => ({ leanF: 0.55, bodyY: -0.06 }),
  sniff: (t) => ({ leanF: -0.14, nod: -0.42 + 0.06 * Math.sin(t * 9) }), lookup: () => ({ nod: -0.5, leanF: -0.12 }), pointup: () => ({ nod: -0.4, leanF: -0.08 }),
  read: () => ({ nod: 0.22 }), eat: () => ({ nod: 0.06 }), shiver: (t) => ({ lean: 0.035 * Math.sin(t * 47), leanF: 0.08, nod: 0.12 }), rub: (t) => ({ lean: 0.02 * Math.sin(t * 45), nod: 0.1 }),
  shovel: (t, sd, si = t) => { const u = cyc(si / 1.5), dig = bump(u, 0, 0.35) * (1 - bump(u, 0.45, 0.62)), thr = bump(u, 0.45, 0.62) * (1 - bump(u, 0.8, 1)); return { leanF: 0.15 + 0.3 * dig - 0.1 * thr, twist: 0.6 * thr, bodyY: -0.06 * dig }; },
  toss: (t, sd, si = 0) => ({ twist: 0.5 * sm((si - 0.18) / 0.16) * (1 - sm((si - 0.6) / 0.4)) }), gavel: (t, sd, si = 0) => ({ leanF: 0.08 + 0.1 * bump(cyc(si / 0.62), 0.6, 0.72) }),
  stuck: (t, sd) => ({ leanF: -0.1 + 0.08 * Math.sin(t * 2.4 + sd), lean: 0.06 * Math.sin(t * 5 + sd) }), cling: () => ({ leanF: 0.15 }), fall: () => ({ nod: -0.3 }),
  paint: (t) => ({ leanF: 0.05, twist: 0.12 * Math.sin(t * 5) }), crumple: () => ({ nod: 0.18 }), hose: (t) => ({ leanF: -0.08 + 0.02 * Math.sin(t * 29) }), bucket: () => ({ leanF: 0.08 }),
};
const LIFEK2 = { flee: 0, wade: 0, stuck: 0.2, duck: 0.15, pull: 0.15, cling: 0.15, lift: 0.1, shovel: 0.1, gavel: 0.15, toss: 0.15, crumple: 0.3, eat: 0.4, read: 0.35, paint: 0.25, hose: 0.2,
  grab: 0.2, flail: 0.2, fall: 0, sniff: 0.4, fan: 0.4, pinch: 0.35, lick: 0.3, shiver: 0.2, rub: 0.3, bucket: 0.3, carry: 0.3, reach: 0.3 };
// v10: pose-to-pose arm sets for idle / talk / beat (held poses, sprung moves) - replace the old sine drift
const lerpA = (a, b, k) => a.map((arm, i) => arm.map((v, j) => v + ((b[i][j] ?? 0) - v) * k));
const holdPick = (t, sd, list, P, key = 0) => { const x = t / P + sd * 0.37 + key, n = Math.floor(x), u = (x - n) * P;
  const a = list[Math.floor(hash(n - 1 + sd * 13.1 + key) * list.length)], b = list[Math.floor(hash(n + sd * 13.1 + key) * list.length)];
  return a === b ? b : lerpA(a, b, spr(u)); };
const holdS = (t, P, key) => { const x = t / P + key, n = Math.floor(x), u = (x - n) * P; const a = hash(n - 1 + key * 17.3) * 2 - 1, b = hash(n + key * 17.3) * 2 - 1; return a + (b - a) * spr(u); };
const IDLE_P = [[[0.28, 0.2, 0], [0.28, 0.2, 0]], [[0.28, 0.2, 0], [0.28, 0.2, 0]], [[0.3, 0.25, 0], [0.85, -1.35, -0.1]], [[0.38, 0.55, 0.35], [0.38, 0.55, 0.35]], [[0.85, -1.35, -0.1], [0.3, 0.25, 0]]];
const TALK_P = [[[0.35, 0.4, 0.4], [0.8, 1.2, 0.6]], [[0.5, 0.9, 0.4], [1.25, 1.6, 0.6]], [[0.3, 0.3, 0.3], [0.5, 1.7, 0.9]], [[0.9, 1.3, 0.6], [0.9, 1.3, 0.6]], [[0.35, 0.4, 0.4], [1.15, 0.7, 0.35]], [[0.85, -1.35, -0.1], [1.0, 1.1, 0.6]]];
const BEAT_P = [[[0.45, 1.2, 0.8], [0.75, 1.15, 0.85]], [[0.75, 1.15, 0.85], [0.45, 1.2, 0.8]], [[0.6, 1.0, 0.9], [0.6, 1.0, 0.9]], [[0.4, 1.3, 0.75], [0.4, 1.3, 0.75]]];
ARMS.idle = (t, sd) => holdPick(t, sd, IDLE_P, 2.7);
ARMS.talk = (t, sd) => holdPick(t, sd, TALK_P, 0.95, 0.5);
ARMS.beat = (t, sd) => holdPick(t, sd, BEAT_P, 0.42, 0.2);
ARMS.walk = (t, sd = 0) => { const p = t * 7.85 + sd; return [[0.25, 0.3, -0.38 * Math.sin(p)], [0.25, 0.3, 0.38 * Math.sin(p)]]; };
LEGS2.walk = (t, sd = 0) => { const p = t * 7.85 + sd; return [[0.45 * Math.sin(p), 0.15 + 0.75 * Math.max(0, Math.sin(p + 1.3)), 0.12], [-0.45 * Math.sin(p), 0.15 + 0.75 * Math.max(0, Math.sin(p + Math.PI + 1.3)), 0.12]]; };
LEGS2.run = (t, sd = 0) => { const p = t * 11 + sd; return [[0.6 * Math.sin(p), 0.25 + 1.0 * Math.max(0, Math.sin(p + 1.3)), 0.12], [-0.6 * Math.sin(p), 0.25 + 1.0 * Math.max(0, Math.sin(p + Math.PI + 1.3)), 0.12]]; };
ARMS.run = (t, sd = 0) => { const p = t * 11 + sd; return [[0.35, 1.5, -0.8 * Math.sin(p)], [0.35, 1.5, 0.8 * Math.sin(p)]]; };

// emotion -> [mouth, brow, eyes, extras]   eyes: open | wide | half | happy (closed arcs, laugh only) | x | spiral | dot
const MOUTH = { neutral: ["flat", 0, "open"], happy: ["grin", -0.1, "open", { blush: 1 }], content: ["smile", 0, "open"], smug: ["smirk", 0.35, "half"], laugh: ["grin", -0.2, "happy", { blush: 1 }],
  angry: ["frown", 0.9, "half", { vein: 1 }], determined: ["flat", 0.7, "half"], scared: ["wavy", -0.9, "wide", { sweatRing: 1 }], surprised: ["oh", -0.5, "wide"], shocked: ["oh", -1, "wide", { sweat: 1 }],
  sad: ["frown", -0.7, "open"], deadpan: ["flat", 0.05, "half"], worried: ["wavy", -0.6, "open", { sweat: 1 }], curious: ["smirk", -0.4, "open"], proud: ["smile", 0.2, "open", { blush: 1 }],
  nervous: ["teeth", -0.5, "open", { sweat: 1 }], strain: ["teethWide", 0.85, "x", { vein: 1, sweat: 1 }], goofy: ["grin", -0.5, "open", { tongue: 1, pupilCross: 1 }], cocky: ["smirk", 0.3, "half"],
  dazed: ["wavy", -0.3, "spiral"], wince: ["teeth", 0.6, "x"], stare: ["flat", 0, "wide", { lookCam: 1 }] };
// body language per emotion (tweened ~6 frames with spr between faces): leanF (+ = forward slump), lean, nod (+ = head down), tilt;
// popped: eyeS/mouthS, browK (gain), browA [L,R] asymmetric add, lid, shake (laugh), shiver (fear), hop (joy bounce), eyeY (look up/down)
const EMO = { neutral: { leanF: 0, lean: 0, nod: 0, tilt: 0 }, content: { leanF: -0.03, lean: 0, nod: -0.05, tilt: 0.06 },
  happy: { leanF: -0.08, lean: 0, nod: -0.12, tilt: 0.1, mouthS: 1.2, eyeS: 1.05, hop: 0.03 }, laugh: { leanF: -0.16, lean: 0, nod: -0.25, tilt: 0.05, mouthS: 1.35, eyeS: 1.2, shake: 0.07 },
  proud: { leanF: -0.14, lean: 0, nod: -0.2, tilt: 0.08, mouthS: 1.15, lid: 0.3 }, smug: { leanF: -0.06, lean: 0.05, nod: -0.1, tilt: 0.18, browK: 1.2, browA: [0.25, -0.35], lid: 0.45 },
  sad: { leanF: 0.16, lean: 0, nod: 0.32, tilt: -0.08, eyeS: 0.9, eyeY: -0.6, browK: 1.3 }, worried: { leanF: 0.07, lean: 0, nod: 0.08, tilt: 0.14, browK: 1.4, shiver: 0.003, eyeS: 1.05 },
  scared: { leanF: -0.1, lean: 0, nod: 0.05, tilt: 0, eyeS: 1.05, browK: 1.4, shiver: 0.008 }, surprised: { leanF: -0.1, lean: 0, nod: -0.12, tilt: 0, eyeS: 1.05, mouthS: 1.35, headSq: -0.04 },
  shocked: { leanF: -0.12, lean: 0, nod: -0.15, tilt: 0, eyeS: 1.1, mouthS: 1.5, browK: 1.3, headSq: -0.06 }, angry: { leanF: 0.12, lean: 0, nod: 0.14, tilt: 0, browK: 1.25, eyeY: 0.1, lid: 0.4 },
  determined: { leanF: 0.1, lean: 0, nod: 0.1, tilt: 0, browK: 1.2, eyeY: 0.1, lid: 0.35 }, deadpan: { leanF: 0, lean: 0, nod: 0.02, tilt: 0, lid: 0.5 }, curious: { leanF: 0.1, lean: 0, nod: -0.04, tilt: 0.26, eyeS: 1.08, browK: 1.3, browA: [-0.3, 0.15] },
  nervous: { leanF: 0.04, lean: 0, nod: 0.06, tilt: 0.12, eyeS: 1.0, browK: 1.2, browA: [0.1, -0.15], shiver: 0.004, eyeY: -0.2 }, strain: { leanF: 0.12, lean: 0, nod: 0.1, tilt: 0, shiver: 0.01, headSq: 0.04 },
  goofy: { leanF: -0.05, lean: 0.06, nod: -0.05, tilt: 0.28, eyeS: 1.1, mouthS: 1.1 }, cocky: { leanF: -0.12, lean: 0.04, nod: -0.16, tilt: -0.14, browA: [0.35, -0.4], lid: 0.45 },
  dazed: { leanF: 0.04, lean: 0, nod: 0.1, tilt: 0.2, sway: 0.08 }, wince: { leanF: 0.08, lean: 0, nod: 0.14, tilt: 0.1, headSq: 0.05, browK: 1.0 }, stare: { leanF: 0, lean: 0, nod: 0, tilt: 0, eyeS: 1.05 } };
export const EMOTIONS = Object.keys(MOUTH);
const HAT = { cap: "cap", conductor: "cap", hardhat: "cap", beanie: "beanie", tophat: "top", top: "top" };
const BASES = ["#8a5a30", "#6a8a9a", "#9a6a3a", "#5a6a4a", "#7a4a5a", "#a07a4a"];
// actions where the body heading is staging (walk direction, pointing at a target) -> faceCam does not turn the body
const STAGED = new Set(["walk", "run", "flee", "wade", "push", "pull", "grab", "shovel", "hose", "cling", "climb", "point", "pointup", "reach", "lift", "toss", "stuck", "swing", "carry", "bucket", "gavel", "paint"]);
const POPFACE = new Set(["shocked", "surprised", "scared"]);
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const BL = (fr) => (fr >= 0 && fr < BLINKS.length ? BLINKS[fr] : 1);
// v11 lid blink: closes in 1 frame, holds 2, opens over 3 (faster closing than opening), 6 frames
const BLINKS2 = [0.35, 0.05, 0.05, 0.3, 0.62, 0.86];
const BL2 = (fr) => (fr >= 0 && fr < BLINKS2.length ? BLINKS2[fr] : 1);
/** v11 FACE LAYER: per-face extras (faces[i][2]) and a per-shot override object s.face, both optional and pure:
 *  lidLR [L,R] 0-1 · browY [L,R] (+ up) · browAdd [L,R] (added to the brow angle) · pupS (pupil size) · pupil [x,y] (fixed gaze) ·
 *  pupilAdd [x,y] · mouthTilt (rad, crooked) · mouthWob 0-1 (trembling corner) · jaw (open-mouth height) · mouthS · eyeS · lid */
function faceLayer(fx = {}, ov = null, base) {
  const o = {}; for (const src of [fx, ov || {}]) {
    for (const k of ["lidLR", "browY", "pupS", "mouthTilt", "mouthWob", "jaw", "mouthS", "eyeS", "lid"]) if (src[k] != null) o[k] = src[k];
    if (src.pupil) o.pupil = src.pupil; if (src.pupilAdd) o.pupil = [(o.pupil || base.pupil)[0] + src.pupilAdd[0], (o.pupil || base.pupil)[1] + src.pupilAdd[1]];
    if (src.browAdd) { const b = o.browLR || base.browLR; o.browLR = [b[0] + src.browAdd[0], b[1] + src.browAdd[1]]; } }
  return o; }
const mixEmo = (A, B, k) => { const o = {}; for (const key of ["leanF", "lean", "nod", "tilt"]) o[key] = (A[key] || 0) + ((B[key] || 0) - (A[key] || 0)) * k; return o; };

const FACE_BODY = new Set(["arms", "armsK", "legs", "lean", "leanF", "twist", "bodyY"]);   // everything else (face + head turn/nod/tilt) is locked to the frame centre [CM-51]
export class StickPuppet {
  constructor(spec = {}) {
    this.spec = spec; this.seed = spec.seed || 1;
    const accent = spec.outfit?.color || spec.accent || "#d8432f";
    this.inner = stick({ accent, hat: HAT[spec.hat?.kind] || null, seed: this.seed, baseCol: BASES[this.seed % BASES.length], eyeStyle: spec.eyeStyle || "ring", base: spec.base !== false, paint: spec.paint || null });
    this.object = new THREE.Group(); this.object.add(this.inner);
    this.k0 = (spec.height || 1.7) / 2.15; this.wx = spec.width || 1; this.inner.scale.set(this.k0 * this.wx, this.k0, this.k0 * this.wx);   // width: silhouette per role (V3 [CM-47])
    this.camYaw = 0; this.camPitch = 0;
  }
  update(cam) { const d = new THREE.Vector3(); cam.getWorldPosition(d); this.object.getWorldPosition(this._w || (this._w = V()));
    this.camYaw = Math.atan2(d.x - this._w.x, d.z - this._w.z);
    const hy = this._w.y + 1.95 * this.k0 * this.object.scale.y; this.camPitch = Math.atan2(d.y - hy, Math.hypot(d.x - this._w.x, d.z - this._w.z)); }
  /** s = { action, emotion, actionStart, prev:{action, actionStart, emotion?}, talk 0-1, heading, yawAdd, lookAt:{x,y}, lookAtWorld:V3,
   *   faceCam 0-1 (0.6), lookCam bool, look "cam"|"other"|"world"|"down"|"up"|"side"|[x,y], eyes, mouth, brow:[L,R],
   *   faces: [[t, emotion, {eyes, mouth, look, brow:[L,R], ...extras}], ...], beats: [t, ...], body:{...}, legs, arms, seated, lifeK } */
  pose(t, s = {}) {
    const sd = this.seed, act = s.action || "idle", aS = s.actionStart ?? 0, since = t - (s.actionStart ?? -9);
    const walking = act === "walk" || act === "run", sit = act === "sit" || act === "swing" || !!s.seated;
    const lifeRaw = s.lifeK ?? (walking ? 0 : sit ? 0.35 : act === "hold" || act === "push" ? 0.45 : LIFEK2[act] ?? 1), lifeK = 0.25 * lifeRaw;
    // ---------------- expression timeline (faces) - features pop, body values tween with spr from the previous face
    let emo = s.emotion || "neutral", fx = {}, fStart = s.emotionStart ?? aS, prevEmo = s.prev?.emotion ?? null, nextFace = null, faced = false;
    if (s.faces?.length) { let i = -1; for (let j = 0; j < s.faces.length; j++) { if (s.faces[j][0] <= t) i = j; else { nextFace = s.faces[j]; break; } }
      if (i >= 0) { const F = s.faces[i]; emo = F[1] || emo; fx = F[2] || {}; fStart = F[0]; prevEmo = i > 0 ? s.faces[i - 1][1] : (s.emotion || "neutral"); faced = true; } }
    const fu = t - fStart;
    // shock pop: with faces the pop is ON the face frame (squint 2 frames before); without, squint frames 0-1 then pop
    const popEmo = POPFACE.has(emo) || act === "shock";
    const popT0 = faced ? fStart : (act === "shock" ? aS + 2 / FPS : fStart + (POPFACE.has(emo) ? 2 / FPS : 0));
    let squint = 0;
    if (nextFace && POPFACE.has(nextFace[1]) && nextFace[0] - t > 0 && nextFace[0] - t <= 2 / FPS + 1e-4) squint = 1;
    if (!faced && popEmo && t >= popT0 - 2 / FPS - 1e-4 && t < popT0 - 1e-4 && since >= 0) squint = 1;
    const B = EMO[emo] || EMO.neutral, Bp = prevEmo ? EMO[prevEmo] || EMO.neutral : null, Bt = Bp ? mixEmo(Bp, B, spr(fu)) : B;
    // ---------------- beats (stressed words): small accent with ~12 % overshoot, 4-8 frames
    const beatAcc = (tt) => { if (!s.beats) return 0; let a = 0; for (const b of s.beats) { const u = tt - b; if (u >= 0 && u < 0.4) { const w = 2 * Math.PI * 3.2; a = spr(u, 0.55, w) - spr(u - 0.12, 0.55, w); } } return a; };
    // ---------------- arms: action (sprung blend from the previous action) + tiny life layer + beat, evaluated per hose link (follow-through)
    const A = ARMS[act] || ARMS.idle, pA = s.prev ? ARMS[s.prev.action] || ARMS.idle : ARMS.idle;
    const armsAt = (tt) => { let cur = s.arms || A(tt, sd, tt - aS); const u = tt - aS;
      if (u < 0.9) { const pr = pA(tt, sd, tt - (s.prev?.actionStart ?? 0)); cur = lerpA(pr, cur, spr(u)); }
      const lt = tt + sd * 2.3;
      cur = cur.map((a, i) => { const ph = i * 2.1 + sd; return [a[0] + lifeK * (0.1 * Math.sin(lt * 1.7 + ph) + 0.05 * Math.sin(lt * 3.7 + ph)), a[1] + lifeK * 0.16 * Math.sin(lt * 2.1 + ph * 0.7), (a[2] || 0) + lifeK * 0.12 * Math.sin(lt * 1.3 + ph)]; });
      const bt = beatAcc(tt); if (bt) { cur[1] = [cur[1][0] + 0.25 * bt, cur[1][1] + 0.35 * bt, cur[1][2] + 0.2 * bt]; cur[0] = [cur[0][0] + 0.08 * bt, cur[0][1] + 0.12 * bt, cur[0][2]]; }
      return cur; };
    const armsK = []; for (let k = 0; k < 6; k++) armsK.push(armsAt(t - k * 0.022));
    const arms = armsK[0];
    // ---------------- face features
    let [mouth, brow, eyes, ex0 = {}] = MOUTH[emo] || MOUTH.neutral; const ex = { ...ex0 };
    if (s.mouth) mouth = s.mouth; if (s.eyes) eyes = s.eyes;
    for (const k of ["sweat", "sweatRing", "vein", "blush", "tongue", "pupilCross"]) if (fx[k] != null) ex[k] = fx[k];
    if (fx.eyes) eyes = fx.eyes; if (fx.mouth) mouth = fx.mouth;
    const talking0 = (s.talk || 0) > 0.06 || act === "talk";
    if (talking0 && !fx.mouth) { mouth = "talk"; if (eyes === "happy") eyes = "open"; }
    const ta = cl(s.talk || 0), talking = mouth === "talk";
    const q = Math.floor(t * FPS / 3 + 1e-4), amp = s.talk != null && s.talk > 0.02 ? ta : 0.55, rq = hash(q * 1.37 + sd * 3.3);
    const talkShape = talking ? (amp < 0.06 || rq < 0.16 ? 0 : cl(1 + Math.floor(amp * 2.2 + rq * 1.2), 1, 3)) : null;
    // ---------------- heading: faceCam pulls the body + head toward the lens
    const fc = s.faceCam ?? this.spec.faceCam ?? 0.6;
    let yaw = s.heading ?? (this.camYaw + (sd % 2 ? 0.18 : -0.18));
    const fcB = s.heading == null ? fc : STAGED.has(act) || sit ? 0 : fc * 0.5;
    yaw = yaw + wrapA(this.camYaw - yaw) * fcB;
    const drift = 0.04 * holdS(t, 2.9, sd * 0.71);
    this.object.rotation.y = yaw + (s.yawAdd || 0) + drift;
    let headYaw = 0, worldGaze = null;
    if (s.lookAtWorld) { const w = this.object.getWorldPosition(V()), hl = s.headLookWorld || s.lookAtWorld;   // v11: head may follow its own (lagging) target, the eyes lead
      headYaw = cl(wrapA(Math.atan2(hl.x - w.x, hl.z - w.z) - yaw), -0.9, 0.9);
      worldGaze = Math.atan2(s.lookAtWorld.y - (w.y + 1.95 * this.k0), Math.hypot(s.lookAtWorld.x - w.x, s.lookAtWorld.z - w.z));
      if (s.headLookWorld) { const hg = Math.atan2(hl.y - (w.y + 1.95 * this.k0), Math.hypot(hl.x - w.x, hl.z - w.z)); this._hgNod = -0.6 * cl(hg, -0.6, 0.6); } else this._hgNod = 0; }
    else if (s.lookAt) headYaw = -0.5 * (s.lookAt.x || 0);
    else headYaw = cl(wrapA(this.camYaw - yaw), -0.6, 0.6) * fc;
    // ---------------- gaze: targets held >= 0.6 s, eyes move in 2 frames; forced blink on face change + big head turns
    const lookFix = fx.look ?? s.look ?? (s.lookCam || ex.lookCam ? "cam" : null);
    const GP = 1.15, gx = t / GP + sd * 0.53, gn = Math.floor(gx), gu = (gx - gn) * GP;
    const pick = (n) => { if (lookFix) return lookFix; if (worldGaze != null) return hash(n * 3.7 + sd) < 0.8 ? "world" : "cam"; const h = hash(n * 5.7 + sd * 2.9);
      return walking ? (h < 0.6 ? "fwd" : "cam") : h < 0.5 ? "cam" : h < 0.64 ? "sideL" : h < 0.78 ? "sideR" : h < 0.9 ? "down" : "fwd"; };
    const gaze = (g) => { // -> [pupilX, pupilY, headTurn, nodAdd]; cam/world resolved later relative to the head
      if (Array.isArray(g)) return [g[0], g[1], 0, 0];
      return g === "sideL" || g === "side" ? [0.85, -0.1, 0.28, 0] : g === "sideR" ? [-0.85, -0.1, -0.28, 0] : g === "down" ? [0, -0.85, 0, 0.08] : g === "up" ? [0, 0.85, 0, -0.08]
        : g === "other" || g === "world" ? ["W", 0, 0, 0] : g === "fwd" ? [0, 0, 0, 0] : ["C", 0, 0, 0]; };
    const g1 = gaze(pick(gn)), g0 = gaze(pick(gn - 1)), gk = cl(gu / (2 / FPS));
    const headTurn = (lookFix ? g1[2] : g0[2] + (g1[2] - g0[2]) * spr(gu)) * (s.lookAtWorld || s.lookAt ? 0 : 1);
    const emoB = Bt, ta2 = ta;
    // ---------------- body language
    const idleK = act === "idle" ? 1 : 0.4, w8 = holdS(t, 2.4, sd * 3.1);
    const popU = t - popT0, popOn = popEmo && popU >= 0 && since >= 0, pop = popOn ? Math.exp(-popU * 7) : 0;
    let leanF = emoB.leanF + (talking ? 0.04 + 0.04 * ta2 : 0) + (act === "talk" || act === "beat" ? 0.05 : 0) + (act === "facepalm" ? 0.18 : 0) + (act === "point" ? 0.1 : 0) + (act === "tada" ? -0.1 : 0)
      + (act === "shock" ? (popOn ? -0.16 * pop - 0.06 : 0.05) : 0) + (act === "push" ? 0.22 : 0);
    let lean = emoB.lean + 0.025 * idleK * w8 + (act === "shock" ? -0.08 : 0);
    let nod = emoB.nod + (s.lookAt ? -0.2 * (s.lookAt.y || 0) : 0) + (act === "think" ? -0.18 : act === "facepalm" ? 0.12 : act === "shock" ? (popOn ? -0.2 : 0.12) : 0)
      + (popOn ? -0.25 * pop * Math.sin(popU * 18) : 0) + (g0[3] + (g1[3] - g0[3]) * spr(gu)) + 0.12 * beatAcc(t);
    if (squint) nod += 0.08;
    if (s.headLookWorld) nod += this._hgNod || 0;
    let tilt = emoB.tilt + (act === "think" || act === "scratch" ? 0.3 : act === "shrug" ? 0.3 : 0);
    let twist = 0.05 * lifeRaw * holdS(t, 3.3, sd * 1.9), headTwist = headTurn, bodyY = 0;
    if (B.shake) { nod += B.shake * Math.sin(t * 19 + sd); lean += B.shake * 0.5 * Math.sin(t * 23 + sd); bodyY += B.shake * 0.25 * Math.abs(Math.sin(t * 14 + sd)); }
    if (B.shiver) lean += B.shiver * Math.sin(t * 31 + sd);
    if (B.sway) { tilt += B.sway * Math.sin(t * 2.2 + sd); lean += 0.4 * B.sway * Math.sin(t * 2.2 + sd + 1); }
    if (act === "shrug") bodyY += 0.04 * Math.min(1, Math.max(0, since) / 0.2);
    { const b2 = BODY2[act] ? BODY2[act](t, sd, since) : null, bo = s.body;
      for (const o of [b2, bo]) if (o) { leanF += o.leanF || 0; lean += o.lean || 0; nod += o.nod || 0; tilt += o.tilt || 0; twist += o.twist || 0; bodyY += o.bodyY || 0; headTwist += o.headYaw || 0; } }
    // ---------------- pupils (cam / world resolved against the final head direction)
    const headDir = yaw + (s.yawAdd || 0) + drift + twist + headYaw + headTwist;
    const resolve = (g) => { if (g[0] === "C") { const r = wrapA(this.camYaw - headDir); return [cl(Math.sin(r) * 2.2, -1, 1), cl((this.camPitch + nod * 0.8) * 1.6, -1, 1)]; }
      if (g[0] === "W") { if (!s.lookAtWorld) return [0.7, 0]; const w = this.object.getWorldPosition(V()); const r = wrapA(Math.atan2(s.lookAtWorld.x - w.x, s.lookAtWorld.z - w.z) - headDir);
        return [cl(Math.sin(r) * 2.2, -1, 1), cl(((worldGaze || 0) + nod * 0.8) * 1.6, -1, 1)]; }
      return [g[0], g[1]]; };
    const p1 = resolve(g1), p0 = resolve(g0), pupil = [p0[0] + (p1[0] - p0[0]) * gk, p0[1] + (p1[1] - p0[1]) * gk + (B.eyeY || 0) * 0.5];
    // ---------------- blinks: every 2.0 + 2.5*hash s, 20 % double; forced on face change and on big head turns
    const BLx = this.spec.lidBlink ? BL2 : BL;
    let blinkY = 1; if (!(s.noBlink || fx.noBlink)) { const BL = BLx, cell = 3.25, x = (t + sd * 1.37) / cell, n = Math.floor(x), off = n * cell + 0.2 + hash(n * 7.1 + sd) * 1.05 - sd * 1.37, fr = Math.floor((t - off) * FPS + 1e-4);
      blinkY = BL(fr); if (hash(n * 3.3 + sd * 5) < 0.2) blinkY = Math.min(blinkY, BL(fr - 7));
      if ((fu >= 0 && fu < 0.7) || (popEmo && popU >= -0.1 && popU < 1.0)) blinkY = 1; }   // no random blink right after a face change / pop
    if (!(s.noBlink || fx.noBlink)) { if (!popEmo && (faced || s.prev) && !fx.noFaceBlink) blinkY = Math.min(blinkY, BLx(Math.floor(fu * FPS + 1e-4)));
      if (!lookFix && Math.abs(g1[2] - g0[2]) > 0.3) blinkY = Math.min(blinkY, BLx(Math.floor(gu * FPS + 1e-4))); }
    for (const bt of [...(s.blinks || []), ...(fx.blinks || [])]) blinkY = Math.min(blinkY, BLx(Math.floor((t - bt) * FPS + 1e-4)));   // v11 explicit, staged blinks
    // ---------------- brows (asymmetric per side)
    const bK = B.browK || 1, bA = B.browA || [0, 0];
    const browLR = fx.brow || [brow * bK * 0.55 + bA[0], brow * bK * 0.55 + bA[1]];
    const lid = fx.lid ?? (eyes === "half" ? B.lid ?? 0.5 : B.lid && eyes === "open" ? 0 : 0), lidTilt = fx.lidTilt ?? cl(brow * 0.3, -0.3, 0.3);
    const headSq = 0.12 * pop * Math.sin(Math.max(0, popU) * 22) + (B.headSq || 0) + (squint ? 0.04 : 0);
    const legs = s.legs ? s.legs : LEGS2[act] && !sit ? LEGS2[act](t, sd, since) : sit ? [[1.5 + 0.25 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 1.5 + 0.45 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 0.1], [1.5 + 0.25 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 1.5 + 0.45 * Math.sin(t * 2 * Math.PI / (s.swingPeriod || 3) + 0.6), 0.1]]
      : act === "shock" ? [[0, 0, 0.32], [0, 0, 0.32]] : act === "cheer" || act === "tada" ? [[0, 0, 0.26], [0, 0, 0.26]] : act === "think" || act === "scratch" ? [[0.1, -0.05, 0.08], [-0.05, 0.12, 0.2]]
      : (() => { const w = w8, k = 0.7 * lifeRaw; return [[0.05 * k * Math.max(0, w), 0.3 * k * Math.max(0, w), 0.16 + 0.04 * w], [0.05 * k * Math.max(0, -w), 0.3 * k * Math.max(0, -w), 0.16 - 0.04 * w]]; })();
    const sweatOn = ex.sweat || fx.sweat;
    const P = { arms, armsK, mouth, browLR, eyes, ...ex, legs, headYaw, pupil, lid: eyes === "half" ? lid || 0.5 : lid, lidTilt, squint,
      nod, tilt, browPop: popOn && popU < 0.5 ? 1 : 0, lean, leanF, twist, headTwist, bodyY, blinkY: squint ? 1 : blinkY,
      eyeS: (B.eyeS || 1) * (1 + 0.15 * pop), mouthS: (B.mouthS || 1) * (mouth === "oh" && popOn ? 1 + 0.25 * pop : 1),
      headSq, nose: s.nose, noseK: s.noseK, talkShape, sweat: sweatOn, sweatAge: fu, lidBlink: !!this.spec.lidBlink,
      ...faceLayer(fx, s.face, { pupil, browLR, nod }) };
    // [CM-51] temporal shutter: discrete face states (expression switch, blink, lip-sync step) are drawn as seen at the FRAME CENTRE.
    // Sub-samples straddling a face switch otherwise blend two faces into a double image (V3 18.8 s). Engine sets __FACE_LOCK.
    if (globalThis.__FACE_LOCK && this._face) { for (const k in P) if (!FACE_BODY.has(k)) delete P[k]; for (const k in this._face) if (!FACE_BODY.has(k)) P[k] = this._face[k]; }
    else if (!globalThis.__FACE_LOCK) this._face = P;
    this.inner.userData.set(t, P);
    // ---------------- game-piece locomotion + squash/stretch (all closed form)
    const hasBase = this.inner.userData.hasBase;
    this.inner.userData.base.visible = hasBase && !sit; this.inner.userData.shadow.visible = !hasBase && !sit;
    this.inner.position.y = sit ? -0.95 * this.k0 : 0; this.inner.rotation.z = 0;
    const bigPop = act === "shock" || act === "fall" || act === "land";
    let sq = sit || since < 0 ? 0 : -(bigPop ? 0.2 : 0.06) * Math.exp(-5 * since) * Math.sin(26 * since);
    if (popOn && !sit) { const u3 = popU - 3 / FPS; sq += 0.18 * (u3 < 0 ? 1 : 1 - spr(u3)); }   // shock stretch y 1.18 / xz 0.9 for 3 frames, then spring
    if (squint && !sit) sq -= 0.05;
    sq += 0.008 * Math.sin(t * 2.4 + sd) - 0.03 * beatAcc(t);   // breathing + beat dip
    if (act === "shock" && !sit && popOn) { const u = Math.min(1, popU / 0.42); this.inner.position.y += 0.55 * Math.max(0, Math.sin(u * Math.PI)) * this.k0; }
    if (act === "flee") { const ph2 = t * 12 + sd, h = Math.abs(Math.sin(ph2)); this.inner.position.y = h * 0.2 * this.k0; this.inner.rotation.z = 0.12 * Math.sin(ph2); sq += h > 0.25 ? 0.08 * h : -0.14 * (1 - h / 0.25); }
    if (act === "wade") { const h = Math.abs(Math.sin(t * 2.6 + sd)); this.inner.position.y = h * 0.06 * this.k0; this.inner.rotation.z = 0.06 * Math.sin(t * 2.6 + sd); sq += -0.05 * (1 - h); }
    if (walking) { const ph2 = t * (act === "run" ? 11 : 7.85) + sd, h = Math.abs(Math.sin(ph2)); this.inner.position.y = h * (act === "run" ? 0.1 : 0.06); this.inner.rotation.z = 0.05 * Math.sin(ph2); sq += h > 0.25 ? 0.04 * h : -0.07 * (1 - h / 0.25); }
    if (act === "cheer") { const h = Math.max(0, Math.sin((t - aS) * 9 + sd)); this.inner.position.y = h * 0.3; sq += h > 0.1 ? 0.1 * h : -0.12; }
    if (act === "tada" || act === "clap") this.inner.position.y = 0.08 * Math.max(0, Math.sin(since * 8));
    if (B.hop) this.inner.position.y += B.hop * Math.max(0, Math.sin(t * 7 + sd));
    this.inner.scale.set(this.k0 * this.wx * (1 - sq * 0.55), this.k0 * (1 + sq), this.k0 * this.wx * (1 - sq * 0.55));
  }
  anchor(which = "handA", out = V()) { this.object.updateMatrixWorld(true); const U = this.inner.userData;
    if (which === "head") return U.head.getWorldPosition(out); if (which === "footA" || which === "footB") return U.feet[which === "footB" ? 0 : 1].getWorldPosition(out);
    return U.hands[which === "handB" ? 0 : 1].getWorldPosition(out); }
}
