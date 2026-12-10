// Set C "lab" — Dr. Nutmeg's laboratory (OWNER: SET_BC). Origin x=400. Cool cyan/teal, warm lamp accents, dramatic.
// Contract: build(ctx) -> { group, origin, anchors, mood, fx:'night', update(t), dial(v), holo(on,k,o), board(stage), centrifuge(a,v), spin }
// Room (LOCAL metres): x -8..8, z -6..7, ceiling 5.5. Back wall z=-6 (shelves | screens | chalkboard), door on the right wall.
//   Centrifuge hub (-3.2, 0, -1.6), arm radius 2.5 at y 1.55. Control desk x 1.4..3.8, z ~-1, big dial on its upright panel.
//   Hologram table (0.4, 0, 1.6). Chalkboard centre (4.2, 2.25, -5.9).
// Anchors (WORLD Vector3):
//   nutmegSpot  floor spot left of the desk, next to the dial (Nutmeg faces +z, dial to his left-back, holo to his right-front)
//   dialFront   centre of the dial face (+5 cm), i.e. the thing to frame for "Nah auf Dial"; dialStand = floor in front of it
//   holoTop     centre of the hologram table top (y=.97): a figure (The Body) can stand here
//   board       centre of the chalkboard surface; boardStand = floor in front of it (for pointing)
//   centrifuge  hub centre on the floor; podAt(): world position of the pod right now
//   zedEntry    floor just inside the lab door (right wall); door opens via labDoor(k)
//   center      room centre floor
// Extra API (call AFTER S.use(), which runs update(t) and resets the defaults below):
//   spin                rad/s used by update(t) (default 1.6). Arm angle = spin*t. For a wind-down call centrifuge(angle, speed)
//                       yourself with an integrated angle (helper spinAngle(t, t0, v0, v1, dur) integrates a linear ramp).
//   centrifuge(a, v)    arm angle a (rad), speed v (rad/s) -> motion-blur disc + arm lights scale with v (0 = still, dark)
//   dial(v)             0..10 (fractional ok). Needle, digital readout and the 10-lamp bar follow. Default 10.
//   holo(on, k=1, o)    hologram on/off, k 0..1 build-up (scale + flicker). o = { beat: 0..1 heart pulse (default from t),
//                       heart: 0..1 heart highlight strength (default 1) }. Default on, k=1.
//   board(stage)        0 blank (old chalk smudges), 1 standing stick man + red vertical blood column heart->head,
//                       2 + same man lying with blue horizontal line, 3 + rocket sled on rail with speedlines.
//                       Fractional stage = the next drawing is revealed left->right (chalk "being drawn"). Default 0.
//   beam(k)             R2: volumetric ceiling-spot cone + spot light over the centrifuge (0 off, default 0 each frame)
//   lights(k)           0..1 dims the lab practicals (lamps, screens, arm lights) for the "Lichter dimmen" beat. Default 1.
//   labDoor(k)          0 closed .. 1 open (slides). Default 0.
export default function build(ctx) {
const core = ctx.core; const { THREE, V, M, hash, clamp, lerp } = core; const PI = Math.PI;
const origin = V(400, 0, 0); const group = new THREE.Group(); group.position.copy(origin); core.scene.add(group);
const G = group;
const noOL = (o) => { o.userData.noOutline = true; return o; };
const bx = (w, h, d, m, x, y, z, r = .02, p = G) => core.box(w, h, d, m, x, y, z, r, p);
const cy = (rt, rb, h, m, x, y, z, s = 20, p = G) => core.cyl(rt, rb, h, m, x, y, z, s, p);
const add = (m, p = G, sh = true) => core.add(m, p, sh);
const T = core.canvasTex;
const W = (x, y, z) => V(x, y, z).add(origin);
const glowM = (c, o = 1) => new THREE.SpriteMaterial({ map: core.glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: o });
const sprite = (c, s, x, y, z, o = 1, p = G) => { const sp = noOL(new THREE.Sprite(glowM(c, o))); sp.scale.set(s, s, 1); sp.position.set(x, y, z); p.add(sp); return sp; };
const emis = (c, k = 1.6) => { const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false }); m.color.multiplyScalar(k); m.userData.base = m.color.clone(); return m; };
const DIMMABLE = [];   // {mat, base} or {sprite, op}
const dimMat = (m) => { DIMMABLE.push({ m, c: m.color.clone() }); return m; };
const dimSpr = (s) => { DIMMABLE.push({ s, o: s.material.opacity }); return s; };

// ======================= ROOM =======================
const RX = 8, RZ0 = -6, RZ1 = 7, RH = 5.5;
const floorTex = T(512, 512, (g, w, h) => { g.fillStyle = '#16303a'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const hv = hash(r * 4 + c + 3); g.fillStyle = `rgb(${30 + hv * 10 | 0},${64 + hv * 12 | 0},${76 + hv * 12 | 0})`; g.fillRect(c * 128 + 3, r * 128 + 3, 122, 122);
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(c * 128 + 5, r * 128 + 5, 118, 4); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(c * 128 + 5, r * 128 + 116, 118, 5); }
  for (let i = 0; i < 400; i++) { g.fillStyle = hash(i) > .5 ? 'rgba(160,240,255,.03)' : 'rgba(0,0,0,.06)'; g.fillRect(hash(i + .2) * w, hash(i + .4) * h, 3, 3); } });
const floorM = new THREE.MeshStandardMaterial({ map: floorTex, roughness: .55, metalness: .1 });
{ const geo = new THREE.PlaneGeometry(RX * 2, RZ1 - RZ0); geo.rotateX(-PI / 2); geo.translate(0, 0, (RZ0 + RZ1) / 2);
  const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.4, -p.getZ(i) / 2.4);
  const f = new THREE.Mesh(geo, floorM); f.receiveShadow = true; G.add(f); }
const wallTex = (seed, wd) => T(Math.min(1024, wd * 64), 352, (g, w, h) => {           // 5.5 m high: panels + wainscot + hazard band
  const pp = w / wd; g.fillStyle = '#1f5560'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,10,20,.45)'); gr.addColorStop(.5, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += pp * 1.6) { g.fillStyle = 'rgba(0,20,30,.55)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(140,230,240,.10)'; g.fillRect(x + 3, 0, 2, h);
    for (let y = 24; y < h * .78; y += 44) { g.fillStyle = 'rgba(0,20,30,.4)'; g.beginPath(); g.arc(x + 9, y, 2.2, 0, PI * 2); g.fill(); g.beginPath(); g.arc(x + pp * 1.6 - 7, y, 2.2, 0, PI * 2); g.fill(); } }
  for (const y of [.33, .58]) { g.fillStyle = 'rgba(0,20,30,.45)'; g.fillRect(0, h * y, w, 3); g.fillStyle = 'rgba(140,230,240,.08)'; g.fillRect(0, h * y + 3, w, 2); }
  const wy = h * .8; g.fillStyle = '#163a44'; g.fillRect(0, wy, w, h - wy);
  for (let x = 0; x < w; x += pp * .5) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x, wy, 2, h - wy); }
  for (let x = -40; x < w + 40; x += 28) { g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(x, wy); g.lineTo(x + 14, wy); g.lineTo(x + 4, wy + 10); g.lineTo(x - 10, wy + 10); g.fill(); }
  g.fillStyle = '#1a1a22'; g.fillRect(0, wy + 10, w, 2);
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(hash(seed + i) * w, hash(seed + i + 9) * h * .7, 2 + hash(seed + i * 2) * 4, 20 + hash(seed + i * 3) * 60); } });
function wall(wd, x, z, ry, seed) { const m = new THREE.MeshStandardMaterial({ map: wallTex(seed, wd), roughness: .7 });
  const w = new THREE.Mesh(new THREE.PlaneGeometry(wd, RH), m); w.position.set(x, RH / 2, z); w.rotation.y = ry; w.receiveShadow = true; G.add(w); return w; }
