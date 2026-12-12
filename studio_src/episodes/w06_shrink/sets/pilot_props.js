// W06 PILOT props + macro stage (OWNER: W06 builder). build(S) -> api. Everything here is hidden on every fx.reset()
// (the pilot wraps it), so a shot shows only what it asks for, every frame.
//   api.show(name)            makes a prop visible (names: moon, bottle, pill, clock, cereal, toaster, fruit, tail, glassGlow, macro)
//   api.place(name, pos[x,y,z], rotY=0, scale=1)   world placement (+ show)
//   api.bottle / pill / clock / cereal / toaster / fruit / tail: Object3D (origin = bottom centre, front faces +z)
//   api.setClock(str)         digital clock face text ('23:59'); redraws only when it changes
//   api.toast(k)              0..1 toast pop out of the toaster (+ small spin)
//   api.tailWave(t, amp)      cat tail swish
//   api.shaft(i, pos, dir, len, w, op, col)   additive light shaft (god ray) i = 0..5 (pos = top/start, dir = direction)
//   api.motes(center, size, t, n, scale, col) floating dust motes (instanced, additive) in a box around center
//   api.macro: { group, O (V3 stage origin), M (stage scale factor: 1 story-metre = M stage-metres), mood, flakes[], bowl }
//   api.useMacro(t)           hides all sets/chars (S.use(null)), shows the macro kitchen-floor stage, applies its mood
export default function build(S) {
const { core, THREE } = S; const { hash, V } = core; const PI = Math.PI;
const all = [];
const SM = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o });
const TX = core.canvasTex;
const grp = (name) => { const g = new THREE.Group(); g.name = name; core.scene.add(g); g.visible = false; all.push(g); return g; };
const bx = (w, h, d, m, x, y, z, r, par) => core.box(w, h, d, m, x, y, z, r, par);
const cy = (rt, rb, h, m, x, y, z, seg, par) => core.cyl(rt, rb, h, m, x, y, z, seg, par);
const noOL = o => { o.userData.noOutline = true; o.userData.outline = false; return o; };

// ---------------- vitamin bottle (real size ~10 cm) ----------------
const bottle = grp('bottle');
{ const lab = TX(256, 128, (g, w, h) => { g.fillStyle = '#fff6e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5a3a'; g.fillRect(0, 0, w, 30);
    g.fillStyle = '#fff'; g.font = '900 22px sans-serif'; g.textAlign = 'center'; g.fillText('VITA-HALF', w / 2, 23);
    g.fillStyle = '#2a1a4a'; g.font = '800 30px sans-serif'; g.fillText('1 A DAY', w / 2, 66); g.fillStyle = '#20a8a0'; g.beginPath(); g.arc(40, 66, 14, 0, 7); g.fill();
    g.fillStyle = '#555'; g.font = '9px sans-serif'; for (let i = 0; i < 4; i++) g.fillText('side effects: halves you every midnight. do not exceed.', w / 2, 92 + i * 10); });
  cy(.034, .034, .09, SM('#ffffff', { map: lab }), 0, .045, 0, 24, bottle);
  cy(.036, .036, .03, SM('#ff7a2a'), 0, .104, 0, 20, bottle); cy(.02, .034, .012, SM('#ffffff'), 0, .093, 0, 20, bottle); }
const pill = grp('pill');
{ const a = new THREE.Mesh(new THREE.CapsuleGeometry(.006, .012, 4, 10), SM('#3ae07a', { emissive: '#1a8a3a', emissiveIntensity: .6 })); a.rotation.z = PI / 2; pill.add(a); }
const glassGlow = grp('glassGlow');
{ const sp = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#5aff8a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })));
  sp.scale.setScalar(.22); glassGlow.add(sp); glassGlow.userData.sp = sp; }

