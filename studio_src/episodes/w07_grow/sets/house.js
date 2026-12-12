// W07 SET B — Zed's house + street (porch, front garden, kitchen window, attic bedroom with dormer), PBR + HDRI look.
// Origin = O (set group position). Local axes: street along X at z = +14 (road z 11..17), sidewalk z 9.4..11, front lawn
// z 0..9.4, house footprint x -6..6, z -8..0, porch z 0..2.6. 1.5 storeys: eave 4.4 m, ridge 6.6 m (so 7 m Zed is taller).
// build(ctx, LD) -> { group, origin, anchors, set(p), update(t), mood: 'morning', props }
//   set({ roofHole: {x,z,r} | null  (local; hides roof tiles inside r, shows broken battens + edge tiles),
//         roofBurst 0..1 (tiles thrown up from the hole), night bool (windows glow), door 0..1 open, gate 0..1 })
//   anchors (local [x,y,z]): porch [0,.45,1.4], door [0,.45,.05], steps [0,0,3.1], lawn [-4,0,5], lawnR [5,0,5.5], gate [0,0,9.4],
//     sidewalk [0,0,10.2], road [0,0,14], roofHole [1.6,4.9,-2.4] (bedroom under the front slope), attic floor y 2.9,
//     kitchenWin [-4.2,1.6,.02], fence z 9.3
import makeKit from './kit.js';
export default async function build(ctx, LD) {
  const { core } = ctx; const K = await makeKit(ctx, LD); const { THREE, PI, hash, mesh, box, cyl } = K;
  const O = new THREE.Vector3(-1500, 0, 0);
  const group = new THREE.Group(); group.position.copy(O); core.scene.add(group); group.visible = false;
  // ---------- materials ----------
  const siding = K.tex('white_planks_clean', { color: '#f6e2a8', normalScale: [1, 1] });
  const sidingB = K.tex('white_planks_clean', { color: '#bfe0d4' }), sidingC = K.tex('white_planks_clean', { color: '#f2c6b4' }), sidingD = K.tex('white_planks_clean', { color: '#d4d8f0' });
  const roofM = K.tex('clay_roof_tiles_02', { color: '#e8b8a0' }), roofG = K.tex('clay_roof_tiles_02', { color: '#9aa2a8' });
  const trimM = new THREE.MeshStandardMaterial({ color: '#fbf8f0', roughness: .55 });
  const deckM = K.tex('wood_floor', { color: '#d8c4a8' });
  const grassM = K.tex('leafy_grass', { color: '#c8e0a0' });
  const asphalt = K.tex('asphalt_02', { color: '#9a9a9a' }), pavers = K.tex('concrete_pavers', { color: '#e0dad0' }), curbM = K.tex('brushed_concrete', { color: '#cfcac2' });
  const brickM = K.tex('red_brick', {});
  const glassM = new THREE.MeshStandardMaterial({ color: '#8fa6bb', roughness: .03, metalness: .55, envMapIntensity: 1.3 });
  const winGlowM = new THREE.MeshStandardMaterial({ color: '#2a2018', emissive: '#ffbf70', emissiveIntensity: 0, roughness: .4 });
  const doorM = new THREE.MeshPhysicalMaterial({ color: '#1f8a86', roughness: .35, clearcoat: .8, clearcoatRoughness: .1 });
  const soilM = new THREE.MeshStandardMaterial({ color: '#4a3424', roughness: 1 });
  const flowerMs = ['#ff5a7a', '#ffd23a', '#ffffff', '#b06aff', '#ff8a3a'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: .6 }));

  // ---------- ground: lawn, path, sidewalk, road ----------
  const ground = new THREE.Group(); group.add(ground);
  mesh(ground, box(80, .1, 26, 3), grassM, [0, -.05, -3.6]);
  mesh(ground, box(1.6, .1, 6.8, 1.2), pavers, [0, .005, 6.0]);
  mesh(ground, box(120, .3, 1.8, 1.5), pavers, [0, .0, 10.3]);
  mesh(ground, box(120, .32, .25, 1), curbM, [0, .0, 11.3]);
  mesh(ground, box(140, .1, 7, 6), asphalt, [0, -.08, 14.6]);
  mesh(ground, box(120, .3, 1.8, 1.5), pavers, [0, .0, 19]);
  mesh(ground, box(120, .32, .25, 1), curbM, [0, .0, 18.0]);
  mesh(ground, box(80, .1, 24, 3), grassM, [0, -.05, 31.5]);
  { const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(2.2, .14).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: '#f2efe6', roughness: .7 }), 24); dash.receiveShadow = true;
    const m4 = new THREE.Matrix4(); for (let i = 0; i < 24; i++) { m4.makeTranslation(-60 + i * 5.2, -.025, 14.6); dash.setMatrixAt(i, m4); } ground.add(dash); }

  // ---------- house builder (hero + neighbours) ----------
  function house(par, x0, z0, ry, sid, hero) {
    const H = new THREE.Group(); H.position.set(x0, 0, z0); H.rotation.y = ry; par.add(H);
    const W = 12, D = 8, EAVE = 4.4, RIDGE = 6.6, over = .5;
    // walls with window/door openings: build as wall slabs around openings (simple: solid walls + window units proud of the wall)
    mesh(H, box(W, EAVE, D, 2), sid, [0, EAVE / 2, -D / 2]);
    // gable ends (triangles)
    for (const sx of [-1, 1]) { const s = new THREE.Shape(); s.moveTo(-D / 2, 0); s.lineTo(D / 2, 0); s.lineTo(0, RIDGE - EAVE); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: .3, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(sx * W / 2 - (sx > 0 ? .3 : 0) + (sx > 0 ? 0 : 0), EAVE, -D / 2); LD.worldUV(g, 2); mesh(H, g, sid); }
    mesh(H, box(W + .2, .35, D + .2, 1), trimM, [0, .17, -D / 2]);     // plinth
    mesh(H, box(W + .3, .18, D + .3, 1), trimM, [0, EAVE - .05, -D / 2]);   // frieze board
    for (const sx of [-1, 1]) for (const sz of [0, -D]) mesh(H, box(.22, EAVE, .22, 1), trimM, [sx * (W / 2 + .02), EAVE / 2, sz + (sz ? -.02 : .02)]);
    // windows: frame + mullion cross + glass + sill; night glow pane behind
    const win = (x, y, z, w, h, side = 1, rotY = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; H.add(g);
      mesh(g, box(w + .24, h + .24, .1, 1), trimM, [0, 0, .04]); const gl = mesh(g, new THREE.PlaneGeometry(w, h), glassM, [0, 0, .1], [0, 0, 0], 1, false);
      const gw = mesh(g, new THREE.PlaneGeometry(w, h), winGlowM, [0, 0, .095], [0, 0, 0], 1, false);
      mesh(g, box(.06, h, .06, 1), trimM, [0, 0, .12]); mesh(g, box(w, .06, .06, 1), trimM, [0, 0, .12]); mesh(g, box(w + .4, .08, .22, 1), trimM, [0, -h / 2 - .14, .1]);
      for (const sx of [-1, 1]) mesh(g, box(.45, h + .1, .05, 1), new THREE.MeshStandardMaterial({ color: hero ? '#2a6f8a' : '#5a6a7a', roughness: .5 }), [sx * (w / 2 + .38), 0, .06]);   // shutters
      return g; };
    for (const sx of [-1, 1]) win(sx * 3.6, 2.0, .03, 1.5, 1.6);
    for (const sx of [-1, 1]) win(sx * 3.6, 2.0, -D - .03, 1.5, 1.6, 1, PI);
    for (const sz of [-2, -6]) { win(W / 2 + .03, 2.0, sz, 1.3, 1.5, 1, PI / 2); win(-W / 2 - .03, 2.0, sz, 1.3, 1.5, 1, -PI / 2); }
    // door (glass panel) + transom
    const door = new THREE.Group(); door.position.set(-.55, 0, .06); H.add(door);
    mesh(door, box(1.1, 2.3, .08, 1), doorM, [.55, 1.15, 0]); mesh(door, new THREE.PlaneGeometry(.6, 1.1), glassM, [.55, 1.45, .05], [0, 0, 0], 1, false);
    mesh(door, new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshStandardMaterial({ color: '#d9b24a', metalness: 1, roughness: .2 }), [.95, 1.1, .08]);
    mesh(H, box(1.5, 2.6, .12, 1), trimM, [0, 1.25, .02]);
    // roof: two slopes made of 1 m tile panels (instanced -> holes), barge boards, ridge cap
    const pitch = Math.atan2(RIDGE - EAVE, D / 2), slopeL = Math.hypot(D / 2 + over, (RIDGE - EAVE) * (1 + over / (D / 2)));
    const nx = W + 2 * over, nu = Math.ceil(nx), nv = Math.ceil(slopeL);
    const panels = []; const tileG = LD.worldUV(new THREE.BoxGeometry(1.0, .1, 1.0), 1);
    const im = new THREE.InstancedMesh(tileG, hero ? roofM : roofG, nu * nv * 2); im.castShadow = im.receiveShadow = true; H.add(im);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    let k = 0; for (const s of [1, -1]) for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) {
      const along = (v + .5) / nv * slopeL, x = -nx / 2 + (u + .5) * nx / nu, zl = s * (D / 2 + over - along * Math.cos(pitch)), y = EAVE - over * Math.tan(pitch) + along * Math.sin(pitch);
      e.set(s * pitch, 0, 0); q.setFromEuler(e); const p = new THREE.Vector3(x, y + .06, zl - D / 2); m4.compose(p, q, new THREE.Vector3(nx / nu * 1.02, 1, slopeL / nv * 1.04)); im.setMatrixAt(k, m4); panels.push({ k, p, s, m: m4.clone() }); k++; }
    mesh(H, box(nx + .1, .22, .3, 1), roofM, [0, RIDGE + .12, -D / 2]);
    // chimney
    if (hero) { mesh(H, box(1.0, 3.2, 1.0, 1), brickM, [-3.8, RIDGE - .2, -D / 2 - 1.4]); mesh(H, box(1.2, .2, 1.2, 1), trimM, [-3.8, RIDGE + 1.45, -D / 2 - 1.4]); }
    // dormer (front slope, the attic bedroom window)
    const dorm = new THREE.Group(); dorm.position.set(1.6, EAVE + .2, -1.3); H.add(dorm);
    mesh(dorm, box(2.2, 1.7, 2.4, 1), sid, [0, .65, -.6]);
    { const s = new THREE.Shape(); s.moveTo(-1.35, 0); s.lineTo(1.35, 0); s.lineTo(0, 1.0); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 2.8, bevelEnabled: false }); g.translate(0, 1.45, -2.2); LD.worldUV(g, 1); mesh(dorm, g, hero ? roofM : roofG); }
    { const g = new THREE.Group(); g.position.set(0, .7, .62); dorm.add(g); mesh(g, box(1.4, 1.1, .1, 1), trimM); mesh(g, new THREE.PlaneGeometry(1.15, .85), glassM, [0, 0, .06], [0, 0, 0], 1, false);
      mesh(g, new THREE.PlaneGeometry(1.15, .85), winGlowM, [0, 0, .055], [0, 0, 0], 1, false); mesh(g, box(.05, .85, .05, 1), trimM, [0, 0, .08]); }
    // porch: deck, steps, posts, railing with balusters, shed roof
    const porch = new THREE.Group(); H.add(porch);
    mesh(porch, box(7.2, .4, 2.6, 1.5), deckM, [0, .2, 1.3]);
    for (let i = 0; i < 3; i++) mesh(porch, box(1.8, .15, .35, 1), deckM, [0, .07 + i * .13 - .0, 2.75 + (2 - i) * .32 - .64]);
    for (const x of [-3.45, -1.0, 1.0, 3.45]) mesh(porch, box(.2, 2.6, .2, 1), trimM, [x, 1.7, 2.45]);
    mesh(porch, box(7.6, .15, 3.0, 1), trimM, [0, 3.06, 1.3]); mesh(porch, box(7.8, .12, 3.2, 1), hero ? roofM : roofG, [0, 3.2, 1.35], [-.12, 0, 0]);
    const bal = new THREE.InstancedMesh(new THREE.BoxGeometry(.06, .8, .06), trimM, 40); bal.castShadow = true; let bi = 0;
    for (const [xa, xb] of [[-3.4, -1.05], [1.05, 3.4]]) { mesh(porch, box(xb - xa, .08, .12, 1), trimM, [(xa + xb) / 2, 1.25, 2.45]); mesh(porch, box(xb - xa, .06, .1, 1), trimM, [(xa + xb) / 2, .5, 2.45]);
      for (let x = xa + .15; x < xb - .05 && bi < 40; x += .17) { m4.makeTranslation(x, .87, 2.45); bal.setMatrixAt(bi++, m4); } }
    for (const sx of [-1, 1]) { mesh(porch, box(.08, .08, 2.4, 1), trimM, [sx * 3.45, 1.25, 1.25]); for (let z = .2; z < 2.4 && bi < 40; z += .34) { m4.makeTranslation(sx * 3.45, .87, z); bal.setMatrixAt(bi++, m4); } }
    bal.count = bi; porch.add(bal);
    // porch light + house number
    const lamp = mesh(porch, box(.18, .3, .12, 1), new THREE.MeshStandardMaterial({ color: '#fff0c8', emissive: '#ffc070', emissiveIntensity: 0 }), [1.0, 2.3, .14]);
    return { H, im, panels, door, porch, lamp, dorm, EAVE, RIDGE, D, W };
  }
  const hero = house(group, 0, 0, 0, siding, true);
  const neigh = [house(group, -19, -1, 0, sidingB), house(group, 19, -.5, 0, sidingC), house(group, -14, 38, PI, sidingD), house(group, 4, 38.5, PI, sidingB), house(group, 22, 38, PI, sidingC)];

  // ---------- garden: flower beds, shrubs, fence + gate, mailbox, gnome, trees ----------
  const garden = new THREE.Group(); group.add(garden);
  for (const sx of [-1, 1]) { mesh(garden, box(4.2, .14, 1.4, 1), soilM, [sx * 3.4, .02, .9 + 2.0]);
    const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11, 0), flowerMs[(sx + 1) / 2 | 0], 40); fl.castShadow = true;
    const fl2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.1, 0), flowerMs[2 + ((sx + 1) / 2 | 0)], 40);
    const m4 = new THREE.Matrix4(); for (let i = 0; i < 40; i++) { m4.makeTranslation(sx * 3.4 + (hash(i + sx * 7) - .5) * 3.8, .32 + hash(i * 3) * .2, 2.9 + (hash(i * 5 + sx) - .5) * 1.1); fl.setMatrixAt(i, m4); m4.makeTranslation(sx * 3.4 + (hash(i * 2 + sx * 9) - .5) * 3.8, .3 + hash(i * 7) * .2, 2.9 + (hash(i * 11 + sx) - .5) * 1.1); fl2.setMatrixAt(i, m4); }
    garden.add(fl, fl2); }
  const [shrub, lampSrc, gnome, mailboxSrc] = await Promise.all([K.model('shrub_04'), K.model('street_lamp_01'), K.model('garden_gnome'), Promise.resolve(null)]);
  { const bb = new THREE.Box3().setFromObject(shrub), sz = bb.getSize(new THREE.Vector3()), kk = 1.0 / Math.max(sz.x, sz.y, sz.z);
    for (const [x, z, s] of [[-5.2, 2.6, 1.1], [-2.2, 2.8, .9], [2.2, 2.8, .9], [5.2, 2.6, 1.1], [-6.4, .6, 1.3], [6.4, .6, 1.3], [-7.5, 8.4, 1.2], [7.5, 8.4, 1.2]]) { const c = shrub.clone(true); c.scale.setScalar(kk * s * 1.3); c.position.set(x, 0, z); c.rotation.y = hash(x) * 6; garden.add(c); } }
  { const gn = gnome.clone(true), bb = new THREE.Box3().setFromObject(gn), sz = bb.getSize(new THREE.Vector3()); gn.scale.setScalar(.45 / sz.y); gn.position.set(-2.6, 0, 6.2); gn.rotation.y = .5; garden.add(gn); }
  // picket fence along the sidewalk with a gate gap at the path
  { const pick = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, 1.0, .04), trimM, 160); pick.castShadow = true; let n = 0; const m4 = new THREE.Matrix4();
    for (let x = -10; x <= 10; x += .18) { if (Math.abs(x) < .95) continue; m4.makeTranslation(x, .55, 9.3); pick.setMatrixAt(n++, m4); } pick.count = n; garden.add(pick);
    for (const [xa, xb] of [[-10, -.9], [.9, 10]]) for (const y of [.35, .8]) mesh(garden, box(xb - xa, .07, .05, 1), trimM, [(xa + xb) / 2, y, 9.25]);
    for (const sx of [-1, 1]) mesh(garden, box(.14, 1.25, .14, 1), trimM, [sx * .95, .62, 9.3]); }
  // mailbox
  { const mb = new THREE.Group(); mb.position.set(1.4, 0, 9.0); garden.add(mb); mesh(mb, box(.1, 1.1, .1, 1), trimM, [0, .55, 0]); mesh(mb, new THREE.CylinderGeometry(.18, .18, .5, 16, 1, false, 0, PI).rotateZ(PI / 2).rotateY(PI / 2), new THREE.MeshPhysicalMaterial({ color: '#c0392b', roughness: .35, clearcoat: .6 }), [0, 1.15, 0]);
    mesh(mb, box(.36, .2, .5, 1), new THREE.MeshPhysicalMaterial({ color: '#c0392b', roughness: .35, clearcoat: .6 }), [0, 1.05, 0]); }
  // trees + street lamps + parked car
  for (const [x, z, s, sd] of [[-9, 4, 1.15, 1], [9.5, 5, 1.0, 2], [-30, 7, 1.2, 3], [30, 6, 1.1, 4], [-11, 21.5, 1.0, 5], [12, 21.5, 1.1, 6], [-36, 23, 1.2, 7], [36, 22, 1.0, 8]]) K.tree(group, [x, 0, z], s, sd);
  const lampPos = [];
  for (const [x, z, r] of [[-12, 10.6, 0], [14, 10.6, 0], [-28, 19.4, PI], [2, 19.4, PI], [28, 19.4, PI]]) { const l = lampSrc.clone(true); l.scale.setScalar(1.5); l.position.set(x, .15, z); l.rotation.y = r; group.add(l); lampPos.push(new THREE.Vector3(x, 5.2, z + (r ? -.9 : .9)).add(O)); }
  K.car(group, [-5, 0, 12.6], 0, '#2a8a86'); K.car(group, [16, 0, 16.6], PI, '#e9e6df'); K.car(group, [-22, 0, 16.6], PI, '#b8262b');

  // ---------- state ----------
  const hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  const anchors = { porch: [0, .45, 1.4], door: [0, .45, .05], steps: [0, 0, 3.1], lawn: [-4, 0, 5], lawnR: [5, 0, 5.5], gate: [0, 0, 9.4], sidewalk: [0, 0, 10.2], road: [0, 0, 14],
    roofHole: [-1.6, 5.6, -2.2], atticY: 2.9, kitchenWin: [-3.6, 2.0, .05], dormer: [1.6, 5.3, -.7] };
  const W = p => new THREE.Vector3(...p).add(O);
  let lastHole = '';
  function set(p = {}) {
    const h = p.roofHole, key = h ? `${h.x},${h.z},${h.r}` : '';
    if (key !== lastHole) { lastHole = key; for (const P of hero.panels) { const hid = h && Math.hypot(P.p.x - h.x, P.p.z - h.z) < h.r * (.85 + .3 * hash(P.k)); hero.im.setMatrixAt(P.k, hid ? hidden : P.m); } hero.im.instanceMatrix.needsUpdate = true; }
    const night = !!p.night; winGlowM.emissiveIntensity = night ? 1.6 : 0; hero.lamp.material.emissiveIntensity = night ? 4 : 0; K.carLights(false);
    hero.door.rotation.y = -(p.door || 0) * 1.6;
  }
  return { group, origin: O, anchors, W, set, update(t) {}, mood: 'morning', props: { hero, neigh }, lamps: lampPos };
}