wall(RX * 2, 0, RZ0, 0, 1); wall(RZ1 - RZ0, -RX, (RZ0 + RZ1) / 2, PI / 2, 2); wall(RZ1 - RZ0, RX, (RZ0 + RZ1) / 2, -PI / 2, 3); wall(RX * 2, 0, RZ1, PI, 4);
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(RX * 2, RZ1 - RZ0), M('#0e1c24', { roughness: .9 })); ceil.rotation.x = PI / 2; ceil.position.set(0, RH, (RZ0 + RZ1) / 2); G.add(ceil);
const beamM = M('#1a2a34', { roughness: .6 });
for (let z = RZ0 + 1.5; z < RZ1; z += 3) bx(RX * 2, .35, .3, beamM, 0, RH - .18, z, .03);
for (const x of [-4, 0, 4]) bx(.25, .25, RZ1 - RZ0, beamM, x, RH - .5, (RZ0 + RZ1) / 2, .03);
// baseboard trim + corner columns
const trimM = M('#0f2a32', { roughness: .5, metalness: .3 });
bx(RX * 2, .14, .08, trimM, 0, .07, RZ0 + .04, .01); bx(.08, .14, RZ1 - RZ0, trimM, -RX + .04, .07, (RZ0 + RZ1) / 2, .01); bx(.08, .14, RZ1 - RZ0, trimM, RX - .04, .07, (RZ0 + RZ1) / 2, .01);
for (const x of [-RX + .2, RX - .2]) bx(.4, RH, .4, M('#1a3c46'), x, RH / 2, RZ0 + .2, .03);
// ceiling pipes
const pipeM = M('#2c4c58', { roughness: .45, metalness: .3 }), pipeO = M('#c86a2a', { roughness: .5 });
function tube(pts, r, m, seg = 64) { const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)), false, 'catmullrom', .2); return add(new THREE.Mesh(new THREE.TubeGeometry(c, seg, r, 10), m)); }
tube([[-RX, 5.0, -5.6], [RX, 5.0, -5.6]], .12, pipeM, 8); tube([[-RX, 4.75, -5.75], [RX, 4.75, -5.75]], .07, pipeO, 8);
tube([[-7.7, 5.2, RZ1], [-7.7, 5.2, RZ0]], .14, pipeM, 8);
for (const x of [-6, -2, 2, 6]) { bx(.06, .3, .3, trimM, x, 4.9, -5.7, .01); }

// ======================= LIGHTS (practicals) =======================
const warmA = new THREE.PointLight('#ffa24a', 9, 9, 1.6); warmA.position.set(2.6, 3.6, -.4); G.add(warmA);
const warmB = new THREE.PointLight('#ffb468', 6, 8, 1.6); warmB.position.set(4.2, 3.7, -4.3); G.add(warmB);
const cyanL = new THREE.PointLight('#38e6ff', 7, 7, 1.6); cyanL.position.set(.4, 1.9, 1.6); G.add(cyanL);
const tealL = new THREE.PointLight('#22c8c0', 6, 9, 1.6); tealL.position.set(-3.2, 3.8, -1.6); G.add(tealL);
const PL = [[warmA, 9], [warmB, 6], [cyanL, 7], [tealL, 6]];
const lampShade = M('#24343e', { roughness: .4, metalness: .4 });
function hangLamp(x, z, y, col) {
  tube([[x, RH, z], [x, y + .35, z]], .012, M('#111'), 2);
  const sh = add(new THREE.Mesh(new THREE.CylinderGeometry(.12, .5, .4, 24, 1, true), lampShade)); sh.position.set(x, y + .2, z); sh.material.side = THREE.DoubleSide;
  cy(.12, .12, .08, lampShade, x, y + .42, z, 16);
  const b = core.sphere(.12, dimMat(emis(col, 2.2)), x, y + .02, z, G); b.castShadow = false;
  dimSpr(sprite(col, 1.4, x, y - .05, z, .85));
  const cone = noOL(new THREE.Mesh(new THREE.CylinderGeometry(.48, 1.6, 3.0, 24, 1, true), new THREE.MeshBasicMaterial({ map: coneTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: .22, toneMapped: false })));
  cone.position.set(x, y - 1.5, z); G.add(cone); dimSpr({ material: cone.material });
}
const coneTex = T(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
hangLamp(2.6, -.3, 3.3, '#ffb060'); hangLamp(4.2, -4.4, 3.6, '#ffc078'); hangLamp(-3.2, -1.6, 4.3, '#9ff4ff');

// ======================= CENTRIFUGE =======================
const CX = -3.2, CZ = -1.6, ARM_Y = 1.55, AR = 2.5;
const hazTex = T(1024, 64, (g, w, h) => { for (let x = -40; x < w + 40; x += 48) { g.fillStyle = '#f2c230'; g.fillRect(x, 0, 48, h); g.fillStyle = '#1c1c24'; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 24, 0); g.lineTo(x + 24 - 30, h); g.lineTo(x - 30, h); g.fill(); } });
const darkMetal = M('#26343e', { roughness: .45, metalness: .35 }), midMetal = M('#3c5562', { roughness: .4, metalness: .35 }), lightMetal = M('#9fb6c0', { roughness: .35, metalness: .4 });
cy(3.0, 3.05, .16, darkMetal, CX, .08, CZ, 64);
{ const ring = new THREE.Mesh(new THREE.RingGeometry(2.65, 2.95, 96, 1), new THREE.MeshStandardMaterial({ map: hazTex, roughness: .6, polygonOffset: true, polygonOffsetFactor: -2 }));
  const uv = ring.geometry.attributes.uv, p = ring.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); uv.setXY(i, (a / (2 * PI) + .5) * 18, Math.hypot(p.getX(i), p.getY(i)) > 2.8 ? 1 : 0); }
  ring.rotation.x = -PI / 2; ring.position.set(CX, .161, CZ); ring.receiveShadow = true; G.add(ring); }
const deckTex = T(256, 256, (g, w, h) => { g.fillStyle = '#2e4450'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(140,220,235,.12)'; g.lineWidth = 2;
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { g.save(); g.translate(i * 16 + 8, j * 16 + 8); g.rotate((i + j) % 2 ? .6 : -.6); g.strokeRect(-5, -1.5, 10, 3); g.restore(); } }, [6, 6]);
{ const d = new THREE.Mesh(new THREE.CircleGeometry(2.65, 64), new THREE.MeshStandardMaterial({ map: deckTex, roughness: .5, metalness: .3, polygonOffset: true, polygonOffsetFactor: -2 })); d.rotation.x = -PI / 2; d.position.set(CX, .161, CZ); d.receiveShadow = true; G.add(d); }
cy(1.0, 1.15, .7, midMetal, CX, .5, CZ, 32); cy(1.05, 1.05, .08, lightMetal, CX, .86, CZ, 32);
for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; bx(.12, .5, .2, darkMetal, CX + Math.cos(a) * 1.08, .45, CZ + Math.sin(a) * 1.08, .02).rotation.y = -a; }
cy(.4, .48, 1.0, lightMetal, CX, 1.35, CZ, 24);
const arm = new THREE.Group(); arm.position.set(CX, 0, CZ); G.add(arm);
cy(.62, .62, .42, midMetal, 0, ARM_Y, 0, 32, arm); cy(.3, .3, .62, darkMetal, 0, ARM_Y + .3, 0, 20, arm);
const armLightM = dimMat(emis('#40f0ff', 2.0));
for (const s of [1, -1]) { bx(AR - .5, .26, .34, midMetal, s * (AR / 2 + .1), ARM_Y, 0, .06, arm);
  bx(AR - .7, .05, .06, armLightM, s * (AR / 2 + .1), ARM_Y + .02, .18, .02, arm); bx(AR - .7, .05, .06, armLightM, s * (AR / 2 + .1), ARM_Y + .02, -.18, .02, arm);
  for (let k = 0; k < 3; k++) bx(.05, .3, .38, darkMetal, s * (.9 + k * .55), ARM_Y, 0, .01, arm); }
