import upgradeVoid from '../sets/inside.js';
// P1: real inside-Zed set for Body cutaways
import buildProps from './props_act3.js';   // P5: town-edge comparison vista + dust rings
// ACT 3 — S16..S22 (VO lines 34-51 + ~1 s end beat) — OWNER: ACT3. Contract: build(S) -> [ { start, name, fx, fn(T, t) } ].
// All times from S.Ls / S.Le / S.W / S.gap (vo_lines.json + words.json). Act 3 starts at S.gap(33) (= ACT2's last cut).
// Continuity in: park / outdoor gym, YEAR 1, 10G still on (g10 1). Gravity returns at line 38 (reverse shockwave) -> golden
// hour for the rest of the act. Zed's house keeps the ceiling + roof hole from S18 on.
// Local extras (all owned here, hidden every frame by wrapping S.fx.reset, so nothing leaks into other acts):
//   impact frames  2-tone manga frames patched into core.grade (uniforms fxImp / fxImpMode), impactFrame(t, tHit)
//   ring3          reverse-shockwave ring (S17)           trail      golden ribbon trail behind flying Zed (S18-S19)
//   sparkles       additive star points                     pigeons    small flapping flock (S19)
//   ladder         very tall ladder against N3's facade (S20-S22)   chute   parachute + note popping out of the box (S21-S22)
//   floaters       floating debris when gravity switches off (S22)
export default function build(S) {
  upgradeVoid(S);
  const { V, sets: { H, T, V: VS }, chars: { zed, body, mom, pete, brock, plum, biscuit, crowd }, fx, cue, THREE, core } = S;
  const TX = fx.text, MG = fx.mg, PI = Math.PI;
  const { Ls, Le, W, gap, seg, SS, L } = S;
  const ease = S.ease, clamp = S.clamp;
  const tw = (x, y, z) => [600 + x, y, z], twv = (x, y, z) => V(600 + x, y, z);              // town-local -> world
  const hw = (x, y, z) => [600 + x, y, -15 + z], hwv = (x, y, z) => V(600 + x, y, -15 + z);  // house-local -> world
  const A = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
  const L3a = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const out3 = x => 1 - Math.pow(1 - clamp(x), 3);
  const spring = (x, w = 14, z = 5) => x <= 0 ? 0 : 1 - Math.exp(-z * x) * Math.cos(w * x);
  const hsh = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const FU = 3.4;                                    // house upper floor y
  const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const TM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
  const noInk = m => { m.userData.noOutline = true; m.userData.outline = false; m.castShadow = m.receiveShadow = false; return m; };
  const hidden = [];                                  // objects hidden on every fx.reset
  const own = o => { o.visible = false; hidden.push(o); return o; };

  // ---------- impact frames: 2-tone manga frames in the grade pass ----------
  const G = core.grade, gu = G.uniforms;
  if (!gu.fxImp) { gu.fxImp = { value: 0 }; gu.fxImpMode = { value: 0 }; gu.fxImpTh = { value: .42 };
    G.material.fragmentShader = G.material.fragmentShader.replace('uniform float fxTun', 'uniform float fxImp, fxImpMode, fxImpTh;\nuniform float fxTun')
      .replace('c *= 1. - fxBlack;', `c *= 1. - fxBlack;
  if (fxImp > 0.) { float il = dot(c, vec3(.2126,.7152,.0722)); float ith = smoothstep(fxImpTh - .02, fxImpTh + .02, il);
    vec3 ia = fxImpMode < .5 ? mix(vec3(.03,.01,.03), vec3(1.,.97,.88), ith) : (fxImpMode < 1.5 ? mix(vec3(1.,.96,.86), vec3(.04,.0,.03), ith) : mix(vec3(.06,.0,.02), vec3(1.,.82,.2), ith));
    c = mix(c, ia, fxImp); }`);
    G.material.needsUpdate = true; }
  // tHit -> frame 0 inverted (paper on ink), frame 1 ink on paper, frame 2 gold on black, then off
  const impactFrame = (t, tHit, n = 3) => { const f = Math.floor((t - tHit) * 30 + 1e-4); if (f < 0 || f >= n) return;
    gu.fxImp.value = 1; gu.fxImpMode.value = [1, 0, 2, 0][f]; };

  // ---------- ring3: reverse shockwave (wall + ground ring), parented to the town ----------
  const ringTex = core.canvasTex(8, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(.55, 'rgba(255,220,140,.35)'); gr.addColorStop(.92, 'rgba(255,250,220,1)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); });
  const ring3 = own(new THREE.Group()); T.group.add(ring3);
  const r3wM = new THREE.MeshBasicMaterial({ map: ringTex, color: '#ffe6a0', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false });
  const r3w = noInk(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 72, 1, true), r3wM)); r3w.position.y = .5; ring3.add(r3w);
  const r3fM = new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const r3f = noInk(new THREE.Mesh(new THREE.RingGeometry(.93, 1, 96), r3fM)); r3f.rotation.x = -PI / 2; r3f.position.y = .2; ring3.add(r3f);
  const showRing = (cx, cz, R, op, hgt = 9) => { ring3.visible = op > .001; ring3.position.set(cx, 0, cz); ring3.scale.set(Math.max(.1, R), 1, Math.max(.1, R)); r3w.scale.y = hgt; r3wM.opacity = op; r3fM.opacity = op; };

  // ---------- sparkles: additive 4-point stars (Points) ----------
  const starTex = core.canvasTex(64, 64, (g, w, h) => { g.translate(w / 2, h / 2); const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,240,180,.8)'); gr.addColorStop(1, 'rgba(255,200,80,0)');
    g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 6 : 31; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
  const NSP = 120, spG = new THREE.BufferGeometry(), spPos = new Float32Array(NSP * 3); spG.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spM = new THREE.PointsMaterial({ map: starTex, size: .5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, color: '#fff0b0' });
  const sparks = own(noInk(new THREE.Points(spG, spM))); sparks.frustumCulled = false; core.scene.add(sparks);
  let spN = 0;
  const sparkle = (c, t, o = {}) => {   // o: { n, r:[rx,ry,rz], size, seed, rise }  (one size per frame: last call wins)
    const n = o.n || 16, r = o.r || [1, 1, 1], s0 = o.seed || 0, cc = A(c); sparks.visible = true; spM.size = o.size || .5;
    for (let i = 0; i < n && spN < NSP; i++) { const k = s0 * 31 + i, ph = Math.floor(t * 12) / 12, tw8 = Math.floor((ph * 2 + hsh(k)) * 3) % 3;
      if (tw8 === 0 && hsh(k + 9) > .5) continue;   // twinkle on twos
      spPos[spN * 3] = cc[0] + (hsh(k + 1) - .5) * 2 * r[0]; spPos[spN * 3 + 1] = cc[1] + (hsh(k + 2) - .5) * 2 * r[1] + (o.rise || 0) * ((ph * .5 + hsh(k + 3)) % 1);
      spPos[spN * 3 + 2] = cc[2] + (hsh(k + 4) - .5) * 2 * r[2]; spN++; }
    spG.setDrawRange(0, spN); spG.attributes.position.needsUpdate = true; };

  // ---------- trail: golden ribbon behind a flying point (faces the camera; call AFTER S.cam) ----------
  const NTR = 40, trG = new THREE.BufferGeometry(), trPos = new Float32Array(NTR * 2 * 3), trCol = new Float32Array(NTR * 2 * 3), trIdx = [];
  for (let i = 0; i < NTR - 1; i++) { const a = i * 2; trIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  trG.setIndex(trIdx); trG.setAttribute('position', new THREE.BufferAttribute(trPos, 3)); trG.setAttribute('color', new THREE.BufferAttribute(trCol, 3));
  const trM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
  const trail = own(noInk(new THREE.Mesh(trG, trM))); trail.frustumCulled = false; core.scene.add(trail);
  const trailAt = (pathFn, t, span = .7, width = .9) => {
    trail.visible = true; const cp = core.cam.position, a = V(0, 0, 0), b = V(0, 0, 0), side = V(0, 0, 0), toC = V(0, 0, 0);
    for (let i = 0; i < NTR; i++) { const u = i / (NTR - 1), p = pathFn(t - u * span), q = pathFn(t - u * span - .02);
      a.copy(p).sub(q).normalize(); toC.copy(cp).sub(p).normalize(); side.crossVectors(a, toC).normalize().multiplyScalar(width * .5 * (1 - u) * (1 - u * .3));
      b.copy(p).add(side); trPos.set([b.x, b.y, b.z], i * 6); b.copy(p).sub(side); trPos.set([b.x, b.y, b.z], i * 6 + 3);
      const k = (1 - u) * (1 - u), cr = 1.4 * k, cg = 1.0 * k, cb = .35 * k; trCol.set([cr, cg, cb, cr, cg, cb], i * 6); }
    trG.attributes.position.needsUpdate = trG.attributes.color.needsUpdate = true; trG.computeBoundingSphere(); };

  // ---------- pigeons ----------
  const pigM = TM('#9aa0b8'), pigW = TM('#7a809a'), pigH = TM('#6a7aa0'), beakM = TM('#ffb02a'), eyeM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const pigeons = [...Array(9)].map(() => { const g = own(new THREE.Group()); core.scene.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), pigM); b.scale.set(1, .8, 1.5); b.castShadow = true; g.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), pigH); hd.position.set(0, .1, .2); g.add(hd);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(.03, .08, 5), beakM); bk.rotation.x = PI / 2; bk.position.set(0, .09, .31); g.add(bk);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.022, 6, 4), eyeM); e.position.set(s * .06, .13, .26); g.add(e); }
    const wings = [-1, 1].map(s => { const pv = new THREE.Group(); pv.position.set(s * .1, .06, 0); g.add(pv);
      const w = new THREE.Mesh(new THREE.BoxGeometry(.36, .025, .2), pigW); w.position.x = s * .18; pv.add(w); return pv; });
    return { g, wings }; });
  const flock = (c, t, t0, o = {}) => { const cc = A(c), age = t - t0;   // scatter away from c starting at t0
    pigeons.forEach((p, i) => { const a = hsh(i + 1) * PI * 2, el = .25 + hsh(i + 2) * .6, sp = 4 + hsh(i + 3) * 3, dd = age > 0 ? sp * age + .9 * age * age : 0;
      const x = cc[0] + Math.cos(a) * (.6 + hsh(i + 4) * 1.4 + dd), z = cc[2] + Math.sin(a) * (.6 + hsh(i + 4) * 1.4 + dd), y = cc[1] + (age > 0 ? dd * el : 0);
      p.g.visible = true; p.g.position.set(x, y, z); p.g.rotation.set(age > 0 ? -.3 : 0, PI / 2 - a, 0); p.g.scale.setScalar(o.scale || 1.3);
      const fl = age > 0 ? Math.sin(Math.floor(t * 24) / 24 * PI * 2 * 7.5 + i * 1.7) * 1.05 : .05; /* P4: real 7.5 Hz flap cycle */ p.wings.forEach((w, s) => { w.rotation.z = (s ? -1 : 1) * fl; }); }); };

  // ---------- ladder (leans on N3's facade; N3 front wall z -11, deck y 6.2, parapet top 7.15) ----------
  const ladder = own(new THREE.Group()); T.group.add(ladder);
  { const railM = TM('#e8b23a'), rungM = TM('#c88a2a'), LH = 8.2;
    for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(.07, LH, .07), railM); r.position.set(s * .25, LH / 2, 0); r.castShadow = true; ladder.add(r); }
    for (let i = 0; i < 26; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .5, 6), rungM); r.rotation.z = PI / 2; r.position.set(0, .3 + i * .31, 0); r.castShadow = true; ladder.add(r); }
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(.42, .2), new THREE.MeshBasicMaterial({ map: core.canvasTex(256, 120, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#d23a2e'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PETE', w / 2, h / 2 + 3); }) }));
    tag.position.set(0, 2.2, .05); ladder.add(tag); }
  const LADDER0 = { pos: [34, 0, -8.6], rx: -.25 };   // town-local foot, top leans toward -z onto the parapet
  const showLadder = (dx = 0, dy = 0, dz = 0, rx = 0, rz = 0) => { ladder.visible = true; ladder.position.set(LADDER0.pos[0] + dx, dy, LADDER0.pos[2] + dz); ladder.rotation.set(LADDER0.rx + rx, 0, rz); };

  // ---------- parachute + note ("For when gravity is OFF") ----------
  const chute = own(new THREE.Group()); core.scene.add(chute);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(.3, .2, .22), TM('#2a7a6a')); pack.position.y = .1; pack.castShadow = true; chute.add(pack);
  const canopy = new THREE.Group(); chute.add(canopy);
  { const gores = ['#ff4a5a', '#ffffff', '#ffd23a', '#ffffff', '#3ab0ff', '#ffffff', '#ff4a5a', '#ffffff', '#ffd23a', '#ffffff', '#3ab0ff', '#ffffff'];
    gores.forEach((c, i) => { const g = new THREE.SphereGeometry(1, 6, 6, i / 12 * PI * 2, PI * 2 / 12, 0, PI * .42); const m = new THREE.Mesh(g, TM(c, { side: THREE.DoubleSide })); m.castShadow = true; canopy.add(m); });
    const pts = []; for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; pts.push(V(0, -1.7, 0), V(Math.cos(a) * .97 * Math.sin(PI * .42), Math.cos(PI * .42), Math.sin(a) * .97 * Math.sin(PI * .42))); }
    const ln = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a2030' })); ln.userData.noOutline = true; canopy.add(ln); }
  const note = new THREE.Mesh(new THREE.PlaneGeometry(.42, .3), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, map: core.canvasTex(420, 300, (g, w, h) => {
    g.fillStyle = '#fffbe8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9ac0ff'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(10, i * 50); g.lineTo(w - 10, i * 50); g.stroke(); }
    g.fillStyle = '#1b1b4a'; g.font = 'italic bold 44px sans-serif'; g.textAlign = 'center'; g.fillText('For when', w / 2, 90); g.fillText('gravity is', w / 2, 150); g.fillStyle = '#d23a2e'; g.font = 'bold 74px sans-serif'; g.fillText('OFF', w / 2, 236);
    g.strokeStyle = '#1b1b2a'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); }) }));
  note.castShadow = true; chute.add(note);
  // k: 0 packed in the box .. 1 canopy fully open above it; base = world point (box bottom centre)
  const showChute = (base, k, t, o = {}) => { chute.visible = true; chute.position.set(...A(base)); chute.rotation.set(0, o.rotY || 0, 0);
    const up = spring(k * 1.6, 11, 4.5), s = .05 + .95 * clamp(up); pack.position.y = .1 + .18 * clamp(k * 3);
    canopy.visible = k > .02; canopy.position.set(0, .3 + 1.6 * up, 0); canopy.scale.set(.75 * s, .55 * s * (1 + .06 * Math.sin(t * 9)), .75 * s);
    note.visible = o.note !== false; const nk = clamp(k * 2.5); note.position.set(.05 + .25 * nk, .2 + .55 * out3(nk), .12); note.rotation.set(-.3 + .1 * Math.sin(t * 7), .4 * Math.sin(t * 3), .15 * Math.sin(t * 5)); };

  // ---------- floaters: debris drifting up when gravity switches off ----------
  const NFL = 34, floaters = own(new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), TM('#ffffff', { flatShading: true }), NFL)); floaters.castShadow = true; floaters.frustumCulled = false; core.scene.add(floaters);
  { const cols = ['#b8503a', '#8a8090', '#e8d8b0', '#6a5a7a', '#ffcf6a', '#4ab04a', '#d0644a']; for (let i = 0; i < NFL; i++) floaters.setColorAt(i, new THREE.Color(cols[i % cols.length])); floaters.instanceColor.needsUpdate = true; }
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), p4 = V(0, 0, 0), s4 = V(1, 1, 1);
  const floatUp = (c, t, t0, o = {}) => { const cc = A(c), age = Math.max(0, t - t0), r = o.r || 4; floaters.visible = true;
    for (let i = 0; i < NFL; i++) { const a = hsh(i + 7) * PI * 2, rr = r * (.2 + .8 * hsh(i + 8)), del = hsh(i + 9) * .8, ag = Math.max(0, age - del);
      p4.set(cc[0] + Math.cos(a) * rr + Math.sin(t * .7 + i) * .1, cc[1] + .05 + ag * ag * .35 + ag * .3, cc[2] + Math.sin(a) * rr);
      if (o.avoid) { const dx = p4.x - o.avoid[0], dz = p4.z - o.avoid[2], dd = Math.hypot(dx, dz), R0 = .6;   // P2: keep debris out of Zed's body
        if (dd < R0 && p4.y > o.avoid[1] - .2 && p4.y < o.avoid[1] + 2.0) { const f = R0 / Math.max(dd, 1e-3); p4.x = o.avoid[0] + dx * f + (dd < 1e-3 ? R0 : 0); p4.z = o.avoid[2] + dz * f; } }
      e4.set(ag * (1 + hsh(i)), ag * 1.3 * hsh(i + 1), i); q4.setFromEuler(e4);
      const big = i % 5 === 0, sz = big ? .17 + .12 * hsh(i + 3) : .025 + .08 * hsh(i + 3) ** 1.5, sh = hsh(i + 4);   // P1: mixed sizes/shapes (big brick chunks, small bits, flat slivers)
      if (big) s4.set(sz * 1.5, sz * .75, sz * .85); else if (sh < .4) s4.set(sz * 2.2, sz * .3, sz * .9); else s4.set(sz * 1.2, sz * .9, sz); m4.compose(p4, q4, s4); floaters.setMatrixAt(i, m4); }
    floaters.instanceMatrix.needsUpdate = true; };

  // ---------- P1 shards: roof shingles + wood splinters flying out ballistically (pure fn of t) ----------
  const NSH = 26, shards = own(new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), TM('#ffffff'), NSH)); shards.castShadow = true; shards.frustumCulled = false; core.scene.add(shards);
  { const cols = ['#b04a3a', '#7a2e2e', '#c86a4a', '#d8a868', '#a8743a', '#5a3a2a']; for (let i = 0; i < NSH; i++) shards.setColorAt(i, new THREE.Color(cols[i % cols.length])); shards.instanceColor.needsUpdate = true; }
  const shardBurst = (c, t, t0, o = {}) => { const cc = A(c), age = t - t0; if (age < 0 || age > (o.life || 2.6)) return; shards.visible = true; const g = o.g ?? 9.8, sp = o.speed ?? 6;
    for (let i = 0; i < NSH; i++) { const a = hsh(i + 61) * PI * 2, up = .5 + hsh(i + 62) * 1.0, v = sp * (.5 + .7 * hsh(i + 63)), ag = Math.max(0, age - hsh(i + 64) * .08);
      p4.set(cc[0] + Math.cos(a) * v * .6 * ag, cc[1] + up * v * ag - .5 * g * ag * ag, cc[2] + Math.sin(a) * v * .6 * ag);
      e4.set(ag * 7 * (hsh(i) - .5), ag * 9 * hsh(i + 1), ag * 6 * (hsh(i + 2) - .5)); q4.setFromEuler(e4);
      const wood = i % 6 >= 3, sz = (o.size || 1) * (.12 + .16 * hsh(i + 65)); if (wood) s4.set(sz * 2.6, sz * .22, sz * .4); else s4.set(sz * 1.4, sz * .12, sz); m4.compose(p4, q4, s4); shards.setMatrixAt(i, m4); }
    shards.instanceMatrix.needsUpdate = true; };

  const PR = buildProps(S, own);   // P5
  // P6: keep Zed's tuft YELLOW under the golden-hour grade (warm key + grade push it orange): per-frame emissive lift, restored on reset
  const tuftMats = []; zed.rig.tuft.traverse(o => { if (o.isMesh && o.material && !o.userData.noOutline && o.material.emissive && !tuftMats.includes(o.material)) tuftMats.push(o.material); });
  const tuftOrig = tuftMats.map(m => ({ c: m.color.clone(), e: m.emissive.clone(), ei: m.emissiveIntensity }));
  let tuftOn = false, tuftWant = false;   // deckState() runs before S.use() (which resets) -> request, applied inside reset
  const tuftYellow = () => { tuftOn = true; for (const m of tuftMats) { m.color.set('#f4ff6a'); m.emissive.set('#ffee30'); m.emissiveIntensity = .95; } };
  const tuftRestore = () => { if (!tuftOn) return; tuftOn = false; tuftMats.forEach((m, i) => { m.color.copy(tuftOrig[i].c); m.emissive.copy(tuftOrig[i].e); m.emissiveIntensity = tuftOrig[i].ei; }); };
  const reset0 = fx.reset; fx.reset = (...a) => { for (const o of hidden) o.visible = false; spN = 0; PR.resetRings(); tuftRestore(); if (tuftWant) { tuftWant = false; tuftYellow(); } gu.fxImp.value = 0; return reset0(...a); };

  // ---------- body placement helpers ----------
  const _v = V(0, 0, 0), Yax = V(0, 1, 0);
  // re-orient a posed char so its local up axis points along `up` (world, + spin about it), then move bone `ref` onto `target`
  const orientAt = (ch, ref, target, up, spin = 0) => {
    const q = new THREE.Quaternion().setFromUnitVectors(Yax, V(...A(up)).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(Yax, spin));
    ch.root.quaternion.copy(q); ch.root.updateMatrixWorld(true); ref.getWorldPosition(_v);
    ch.root.position.add(V(...A(target)).sub(_v)); ch.root.updateMatrixWorld(true); };
  const zhead = () => zed.rig.head.getWorldPosition(V(0, 0, 0));
  const zshadow = (p, s = 1, o) => fx.contactShadow(p, s, o);

  // ---------- park layout (S16) ----------
  const TBx = 8.5, TBz = 14.5;
  const brockPos = tw(TBx - .05, 0, TBz - 1.0), zedSeat = tw(TBx + .12, 0, TBz + .62);
  const pond = T.anchors.pond, pondPos = [pond.x - .6, .02, pond.z - .4];
  const watchers = [
    { pos: tw(TBx - 3.4, 0, TBz - 1.4), rotY: 1.9, variant: 0, state: 'flat' }, { pos: tw(TBx - 2.4, 0, TBz + 3.4), rotY: 2.2, variant: 1, state: 'flat' },
    { pos: tw(TBx + 3.4, 0, TBz - 1.8), rotY: -1.9, variant: 2, state: 'flat' }, { pos: tw(TBx + 3.0, 0, TBz + 2.6), rotY: -2.6, variant: 3, state: 'flat' },
    { pos: tw(TBx - 1.6, 0, TBz - 3.4), rotY: .3, variant: 1, state: 'flat' } ];
  // Brock / Zed grip: Brock's right fist; Zed's right hand meets it. Zed sits on the south bench sipping water (left hand).
  const wrestle = (t, w, o = {}) => {
    const b = brock.pose({ pos: brockPos, rotY: 0, pose: 'arm_wrestle', wrestle: w, tableH: .79, tableZ: .92, mouth: cue.mouth(t, 'brock', o.bm || 'S'), sweat: o.sweat ?? .7,
      expr: o.bexpr, eyes: o.beyes, tremble: o.btrem }, t);
    const g = b.handR.clone(), zp = zedSeat, sip = o.sip ?? 0;
    const r = zed.pose({ pos: zp, rotY: PI, pose: 'sit', seatH: .45, prop: 'glass', propHand: 'L', glassFill: .7,
      handR: { p: [-(g.x - zp[0]), g.y - zp[1], -(g.z - zp[2])], f: 'g', pole: [1, -1, -.3] },
      handL: { p: L3a([-.28, .2, .22], [-.07, .52, .26], sip), f: 'u', pole: [-.9, -.4, -.3] },
      eyes: o.zeyes || (sip > .6 ? 'closed' : 'half'), expr: o.zexpr || 'skeptical', mouth: cue.mouth(t, 'zed', sip > .6 ? 'O' : 'S'), gaze: o.zgaze || [0, -.1] }, t);
    zshadow(zp, .9);
    return { b, r, grip: g };
  };
  const parkWatch = (t, o = {}) => {
    crowd.pose({ people: watchers.map((w, i) => Object.assign({}, w, { phase: (i * 1.618) % 1 * 2.3, speed: .85 + .3 * ((i * .618) % 1), eyes: o.eyes })) }, t);
    plum.pose({ pos: tw(TBx + 2.2, 0, TBz - 3.2), rotY: -.6, pose: 'polite_flat', sag: 1, mouth: 'S' }, t);
    biscuit.pose({ pos: tw(TBx + 1.4, 0, TBz - 3.6), rotY: -.4, pose: 'lie_flat', sag: 1 }, t);
  };

  const shots = [];
  const add = (start, name, fxp, make) => shots.push({ start, name, fx: fxp, make });

  // ===================== S16 (lines 34-37) park table: arm wrestle, table explodes, Brock into the pond =====================
  // P5: slow-mo ramp on the slam. wt(t) = ACTION time: full speed for the 2 impact frames, ramps down to 0.28x, back to 1x
  // ~.8 s later (all action after the slam - table, splinters, Brock's flight - runs on wt, so it stays one pure fn of t).
  const tSlam = Le(35) + .12, s16c = Le(35) - .08;
  const tSplash = Math.max(Ls(36) + .55, W(36, 'Respect') - .35), s16d = Math.min(tSlam + .78, tSplash - .3);
  const slowSp = u => 1 - .72 * SS(seg(u, .07, .16)) * (1 - SS(seg(u, .6, .8)));
  const wt = t => { if (t <= tSlam) return t; const u = t - tSlam, U = Math.min(u, .8), n = 32; let a = 0; for (let i = 0; i < n; i++) a += slowSp((i + .5) / n * U); return tSlam + a * U / n + Math.max(0, u - .8); };
  const wSplash = wt(tSplash);
  const brockFly = t => {   // Brock's chest path table -> pond (spinning), world V3, on action time
    const k = seg(wt(t), tSlam + .03, wSplash), a = V(brockPos[0], 1.1, brockPos[2] + .2), b = V(pondPos[0], .3, pondPos[2]);
    return a.lerp(b, k).add(V(0, Math.sin(PI * k) * 5.5, 0)); };
  const poseBrockFly = (t, mouthDef = 'O') => {
    const k = seg(wt(t), tSlam + .03, wSplash);
    if (t < tSplash) { brock.pose({ pos: brockPos, pose: 'react', eyes: 'dizzy', expr: 'panic', mouth: 'O', shadow: 0, ones: true }, t);
      orientAt(brock, brock.rig.torso || brock.root, brockFly(t), V(Math.sin(k * 11), Math.cos(k * 11), .3 * Math.sin(k * 5)), k * 9);
      return brockFly(t); }
    brock.pose({ pos: pondPos, rotY: -2.4, pose: 'crushed', mouth: cue.mouth(t, 'brock', mouthDef), hit: tSplash, hitAmp: 1.5, shadow: 0 }, t);
    return V(pondPos[0], .3, pondPos[2]);
  };
  add(gap(33), 'S16a ready noodle', 'exteriorDay', d => {
    const c = twv(TBx, .9, TBz);
    // P5: establishing crane-down from a high wide over the park onto the low-angle duel framing
    const rig = S.keys([[0, { pos: tw(TBx - 11, 9.5, TBz + 6.5), look: tw(TBx + .5, .6, TBz - 1), fov: 44 }], [d * .55, { pos: tw(TBx - 5.6, 2.4, TBz + 3.6), look: tw(TBx, .9, TBz), fov: 42 }],
      [d + .4, { pos: tw(TBx - 3.4, .8, TBz + 1.0), look: tw(TBx, 1.05, TBz), fov: 40 }]]);
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1, shadowR: 24 }); H.set({ time: 'day', view: 'exterior' }); S.use('T', t);
      wrestle(t, 0, { bexpr: 'smug' }); parkWatch(t);
      const bh = brock.anchors.head.getWorldPosition(V(0, 0, 0));
      if (t > Ls(34)) TX.callout('"Ready, {y:noodle}?"', t - Ls(34), gap(34) - Ls(34), { style: 'white', size: 64, anchor: bh, offset: [-300, -170], in: 'pop' });
      TX.callout('YEAR 1: REMATCH', Tm - .05, d, { in: 'type', at: [.05, .1], align: 'left', size: 80 });
      S.sfx('crowd_murmur', gap(33));
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });
  add(gap(34), 'S16b ready brock', 'exteriorDay', d => {
    const c = twv(TBx + .05, .95, TBz);
    const rig = S.orbit({ c: A(c), r: [3.4, 2.6], a0: 1.95, a1: 1.45, h0: -.35, h1: -.25, t0: 0, t1: d + .3, fov: 36, look: [0, .05, 0] });
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1 }); H.set({ time: 'day', view: 'exterior' }); S.use('T', t);
      const strain = seg(t, gap(34), gap(34) + .4), sip = Math.sin(PI * seg(t, Ls(35) + .55, Le(35) + .05));
      const { r } = wrestle(t, .045 * Math.sin(t * 11) * strain, { sweat: 1, bexpr: 'determined', beyes: 'squeeze', btrem: 1, sip: t > Ls(35) + .5 ? sip : 0, zexpr: 'skeptical' });
      parkWatch(t);
      const bh = brock.anchors.head.getWorldPosition(V(0, 0, 0));
      fx.sweatDrops(bh, t, gap(34) + .1, false, { r: .22, count: 4 });
      TX.callout('BROCK: {r:#%}', Tm - .1, d, { style: 'tag', size: 54, anchor: bh, offset: [240, -60], in: 'count', count: { from: 60, to: 110, dur: .9, delay: .1 }, hold: 'shake', plate: Math.floor(t * 8) % 2 ? '#a0141e' : '#3a1418' });   // P2: counts up, red stress flash + jitter
      if (t > Ls(35)) TX.callout('ZED: {c:HYDRATING}', t - Ls(35), d - (Ls(35) - gap(34)), { style: 'tag', size: 54, anchor: r.head.clone(), offset: [-260, -200], in: 'pop' });
      S.sfx('strain', gap(34) + .1); S.sfx('sip', Ls(35) + .6);
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });
  add(s16c, 'S16c SLAM', 'exteriorDay', d => {
    const c = twv(TBx + .05, .85, TBz - .1);
    // P5: tight low close-up on the grip -> on the slam a slow-mo crash-out (dolly back + widen + dutch) that tilts up after Brock
    const rig = Tm => { const t = s16c + Tm, pre = SS(seg(t, s16c, tSlam)), k = SS(seg(t, tSlam + .03, s16d + .1)), bf = brockFly(t);
      const pos = L3a(L3a(tw(TBx + 1.45, 1.12, TBz + .38), tw(TBx + 1.2, 1.04, TBz + .28), pre), tw(TBx + 5.6, 1.7, TBz + 4.4), k);
      const look = L3a(tw(TBx, .92, TBz - .05), L3a(tw(TBx - .2, 1.2, TBz), A(bf), .72), k);
      return S.R.state(pos, look, L(34, 56, k), -.1 * Math.sin(PI * k)); };
    return (Tm, t) => {
      const w = wt(t), brk = seg(w, tSlam - .04, tSlam + 1.06);
      T.set({ time: 'day', g10: 1, tableBreak: brk, shadowR: 20 }); H.set({ time: 'day', view: 'exterior' }); S.use('T', t);
      const gone = t > tSlam + .03;
      if (!gone) wrestle(t, -.2 * seg(t, s16c, tSlam - .1) - .8 * SS(seg(t, tSlam - .1, tSlam + .02)), { sweat: 1, bexpr: 'panic', beyes: 'wide' });   // P1: 3 breakdown frames, no pop
      else { poseBrockFly(t); zed.pose({ pos: zedSeat, rotY: PI, pose: 'sit', seatH: .45, prop: 'glass', propHand: 'L', eyes: 'half', expr: 'happy', mouth: 'S',
        handR: { p: [0, .82, .55], f: 'g', pole: [1, -1, -.3] }, hit: tSlam, hitAmp: .5 }, t); zshadow(zedSeat, .9); }
      parkWatch(t);
      const g = twv(TBx, .79, TBz), gr = twv(TBx, 0, TBz);
      fx.shockLines(g, w, tSlam, { size: 2.0, color: '#fff2a0' }); fx.dustPuff(gr, w, tSlam, 2.2);
      PR.dustRing(gr, w, tSlam + .02, { r: 5.5, life: 1.3 }); PR.dustRing(gr, w, tSlam + .12, { r: 3.2, life: 1.0, color: '#f0e2c8' });
      shardBurst(g, w, tSlam, { speed: 6.5, size: 1.1 }); S.sfx('bass_hit', tSlam);   // P4: splinters ON the contact frame (P5: in slow-mo)
      sparkle(g, w, { n: 14, r: [1.4, .8, 1.4], size: .35, seed: 2, rise: 1.2 });
      fx.speedLines(g, t, 1 - seg(t, tSlam + .05, tSlam + .5), { mode: 'radial', center: g, clear: .2 });
      if (t >= tSlam) TX.callout('SLAM!', t - tSlam, d, { in: 'slam', style: 'red', size: 200, at: [.5, .8], hold: 'shake' });
      impactFrame(t, tSlam); S.flash(t, [tSlam], .35);
      MG.whip(t - s16d, { dir: 1 });
      S.sfx('wood_crack', tSlam); S.sfx('impact_boom', tSlam);
      S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tSlam, .03)); return { focus: c };
    };
  });
  add(s16d, 'S16d into the pond', 'exteriorDay', d => {
    const px = pond.x - 600, pz = pond.z;
    // P5: whip-in to a side-on wide of the whole arc (table left, pond right), then a slow push onto the splash
    const rig = S.keys([[0, { pos: tw(1.2, 3.2, 19.0), look: tw(10.2, 3.4, 19.4), fov: 50 }], [tSplash - s16d, { pos: tw(3.0, 2.6, 21.0), look: tw(px - .6, 1.0, pz - .6), fov: 46 }],
      [d + .3, { pos: tw(px - 5.0, 2.1, pz - 1.5), look: tw(px - .6, .6, pz - .4), fov: 40 }]]);
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1, tableBreak: seg(wt(t), tSlam - .04, tSlam + 1.06), shadowR: 22 }); H.set({ time: 'day', view: 'exterior' }); S.use('T', t);
      const bp = poseBrockFly(t, 'O');
      zed.pose({ pos: zedSeat, rotY: PI - .5, pose: 'sit', seatH: .45, prop: 'glass', propHand: 'L', eyes: 'half', expr: 'happy', mouth: 'S',
        handR: { p: [.25, .5, .3], f: 'g', pole: [1, -1, -.3] } }, t); zshadow(zedSeat, .9);
      parkWatch(t);
      if (t < tSplash) fx.speedLines(brockFly(t + .03).sub(brockFly(t - .03)), t, .8, { center: bp, clear: .15 });
      const pw = V(pondPos[0], .05, pondPos[2]);
      fx.heavyWater(V(pondPos[0], .1, pondPos[2]), t, tSplash, { floorY: .04, g: 9.8, count: 12, size: 2.6, v: [0, 7, 0], splat: false });
      fx.shockLines(pw, t, tSplash, { size: 1.4, color: '#d8f6ff', rays: false });
      fx.dustPuff(pw, t, tSplash, 1.5, { color: '#d8f6ff', chips: false });
      PR.dustRing(pw, t, tSplash, { r: 3.6, life: 1.2, color: '#d8f4ff' }); PR.dustRing(pw, t, tSplash + .25, { r: 2.2, life: 1.0, color: '#ffffff', op: .6 });
      if (t > tSplash && t < tSplash + 1.2) sparkle(pw.clone().add(V(0, 1.2, 0)), t, { n: 16, r: [1.8, 1.2, 1.4], size: .3, seed: 4 });
      if (t > tSplash) { TX.callout('SPLASH!', t - tSplash, .9, { style: 'cyan', size: 110, at: [.8, .14], in: 'pop', out: 'fade' });
        TX.callout('"...Noodle. {y:Respect.}"', t - Math.max(Ls(36), tSplash + .2), gap(36) - Math.max(Ls(36), tSplash + .2) + .1, { style: 'white', size: 60, anchor: bp.clone().add(V(0, .3, 0)), offset: [-260, -200], in: 'pop' }); }
      MG.whip(t - s16d, { dir: 1 });
      S.sfx('whoosh', tSlam + .1); S.sfx('splash', tSplash); S.sfx('squeak', Ls(36) + .1);
      S.lights.focus(bp); S.cam(rig, Tm, S.impact(t, tSplash, .014)); return { focus: bp };
    };
  });
  add(gap(36), 'S16e table destroyed', 'exteriorDay', d => {
    const c = twv(TBx + 2, .6, TBz + 4);
    const rig = S.keys([[0, { pos: tw(TBx - 1.4, 1.2, TBz - 1.8), look: tw(TBx + .4, 1.0, TBz + 1.5), fov: 44 }], [d * .5, { pos: tw(TBx - 4.2, 2.4, TBz - 1.0), look: tw(TBx + 1.4, .8, TBz + 3.5), fov: 46 }],
      [d + .4, { pos: tw(TBx - 5.0, 5.2, TBz - 4.6), look: tw(TBx + 2.4, .3, TBz + 5.5), fov: 46 }]]);   // P6: push-in on Zed -> arc out + crane up over the wreck to the pond
    const t1 = W(37, 'Ego');
    return (Tm, t) => {
      T.set({ time: 'day', g10: 1, tableBreak: 1 }); H.set({ time: 'day', view: 'exterior' }); S.use('T', t);
      const bp = poseBrockFly(t);
      const up = seg(t, gap(36) + .1, gap(36) + .7);   // Zed gets up from the wreck, sips, smug
      const r = zed.pose({ pos: zedSeat, rotY: PI + .5, from: 'sit', to: 'stand', k: SS(up), seatH: .45, prop: 'glass', propHand: 'R', glassFill: .6,   /* P7: glass at chest height, face clear */
        handR: { p: [.32, .78 + .03 * Math.sin(t * 2), .32], f: 'g', pole: [1, -1, -.3] }, eyes: 'half', expr: 'happy', mouth: 'S' }, t);
      zshadow(zedSeat, .9); parkWatch(t, { eyes: 'open' });
      const bh = bp.clone().add(V(0, .35, 0));
      sparkle(r.head.clone().add(V(0, .3, 0)), t, { n: 8, r: [.5, .4, .5], size: .25, seed: 3 });
      TX.callout('TABLE: {r:DESTROYED}', t - W(37, 'Table'), d - (W(37, 'Table') - gap(36)), { style: 'white', size: 92, at: [.32, .16], in: 'slam' });
      if (t > t1) TX.callout('EGO: ALSO', t - t1, d - (t1 - gap(36)), { style: 'stamp', in: 'stamp', size: 100, anchor: bh, offset: [180, -150], tilt: [0, 0, -8] });
      S.sfx('drumroll_short', W(37, 'Table')); S.sfx('stamp', t1);
      const zf = r.head.clone(); S.lights.focus(c); S.cam(rig, Tm); return { focus: zf, fx: T.fxWide };
    };
  });

  // ===================== S17 (lines 38-39) gravity returns: reverse shockwave over town, 1G; Body feels light =====================
  const tW0 = W(38, 'gravity') - .1, tW1 = Le(38) + .1;     // ring converges on the park table
  const people17 = [[-14, 4.6, 'flat'], [-10, -4.6, 'crawl'], [-6, 4.8, 'flat'], [-2, -4.8, 'crawl'], [3, 4.7, 'flat'], [7, -4.8, 'flat'], [12, 4.6, 'crawl'], [16, -4.6, 'flat'],
    [21, 4.8, 'flat'], [26, -4.7, 'crawl'], [30, 4.6, 'flat'], [-18, -4.7, 'flat'], [5, 9, 'flat'], [14, 18, 'flat'], [4, 20, 'crawl'], [20, 13, 'flat']];
  add(gap(37), 'S17a gravity returns', 'exteriorDay', d => {
    // P5: sky sweep (the sky shimmers) -> tilt down into a high establishing aerial as the ring converges -> crane up and back
    const tq = tW0 - gap(37);
    const zS = tw(TBx + .3, 0, TBz + 1.4);   // P7: opens low behind Zed (silhouette against the sky), then cranes straight up over the open park
    const rig = S.keys([[0, { pos: tw(TBx + .9, .75, TBz + 3.9), look: tw(TBx - .6, 3.4, TBz - 9), fov: 44 }], [Math.max(.6, tq - .2), { pos: tw(TBx + 2.5, 9, TBz + 11), look: tw(TBx - 1, 5, TBz - 14), fov: 46 }],
      [Math.max(1.2, tq + .9), { pos: tw(TBx - 2, 28, TBz + 30), look: tw(TBx, 0, TBz - 4), fov: 46 }], [d + .4, { pos: tw(TBx - 8, 46, TBz + 40), look: tw(TBx, 0, TBz - 8), fov: 44 }]]);
    const tN = W(38, 'normal');
    return (Tm, t) => {
      const k = seg(t, tW0, tW1), R = 130 * (1 - out3(k)) + 1;
      T.set({ time: 'golden', g10: 1, front: R, frontAt: [TBx, TBz], lean: Math.max(0, 1 - Math.abs(k - .4) * 2.5), tableBreak: 1, shadowR: 60 });
      tuftWant = true; H.set({ time: 'golden', view: 'exterior' }); S.use('T', t);
      showRing(TBx, TBz, R, (1 - .6 * k) * (k > 0 && k < 1 ? 1 : 0), 16);
      crowd.pose({ people: people17.map(([x, z, st], i) => { const dist = Math.hypot(x - TBx, z - TBz), tp = tW0 + clamp(1 - dist / 130) * (tW1 - tW0), passed = t > tp;
        const jump = passed ? Math.max(0, Math.sin(PI * seg(t, tp, tp + .5))) : 0;
        return { pos: tw(x, .02 + jump * .4, z), rotY: hsh(i) * 6.28, variant: i % 4, state: passed ? (i % 3 ? 'wave' : 'stand') : st, phase: i }; }) }, t);
      const c = twv(2, 1, 2);
      fx.speedLines(twv(TBx, 0, TBz), t, k > 0 && k < 1 ? .5 : 0, { mode: 'radial', center: twv(TBx, 0, TBz), clear: .35, color: '#fff0c0' });
      sparkle(twv(0, 10, 0), t, { n: 40, r: [40, 8, 30], size: 1.6, seed: 5, rise: 2 });
      MG.gMeter(t - (tW0 - .2), Le(38) - tW0 + .9, { layout: 'pip', corner: 'tr', from: 10, to: 1, title: 'GRAVITY', unit: 'G', value: lt => 10 - 9 * SS(seg(lt, .3, .3 + tW1 - tW0)) });
      if (t > tN) TX.callout('1G', t - tN, d - (tN - gap(37)) + .1, { in: 'slam', size: 280, at: [.32, .24], style: 'green', hold: 'pulse' });
      S.flash(t, [tN + .2], .18);
      S.sfx('reverse_whoosh', tW0); S.sfx('record_scratch', tN);
      const zr = zed.pose({ pos: zS, rotY: PI + .1, pose: 'stand', eyes: 'open', expr: 'skeptical', mouth: 'S', look: [0, .45] }, t); zshadow(zS, .9);
      const fc = Tm < tq - .3 ? zr.head.clone() : c;   // P7: focus on Zed during the opening
      S.lights.focus(fc); S.cam(rig, Tm, t > tN ? S.impact(t, tN + .2, .008) : null); return { focus: fc, fx: T.fxWide };
    };
  });
  add(gap(38), 'S17b body light', 'interiorWarm', d => {
    const c = VS.anchors.centre;
    const rig = S.orbit({ c: [c.x, .7, c.z], r: [2.1, 1.7], a0: -.95, a1: -.45, h0: 1.5, h1: .9, t0: 0, t1: d + .3, fov: 42, look: [0, .15, 0] });   // P6: high 3/4 from the left, sinks as he floats
    const tLt = W(39, 'light');
    return (Tm, t) => {
      S.use('V', t);
      const lift = .9 * out3(seg(t, gap(38), Le(39))) + .05 * Math.sin(t * 3);
      body.pose({ pos: [c.x, lift, c.z], rotY: .25 + .25 * Math.sin(t * 1.3), eyes: t > tLt ? 'wide' : 'open', brow: 'raised', mouth: cue.mouth(t, 'body', 'S'), gaze: [0, .5], bob: .1, gT: Tm, lean: -.1 }, t);
      const hd = V(c.x, lift + .35, c.z);
      fx.contactShadow([c.x, 0, c.z], .6, { lift });
      sparkle(hd, t, { n: 14, r: [1.2, .8, .8], size: .18, seed: 7, rise: .6 });
      if (t > W(39, 'Wait')) TX.callout('?', t - W(39, 'Wait'), d, { style: 'yellow', size: 160, anchor: hd.clone().add(V(.1, .2, 0)), offset: [180, -150], leader: false, hold: 'wiggle' });
      if (t > tLt) TX.callout('SO... {c:LIGHT?}', t - tLt, d - (tLt - gap(38)) + .2, { style: 'white', size: 110, at: [.5, .84], in: 'pop' });
      S.lights.focus(hd); S.cam(rig, Tm); return { focus: hd };
    };
  });

  // ===================== S18 (lines 40-41) bedroom: casual hop -> through the ceiling and the roof; Mom unfazed =====================
  const tL = W(40, 'WHOAAAA') - .08;                    // launch
  const tCeil = tL + .1, tRoof = tL + .22;              // head through the ceiling / roof
  const rug = hw(3, FU, .8);
  const zedUpY = t => t < tL ? FU : FU + 19 * (t - tL) + 3 * (t - tL) * (t - tL);   // rocket: feet height
  const s18b = tL + .3;
  add(gap(39), 'S18a hop up', 'interiorWarm', d => {
    const rig = T => { const k = SS(seg(T, 0, tL - gap(39))), f = SS(seg(T, tL - gap(39) - .05, d));
      return S.R.state([600 + L(2.7, 3.3, k), L(5.7, 4.9, k) - .9 * f, -15 + L(6.4, 3.9, k)], [600 + 3, L(4.4, 4.5, k) + 2.0 * f, -15 + .8], L(46, 42, k) + 10 * f); };   // P7: real push-in on Zed, then tilt up
    return (Tm, t) => {
      const hole = seg(t, tCeil - .02, tCeil + .08);
      tuftWant = true; H.set({ time: 'golden', view: 'cutaway', ceilHole: hole, roofHole: seg(t, tRoof - .02, tRoof + .06), burst: seg(t, tCeil, tCeil + 2.5) }); S.use('H', t);
      const crouch = Math.sin(PI * seg(t, tL - .45, tL)) * .8, casual = t < tL - .45;
      const y = zedUpY(t);
      const r = zed.pose({ pos: [rug[0], y, rug[2]], rotY: .35, pose: casual ? 'stand' : (t < tL ? { stand: 1 - crouch, knees_buckle: crouch } : 'jump'), buckle: .6, jumpH: 0,
        eyes: t < tL ? 'half' : 'wide', expr: t < tL ? 'happy' : 'panic', mouth: cue.mouth(t, 'zed', 'S'), ceilY: t < tCeil ? 6.1 : null, hit: tL, ones: t > tL }, t);
      zshadow(rug, 1, { lift: y - FU });
      const head = r.head.clone();
      fx.plasterFall(hwv(3, 6.05, .8), t, tCeil, { floorY: FU, count: 9, size: 1.3 });
      fx.dustPuff(hwv(3, FU, .8), t, tL, 1.2); fx.shockLines(hwv(3, FU, .8), t, tL, { size: .9 });
      PR.dustRing(hwv(3, FU, .8), t, tL, { r: 2.0, life: .7, color: '#f4e6d8' });
      if (t > tL) fx.speedLines([0, 1], t, 1 - seg(t, tL + .5, tL + .9), { density: 1.3 });
      if (t > W(40, 'hop')) TX.callout('ONE JUMP', t - W(40, 'hop'), tL - W(40, 'hop') + .4, { style: 'white', size: 110, at: [.27, .17], in: 'type', out: 'whip' });
      impactFrame(t, tCeil, 2);
      S.sfx('boing', tL); S.sfx('crash', tCeil); S.sfx('bass_hit', tCeil); S.sfx('wood_crack', tRoof);
      const fc = t < tL ? head : hwv(3, 5.5, .8);
      S.lights.focus(fc); S.cam(rig, Tm, S.impact(t, tCeil, .025)); return { focus: fc };
    };
  });
  add(s18b, 'S18b out of the roof', 'exteriorDay', d => {
    const hr = hwv(3, 8.6, .8);
    const path = t => V(rug[0], zedUpY(t) + .9, rug[2]);
    const rig = T => { const p = path(s18b + T); return S.R.state(hw(6.2 + 1.5 * T, 9.6 + .7 * (p.y - 9.3), 5.0 + 1.5 * T), [p.x, p.y + .1, p.z], 54 + 8 * T, .06 - .1 * T); };   // P5: low crane-up off the roof, rides up with him
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'exterior', ceilHole: 1, roofHole: 1, burst: seg(t, tCeil, tCeil + 2.5) }); T.set({ time: 'golden', shadowR: 30 }); S.use('T', t);
      const p = path(t);
      zed.pose({ pos: [rug[0], zedUpY(t), rug[2]], rotY: .35, pose: 'jump', jumpH: 0, eyes: 'wide', expr: 'panic', mouth: cue.mouth(t, 'zed', 'O'), ones: true }, t);
      fx.plasterFall(hr, t, tRoof, { floorY: 0, count: 10, size: 1.8, color: '#7a4a5a', g: 9.8 });
      fx.dustPuff(hr, t, tRoof, 2.2, { chips: true });
      shardBurst(hr, t, tRoof, { speed: 7, size: 1.3 });   // P1: shingles + splinters
      for (let i = 0; i < 4; i++) fx.dustPuff(hr.clone().add(V(Math.cos(i * 1.7) * 1.1, .2 + .3 * i, Math.sin(i * 1.7) * 1.1)), t, tRoof + .05 + .06 * i, 1.1 + .3 * (i % 2), { chips: false, color: i % 2 ? '#f4e6d8' : '#e8d0c0' });
      fx.speedLines([0, 1], t, .9, { density: 1.2, center: p, clear: .12 });
      S.cam(rig, Tm, S.impact(t, s18b + .02, .018));
      trailAt(path, t, .35, 1.0); sparkle(p, t, { n: 10, r: [.8, 1.5, .8], size: .35, seed: 9 });
      TX.callout('WHOAAAA!', t - s18b, d, { style: 'orange', size: 130, at: [.5, .86], in: 'slam', hold: 'shake' });
      S.flash(t, [s18b + .02], .3); S.sfx('wind_rush', s18b);
      S.lights.focus(p); return { focus: p, fx: T.fxWide };
    };
  });
  const s18d = W(41, 'through') + .1;
  add(gap(40), 'S18c mom: not the ceiling', 'interiorWarm', d => {
    const sf = H.anchors.stoveFront;
    // P7: closer on Mom (medium, slow push) instead of a tiny wide
    const rig = S.keys([[0, { pos: [sf.x - .9, sf.y + 1.55, sf.z + 3.1], look: [sf.x - .1, sf.y + 1.25, sf.z], fov: 42 }], [d + .3, { pos: [sf.x - .55, sf.y + 1.5, sf.z + 2.3], look: [sf.x - .05, sf.y + 1.3, sf.z], fov: 40 }]]);
    const f1 = W(41, 'Not') - .1;
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'cutaway', ceilHole: 1, roofHole: 1, burst: seg(t, tCeil, tCeil + 2.5), flip: seg(t, f1, f1 + .9) }); S.use('H', t);
      const r = mom.pose({ pos: [sf.x, sf.y, sf.z + .1], rotY: -.35, pose: 'flip', flipT0: f1, flipH: .3, mouth: cue.mouth(t, 'mom'), expr: 'happy', eyes: 'half', look: [0, .35] }, t);
      const c = V(sf.x, sf.y + 1.3, sf.z);
      if (t > Ls(41)) TX.callout('"Zed! Not through the {p:ceiling!}"', t - Ls(41), Le(41) - Ls(41) + .4, { style: 'white', size: 62, at: [.5, .87], in: 'pop' });
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c };
    };
  });
  // P7: low angle from the bedroom floor up through the Zed-shaped ceiling hole, sky backlight pouring through
  const shaftTex = core.canvasTex(8, 128, (g, w, hh) => { const gr = g.createLinearGradient(0, 0, 0, hh); gr.addColorStop(0, 'rgba(255,240,200,.9)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, hh); });
  const shaft = own(noInk(new THREE.Mesh(new THREE.CylinderGeometry(.55, .95, 2.6, 28, 1, true), new THREE.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false }))));
  core.scene.add(shaft);
  const skyCard = own(noInk(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ color: '#fff4d2', side: THREE.DoubleSide, toneMapped: false })))); skyCard.rotation.x = PI / 2; core.scene.add(skyCard);   // backlight seen only through the hole
  add(s18d, 'S18d zed-shaped hole', 'interiorWarm', d => {
    const hc = hwv(3, 6.05, .8);
    const rig = S.keys([[0, { pos: hw(4.4, FU + .45, 3.1), look: hw(3.05, 6.9, .7), fov: 56, roll: 2.9 }], [d + .3, { pos: hw(4.0, FU + .9, 2.4), look: hw(3.0, 7.2, .75), fov: 52, roll: 2.85 }]]);
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'cutaway', ceilHole: 1, roofHole: 1, burst: seg(t, tCeil, tCeil + 2.5) }); S.use('H', t);
      shaft.visible = true; shaft.position.set(hc.x, hc.y - 1.3, hc.z); skyCard.visible = true; skyCard.position.set(hc.x, hc.y + .12, hc.z); shaft.material.opacity = .28 + .05 * Math.sin(t * 3);
      fx.plasterFall(hc, t, s18d - .4, { floorY: FU, count: 5, size: .9 });
      sparkle(hwv(3, 4.9, .8), t, { n: 22, r: [.8, 1.1, .8], size: .1, seed: 11, rise: .3 });
      if (t > Ls(41)) TX.callout('"Zed! Not through the {p:ceiling!}"', t - Ls(41), Le(41) - Ls(41) + .4, { style: 'white', size: 62, at: [.5, .87], in: 'pop' });
      if (Tm > .3) TX.callout('ZED-SHAPED HOLE', Tm - .3, d - .3, { style: 'tag', size: 50, anchor: hc, offset: [420, -60] });
      S.lights.focus(hc); S.cam(rig, Tm); return { focus: hc };
    };
  });


  // ===================== S19 (line 42) the jump over the town: aerial arc, chimney bounce, 0.5 m -> 5 m =====================
  const P0 = V(rug[0], 12, rug[2]), P1 = T.hopPoints[1].clone(), P2 = T.anchors.deckChimney.clone();
  const tA0 = gap(41) - .9, tB1 = W(42, 'roofs') + .05, tLand = gap(42) + .25;
  const arc = (a, b, apex, k) => { const p = a.clone().lerp(b, k), hA = apex - a.y, hB = apex - b.y, s = Math.sqrt(hA) / (Math.sqrt(hA) + Math.sqrt(hB));
    p.y = k < s ? apex - hA * ((k - s) / s) ** 2 : apex - hB * ((k - s) / (1 - s)) ** 2; return p; };
  const eFly = k => k < .5 ? .5 * Math.pow(2 * k, 1.35) : 1 - .5 * Math.pow(2 - 2 * k, 1.35);   // a touch of hang time at the apex
  const C1 = twv(0, 34, 0), C2 = twv(24, 34, 2);
  const bez = k => { const u = 1 - k; return P0.clone().multiplyScalar(u * u * u).addScaledVector(C1, 3 * u * u * k).addScaledVector(C2, 3 * u * k * k).addScaledVector(P1, k * k * k); };
  const flyPos = t => t < tB1 ? bez(eFly(seg(t, tA0, tB1))) : arc(P1, P2, P1.y + 6, seg(t, tB1, tLand));
  const flyVel = t => flyPos(t + .02).sub(flyPos(t - .02)).normalize();
  // Zed flying head-first (arms forward in the 'jump' V), chest on the path
  const poseFly = (t, o = {}) => { const v = flyVel(t), p = flyPos(t);
    zed.pose({ pos: [0, 0, 0], pose: 'jump', jumpH: 0, eyes: o.eyes || 'wide', expr: o.expr || 'happy', mouth: o.mouth || cue.mouth(t, 'zed', 'W'), ones: true }, t);
    orientAt(zed, zed.rig.upper, p, v.clone().lerp(V(0, 1, 0), o.upright || 0), o.spin || 0);
    return p; };
  add(gap(41), 'S19a aerial: ten times the leg power', 'exteriorDay', d => {
    // P5: wide establishing aerial -> swings down into a tracking cam riding over the SOUTH rooftops (ridges + chimneys slide
    // through the bottom of frame = parallax) while Zed arcs over the street
    const rig = T => { const p = flyPos(gap(41) + T), k = SS(seg(T, 0, d * .42));
      const track = [p.x - 4.2 + .8 * T, p.y + 2.6, p.z + 5.8 - .5 * T];   // above + behind: the town's roofs stream past below him
      return S.R.state(L3a(tw(-26, 24, 42), track, k), L3a(L3a(tw(6, 8, -6), A(p), .55), [p.x + 1.2, p.y - 1.2, p.z - .5], k), L(48, 46, k), -.06 * k); };
    const tR = W(42, 'roughly');
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'exterior', ceilHole: 1, roofHole: 1, burst: 1 }); T.set({ time: 'golden', shadowR: 70 }); S.use('T', t);
      const p = poseFly(t);
      S.cam(rig, Tm);
      trailAt(flyPos, t, 1.2, L(2.6, .8, SS(seg(Tm, 0, d * .42)))); sparkle(p, t, { n: 24, r: [2.5, 2, 2.5], size: .5, seed: 13 });
      fx.speedLines(flyVel(t), t, .55, { center: p, clear: .14, color: '#fff4c8' });
      if (Tm < d * .45) TX.callout('ZED', Tm - .3, d * .45 - .3, { style: 'tag', size: 46, anchor: p.clone().add(V(0, .9, 0)), offset: [170, -120] });
      if (t > Ls(42)) TX.callout('{y:10x} LEG POWER', t - Ls(42), tR - Ls(42) + .1, { style: 'white', size: 96, at: [.5, .84], in: 'slam' });
      S.sfx('wind_rush', gap(41)); S.sfx('whoosh_big', gap(41) + .3);
      S.lights.focus(p); return { focus: p, fx: { fog: { density: .0025, start: 45 } } };
    };
  });
  add(W(42, 'roughly') - .1, 'S19b alongside + pigeons', 'exteriorDay', d => {
    const t0 = W(42, 'roughly') - .1, tP = t0 + .55;
    const rig = T => { const t = t0 + T, p = flyPos(t), a = L(.6, -.15, SS(seg(T, 0, d))), r = L(4.4, 3.6, SS(seg(T, 0, d)));   // rides alongside, slow orbit
      return S.R.state([p.x + Math.sin(a) * r, p.y + .9, p.z + Math.cos(a) * r], [p.x + .4, p.y + .1, p.z], 46); };
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'exterior', ceilHole: 1, roofHole: 1, burst: 1 }); T.set({ time: 'golden', shadowR: 50 }); S.use('T', t);
      const p = poseFly(t, { expr: t > tP ? 'panic' : 'happy', eyes: 'wide' });
      flock(flyPos(tP).add(V(1.2, -.3, .2)), t, tP);
      S.cam(rig, Tm);
      trailAt(flyPos, t, .9, 1.1); sparkle(p, t, { n: 10, r: [1, 1, 1], size: .3, seed: 17 });
      fx.speedLines(flyVel(t), t, .9, { center: p, clear: .2, density: 1.2, color: '#fff4c8' });
      TX.callout('{y:~10x} HEIGHT', t - W(42, 'roughly'), d - .1, { style: 'white', size: 110, at: [.5, .83], in: 'slam' });
      if (t > tP) TX.callout('COO?!', t - tP, d - (tP - t0), { style: 'pink', size: 90, at: [.78, .26], in: 'pop', hold: 'shake' });
      S.sfx('pigeon_flap', tP);
      S.lights.focus(p); return { focus: p, fx: T.fxWide };
    };
  });
  const sV = Math.max(tB1 + .2, W(42, 'About') - .12);   // P5: cut to the comparison vista right after the chimney bounce
  add(W(42, 'One') - .1, 'S19c chimney bounce', 'exteriorDay', d => {
    const t0 = W(42, 'One') - .1;
    // P5: full-frame wide tracking of the arc down onto Plum's chimney (no split MG any more), slight dutch on the bounce
    // P8: tight follow-cam just above the roof ridges (target smoothed over the bounce), Zed big in frame
    const fp = t => flyPos(t - .08).add(flyPos(t)).add(flyPos(t + .08)).multiplyScalar(1 / 3);
    const rig = T => { const p = fp(t0 + T), k = SS(seg(T, 0, d)); return S.R.state([p.x - 3.4 + 1.2 * k, p.y + 1.4, p.z + 5.2 - .6 * k], [p.x + .4, p.y - .3, p.z], 46, .04 - .08 * k); };
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'exterior', ceilHole: 1, roofHole: 1, burst: 1 }); T.set({ time: 'golden', shadowR: 40 }); S.use('T', t);
      const near = Math.abs(t - tB1) < .12;
      let p;
      if (near) { zed.pose({ pos: A(P1), rotY: PI / 2, pose: 'knees_buckle', buckle: 1, hit: tB1, hitAmp: 1.6, eyes: 'squeeze', expr: 'happy', mouth: 'W', ones: true }, t); p = P1.clone().add(V(0, .8, 0)); zshadow(A(P1), .9); }
      else p = poseFly(t, { eyes: t > tB1 ? 'open' : 'wide', expr: 'happy' });
      S.cam(rig, Tm, S.impact(t, tB1, .022));
      trailAt(flyPos, t, .8, 1.0);
      fx.dustPuff(P1, t, tB1, 1.4); fx.shockLines(P1, t, tB1, { size: 1.2, color: '#ffe080' }); impactFrame(t, tB1, 2); S.flash(t, [tB1], .25);
      PR.dustRing(P1, t, tB1, { r: 2.2, life: .7, color: '#f6d8c8' });
      shardBurst(P1, t, tB1, { speed: 5, size: .8 });   // loose shingles off Plum's roof
      sparkle(p, t, { n: 10, r: [1, 1, 1], size: .3, seed: 19 });
      if (!near) fx.speedLines(flyVel(t), t, .55, { center: p, clear: .2 });
      if (t > W(42, 'clears')) TX.callout('CLEARS THE {y:ROOFS}', t - W(42, 'clears'), sV - W(42, 'clears') + .05, { style: 'white', size: 88, at: [.5, .85], in: 'pop', out: 'none' });
      MG.whip(t - sV, { dir: -1 });
      S.sfx('boing', tB1); S.sfx('thud_heavy', tB1);
      S.lights.focus(p); return { focus: p, fx: T.fxWide };
    };
  });
  // P5 COMPARISON VISTA (line 42 "About five metres. Yes, we're estimating."): town-edge field, lineup high-jump WR bar 2.45 m |
  // basketball hoop 3.05 m | giraffe ~5 m | Zed's jump ~5 m next to a metre ruler. Glowing height lines grow from the ruler.
  add(sV, 'S19v jump height lineup', 'exteriorDay', d => {
    const { HJ, HP, GR, ZL } = PR.LINEUP, X = PR.VX, VY = -.2;               // field ground level
    const tJ = sV + .3, tA = Math.max(tJ + .5, W(42, 'metres') - .05), tHg = tA + .22, tLd = tHg + (tA - tJ);
    const zy = t => t < tJ ? 0 : t < tA ? 5 * (1 - (1 - seg(t, tJ, tA)) ** 2) : t < tHg ? 5 - .06 * Math.sin(PI * seg(t, tA, tHg)) : t < tLd ? 5 * (1 - seg(t, tHg, tLd) ** 2) : 0;
    const rig = T => { const t = sV + T, k = SS(seg(T, 0, d)), up = SS(clamp(zy(Math.min(t, tHg)) / 5));
      return S.R.state(X(L(-4.6, -1.3, k), 1.7 + 1.3 * up, L(-14.2, -12.6, k)), X(L(-3.6, -1.1, k), 2.45 + .8 * up, 0), L(48, 49, k), -.03 + .05 * k); };
    return (Tm, t) => {
      tuftWant = true; H.set({ time: 'golden', view: 'exterior', ceilHole: 1, roofHole: 1, burst: 1 }); T.set({ time: 'golden', shadowR: 18 }); S.use('T', t);
      PR.showVista(t, { lines: { hj: SS(seg(t, sV + .05, sV + .35)), hoop: SS(seg(t, sV + .3, sV + .6)), gir: SS(seg(t, sV + .55, sV + .85)), zed: SS(seg(t, tA - .05, tA + .25)), half: SS(seg(t, sV, sV + .3)) } });
      const y = zy(t), air = t >= tJ && t < tLd, zp = X(ZL, VY + y, 0);
      const crouch = Math.sin(PI * seg(t, sV - .05, tJ + .02)) * .85, land = Math.sin(PI * seg(t, tLd, tLd + .35)) * .7;
      const r = zed.pose({ pos: zp, rotY: PI + .15, pose: air ? 'jump' : { stand: 1 - Math.max(crouch, land), knees_buckle: Math.max(crouch, land) }, buckle: .7, jumpH: 0,
        hit: t < tLd ? tJ : tLd, hitAmp: t < tLd ? .8 : 1.2, eyes: t > tA - .1 && t < tLd ? 'wide' : 'open', expr: 'happy', mouth: air ? 'W' : 'S', lean: air ? -.08 : 0 }, t);
      zshadow(X(ZL, VY, 0), 1, { lift: y });
      const hd = r.head.clone();
      fx.dustPuff(X(ZL, VY, 0), t, tJ, 1.1); PR.dustRing(X(ZL, VY, 0), t, tJ, { r: 2.4, life: .8, color: '#f0e6d0' });
      fx.dustPuff(X(ZL, VY, 0), t, tLd, 1.2); PR.dustRing(X(ZL, VY, 0), t, tLd, { r: 2.8, life: .9, color: '#f0e6d0' }); fx.shockLines(X(ZL, VY, 0), t, tLd, { size: .9 });
      if (air && t < tA) fx.speedLines([0, 1], t, .5 * (1 - seg(t, tA - .2, tA)), { center: hd, clear: .16, density: .8 });
      if (t > tA - .05 && t < tLd) sparkle(hd.clone().add(V(0, .2, 0)), t, { n: 10, r: [.7, .5, .7], size: .3, seed: 47 });
      // P6: max 2 pills on screen, staggered in AND out (the glowing height lines keep the comparison readable)
      const lab = (str, t0, t1, anchor, off) => { if (t > t0 && t < t1) TX.callout(str, t - t0, t1 - t0, { style: 'tag', size: 42, anchor, offset: off, in: 'pop', out: 'fade', outDur: .2 }); };
      const tZl = tA + .15;
      // P7: strictly sequential, never more than 2 text elements (pills + big text + stamp) on screen
      const q0 = sV + .05, q1 = sV + .5, q2 = Math.min(sV + .95, tZl - .3), q3 = tZl, q4 = tZl + .55, q5 = Math.max(W(42, 'Yes'), q4 + .4), tEnd = sV + d;
      lab('HIGH JUMP WR {y:2.45 m}', q0, q1 + .1, X(HJ, VY + 2.45, 0), [-20, -150]);
      lab('HOOP {y:3.05 m}', q1, q2 + .1, X(HP + .25, VY + 3.05, 0), [-10, -200]);
      lab('GIRAFFE {y:~5 m}', q2, q3 + .05, X(GR + 1.6, VY + 4.95, 0), [-150, -90]);
      lab('ZED {y:~5 m}', q3, q5, X(ZL, VY + y + 1.9, 0), [170, -70]);
      if (t > q4) TX.callout('0.5 m → {y:5 m}', t - q4, tEnd - q4, { style: 'white', size: 92, at: [.5, .87], in: 'slam' });
      if (t > q5) { const hit = TX.callout('ROUGH ESTIMATE', t - q5, tEnd - q5, { style: 'stamp', in: 'stamp', size: 84, at: [.26, .15], tilt: [0, 0, -7] }).hit || 0; S.sfx('stamp', q5 + hit); }
      MG.whip(t - sV, { dir: -1 });
      S.sfx('boing', tJ); S.sfx('whoosh', tJ + .05); S.sfx('thud_heavy', tLd);
      const c = V(...X(.5, 2.5, 0)); S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tLd, .012)); return { focus: c, fx: T.fxWide };
    };
  });

  // ===================== S20 (lines 43-46) roof deck: landing on the chimney, Pete is already there (ladder) =====================
  const DK = T.anchors.roofDeck, DY = DK.y;                 // deck centre (636.5, 6.2, -15)
  const petePos = [DK.x - .2, DY, DK.z + 2.4], zDeck = [DK.x - 1.4, DY, DK.z - .6];
  const chimTop = A(P2);
  // P3 rooftop acting: Pete never stands still - slow weight shift (hips + lean) and curious head tilts
  const peteLife = (t, k = 1) => ({ hipY: -.03 * k * (.5 + .5 * Math.sin(t * 1.25)), lean: .06 * k * Math.sin(t * 1.25 + .6),
    look: [.16 * k * Math.sin(t * .83 + 1.1), -.05 + .07 * k * Math.sin(t * 1.9)] });
  const zHead = (p, h = 1.2) => [p[0], p[1] + h, p[2]];
  const deckState = (o = {}) => { tuftWant = true; H.set({ time: 'golden', view: 'exterior', ceilHole: 1, roofHole: 1, burst: 1 }); T.set({ time: 'golden', shadowR: o.shadowR || 22 }); };
  add(gap(42), 'S20a landing + package', 'exteriorDay', d => {
    const c = V(DK.x - .4, DY + 1.6, DK.z - 1.2);
    const rig = S.orbit({ c: A(c), r: [9.5, 8], a0: -.7, a1: -1.35, h0: 2.4, h1: 1.4, t0: 0, t1: d + .4, fov: 42, look: [0, 0, 0] });
    return (Tm, t) => {
      deckState(); S.use('T', t);
      let p;
      if (t < tLand) p = poseFly(t, { upright: .7 });
      else { const r = zed.pose({ pos: chimTop, rotY: .9, from: 'jump', to: 'stand', t0: tLand, dur: .5, hit: tLand, hitAmp: 1.4, eyes: 'open', expr: 'happy', mouth: cue.mouth(t, 'zed', 'S') }, t); p = r.head.clone(); zshadow(chimTop, .9); }
      showLadder();
      pete.pose({ pos: petePos, rotY: -2.3, from: 'carry', to: 'offer', t0: Ls(43) - .1, dur: .45, boxDamage: 3, mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy', eyes: t > Ls(43) ? 'happy' : 'open' }, t);
      fx.dustPuff(P2, t, tLand, 1.0); fx.shockLines(P2, t, tLand, { size: 1.0 }); S.flash(t, [tLand], .14);   // P6: no inverted frame on the landing
      if (t < tLand) fx.speedLines(flyVel(t), t, .6, { center: p, clear: .2 });
      if (t > Ls(43)) TX.callout('"Package for {y:Zed!}"', t - Ls(43), Le(43) - Ls(43) + .4, { style: 'white', size: 70, anchor: pete.anchors.head.getWorldPosition(V(0, 0, 0)), offset: [240, -150], in: 'pop' });
      S.sfx('thud_heavy', tLand); S.sfx('tiny_footsteps', Ls(43) - .3);
      S.cam(rig, Tm, S.impact(t, tLand, .016)); if (t < tLand) trailAt(flyPos, t, .5, .8);
      S.lights.focus(c); return { focus: c, fx: T.fxWide };
    };
  });
  add(gap(43), 'S20b remember Pete', 'exteriorDay', d => {
    const c = V(petePos[0], DY + 1.2, petePos[2]);
    const rig = S.orbit({ c: A(c), r: [4.6, 4.0], a0: .75, a1: .3, h0: 1.5, h1: 1.1, t0: 0, t1: d + .3, fov: 40, look: [0, .05, 0] });   // P6: from the street side, strings stay above his cap
    const tF = W(44, 'always');
    return (Tm, t) => {
      deckState(); S.use('T', t);
      zed.pose({ pos: chimTop, rotY: .9, pose: 'stand', eyes: 'open', expr: 'skeptical', mouth: 'S', gaze: [.4, -.4] }, t); zshadow(chimTop, .9);
      showLadder();
      pete.pose(Object.assign({ pos: petePos, rotY: L(-1.2, .25, SS(seg(t, gap(43), gap(43) + .7))), pose: 'offer', boxDamage: 3, mouth: 'S', expr: 'happy', eyes: 'happy' }, peteLife(t)), t);
      const hd = pete.anchors.head.getWorldPosition(V(0, 0, 0));
      sparkle(hd.clone().add(V(0, .2, 0)), t, { n: 10, r: [.6, .5, .6], size: .2, seed: 29 });
      TX.callout('PETE  {y:DELIVERY #5}', t - Ls(44), d, { style: 'tag', size: 56, anchor: hd, offset: [-320, -140] });
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c, fx: T.fxWide };
    };
  });
  // P3 reaction: Zed side-eyes Pete on "always finds a way" (line-relative)
  add(W(44, 'always') - .1, 'S20b2 zed reaction', 'exteriorDay', d => {
    const t0 = W(44, 'always') - .1, tF = W(44, 'always'), hz = zHead(chimTop);
    const rig = S.glide({ p: hz, dist: 2.6, yaw: .9 + .5, dy: .1, screen: [.4, .52], fov: 36 }, { dist: 2.0, yaw: .9 + .3, dy: .2 }, 0, d + .3);
    return (Tm, t) => {
      deckState(); S.use('T', t);
      const r = zed.pose({ pos: chimTop, rotY: .9, pose: 'stand', eyes: t > tF + .5 ? 'half' : 'open', expr: 'skeptical', mouth: t > tF + .9 ? 'L' : 'S', gaze: [.7, -.3],
        look: [.25 * S.SS(seg(t, t0 + .15, t0 + .6)), -.08 * S.SS(seg(t, tF + .5, tF + .9))] }, t); zshadow(chimTop, .9);
      showLadder(); pete.pose(Object.assign({ pos: petePos, rotY: -2.75, pose: 'offer', boxDamage: 3, mouth: 'S', expr: 'happy', eyes: 'happy' }, peteLife(t)), t);
      TX.callout('ALWAYS FINDS {y:A WAY}', t - tF, d - (tF - t0), { style: 'white', size: 92, at: [.5, .85], in: 'pop' });
      S.lights.focus(r.head); S.cam(rig, Tm); return { focus: r.head.clone(), fx: T.fxWide };
    };
  });
  const tHop = gap(44) + .15, tHopL = tHop + .55;
  add(gap(44), 'S20c how did you get up here', 'exteriorDay', d => {
    const c = V((chimTop[0] + petePos[0]) / 2, DY + 1.1, (chimTop[2] + petePos[2]) / 2 + .3);
    const rig = S.keys([[0, { pos: [c.x - 3.4, c.y + 2.6, c.z + 7.6], look: A(c), fov: 42 }], [(tHopL - gap(44)) + .2, { pos: [c.x - 3.0, c.y + 1.9, c.z + 7.0], look: [c.x - .3, c.y - .1, c.z], fov: 42 }],
      [d + .3, { pos: [c.x - 2.7, c.y + 1.7, c.z + 6.6], look: [c.x - .2, c.y, c.z], fov: 42 }]]);   // P6: higher + left so Pete never fills the foreground
    return (Tm, t) => {
      deckState(); S.use('T', t);
      const k = S.SS(seg(t, tHop, tHopL)), zp = L3a(chimTop, zDeck, k); zp[1] += Math.sin(PI * seg(t, tHop, tHopL)) * .7;   /* P4: eased hop */
      const landed = t >= tHopL;
      const r = zed.pose({ pos: zp, rotY: .6, ...(landed ? { from: 'jump', to: 'stand', t0: tHopL, dur: .4 } : { from: 'stand', to: 'jump', t0: tHop - .06, dur: .22 }), hipY: -.09 * S.SS(seg(t, tHop - .25, tHop)) * (1 - seg(t, tHop, tHop + .08)), jumpH: 0, hit: tHopL, eyes: 'open', expr: 'skeptical', mouth: cue.mouth(t, 'zed', 'S'), gaze: [.5, 0] }, t);
      zshadow(landed ? zDeck : [zp[0], k > .5 ? DY : chimTop[1], zp[2]], .9, { lift: landed ? 0 : .3 });
      showLadder();
      pete.pose(Object.assign({ pos: petePos, rotY: -1.3, pose: 'carry', boxDamage: 3, mouth: 'S', expr: 'happy', hit: tHopL, hitAmp: .4 }, peteLife(t)), t);
      fx.dustPuff(zDeck, t, tHopL, .6); S.sfx('thud_heavy', tHopL, -8);
      if (t > Ls(45)) TX.callout('"How did you get {c:up here?}"', t - Ls(45), Le(45) - Ls(45) + .4, { style: 'white', size: 64, anchor: r.head.clone(), offset: [-260, -180], in: 'pop' });
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c, fx: T.fxWide };
    };
  });
  // P3 reactions inside the slow line 45: Pete grins + tilts his head, then push in on Zed for "get up here?"
  add(W(45, 'you') - .12, 'S20c2 pete grin', 'exteriorDay', d => {
    const t0 = W(45, 'you') - .12, hp = [petePos[0], DY + 1.55, petePos[2]];
    const rig = S.glide({ p: hp, dist: 2.9, yaw: -1.3 - .25, dy: -.05, screen: [.58, .5], fov: 36 }, { dist: 2.3, yaw: -1.3 - .05, dy: .05 }, 0, d + .3);
    return (Tm, t) => {
      deckState(); S.use('T', t);
      zed.pose({ pos: zDeck, rotY: .6, pose: 'stand', eyes: 'open', expr: 'skeptical', mouth: cue.mouth(t, 'zed', 'S'), gaze: [.5, 0] }, t); zshadow(zDeck, .9);
      showLadder();
      const lf = peteLife(t, 1.4), tilt = S.SS(seg(t, t0 + .2, t0 + .55)) - S.SS(seg(t, t0 + .75, t0 + 1.0)) * .4;
      const r = pete.pose(Object.assign({ pos: petePos, rotY: -1.3, pose: 'carry', boxDamage: 3, mouth: 'S', expr: 'happy', eyes: tilt > .5 ? 'happy' : 'open' }, lf,
        { look: [lf.look[0] + .3 * tilt, lf.look[1] - .12 * tilt] }), t);
      S.lights.focus(r.head); S.cam(rig, Tm); return { focus: r.head.clone(), fx: T.fxWide };
    };
  });
  add(W(45, 'get') - .12, 'S20c3 zed up here', 'exteriorDay', d => {
    const hz = zHead(zDeck);
    const rig = S.glide({ p: hz, dist: 2.7, yaw: .6 + .45, dy: .2, screen: [.42, .5], fov: 36 }, { dist: 1.9, yaw: .6 + .25, dy: .1 }, 0, d + .3);
    return (Tm, t) => {
      deckState(); S.use('T', t);
      const r = zed.pose({ pos: zDeck, rotY: .6, pose: 'stand', eyes: 'open', expr: 'skeptical', mouth: cue.mouth(t, 'zed', 'S'), gaze: [.6, .05], look: [.12, .06 * Math.sin(t * 3)] }, t); zshadow(zDeck, .9);
      showLadder(); pete.pose(Object.assign({ pos: petePos, rotY: -1.3, pose: 'carry', boxDamage: 3, mouth: 'S', expr: 'happy' }, peteLife(t)), t);
      if (t < Le(45) + .4) TX.callout('"How did you get {c:up here?}"', t - Ls(45), Le(45) - Ls(45) + .4, { style: 'white', size: 64, anchor: r.head.clone(), offset: [-260, -180], in: 'pop' });
      S.lights.focus(r.head); S.cam(rig, Tm); return { focus: r.head.clone(), fx: T.fxWide };
    };
  });
  const LX = 34, peteLadder = [600 + LX + .3, DY, -12.0];
  add(gap(45), 'S20d ladder reveal', 'exteriorDay', d => {
    const top = twv(LX, 6.6, -11.2);
    const rig = S.keys([[0, { pos: tw(37.4, 10.2, -15.4), look: tw(LX, 6.8, -11.0), fov: 44 }], [d * .55, { pos: tw(37.8, 8.2, -6.5), look: tw(LX, 4.6, -10.4), fov: 46 }],
      [d + .3, { pos: tw(38.6, 2.6, -2.8), look: tw(LX, 4.6, -10.4), fov: 48 }]]);
    const tF = W(46, 'Fragile');
    return (Tm, t) => {
      deckState({ shadowR: 26 }); S.use('T', t);
      zed.pose({ pos: zDeck, rotY: .8, pose: 'stand', eyes: 'half', expr: 'skeptical', mouth: 'S' }, t); zshadow(zDeck, .9);
      showLadder(0, 0, 0, 0, .03 * Math.sin(t * 9) * (1 - seg(t, gap(45), gap(45) + 1.5)));
      pete.pose(Object.assign({ pos: peteLadder, rotY: .25, from: 'carry', to: 'shrug', t0: tF - .2, dur: .4, boxDamage: 3, mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy' }, peteLife(t)), t);
      if (t > Ls(46)) TX.callout('LADDER', t - Ls(46), d - (Ls(46) - gap(45)), { style: 'tag', size: 64, anchor: twv(LX, 3.2, -9.7), offset: [260, -60], in: 'pop' });
      if (t > tF) TX.callout('FRAGILE', t - tF, d - (tF - gap(45)), { style: 'stamp', in: 'stamp', size: 96, at: [.85, .1], tilt: [0, 0, 9] });
      if (Tm > d * .45) TX.callout('7 m', Tm - d * .45, d * .55, { style: 'yellow', size: 70, anchor: twv(LX + .3, 2.0, -9.3), offset: [-240, 40], in: 'pop' });
      S.sfx('ladder_creak', gap(45) + .2); S.sfx('stamp', tF);
      S.lights.focus(top); S.cam(rig, Tm); return { focus: top, fx: T.fxWide };
    };
  });

  // ===================== S21 (lines 47-49) the box: parachute + note; Terms apply; Brock waves from the street =====================
  const boxPos = [DK.x - .1, DY, DK.z + .5];
  const placeBox = () => {   // Pete's FRAGILE box free on the deck (bottom centre at boxPos)
    const box = pete.props.box, tor = pete.rig.torso; box.visible = true; tor.updateWorldMatrix(true, false);
    box.position.copy(tor.worldToLocal(V(...boxPos))); const q = new THREE.Quaternion(); tor.getWorldQuaternion(q);
    box.quaternion.copy(q.invert().multiply(new THREE.Quaternion().setFromAxisAngle(Yax, .3))); box.scale.set(1, 1, 1); };
  const tOpen = gap(46) + .5;
  add(gap(46), 'S21a box opens', 'exteriorDay', d => {
    const b = V(...boxPos);
    const rig = S.keys([[0, { pos: [b.x + .5, b.y + .55, b.z + 1.0], look: [b.x, b.y + .2, b.z], fov: 40 }], [d * .45, { pos: [b.x + .7, b.y + 1.1, b.z + 1.9], look: [b.x, b.y + .6, b.z], fov: 42 }],
      [d + .3, { pos: [b.x + 2.6, b.y + 2.2, b.z + 6.2], look: [b.x - .2, b.y + 1.2, b.z - .4], fov: 42 }]]);
    return (Tm, t) => {
      deckState(); S.use('T', t);
      const wow = t > tOpen + .2;
      zed.pose({ pos: [b.x - .9, DY, b.z - .5], rotY: 1.0, pose: 'kneel', eyes: wow ? 'wide' : 'open', expr: wow ? 'panic' : 'skeptical', mouth: wow ? 'O' : 'S',
        handR: { p: [.1, .5, .5], f: 'g', pole: [1, -.5, 0] } }, t); zshadow([b.x - .9, DY, b.z - .5], .9);
      pete.pose(Object.assign({ pos: [b.x + 1.0, DY, b.z - .7], rotY: -1.0, pose: 'stand', box: 'free', boxDamage: 3, mouth: 'S', expr: 'happy', eyes: 'happy' }, peteLife(t)), t);
      placeBox();
      showChute([b.x, DY + .02, b.z], seg(t, tOpen, tOpen + 1.2), t, { rotY: .3 });
      showLadder();
      fx.dustPuff(b, t, tOpen, .5, { chips: false }); sparkle(b.clone().add(V(0, .6, 0)), t, { n: 12, r: [.5, .5, .5], size: .15, seed: 31 });
      if (t > tOpen + .4) TX.callout('"For when gravity is {r:OFF}"', t - (tOpen + .4), d - (tOpen + .4 - gap(46)), { style: 'white', size: 66, anchor: b.clone().add(V(.3, .8, .1)), offset: [-300, -140], in: 'pop' });
      S.sfx('parachute_flutter', tOpen); S.sfx('drumroll', gap(46)); S.sfx('sparkle', tOpen + .35, -4); S.sfx('reverse_whoosh', tOpen + .3, -12);   // P4: magic float under the hovering note
      const c = b.clone().add(V(0, .5, 0)); S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tOpen, .008)); return { focus: c, fx: T.fxWide };
    };
  });
  // P3 reaction: Zed (kneeling at the box) looks from the parachute up to Pete - '...?'
  add(W(47, 'coming') - .05, 'S21a2 zed ...?', 'exteriorDay', d => {
    const tq = W(47, 'coming'), zp = [boxPos[0] - .9, DY, boxPos[2] - .5], hz = zHead(zp, .85);
    const rig = S.glide({ p: hz, dist: 2.4, yaw: .25, dy: .25, screen: [.4, .55], fov: 36 }, { dist: 1.8, yaw: .45, dy: .3 }, 0, d + .3);
    return (Tm, t) => {
      deckState(); S.use('T', t); const b = V(...boxPos), up = S.SS(seg(t, tq + .1, tq + .5));
      const r = zed.pose({ pos: zp, rotY: 1.0, pose: 'kneel', eyes: up > .5 ? 'half' : 'wide', expr: 'skeptical', mouth: up > .5 ? 'L' : 'O', gaze: [.6, .3 * up], look: [.2 * up, .25 * up],
        handR: { p: [.1, .5, .5], f: 'g', pole: [1, -.5, 0] } }, t); zshadow(zp, .9);
      pete.pose(Object.assign({ pos: [b.x + 1.0, DY, b.z - .7], rotY: -1.0, pose: 'stand', box: 'free', boxDamage: 3, mouth: 'S', expr: 'happy', eyes: 'happy' }, peteLife(t)), t);
      placeBox(); showChute([b.x, DY + .02, b.z], 1, t, { rotY: .3 }); showLadder();
      TX.callout('...?', t - tq, 1.2, { style: 'yellow', size: 110, at: [.8, .2], in: 'pop', out: 'fade' });
      S.lights.focus(r.head); S.cam(rig, Tm); return { focus: r.head.clone(), fx: T.fxWide };
    };
  });
  add(gap(47), 'S21b terms apply', 'exteriorDay', d => {
    const b = V(...boxPos), pp = [b.x + 1.0, DY, b.z - .7], c = V(pp[0] - .4, DY + 1.3, pp[2]);
    const rig = S.glide({ p: A(c), dist: 4.0, yaw: -.35, dy: .3, screen: [.55, .5], fov: 40 }, { dist: 3.2, yaw: -.05, dy: .15 }, 0, d + .3);
    const tT = W(48, 'Terms');
    return (Tm, t) => {
      deckState(); S.use('T', t);
      zed.pose({ pos: [b.x - .9, DY, b.z - .5], rotY: 1.0, from: 'kneel', to: 'stand', t0: gap(47) + .1, dur: .6, eyes: 'half', expr: 'skeptical', mouth: 'S', gaze: [.6, .1] }, t);
      zshadow([b.x - .9, DY, b.z - .5], .9);
      const r = pete.pose(Object.assign({ pos: pp, rotY: -.5, pose: 'thumbs_up', box: 'free', boxDamage: 3, mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy' }, peteLife(t, .7)), t);
      placeBox(); showChute([b.x, DY + .02, b.z], 1, t, { rotY: .3 }); showLadder();
      sparkle(r.handR.clone(), t, { n: 6, r: [.15, .15, .15], size: .2, seed: 37 });
      TX.callout('FREE WITH EVERY DELIVERY', t - Ls(48), tT - Ls(48), { style: 'green', size: 76, at: [.36, .16], in: 'pop' });
      S.sfx('ding', W(48, 'Free'));
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c, fx: T.fxWide };
    };
  });
  // P3 reaction: hard cut to Zed's squint on "Terms apply"
  add(W(48, 'Terms') - .08, 'S21b2 zed terms squint', 'exteriorDay', d => {
    const tT = W(48, 'Terms'), zp = [boxPos[0] - .9, DY, boxPos[2] - .5], hz = zHead(zp);
    const rig = S.glide({ p: hz, dist: 1.9, yaw: .35, dy: .05, screen: [.45, .5], fov: 34 }, { dist: 1.5, yaw: .5, dy: .02 }, 0, d + .3);
    return (Tm, t) => {
      deckState(); S.use('T', t); const b = V(...boxPos), sq = S.SS(seg(t, tT + .1, tT + .45));
      const r = zed.pose({ pos: zp, rotY: 1.0, pose: 'stand', eyes: 'half', expr: 'skeptical', mouth: sq > .5 ? 'L' : 'S', gaze: [.6, .1], look: [.1 - .1 * sq, -.1 * sq] }, t); zshadow(zp, .9);
      pete.pose(Object.assign({ pos: [b.x + 1.0, DY, b.z - .7], rotY: -.5, pose: 'thumbs_up', box: 'free', boxDamage: 3, mouth: cue.mouth(t, 'pete', 'S'), expr: 'happy' }, peteLife(t, .7)), t);
      placeBox(); showChute([b.x, DY + .02, b.z], 1, t, { rotY: .3 }); showLadder();
      TX.callout('*TERMS APPLY', t - tT, d - .08, { style: 'tag', size: 46, at: [.3, .88], in: 'type' });
      S.sfx('record_scratch', tT, -10);
      S.lights.focus(r.head); S.cam(rig, Tm); return { focus: r.head.clone(), fx: T.fxWide };
    };
  });
  const brockStreet = tw(37.5, -.12, -1.5);
  add(gap(48), 'S21c respect noodle', 'exteriorDay', d => {
    const b = V(...boxPos);
    const bs = brockStreet;   // P8: medium on Brock waving up at the roof (low angle from the north curb side), slow push
    const rig = S.keys([[0, { pos: [bs[0] + 1.6, .9, bs[2] - 5.6], look: [bs[0] + .1, 1.05, bs[2]], fov: 40 }], [d + .4, { pos: [bs[0] + 1.2, .85, bs[2] - 4.6], look: [bs[0], 1.1, bs[2]], fov: 38 }]]);
    return (Tm, t) => {
      deckState({ shadowR: 30 }); S.use('T', t);
      const ze = [DK.x + 2.0, DY, DK.z + 3.4], pe = [DK.x + 3.0, DY, DK.z + 3.3];
      zed.pose({ pos: ze, rotY: .2, pose: 'stand', eyes: 'open', expr: 'happy', mouth: 'S', look: [0, -.4], handR: { p: [.4, 1.3, .1], f: 'g', pole: [1, 0, 0] } }, t); zshadow(ze, .9);
      pete.pose({ pos: pe, rotY: .1, pose: 'wave', box: 'none', mouth: 'S', expr: 'happy', look: [0, -.4] }, t);
      showLadder();
      brock.pose({ pos: brockStreet, rotY: PI - .2, pose: 'wave', waveHz: 3, mouth: cue.mouth(t, 'brock', 'S'), expr: 'happy', sweat: .5, look: [0, .5] }, t);
      const bh = brock.anchors.head.getWorldPosition(V(0, 0, 0));
      fx.sweatDrops(bh, t, gap(48) + .2, false, { r: .2, g: 32.8, count: 2 });
      if (t > Ls(49)) TX.callout('"Respect, {y:noodle!}"', t - Ls(49), d - (Ls(49) - gap(48)), { style: 'white', size: 66, at: [.62, .16], in: 'pop' });   // P8: no leader over his face
      TX.callout('(still wet)', Tm - .2, d, { style: 'tag', size: 42, anchor: bh.clone().add(V(0, -.6, 0)), offset: [-380, -20] });
      const c = V(brockStreet[0], 1, brockStreet[2]);
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c, fx: T.fxWide };
    };
  });

  // ===================== S22 (lines 50-51 + end beat) gravity switching off: Zed floats, grabs the chimney =====================
  const tEndV = (cue.total ?? Le(51)) + 2.0;   // P6: video length = VO total + .4 (world.js) -> card must fit inside it
  const tOff = W(50, 'off') + .05, tGrab = W(50, 'Hold'), tCard = Le(51) + .1;   // P7: card after line 51, holds to the end (video ends VO.total + 2)
  const chimEdge = V(P2.x + .55, P2.y - .05, P2.z + .45);      // chimney cap corner Zed grips
  const zFlexPos = [P2.x + 1.3, DY, P2.z + 1.6];
  const poseZ22 = (t) => {
    if (t < tOff) { const r = zed.pose({ pos: zFlexPos, rotY: .5, pose: 'flex', eyes: 'open', expr: 'happy', mouth: 'S', fistL: 1 }, t); zshadow(zFlexPos, .9); return r.head.clone(); }
    if (t < tGrab) { const lift = .9 * ease.inCubic(seg(t, tOff, tGrab));
      const r = zed.pose({ pos: [zFlexPos[0], DY + lift, zFlexPos[2]], rotY: .5, from: 'flex', to: 'jump', k: seg(t, tOff, tOff + .35), jumpH: 0, eyes: 'wide', expr: 'panic', mouth: 'O' }, t);
      zshadow(zFlexPos, .9, { lift }); return r.head.clone(); }
    // hold: hands on the chimney cap, body floats up like a flag (upside down, feet in the sky), gently swaying
    const sw = .25 * Math.sin((t - tGrab) * 2.2), up = V(.35 + sw, 1, .25).normalize();
    zed.pose({ pos: [0, 0, 0], pose: 'jump', jumpH: 0, eyes: 'wide', expr: 'panic', mouth: cue.mouth(t, 'zed', 'W'), sweat: .8 }, t);
    const q = new THREE.Quaternion().setFromUnitVectors(Yax, up.clone().negate()).multiply(new THREE.Quaternion().setFromAxisAngle(Yax, .6));
    zed.root.quaternion.copy(q); zed.root.updateMatrixWorld(true);
    const hm = zed.anchors.handL.getWorldPosition(V(0, 0, 0)).add(zed.anchors.handR.getWorldPosition(V(0, 0, 0))).multiplyScalar(.5);
    zed.root.position.add(chimEdge.clone().sub(hm)); zed.root.updateMatrixWorld(true);
    { const h = zhead(), need = P2.y + 1.0 - h.y; zed.root.position.add(V(.22, Math.max(0, need), .22)); zed.root.updateMatrixWorld(true); }   // P6: head clear of the chimney cap
    return zhead();
  };
  const tuftFloat = (t, k) => { if (k <= 0) return; const tf = zed.rig.tuft; tf.rotation.z += .3 * k * Math.sin(t * 5); tf.rotation.x += .2 * k * Math.sin(t * 3.3); tf.scale.y *= 1 + .15 * k; };   // rotation/scale only (pose() resets them)
  add(gap(49), 'S22a gravity off?', 'exteriorDay', d => {
    const c = V(P2.x + .9, DY + 1.6, P2.z + 1.2);
    const rig = S.keys([[0, { pos: [c.x + 2.5, c.y - .4, c.z + 6.5], look: A(c), fov: 42 }], [d * .6, { pos: [c.x + 4.5, c.y + 1.5, c.z + 8.5], look: [c.x, c.y + .6, c.z], fov: 44 }],
      [d + .4, { pos: [c.x + 4.5, c.y + 3.2, c.z + 8.5], look: [c.x - .3, c.y + 1.2, c.z], fov: 44 }]]);
    return (Tm, t) => {
      deckState({ shadowR: 26 }); S.use('T', t);
      const hd = poseZ22(t);
      tuftFloat(t, seg(t, W(50, 'gravity'), tOff));   // the tuft floats before his feet do
      const pl = ease.inCubic(seg(t, tOff + .2, tGrab + .6));
      pete.pose({ pos: [P2.x + 3.3, DY + .9 * pl, P2.z + 2.8], rotY: -.9, from: 'stand', to: 'react', t0: tOff + .1, dur: .3, box: 'none', mouth: 'S', expr: t > tOff + .2 ? 'surprised' : 'happy', shadow: 1 - seg(t, tOff, tOff + .5) }, t);
      showChute([boxPos[0] + 2.4, DY + .02 + 1.2 * ease.inCubic(seg(t, tOff, tOff + 1.6)), boxPos[2] + .4], 1, t, { rotY: .3, note: false });
      showLadder();
      if (t > tOff - .2) floatUp([P2.x + 1.5, DY, P2.z + 2], t, tOff - .2, { r: 4, avoid: A(zed.root.getWorldPosition(V(0, 0, 0))) });
      shardBurst(V(P2.x + 1.2, DY + .1, P2.z + 1.0), t, tOff, { g: -1.1, speed: 2.6, size: .8, life: 9 });   // P5: deck splinters + shingles drift UP (0G)
      for (let i = 0; i < 3; i++) fx.dustPuff(V(P2.x + .5 + i * 1.1, DY, P2.z + 1.4 + (i % 2) * .9), t, tOff - .1 + .07 * i, .9 + .4 * (i % 2), { chips: true });   // P1: dust under the lift-off
      sparkle(hd, t, { n: 16, r: [1.6, 1.2, 1.6], size: .25, seed: 41, rise: .8 });
      if (t > W(50, 'Next')) TX.callout('NEXT TIME...', t - W(50, 'Next'), tOff - W(50, 'Next'), { style: 'white', size: 90, at: [.05, .12], align: 'left', in: 'type' });
      if (t > tOff) { TX.callout('0G?!', t - tOff, d - (tOff - gap(49)), { style: 'cyan', size: 190, at: [.75, .2], in: 'slam', hold: 'wiggle' }); fx.speedLines([0, 1], t, .35 * (1 - seg(t, tOff, tOff + 1.2))); }
      if (t > tGrab) TX.callout('HOLD ON!', t - tGrab, d - (tGrab - gap(49)), { style: 'red', size: 110, at: [.3, .84], in: 'pop', hold: 'shake' });
      S.sfx('reverse_suction', tOff - .1); S.sfx('grab', tGrab + .25);
      S.lights.focus(c); S.cam(rig, Tm); return { focus: c, fx: T.fxWide };
    };
  });
  add(gap(50), "S22b where's the ladder", 'exteriorDay', d => {
    const c = chimEdge.clone().add(V(.2, .6, .2));
    const tLad = gap(50) + .2;
    // P6: stays on Zed floating upside down for all of line 51; under the end card a slow pull-back keeps him in the lower half
    const rig = S.keys([[0, { pos: [c.x + 2.0, c.y + .5, c.z + 3.4], look: [c.x, c.y + .2, c.z], fov: 42 }], [tCard - .5 - gap(50), { pos: [c.x + 2.8, c.y + .8, c.z + 4.6], look: [c.x - .2, c.y + .9, c.z], fov: 42 }],
      [tCard + .2 - gap(50), { pos: [c.x + 4.2, c.y + .6, c.z + 7.0], look: [c.x - .8, c.y + 2.8, c.z], fov: 48 }],   // P8: Zed already low in frame when the title lands
      [Math.max(d, tEndV - gap(50)) + .2, { pos: [c.x + 4.8, c.y + .5, c.z + 7.9], look: [c.x - .9, c.y + 3.1, c.z], fov: 48 }]]);   // P7: Zed low in frame, title in the free sky
    return (Tm, t) => {
      deckState({ shadowR: 26 }); S.use('T', t);
      const hd = poseZ22(t); tuftFloat(t, 1);
      const pf = seg(t, gap(50), gap(50) + 3);
      const lk = seg(t, tLad, tLad + 4); showLadder(-1.5 * lk, 2.5 * lk * lk + 6 * lk * lk, 2 * lk, -.4 * lk, .8 * lk);   // the ladder drifts away
      showChute([boxPos[0] + 2.8, DY + 1.4 + 1.8 * pf, boxPos[2] + .8], 1, t, { rotY: .3 + t * .2, note: false });
      floatUp([P2.x + 1.5, DY, P2.z + 2], t, tOff - .2, { r: 4, avoid: A(zed.root.getWorldPosition(V(0, 0, 0))) });
      shardBurst(V(P2.x + 1.2, DY + .1, P2.z + 1.0), t, tOff, { g: -1.1, speed: 2.6, size: .8, life: 9 });
      sparkle(hd, t, { n: 16, r: [1.6, 1.2, 1.6], size: .25, seed: 43, rise: .8 });
      fx.sweatDrops(hd, t, Ls(51), false, { r: .3, g: 32.8, count: 3 });
      if (t > Ls(51)) TX.callout('"Pete... where\'s the {y:ladder?}"', t - Ls(51), tCard - Ls(51) + .2, { style: 'white', size: 58, at: [.5, .86], in: 'pop', out: 'fade' });
      if (t > tCard) { const hit = TX.callout('NEXT: {c:GRAVITY OFF?}', t - tCard, 99, { in: 'slam', size: 112, at: [.5, .12], hold: 'none', outline: 1.3 }).hit || 0;   // P6: normal colours, no inverted frame
        S.flash(t, [tCard + hit], .12); S.sfx('end_sting', tCard + hit); }
      S.lights.focus(c); S.cam(rig, Tm, S.impact(t, tCard + .1, .012)); return { focus: c, fx: T.fxWide };
    };
  });

  // ---------- finalize: durations from the next start (last shot runs to the end of the video) ----------
  shots.sort((a, b) => a.start - b.start);
  return shots.map((s, i) => { const end = i + 1 < shots.length ? shots[i + 1].start : Le(51) + 3.6; const fn = s.make(end - s.start);
    return { start: s.start, name: s.name, fx: s.fx, fn }; });
}