// ---------------- digital alarm clock ----------------
const clock = grp('clock'); let clockStr = '', clockCv = document.createElement('canvas'); clockCv.width = 256; clockCv.height = 112;
const clockTex = new THREE.CanvasTexture(clockCv); clockTex.colorSpace = THREE.SRGBColorSpace;
function setClock(s) { if (s === clockStr) return; clockStr = s; const g = clockCv.getContext('2d'); g.fillStyle = '#120a1a'; g.fillRect(0, 0, 256, 112);
  g.fillStyle = s === '00:00' ? '#ff4a3a' : '#ff6a4a'; g.font = '700 84px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 128, 60); clockTex.needsUpdate = true; }
setClock('23:58');
{ bx(.2, .1, .08, SM('#3a2a6a'), 0, .05, 0, .02, clock);
  const f = noOL(new THREE.Mesh(new THREE.PlaneGeometry(.17, .074), new THREE.MeshBasicMaterial({ map: clockTex, toneMapped: false }))); f.position.set(0, .052, .041); clock.add(f);
  bx(.04, .012, .03, SM('#ffcf3a'), .05, .104, 0, .004, clock); }

// ---------------- cereal box (story 30 cm -> world .27 m: Zed's model 1.55 m = story 1.75 m) ----------------
const cereal = grp('cereal');
{ const front = TX(256, 360, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf2a'); gr.addColorStop(1, '#ff8a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e0302a'; g.beginPath(); g.ellipse(w / 2, 70, 112, 52, -.08, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#fff'; g.stroke();
    g.fillStyle = '#fff'; g.font = '900 46px sans-serif'; g.textAlign = 'center'; g.fillText('CRUNCH', w / 2, 70); g.font = '900 34px sans-serif'; g.fillText("O's", w / 2, 108);
    g.fillStyle = '#fff6e0'; g.beginPath(); g.ellipse(w / 2, 250, 92, 40, 0, 0, 7); g.fill(); g.fillStyle = '#3a6ad8'; g.beginPath(); g.ellipse(w / 2, 238, 92, 26, 0, 0, PI); g.fill();
    for (let i = 0; i < 9; i++) { const x = w / 2 - 70 + hash(i) * 140, y = 205 + hash(i + 9) * 30; g.fillStyle = '#f0a83a'; g.beginPath(); g.arc(x, y, 13, 0, 7); g.fill(); g.fillStyle = '#c0702a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
    g.fillStyle = '#2a1a4a'; g.font = '700 22px sans-serif'; g.fillText('NOW 30% CRUNCHIER', w / 2, 330); });
  const side = TX(64, 256, (g, w, h) => { g.fillStyle = '#ffb02a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0302a'; g.fillRect(0, 0, w, 40); g.fillStyle = '#fff'; g.fillRect(8, 60, w - 16, 120); });
  const ms = [SM('#ffffff', { map: side }), SM('#ffffff', { map: side }), SM('#ffb02a'), SM('#ffb02a'), SM('#ffffff', { map: front }), SM('#ffffff', { map: front })];
  const m = new THREE.Mesh(new THREE.BoxGeometry(.19, .27, .07), ms); m.position.y = .135; m.castShadow = m.receiveShadow = true; cereal.add(m); }

// ---------------- toaster (~28 x 18 x 16 cm, 2 kg) ----------------
const toaster = grp('toaster'); const toasts = [];
{ const body = SM('#9A9AA6', { metalness: 0, roughness: 1, envMapIntensity: 0 }), dark = SM('#2a2a34');   /* R14: flat grey, no chrome */
  bx(.27, .17, .15, body, 0, .095, 0, .045, toaster); bx(.27, .02, .15, SM('#6E6E7C', { metalness: 0, roughness: 1 }), 0, .01, 0, .008, toaster); bx(.274, .006, .154, dark, 0, .1, 0, .002, toaster);   /* R14: ink seam line */   /* R6: no black slab under the toaster */
  for (const x of [-.055, .055]) bx(.04, .012, .11, SM('#141018'), x, .181, 0, .004, toaster);
  bx(.02, .04, .03, dark, .145, .12, 0, .006, toaster); bx(.04, .015, .03, SM('#ff4a3a'), .16, .14, 0, .005, toaster);
  cy(.012, .012, .02, SM('#ff4a3a'), -.1, .08, .078, 10, toaster).rotation.x = PI / 2;
  const tm = SM('#e8a450'), crust = SM('#a8622a');
  for (const x of [-.055, .055]) { const t = new THREE.Group(); t.position.set(x, .06, 0); toaster.add(t); bx(.022, .11, .1, crust, 0, .055, 0, .01, t); bx(.024, .1, .09, tm, 0, .055, 0, .01, t); toasts.push(t); } }
function toast(k, t = 0) { toasts.forEach((o, i) => { const up = 4 * k * (1 - k) * .55 + (k >= 1 ? 0 : 0); o.position.y = .06 + Math.max(0, up) + (k > .02 && k < 1 ? .02 : 0); o.rotation.x = k * (i ? 2 * PI : -2 * PI); o.rotation.z = Math.sin(PI * k) * (i ? .6 : -.5); }); }

// ---------------- fruit bowl + cat tail ----------------
const fruit = grp('fruit');
{ const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 10, 0, PI * 2, PI / 2, PI / 2), SM('#3a8ae0', { side: THREE.DoubleSide })); b.scale.y = .55; b.position.y = .09; b.castShadow = true; fruit.add(b);
  cy(.06, .07, .015, SM('#2a6ac0'), 0, .007, 0, 16, fruit);
  [['#e8302a', -.06, .1, .02], ['#ff9a1a', .05, .1, .03], ['#62c040', 0, .11, -.06], ['#e8302a', .02, .17, .0], ['#ffd23a', -.03, .15, .06]].forEach(([c, x, y, z], i) => {
    const f = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), SM(c, { roughness: .4 })); f.position.set(x, y, z); f.castShadow = true; fruit.add(f); }); }