// counterweight
cy(.48, .48, .7, darkMetal, -AR, ARM_Y, 0, 24, arm); cy(.5, .5, .08, M('#f2c230'), -AR, ARM_Y + .3, 0, 24, arm); cy(.5, .5, .08, M('#f2c230'), -AR, ARM_Y - .3, 0, 24, arm);
// pod on gimbal yoke
const yoke = add(new THREE.Mesh(new THREE.TorusGeometry(.78, .06, 8, 24, PI), lightMetal), arm); yoke.position.set(AR + .1, ARM_Y, 0); yoke.rotation.set(0, PI / 2, PI / 2);
const pod = new THREE.Group(); pod.position.set(AR + .1, ARM_Y, 0); arm.add(pod);
const podShell = M('#f2f0ea', { roughness: .4 }), podOr = M('#ff7a2a', { roughness: .45 });
const shell = add(new THREE.Mesh(new THREE.CapsuleGeometry(.55, .55, 8, 24), podShell), pod); shell.rotation.z = PI / 2;
const band = add(new THREE.Mesh(new THREE.CylinderGeometry(.57, .57, .22, 32), podOr), pod); band.rotation.z = PI / 2;
const winM = new THREE.MeshStandardMaterial({ color: '#0d2b3a', roughness: .15, metalness: .5 });
const pw = add(new THREE.Mesh(new THREE.CircleGeometry(.3, 32), winM), pod); pw.position.set(.3, .1, .5); pw.rotation.y = .25;
const pwr = add(new THREE.Mesh(new THREE.TorusGeometry(.3, .035, 8, 32), lightMetal), pod); pwr.position.copy(pw.position); pwr.rotation.copy(pw.rotation);
const pw2 = add(new THREE.Mesh(new THREE.CircleGeometry(.3, 32), winM), pod); pw2.position.set(.3, .1, -.5); pw2.rotation.y = PI - .25;
const podLamp = core.sphere(.07, dimMat(emis('#ff3a3a', 2.4)), .55, .55, 0, pod); podLamp.castShadow = false;
const podGlow = dimSpr(sprite('#ff4040', .7, .55, .6, 0, .9, pod));
// motion blur disc (additive streak annulus) — appears with speed
const blurTex = T(512, 32, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.75, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,.9)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blurGeo = new THREE.RingGeometry(1.9, 3.15, 96, 1); { const uv = blurGeo.attributes.uv, p = blurGeo.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); uv.setXY(i, ((a / (2 * PI)) % 1 + 1) % 1, .5); } }
const blur = noOL(new THREE.Mesh(blurGeo, new THREE.MeshBasicMaterial({ map: blurTex, color: '#cfefff', transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0, toneMapped: false })));
blur.rotation.x = -PI / 2; blur.position.set(0, ARM_Y, 0); const blurG = new THREE.Group(); blurG.add(blur); arm.add(blurG);
// R3: speed smear: onion-skin ghosts of pod, counterweight and arm trail behind the motion; fade in with speed
const ghosts = [1, 2, 3, 4].map(k => { const gg = new THREE.Group(); arm.add(gg);
  const gm = new THREE.MeshBasicMaterial({ color: '#bfe4f2', transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const a = noOL(new THREE.Mesh(shell.geometry, gm)); a.position.set(AR + .1, ARM_Y, 0); a.rotation.z = PI / 2; a.scale.set(.96, 1.02, .9); gg.add(a);
  const gd = gm.clone(); gd.color.set('#34505c');   // dark smear for the dark counterweight/arm, so they are not washed out
  const c = noOL(new THREE.Mesh(new THREE.CylinderGeometry(.48, .48, .7, 16), gd)); c.position.set(-AR, ARM_Y, 0); gg.add(c);
  for (const sg of [1, -1]) { const b = noOL(new THREE.Mesh(new THREE.BoxGeometry(AR - .5, .2, .3), gd)); b.position.set(sg * (AR / 2 + .1), ARM_Y, 0); gg.add(b); }
  gg.userData = { k, m: gm, d: gd }; return gg; });
// safety rail ring with entry gap (front)
const ringM = M('#f2c230', { roughness: .5 });
{ const pts = []; for (let i = 0; i <= 40; i++) { const a = PI * .62 + i / 40 * PI * 1.76; pts.push(V(CX + Math.cos(a) * 3.35, .95, CZ + Math.sin(a) * 3.35)); }
  const c = new THREE.CatmullRomCurve3(pts); add(new THREE.Mesh(new THREE.TubeGeometry(c, 120, .04, 8), ringM));
  const c2 = new THREE.CatmullRomCurve3(pts.map(p => V(p.x, .5, p.z))); add(new THREE.Mesh(new THREE.TubeGeometry(c2, 120, .025, 6), ringM));
  for (let i = 0; i <= 40; i += 4) cy(.035, .035, .95, darkMetal, pts[i].x, .475, pts[i].z, 8); }
// overhead hood + cables
cy(1.1, .7, .5, darkMetal, CX, 4.75, CZ, 32);
const hoodRing = add(new THREE.Mesh(new THREE.TorusGeometry(1.0, .05, 8, 48), dimMat(emis('#40f0ff', 1.8))), G, false); hoodRing.rotation.x = PI / 2; hoodRing.position.set(CX, 4.48, CZ);
for (const dx of [-.6, 0, .6]) tube([[CX + dx, 5.0, CZ - .3], [CX + dx * 1.5, 5.3, CZ - 2.5], [CX + dx * 2, 5.45, -5.9]], .05, M('#151a20'), 24);

// ======================= CONTROL DESK + DIAL =======================
const DSK = { x: 2.6, z: -1.1, w: 2.6 };
const deskM = M('#2a3c48', { roughness: .45, metalness: .25 }), deskTop = M('#3e5866', { roughness: .4, metalness: .25 });
bx(DSK.w, .82, .9, deskM, DSK.x, .41, DSK.z, .05);
const slope = bx(DSK.w, .08, .62, deskTop, DSK.x, .95, DSK.z + .12, .03); slope.rotation.x = .45;
bx(DSK.w, 1.15, .14, deskM, DSK.x, 1.48, DSK.z - .4, .05);                    // upright panel
bx(DSK.w + .1, .08, .22, deskTop, DSK.x, 2.08, DSK.z - .38, .03);
// buttons + sliders on the slope
const btnCols = ['#ff4040', '#ffd23f', '#40f0ff', '#5cff7a'];
const slopeG = new THREE.Group(); slopeG.position.set(DSK.x, .95, DSK.z + .12); slopeG.rotation.x = .45; G.add(slopeG);
for (let i = 0; i < 8; i++) { const b = cy(.045, .05, .05, dimMat(emis(btnCols[i % 4], 1.3)), -.9 + i * .18 + (i > 3 ? .5 : 0), .06, -.12, 14, slopeG); b.castShadow = false; }
for (let i = 0; i < 4; i++) { bx(.04, .02, .36, M('#0d1418'), .35 + i * .16, .045, .05, .005, slopeG); bx(.08, .06, .06, lightMetal, .35 + i * .16, .07, -.08 + hash(i + 7) * .26, .01, slopeG); }
// big dial (on the upright panel, faces +z)
const DIAL = V(DSK.x - .7, 1.45, DSK.z - .32), DR = .42;
const dialFaceTex = T(512, 512, (g, w, h) => {
  const c = w / 2; g.fillStyle = '#e9edf0'; g.beginPath(); g.arc(c, c, c, 0, PI * 2); g.fill();
  const gr = g.createRadialGradient(c, c * .8, 10, c, c, c); gr.addColorStop(0, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(120,150,170,.35)'); g.fillStyle = gr; g.beginPath(); g.arc(c, c, c, 0, PI * 2); g.fill();
  const A = (v) => (135 + v * 27) * PI / 180;
  // coloured band 0..10 green -> yellow -> red
  for (let i = 0; i < 100; i++) { const v0 = i / 10, v1 = (i + 1) / 10 + .01, k = i / 100;
    g.strokeStyle = k < .5 ? `rgb(${80 + k * 2 * 175 | 0},210,90)` : `rgb(255,${210 - (k - .5) * 2 * 180 | 0},60)`; g.lineWidth = 34; g.beginPath(); g.arc(c, c, c * .8, A(v0), A(v1)); g.stroke(); }
  g.strokeStyle = '#1a1e26'; g.lineWidth = 4; g.beginPath(); g.arc(c, c, c * .8 + 17, A(0), A(10)); g.stroke(); g.beginPath(); g.arc(c, c, c * .8 - 17, A(0), A(10)); g.stroke();
  for (let i = 0; i <= 50; i++) { const a = A(i / 5), big = i % 5 === 0, r0 = c * (big ? .6 : .66), r1 = c * .72;
    g.strokeStyle = '#1a1e26'; g.lineWidth = big ? 8 : 3; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1); g.stroke(); }
  g.fillStyle = '#1a1e26'; g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i <= 10; i++) { const a = A(i), r = c * .47; if (i === 10) g.fillStyle = '#d0242a'; g.fillText(String(i), c + Math.cos(a) * r, c + Math.sin(a) * r + 2); }
  g.strokeStyle = '#1a1e26'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 5, 0, PI * 2); g.stroke(); });
