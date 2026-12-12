// W07 shot FX (scale cues + small VFX). build(ctx, LD) -> pooled helpers, every one is a pure per-frame setter; reset() hides all.
//   birds(list [{ p:[x,y,z], s (m), ph (flap phase) }])   inked flapping bird sprites (scale cue in front of giants)
//   haze({ c:[x,y,z] base of the giant, h (m), r (m), col, a, n })  soft veils stacked up a giant's body, denser with height
//   sparks({ p, t, t0, n, col, size, spread })  burst of hot points (ballistic, fades in .6 s)
//   ring({ p, t, t0, r1, dur, col, a })  flat shockwave ring expanding on the floor / water
//   steam({ p, t, n, r, h, a })  rising soft wisps (eggs, vats)
//   beam({ p, dir, len, r0, r1, col, a })  cone light beam (flashlight)
//   tub  Object3D (bathtub full of scrambled eggs, 1.7 x .8 m, origin floor centre)   tubPose({ pos, rotY, scale })
import makeKit from './sets/kit.js';
export default async function build(ctx, LD) {
  const { core } = ctx; const { THREE, scene, hash } = core; const K = await makeKit(ctx, LD); const PI = Math.PI;
  const all = [];
  const birdT = [0, 1].map(k => core.canvasTex(128, 64, (g, w, h) => { g.strokeStyle = '#1a1420'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
    if (k) { g.moveTo(8, 18); g.quadraticCurveTo(36, 44, 64, 38); g.quadraticCurveTo(92, 44, 120, 18); } else { g.moveTo(8, 50); g.quadraticCurveTo(36, 18, 64, 36); g.quadraticCurveTo(92, 18, 120, 50); } g.stroke(); }));
  const birdS = [...Array(24)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: birdT[0], transparent: true, depthWrite: false, fog: true })); s.userData.outline = false; s.visible = false; scene.add(s); all.push(s); return s; });
  function birds(list = []) { birdS.forEach((s, i) => { const b = list[i]; s.visible = !!b; if (!b) return; s.position.set(...b.p); s.scale.set(b.s, b.s * .5, 1); s.material.map = birdT[Math.floor((b.ph || 0) * 2) % 2]; }); }
  const veilT = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.5, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const veils = [...Array(16)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: veilT, transparent: true, depthWrite: false, fog: false })); s.userData.outline = false; s.visible = false; s.renderOrder = 6; scene.add(s); all.push(s); return s; });
  function haze(o = {}) { const n = Math.min(16, o.n ?? 10); veils.forEach((s, i) => { s.visible = i < n; if (i >= n) return; const k = (i + .5) / n, y = o.h * (.35 + .75 * k);
      s.position.set(o.c[0] + (hash(i * 3.1) - .5) * o.r * 1.4, o.c[1] + y, o.c[2] + (hash(i * 7.3) - .5) * o.r * 1.4 + (o.front || 0)); s.scale.setScalar(o.r * (1.3 + hash(i) * .8));
      s.material.color.set(o.col || '#ffd8c0'); s.material.opacity = (o.a ?? .16) * (.35 + k); }); }
  const SN = 160, sPos = new Float32Array(SN * 3), sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sMat = new THREE.PointsMaterial({ map: veilT, size: .4, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffb040', toneMapped: false, fog: false });
  const sPts = new THREE.Points(sGeo, sMat); sPts.frustumCulled = false; sPts.userData.outline = false; sPts.visible = false; scene.add(sPts); all.push(sPts);
  let sN = 0;
  function sparks(o) { const a = o.t - o.t0; if (a < 0 || a > .7) return; sPts.visible = true; const n = Math.min(SN - sN, o.n ?? 40), sp = o.spread ?? 8;
    for (let i = 0; i < n; i++) { const k = sN + i, h = j => hash(i * 13.7 + j + o.t0 * 3.1); const v = [(h(1) - .5) * sp, h(2) * sp * .9, (h(3) - .5) * sp];
      sPos[k * 3] = o.p[0] + v[0] * a; sPos[k * 3 + 1] = o.p[1] + v[1] * a - 4.9 * a * a * (o.g ?? 1); sPos[k * 3 + 2] = o.p[2] + v[2] * a; }
    for (let k = sN + n; k < SN; k++) sPos[k * 3 + 1] = -1e5; sN += n; sGeo.attributes.position.needsUpdate = true; sMat.size = (o.size ?? .4) * (1 - a / .8); sMat.color.set(o.col || '#ffb040'); }
  const ringM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false });
  const ringMesh = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 64).rotateX(-PI / 2), ringM); ringMesh.userData.outline = false; ringMesh.visible = false; ringMesh.renderOrder = 4; scene.add(ringMesh); all.push(ringMesh);
  function ring(o) { const a = (o.t - o.t0) / (o.dur || 1); if (a < 0 || a > 1) return; ringMesh.visible = true; ringMesh.position.set(...o.p); const r = .2 + (o.r1 || 5) * (1 - Math.pow(1 - a, 2.2)); ringMesh.scale.set(r, 1, r);
    ringM.color.set(o.col || '#bfe8ff'); ringM.opacity = (o.a ?? .8) * (1 - a); if (o.vertical) ringMesh.rotation.set(PI / 2, 0, 0); else ringMesh.rotation.set(0, 0, 0); }
  const wisps = [...Array(12)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: veilT, transparent: true, depthWrite: false, color: '#ffffff' })); s.userData.outline = false; s.visible = false; scene.add(s); all.push(s); return s; });
  function steam(o) { const n = Math.min(12, o.n ?? 6); wisps.forEach((s, i) => { s.visible = i < n; if (i >= n) return; const ph = (o.t * .35 + hash(i)) % 1;
      s.position.set(o.p[0] + (hash(i * 2) - .5) * o.r + Math.sin(o.t + i) * .05, o.p[1] + ph * (o.h ?? .8), o.p[2] + (hash(i * 5) - .5) * o.r); s.scale.setScalar((o.size ?? .35) * (.6 + ph)); s.material.opacity = (o.a ?? .35) * Math.sin(ph * PI); }); }
  const beamM = new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: .15, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(.02, 1, 1, 24, 1, true).translate(0, -.5, 0), beamM); beamMesh.userData.outline = false; beamMesh.visible = false; scene.add(beamMesh); all.push(beamMesh);
  function beam(o) { beamMesh.visible = true; const p = new THREE.Vector3(...o.p), d = new THREE.Vector3(...o.dir).normalize(); beamMesh.position.copy(p); beamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d);
    beamMesh.scale.set(o.r1 ?? .25, o.len ?? .8, o.r1 ?? .25); beamM.color.set(o.col || '#fff2c0'); beamM.opacity = o.a ?? .15; }
  // bathtub of scrambled eggs
  const tub = new THREE.Group(); scene.add(tub); tub.visible = false; all.push(tub);
  { const enamel = new THREE.MeshPhysicalMaterial({ color: '#f6f4ee', roughness: .15, clearcoat: 1 }); const sh = new THREE.Shape(); sh.absarc(-.5, 0, .4, PI / 2, PI * 1.5, false); sh.absarc(.5, 0, .4, -PI / 2, PI / 2, false);
    const g = new THREE.ExtrudeGeometry(sh, { depth: .55, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 20 }); g.rotateX(-PI / 2); g.translate(0, .14, 0);
    const body = new THREE.Mesh(g, enamel); body.castShadow = body.receiveShadow = true; tub.add(body);
    const eggT = core.canvasTex(256, 128, (gg, w, h) => { gg.fillStyle = '#ffd84a'; gg.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { gg.fillStyle = hash(i) < .5 ? '#fff0a0' : '#f0b830'; gg.beginPath(); gg.arc(hash(i * 3) * w, hash(i * 7) * h, 4 + hash(i * 11) * 10, 0, PI * 2); gg.fill(); } });
    const eg = new THREE.ShapeGeometry(sh, 20); eg.rotateX(-PI / 2); const p = eg.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .66 + Math.sin(p.getX(i) * 9) * Math.cos(p.getZ(i) * 11) * .03); eg.computeVertexNormals();
    const uv = eg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * .5 + .5, p.getZ(i) * .5 + .5);
    const eggs = new THREE.Mesh(eg, new THREE.MeshStandardMaterial({ map: eggT, roughness: .55 })); eggs.scale.set(.93, 1, .88); tub.add(eggs);
    for (const [x, z] of [[-.75, -.3], [.75, -.3], [-.75, .3], [.75, .3]]) { const f = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshStandardMaterial({ color: '#c8a040', metalness: .8, roughness: .3 })); f.position.set(x, .07, z); tub.add(f); } }
  function tubPose(o) { tub.visible = true; tub.position.set(...o.pos); tub.rotation.set(o.tilt || 0, o.rotY || 0, 0); tub.scale.setScalar(o.scale ?? 1); }
  // P3 Day-3 props: phone (Brock filming), tank shell, smoke puff pool (muzzle smoke, ring), confetti
  const phone = new THREE.Group(); scene.add(phone); phone.visible = false; all.push(phone);
  { const b = new THREE.Mesh(new THREE.BoxGeometry(.075, .15, .012), new THREE.MeshStandardMaterial({ color: '#16181e', roughness: .3, metalness: .5 })); b.castShadow = true; phone.add(b);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(.064, .13), new THREE.MeshBasicMaterial({ color: '#9fd8ff', toneMapped: false })); sc.position.z = .007; sc.userData.outline = false; phone.add(sc); }
  function phonePose(o) { phone.visible = true; phone.position.set(...o.p); phone.rotation.set(o.rx || 0, o.rotY || 0, 0); phone.scale.setScalar(o.s || 1); }
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(.07, .35, 4, 10).rotateX(PI / 2), new THREE.MeshStandardMaterial({ color: '#c8a040', metalness: .9, roughness: .25 })); scene.add(shell); shell.visible = false; all.push(shell);
  function shellPose(o) { shell.visible = true; shell.position.set(...o.p); shell.rotation.set(o.rx || 0, o.rotY || 0, o.rz || 0); shell.scale.setScalar(o.s || 1); }
  const puffS = [...Array(24)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: veilT, transparent: true, depthWrite: false, color: '#d8d0c4' })); s.userData.outline = false; s.visible = false; s.renderOrder = 5; scene.add(s); all.push(s); return s; });
  function puffs(list = []) { puffS.forEach((s, i) => { const b = list[i]; s.visible = !!b; if (!b) return; s.position.set(...b.p); s.scale.setScalar(b.s); s.material.opacity = b.a ?? .6; s.material.color.set(b.col || '#d8d0c4'); }); }
  const confT = core.canvasTex(8, 8, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 8, 8); });
  const conf = [...Array(60)].map((_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: confT, color: ['#ff3a5a', '#ffd23a', '#2aa7ff', '#3aff8a', '#ffffff'][i % 5] })); s.userData.outline = false; s.visible = false; scene.add(s); all.push(s); return s; });
  function confetti(o) { const n = Math.min(60, o.n ?? 40); conf.forEach((s, i) => { s.visible = i < n; if (i >= n) return; const a = o.t - (o.t0 || 0) - hash(i) * .6; if (a < 0) { s.visible = false; return; }
    const x = o.p[0] + (hash(i * 3) - .5) * (o.w || 6) + Math.sin(a * 3 + i) * .4, y = o.p[1] - a * (1.1 + hash(i * 5) * .8), z = o.p[2] + (hash(i * 7) - .5) * (o.w || 6);
    s.position.set(x, y, z); const f = Math.abs(Math.sin(a * 9 + i)); s.scale.set((o.size || .12) * (.3 + f), o.size || .12, 1); if (y < 0) s.visible = false; }); }
  function reset() { for (const o of all) o.visible = false; sN = 0; }
  return { birds, haze, sparks, ring, steam, beam, tub, tubPose, phonePose, shellPose, puffs, confetti, reset, K };
}
