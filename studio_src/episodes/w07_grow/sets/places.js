// W07 remaining sets, each at its own origin, each { group, W(p), anchors, set(p), update(t, cam) }:
//   bedroom  A  (0, 0, -3000)  Zed's room: bed, window (day sky / moon), nightstand lamp, gummy bottle, alarm clock, doorframe height chart, phone
//   control  C  (-3000, 0, 0)  VEXCORP control room: curved monitor wall (canvas screens), glowing gummy vats, high-back chair, catwalk
//   park     G  (0, 0, -1500)  hilltop picnic spot: rolling grass terrain, trees, folding chair, thermos, picnic table, lantern, city view
//   coast    H/I (0, 0, 1500)  bay + beach: sand terrain into Gerstner sea, coast rocks, pier stub, boat, paddleboard, buoys, whale
//   sky      J  (3000, 0, 0)   above the clouds: fbm cloud deck at y 300, stars sphere for night
import makeKit from './kit.js';
export default async function build(ctx, LD) {
  const { core } = ctx; const K = await makeKit(ctx, LD); const { THREE, PI, hash, mesh, box, cyl } = K; const { scene } = core;
  const mk = (o) => { const g = new THREE.Group(); g.position.set(...o); scene.add(g); g.visible = false; return { group: g, W: p => new THREE.Vector3(...p).add(g.position) }; };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .6 }, o));
  const ctex = (w, h, f) => core.canvasTex(w, h, f);

  // ======================= A: BEDROOM =======================
  const bedroom = (() => { const S = mk([0, 0, -3000]), G = S.group; const RW = 5, RD = 4.4, RH = 2.7;
    const floor = K.tex('wood_floor', { color: '#e8cfae' });
    const wallT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#9fd0d8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.16)'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 22, h);
      g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(hash(i) * w, hash(i + 5) * h, 4, 0, PI * 2); g.fill(); } }); wallT.wrapS = wallT.wrapT = THREE.RepeatWrapping; wallT.repeat.set(3, 1.6);
    const wallM = std('#ffffff', { map: wallT, roughness: .85 }), trimM = std('#f6f2ea', { roughness: .5 }), ceilM = std('#f4efe6', { roughness: .9 });
    mesh(G, box(RW, .1, RD, 2), floor, [0, -.05, 0]); const ceil = mesh(G, box(RW, .1, RD, 2), ceilM, [0, RH + .05, 0], [0, 0, 0], 1, false);
    // back wall with window hole (x -.4..1.4, y 1..2.2) built from 4 boxes
    const wz = -RD / 2; const wx0 = -.2, wx1 = 1.5, wy0 = .95, wy1 = 2.25;
    mesh(G, box(wx0 + RW / 2, RH, .12, 2), wallM, [(-RW / 2 + wx0) / 2, RH / 2, wz]); mesh(G, box(RW / 2 - wx1, RH, .12, 2), wallM, [(RW / 2 + wx1) / 2, RH / 2, wz]);
    mesh(G, box(wx1 - wx0, wy0, .12, 2), wallM, [(wx0 + wx1) / 2, wy0 / 2, wz]); mesh(G, box(wx1 - wx0, RH - wy1, .12, 2), wallM, [(wx0 + wx1) / 2, (RH + wy1) / 2, wz]);
    for (const [w, h, x, y] of [[wx1 - wx0 + .16, .08, (wx0 + wx1) / 2, wy0], [wx1 - wx0 + .16, .08, (wx0 + wx1) / 2, wy1], [.08, wy1 - wy0, wx0, (wy0 + wy1) / 2], [.08, wy1 - wy0, wx1, (wy0 + wy1) / 2], [.05, wy1 - wy0, (wx0 + wx1) / 2, (wy0 + wy1) / 2]]) mesh(G, box(w, h, .16, 1), trimM, [x, y, wz]);
    mesh(G, box(wx1 - wx0 + .3, .05, .22, 1), trimM, [(wx0 + wx1) / 2, wy0 - .02, wz + .1]);
    // outside: sky card (day gradient or night with moon), a neighbour roof + tree silhouette
    const skyDay = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5aa8f0'); gr.addColorStop(1, '#cfe8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(hash(i) * w, h * .3 + hash(i + 2) * h * .3, 60, 22, 0, 0, PI * 2); g.fill(); }
      g.fillStyle = '#5e8a4a'; g.beginPath(); g.ellipse(w * .2, h * .95, w * .25, h * .3, 0, 0, PI * 2); g.fill(); g.fillStyle = '#b8624a'; g.beginPath(); g.moveTo(w * .45, h); g.lineTo(w * .7, h * .7); g.lineTo(w * .95, h); g.fill(); });
    const skyNight = ctex(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1430'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) g.fillRect(hash(i) * w, hash(i + 3) * h * .7, 2, 2); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(w * .7, h * .28, 46, 0, PI * 2); g.fill();
      g.fillStyle = '#0e1626'; g.beginPath(); g.ellipse(w * .2, h * .95, w * .25, h * .3, 0, 0, PI * 2); g.fill(); g.beginPath(); g.moveTo(w * .45, h); g.lineTo(w * .7, h * .7); g.lineTo(w * .95, h); g.fill();
      g.fillStyle = '#ffd27a'; g.fillRect(w * .66, h * .86, 20, 16); });
    const skyM = new THREE.MeshBasicMaterial({ map: skyDay, toneMapped: true, fog: false }); const skyCard = mesh(G, new THREE.PlaneGeometry(4, 3), skyM, [(wx0 + wx1) / 2, 1.6, wz - 1.4], [0, 0, 0], 1, false); skyCard.userData.outline = false;
    const glass = mesh(G, new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .02, transmission: 0, transparent: true, opacity: .12, metalness: 0 }), [(wx0 + wx1) / 2, (wy0 + wy1) / 2, wz + .01], [0, 0, 0], 1, false); glass.userData.outline = false;
    // side walls: left (door wall, door frame with height chart), right
    mesh(G, box(.12, RH, RD, 2), wallM, [RW / 2, RH / 2, 0]); mesh(G, box(RW, RH, .12, 2), wallM, [0, RH / 2, RD / 2 + .3]);
    const dz0 = -.3, dz1 = .7, dh = 2.1;
    mesh(G, box(.12, RH, dz0 + RD / 2, 2), wallM, [-RW / 2, RH / 2, (-RD / 2 + dz0) / 2]); mesh(G, box(.12, RH, RD / 2 - dz1, 2), wallM, [-RW / 2, RH / 2, (RD / 2 + dz1) / 2]); mesh(G, box(.12, RH - dh, dz1 - dz0, 2), wallM, [-RW / 2, (RH + dh) / 2, (dz0 + dz1) / 2]);
    const chart = ctex(64, 512, (g, w, h) => { g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a3a8a'; g.fillStyle = '#3a3a8a'; g.font = 'bold 12px sans-serif';
      [[.62, 'Z 8'], [.6, 'Z 9'], [.565, 'Z 10'], [.53, 'Z 11'], [.5, 'Z 12'], [.48, 'NOW']].forEach(([y, s], i) => { g.lineWidth = 3; g.beginPath(); g.moveTo(4, h * (1 - y)); g.lineTo(34, h * (1 - y)); g.stroke(); g.fillText(s, 36, h * (1 - y) + 4); }); });
    const jamb = std('#ffffff', { map: chart, roughness: .5 });
    mesh(G, box(.16, dh, .1, 1), jamb, [-RW / 2 + .02, dh / 2, dz1 + .05]); mesh(G, box(.16, dh, .1, 1), trimM, [-RW / 2 + .02, dh / 2, dz0 - .05]); mesh(G, box(.16, .1, dz1 - dz0 + .2, 1), trimM, [-RW / 2 + .02, dh + .05, (dz0 + dz1) / 2]);
    mesh(G, box(.08, dh, dz1 - dz0, 1), std('#f2ede4', { roughness: .45 }), [-RW / 2 - .02, dh / 2, (dz0 + dz1) / 2]).rotation.y = .9;
    mesh(G, box(RW, .12, .03, 1), trimM, [0, .06, wz + .07]);
    // bed (teal duvet, white pillow, wooden frame)
    const bed = new THREE.Group(); bed.position.set(1.4, 0, -1.0); G.add(bed);
    mesh(bed, box(1.2, .3, 2.1, 1), K.tex('weathered_brown_planks', { color: '#c89a6a' }), [0, .25, 0]); mesh(bed, box(1.25, .8, .08, 1), K.tex('weathered_brown_planks', { color: '#c89a6a' }), [0, .5, -1.05]);
    mesh(bed, new THREE.CapsuleGeometry(.12, .9, 4, 12).rotateZ(PI / 2).scale(1, 1, 1.7), std('#f4f4f2', { roughness: .8 }), [0, .52, -.8]);
    const duv = new THREE.BoxGeometry(1.24, .18, 1.6, 8, 2, 8); { const p = duv.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.sin(p.getX(i) * 7 + p.getZ(i) * 4) * .02); duv.computeVertexNormals(); }
    // P11: quilted fabric texture (stitched diamonds + weave noise) so the phone insert sits on a real surface
    const quilt = ctex(512, 512, (g, w, h) => { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; g.fillStyle = '#2aa7a0'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { const x = rnd() * w, y = rnd() * h, v = rnd(); g.fillStyle = v > .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,40,40,.08)'; g.fillRect(x, y, 2, 1); }
      for (let y = 0; y < h; y += 4) { g.fillStyle = 'rgba(0,50,50,.05)'; g.fillRect(0, y, w, 1); }
      g.strokeStyle = 'rgba(0,60,58,.45)'; g.lineWidth = 3; g.setLineDash([10, 7]);
      for (let k = -h; k < w + h; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + h, h); g.stroke(); g.beginPath(); g.moveTo(k + h, 0); g.lineTo(k, h); g.stroke(); }
      g.setLineDash([]); for (let k = -h; k < w + h; k += 128) { g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; g.beginPath(); g.moveTo(k + 4, 0); g.lineTo(k + h + 4, h); g.stroke(); } });
    quilt.wrapS = quilt.wrapT = THREE.RepeatWrapping; quilt.repeat.set(1.5, 2);
    mesh(bed, duv, std('#ffffff', { roughness: .9, map: quilt }), [0, .48, .2]);
    // nightstand + lamp + gummy bottle + clock
    const ns = new THREE.Group(); ns.position.set(.4, 0, -1.75); G.add(ns); mesh(ns, box(.5, .55, .4, 1), K.tex('weathered_brown_planks', { color: '#d8b48a' }), [0, .275, 0]);
    mesh(ns, cyl(.07, .1, .3, 12), std('#e8e0cc'), [-.12, .7, 0]); const shade = mesh(ns, cyl(.1, .17, .18, 18), std('#ffe0a0', { emissive: '#ff9a40', emissiveIntensity: 0, side: THREE.DoubleSide, roughness: .8 }), [-.12, .92, 0]);
    const bottle = new THREE.Group(); bottle.position.set(.12, .55, .05); ns.add(bottle); mesh(bottle, cyl(.045, .045, .15, 16), new THREE.MeshPhysicalMaterial({ color: '#b06aff', roughness: .1, transmission: 0, transparent: true, opacity: .85, emissive: '#6a2cff', emissiveIntensity: .25 }), [0, .075, 0]);
    mesh(bottle, cyl(.048, .048, .035, 16), std('#ffffff'), [0, .17, 0]); const lab = ctex(128, 64, (g, w, h) => { g.fillStyle = '#ff3ad0'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('GROW', w / 2, 28); g.fillText('MAX', w / 2, 52); });
    mesh(bottle, new THREE.CylinderGeometry(.047, .047, .07, 16, 1, true), std('#ffffff', { map: lab }), [0, .07, 0]);
    let clockTxt = '07:00'; const clockC = document.createElement('canvas'); clockC.width = 128; clockC.height = 64; const clockT = new THREE.CanvasTexture(clockC); clockT.colorSpace = THREE.SRGBColorSpace;
    const drawClock = (s) => { const g = clockC.getContext('2d'); g.fillStyle = '#100808'; g.fillRect(0, 0, 128, 64); g.fillStyle = '#ff3a2a'; g.font = 'bold 40px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 64, 34); clockT.needsUpdate = true; };
    drawClock(clockTxt); const clock = new THREE.Group(); clock.position.set(.05, .6, .12); clock.rotation.y = .2; ns.add(clock); mesh(clock, box(.16, .09, .07, 1), std('#2a2a30'), [0, 0, 0]);
    const clockFace = mesh(clock, new THREE.PlaneGeometry(.13, .065), new THREE.MeshBasicMaterial({ map: clockT, toneMapped: false }), [0, 0, .036], [0, 0, 0], 1, false); clockFace.userData.outline = false;
    // desk + phone (ad on screen) + poster + rug
    mesh(G, box(1.2, .06, .6, 1), K.tex('weathered_brown_planks', { color: '#e0c090' }), [-1.5, .75, -1.85]); for (const [x, z] of [[-2.05, -2.1], [-.95, -2.1], [-2.05, -1.6], [-.95, -1.6]]) mesh(G, box(.05, .75, .05, 1), std('#5a4a3a'), [x, .375, z]);
    const phAd = ctex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6a2cff'); gr.addColorStop(1, '#ff3ad0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center'; g.fillText('GROW', w / 2, 90); g.fillText('-MAX', w / 2, 118); g.font = '12px sans-serif'; g.fillText('get BIGGER', w / 2, 150); g.fillStyle = '#ffd23a'; g.fillRect(24, 190, w - 48, 34); g.fillStyle = '#300'; g.font = 'bold 16px sans-serif'; g.fillText('BUY NOW', w / 2, 213); });
    const phVex = ctex(256, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a0a5a'); gr.addColorStop(1, '#ff3ad0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#d9dde6'; for (let i = 0; i < 7; i++) { const x = w * (.3 + i * .065); g.beginPath(); g.moveTo(x - 12, h * .26); g.lineTo(x, h * .1 - (3 - Math.abs(i - 3)) * 10); g.lineTo(x + 12, h * .26); g.fill(); }
      g.fillStyle = '#f0d2c0'; g.beginPath(); g.ellipse(w * .5, h * .32, w * .14, h * .1, 0, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(95,244,255,.85)'; g.fillRect(w * .35, h * .29, w * .3, h * .03);
      g.fillStyle = '#6a2cc9'; g.beginPath(); g.ellipse(w * .5, h * .56, w * .3, h * .14, 0, 0, PI * 2); g.fill();
      g.fillStyle = '#ffffff'; g.fillRect(w * .58, h * .44, w * .2, h * .12); g.fillStyle = '#ff3ad0'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText('GROW', w * .68, h * .5); g.fillText('MAX', w * .68, h * .54);
      g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.fillText('DOUBLE YOU', w / 2, h * .73); g.font = 'bold 26px sans-serif'; g.fillText('EVERY NIGHT!', w / 2, h * .79);
      g.fillStyle = '#ffd23a'; g.fillRect(w * .18, h * .85, w * .64, h * .08); g.fillStyle = '#300'; g.font = 'bold 34px sans-serif'; g.fillText('ORDER', w / 2, h * .905); });
    const phDone = ctex(256, 512, (g, w, h) => { g.fillStyle = '#1aa76a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = 'bold 140px sans-serif'; g.textAlign = 'center'; g.fillText('✓', w / 2, h * .48); g.font = 'bold 40px sans-serif'; g.fillText('ORDERED!', w / 2, h * .62); g.font = '22px sans-serif'; g.fillText('arrives today', w / 2, h * .69); });
    const phone = new THREE.Group(); phone.position.set(-1.3, .79, -1.8); phone.rotation.set(-PI / 2 + .1, 0, .3); G.add(phone); mesh(phone, box(.08, .16, .01, 1), std('#1a1a22', { roughness: .3 })); const phS = mesh(phone, new THREE.PlaneGeometry(.07, .145), new THREE.MeshBasicMaterial({ map: phAd, toneMapped: false }), [0, 0, .006], [0, 0, 0], 1, false); phS.userData.outline = false;
    const poster = ctex(256, 360, (g, w, h) => { g.fillStyle = '#ffd23a'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a2a6a'; g.beginPath(); g.arc(w / 2, h * .42, 70, 0, PI * 2); g.fill(); g.fillStyle = '#ff3a2a'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.fillText('SPACE', w / 2, h * .82); });
    mesh(G, new THREE.PlaneGeometry(.6, .85), std('#ffffff', { map: poster, roughness: .7 }), [-1.4, 1.75, wz + .07], [0, 0, 0], 1, false);
    mesh(G, cyl(.9, .9, .015, 40), std('#e0784a', { roughness: 1 }), [-.2, .008, .4], [0, 0, 0], [1, 1, .7], false);
    const anchors = { bedEdge: [.72, 0, -.7], bedTop: [1.4, .62, -.4], bed: [1.4, .55, -.6], door: [-RW / 2, 0, (dz0 + dz1) / 2], chart: [-RW / 2 + .1, 1.3, dz1 + .05], window: [(wx0 + wx1) / 2, 1.6, wz], lamp: [.28, .92, -1.75], clock: [.45, .6, -1.63], bottle: [.52, .62, -1.7], phone: [-1.3, .8, -1.8], floor: [0, 0, .6], ceiling: RH };
    return Object.assign(S, { anchors, RH, set(p = {}) { const night = !!p.night; skyM.map = night ? skyNight : skyDay; skyM.color.set(night ? '#8090c0' : '#ffffff'); skyM.needsUpdate = true;
      shade.material.emissiveIntensity = p.lamp ? .55 : 0; ceil.visible = !p.noCeil;
      if (p.phonePos) { phone.position.set(...p.phonePos); phone.rotation.set(...(p.phoneRot || [-PI / 2, 0, .3])); } else { phone.position.set(-1.3, .79, -1.8); phone.rotation.set(-PI / 2 + .1, 0, .3); }
      const sc = { ad: phAd, vex: phVex, done: phDone }[p.screen || 'ad']; if (phS.material.map !== sc) { phS.material.map = sc; phS.material.needsUpdate = true; }
      bottle.children[0].material.emissive.set(p.bottleGlow ? '#2aff7a' : '#6a2cff'); bottle.children[0].material.emissiveIntensity = p.bottleGlow ? .9 * p.bottleGlow : .25; bottle.children[1].visible = !p.bottleOpen; if (p.clock && p.clock !== clockTxt) { clockTxt = p.clock; drawClock(clockTxt); } phS.visible = p.phone !== false; }, update() {} });
  })();

  // ======================= C: VEXCORP CONTROL ROOM =======================
  const control = (() => { const S = mk([-3000, 0, 0]), G = S.group;
    const metal = K.tex('metal_plate', { color: '#4a4660' }), darkM = std('#16121f', { roughness: .35, metalness: .6 });
    mesh(G, box(30, .2, 24, 3), K.tex('metal_plate', { color: '#2a2638' }), [0, -.1, 0]);
    // floor glow strips
    for (let i = -2; i <= 2; i++) mesh(G, box(.08, .02, 18, 1), new THREE.MeshBasicMaterial({ color: '#ff3ad0', toneMapped: false }), [i * 3, .01, 1], [0, 0, 0], 1, false).userData.outline = false;
    // curved monitor wall (radius 11 around origin, centred on -z), 4 rows x 9 columns of screens
    const scr = [];
    const screenTex = (k) => ctex(256, 160, (g, w, h) => { const pal = [['#0a1a3a', '#2affc8'], ['#1a0a2a', '#ff3ad0'], ['#0a2a2a', '#5ff4ff'], ['#2a1a0a', '#ffb02a']][k % 4]; g.fillStyle = pal[0]; g.fillRect(0, 0, w, h); g.strokeStyle = pal[1]; g.lineWidth = 3;
      if (k % 3 === 0) { g.beginPath(); for (let x = 0; x < w; x += 8) g.lineTo(x, h * .6 - Math.sin(x * .05 + k) * 30 - x * .2); g.stroke(); }
      else if (k % 3 === 1) { for (let i = 0; i < 7; i++) { g.fillStyle = pal[1]; g.fillRect(14 + i * 34, h - 20 - hash(i + k) * 110, 20, hash(i + k) * 110); } }
      else { g.beginPath(); g.arc(w / 2, h / 2, 50, 0, PI * 2); g.stroke(); g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + 50 * Math.cos(k), h / 2 + 50 * Math.sin(k)); g.stroke(); }
      g.fillStyle = pal[1]; g.font = 'bold 14px monospace'; g.fillText(['ZED-01 HEIGHT', 'GROWTH %', 'TITAN SYS', 'ARMY FEED'][k % 4], 8, 18); });
    const scrTexs = [...Array(8)].map((_, k) => screenTex(k));
    const R = 11;
    for (let row = 0; row < 4; row++) for (let c = -4; c <= 4; c++) { const a = c * .17, x = Math.sin(a) * R, z = -Math.cos(a) * R + 2; const big = row >= 1 && row <= 2 && Math.abs(c) <= 1;
      if (big && !(row === 1 && c === 0)) continue;
      const w = big ? 6.4 : 2.1, h = big ? 3.6 : 1.3, y = big ? 4.3 : 1.6 + row * 1.45;
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -a; G.add(g); mesh(g, box(w + .12, h + .12, .15, 1), darkM, [0, 0, -.08]);
      const m = new THREE.MeshBasicMaterial({ map: scrTexs[(row * 9 + c + 40) % 8], toneMapped: false, color: '#c8c8c8' }); const s = mesh(g, new THREE.PlaneGeometry(w, h), m, [0, 0, .001], [0, 0, 0], 1, false); s.userData.outline = false; scr.push({ m, big, g }); }
    mesh(G, new THREE.CylinderGeometry(R + .3, R + .3, 7, 40, 1, true, PI - .9, 1.8), std('#1c1828', { side: THREE.BackSide, roughness: .5, metalness: .5 }), [0, 3.5, 2]);
    // back wall / ceiling darkness
    mesh(G, box(30, .3, 24, 1), darkM, [0, 8.2, 0], [0, 0, 0], 1, false);
    // vats (glass cylinders with glowing gummies)
    const gumC = ['#ff3a6a', '#3aff8a', '#ffb02a', '#6a8aff', '#ff3ad0'];
    const vatGlow = [];
    for (const [x, z, k] of [[-9, 1, 0], [-10, 4.5, 1], [9, 1, 2], [10, 4.5, 3]]) { const v = new THREE.Group(); v.position.set(x, 0, z); G.add(v);
      mesh(v, cyl(1.3, 1.4, .6, 28), metal, [0, .3, 0]); mesh(v, cyl(1.3, 1.3, .4, 28), metal, [0, 5.0, 0]);
      const liq = mesh(v, cyl(1.12, 1.12, 4, 28), new THREE.MeshStandardMaterial({ color: gumC[k], emissive: gumC[k], emissiveIntensity: .9, transparent: true, opacity: .55, roughness: .1 }), [0, 2.6, 0], [0, 0, 0], 1, false); liq.userData.outline = false;
      const gl = mesh(v, new THREE.CylinderGeometry(1.2, 1.2, 4.2, 28, 1, true), new THREE.MeshPhysicalMaterial({ color: '#dff', roughness: .02, transparent: true, opacity: .18, metalness: .1, clearcoat: 1 }), [0, 2.7, 0], [0, 0, 0], 1, false);
      const gm = new THREE.InstancedMesh(new THREE.SphereGeometry(.16, 10, 8).scale(1, .8, 1), new THREE.MeshStandardMaterial({ color: gumC[(k + 2) % 5], emissive: gumC[(k + 2) % 5], emissiveIntensity: .6, roughness: .3 }), 30); const m4 = new THREE.Matrix4();
      for (let i = 0; i < 30; i++) { const a = hash(i + k * 40) * 6.28, r = hash(i * 3 + k) * .9; m4.makeTranslation(Math.cos(a) * r, 1 + hash(i * 7 + k) * 3.4, Math.sin(a) * r); gm.setMatrixAt(i, m4); } v.add(gm);
      for (let i = 0; i < 4; i++) mesh(v, cyl(.06, .06, 4.2, 6), metal, [Math.cos(i * 1.57 + .78) * 1.25, 2.7, Math.sin(i * 1.57 + .78) * 1.25]);
      vatGlow.push({ p: S.W([x, 2.6, z]), col: gumC[k] }); }
    // console desk + high-back chair
    const desk = new THREE.Group(); desk.position.set(0, 0, -2.5); G.add(desk);
    const dk = new THREE.Shape(); dk.absarc(0, 0, 3.4, PI * 1.15, PI * 1.85, false); dk.absarc(0, 0, 2.4, PI * 1.85, PI * 1.15, true);
    const dg = new THREE.ExtrudeGeometry(dk, { depth: .9, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }); dg.rotateX(-PI / 2); dg.translate(0, 0, 0);
    mesh(desk, dg, darkM, [0, 0, 2.9], [0, PI, 0]);
    const btn = new THREE.InstancedMesh(new THREE.BoxGeometry(.08, .03, .08), new THREE.MeshBasicMaterial({ toneMapped: false }), 60); const m4 = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) { const a = PI * .17 + hash(i) * PI * .66, r = 2.55 + hash(i + 9) * .7; m4.makeTranslation(Math.cos(a) * r, .95, 2.9 - Math.sin(a) * r); btn.setMatrixAt(i, m4); btn.setColorAt(i, new THREE.Color(['#ff3ad0', '#2affc8', '#ffb02a', '#ff3a2a'][i % 4])); } desk.add(btn);
    const bigBtn = mesh(desk, cyl(.18, .2, .08, 20), new THREE.MeshStandardMaterial({ color: '#ff2a2a', emissive: '#ff2a2a', emissiveIntensity: .8 }), [.6, .95, .2]);
    const chair = new THREE.Group(); chair.position.set(0, 0, 2.2); G.add(chair); const leather = new THREE.MeshPhysicalMaterial({ color: '#3a1a5a', roughness: .35, clearcoat: .6, clearcoatRoughness: .3 });
    mesh(chair, cyl(.06, .06, .5, 10), metal, [0, .25, 0]); mesh(chair, cyl(.5, .5, .06, 5), metal, [0, .04, 0]);
    mesh(chair, new THREE.BoxGeometry(.9, .2, .8, 2, 1, 2), leather, [0, .58, 0]);
    const back = new THREE.Shape(); back.moveTo(-.5, 0); back.lineTo(.5, 0); back.lineTo(.62, 1.4); back.quadraticCurveTo(.4, 2.2, 0, 2.3); back.quadraticCurveTo(-.4, 2.2, -.62, 1.4); back.closePath();
    const bgeo = new THREE.ExtrudeGeometry(back, { depth: .2, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3 }); mesh(chair, bgeo, leather, [0, .65, .3], [-.12, 0, 0]);
    for (const sx of [-1, 1]) mesh(chair, box(.12, .08, .7, 1), leather, [sx * .5, .85, -.05]);
    mesh(chair, cyl(.07, .07, .02, 16), new THREE.MeshBasicMaterial({ color: '#ff3ad0', toneMapped: false }), [0, 2.55, .52], [PI / 2 - .12, 0, 0], 1, false);
    // catwalk railings
    for (const sx of [-1, 1]) { mesh(G, box(.06, .06, 14, 1), metal, [sx * 4.5, 1.0, 4]); for (let z = -3; z <= 11; z += 2) mesh(G, box(.05, 1.0, .05, 1), metal, [sx * 4.5, .5, z]); }
    const anchors = { chair: [0, 0, 2.2], seat: [0, .62, 2.1], desk: [0, .95, -1.4], wall: [0, 4.3, -8.5], bigScreen: [0, 4.3, -9], vats: vatGlow.map(v => v.p), button: [.6, .95, -2.3] };
    let bigTex = null;
    return Object.assign(S, { anchors, vatGlow, chair, screens: scr, set(p = {}) { const big = scr.find(s => s.big); if (p.bigScreen) { big.m.map = p.bigScreen; big.m.needsUpdate = true; } chair.rotation.y = p.chairRot || 0; bigBtn.material.emissiveIntensity = p.button ? 2 : .8; },
      update(t) { scr.forEach((s, i) => { if (!s.big) s.m.color.setScalar(.7 + .3 * Math.sin(t * 3 + i * 1.7) ** 2); }); } });
  })();

  // ======================= G: PARK / HILLTOP =======================
  const park = await (async () => { const S = mk([0, 0, -1500]), G = S.group;
    const grass = K.tex('leafy_grass', { color: '#b8d890', repeat: [1, 1] });
    const H = (x, z) => { const r = Math.hypot(x, z); return 6 * Math.exp(-r * r / 900) + K.fbm(x * .02, z * .02) * 1.6 - Math.max(0, -z - 60) * .25; };
    K.terrain(G, { w: 400, d: 400, seg: 160, h: H, mat: grass, uvM: 3 });
    const at = (x, z) => [x, H(x, z), z];
    for (let i = 0; i < 26; i++) { const a = hash(i * 1.7) * 6.28, r = 18 + hash(i * 3.1) * 70; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a)) + PI / 2) < .45 && r < 50) continue; const x = Math.cos(a) * r, z = Math.sin(a) * r; K.tree(G, at(x, z), .9 + hash(i) * .7, i); }
    // folding chair (Mom), thermos, picnic table, lantern, blanket
    const fc = new THREE.Group(); fc.position.set(...at(1.5, 1)); fc.rotation.y = PI + .3; G.add(fc); const alu = std('#c8ccd4', { metalness: .9, roughness: .3 }), canvas = std('#2a6ab8', { roughness: .85 });
    for (const sx of [-1, 1]) { mesh(fc, cyl(.015, .015, .95, 6), alu, [sx * .25, .42, 0], [.45, 0, 0]); mesh(fc, cyl(.015, .015, .95, 6), alu, [sx * .25, .42, 0], [-.45, 0, 0]); }
    mesh(fc, box(.5, .03, .42, 1), canvas, [0, .45, 0]); mesh(fc, box(.5, .5, .03, 1), canvas, [0, .72, .22], [-.15, 0, 0]);
    const th = new THREE.Group(); th.position.copy(fc.position).add(new THREE.Vector3(.5, 0, .3)); G.add(th); mesh(th, cyl(.05, .05, .3, 14), std('#c0392b', { roughness: .3, metalness: .4 }), [0, .15, 0]); mesh(th, cyl(.045, .045, .06, 14), alu, [0, .33, 0]);
    const blanket = mesh(G, new THREE.PlaneGeometry(2, 1.6).rotateX(-PI / 2), std('#ffffff', { map: ctex(128, 128, (g, w, h) => { g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(200,40,40,.7)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 16, 0, 16, h); g.fillRect(0, i * 16, w, 16); } }), roughness: 1 }), [-1, H(-1, 2) + .03, 2], [0, .3, 0], 1, false);
    const tbl = await K.model('wooden_picnic_table'); tbl.position.set(...at(-5, -2)); tbl.rotation.y = .5; G.add(tbl);
    const lantern = new THREE.Group(); lantern.position.set(...at(1.1, .4)); G.add(lantern); mesh(lantern, cyl(.07, .08, .02, 12), std('#2a2a2a'), [0, .01, 0]); const lglass = mesh(lantern, cyl(.06, .06, .16, 12), new THREE.MeshStandardMaterial({ color: '#ffd28a', emissive: '#ffb050', emissiveIntensity: 0, transparent: true, opacity: .8 }), [0, .1, 0], [0, 0, 0], 1, false); mesh(lantern, new THREE.ConeGeometry(.08, .06, 12), std('#2a2a2a'), [0, .21, 0]);
    // the city on the horizon (low cubes with lit windows at night) toward -z
    const cityM = new THREE.MeshStandardMaterial({ color: '#8a96a8', roughness: .8, emissive: '#ffd29a', emissiveIntensity: 0 }); const cim = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityM, 60); const m4 = new THREE.Matrix4();
    for (let i = 0; i < 60; i++) { const w = 14 + hash(i) * 20, h = 20 + hash(i * 3) * 90; m4.compose(new THREE.Vector3(-300 + i * 10 + hash(i * 5) * 6, h / 2 - 30, -420 - hash(i * 7) * 120), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); cim.setMatrixAt(i, m4); } cim.castShadow = false; G.add(cim);
    const anchors = { chair: at(1.5, 1), top: at(0, 0), table: at(-5, -2), lantern: at(1.1, .4), view: [0, 0, -400], slope: at(0, 25), H };
    return Object.assign(S, { anchors, H, at, set(p = {}) { lglass.material.emissiveIntensity = p.night ? 3 : 0; cityM.emissiveIntensity = p.night ? .25 : 0; }, update() {} });
  })();

  // ======================= H/I: COAST + OPEN SEA =======================
  const coast = await (async () => { const S = mk([0, 0, 1500]), G = S.group;
    const sand = K.tex('coast_sand_01', { color: '#f0dcb8' });
    // beach: land rises toward -x; shoreline near x = 0 (sea level -0.3)
    const H = (x, z) => Math.min(8, -x * .06 + K.fbm(x * .03, z * .03) * .6 + (x < -60 ? (-x - 60) * .15 : 0)) - .8;
    K.terrain(G, { w: 360, d: 500, seg: 150, h: H, mat: sand, uvM: 3, ox: -120 });
    const water = K.water({ size: 2600, seg: 260, amp: .9, colDeep: '#08304e', colShallow: '#1a8a8e', foam: 1 }); water.mesh.position.set(0, -.3, 1500); scene.add(water.mesh); water.mesh.visible = false;
    const rocks = await K.model('coast_rocks_01'); for (const [x, z, s, r] of [[-12, -60, 3, 0], [-6, 70, 2.4, 2], [-30, 120, 4, 1]]) { const c = rocks.clone(true); c.position.set(x, H(x, z) - .5, z); c.scale.setScalar(s); c.rotation.y = r; G.add(c); }
    for (const [x, z, s] of [[-40, -20, 1], [-46, 10, 1.2], [-52, 40, .9], [-38, 60, 1.1]]) K.tree(G, [x, H(x, z), z], s, (x * 3) | 0, '#c8e0a0');
    // umbrellas + towels
    for (let i = 0; i < 6; i++) { const x = -14 - hash(i) * 14, z = -40 + i * 16; const u = new THREE.Group(); u.position.set(x, H(x, z), z); G.add(u); mesh(u, cyl(.03, .03, 2.2, 6), std('#eeeeee'), [0, 1.1, 0]);
      mesh(u, new THREE.ConeGeometry(1.2, .5, 12, 1, true), std(['#ff3a5a', '#ffd23a', '#2aa7ff', '#3aff8a'][i % 4], { side: THREE.DoubleSide }), [0, 2.2, 0]);
      mesh(u, new THREE.PlaneGeometry(.8, 1.7).rotateX(-PI / 2), std(['#ff8a2a', '#6a2cff', '#2affc8'][i % 3]), [.8, .03, .3], [0, hash(i) * 2, 0], 1, false); }
    // P7 movable beach kit (scale cues near the lens): 8 umbrellas + towels, a lifeguard tower with flag; and a far city with lit windows (blue hour)
    const kitU = [...Array(8)].map((_, i) => { const u = new THREE.Group(); G.add(u); u.visible = false; mesh(u, cyl(.035, .035, 2.3, 6), std('#eeeeee'), [0, 1.15, 0]);
      mesh(u, new THREE.ConeGeometry(1.3, .55, 14, 1, true), std(['#ff3a5a', '#ffd23a', '#2aa7ff', '#ff8a2a', '#3ad08a'][i % 5], { side: THREE.DoubleSide }), [0, 2.25, 0]);
      mesh(u, new THREE.PlaneGeometry(.8, 1.7).rotateX(-PI / 2), std(['#ff8a2a', '#6a2cff', '#2affc8', '#ff4a8a'][i % 4]), [.9, .04, .2], [0, hash(i + 2) * 2, 0], 1, false); return u; });
    const tower = new THREE.Group(); G.add(tower); tower.visible = false; { const wm = std('#f2efe6', { roughness: .7 }), rm = std('#d8342c');
      for (const [x, z] of [[-.9, -.9], [.9, -.9], [-.9, .9], [.9, .9]]) mesh(tower, cyl(.07, .07, 2.6, 6), wm, [x, 1.3, z]);
      mesh(tower, box(2.4, 1.3, 2.4, 1), wm, [0, 3.2, 0]); mesh(tower, box(2.9, .15, 2.9, 1), rm, [0, 4.0, 0]); mesh(tower, box(2.42, .3, 2.42, 1), rm, [0, 2.75, 0]);
      mesh(tower, box(.5, 2.8, .1, 1), wm, [1.2, 1.4, 1.5], [-.5, 0, 0]); mesh(tower, cyl(.03, .03, 1.6, 5), wm, [0, 4.8, 0]); mesh(tower, box(.7, .45, .02, 1), rm, [.36, 5.35, 0]); }
    const winT = ctex(128, 256, (g, w, h) => { g.fillStyle = '#141a2e'; g.fillRect(0, 0, w, h); for (let y = 8; y < h - 6; y += 14) for (let x = 8; x < w - 6; x += 14) { const b = hash(x * 7 + y * 13); if (b > .45) { g.fillStyle = b > .85 ? '#ffe6a8' : b > .65 ? '#ffc870' : '#8ab0ff'; g.fillRect(x, y, 7, 8); } } });
    const cityM = new THREE.MeshStandardMaterial({ color: '#1a2036', map: winT, emissive: '#ffffff', emissiveMap: winT, emissiveIntensity: 0, roughness: .8 });
    const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cityM, 70); { const m4 = new THREE.Matrix4();
      for (let i = 0; i < 70; i++) { const w = 12 + hash(i * 2.1) * 22, h = 18 + Math.pow(hash(i * 3.3), 2) * 120; m4.compose(new THREE.Vector3(-420 - hash(i * 5.7) * 160, h / 2 - 4, -700 + i * 20 + hash(i) * 8), new THREE.Quaternion(), new THREE.Vector3(w, h, w)); city.setMatrixAt(i, m4); } }
    city.visible = false; city.castShadow = false; G.add(city);
    // boat, paddleboard, buoys, whale
    const boat = new THREE.Group(); G.add(boat); { const hs = new THREE.Shape(); hs.moveTo(-3, 0); hs.lineTo(2.6, 0); hs.quadraticCurveTo(3.6, .2, 4, 1.2); hs.lineTo(-3.2, 1.2); hs.closePath();
      const hg = new THREE.ExtrudeGeometry(hs, { depth: 2.2, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }); hg.translate(0, -.6, -1.1); mesh(boat, hg, new THREE.MeshPhysicalMaterial({ color: '#f4f4f0', roughness: .3, clearcoat: 1 }));
      mesh(boat, box(2, 1.2, 1.8, 1), std('#2a5bd0'), [-.6, 1.1, 0]); mesh(boat, box(7.3, .15, 2.4, 1), std('#c0392b'), [.4, -.55, 0]); }
    const pb = new THREE.Group(); G.add(pb); mesh(pb, new THREE.CapsuleGeometry(.35, 2.2, 4, 12).rotateZ(PI / 2).scale(1, .2, 1), std('#ffd23a', { roughness: .4 }));
    const buoyM = await K.model('ocean_buoy'); const buoys = [0, 1, 2].map(i => { const b = buoyM.clone(true); b.scale.setScalar(1.2); G.add(b); return b; });
    const whale = new THREE.Group(); G.add(whale); { const wm = new THREE.MeshPhysicalMaterial({ color: '#3a4a6a', roughness: .4, clearcoat: .4 }); const body = new THREE.SphereGeometry(1, 24, 16).scale(7, 2.2, 2.6); mesh(whale, body, wm);
      mesh(whale, new THREE.SphereGeometry(1, 16, 10).scale(5.5, 1.4, 2.2), std('#d8dce4', { roughness: .5 }), [1, -.9, 0]);
      const tail = new THREE.Shape(); tail.moveTo(0, 0); tail.quadraticCurveTo(1.5, 2, 3, 2.4); tail.quadraticCurveTo(1.8, .6, 0, 0); tail.quadraticCurveTo(1.8, -.6, 3, -2.4); tail.quadraticCurveTo(1.5, -2, 0, 0);
      const tg = new THREE.ExtrudeGeometry(tail, { depth: .3, bevelEnabled: false }); tg.rotateX(PI / 2); mesh(whale, tg, wm, [-7.5, .3, 0], [0, PI, 0]);
      for (const sz of [-1, 1]) { mesh(whale, new THREE.SphereGeometry(.18, 10, 8), std('#101010'), [4.6, .2, sz * 1.9]); } }
    const anchors = { beach: [-10, 0, 0], shore: [0, -.3, 0], bay: [120, -.3, 0], sea: [400, -.3, 0], H };
    return Object.assign(S, { anchors, H, water, boat, pb, buoys, whale, set(p = {}) {
        const put = (o, v) => { if (!v) { o.visible = false; return; } o.visible = true; o.position.set(...v.p); o.rotation.set(v.rx || 0, v.ry || 0, v.rz || 0); if (v.s) o.scale.setScalar(v.s); };
        put(boat, p.boat); put(pb, p.paddle); put(whale, p.whale); buoys.forEach((b, i) => put(b, (p.buoys || [])[i]));
        kitU.forEach((u, i) => { const v = (p.umbs || [])[i]; u.visible = !!v; if (v) { u.position.set(v[0], H(v[0], v[2]), v[2]); u.rotation.set(.05 * Math.sin(i * 3), 0, .06 * Math.cos(i * 2)); } });
        tower.visible = !!p.tower; if (p.tower) { tower.position.set(p.tower[0], H(p.tower[0], p.tower[2]), p.tower[2]); tower.rotation.y = p.tower[3] || 0; }
        city.visible = !!p.city; cityM.emissiveIntensity = p.city || 0; },
      update(t, cam) { water.mesh.visible = G.visible; water.update(t, cam); }, rings: l => water.rings(l), bodies: l => water.bodies(l) });
  })();

  // ======================= J: ABOVE THE CLOUDS =======================
  const sky = (() => { const S = mk([3000, 0, 0]), G = S.group;
    const deck = K.clouds({ size: 4000, y: 300, cover: .5, scale: .009, col: '#fff2e6', shade: '#6a6aa0' }); deck.mesh.position.set(3000, 300, 0); G.add(deck.mesh); deck.mesh.position.set(0, 300, 0);
    const deck2 = K.clouds({ size: 4000, y: 300, cover: .55, scale: .004, col: '#ffe8d8', shade: '#5a5a90', alpha: .7 }); G.add(deck2.mesh); deck2.mesh.position.set(0, 285, 0);
    const solid = mesh(G, new THREE.PlaneGeometry(4000, 4000).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#9aa0c8', fog: false }), [0, 282, 0], [0, 0, 0], 1, false);
    const starT = ctex(1024, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const b = hash(i * 2.3); g.fillStyle = `rgba(255,255,255,${.3 + b * .7})`; const s = b > .97 ? 2.5 : 1.2; g.fillRect(hash(i) * w, hash(i + 7) * h * .55, s, s); } });
    const stars = new THREE.Mesh(new THREE.SphereGeometry(1800, 32, 16), new THREE.MeshBasicMaterial({ map: starT, side: THREE.BackSide, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); stars.userData.outline = false; G.add(stars); stars.position.y = 300;
    // P2: puffy cumulus tops = camera-facing instanced billboards (soft lit blobs: warm sun side, cool shaded base), sorted back to front
    const PN = 460, puffTex = ctex(256, 256, (g, w, h) => { for (let i = 0; i < 20; i++) { const a = hash(i) * PI * 2, r = Math.sqrt(hash(i + 3)) * .2, x = w * (.5 + Math.cos(a) * r), y = h * (.6 + Math.min(.12, Math.sin(a) * r * .7) - (i % 3 === 0 ? .08 : 0)), rr = w * (.13 + hash(i + 7) * .09);
        const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.45, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr, 0, PI * 2); g.fill(); } });
    const pGeo = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); const pOff = new Float32Array(PN * 4); const pAttr = new THREE.InstancedBufferAttribute(pOff, 4); pGeo.setAttribute('aOff', pAttr); pGeo.instanceCount = PN;
    const PU = { map: { value: puffTex }, uSun: { value: new THREE.Color('#ffc89a') }, uShade: { value: new THREE.Color('#6a5a9a') }, uSunDir: { value: new THREE.Vector3(1, .1, 0) }, uA: { value: 1 }, uHaze: { value: new THREE.Color('#f0c8a8') } };
    const pMat = new THREE.ShaderMaterial({ uniforms: PU, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec4 aOff; varying vec2 vUv; varying float vH; varying vec3 vSide; varying vec2 vSun; varying float vDist; uniform vec3 uSunDir; void main(){ vUv = uv; vec3 sv = (viewMatrix * vec4(uSunDir, 0.)).xyz; vSun = normalize(sv.xy + vec2(1e-4)) * .1; vSide = vec3(-sv.z); vec4 mv = viewMatrix * modelMatrix * vec4(aOff.xyz, 1.); mv.xy += position.xy * aOff.w; vDist = -mv.z; vH = position.y + .5;
        gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 uSun, uShade, uSunDir; uniform float uA; uniform vec3 uHaze; varying vec2 vUv; varying float vH; varying vec3 vSide; varying vec2 vSun; varying float vDist; void main(){ vec4 tx = texture2D(map, vUv); if (tx.a < .04) discard;
        float a2 = texture2D(map, vUv + vSun).a, a3 = texture2D(map, vUv + vSun * 2.5).a; float occ = clamp((a2 - tx.a) * 3.2 + (a3 - tx.a) * 1.8, -1., 1.);
        float lit = clamp(.62 - occ * 1.1 + (vH - .5) * .6, 0., 1.); float back = clamp(vSide.z, 0., 1.);
        vec3 c = mix(uShade, uSun * 1.12, smoothstep(.05, .95, lit)); c = mix(c, vec3(1., .97, .92), .28 * lit * lit);
        float rim = smoothstep(.75, .08, tx.a) * clamp(.4 - occ * 2., 0., 1.) * (.4 + 1.6 * back); c += uSun * rim * .9; c = mix(c, uSun * 1.05, smoothstep(.45, .0, tx.a) * .55);
        c = mix(c, uHaze, smoothstep(450., 1600., vDist) * .5);
        gl_FragColor = vec4(c, smoothstep(.04, .8, tx.a) * uA); }` });
    const puffs = new THREE.Mesh(pGeo, pMat); puffs.frustumCulled = false; puffs.userData.outline = false; puffs.renderOrder = 4; G.add(puffs);
    const PP = [...Array(PN)].map((_, i) => { const near = i < 120, a = hash(i * 1.37) * PI * 2, r = near ? 95 + hash(i * 2.71) * 230 : 300 + Math.sqrt(hash(i * 2.71)) * 1100; const cl = Math.floor(hash(i * .7) * 60);
      if (near) return [Math.cos(a) * r, 292 + hash(i * 5.3) * 14, Math.sin(a) * r, 55 + hash(i * 3.9) * 70];
      const sz = 120 + Math.pow(hash(i * 3.9), 1.6) * 360 + r * .16; return [Math.cos(a) * r, 300 + hash(i * 5.3) * 18 + (hash(cl) - .5) * 8 - sz * .16, Math.sin(a) * r, sz]; });
    const sortPuffs = (cam) => { const cx = cam.position.x - G.position.x, cy = cam.position.y - G.position.y, cz = cam.position.z - G.position.z;
      const o = PP.map(p => [p, (p[0] - cx) ** 2 + (p[1] - cy) ** 2 + (p[2] - cz) ** 2]).sort((a, b) => b[1] - a[1]); o.forEach(([p], i) => pOff.set(p, i * 4)); pAttr.needsUpdate = true; };
    const anchors = { deck: [0, 300, 0], above: [0, 340, 0] };
    return Object.assign(S, { anchors, deck, set(p = {}) { stars.material.opacity = p.stars ?? 0; solid.material.color.set(p.under || '#9aa0c8'); if (p.col) deck.U.uCol.value.set(p.col); if (p.shade) deck.U.uShade.value.set(p.shade); if (p.col) PU.uSun.value.set(p.col); if (p.shade) PU.uShade.value.set(p.shade); if (p.sun) PU.uSunDir.value.copy(p.sun).normalize(); if (p.haze) PU.uHaze.value.set(p.haze); },
      update(t, cam) { deck.update(t); deck2.update(t * .6); sortPuffs(cam); stars.position.set(cam.position.x - G.position.x, cam.position.y, cam.position.z - G.position.z); } });
  })();

  return { bedroom, control, park, coast, sky };
}