const dialG = new THREE.Group(); dialG.position.copy(DIAL); G.add(dialG);
const bezel = add(new THREE.Mesh(new THREE.TorusGeometry(DR + .02, .045, 12, 64), lightMetal), dialG); bezel.position.z = .035;
const face = add(new THREE.Mesh(new THREE.CircleGeometry(DR, 64), new THREE.MeshStandardMaterial({ map: dialFaceTex, roughness: .5 })), dialG); face.position.z = .032;
const backPlate = cy(DR + .08, DR + .08, .06, darkMetal, 0, 0, -.01, 48, dialG); backPlate.rotation.x = PI / 2;
const knob = new THREE.Group(); knob.position.z = .04; dialG.add(knob);
const kb = cy(.13, .15, .1, M('#1e2a34', { roughness: .4 }), 0, 0, .05, 24, knob); kb.rotation.x = PI / 2;
for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; const r = bx(.03, .03, .1, M('#3a4a58'), Math.cos(a) * .14, Math.sin(a) * .14, .05, .01, knob); r.rotation.z = a; }
const needle = bx(DR * .78, .045, .025, M('#d0242a', { roughness: .4 }), DR * .39, 0, .11, .01, knob);
const tip = new THREE.Mesh(new THREE.ConeGeometry(.035, .1, 4), M('#d0242a')); tip.rotation.z = -PI / 2; tip.position.set(DR * .8, 0, .11); add(tip, knob);
const cap = core.sphere(.06, lightMetal, 0, 0, .12, knob); cap.scale.z = .5;
// digital readout + 10-lamp bar
const readCanvas = document.createElement('canvas'); readCanvas.width = 256; readCanvas.height = 128;
const readTex = new THREE.CanvasTexture(readCanvas); readTex.colorSpace = THREE.SRGBColorSpace;
const readM = new THREE.MeshBasicMaterial({ map: readTex, toneMapped: false }); readM.color.setScalar(1.6); dimMat(readM);
bx(.62, .34, .06, darkMetal, DSK.x + .25, 1.72, DSK.z - .33, .02);
const read = noOL(new THREE.Mesh(new THREE.PlaneGeometry(.54, .27), readM)); read.position.set(DSK.x + .25, 1.72, DSK.z - .295); G.add(read);
const barM = [];
for (let i = 0; i < 10; i++) { const k = i / 9, col = new THREE.Color().setHSL(.33 - k * .33, 1, .5); const m = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.7), toneMapped: false }); m.userData.on = col.clone().multiplyScalar(1.7); m.userData.off = col.clone().multiplyScalar(.12);
  const l = bx(.09, .09, .03, m, DSK.x + .02 + i * .1, 1.3, DSK.z - .32, .01); l.castShadow = false; barM.push(m); }
bx(1.08, .16, .03, M('#0c1216'), DSK.x + .47, 1.3, DSK.z - .335, .01);
// small oscilloscope screens on the panel
const scopeTex = T(256, 160, (g, w, h) => { g.fillStyle = '#04161a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,255,200,.18)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#4dffb0'; g.lineWidth = 4; g.beginPath(); for (let x = 0; x <= w; x += 2) g.lineTo(x, h / 2 + Math.sin(x / 14) * 30 * Math.sin(x / 70)); g.stroke(); }, [1, 1]);
const scM = new THREE.MeshBasicMaterial({ map: scopeTex, toneMapped: false }); scM.color.setScalar(1.4); dimMat(scM);
{ const s = noOL(new THREE.Mesh(new THREE.PlaneGeometry(.5, .3), scM)); s.position.set(DSK.x + .95, 1.72, DSK.z - .325); G.add(s); bx(.58, .38, .04, darkMetal, DSK.x + .95, 1.72, DSK.z - .35, .02); }
// stool + mug + clipboard on the desk
cy(.25, .25, .06, M('#c86a2a'), DSK.x + .9, .62, DSK.z + .75, 24); cy(.03, .03, .6, darkMetal, DSK.x + .9, .3, DSK.z + .75, 8); cy(.25, .3, .04, darkMetal, DSK.x + .9, .02, DSK.z + .75, 16);
cy(.05, .045, .11, M('#f2f0ea'), DSK.x + 1.15, 1.0, DSK.z + .02, 16);

// ======================= HOLOGRAM TABLE =======================
const HX = .4, HZ = 1.6, HTOP = .97;
cy(.38, .62, .75, deskM, HX, .375, HZ, 32); cy(.66, .66, .06, darkMetal, HX, .03, HZ, 32);
cy(.85, .8, .14, midMetal, HX, .82, HZ, 48);
const holoDiscTex = T(256, 256, (g, w, h) => { g.fillStyle = '#062830'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,240,255,.6)'; g.lineWidth = 2;
  for (let r = 20; r < 128; r += 18) { g.beginPath(); g.arc(128, 128, r, 0, PI * 2); g.stroke(); } for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 20, 128 + Math.sin(a) * 20); g.lineTo(128 + Math.cos(a) * 126, 128 + Math.sin(a) * 126); g.stroke(); } });