const tail = grp('tail');
// R3: ONE continuous tapered tube (12 segments) along an S-curve, grey tabby rings, rebuilt per frame by tailWave()
const TAIL_N = 12, TAIL_R = 10, tailMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8, vertexColors: true });
const tailMesh = new THREE.Mesh(new THREE.BufferGeometry(), tailMat); tailMesh.castShadow = true; tail.add(tailMesh);
const tailTip = new THREE.Mesh(new THREE.SphereGeometry(.012, 12, 8), SM('#4a4e5e')); tail.add(tailTip);
function tailWave(t, amp = 1) {
  const pts = []; for (let k = 0; k <= TAIL_N; k++) { const u = k / TAIL_N;
    pts.push(V(amp * (.11 * Math.sin(u * PI * 1.6 - .3) * u + .04 * u * Math.sin(t * 3.1 - u * 4.2)) - .09 * Math.pow(u, 5), .46 * u * (1 - .2 * Math.pow(u, 4)), amp * .04 * u * Math.sin(t * 2.3 - u * 3))); }   /* R15: clear S-curl, tip hooks back */
  const curve = new THREE.CatmullRomCurve3(pts), TS = TAIL_N * 3, g = new THREE.TubeGeometry(curve, TS, 1, TAIL_R, false), P = g.attributes.position, col = [];
  const cA = new THREE.Color('#c0c4d2'), cB = new THREE.Color('#34384a');   /* R15: high-contrast tabby stripes */
  for (let i = 0; i <= TS; i++) { const u = i / TS, c = curve.getPointAt(u), r = .03 * (1 - .62 * u) * (u < .05 ? .9 + 2 * u : 1), cc = Math.floor(u * 11) % 2 && u > .1 ? cB : cA;
    for (let j = 0; j <= TAIL_R; j++) { const k = i * (TAIL_R + 1) + j; P.setXYZ(k, c.x + (P.getX(k) - c.x) * r, c.y + (P.getY(k) - c.y) * r, c.z + (P.getZ(k) - c.z) * r); col.push(cc.r, cc.g, cc.b); } }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  tailMesh.geometry.dispose(); tailMesh.geometry = g; tailTip.position.copy(pts[TAIL_N]); }
