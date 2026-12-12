// W07 SET E/F — harbour docks + downtown plaza (Fight 2, Day-5 rematch, the cold open). PBR + HDRI, Gerstner water.
// Origin O = (1500, 0, 0). Local: land x < 0 (quay top y 0), water x > 0 (surface y -1.6). Quay edge runs along z.
//   Pier (wood, on pilings) x 0..90 at z -70; 3 STS gantry cranes (52 m) on the quay edge at z 10 / 45 / 80; container
//   yard x -20..-80, z 0..110; 2 warehouses; moored freighter at z 150; plaza x -60..-150, z -70..-10 with fountain,
//   bus stop, mid-rise towers (one is 17 storeys = 54 m: anchors.tower17); Brock's rooftop on the office block at
//   x -36, z -34 (roof y 16.2: anchors.roof); city skyline backdrop x -300..-500.
// build(ctx, LD) -> { group, origin, anchors, W(p), set(p), update(t, cam), water, rings(list), bodies(list), boards, mood: 'sunset', ... }
//   set({ night, boards: 'default'|'vex'|'face'|'off', fire 0..1 (fire glow on the water), debris, dust, cracks })
import makeKit from './kit.js';
export default async function build(ctx, LD) {
  const { core } = ctx; const K = await makeKit(ctx, LD); const { THREE, PI, hash, mesh, box, cyl } = K;
  const O = new THREE.Vector3(1500, 0, 0);
  const group = new THREE.Group(); group.position.copy(O); core.scene.add(group); group.visible = false;
  const W = p => new THREE.Vector3(...p).add(O);
  const conc = K.tex('brushed_concrete', { color: '#c9c2b6' }), quayM = K.tex('concrete_pavers', { color: '#c8c0b2' }), asph = K.tex('asphalt_02', { color: '#9a9a9a' });
  const planks = K.tex('weathered_brown_planks', { color: '#d0b89a' }), steelM = new THREE.MeshStandardMaterial({ color: '#3b3f46', metalness: .7, roughness: .45 });
  const roadCrack = K.tex('road_damaged', { color: '#a0a0a0' });
  // ---------- water ----------
  const water = K.water({ size: 2400, seg: 240, y: -1.6, amp: .55, colDeep: '#0b2f4a', colShallow: '#1d6f7a' }); water.mesh.position.set(O.x, -1.6, O.z); core.scene.add(water.mesh); water.mesh.visible = false;
  // ---------- quay, pier, bollards, fenders ----------
  mesh(group, box(400, 3.6, 420, 4), conc, [-200, -1.8, 20]);
  mesh(group, box(160, .06, 300, 3), quayM, [-80, .02, 0]);
  mesh(group, box(18, .06, 300, 4), asph, [-22, .03, 0]);   // quay road
  const boll = new THREE.InstancedMesh(new THREE.CylinderGeometry(.3, .36, .8, 12), steelM, 30); boll.castShadow = true; const m4 = new THREE.Matrix4();
  for (let i = 0; i < 30; i++) { m4.makeTranslation(-1.2, .4, -140 + i * 10); boll.setMatrixAt(i, m4); } group.add(boll);
  const fend = new THREE.InstancedMesh(new THREE.BoxGeometry(.6, 2.4, 1.6), new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: .9 }), 40);
  for (let i = 0; i < 40; i++) { m4.makeTranslation(.25, -1.4, -150 + i * 7.5); fend.setMatrixAt(i, m4); } group.add(fend);
  // pier on pilings
  mesh(group, box(90, .5, 12, 2), planks, [45, -.25, -70]);
  { const pil = new THREE.InstancedMesh(new THREE.CylinderGeometry(.35, .35, 6, 10), K.tex('bark_brown_02', { color: '#6a5a4a' }), 60); pil.castShadow = true; let n = 0;
    for (let x = 3; x < 90; x += 6) for (const z of [-75.5, -64.5]) { m4.makeTranslation(x, -3.2, z); pil.setMatrixAt(n++, m4); } pil.count = n; group.add(pil); }
  // ---------- STS gantry cranes ----------
  const craneM = new THREE.MeshPhysicalMaterial({ color: '#d2402e', metalness: .5, roughness: .4, clearcoat: .4 }), craneW = new THREE.MeshPhysicalMaterial({ color: '#eeeae2', metalness: .4, roughness: .45, clearcoat: .3 });
  const cranes = [];
  for (const [z, ry] of [[10, 0], [45, 0], [80, 0]]) { const c = new THREE.Group(); c.position.set(-8, 0, z); group.add(c);
    for (const lz of [-7, 7]) for (const lx of [-9, 9]) mesh(c, box(1.4, 38, 1.4, 2), craneM, [lx, 19, lz]);
    for (const lz of [-7, 7]) { mesh(c, box(20, 1.6, 1.4, 2), craneM, [0, 37, lz]); mesh(c, box(20, 1.2, 1.2, 2), craneW, [0, 12, lz]); }
    for (const lx of [-9, 9]) mesh(c, box(1.2, 1.2, 15.4, 2), craneM, [lx, 30, 0]);
    // boom over the water + back reach
    { const bm = new THREE.Group(); bm.position.set(1, 40, 0); bm.rotation.z = 1.22; c.add(bm); mesh(bm, box(64, 2.2, 3.2, 2), craneW, [32, 0, 0]); for (const k of [16, 40]) mesh(bm, box(1.2, 2.4, 3.4, 1), craneM, [k, 0, 0]); }   // boom raised (idle STS): keeps the giants' heads clear
    mesh(c, box(10, 6, 7, 2), craneM, [-8, 42, 0]);   // machinery house
    mesh(c, box(1, 16, 1, 2), craneW, [-2, 48, 0]);
    mesh(c, box(3, 2.4, 2.4, 2), new THREE.MeshPhysicalMaterial({ color: '#2a2e36', roughness: .2, metalness: .5 }), [2.5, 37.4, 0]);   // cab
    cranes.push(c); }
  // ---------- containers ----------
  { const cols = ['#c0392b', '#2a5bd0', '#e8a21f', '#2a9d8f', '#7a8a96', '#8e3a8e', '#d86a2a', '#3d6a3a'];
    const corr = core.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 8) { const gr = g.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#d8d8d8'); gr.addColorStop(.5, '#ffffff'); gr.addColorStop(1, '#b8b8b8'); g.fillStyle = gr; g.fillRect(x, 0, 8, h); }
      g.fillStyle = 'rgba(90,60,40,.25)'; for (let i = 0; i < 30; i++) g.fillRect(hash(i) * w, hash(i + 4) * h, 6 + hash(i + 8) * 20, 2 + hash(i + 2) * 6); });
    corr.wrapS = corr.wrapT = THREE.RepeatWrapping;
    const cm = new THREE.MeshStandardMaterial({ map: corr, roughness: .55, metalness: .45 });
    const N = 150, im = new THREE.InstancedMesh(new THREE.BoxGeometry(12.2, 2.6, 2.45), cm, N); im.castShadow = im.receiveShadow = true; let n = 0;
    for (let r = 0; r < 9 && n < N; r++) for (let c = 0; c < 6 && n < N; c++) { const hgt = 1 + Math.floor(hash(r * 7 + c) * 4); for (let k = 0; k < hgt && n < N; k++) {
      m4.compose(new THREE.Vector3(-30 - c * 13.5, 1.3 + k * 2.6, 6 + r * 11 + (k % 2) * .2), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), PI / 2), new THREE.Vector3(1, 1, 1));
      im.setMatrixAt(n, m4); im.setColorAt(n, new THREE.Color(cols[Math.floor(hash(n * 3.3) * cols.length)])); n++; } }
    im.count = n; group.add(im); }
  // ---------- facade material (canvas windows, emissive at night) ----------
  const facade = (base, frame, rows = 16, colsN = 8, seed = 0) => { const lit = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const cw = w / colsN, rh = h / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < colsN; c++) { if (hash(r * 13 + c * 7 + seed) < .45) { g.fillStyle = hash(r + c + seed) < .6 ? '#ffd29a' : '#bcd4ff'; g.fillRect(c * cw + cw * .18, r * rh + rh * .2, cw * .64, rh * .55); } } });
    const col = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const cw = w / colsN, rh = h / rows;
      for (let r = 0; r < rows; r++) for (let c = 0; c < colsN; c++) { g.fillStyle = frame; g.fillRect(c * cw + cw * .14, r * rh + rh * .16, cw * .72, rh * .63); const t = hash(r * 5 + c * 11 + seed);
        g.fillStyle = `rgb(${70 + t * 30},${100 + t * 30},${130 + t * 30})`; g.fillRect(c * cw + cw * .18, r * rh + rh * .2, cw * .64, rh * .55); }
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let r = 0; r < rows; r++) g.fillRect(0, r * rh, w, 3); });
    const rough = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e0e0e0'; g.fillRect(0, 0, w, h); const cw = w / colsN, rh = h / rows; g.fillStyle = '#101010'; for (let r = 0; r < rows; r++) for (let c = 0; c < colsN; c++) g.fillRect(c * cw + cw * .18, r * rh + rh * .2, cw * .64, rh * .55); });
    for (const t of [lit, col, rough]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; }
    return new THREE.MeshStandardMaterial({ map: col, roughnessMap: rough, roughness: 1, metalness: .15, emissiveMap: lit, emissive: '#ffffff', emissiveIntensity: 0, envMapIntensity: 1.1 }); };
  const facMs = [facade('#d8cfc0', '#9a9086', 16, 8, 1), facade('#b8c2cc', '#606a74', 20, 10, 2), facade('#c87a5a', '#e8ded0', 14, 7, 3), facade('#e8e2d4', '#3a3f48', 18, 9, 4)];
  const facDim = [[8, 16], [10, 20], [7, 14], [9, 18]];   // [cols, floors] per facade texture; 3 m bays, 3.2 m floors
  const towerBox = (x, z, w, d, h, mi) => { const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position; const [cn, fl] = facDim[mi];
    for (let i = 0; i < uv.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)); const u = ax > .5 ? (p.getZ(i) + d / 2) : (p.getX(i) + w / 2), v = p.getY(i) + h / 2;
      uv.setXY(i, ay > .5 ? .01 : u / (cn * 3), ay > .5 ? .01 : v / (fl * 3.2)); }
    return mesh(group, g, facMs[mi], [x, h / 2, z]); };
  // plaza towers (one 17 storeys = 54 m), office block with Brock's roof
  const plazaT = [[-80, -95, 22, 20, 54, 1], [-118, -92, 24, 22, 66, 0], [-150, -60, 20, 26, 44, 3], [-150, -16, 22, 24, 58, 2], [-118, 18, 24, 20, 36, 1], [-80, 16, 18, 16, 28, 3]];
  const towers = plazaT.map(([x, z, w, d, h, mi]) => ({ mesh: towerBox(x, z, w, d, h, mi), x, z, w, d, h }));
  for (const t of towers) { mesh(group, box(t.w + .6, 1, t.d + .6, 1), conc, [t.x, t.h + .5, t.z]); }
  // office block + Brock's rooftop
  const office = towerBox(-36, -34, 18, 14, 16, 3);
  
  { const rp = new THREE.Group(); rp.position.set(-36, 16.2, -34); group.add(rp);
    mesh(rp, box(17.4, .1, 13.4, 2), K.tex('asphalt_02', { color: '#6a6a6a' }), [0, .05, 0]);
    for (const sx of [-1, 1]) mesh(rp, box(.3, 1.0, 14, 1), conc, [sx * 8.85, .5, 0]); for (const sz of [-1, 1]) mesh(rp, box(18, 1.0, .3, 1), conc, [0, .5, sz * 6.85]);
    mesh(rp, box(3, 2.8, 2.6, 1), conc, [-5.5, 1.4, -3.5]); mesh(rp, box(1, 2, .08, 1), new THREE.MeshStandardMaterial({ color: '#3a4a5a', roughness: .5 }), [-5.5, 1.1, -2.17]);   // stair hut
    for (const [x, z] of [[1, -4], [4, -4], [1, 3]]) { mesh(rp, box(2.2, 1.5, 1.6, 1), K.tex('metal_plate', { color: '#7d848c' }), [x, .85, z]); mesh(rp, box(2.24, .5, .05, 1), new THREE.MeshStandardMaterial({ color: '#2a2e34', roughness: .8 }), [x, .9, z + .81]); mesh(rp, cyl(.55, .55, .1, 16), steelM, [x + .3, 1.65, z]); }
    mesh(rp, cyl(1.6, 1.6, 3, 16), new THREE.MeshStandardMaterial({ color: '#6b4a32', roughness: .85 }), [5.5, 3.6, 2.5]); mesh(rp, new THREE.ConeGeometry(1.75, 1.1, 16), conc, [5.5, 5.6, 2.5]);
    for (const [lx, lz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mesh(rp, cyl(.08, .08, 2.1, 6), steelM, [5.5 + lx, 1.05, 2.5 + lz]);
    mesh(rp, cyl(.05, .08, 7, 6), steelM, [-7, 3.5, 5]);
    // P2 rooftop dressing: pipe railing on the parapet, second water tank, vents, antenna light, skylight
    const railM = new THREE.MeshStandardMaterial({ color: '#d8d2c4', metalness: .6, roughness: .35 });
    for (const sx of [-1, 1]) { mesh(rp, cyl(.035, .035, 13.4, 8), railM, [sx * 8.85, 1.95, 0], [PI / 2, 0, 0]); mesh(rp, cyl(.035, .035, 18, 8), railM, [0, 1.95, sx * 6.85], [0, 0, PI / 2]); }
    for (let i = -4; i <= 4; i++) for (const sz of [-1, 1]) mesh(rp, cyl(.03, .03, .95, 6), railM, [i * 2, 1.47, sz * 6.85]);
    for (let i = -3; i <= 3; i++) for (const sx of [-1, 1]) mesh(rp, cyl(.03, .03, .95, 6), railM, [sx * 8.85, 1.47, i * 2]);
    const wood = K.tex('weathered_brown_planks', { color: '#a07050' });
    mesh(rp, cyl(1.2, 1.2, 2.4, 16), wood, [-1.5, 3.0, 4.6]); mesh(rp, new THREE.ConeGeometry(1.3, .8, 16), new THREE.MeshStandardMaterial({ color: '#3a3a40', roughness: .6 }), [-1.5, 4.6, 4.6]);
    for (const [lx, lz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mesh(rp, cyl(.06, .06, 1.8, 6), steelM, [-1.5 + lx * .8, .9, 4.6 + lz * .8]);
    for (const [x, z] of [[-3, -5], [3, 5.5], [7, -5.5]]) { mesh(rp, cyl(.25, .25, .9, 12), steelM, [x, .45, z]); mesh(rp, cyl(.4, .4, .12, 12), steelM, [x, .95, z]); }
    mesh(rp, box(3.2, .5, 2.2, 1), new THREE.MeshPhysicalMaterial({ color: '#2c4a66', roughness: .05, metalness: .3, clearcoat: 1 }), [-2, .3, -1]);
    const beacon = mesh(rp, new THREE.SphereGeometry(.12, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }), [-7, 7.05, 5], [0, 0, 0], 1, false); beacon.userData.outline = false; }
  // neighbour roofs at different heights with tanks (layers of depth behind Brock)
  for (const [x, z, w, d, h, mi] of [[-30, -70, 14, 14, 22, 0], [-48, -100, 16, 16, 12, 2], [-20, -100, 12, 12, 26, 1], [-14, -36, 10, 14, 10, 3]]) { towerBox(x, z, w, d, h, mi); mesh(group, box(w + .6, 1, d + .6, 1), conc, [x, h + .5, z]);
    const tk = new THREE.Group(); tk.position.set(x + w * .2, h + 1, z - d * .2); group.add(tk); mesh(tk, cyl(1.4, 1.4, 2.8, 14), K.tex('weathered_brown_planks', { color: '#8a5a3a' }), [0, 3.0, 0]); mesh(tk, new THREE.ConeGeometry(1.5, .9, 14), new THREE.MeshStandardMaterial({ color: '#2e2e34' }), [0, 4.8, 0]);
    for (const [lx, lz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) mesh(tk, cyl(.07, .07, 1.6, 6), steelM, [lx, .8, lz]); }
  // warehouses
  for (const [x, z, w, d] of [[-50, 130, 40, 26], [-100, 120, 30, 34]]) { mesh(group, box(w, 10, d, 3), K.tex('brushed_concrete', { color: '#b8b0a2' }), [x, 5, z]);
    const rf = mesh(group, box(w + 1, .4, d + 1, 2), new THREE.MeshStandardMaterial({ color: '#8a96a4', metalness: .6, roughness: .45 }), [x, 10.6, z]); }
  // moored freighter
  let ship = null;
  { const sh = new THREE.Group(); ship = sh; sh.position.set(18, -1.6, 150); group.add(sh); const hullM = new THREE.MeshPhysicalMaterial({ color: '#23324a', roughness: .5, clearcoat: .3 });
    const s = new THREE.Shape(); s.moveTo(-60, 0); s.lineTo(52, 0); s.quadraticCurveTo(64, 0, 70, 8); s.lineTo(-62, 8); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 22, bevelEnabled: false }); g.translate(0, -4, -11); g.rotateY(PI / 2); LD.worldUV(g, 4); mesh(sh, g, hullM);
    mesh(sh, box(22, .4, 130, 4), new THREE.MeshStandardMaterial({ color: '#7a2a22', roughness: .7 }), [0, -3.9, 0]);
    mesh(sh, box(18, 14, 12, 2), K.tex('white_planks_clean', { color: '#ecebe6' }), [0, 11, -50]); mesh(sh, box(19, 1.2, 13, 1), new THREE.MeshStandardMaterial({ color: '#2a2e36' }), [0, 15.5, -50]); mesh(sh, cyl(1.6, 1.8, 7, 14), new THREE.MeshStandardMaterial({ color: '#c0392b', roughness: .5 }), [0, 21, -54]); }
  // plaza: paving, fountain, bus stop, benches, lamps, trees
  mesh(group, box(100, .08, 70, 3), K.tex('concrete_pavers', { color: '#e8dccb' }), [-105, .04, -40]);
  { const f = new THREE.Group(); f.position.set(-105, 0, -40); group.add(f); mesh(f, cyl(7, 7.3, .8, 40, 2), conc, [0, .4, 0]); const wm = new THREE.MeshPhysicalMaterial({ color: '#2a7a8a', roughness: .05, transmission: 0, clearcoat: 1 });
    mesh(f, cyl(6.4, 6.4, .1, 40), wm, [0, .72, 0]); mesh(f, cyl(.8, 1.2, 3, 16), conc, [0, 1.5, 0]); mesh(f, cyl(2.2, 1.6, .5, 24), conc, [0, 3.0, 0]); }
  { const bs = new THREE.Group(); bs.position.set(-62, 0, -12); group.add(bs); const glass = new THREE.MeshStandardMaterial({ color: '#9fc4d8', roughness: .05, metalness: .3, transparent: true, opacity: .35 });
    mesh(bs, box(5, .12, 1.8, 1), steelM, [0, 2.6, 0]); for (const sx of [-1, 1]) mesh(bs, box(.1, 2.6, .1, 1), steelM, [sx * 2.4, 1.3, -.8]); mesh(bs, box(4.8, 2.2, .05, 1), glass, [0, 1.3, -.85]);
    mesh(bs, box(3.6, .1, .5, 1), planks, [0, .5, -.5]); const ad = core.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#6a2cff'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('GROW', w / 2, h * .4); g.fillText('-MAX', w / 2, h * .52); });
    mesh(bs, box(1.4, 2.0, .2, 1), new THREE.MeshStandardMaterial({ map: ad, emissiveMap: ad, emissive: '#ffffff', emissiveIntensity: .6 }), [2.0, 1.3, -.3]); }
  const S = await K.model('street_lamp_01');
  const lampPos = [];
  for (let i = 0; i < 10; i++) { const l = S.clone(true); l.scale.setScalar(1.6); const x = i < 6 ? -4 : -60 - (i - 6) * 26, z = i < 6 ? -120 + i * 40 : -8; l.position.set(x, 0, z); l.rotation.y = i < 6 ? -PI / 2 : PI; group.add(l); lampPos.push(W([x + (i < 6 ? 1 : 0), 5.6, z])); }
  for (const [x, z, s] of [[-70, -30, 1.1], [-70, -52, 1.2], [-140, -30, 1.1], [-140, -52, 1], [-90, -66, 1.2], [-122, -66, 1.1]]) K.tree(group, [x, 0, z], s, (x * z) | 0);
  for (const [x, z, r, c] of [[-14, 30, 0, '#e9e6df'], [-14, 60, 0, '#b8262b'], [-26, 40, PI, '#22385a'], [-26, -20, PI, '#e8b51f'], [-14, -50, 0, '#2a8a86'], [-26, 90, PI, '#4a4f57'], [-62, -24, PI / 2, '#c8cdd3'], [-90, -9, PI / 2, '#7a1c24']]) K.car(group, [x, 0, z], r, c);
  // ---------- city skyline backdrop (land side, no shadows) ----------
  for (let i = 0; i < 22; i++) { const x = -260 - hash(i * 3.1) * 240, z = -260 + i * 26 + hash(i) * 10, w = 24 + hash(i + 7) * 20, h = 60 + hash(i * 5.3) * 120; const m = towerBox(x, z, w, 22 + hash(i + 2) * 10, h, i % 4); m.castShadow = false; }
  // billboards on two plaza towers (Vex appears on all screens)
  const boardTex = (k) => core.canvasTex(1024, 512, (g, w, h) => { const c = [['#6a2cff', '#ff3ad0', 'GROW-MAX'], ['#1aa7ff', '#2affc8', 'VOLT & CO.'], ['#ff8a2a', '#ffd23a', 'NOODLE NOOK']][k]; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.font = `bold ${h * .3}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c[2], w / 2, h / 2); });
  const boards = [[-80, -84.7, 0, 18, 30], [-150, -3.7, 0, 16, 34], [-118, 7.7, PI, 18, 22], [-139.7, -60, PI / 2, 16, 26]].map(([x, z, ry, w, y], i) => {
    const t0 = boardTex(i % 3); const m = new THREE.MeshStandardMaterial({ map: t0, emissiveMap: t0, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: .35 });
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; group.add(g); mesh(g, box(w + .8, w * .5 + .8, .5, 1), steelM, [0, 0, -.2]); const s = mesh(g, new THREE.PlaneGeometry(w, w * .5), m, [0, 0, .06], [0, 0, 0], 1, false); s.userData.outline = false;
    return { mat: m, def: t0 }; });
  let faceTex = null;
  const deb = K.debris(group, 200), dust = K.puffs(group, 80);
  const anchors = { quay: [-3, 0, 20], pier: [40, 0, -70], plaza: [-105, 0, -40], fountain: [-105, 0, -40], busStop: [-62, 0, -12], roof: [-36, 16.2, -34], roofEdge: [-36, 16.2, -27.6],
    tower17: [-80, 0, -95], cranes: cranes.map(c => [c.position.x, 0, c.position.z]), water: [40, -1.6, 20], docksOpen: [-30, 0, -40] };
  // P3: small harbour boats (scale cues for the giants): boats([{p:[x,y,z] local, ry, col}]) — unused hidden
  const boatL = [...Array(5)].map((_, i) => { const b = new THREE.Group(); group.add(b); b.visible = false;
    const hs = new THREE.Shape(); hs.moveTo(-3, 0); hs.lineTo(2.6, 0); hs.quadraticCurveTo(3.6, .2, 4.2, 1.3); hs.lineTo(-3.2, 1.3); hs.closePath();
    const hg = new THREE.ExtrudeGeometry(hs, { depth: 2.4, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }); hg.translate(0, -.7, -1.2);
    const hullM = new THREE.MeshPhysicalMaterial({ color: ['#f4f2ec', '#c0392b', '#2a4a7a', '#f2c230', '#2a8a7a'][i], roughness: .35, clearcoat: 1 });
    mesh(b, hg, hullM); mesh(b, box(2.2, 1.5, 2, 1), new THREE.MeshStandardMaterial({ color: '#eeeae0', roughness: .6 }), [-.8, 1.3, 0]);
    mesh(b, box(2.3, .5, 2.1, 1), new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: .3 }), [-.8, 1.7, 0]); mesh(b, cyl(.05, .05, 3, 6), steelM, [-1.2, 3.2, 0]);
    mesh(b, box(7.6, .18, 2.6, 1), new THREE.MeshStandardMaterial({ color: '#1a1a1a' }), [.5, -.6, 0]); return b; });
  function boats(list = []) { boatL.forEach((b, i) => { const v = list[i]; b.visible = !!v; if (v) { b.position.set(...v.p); b.rotation.set(v.rx || 0, v.ry || 0, v.rz || 0); b.scale.setScalar(v.s || 1); } }); }
  // P3: water look (dark reflective sunset water + sun glitter path). waterLook({}) restores defaults.
  const WL0 = { deep: '#0b2f4a', shal: '#1d6f7a', dk: .55, glit: 0, foam: 1, env: 1, rough: .06, sun: [0, .1, -1], glitCol: '#ffb060' };
  function waterLook(o = {}) { const q = Object.assign({}, WL0, o), U = water.U; U.uDeep.value.set(q.deep); U.uShal.value.set(q.shal); U.uDk.value = q.dk; U.uGlit.value = q.glit; U.uFoam.value = q.foam;
    U.uSunW.value.set(...q.sun).normalize(); U.uGlitCol.value.set(q.glitCol); water.mat.envMapIntensity = q.env; water.mat.roughness = q.rough; U.uCrestR.value = q.crestR ?? .8; water.mat.specularIntensity = q.spec ?? 1; }
  function set(p = {}) { const night = !!p.night; facMs.forEach(m => { m.emissiveIntensity = night ? 1.2 : 0; });
    const bm = p.boards || 'default'; boards.forEach(b => { if (bm === 'off') { b.mat.emissiveIntensity = 0; return; } const tx = bm === 'default' ? b.def : (p.boardTex || b.def); b.mat.map = b.mat.emissiveMap = tx; b.mat.emissiveIntensity = 1.1; b.mat.needsUpdate = true; });
    deb.set(p.debris || []); dust.set(p.dust || []); }
  // P5: declutter per shot. show({ cranes:[on,on,on], ship }) ; world.use() resets to all on.
  const show = (o = {}) => { cranes.forEach((c, i) => { c.visible = o.cranes ? !!o.cranes[i] : true; }); if (ship) ship.visible = o.ship ?? true; };
  return { group, origin: O, W, anchors, set, waterLook, boats, show, ship, water, lamps: lampPos, towers, cranes, mood: 'sunset',
    rings: l => water.rings(l), bodies: l => water.bodies(l), update(t, cam) { water.mesh.visible = group.visible; water.update(t, cam); } };
}