const holoDiscM = new THREE.MeshBasicMaterial({ map: holoDiscTex, toneMapped: false }); holoDiscM.color.setScalar(1.3); dimMat(holoDiscM);
{ const d = noOL(new THREE.Mesh(new THREE.CircleGeometry(.74, 48), holoDiscM)); d.rotation.x = -PI / 2; d.position.set(HX, .895, HZ); G.add(d); }
const holoRimM = dimMat(emis('#40f0ff', 2.0));
{ const r = add(new THREE.Mesh(new THREE.TorusGeometry(.8, .025, 8, 64), holoRimM), G, false); r.rotation.x = PI / 2; r.position.set(HX, .9, HZ); }
const lens = core.sphere(.07, dimMat(emis('#bff8ff', 2.2)), HX, .9, HZ, G); lens.castShadow = false;
// hologram: body silhouette (cylindrical billboard), heart, cone, scan rings
const HH = 1.5, HW = .75;
const holoTex = T(256, 512, (g, w, h) => {
  const body = () => { g.beginPath(); g.ellipse(128, 112, 74, 80, 0, 0, PI * 2);                  // bean head
    g.roundRect(78, 196, 100, 150, 30); g.roundRect(46, 206, 30, 130, 14); g.roundRect(180, 206, 30, 130, 14);  // torso + arms
    g.roundRect(86, 330, 36, 160, 14); g.roundRect(134, 330, 36, 160, 14); };
  g.fillStyle = 'rgba(60,220,255,.22)'; body(); g.fill();
  g.save(); body(); g.clip(); for (let y = 0; y < h; y += 6) { g.fillStyle = 'rgba(150,250,255,.14)'; g.fillRect(0, y, w, 2); }
  g.strokeStyle = 'rgba(160,250,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 196); g.lineTo(128, 330); g.stroke();       // spine
  for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(128, 222 + i * 16, 36 - i * 2, 8, 0, PI * .05, PI * .95); g.stroke(); }         // ribs
  g.beginPath(); g.moveTo(128, 255); g.bezierCurveTo(120, 200, 120, 190, 128, 150); g.strokeStyle = 'rgba(255,90,110,.55)'; g.lineWidth = 5; g.stroke();   // artery up to head
  g.restore();
  g.strokeStyle = 'rgba(140,250,255,1)'; g.lineWidth = 5; body(); g.stroke();
  g.strokeStyle = 'rgba(140,250,255,.35)'; g.lineWidth = 14; body(); g.stroke();
  // heart (red)
  const hx = 140, hy = 255; g.fillStyle = '#ff2a40'; g.beginPath(); g.moveTo(hx, hy + 18); g.bezierCurveTo(hx - 30, hy - 2, hx - 16, hy - 24, hx, hy - 10); g.bezierCurveTo(hx + 16, hy - 24, hx + 30, hy - 2, hx, hy + 18); g.fill();
  g.strokeStyle = '#ffd0d8'; g.lineWidth = 3; g.stroke(); });