tailWave(0);

// ---------------- moon (outside the bedroom window) ----------------
const moon = grp('moon');
{ const d = noOL(new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false, fog: false, depthTest: false, depthWrite: false }))); d.renderOrder = -15; moon.add(d);
  for (const [x, y, r] of [[-.3, .25, .22], [.35, -.1, .16], [-.05, -.45, .12]]) { const c = noOL(new THREE.Mesh(new THREE.CircleGeometry(r, 20), new THREE.MeshBasicMaterial({ color: '#e8dcc0', toneMapped: false, fog: false, depthTest: false, depthWrite: false }))); c.renderOrder = -14; c.position.set(x, y, .01); moon.add(c); }
  const gl = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#a8c0ff', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }))); gl.scale.setScalar(7); gl.position.z = -.1; moon.add(gl); }


// ---------------- bedroom door leaf (opened into the room) with a brass knob; clipboard; cat eyes ----------------
const door = grp('door');
{ const wood = SM('#c8743a'), dk = SM('#9a5426'), brass = SM('#ffc83a', { metalness: .6, roughness: .3 });
  bx(.86, 2.0, .045, wood, .45, 1.0, 0, .015, door); for (const [y, hh] of [[.55, .7], [1.45, .7]]) { bx(.6, hh, .02, dk, .45, y, .03, .01, door); bx(.6, hh, .02, dk, .45, y, -.03, .01, door); }
  for (const z of [.045, -.045]) { const k = cy(.035, .035, .03, brass, .78, .62, z, 14, door); k.rotation.x = PI / 2; cy(.012, .012, .05, brass, .78, .62, z * .5, 8, door).rotation.x = PI / 2; }
  bx(.06, .12, .012, brass, .78, .62, .028, .005, door); }
const clip = grp('clip');
{ const paper = TX(128, 160, (g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a4a'; g.font = '700 14px sans-serif'; g.fillText('DELIVERY', 10, 22);
    g.fillStyle = '#9aa0b8'; for (let i = 0; i < 6; i++) g.fillRect(10, 36 + i * 14, 80 + hash(i) * 30, 3); g.strokeStyle = '#2a4ad8'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 140); g.bezierCurveTo(40, 110, 60, 160, 100, 128); g.stroke(); });
  bx(.24, .012, .31, SM('#b8844a'), 0, 0, 0, .006, clip);
  const pp = new THREE.Mesh(new THREE.PlaneGeometry(.21, .27), SM('#ffffff', { map: paper })); pp.rotation.x = -PI / 2; pp.position.set(0, .008, .015); clip.add(pp);
  bx(.09, .02, .04, SM('#c8d0d8', { metalness: .6, roughness: .3 }), 0, .012, -.14, .005, clip);
  const pen = cy(.006, .006, .14, SM('#e8302a'), .07, .02, .05, 8, clip); pen.rotation.z = PI / 2; clip.userData.pen = pen; }
