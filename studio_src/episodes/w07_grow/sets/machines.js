// W07 MACHINES — VEX-TITAN mech (30 m / 60 m with leg bend rig), army helicopters + cargo net, tank, Pete's delivery van,
// Vex's escape/police pod. PBR (Poly Haven metal_plate) + clearcoat paint; all built in metres.
//
// build(ctx, LD) -> { titan, heli(i), net, tank, van, pod, all:[...roots] }
//
// TITAN  titan.pose(p, t) every key optional:
//   pos [x,y,z] floor point between the feet, rotY (faces +z at 0), scale 1 = 30 m (2 = the 60 m Day-5 rebuild),
//   paint 'steel' | 'gold', pose 'stand'|'walk'|'run'|'crouch'|'jump' (+ phase: cycle 0..1 repeating; default t * rate),
//   lean rad (torso pitch), turn rad (torso yaw), look [yaw,pitch] head,
//   armL/armR { sh:[pitch, yaw, roll], el } override (rad), punch 'L'|'R' + punchK 0..1 (straight rocket punch),
//   uppercut 0..1, stomp 0..1 (right foot lift 0..0.5..1 slam),
//   BEND RIG  buckleL/buckleR 0..1 (legs bow sideways: thigh + shin segments curve, knee kinks, foot rolls),
//             buckleDir +1 outward | -1 inward (default +1), creak 0..1 (knee shudder), crack 0..1 (orange glow in the knee seams),
//             collapse 0..1 (body drops as the legs fold; with buckle 1 it lies on its side), sink m (feet sink into the dock),
//   visor 0..1 glow (default 1), stacks 0..1 (smoke-stack heat glow), pod true|false (cockpit pod seated; false = ejected)
//   returns { head, chest, knees:[L,R], feet:[L,R], cockpit, fistL, fistR, rocketL, rocketR } world Vector3s
//   titan.H = 30 * scale (height), titan.parts for fx anchors.
// HELI   heli(i).pose({ pos, rotY, bank, pitch, rotor t, net:true }) -> { hook } ; up to 3 helicopters (olive, heavy lift, 18 m)
// NET    net.pose({ a:V3, b:V3, sag m, drop 0..1, twist, w, wrap:V3|null (wraps a sphere of radius wrapR) }) cargo net between two hooks
// TANK   tank.pose({ pos, rotY, turret, barrel (elevation), recoil 0..1, smoke }) -> { muzzle } ; 9.8 m long
// VAN    van.pose({ pos, rotY, roll, pitch, doors 0..1, lift true (held: pos = centre of mass) }) ; 6 m, Pete's Parcels livery
// POD    pod.pose({ pos, rotY, tumble, open 0..1, tape 0..1, glow, vex:true }) ; 3.2 m egg pod (Vex visible through the canopy)
export default async function build(ctx, LD) {
  const { core } = ctx; const { THREE, scene, hash } = core; const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const TX = new URL('../../../assets/cc0/tex', import.meta.url).href;
  const plateTex = LD.pbr(TX, 'metal_plate', { repeat: [1, 1] });
  // ---------- materials ----------
  const phys = (col, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({ color: col, metalness: .85, roughness: .32, clearcoat: .6, clearcoatRoughness: .12,
    normalMap: plateTex.normalMap, normalScale: new THREE.Vector2(.6, .6), roughnessMap: plateTex.roughnessMap, envMapIntensity: 1.15 }, o));
  const steelM = phys('#525a66', { roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }), goldM = phys('#e0a63c', { metalness: .75, roughness: .28, clearcoat: 1 });   // P2: gunmetal (was #8f9aa8, read pale)
  const darkM = new THREE.MeshStandardMaterial({ color: '#2a2e36', metalness: .7, roughness: .45, normalMap: plateTex.normalMap });
  const jointM = new THREE.MeshStandardMaterial({ color: '#3b3f48', metalness: .9, roughness: .25 });
  const pistonM = new THREE.MeshStandardMaterial({ color: '#e8edf2', metalness: 1, roughness: .12 });
  const purpleM = phys('#7a2cff', { metalness: .4, roughness: .3, clearcoat: 1, normalMap: null, emissive: '#5a10ff', emissiveIntensity: .45 });
  const ventM = new THREE.MeshStandardMaterial({ color: '#1a0830', emissive: '#d23aff', emissiveIntensity: 2.2, roughness: .4 });
  const visorM = new THREE.MeshStandardMaterial({ color: '#300000', emissive: '#ff2a12', emissiveIntensity: 5, roughness: .2 });
  const crackM = new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false });
  const heatM = new THREE.MeshStandardMaterial({ color: '#201814', emissive: '#ff6a20', emissiveIntensity: 0, roughness: .6 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#9fd0ff', metalness: 0, roughness: .05, transmission: 0, transparent: true, opacity: .45, clearcoat: 1, envMapIntensity: 1.6 });
  const hazard = core.canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#ffc20a'; g.fillRect(0, 0, w, h); g.fillStyle = '#16161a'; for (let x = -h; x < w + h; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 24, 0); g.lineTo(x + 24 + h, h); g.lineTo(x + h, h); g.fill(); } });
  hazard.wrapS = THREE.RepeatWrapping; const hazardM = new THREE.MeshStandardMaterial({ map: hazard, roughness: .5, metalness: .2 });
  const logoTex = core.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#6a2cff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = 'bold 150px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('VEX', w / 2, h / 2 + 8); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); });
  const logoM = new THREE.MeshStandardMaterial({ map: logoTex, roughness: .3, metalness: .3 });
  const box = (w, h, d, bev = .12) => { const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2); const p = g.attributes.position; // cheap chamfer: pull corners in
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const cx = Math.abs(x) > w / 2 - 1e-4, cy = Math.abs(y) > h / 2 - 1e-4, cz = Math.abs(z) > d / 2 - 1e-4;
      if ((cx + cy + cz) >= 2) { const k = 1 - bev * .5; p.setXYZ(i, cx ? x * (cy || cz ? k + (1 - k) * .3 : 1) : x, cy ? y * (cx || cz ? k + (1 - k) * .3 : 1) : y, cz ? z * (cx || cy ? k + (1 - k) * .3 : 1) : z); } }
    g.computeVertexNormals(); return LD.worldUV(g, 4); };
  const add = (par, g, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.rotation.set(...r); o.scale.set(...s); o.castShadow = o.receiveShadow = true; par.add(o); return o; };
  const cyl = (r0, r1, h, n = 20) => LD.worldUV(new THREE.CylinderGeometry(r0, r1, h, n), 4);

  // ================================================== VEX-TITAN ==================================================
  const T = (() => {
    const root = new THREE.Group(); root.name = 'titan'; root.userData.char = true; scene.add(root); root.visible = false;
    const body = new THREE.Group(); root.add(body);   // collapse drop
    const pelvis = new THREE.Group(); pelvis.position.y = 18.2; body.add(pelvis);
    const paintMeshes = [];
    const P = (par, g, p, r, s) => { const o = add(par, g, steelM, p, r, s); paintMeshes.push(o); return o; };
    P(pelvis, box(8, 2.6, 5.2, .3), [0, .2, 0]); add(pelvis, box(8.4, .6, 5.6), darkM, [0, -1.1, 0]);
    add(pelvis, box(3, 1.8, .4), hazardM, [0, .1, 2.7]);
    // ---- torso (yaw + pitch) ----
    const waist = new THREE.Group(); waist.position.y = 1.4; pelvis.add(waist);
    add(waist, cyl(2.4, 2.8, 2.2, 16), jointM, [0, .8, 0]);
    const chest = new THREE.Group(); chest.position.y = 1.8; waist.add(chest);
    { // inverted-trapezoid chest: lathe-free, extruded profile
      const s = new THREE.Shape(); s.moveTo(-4.2, 0); s.lineTo(4.2, 0); s.lineTo(6.4, 4.6); s.lineTo(6, 7.4); s.lineTo(-6, 7.4); s.lineTo(-6.4, 4.6); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 6.4, bevelEnabled: true, bevelSize: .45, bevelThickness: .45, bevelSegments: 2 }); g.translate(0, 0, -3.2); LD.worldUV(g, 4);
      P(chest, g, [0, 0, 0]);
      add(chest, box(12.8, .5, 7.4), darkM, [0, 4.6, 0]);   // seam belt
      const lg = add(chest, new THREE.PlaneGeometry(3.6, 1.8), logoM, [-3.3, 6, 3.67]); lg.castShadow = false;
      for (const sx of [-1, 1]) add(chest, box(1.2, 3.6, .3), hazardM, [sx * 4.9, 2.4, 3.55], [0, 0, sx * -.43]);
      // vents
      for (let i = 0; i < 4; i++) add(chest, box(2.4, .22, .3), ventM, [3.6, 1.2 + i * .55, 3.55]);
    }
    // P5: Day-5 rebuild extra plating (same paint scheme): pauldron plates + chest slab + rivet strips; hidden unless pose({ plating: 1 })
    const plating = new THREE.Group(); plating.visible = false; chest.add(plating);
    for (const sx of [-1, 1]) { const pg = new THREE.Group(); pg.position.set(sx * 6.4, 7.0, 0); pg.rotation.z = sx * -.35; plating.add(pg);
      P(pg, box(4.2, .9, 7.6, .25), [sx * .6, 0, 0]); P(pg, box(3.6, .8, 6.6, .25), [sx * 1.4, -1.0, 0], [0, 0, sx * -.25]); add(pg, box(4.4, .22, 7.8), darkM, [sx * .6, .5, 0]); }
    P(plating, box(7.6, 3.0, .8, .2), [0, 1.6, 3.85]); add(plating, box(7.8, .25, .9), ventM, [0, 3.2, 3.86]);
    for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) add(plating, cyl(.22, .22, .3, 8), jointM, [sx * 3.4, .6 + i * .75, 4.3], [PI / 2, 0, 0]);
    // cockpit socket (pod sits here) + canopy frame
    const cockpit = new THREE.Group(); cockpit.position.set(0, 3.4, 3.7); chest.add(cockpit);
    add(cockpit, new THREE.TorusGeometry(1.75, .28, 10, 28), jointM, [0, 0, .2]);
    // head
    const neck = new THREE.Group(); neck.position.set(0, 7.6, -.4); chest.add(neck);
    add(neck, cyl(1.1, 1.4, 1.2, 12), jointM, [0, .4, 0]);
    const head = new THREE.Group(); head.position.y = 1.2; neck.add(head);
    P(head, box(4.2, 2.8, 3.8, .5), [0, 1.3, 0]);
    for (const sx of [-1, 1]) { add(head, box(2.0, .55, .6), visorM, [sx * .95, 1.45, 1.86], [0, 0, sx * .22]); P(head, box(2.3, .6, 1.0, .3), [sx * 1.05, 2.25, 1.7], [0, 0, sx * .3]); }   // V visor + angry brow
    P(head, box(3.0, 1.0, 1.2, .4), [0, .2, 1.6], [.2, 0, 0]);   // jaw
    P(head, box(1.0, 1.4, 3.2, .3), [0, 3.0, -.3]);   // crest fin
    add(head, cyl(.08, .12, 3.2, 6), darkM, [1.6, 3.6, -1]);   // antenna
    for (const sx of [-1, 1]) add(head, box(.5, 1.6, 2.2), darkM, [sx * 2.25, 1.2, 0]);
    // smoke stacks
    const stacks = [];
    for (const sx of [-1, 1]) { const st = new THREE.Group(); st.position.set(sx * 2.6, 5, -3.6); chest.add(st);
      add(st, cyl(.9, 1.05, 7, 16), darkM, [0, 3.5, 0]); add(st, cyl(1.12, 1.12, .5, 16), jointM, [0, 6.9, 0]); const hm = add(st, cyl(.75, .75, .2, 14), heatM, [0, 7.06, 0]); stacks.push(st); }
    // ---- arms ----
    const arms = [-1, 1].map(sx => {
      const sh = new THREE.Group(); sh.position.set(sx * 7.2, 6.2, 0); chest.add(sh);
      P(sh, new THREE.SphereGeometry(3.4, 20, 14, 0, PI * 2, 0, PI * .55), [sx * .6, .4, 0], [0, 0, sx * -.3], [1, .95, 1.15]);   // pauldron
      add(sh, box(.5, .6, 4.6), purpleM, [sx * 2.2, 2.0, 0], [0, 0, sx * -.5]);
      for (let k = 0; k < 3; k++) add(sh, new THREE.ConeGeometry(.45, 1.6, 8), darkM, [sx * (1.0 + k * .9), 3.4 - k * .55, -.4 + k * .4], [0, 0, sx * -(.3 + k * .3)]);
      add(sh, new THREE.SphereGeometry(1.7, 16, 12), jointM);
      add(sh, box(.4, 1.6, 3.2), hazardM, [sx * 2.6, -.6, 0], [0, 0, sx * .5]);
      const up = new THREE.Group(); sh.add(up);
      P(up, box(3.0, 5.6, 3.2, .4), [0, -3, 0]);
      const el = new THREE.Group(); el.position.y = -6; up.add(el);
      add(el, new THREE.SphereGeometry(1.4, 14, 10), jointM);
      // rocket forearm: barrel cannon + three claw fingers
      P(el, box(3.8, 6.6, 4.0, .5), [0, -3.6, 0]); add(el, box(4.0, .5, 4.2), purpleM, [0, -1.4, 0]);
      add(el, cyl(1.25, 1.25, 1.2, 20), darkM, [0, -7, 0]);
      const muzzle = new THREE.Group(); muzzle.position.y = -7.7; el.add(muzzle);
      add(muzzle, new THREE.TorusGeometry(1.05, .22, 8, 20), visorM, [0, 0, 0], [PI / 2, 0, 0]);
      for (let k = 0; k < 3; k++) { const a = k / 3 * PI * 2 + .5; add(el, box(.5, 2.2, .7), steelM, [Math.cos(a) * 1.5, -7.6, Math.sin(a) * 1.5], [Math.sin(a) * .25, 0, -Math.cos(a) * .25]); }
      add(el, cyl(.25, .25, 4, 8), pistonM, [sx * 1.6, -2.5, -1.2]);
      return { sx, sh, up, el, muzzle };
    });
    // ---- legs with the BEND RIG: hip -> 3 thigh segments -> knee -> 4 shin segments -> ankle -> foot ----
    const crackMeshes = [];
    const legs = [-1, 1].map(sx => {
      const hip = new THREE.Group(); hip.position.set(sx * 3.3, -.6, 0); pelvis.add(hip);
      add(hip, new THREE.SphereGeometry(1.8, 16, 12), jointM);
      const TH = 7.2, SH = 9.0, nT = 3, nS = 4;
      const thigh = []; let par = hip;
      for (let i = 0; i < nT; i++) { const g = new THREE.Group(); g.position.y = i ? -TH / nT : 0; par.add(g); thigh.push(g); par = g;
        P(g, box(4.4 - i * .45, TH / nT * 1.35, 4.4 - i * .35, .35), [0, -TH / nT / 2, 0]); if (!i) add(g, box(4.7, .5, 4.7), purpleM, [0, -.2, 0]); }
      const knee = new THREE.Group(); knee.position.y = -TH / nT; par.add(knee);
      add(knee, new THREE.SphereGeometry(1.75, 16, 12), jointM);
      P(knee, box(2.6, 2.6, 1.4, .5), [0, .1, 1.5], [-.2, 0, 0]);   // knee cap
      add(knee, box(2.2, .5, .2), hazardM, [0, .9, 2.25], [-.2, 0, 0]);
      { // crack seams: thin glowing slivers inside the knee (visible when crack > 0)
        for (let k = 0; k < 3; k++) { const c = add(knee, new THREE.BoxGeometry(.3, 1.9 - k * .3, .14), crackM, [(k - 1) * .55, .2 + k * .2, 2.24], [-.2, 0, (k - 1) * .35]); c.castShadow = false; c.userData.outline = false; crackMeshes.push(c); } }
      const shin = []; par = knee;
      for (let i = 0; i < nS; i++) { const g = new THREE.Group(); g.position.y = i ? -SH / nS : 0; par.add(g); shin.push(g); par = g;
        P(g, box(3.3 - i * .12, SH / nS * 1.3, 3.4 - i * .1, .3), [0, -SH / nS / 2, -.1]);
        P(g, box(2.4 - i * .2, SH / nS * 1.2, .8, .3), [0, -SH / nS / 2, 1.9 - i * .08], [-.06, 0, 0]); }   // front greave plate
      // hydraulic piston on the back of the shin (from knee to ankle; drawn in shin seg 0 space, stretched)
      const pist = add(shin[0], cyl(.38, .38, SH * .85, 10), pistonM, [0, -SH * .42, -1.9]);
      const ankle = new THREE.Group(); ankle.position.y = -SH / nS; par.add(ankle);
      add(ankle, new THREE.SphereGeometry(1.3, 14, 10), jointM);
      const foot = new THREE.Group(); foot.position.y = -.8; ankle.add(foot);
      P(foot, box(5.2, 1.6, 7.6, .35), [0, -.25, 1.2]);
      for (const dx of [-1.6, 0, 1.6]) P(foot, box(1.3, 1.1, 2.2, .3), [dx, -.5, 5.6], [.12, 0, 0]);
      add(foot, box(5.4, .3, 7.8), darkM, [0, -1.05, 1.2]);
      return { sx, hip, thigh, knee, shin, ankle, foot, pist, TH, SH };
    });
    const parts = { pelvis, waist, chest, head, neck, cockpit, arms, legs, stacks, plating };
    return { root, body, parts, paintMeshes, crackMeshes };
  })();
  // ground clearance: hip y 18.2-.6=17.6, thigh 7.2 + shin 9 + ankle .8 + foot sole .25+.8 = 17.6+ -> feet on the floor
  const LEGLEN = 7.2 + 9 + .8 + 1.05;
  const tw = new THREE.Vector3();
  const titan = {
    root: T.root, parts: T.parts, H: 30,
    pose(p = {}, t = 0) {
      const { root, body, parts: Pp } = T; root.visible = true;
      const s = p.scale ?? 1; root.scale.setScalar(s); titan.H = 30 * s;
      root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(0, p.rotY || 0, 0);
      const gold = p.paint === 'gold'; for (const m of T.paintMeshes) m.material = gold ? goldM : steelM;
      Pp.plating.visible = !!p.plating;
      const mode = p.pose || 'stand', rate = mode === 'run' ? .55 : .3, ph = (p.phase ?? t * rate) % 1, w = ph * PI * 2;
      const run = mode === 'run' ? 1 : 0, walk = mode === 'walk' || run ? 1 : 0, crouch = mode === 'crouch' ? 1 : mode === 'jump' ? .6 : 0;
      const breathe = Math.sin(t * 1.3) * .03;
      // legs FK: hip pitch, knee bend (+x = shin back), ankle compensates
      const amp = run ? .55 : .32;
      const L = [0, 1].map(i => { const sg = i ? 1 : -1, ww = w + (i ? PI : 0);
        let hipX = walk ? Math.sin(ww) * amp : 0, knee = walk ? Math.max(0, Math.sin(ww + 1.3)) * (run ? 1.1 : .6) : 0;
        hipX -= crouch * .7; knee += crouch * 1.3;
        if (p.stomp != null && i === 1) { const k = p.stomp, lift = k < .5 ? Math.sin(k / .5 * PI / 2) : Math.cos((k - .5) / .5 * PI / 2) ** 3; hipX -= lift * .9; knee += lift * 1.1; }
        return { hipX, knee }; });
      let drop = 0;
      for (const [i, Lg] of T.parts.legs.entries()) {
        const bk = i ? (p.buckleR ?? 0) : (p.buckleL ?? 0), dir = (p.buckleDir ?? 1) * Lg.sx, cr = (p.creak ?? 0) * Math.sin(t * 47 + i) * .02;
        Lg.hip.rotation.set(L[i].hipX, 0, dir * bk * .25 + cr);
        Lg.thigh.forEach((g, k) => { g.rotation.set(0, 0, k ? dir * bk * (.18 + .1 * k) : 0); });
        Lg.knee.rotation.set(L[i].knee, 0, dir * bk * .55 + cr * 2);
        Lg.shin.forEach((g, k) => { g.rotation.set(k ? 0 : 0, 0, k ? dir * bk * (.22 - .06 * k) : 0); });
        Lg.ankle.rotation.set(-(L[i].hipX + L[i].knee) * .9 * (1 - bk), 0, -dir * bk * 1.05);
        Lg.pist.scale.y = 1 - bk * .35; Lg.pist.position.x = dir * bk * .6;
        // vertical drop from knee bend + buckle (approximate leg shortening)
        const shorten = (1 - Math.cos(L[i].knee)) * 6 + bk * 7.5; drop = Math.max(drop, shorten * (walk ? .5 : 1));
      }
      const col = p.collapse ?? 0;
      body.position.y = -drop - col * 9 + (walk ? Math.abs(Math.sin(w * 2)) * (run ? .9 : .4) : 0) - (p.sink || 0);
      body.rotation.z = col * ((p.buckleR ?? 0) - (p.buckleL ?? 0) >= 0 ? -1 : 1) * .9 * col;
      Pp.waist.rotation.set((p.lean || 0) + crouch * .25 + run * .18 + breathe * .2, (p.turn || 0) + (walk ? Math.sin(w) * .12 : 0), 0);
      Pp.chest.rotation.set(breathe, 0, 0);
      const lk = p.look || [0, 0]; Pp.head.rotation.set(lk[1], lk[0], 0);
      // arms: swing with the walk, punch / uppercut overrides
      Pp.arms.forEach((A, i) => { const side = i ? 'R' : 'L', ww = w + (i ? 0 : PI);
        let sh = [walk ? Math.sin(ww) * (run ? .6 : .3) : .05, 0, A.sx * .12], el = -.35 - (run ? .6 : 0);
        if (p.punch === side) { const k = p.punchK ?? 0, e = k < .35 ? k / .35 : 1; sh = [-1.45 * e + .5 * (1 - e) * (k < .35 ? Math.sin(k / .35 * PI) : 0), 0, A.sx * .1]; el = -.1 * e - .9 * (1 - e); }
        if (p.uppercut && side === 'R') { const k = p.uppercut; sh = [-2.6 * k + .6 * (1 - k), 0, A.sx * .2]; el = -1.6 * (1 - k) - .6 * k; }
        const o = i ? p.armR : p.armL; if (o) { sh = o.sh || sh; el = o.el ?? el; }
        A.sh.rotation.set(sh[0], sh[1], sh[2]); A.el.rotation.set(el, 0, 0); });
      // glows
      const cr = (p.crack ?? 0); T.crackMeshes.forEach((c, k) => { c.visible = cr > .02; c.scale.y = .3 + .7 * cr * (k === 1 ? 1 : .8); c.material.color.setRGB(1, .45 + .3 * cr, .12).multiplyScalar(1 + 2 * cr * (.8 + .2 * Math.sin(t * 31 + k))); });
      visorMat(p.visor ?? 1, t); heatM.emissiveIntensity = 2.5 * (p.stacks ?? .4);
      podSocket(p.pod !== false);
      root.updateMatrixWorld(true);
      const wp = o => o.getWorldPosition(new THREE.Vector3());
      return { head: wp(Pp.head), chest: wp(Pp.chest), cockpit: wp(Pp.cockpit), knees: Pp.legs.map(l => wp(l.knee)), feet: Pp.legs.map(l => wp(l.foot)),
        fistL: wp(Pp.arms[0].muzzle), fistR: wp(Pp.arms[1].muzzle), rocketL: wp(Pp.arms[0].muzzle), rocketR: wp(Pp.arms[1].muzzle) };
    },
  };
  function visorMat(k, t) { visorM.emissiveIntensity = 3 * k * (.9 + .1 * Math.sin(t * 3)); }

  // ================================================== POD (cockpit / escape / police) ==================================================
  const pod = (() => {
    const root = new THREE.Group(); root.name = 'pod'; scene.add(root); root.visible = false;
    const shell = new THREE.Group(); root.add(shell);
    const eggG = new THREE.SphereGeometry(1.6, 28, 20, 0, Math.PI * 2, Math.PI * .46, Math.PI * .54);   // P5: open-top lower shell (was a closed sphere that hid Vex) { const p = eggG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y * 1.05); p.setX(i, p.getX(i) * (1 - y * .06)); p.setZ(i, p.getZ(i) * (1 - y * .06)); } eggG.computeVertexNormals(); }
    const lower = new THREE.Mesh(eggG, purpleM.clone()); lower.material.side = THREE.DoubleSide; lower.castShadow = true; shell.add(lower);
    add(shell, new THREE.TorusGeometry(1.62, .14, 8, 32), jointM, [0, .15, 0], [PI / 2, 0, 0]);
    const canopy = new THREE.Group(); canopy.position.set(0, .15, -1.2); shell.add(canopy);
    const cg = new THREE.SphereGeometry(1.62, 28, 14, 0, PI * 2, 0, PI * .5); const cm = add(canopy, cg, glassM, [0, 0, 1.2]); cm.castShadow = false;
    const thr = add(shell, cyl(.5, .7, .6, 14), darkM, [0, -1.7, 0]); const flame = add(shell, new THREE.ConeGeometry(.45, 1.6, 12), new THREE.MeshBasicMaterial({ color: '#ffb040', toneMapped: false, transparent: true, opacity: .85 }), [0, -2.7, 0], [PI, 0, 0]); flame.castShadow = false; flame.userData.outline = false;
    // police tape: two crossed yellow bands
    const tapeTex = core.canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#ffd400'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = 'bold 44px sans-serif'; g.textBaseline = 'middle'; for (let x = 0; x < w; x += 256) g.fillText('POLICE  FRAGILE', x + 6, h / 2 + 2); });
    tapeTex.wrapS = THREE.RepeatWrapping; tapeTex.repeat.set(2, 1);
    const tapeM = new THREE.MeshStandardMaterial({ map: tapeTex, roughness: .5, side: THREE.DoubleSide });
    const tapes = [0, 1].map(k => { const m = add(shell, new THREE.CylinderGeometry(1.72, 1.72, .32, 40, 1, true), tapeM, [0, 0, 0], [k ? PI / 2 : PI / 2, k ? PI / 2 : 0, 0]); m.castShadow = false; return m; });
    let vexSeat = new THREE.Group(); vexSeat.position.set(0, -.6, .1); shell.add(vexSeat);
    return { root, shell, canopy, flame, tapes, vexSeat,
      pose(p = {}, t = 0) { root.visible = true; if (p.parent) { if (root.parent !== p.parent) p.parent.add(root); } else if (root.parent !== scene) scene.add(root);
        root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(p.pitch || 0, p.rotY || 0, p.roll || 0); root.scale.setScalar(p.scale ?? 1);
        const tb = p.tumble || 0; shell.rotation.set(Math.sin(tb * 2.1) * tb * .6, tb * 3, Math.cos(tb * 1.7) * tb * .5);
        canopy.rotation.x = -(p.open || 0) * 1.6; flame.visible = !!p.thrust; flame.scale.set(1, .7 + .3 * Math.sin(t * 40), 1);
        tapes.forEach((m, k) => { m.visible = (p.tape || 0) > k * .5; m.scale.set(1, 1, 1); });
        root.updateMatrixWorld(true); return { seat: vexSeat.getWorldPosition(new THREE.Vector3()) }; } };
  })();
  function podSocket(on) { /* the shot places the pod into the cockpit with pod.pose({ parent: titan.parts.cockpit }) */ }

  // ================================================== HELICOPTERS ==================================================
  const oliveM = new THREE.MeshPhysicalMaterial({ color: '#56603a', metalness: .35, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 });
  const oliveD = new THREE.MeshStandardMaterial({ color: '#3a4128', metalness: .3, roughness: .6 });
  const tyreM = new THREE.MeshStandardMaterial({ color: '#1a1a1c', roughness: .85 });
  const winM = new THREE.MeshPhysicalMaterial({ color: '#1a2a38', metalness: .2, roughness: .05, clearcoat: 1, envMapIntensity: 1.5 });
  const discM = new THREE.MeshBasicMaterial({ color: '#202418', transparent: true, opacity: .07, depthWrite: false, side: THREE.DoubleSide });
  const stencil = (txt) => core.canvasTex(256, 64, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(240,240,220,.85)'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2); });
  const helis = [0, 1, 2].map(i => {
    const root = new THREE.Group(); root.name = 'heli' + i; scene.add(root); root.visible = false; root.userData.char = true;
    const body = new THREE.Group(); root.add(body);
    { const pts = [[0, -5.6], [.9, -5.3], [1.5, -4.4], [1.8, -2.5], [1.85, 1], [1.7, 3], [1.3, 4.4], [.7, 5.2], [0, 5.5]].map(([r, z]) => new THREE.Vector2(r, z));
      const g = new THREE.LatheGeometry(pts, 24); g.rotateX(PI / 2); g.computeVertexNormals(); add(body, g, oliveM, [0, 2.3, 0], [0, 0, 0], [1, .95, 1]); }
    add(body, box(3.6, 2.4, 6, .5), oliveM, [0, 1.9, -.5]);
    const wn = add(body, new THREE.SphereGeometry(1.45, 18, 12, -PI * .4, PI * .8, PI * .25, PI * .38), winM, [0, 2.45, 4.4], [0, 0, 0], [1.1, 1, 1]); wn.castShadow = false;
    const tail = add(body, cyl(.45, .9, 8.5, 12), oliveM, [0, 2.9, -7.6], [PI / 2, 0, 0]);
    add(body, box(.25, 2.6, 2.0), oliveM, [0, 4.0, -11.6], [-.2, 0, 0]);
    add(body, box(3.2, .18, 1.1), oliveM, [0, 3.0, -11.2]);
    const tr = new THREE.Group(); tr.position.set(.35, 4.1, -11.7); body.add(tr);
    for (let k = 0; k < 2; k++) add(tr, box(.08, 2.4, .3), oliveD, [0, 0, 0], [k * PI / 2, 0, 0]);
    add(body, cyl(.55, .7, 1.2, 12), oliveD, [0, 4.3, .3]);
    const rotor = new THREE.Group(); rotor.position.set(0, 5.0, .3); body.add(rotor);
    for (let k = 0; k < 4; k++) add(rotor, box(9.2, .1, .55), oliveD, [Math.cos(k * PI / 2) * 4.6, 0, Math.sin(k * PI / 2) * 4.6], [0, -k * PI / 2, 0]);
    const disc = add(rotor, new THREE.CircleGeometry(9.3, 40), discM, [0, .05, 0], [-PI / 2, 0, 0]); disc.castShadow = false; disc.userData.outline = false;
    for (const sx of [-1, 1]) { add(body, cyl(.12, .12, 5.6, 8), oliveD, [sx * 1.6, .2, .6], [PI / 2, 0, 0]); for (const z of [-1.2, 2.2]) add(body, cyl(.08, .08, 1.2, 6), oliveD, [sx * 1.4, .7, z], [0, 0, sx * .3]); }
    // engine pods + stencil
    for (const sx of [-1, 1]) add(body, cyl(.6, .6, 3.2, 14), oliveD, [sx * 1.3, 4.1, -1.2], [PI / 2, 0, 0]);
    for (const sx of [-1, 1]) { const st = add(body, new THREE.PlaneGeometry(3, .75), new THREE.MeshBasicMaterial({ map: stencil('ARMY'), transparent: true, depthWrite: false }), [sx * 1.83, 2.4, -1.6], [0, sx * PI / 2, 0]); st.castShadow = false; st.userData.outline = false; }
    const hook = new THREE.Group(); hook.position.set(0, -.3, 0); body.add(hook);
    return { root, body, rotor, tr, hook, disc,
      pose(p = {}, t = 0) { root.visible = true; root.position.set(...(p.pos || [0, 20, 0])); root.rotation.set(0, p.rotY || 0, 0); root.scale.setScalar(p.scale ?? 1);
        body.rotation.set(p.pitch ?? .06, 0, p.bank || 0); const rt = (p.rotor ?? t); rotor.rotation.y = rt * 31; tr.rotation.x = rt * 47;
        root.updateMatrixWorld(true); return { hook: hook.getWorldPosition(new THREE.Vector3()) }; } };
  });

  // ================================================== NET ==================================================
  const net = (() => {
    const NU = 22, NV = 16;
    const netTex = core.canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#d8c89a'; g.lineWidth = 9; for (let k = 0; k <= 8; k++) { g.beginPath(); g.moveTo(k * w / 8, 0); g.lineTo(k * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, k * h / 8); g.lineTo(w, k * h / 8); g.stroke(); }
      g.fillStyle = '#b8a070'; for (let a = 0; a <= 8; a++) for (let b = 0; b <= 8; b++) { g.beginPath(); g.arc(a * w / 8, b * h / 8, 8, 0, PI * 2); g.fill(); } });
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping; netTex.repeat.set(4, 3); netTex.anisotropy = 8;
    const m = new THREE.MeshStandardMaterial({ map: netTex, alphaTest: .4, side: THREE.DoubleSide, roughness: .9 });
    const g = new THREE.PlaneGeometry(1, 1, NU, NV); const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.frustumCulled = false; mesh.visible = false; mesh.userData.outline = false;
    mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: netTex, alphaTest: .4 }); scene.add(mesh);
    const ropeM = new THREE.MeshStandardMaterial({ color: '#cbbb8a', roughness: .9 });
    const ropes = [0, 1, 2, 3].map(() => { const r = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 1, 6).translate(0, .5, 0), ropeM); r.visible = false; scene.add(r); return r; });
    const rope = (r, a, b) => { r.visible = true; r.position.copy(a); const d = b.clone().sub(a); r.scale.set(1, d.length(), 1); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); };
    return { mesh, pose(p = {}, t = 0) {
      const a = p.a, b = p.b, W = p.w ?? 16, sag = p.sag ?? 8, drop = p.drop ?? 0, wrap = p.wrap, wr = p.wrapR ?? 6;
      mesh.visible = true; const pos = g.attributes.position, ab = b.clone().sub(a), L = ab.length(), ex = ab.clone().normalize(), ez = V(-ex.z, 0, ex.x).normalize();
      for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV - .5, k = j * (NU + 1) + i;
        const q = a.clone().addScaledVector(ex, u * L).addScaledVector(ez, v * W * (1 - .25 * Math.sin(u * PI)));
        q.y -= sag * Math.sin(u * PI) * (.6 + .4 * (1 - 4 * v * v)) + drop * 1.2 * Math.sin(u * PI);
        q.y += Math.sin(u * 9 + t * 3 + v * 4) * .12;
        if (wrap) { const d = q.clone().sub(wrap), dl = d.length(); if (dl < wr) q.copy(wrap).addScaledVector(d.normalize(), wr); }
        pos.setXYZ(k, q.x, q.y, q.z); }
      pos.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere();
      // hanging ropes from the hooks to the net corners
      const c0 = V(pos.getX(0), pos.getY(0), pos.getZ(0)), c1 = V(pos.getX(NU), pos.getY(NU), pos.getZ(NU)), c2 = V(pos.getX(NV * (NU + 1)), pos.getY(NV * (NU + 1)), pos.getZ(NV * (NU + 1))), c3 = V(pos.getX(NV * (NU + 1) + NU), pos.getY(NV * (NU + 1) + NU), pos.getZ(NV * (NU + 1) + NU));
      if (p.ha && p.hb) { rope(ropes[0], c0, p.ha); rope(ropes[1], c2, p.ha); rope(ropes[2], c1, p.hb); rope(ropes[3], c3, p.hb); } else ropes.forEach(r => { r.visible = false; });
    }, hide() { mesh.visible = false; ropes.forEach(r => { r.visible = false; }); } };
  })();

  // ================================================== TANK ==================================================
  const tank = (() => {
    const root = new THREE.Group(); root.name = 'tank'; scene.add(root); root.visible = false; root.userData.char = true;
    const camoTex = core.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5a6638'; g.fillRect(0, 0, w, h); const cs = ['#3e4826', '#6f7748', '#2f3420'];
      for (let i = 0; i < 40; i++) { g.fillStyle = cs[i % 3]; g.beginPath(); const x = hash(i) * w, y = hash(i + 50) * h; g.ellipse(x, y, 14 + hash(i + 9) * 30, 8 + hash(i + 19) * 18, hash(i + 3) * 3, 0, PI * 2); g.fill(); } });
    camoTex.wrapS = camoTex.wrapT = THREE.RepeatWrapping;
    const camoM = new THREE.MeshPhysicalMaterial({ map: camoTex, metalness: .3, roughness: .55, clearcoat: .2, normalMap: plateTex.normalMap, normalScale: new THREE.Vector2(.4, .4) });
    const hull = new THREE.Group(); root.add(hull);
    { const s = new THREE.Shape(); s.moveTo(-4.9, .5); s.lineTo(4.4, .5); s.lineTo(5.0, 1.4); s.lineTo(4.4, 2.2); s.lineTo(-4.6, 2.2); s.lineTo(-4.9, 1.5); s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 3.6, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 1 }); g.translate(0, 0, -1.8); g.rotateY(-PI / 2); LD.worldUV(g, 3); add(hull, g, camoM); }
    for (const sx of [-1, 1]) { add(hull, box(1.0, 1.3, 9.6, .4), tyreM, [sx * 1.85, .75, 0]); for (let k = 0; k < 6; k++) add(hull, cyl(.48, .48, .3, 14), oliveD, [sx * 2.4, .65, -3.6 + k * 1.45], [0, 0, PI / 2]);
      add(hull, box(.9, .15, 9.8), camoM, [sx * 1.85, 1.5, 0]); }
    const turret = new THREE.Group(); turret.position.set(0, 2.2, -.4); hull.add(turret);
    { const g = new THREE.CylinderGeometry(1.7, 2.1, 1.1, 8); g.scale(1, 1, 1.3); LD.worldUV(g, 3); add(turret, g, camoM, [0, .55, 0]); }
    add(turret, cyl(.35, .35, .5, 10), oliveD, [.8, 1.3, -.6]);
    const gun = new THREE.Group(); gun.position.set(0, .6, 2.2); turret.add(gun);
    const barrel = new THREE.Group(); gun.add(barrel);
    add(barrel, cyl(.2, .24, 5.2, 14), oliveD, [0, 0, 2.6], [PI / 2, 0, 0]); add(barrel, cyl(.3, .3, .6, 14), oliveD, [0, 0, 1.4], [PI / 2, 0, 0]); add(barrel, cyl(.28, .26, .5, 14), oliveD, [0, 0, 5.1], [PI / 2, 0, 0]);
    const muzzle = new THREE.Group(); muzzle.position.z = 5.4; barrel.add(muzzle);
    const st = add(hull, new THREE.PlaneGeometry(1.8, .45), new THREE.MeshBasicMaterial({ map: stencil('A-7'), transparent: true, depthWrite: false }), [2.36, 1.5, 1.5], [0, PI / 2, 0]); st.userData.outline = false; st.castShadow = false;
    return { root, turret, gun, barrel, muzzle, pose(p = {}, t = 0) { root.visible = true; root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(p.pitch || 0, p.rotY || 0, p.roll || 0);
      turret.rotation.y = p.turret || 0; gun.rotation.x = -(p.barrel || 0); barrel.position.z = -(p.recoil || 0) * .8; hull.position.z = -(p.recoil || 0) * .25;
      root.updateMatrixWorld(true); return { muzzle: muzzle.getWorldPosition(new THREE.Vector3()) }; } };
  })();

  // ================================================== PETE'S VAN ==================================================
  const van = (() => {
    const root = new THREE.Group(); root.name = 'van'; scene.add(root); root.visible = false; root.userData.char = true;
    const liv = core.canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#2a5bd0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffc83d'; g.fillRect(0, h * .66, w, h * .12);
      g.fillStyle = '#ffffff'; g.font = 'bold 96px sans-serif'; g.textBaseline = 'middle'; g.fillText("PETE'S PARCELS", 60, h * .36); g.font = 'bold 34px sans-serif'; g.fillStyle = '#ffc83d'; g.fillText('FAST  •  FRIENDLY  •  FRAGILE-ISH', 64, h * .88); });
    const paint = new THREE.MeshPhysicalMaterial({ color: '#2a5bd0', metalness: .45, roughness: .35, clearcoat: 1, clearcoatRoughness: .06 });
    const sideM = new THREE.MeshPhysicalMaterial({ map: liv, metalness: .35, roughness: .35, clearcoat: 1, clearcoatRoughness: .06 });
    const body = new THREE.Group(); root.add(body);
    const cargo = add(body, box(2.3, 2.5, 4.1, .2), [paint, paint, paint, paint, paint, paint], [0, 1.85, -.95]);
    for (const sx of [-1, 1]) { const pl = add(body, new THREE.PlaneGeometry(3.9, 2.2), sideM, [sx * 1.16, 1.9, -.95], [0, sx * PI / 2, 0]); pl.castShadow = false; }
    add(body, box(2.25, 1.5, 1.7, .4), paint, [0, 1.35, 1.95]);
    const ws = add(body, box(2.0, 1.0, .1), winM, [0, 2.05, 2.15], [-.5, 0, 0]); ws.castShadow = false;
    add(body, box(2.3, .4, .3), tyreM, [0, .7, 2.85]);
    for (const sx of [-1, 1]) { add(body, box(.06, .7, 1.0), winM, [sx * 1.13, 2.0, 1.75]); add(body, cyl(.13, .13, .05, 12), new THREE.MeshBasicMaterial({ color: '#fff6d8' }), [sx * .8, 1.25, 2.81], [PI / 2, 0, 0]); }
    for (const [x, z] of [[-1, 1.8], [1, 1.8], [-1, -2.0], [1, -2.0]]) { add(body, cyl(.45, .45, .32, 18), tyreM, [x * 1.05, .45, z], [0, 0, PI / 2]); add(body, cyl(.26, .26, .34, 12), pistonM, [x * 1.06, .45, z], [0, 0, PI / 2]); }
    const doors = [-1, 1].map(sx => { const d = new THREE.Group(); d.position.set(sx * 1.15, 1.85, -3.02); body.add(d); add(d, box(1.12, 2.3, .08), paint, [-sx * .57, 0, 0]); return d; });
    return { root, doors, pose(p = {}, t = 0) { root.visible = true; root.position.set(...(p.pos || [0, 0, 0])); root.rotation.set(p.pitch || 0, p.rotY || 0, p.roll || 0); root.scale.setScalar(p.scale ?? 1);
      body.position.y = p.lift ? -1.6 : 0; doors.forEach((d, i) => { d.rotation.y = (i ? 1 : -1) * -(p.doors || 0) * 1.9; }); root.updateMatrixWorld(true); return {}; } };
  })();

  // shadows everywhere on, inking via world outline
  for (const r of [T.root, ...helis.map(h => h.root), tank.root, van.root, pod.root]) r.traverse(o => { if (o.isMesh && o.castShadow !== false) { o.receiveShadow = true; } });
  return { titan, heli: i => helis[i], helis, net, tank, van, pod, all: [T.root, ...helis.map(h => h.root), tank.root, van.root, pod.root],
    hideAll() { T.root.visible = false; helis.forEach(h => { h.root.visible = false; }); tank.root.visible = false; van.root.visible = false; pod.root.visible = false; net.hide(); } };
}