const holoM = new THREE.MeshBasicMaterial({ map: holoTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
holoM.color.setScalar(1.5);
const holoGeo = new THREE.PlaneGeometry(HW, HH); holoGeo.translate(0, HH / 2, 0);
const holo3 = noOL(new THREE.Mesh(holoGeo, holoM)); holo3.position.set(HX, HTOP + .12, HZ); holo3.castShadow = false; holo3.frustumCulled = false; G.add(holo3);
const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _y = new THREE.Vector3(0, 1, 0);
let holoK = 1, holoFlick = 1;
holo3.onBeforeRender = (r, s, camera) => { holo3.getWorldPosition(_p); const yaw = Math.atan2(camera.position.x - _p.x, camera.position.z - _p.z);
  _q.setFromAxisAngle(_y, yaw); _s.set(lerp(.6, 1, holoK), holoK, 1); holo3.matrixWorld.compose(_p, _q, _s);
  holo3.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse, holo3.matrixWorld); holo3.normalMatrix.getNormalMatrix(holo3.modelViewMatrix); };
const heartGlow = sprite('#ff2840', .45, HX, HTOP + .12 + (512 - 255) / 512 * HH, HZ, .9);
const holoCone = noOL(new THREE.Mesh(new THREE.CylinderGeometry(.62, .1, 1.75, 32, 1, true), new THREE.MeshBasicMaterial({ map: T(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,.8)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  color: '#40e8ff', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
holoCone.position.set(HX, .9 + .875, HZ); G.add(holoCone);
// R2: volumetric beam from a ceiling spot over the centrifuge (additive cone, off by default) — beam(k)
const beamCone = noOL(new THREE.Mesh(new THREE.CylinderGeometry(.3, 3.1, 5.3, 40, 1, true), new THREE.MeshBasicMaterial({ map: T(8, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.6, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }),
  color: '#9fe6ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })));
beamCone.position.set(CX, 5.5 - 2.65, CZ); beamCone.castShadow = false; beamCone.renderOrder = 5; G.add(beamCone);
const beamLamp = noOL(new THREE.Mesh(new THREE.CylinderGeometry(.32, .42, .25, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#dff8ff').multiplyScalar(2.2), toneMapped: false })));
beamLamp.position.set(CX, 5.38, CZ); G.add(beamLamp); beamLamp.visible = false;
const beamL = new THREE.SpotLight('#bfefff', 0, 12, .55, .5, 1.2); beamL.position.set(CX, 5.3, CZ); beamL.target.position.set(CX, 0, CZ); G.add(beamL, beamL.target);
function beam(k = 1) { beamCone.visible = beamLamp.visible = k > 0; beamCone.material.opacity = .16 * k; beamL.intensity = 40 * k; }
const scanRings = [0, 1].map(() => { const r = noOL(new THREE.Mesh(new THREE.TorusGeometry(.42, .012, 6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7ff6ff').multiplyScalar(1.8), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
  r.rotation.x = PI / 2; r.position.set(HX, 1.2, HZ); G.add(r); return r; });

// ======================= CHALKBOARD =======================
const BX = 4.2, BY = 2.25, BZ = RZ0 + .08, BW = 3.4, BH = 1.9;
const frameM = M('#8a5a34', { roughness: .7 });
bx(BW + .22, .14, .12, frameM, BX, BY + BH / 2 + .05, BZ + .02, .02); bx(BW + .22, .14, .12, frameM, BX, BY - BH / 2 - .05, BZ + .02, .02);
bx(.14, BH + .2, .12, frameM, BX - BW / 2 - .05, BY, BZ + .02, .02); bx(.14, BH + .2, .12, frameM, BX + BW / 2 + .05, BY, BZ + .02, .02);
bx(BW, .05, .16, frameM, BX, BY - BH / 2 - .1, BZ + .12, .01);
for (const [dx, c] of [[-.9, '#ffffff'], [-.7, '#ff6a6a'], [-.55, '#7ac8ff']]) { const ch = cy(.012, .012, .09, M(c), BX + dx, BY - BH / 2 - .06, BZ + .14, 8); ch.rotation.z = PI / 2; }
bx(.22, .06, .08, M('#3a2a20'), BX + 1.1, BY - BH / 2 - .045, BZ + .13, .01); bx(.22, .03, .085, M('#e8e0d0'), BX + 1.1, BY - BH / 2 - .085, BZ + .13, .005);
const bCanvas = document.createElement('canvas'); bCanvas.width = 1024; bCanvas.height = 572;
const bTex = new THREE.CanvasTexture(bCanvas); bTex.colorSpace = THREE.SRGBColorSpace; bTex.anisotropy = 8;
const boardMesh = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), new THREE.MeshStandardMaterial({ map: bTex, roughness: .95, emissive: '#ffffff', emissiveMap: bTex, emissiveIntensity: .12 })); boardMesh.position.set(BX, BY, BZ); boardMesh.receiveShadow = true; G.add(boardMesh);
const bg = bCanvas.getContext('2d');
let seedN = 0;
// R2 stroke-by-stroke reveal: CB.limit = number of strokes to draw (fraction = partial last stroke), CB.dry = count only
const CB = { limit: Infinity, n: 0, dry: false, pen: null };
function chalk(pts, col, lw, closed = false) {            // rough chalk stroke: 3 jittered passes
  const left = CB.limit - CB.n; CB.n++; if (CB.dry || left <= 0) return;
  if (closed) pts = pts.concat([pts[0]]), closed = false;
  if (left < 1) { const P = []; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); P.push(L); }
    const tot = P.reduce((a, b) => a + b, 0) || 1; let want = tot * left; const out = [pts[0]];
    for (let i = 1; i < pts.length && want > 0; i++) { const L = P[i - 1]; if (L <= want) { out.push(pts[i]); want -= L; } else { const k = want / L; out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k]); want = 0; } }
    pts = out; CB.pen = pts[pts.length - 1]; if (pts.length < 2) return; }
  for (let pass = 0; pass < 3; pass++) { bg.strokeStyle = col; bg.globalAlpha = pass === 0 ? 1 : .5; bg.lineWidth = lw * 1.6 * (pass === 0 ? 1 : .55);   /* R1: thicker, brighter chalk */ bg.lineCap = 'round'; bg.lineJoin = 'round'; bg.beginPath();
    pts.forEach(([x, y], i) => { const j = (hash(seedN++ * .37) - .5) * lw * .35; i ? bg.lineTo(x + j, y - j) : bg.moveTo(x + j, y + j); }); if (closed) bg.closePath(); bg.stroke(); }
  bg.globalAlpha = 1; }
const circ = (cx, cy2, r, n = 24) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.cos(i / n * PI * 2) * r, cy2 + Math.sin(i / n * PI * 2) * r]);
const heartPts = (x, y, s) => { const p = []; for (let i = 0; i <= 24; i++) { const t2 = i / 24 * PI * 2; p.push([x + s * 16 * Math.pow(Math.sin(t2), 3), y - s * (13 * Math.cos(t2) - 5 * Math.cos(2 * t2) - 2 * Math.cos(3 * t2) - Math.cos(4 * t2))]); } return p; };
const WH = '#f2f2ea', RED = '#ff5a5a', BLUE = '#6ac4ff', ORA = '#ffb050';
const fillHeart = (x, y, sc) => { if (CB.dry || CB.limit - CB.n < 1) { chalk(heartPts(x, y, sc), RED, 4, true); return; } bg.fillStyle = RED; bg.globalAlpha = .9; bg.beginPath(); heartPts(x, y, sc).forEach(([px, py], i) => i ? bg.lineTo(px, py) : bg.moveTo(px, py)); bg.fill(); bg.globalAlpha = 1; chalk(heartPts(x, y, sc), RED, 4, true); };
const DRAW = [
  () => { // 1: standing stick man, red vertical blood column heart -> head with up arrow
    chalk(circ(170, 130, 44), WH, 7, true); chalk([[170, 174], [170, 350]], WH, 7); chalk([[170, 350], [128, 470]], WH, 7); chalk([[170, 350], [212, 470]], WH, 7);
    chalk([[170, 220], [110, 300]], WH, 7); chalk([[170, 220], [230, 300]], WH, 7); chalk([[80, 478], [270, 478]], WH, 5);
    fillHeart(200, 262, 1.4); chalk([[200, 246], [200, 108]], RED, 14); chalk([[182, 130], [200, 96], [218, 130]], RED, 9); },
  () => { // 2: same man lying, blue horizontal line heart -> head
    chalk(circ(360, 400, 44), WH, 7, true); chalk([[404, 400], [560, 400]], WH, 7); chalk([[560, 400], [660, 374]], WH, 7); chalk([[560, 400], [660, 426]], WH, 7);
    chalk([[440, 400], [505, 356]], WH, 7); chalk([[440, 400], [505, 444]], WH, 7); chalk([[310, 456], [690, 456]], WH, 5);
    fillHeart(470, 388, 1.4); chalk([[470, 340], [344, 340]], BLUE, 12); chalk([[366, 324], [336, 340], [366, 356]], BLUE, 8); },
  () => { // 3: rocket sled on rail with speedlines
    chalk([[740, 540], [1005, 540]], WH, 6); chalk([[740, 552], [1005, 552]], WH, 4); for (let x = 752; x < 1000; x += 26) chalk([[x, 540], [x - 8, 560]], WH, 4);
    chalk([[880, 536], [880, 470], [960, 470], [995, 500], [995, 536], [880, 536]], WH, 6, true);
    chalk(circ(940, 450, 16, 14), WH, 5, true); chalk([[935, 468], [910, 500], [890, 500]], WH, 5); chalk([[922, 484], [952, 496]], WH, 5);
    chalk([[880, 490], [845, 480], [828, 503], [845, 526], [880, 516]], ORA, 7, true); chalk([[845, 495], [833, 503], [845, 512]], ORA, 5);
    for (const [y, l] of [[462, 60], [492, 80], [522, 55]]) chalk([[815 - l, y], [815, y]], WH, 4);
    chalk([[880, 452], [850, 446]], WH, 3); },
];
function smudges() { bg.fillStyle = '#21423a'; bg.fillRect(0, 0, 1024, 572);
  const gr = bg.createRadialGradient(512, 200, 50, 512, 286, 700); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); bg.fillStyle = gr; bg.fillRect(0, 0, 1024, 572);
  for (let i = 0; i < 14; i++) { bg.fillStyle = 'rgba(230,240,230,.045)'; bg.beginPath(); bg.ellipse(hash(i + 301) * 1024, hash(i + 302) * 572, 80 + hash(i + 303) * 160, 20 + hash(i + 304) * 40, (hash(i + 305) - .5) * .5, 0, PI * 2); bg.fill(); }
  for (let i = 0; i < 500; i++) { bg.fillStyle = 'rgba(255,255,255,.035)'; bg.fillRect(hash(i + 900) * 1024, hash(i + 901) * 572, 2, 2); } }
const REVEAL = [[60, 290], [300, 700], [720, 1010]];   // x-range of each drawing (for left->right reveal)
let boardKey = null;
function board(stage) { const s = clamp(stage, 0, 3), q = Math.round(s * 24) / 24; if (q === boardKey) return; boardKey = q; seedN = 0;
  smudges(); const full = Math.floor(q + 1e-6), fr = q - full;
  for (let i = 0; i < full; i++) DRAW[i]();
  if (fr > 1e-3 && full < 3) {   // R2: strokes appear one after another (partial last stroke) + a puff of chalk dust at the pen
    CB.dry = true; CB.n = 0; CB.limit = Infinity; DRAW[full](); const tot = CB.n; CB.dry = false; CB.n = 0; CB.limit = fr * tot; CB.pen = null; const sv = seedN;
    DRAW[full](); CB.limit = Infinity; seedN = sv;
    if (CB.pen && fr < .999) { const [px, py] = CB.pen; for (let i = 0; i < 18; i++) { const a = hash(i * 3.3 + q * 97) * PI * 2, r = 4 + 22 * hash(i * 5.1 + q * 31);
      bg.fillStyle = `rgba(240,245,235,${.18 + .25 * hash(i + q * 13)})`; bg.beginPath(); bg.arc(px + Math.cos(a) * r, py + Math.sin(a) * r * .7 + 6, 1.5 + 2.5 * hash(i * 7.7 + q), 0, PI * 2); bg.fill(); } } }
  bTex.needsUpdate = true; }
board(0);

// ======================= BACK WALL: SHELVES, SCREENS =======================
const shelfM = M('#3a2c26', { roughness: .7 }), shelfMetal = M('#2c3c46', { roughness: .5, metalness: .3 });
const SHX = -4.6;
for (const y of [.9, 1.65, 2.4, 3.15]) bx(3.0, .06, .5, shelfM, SHX, y, RZ0 + .28, .01);
for (const dx of [-1.48, 1.48]) bx(.06, 3.25, .5, shelfMetal, SHX + dx, 1.63, RZ0 + .28, .01);
const glassM = new THREE.MeshStandardMaterial({ color: '#cfefff', roughness: .1, metalness: 0, transparent: true, opacity: .32, depthWrite: false });
const liqCols = ['#40ff9a', '#ff4fd8', '#ffb040', '#40d8ff', '#b070ff', '#ff5050'];
function flask(x, y, z, s, kind, col) {
  const prof = kind === 0 ? [[0, 0], [.16, 0], [.17, .02], [.06, .22], [.05, .32], [.055, .34]] : kind === 1 ? [[0, 0], [.09, 0], [.1, .02], [.1, .3], [.11, .32]] : [[0, 0], [.04, 0], [.13, .06], [.15, .14], [.1, .22], [.04, .26], [.04, .36], [.05, .37]];
  const pts = prof.map(([r, h]) => new THREE.Vector2(r * s, h * s));
  const gl = noOL(new THREE.Mesh(new THREE.LatheGeometry(pts, 24), glassM)); gl.position.set(x, y, z); gl.renderOrder = 2; G.add(gl);
  const lp = prof.filter(([, h]) => h < .16).map(([r, h]) => new THREE.Vector2(Math.max(0, r - .012) * s, h * s)); lp.push(new THREE.Vector2(0, lp[lp.length - 1].y));
  const lm = dimMat(emis(col, 1.25)); const liq = new THREE.Mesh(new THREE.LatheGeometry(lp, 20), lm); liq.position.set(x, y + .004, z); G.add(liq);
  const ol = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), new THREE.MeshBasicMaterial({ color: '#0a1418', side: THREE.BackSide })); ol.scale.set(1.04, 1.01, 1.04); ol.position.set(x, y, z); G.add(ol);
  return liq;
}
for (const [y, n] of [[.93, 6], [1.68, 5], [2.43, 6], [3.18, 4]]) for (let i = 0; i < n; i++) { const h = hash(y * 10 + i * 3.3);
  if (h > .8) { bx(.36, .26, .3, M(['#c86a2a', '#3a6a8a', '#e8e0d0'][i % 3]), SHX - 1.2 + i * 2.4 / (n - 1), y + .16, RZ0 + .3, .02); continue; }
  flask(SHX - 1.2 + i * 2.4 / (n - 1), y + .03, RZ0 + .3, .9 + h * .5, i % 3, liqCols[(i + Math.round(y * 3)) % liqCols.length]); }
dimSpr(sprite('#40ff9a', .9, SHX - .6, 1.1, RZ0 + .5, .35)); dimSpr(sprite('#ff4fd8', .9, SHX + .7, 2.6, RZ0 + .5, .35));
// big screen wall (3 monitors) between shelf and board
function screenTex(kind) { return T(512, 320, (g, w, h) => { g.fillStyle = '#031418'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(60,220,255,.12)'; g.lineWidth = 1; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  if (kind === 0) { g.strokeStyle = '#ff4a5a'; g.lineWidth = 5; g.beginPath(); for (let x = 0; x <= w; x += 2) { const k = (x % 128) / 128; let y = h * .55; if (k > .4 && k < .45) y -= (k - .4) * 20 * h * .35; else if (k >= .45 && k < .5) y += (k - .45) * 20 * h * .5 - h * .35 * .1; else if (k >= .5 && k < .53) y += h * .12 * (1 - (k - .5) / .03); g.lineTo(x, y); } g.stroke(); }
  if (kind === 1) { for (let i = 0; i < 12; i++) { const bh = (.2 + hash(i + 77) * .7) * h * .8; g.fillStyle = i > 8 ? '#ff6a4a' : '#40e8ff'; g.fillRect(20 + i * 40, h - 20 - bh, 26, bh); } }
  if (kind === 2) { g.strokeStyle = '#40ffb0'; g.lineWidth = 3; for (let r = 30; r < 150; r += 30) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, PI * 2); g.stroke(); }
    g.fillStyle = 'rgba(64,255,176,.35)'; g.beginPath(); g.moveTo(w / 2, h / 2); g.arc(w / 2, h / 2, 150, -.9, -.3); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(w / 2 + 70, h / 2 - 40, 8, 0, PI * 2); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,.04)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1); }); }