const eyes = grp('eyes');
{ const em = new THREE.MeshBasicMaterial({ color: '#d8ff4a', toneMapped: false }), pm = new THREE.MeshBasicMaterial({ color: '#101008', toneMapped: false });
  for (const sx of [-1, 1]) { const e = noOL(new THREE.Mesh(new THREE.SphereGeometry(.022, 16, 10), em)); e.scale.set(1.25, .8, .4); e.position.set(sx * .045, 0, 0); eyes.add(e);
    const pu = noOL(new THREE.Mesh(new THREE.SphereGeometry(.022, 12, 8), pm)); pu.scale.set(.25, .75, .45); pu.position.set(sx * .045, 0, .006); eyes.add(pu);
    const gl = noOL(new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#c8ff3a', transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }))); gl.scale.setScalar(.12); gl.position.set(sx * .045, 0, .01); eyes.add(gl); } }
{ const em = SM('#4a4e5e'), im = SM('#e89aa8');   /* R15: cat ears above the eyes */
  for (const sx of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * .06, .055, -.03); g.rotation.z = -sx * .25; eyes.add(g);
    const e = new THREE.Mesh(new THREE.ConeGeometry(.032, .06, 4), em); e.position.y = .03; e.rotation.y = PI / 4; g.add(e);
    const ii = noOL(new THREE.Mesh(new THREE.ConeGeometry(.018, .035, 4), im)); ii.position.set(0, .024, .012); ii.rotation.y = PI / 4; g.add(ii); eyes.userData['ear' + sx] = g; } }
function blinkEyes(t) { const f = Math.floor(t * 30) % 54, cl = f < 3; eyes.children.forEach(c => { if (c.isMesh || c.isSprite) c.scale.y = c.userData.sy0 ?? (c.userData.sy0 = c.scale.y); });
  eyes.children.forEach(c => { if ((c.isMesh || c.isSprite) && cl) c.scale.y = c.userData.sy0 * .1; });   /* R15: 3 f blink (ears stay up) */
  for (const sx of [-1, 1]) { const g = eyes.userData['ear' + sx]; if (g) g.rotation.z = -sx * (.25 + (cl ? .3 : 0)); } eyes.scale.y = 1; }

// ---------------- light shafts + motes ----------------
const shaftTex = TX(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); const g2 = g.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(.15, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = g2; g.fillRect(0, 0, w, h); });
const shafts = []; const shaftG = grp('shafts');
for (let i = 0; i < 6; i++) { const m = noOL(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shaftTex, color: '#ffe0a0', transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false })));
  m.geometry.translate(0, -.5, 0); m.renderOrder = 8; m.castShadow = m.receiveShadow = false; shaftG.add(m); shafts.push(m); }
function shaft(i, pos, dir, len, w, op = .3, col = '#ffe0a0') { shaftG.visible = true; const m = shafts[i]; m.visible = true; m.position.set(...pos);
  const d = V(...dir).normalize(), y = d.clone().negate(), c = core.cam.position.clone().sub(m.position); c.addScaledVector(y, -c.dot(y));
  if (c.lengthSq() < 1e-6) c.set(0, 0, 1); c.normalize(); const x = y.clone().cross(c).normalize(), z = x.clone().cross(y).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); m.scale.set(w, len, 1); m.material.opacity = op; m.material.color.set(col); }
const NM = 90; const moteG = grp('motes');
const motes = noOL(new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff2c8', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }), NM));
motes.frustumCulled = false; motes.renderOrder = 9; moteG.add(motes);
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), pv = new THREE.Vector3(), sv = new THREE.Vector3();
function moteField(center, size, t, n = 60, sc = .004, col = '#fff2c8') { moteG.visible = true; motes.material.color.set(col); n = Math.min(n, 6); motes.material.opacity = .13;   /* R14: <= 6 motes, < 15 % */ const c = Array.isArray(center) ? center : [center.x, center.y, center.z];
  for (let i = 0; i < NM; i++) { if (i >= n) { m4.makeScale(0, 0, 0); motes.setMatrixAt(i, m4); continue; }
    const u = (hash(i) + t * .02 * (.5 + hash(i + 7))) % 1, v = (hash(i + 3) + t * .015 * (hash(i + 11) - .3) + 1) % 1, w = (hash(i + 5) + .01 * Math.sin(t * .7 + i)) % 1;
    pv.set(c[0] + (u - .5) * size[0], c[1] + (v - .5) * size[1], c[2] + (w - .5) * size[2]);
    const tw = .55 + .45 * Math.sin(t * 2 + i * 1.7); sv.setScalar(sc * (.5 + hash(i + 13)) * tw); m4.compose(pv, q0, sv); motes.setMatrixAt(i, m4); }
  motes.instanceMatrix.needsUpdate = true; }

