// sets/inside.js — P1 upgrade of the V "inside Zed" void into a real heart-chamber set (OWNER: fix round P1).
// Installs once onto S.sets.V (call upgradeVoid(S) from any act file; idempotent). Everything is parented to V.group,
// so visibility follows S.use('V', t). Body still stands at V.anchors.centre (local 0,0,0).
//   Set dressing: muscular ventricle walls (lathe cave with striation texture + trabeculae ridges), artery pipes with
//   valve rings rising out of the floor and arching away (depth/parallax), more blood cells drifting at several depths,
//   pink back glows (rim/depth), floor veins.
//   Per-frame props (reset in update; call AFTER S.use('V', t)):
//     V.chute(rotY, rise=1)   uphill half-pipe in front of a pushing Body (facing rotY), sign "BRAIN ↑" — Body shoves the
//                             heavy blood drop up toward the brain
//     V.alarm(k, t)           red warning beacon + wall lamps flash (k 0..1 intensity); returns flash 0..1 for grading
export default function upgradeVoid(S) {
  const VS = S.sets.V; if (VS.__p1) return VS; VS.__p1 = true;
  const { core, THREE } = S, g0 = VS.group, PI = Math.PI, hash = core.hash;
  const toon = c => new THREE.MeshToonMaterial({ color: c });
  // hide the old arch tori (replaced by real pipes)
  g0.children.forEach(o => { if (o.isMesh && o.geometry && o.geometry.type === 'TorusGeometry' && !o.isInstancedMesh) o.visible = false; });
  // ---- ventricle cave walls ----
  const wallTex = core.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#c8344f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const x = hash(i) * w, y = hash(i + 9) * h; g.strokeStyle = i % 3 ? '#a62340' : '#e25a72'; g.lineWidth = 4 + hash(i + 3) * 8;
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 40, y - 30, x + 90, y + 20, x + 150, y - 10); g.stroke(); } }, [6, 2]);
  const prof = []; for (let i = 0; i <= 16; i++) { const k = i / 16, a = k * PI * .55; prof.push(new THREE.Vector2(7.5 * Math.cos(a) + .4 * Math.sin(k * 30), -.2 + 8.5 * Math.sin(a))); }
  const wall = new THREE.Mesh(new THREE.LatheGeometry(prof, 48), new THREE.MeshToonMaterial({ color: '#ffffff', map: wallTex, side: THREE.BackSide }));
  wall.receiveShadow = true; g0.add(wall);
  const ridgeM = toon('#b52a46'), ridgeG = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(7.2, -.1, 0), new THREE.Vector3(6.6, 2.5, .4),
    new THREE.Vector3(5.6, 5, -.3), new THREE.Vector3(3.6, 7.4, .2)]), 20, .32, 8, false);
  for (let i = 0; i < 16; i++) { const r = new THREE.Mesh(ridgeG, ridgeM); r.rotation.y = i / 16 * PI * 2 + hash(i) * .2; r.scale.setScalar(.97 - .04 * (i % 2)); g0.add(r); }
  // ---- artery pipes with valve rings ----
  const pipeM = new THREE.MeshToonMaterial({ color: '#ff7088', emissive: '#3a0a18' }), veinM = new THREE.MeshToonMaterial({ color: '#7088ff', emissive: '#10123a' }), ringM = toon('#ffb0bc'), holeM = new THREE.MeshBasicMaterial({ color: '#3a0618' });
  const pipes = [
    [[-2.4, -.2, -3.2], [-2.6, 1.6, -3.4], [-1.9, 3.6, -4.6], [-.6, 5.2, -6.6]], .5,
    [[2.6, -.2, -2.6], [2.8, 1.2, -2.8], [3.6, 2.8, -3.4], [5.6, 3.6, -3.8]], .42,
    [[-3.6, -.2, 1.6], [-3.9, 1.4, 1.9], [-5.2, 2.6, 2.6], [-6.6, 3.0, 2.8]], .38,
    [[3.4, -.2, 2.4], [3.6, .9, 2.6], [4.6, 1.8, 3.6], [5.8, 2.1, 4.6]], .34,
    [[.6, -.2, -5.2], [.5, 2.4, -5.3], [1.2, 4.6, -5.8], [2.6, 6.2, -5.9]], .6 ];
  const pipeCurves = [];
  for (let i = 0; i < pipes.length; i += 2) { const c = new THREE.CatmullRomCurve3(pipes[i].map(p => new THREE.Vector3(...p))), r = pipes[i + 1]; pipeCurves.push([c, r]);
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 32, r, 14, false), i % 4 === 2 ? veinM : pipeM); m.castShadow = true; m.receiveShadow = true; g0.add(m);
    for (const u of [.12, .42, .72]) { const p = c.getPointAt(u), tg = c.getTangentAt(u); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, r * .16, 8, 20), ringM);
      ring.position.copy(p); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); g0.add(ring); }
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.5, r * 1.9, .16, 20), ringM); base.position.copy(pipes[i][0]).setY(.05); g0.add(base);
    const end = c.getPointAt(1), te = c.getTangentAt(1), hole = new THREE.Mesh(new THREE.CircleGeometry(r * .82, 18), holeM);
    hole.position.copy(end).addScaledVector(te, .01); hole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), te); hole.userData.outline = false; g0.add(hole); }
  // ---- pink back glows (depth / rim) ----
  const glowM = new THREE.MeshBasicMaterial({ map: core.glowTex, color: '#ff7aa8', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .3, gl = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), glowM);
    gl.position.set(Math.sin(a) * 6.2, 2.2 + hash(i) * 2, Math.cos(a) * 6.2); gl.lookAt(0, 2.5, 0); gl.userData.noOutline = true; gl.userData.outline = false; g0.add(gl); }
  // ---- extra blood cells at several depths (near parallax layer + far streams) ----
  const N2 = 46, cellG = new THREE.TorusGeometry(.2, .12, 8, 16), cells2 = new THREE.InstancedMesh(cellG, toon('#ff4458'), N2); g0.add(cells2);
  cells2.userData.outline = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3();
  // ---- uphill chute + sign ----
  const chute = new THREE.Group(); g0.add(chute);
  { const cm = new THREE.MeshToonMaterial({ color: '#d84a68', side: THREE.DoubleSide });
    const L0 = .7, L1 = 2.4, rise = .9, rr = .34, A = PI / 3;   // shallow channel (rim ~.17 m) starting just past the drop
    const path = new THREE.CatmullRomCurve3([new THREE.Vector3(0, rr, .6), new THREE.Vector3(0, rr, L0 + .2), new THREE.Vector3(0, rr + rise * .45, L0 + L1 * .55), new THREE.Vector3(0, rr + rise, L0 + L1)]);
    const pos = [], idx = [], NS = 40, NA = 12;
    for (let i = 0; i <= NS; i++) { const u = i / NS, c = path.getPointAt(u); for (let j = 0; j <= NA; j++) { const a = PI * 1.5 - A + j / NA * 2 * A; pos.push(c.x + Math.cos(a) * rr, c.y + Math.sin(a) * rr, c.z); } }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals();
    const tr = new THREE.Mesh(gg, cm); tr.receiveShadow = true; chute.add(tr);
    for (const u of [.35, .65, .95]) { const c = path.getPointAt(u), rg = new THREE.Mesh(new THREE.TorusGeometry(rr * 1.02, .03, 6, 18, 2 * A), ringM); rg.position.copy(c); rg.rotation.z = PI * 1.5 - A; chute.add(rg); }
    const tex = core.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffe35a'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#150c08'; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#150c08'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BRAIN ↑', w / 2, h / 2 + 4); });
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 1.1, 8), toon('#5a3a2a')); post.position.set(.52, .55, 1.4); chute.add(post);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(.6, .3, .03), [toon('#ffe35a'), toon('#ffe35a'), toon('#ffe35a'), toon('#ffe35a'), new THREE.MeshToonMaterial({ map: tex }), new THREE.MeshToonMaterial({ map: tex })]);
    sign.position.set(.52, 1.05, 1.4); sign.rotation.set(0, PI, -.12); chute.add(sign); }
  chute.visible = false;
  // ---- alarm beacon + wall lamps ----
  const alarmG = new THREE.Group(); g0.add(alarmG); alarmG.position.set(2.1, 0, -3.7); alarmG.scale.setScalar(1.4);
  const lampOff = '#7a1020', lampM = new THREE.MeshBasicMaterial({ color: lampOff, toneMapped: false });
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .05, 1.0, 10), toon('#3e3f4c')); pole.position.y = .5; alarmG.add(pole);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.13, .15, .08, 16), toon('#3e3f4c')); cap.position.y = 1.02; alarmG.add(cap);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.13, 16, 10, 0, PI * 2, 0, PI / 2), lampM); dome.position.y = 1.06; alarmG.add(dome); }
  const beamM = new THREE.MeshBasicMaterial({ map: core.glowTex, color: '#ff2030', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), beamM); beam.position.y = 1.1; beam.userData.noOutline = true; beam.userData.outline = false; alarmG.add(beam);
  const wallLamps = []; for (let i = 0; i < 5; i++) { const a = -1.2 + i * .6, l = new THREE.Mesh(new THREE.SphereGeometry(.22, 12, 8), lampM); l.position.set(Math.sin(a) * 6.4, 2.6 + (i % 2) * .8, -Math.cos(a) * 6.4); g0.add(l);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), beamM); gl.position.copy(l.position).multiplyScalar(.97); gl.lookAt(0, 2, 0); gl.userData.noOutline = true; gl.userData.outline = false; g0.add(gl); wallLamps.push(l); }
  let alarmK = 0;
  const upd0 = VS.update.bind(VS);
  VS.update = t => { upd0(t);
    chute.visible = false; alarmK = 0; lampM.color.set(lampOff); beamM.opacity = 0;
    // P2: every cell has its own drift speed, pulse-surge with the heartbeat, bob + wobble (no uniform linear loop)
    const surge = tt => tt + .35 * Math.sin(tt * 1.6 * 6.283) / 6.283;
    for (let i = 0; i < N2; i++) { const near = i < 14, spd = (near ? .05 : .025) + .09 * hash(i + 211), a = hash(i + 101) * 6.28 + surge(t) * spd * (i % 2 ? 1 : -1), r = (near ? 2.9 + hash(i + 7) * 2.4 : 4.2 + hash(i + 13) * 2.4) + .25 * Math.sin(t * (.3 + .4 * hash(i + 5)) + i);
      const y = (near ? .25 : .5) + hash(i + 31) * (near ? 2.2 : 5) + Math.sin(t * (.5 + .7 * hash(i + 41)) + i * 1.7) * (.12 + .2 * hash(i + 43));
      p.set(Math.sin(a) * r, y, Math.cos(a) * r); e.set(t * .5 + i, i * .9, t * .3); q.setFromEuler(e); const s = (near ? 1.25 : .9) + hash(i + 55) * .5; sc.set(s, s, s * .7); m4.compose(p, q, sc); cells2.setMatrixAt(i, m4); }
    cells2.instanceMatrix.needsUpdate = true;
    { const C0 = VS.props.cells, n0 = C0.count; for (let i = 0; i < n0; i++) { const spd = .02 + .1 * hash(i + 307), a = hash(i + 3) * 6.28 + surge(t) * spd * (i % 3 ? 1 : -1), rr = 2.5 + hash(i + 11) * 7;   // re-drive the base cells too
      p.set(Math.sin(a) * rr, .6 + hash(i + 21) * 4 + Math.sin(t * (.4 + .8 * hash(i + 9)) + i) * .3, Math.cos(a) * rr - 2); e.set(t * (.2 + .6 * hash(i)) + i, i * .7, t * .2 * hash(i + 2)); q.setFromEuler(e);
      const s1 = .7 + .7 * hash(i + 77); sc.set(s1, s1, s1 * .7); m4.compose(p, q, sc); C0.setMatrixAt(i, m4); } C0.instanceMatrix.needsUpdate = true; } };
  VS.chute = (rotY = 0, k = 1) => { chute.visible = true; chute.rotation.y = rotY; chute.scale.set(1, Math.max(.05, k), 1); };
  VS.alarm = (k, t) => { alarmK = k; const f = k * (Math.floor(t * 6) % 2 ? 1 : .15);
    lampM.color.set(f > .5 ? '#ff2a3a' : lampOff); beamM.opacity = .9 * f; beam.rotation.z = t * 6; return f; };
  VS.pipeCurves = pipeCurves;
  return VS;
}