const scrTex = [screenTex(0), screenTex(1), screenTex(2)];
scrTex[0].repeat.set(1, 1);
const scrM = scrTex.map(t => { const m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); m.color.setScalar(1.35); return dimMat(m); });
for (const [i, x, y, w, h] of [[0, .3, 2.9, 2.0, 1.2], [1, -.95, 1.55, 1.1, .7], [2, 1.35, 1.55, 1.1, .7]]) {
  bx(w + .16, h + .16, .14, M('#121a20', { roughness: .4 }), x, y, RZ0 + .08, .03);
  const s = noOL(new THREE.Mesh(new THREE.PlaneGeometry(w, h), scrM[i])); s.position.set(x, y, RZ0 + .16); G.add(s); }
bx(.1, .8, .1, shelfMetal, .3, 1.95, RZ0 + .1, .01);
dimSpr(sprite('#40c8ff', 3.2, .3, 2.9, RZ0 + .4, .22));
// floor cabinets / tanks on the left wall
const tankM = M('#2e6a78', { roughness: .4, metalness: .3 });
for (const [z, r, h] of [[2.8, .55, 2.6], [4.2, .45, 2.0]]) { cy(r, r, h, tankM, -RX + .75, h / 2, z, 24); core.sphere(r, tankM, -RX + .75, h, z, G).scale.y = .4;
  cy(r + .03, r + .03, .1, M('#f2c230'), -RX + .75, h * .7, z, 24); const gg = cy(.14, .14, .05, M('#e8eef0'), -RX + .75 + r * .7, h * .5, z + r * .7, 20); gg.rotation.set(PI / 2, 0, -PI / 4); }
bx(.5, 1.2, .9, M('#3a4a54', { roughness: .5 }), -RX + .3, 2.0, 0.6, .03);
for (let i = 0; i < 3; i++) { const l = cy(.04, .04, .03, dimMat(emis(['#5cff7a', '#ffd23f', '#ff4040'][i], 1.6)), -RX + .56, 2.3 - i * .15, .6, 10); l.rotation.z = PI / 2; l.castShadow = false; }
tube([[-RX + .3, 2.6, .6], [-RX + .3, 4.4, .6], [-RX + .3, 5.4, .2]], .05, M('#151a20'), 12);
// lab bench (right side, near the board) with flasks + microscope-ish
bx(2.2, .06, .8, M('#d8d4cc', { roughness: .6 }), 6.4, .95, -3.6, .02); bx(2.1, .9, .72, M('#2a4a56'), 6.4, .46, -3.6, .03);
flask(5.7, .98, -3.5, 1.4, 0, '#40ff9a'); flask(6.1, .98, -3.8, 1.1, 2, '#ff4fd8'); flask(6.5, .98, -3.4, 1.2, 1, '#40d8ff');
for (let i = 0; i < 5; i++) { cy(.025, .025, .22, glassM, 6.8 + i * .07, 1.1, -3.75, 10); } bx(.42, .06, .12, M('#3a2c26'), 6.94, 1.02, -3.75, .01);
dimSpr(sprite('#40ff9a', .7, 5.7, 1.1, -3.5, .5));
// right wall: door (zedEntry)
const DRZ = 2.6, doorFrameM = M('#1a2a34', { roughness: .4, metalness: .3 });
bx(.2, 2.7, .2, doorFrameM, RX - .1, 1.35, DRZ - .8, .02); bx(.2, 2.7, .2, doorFrameM, RX - .1, 1.35, DRZ + .8, .02); bx(.2, .25, 1.8, doorFrameM, RX - .1, 2.75, DRZ, .02);
const hazStrip = new THREE.MeshStandardMaterial({ map: hazTex.clone(), roughness: .6 }); hazStrip.map.repeat.set(1.5, 1); hazStrip.map.needsUpdate = true;
bx(.04, .12, 1.6, hazStrip, RX - .19, 2.6, DRZ, .005);
const ldoor = new THREE.Group(); G.add(ldoor);
const doorPanelM = M('#3c5562', { roughness: .45, metalness: .3 });
bx(.08, 2.45, 1.4, doorPanelM, RX - .06, 1.225, DRZ, .03, ldoor);
const port = add(new THREE.Mesh(new THREE.CircleGeometry(.2, 24), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })), ldoor, false); port.position.set(RX - .11, 1.7, DRZ); port.rotation.y = -PI / 2;
const portR = add(new THREE.Mesh(new THREE.TorusGeometry(.2, .03, 8, 24), lightMetal), ldoor); portR.position.copy(port.position); portR.rotation.y = -PI / 2;
const exitL = core.sphere(.08, dimMat(emis('#ff4040', 2.0)), RX - .15, 3.0, DRZ, G); exitL.castShadow = false; dimSpr(sprite('#ff4040', .8, RX - .3, 3.0, DRZ, .7));
// floor cables
const cableM = M('#12161c', { roughness: .6 }), cableO = M('#c86a2a', { roughness: .6 });
tube([[CX + 1.1, .05, CZ + .4], [-.8, .05, -.2], [.6, .05, -.6], [DSK.x - 1.2, .05, DSK.z + .2], [DSK.x - .8, .05, DSK.z - .1]], .05, cableM);
tube([[CX + 1.0, .05, CZ + .7], [-1.0, .05, .6], [-.2, .05, 1.3], [HX - .5, .05, HZ - .2]], .04, cableO);
tube([[DSK.x + 1.2, .05, DSK.z - .2], [5.2, .05, -2.2], [6.0, .05, -4.6], [6.6, .05, -5.9]], .045, cableM);
tube([[CX - 1.0, .05, CZ - .6], [-5.5, .05, -4.2], [-4.8, .05, -5.9]], .06, cableM);
// warm floor glow puddles under lamps (painted light pools)
const poolTex = core.glowTex;
for (const [x, z, s, c, o] of [[2.6, -.3, 3.4, '#ffa050', .18], [4.2, -4.0, 3, '#ffb060', .14], [HX, HZ, 2.6, '#40e8ff', .22], [CX, CZ, 5, '#30d0d0', .12]]) {
  const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: poolTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: o, toneMapped: false })));
  m.rotation.x = -PI / 2; m.position.set(x, .012, z); m.renderOrder = 1; G.add(m); dimSpr({ material: m.material }); }