// ---------------- MACRO STAGE: kitchen floor at Day-7 scale (M = 10: 1 story metre = 10 stage metres) ----------------
const MO = V(1400, 0, 0), M = 10; const macro = grp('macro'); macro.position.copy(MO);
const flakes = []; let bowl;
{ const tile = TX(256, 256, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f6ecd6' : '#3aa59a'; g.fillRect(i * 128, j * 128, 128, 128); }
    g.strokeStyle = 'rgba(70,40,30,.75)'; g.lineWidth = 9;   /* R4: chunky grout = scale cue */ for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let k = 0; k < 40; k++) g.fillRect(hash(k) * w, hash(k + 1) * h, 2, 2); }, [20, 20]);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), SM('#ffffff', { map: tile, roughness: .85 })); fl.rotation.x = -PI / 2; fl.receiveShadow = true; macro.add(fl);
  // back: kitchen cabinets (real .9 m -> 9 m), toe-kick, counter edge, a wall with the window light
  const cab = SM('#4fb6a8'), cabD = SM('#3a9488'), wall = SM('#ffe8c8');
  bx(60, 9, 6.2, cab, 0, 4.5, -30, .2, macro); bx(60, .9, 6.0, cabD, 0, .45, -26.8, .05, macro); bx(60.6, .5, 6.8, SM('#f2efe6'), 0, 9.2, -29.8, .1, macro);
  for (let i = -4; i <= 4; i++) { bx(5.6, 7.2, .3, SM('#5ac6b8'), i * 6.3, 4.6, -26.8, .15, macro); cy(.15, .15, 1.4, SM('#c8d0d8', { metalness: .6, roughness: .3 }), i * 6.3 + 2.1, 7.6, -26.5, 8, macro); }
  const wl = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), wall); wl.position.set(0, 20, -33); macro.add(wl);
  // table legs (real .035 r -> .35, 7.4 m) + chair legs
  for (const [x, z, r] of [[-9, -6, .38], [9.5, -9, .38], [-16, 6, .25], [17, 3, .25]]) cy(r, r * .85, 7.4, SM('#a5643a'), x, 3.7, z, 14, macro);
  { const tt = bx(20, .6, 10, SM('#fff6ea'), 0, 7.7, -7.5, .1, macro); }
  const KIB = (() => { const tg = new THREE.TorusGeometry(.11, .07, 10, 18); tg.rotateX(PI / 2); const p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); p.setY(i, p.getY(i) * .75 + .015 * Math.max(0, Math.cos(a * 3))); } tg.computeVertexNormals(); return tg; })();
  // Biscuit's bowl (real r .12 -> 1.2 m) with kibble
  bowl = new THREE.Group(); bowl.position.set(3.2, 0, -2.2); macro.add(bowl);
  { const pts = [V(1.0, 0, 0), V(1.25, .06, 0), V(1.45, .55, 0), V(1.5, .62, 0), V(1.38, .62, 0), V(1.18, .16, 0), V(0, .16, 0)].map(p => new THREE.Vector2(p.x, p.y));
    const lb = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), SM('#e8403a', { roughness: .35, side: THREE.DoubleSide })); lb.castShadow = lb.receiveShadow = true; bowl.add(lb);
    const nameTex = TX(512, 64, (g, w, h) => { g.fillStyle = '#e8403a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B I S C U I T', w / 4, h / 2); g.fillText('B I S C U I T', w * 3 / 4, h / 2); });
    const band = noOL(new THREE.Mesh(new THREE.CylinderGeometry(1.475, 1.33, .3, 40, 1, true), new THREE.MeshStandardMaterial({ map: nameTex, transparent: false, roughness: .4 }))); band.position.y = .36; bowl.add(band);
    for (let i = 0; i < 34; i++) { const a = hash(i) * PI * 2, r = Math.sqrt(hash(i + 50)) * 1.05; const k = new THREE.Mesh(KIB, SM(new THREE.Color('#8a5428').multiplyScalar(.92 + .16 * hash(i + 31)).getStyle()));   /* full3: rounded ring kibble, colour +-8 %, scale .8-1.2 */
      k.position.set(Math.cos(a) * r, .3 + hash(i + 9) * .25, Math.sin(a) * r); k.rotation.set((hash(i + 1) - .5) * .8, hash(i + 2) * 6, 0); k.scale.setScalar(.8 + .4 * hash(i + 13)); k.castShadow = true; bowl.add(k); } }
  // cornflakes (real 1.5 cm -> .15 m): wobbly golden discs, one big hero flake for Zed
  const flakeGeo = (seed, r) => { const sh = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * PI * 2, rr = r * (1 + .16 * Math.sin(a * 3 + seed) + .09 * Math.sin(a * 5 + seed * 2)); i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    const g = new THREE.ExtrudeGeometry(sh, { depth: r * .12, bevelEnabled: true, bevelSize: r * .06, bevelThickness: r * .05, bevelSegments: 2, curveSegments: 4 }); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y) / r; p.setZ(i, p.getZ(i) + d * d * r * .1 + .03 * r * Math.sin(Math.atan2(y, x) * 2 + seed)); } g.computeVertexNormals(); return g; };
  const fm = SM('#ffc24a', { roughness: .5, emissive: '#5a3000', emissiveIntensity: .15 }), fm2 = SM('#f0a030', { roughness: .5, emissive: '#5a3000', emissiveIntensity: .15 });
  for (let i = 0; i < 16; i++) { const r = i ? .07 + hash(i + 30) * .06 : .15; const f = new THREE.Mesh(flakeGeo(i, r), i % 3 ? fm : fm2); f.rotation.x = -PI / 2 + (i ? (hash(i + 4) - .5) * .5 : 0);
    const a = hash(i + 7) * PI * 2, d = i ? .5 + hash(i + 8) * 3.2 : 0; f.position.set(i ? Math.cos(a) * d - .4 : 0, i ? .01 + hash(i) * .03 : .0, i ? Math.sin(a) * d + .2 : 0); f.rotation.z = hash(i + 3) * 6;
    f.castShadow = f.receiveShadow = true; macro.add(f); flakes.push(f); }
  // crumbs
  for (let i = 0; i < 40; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.012 + hash(i + 70) * .02, 0), SM('#e8a040', { flatShading: true })); const a = hash(i + 71) * 6.28, d = .2 + hash(i + 72) * 2.5;
    c.position.set(Math.cos(a) * d, .012, Math.sin(a) * d + .3); c.userData.noOutline = true; macro.add(c); }
}
const macroMood = { keyDir: [7, 5, 6], keyCol: '#ffc888', keyI: 3.2, hemiSky: '#a8b0f0', hemiGround: '#5a3a30', hemi: .5, rimA: '#ffcf7a', rimAI: 2.2, rimB: '#8fb6ff', rimBI: 1.0,
  rimDirA: [3.5, 2.5, -9], rimDirB: [-3.5, 2.5, -9], exp: 1.05, con: 1.18, sat: 1.2, tint: [1.04, 1, .96], vig: .36, env: .2, shadowR: 4, bloomS: .35 };
function useMacro(t, mood = {}) { S.use(null, t); macro.visible = true; S.lights.apply(Object.assign({}, macroMood, mood), MO); }

const show = (n) => { api[n].visible = true; return api[n]; };
const shadows = (n, on) => api[n].traverse(o => { if (o.isMesh) o.castShadow = on; });
const place = (n, p, rotY = 0, s = 1) => { const o = show(n); if (o.parent !== core.scene) core.scene.add(o); o.position.set(...p); o.rotation.set(0, rotY, 0); o.scale.setScalar(s); return o; };
function hide() { for (const g of all) g.visible = false; shafts.forEach(m => m.visible = false); toast(0); }
const api = { door, clip, eyes, blinkEyes, moon, bottle, pill, clock, cereal, toaster, fruit, tail, glassGlow, macro, setClock, toast, tailWave, shaft, motes: moteField, show, place, hide, useMacro, shadows,
  macroInfo: { O: MO, M, flakes, bowl, mood: macroMood } };
return api;
}