// ======================= API =======================
let dimK = 1;
function lights(k) { dimK = clamp(k);
  for (const d of DIMMABLE) { if (d.m) d.m.color.copy(d.c).multiplyScalar(lerp(.18, 1, dimK)); else d.s.material.opacity = d.o * dimK; }
  for (const [l, i] of PL) l.intensity = i * lerp(.25, 1, dimK); }
for (const d of DIMMABLE) if (d.s && d.o == null) d.o = d.s.material.opacity;
let readVal = null;
function dial(v) { v = clamp(v, 0, 10); knob.rotation.z = -(135 + v * 27) * PI / 180;
  const q = Math.round(v * 10) / 10; if (q !== readVal) { readVal = q; const g = readCanvas.getContext('2d'), w = 256, h = 128;
    g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h); const col = q > 7 ? '#ff4a4a' : q > 3 ? '#ffd23f' : '#5cff7a';
    g.font = 'bold 96px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.06)'; g.fillText('88', w / 2, h / 2 + 6);
    g.fillStyle = col; g.fillText(q >= 9.95 ? '10' : (Math.abs(q - Math.round(q)) < .05 ? String(Math.round(q)) : q.toFixed(1)), w / 2, h / 2 + 6); readTex.needsUpdate = true; }
  barM.forEach((m, i) => m.color.copy(v >= i + .5 ? m.userData.on : m.userData.off)); }
let armA = 0;
function centrifuge(a, v = 0) { arm.rotation.y = a; armA = a; const sp = Math.abs(v);
  blur.material.opacity = clamp((sp - 1.5) / 4) * .5; blurG.rotation.y = 0;   // R3: disc reads at working speed (3.2 rad/s)
  const sk = clamp((sp - 1.2) / 2.5);
  ghosts.forEach(gg => { const k = gg.userData.k; gg.visible = sk > 0; gg.rotation.y = -Math.sign(v) * k * .1 * Math.min(sp, 4) / 3.2; gg.userData.m.opacity = gg.userData.d.opacity = sk * [.24, .16, .1, .05][k - 1]; });
  // R3: slight machine vibration (deterministic, per 30 fps frame), grows with speed
  const fr = Math.floor(curT * 30), jv = .012 * sk; arm.position.set(CX + (hash(fr * 3.1) - .5) * jv, (hash(fr * 7.3 + 1) - .5) * jv * .6, CZ + (hash(fr * 5.7 + 2) - .5) * jv);
  pod.rotation.x = (hash(fr * 2.3 + 4) - .5) * .05 * sk;
  armLightM.color.copy(DIMMABLE.find(d => d.m === armLightM).c).multiplyScalar(lerp(.25, 1, clamp(sp / 3)) * lerp(.18, 1, dimK)); }
const spinAngle = (t, t0, v0, v1, dur) => { const d = Math.max(0, t - t0), k = Math.min(d, dur); return v0 * k + (v1 - v0) * k * k / (2 * dur) + (d > dur ? v1 * (d - dur) : 0); };
function holo(on, k = 1, o = {}) { const vis = !!on && k > 0; holo3.visible = holoCone.visible = heartGlow.visible = vis; scanRings.forEach(r => r.visible = vis);
  if (!vis) return; holoK = clamp(k); const t = o.t ?? curT;
  const fl = k < 1 ? (hash(Math.floor(t * 24)) > .35 ? 1 : .35) : 1;
  holoM.opacity = fl * clamp(k * 1.4); holoCone.material.opacity = .25 * fl * k * lerp(.3, 1, dimK);
  const beat = o.beat ?? Math.pow(Math.max(0, Math.sin(t * PI * 2 * 1.3)), 8); const hs = (o.heart ?? 1);
  heartGlow.material.opacity = (.5 + .5 * beat) * hs * fl; const sc = (.35 + .25 * beat) * (.5 + .5 * hs); heartGlow.scale.set(sc, sc, 1);
  heartGlow.position.y = HTOP + .12 + (512 - 255) / 512 * HH * holoK;
  scanRings.forEach((r, i) => { const u = ((t * .35 + i * .5) % 1); r.position.y = HTOP + .12 + u * HH * holoK; r.material.opacity = Math.sin(u * PI) * fl; r.scale.setScalar(.9 + .3 * Math.sin(u * PI)); }); }
function labDoor(k) { ldoor.position.z = clamp(k) * 1.45; }
const podAt = () => pod.getWorldPosition(new THREE.Vector3());
let curT = 0;
const ctl = { spin: 1.6 };
function update(t) { curT = t; beam(0); lights(1); centrifuge(t * ctl.spin, ctl.spin); dial(10); holo(true, 1); board(0); labDoor(0);
  scrTex[0].offset.x = (t * .25) % 1; }
const anchors = { center: W(0, 0, 0), nutmegSpot: W(DSK.x - 1.65, 0, DSK.z + .85), dialFront: W(DIAL.x, DIAL.y, DIAL.z + .1), dialStand: W(DIAL.x, 0, DSK.z + 1.0),
  holoTop: W(HX, HTOP, HZ), board: W(BX, BY, BZ + .02), boardStand: W(BX - 1.2, 0, BZ + 1.6), centrifuge: W(CX, 0, CZ), zedEntry: W(RX - 1.0, 0, DRZ) };
const mood = { keyDir: [6, 8, 5], keyCol: '#c4f2ff', keyI: 2.2, rimA: '#ffa040', rimAI: 1.8, rimB: '#30f0ff', rimBI: 2.0, rimDirA: [-4, 2.5, -9], rimDirB: [4, 2.5, -9],
  hemiSky: '#3a8ca0', hemiGround: '#0c1a22', hemi: .45, exp: 1.0, con: 1.25, sat: 1.2, gam: 1.0, lift: .015, tint: [.96, 1.02, 1.05], vig: .38,
  bloomS: .45, bloomT: 1.1, bloomR: .55, env: .15, shadowR: 9, anti: .3 };
const api = { group, origin, anchors, mood, fx: 'night', update, dial, holo, board, centrifuge, spinAngle, lights, labDoor, podAt, beam,
  info: { dialAngle: (v) => -(135 + v * 27) * PI / 180, armY: ARM_Y + origin.y, armR: AR } };
Object.defineProperty(api, 'spin', { get: () => ctl.spin, set: (v) => { ctl.spin = v; } });
return api;
}
