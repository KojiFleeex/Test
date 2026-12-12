// W07 SET D/E — downtown extensions on top of city.js (same group, world origin): LED billboards with switchable content,
// an elevated road bridge over the street (Fight 1 van gag), traffic lights, and the destruction kit for the fights
// (asphalt crack decals, concrete debris, dust puffs, a breakable rooftop).
// extend(city, ctx, LD) -> {
//   boards: [{ mesh, set(mode) }]  mode 'ad0'..'ad3' | 'vex' (VEXCORP logo) | 'face' (Vex portrait) | 'off';  boardsAll(mode)
//   bridge: { group, set({ tilt 0..1 (deck end sags off pillar B), crack 0..1 }), deckY, x, edge:[x,y,z] (the deck lip the van slides off) }
//   cracks(list [{ x, z, s, rot, a }]) asphalt crack decals (world xz, size m)  | debris(list) | dust(list) (see kit.js)
//   lights: traffic light groups (S14 head bump), anchors: { plaza:[-150,0,0], bridge:[120,9,0], crosswalk:[-6,0,0] }
// }
import makeKit from './kit.js';
export default async function extend(city, ctx, LD) {
  const { core } = ctx; const K = await makeKit(ctx, LD); const { THREE, PI, hash, mesh, box, cyl } = K;
  const G = city.group;
  // ---------- billboards ----------
  const drawAd = (k) => (g, w, h) => {
    const ads = [['GROW-MAX', '#6a2cff', '#ff3ad0', 'DOUBLE YOU. NIGHTLY.'], ['NOODLE NOOK', '#ff8a2a', '#ffd23a', 'SLURP RESPONSIBLY'], ['VOLT & CO.', '#1aa7ff', '#2affc8', 'CHARGE AHEAD'], ['STRETCH GYM', '#e8343a', '#ffb02a', 'BULK SEASON IS HERE']][k];
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, ads[1]); gr.addColorStop(1, ads[2]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.15)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(hash(i + k) * w, hash(i * 3 + k) * h, 30 + hash(i * 7) * 90, 0, PI * 2); g.fill(); }
    g.fillStyle = '#ffffff'; g.font = `bold ${h * .32}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ads[0], w / 2, h * .42);
    g.font = `bold ${h * .1}px sans-serif`; g.fillText(ads[3], w / 2, h * .76); };
  const drawVex = (g, w, h) => { g.fillStyle = '#12061f'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * .6); gr.addColorStop(0, '#6a2cff'); gr.addColorStop(1, '#12061f'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.font = `bold ${h * .42}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VEXCORP', w / 2, h * .45);
    g.fillStyle = '#ff3ad0'; g.font = `bold ${h * .09}px sans-serif`; g.fillText('THE FUTURE IS BIGGER', w / 2, h * .8); g.strokeStyle = '#ff3ad0'; g.lineWidth = 10; g.strokeRect(20, 20, w - 40, h - 40); };
  const drawFace = (g, w, h) => { g.fillStyle = '#1a0a2a'; g.fillRect(0, 0, w, h);
    const cx = w * .5, cy = h * .58; g.fillStyle = '#6a2cc9'; g.beginPath(); g.ellipse(cx, h * 1.05, w * .3, h * .35, 0, 0, PI * 2); g.fill();   // shoulders
    g.fillStyle = '#d9dde6'; for (let i = 0; i < 9; i++) { g.beginPath(); const a = -PI * .9 + i * PI * .1; g.moveTo(cx + Math.cos(a) * w * .1, cy - h * .3); g.lineTo(cx + Math.cos(a) * w * .22, cy - h * .55 - (4 - Math.abs(i - 4)) * h * .03); g.lineTo(cx + Math.cos(a + .2) * w * .1, cy - h * .28); g.fill(); }
    g.fillStyle = '#f0d2c0'; g.beginPath(); g.ellipse(cx, cy, w * .13, h * .32, 0, 0, PI * 2); g.fill();
    g.fillStyle = 'rgba(95,244,255,.75)'; g.fillRect(cx - w * .14, cy - h * .1, w * .28, h * .08); g.fillStyle = '#ff3ad0'; g.fillRect(cx - w * .14, cy - h * .1, w * .28, h * .012); g.fillRect(cx - w * .14, cy - h * .03, w * .28, h * .012);
    g.strokeStyle = '#3a1a2a'; g.lineWidth = h * .015; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - w * .05, cy + h * .14); g.quadraticCurveTo(cx + w * .02, cy + h * .19, cx + w * .07, cy + h * .11); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < h; y += 6) g.fillRect(0, y, w, 2); };
  const texs = { ad0: core.canvasTex(1024, 512, drawAd(0)), ad1: core.canvasTex(1024, 512, drawAd(1)), ad2: core.canvasTex(1024, 512, drawAd(2)), ad3: core.canvasTex(1024, 512, drawAd(3)),
    vex: core.canvasTex(1024, 512, drawVex), face: core.canvasTex(1024, 512, drawFace) };
  const frameM = new THREE.MeshStandardMaterial({ color: '#2a2c30', metalness: .7, roughness: .4 });
  const boards = [];
  // [x, z of the face, width, y, ry]: on street-facing tower faces (north towers face +z at z = -10.5, south towers face -z at z = 10.5)
  for (const [x, z, w, y, ry, ad] of [[-6, -10.6, 16, 24, 0, 'ad0'], [50, -10.6, 14, 20, 0, 'ad1'], [-58, 10.6, 14, 22, PI, 'ad2'], [40, 10.6, 18, 30, PI, 'ad3'], [-54, -10.6, 12, 34, 0, 'ad2'], [100, -10.6, 14, 18, 0, 'ad1']]) {
    const m = new THREE.MeshStandardMaterial({ map: texs[ad], emissiveMap: texs[ad], emissive: '#ffffff', emissiveIntensity: 1.1, roughness: .35 });
    const g = new THREE.Group(); g.position.set(x, y, z + (ry ? -.6 : .6)); g.rotation.y = ry; G.add(g);
    mesh(g, box(w + .8, w * .5 + .8, .5, 1), frameM, [0, 0, -.2]); const s = mesh(g, new THREE.PlaneGeometry(w, w * .5), m, [0, 0, .06], [0, 0, 0], 1, false); s.userData.outline = false;
    const b = { mesh: s, g, mat: m, set(mode) { if (mode === 'off') { m.emissiveIntensity = 0; m.color.set('#111'); return; } m.color.set('#fff'); m.map = m.emissiveMap = texs[mode] || texs.ad0; m.emissiveIntensity = 1.1; m.needsUpdate = true; } };
    b.def = ad; boards.push(b);
  }
  const boardsAll = (mode) => boards.forEach(b => b.set(mode === 'default' ? b.def : mode));

  // ---------- elevated road bridge across the street at x = 120 (deck y 9) ----------
  const bridge = (() => { const g = new THREE.Group(); g.position.set(122, 0, 0); G.add(g);
    const conc = K.tex('brushed_concrete', { color: '#cfc8bc' }), asph = K.tex('asphalt_02', { color: '#8a8a8a' });
    const pillars = [-14, 14].map(z => { const p = new THREE.Group(); p.position.set(0, 0, z); g.add(p); mesh(p, box(3, 9, 3, 2), conc, [0, 4.5, 0]); mesh(p, box(16, 1.2, 3.6, 2), conc, [0, 8.6, 0]); return p; });
    const deckA = new THREE.Group(); g.add(deckA); const deckB = new THREE.Group(); deckB.position.set(0, 9.2, 14); g.add(deckB);
    const deck = (par, z0, z1) => { const zc = (z0 + z1) / 2, L = Math.abs(z1 - z0); mesh(par, box(14, 1.2, L, 2), conc, [0, .6 + (par === deckA ? 9.2 : 0), zc]); mesh(par, box(13, .08, L, 4), asph, [0, 1.25 + (par === deckA ? 9.2 : 0), zc]);
      for (const sx of [-1, 1]) { mesh(par, box(.3, 1.0, L, 1), conc, [sx * 6.85, 1.7 + (par === deckA ? 9.2 : 0), zc]); } };
    deck(deckA, -90, 14); deck(deckB, 0, 70);
    const crackM = new THREE.MeshBasicMaterial({ color: '#1a1410', transparent: true, opacity: 0, depthWrite: false });
    const crackDec = mesh(pillars[1], new THREE.PlaneGeometry(3, 6), crackM, [1.52, 4.5, 0], [0, PI / 2, 0], 1, false); crackDec.userData.outline = false;
    const crackTex = core.canvasTex(256, 512, (gg, w, h) => { gg.clearRect(0, 0, w, h); gg.strokeStyle = '#000'; gg.lineCap = 'round';
      for (let i = 0; i < 6; i++) { gg.lineWidth = 6 - i * .7; gg.beginPath(); let x = w / 2, y = h * .5; gg.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (hash(i * 9 + k) - .5) * 80; y += (i % 2 ? -1 : 1) * (20 + hash(i + k * 3) * 40); gg.lineTo(x, y); } gg.stroke(); } });
    crackM.alphaMap = crackTex; crackM.needsUpdate = true;
    return { group: g, deckY: 10.4, x: 122, pillars, deckB, edge: [122, 10.4, 40], set(p = {}) { deckB.rotation.x = (p.tilt || 0) * .32; deckB.rotation.z = (p.tilt || 0) * .12; crackM.opacity = p.crack || 0; } };
  })();

  // ---------- traffic lights at the crosswalk ----------
  const lights = [];
  { const poleM = new THREE.MeshStandardMaterial({ color: '#3a3d42', metalness: .6, roughness: .4 });
    const lamp = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .8, roughness: .3 });
    for (const [x, z, ry] of [[-2.6, -7.3, 0], [-9.4, 7.3, PI]]) { const g = new THREE.Group(); g.position.set(x, .15, z); g.rotation.y = ry; G.add(g);
      mesh(g, cyl(.12, .14, 7.2, 10), poleM, [0, 3.6, 0]); mesh(g, cyl(.09, .09, 5.5, 8), poleM, [0, 7.0, 2.7], [PI / 2, 0, 0]);
      const hd = new THREE.Group(); hd.position.set(0, 6.3, 5.0); g.add(hd); mesh(hd, box(.5, 1.4, .45, 1), new THREE.MeshStandardMaterial({ color: '#1e2024', roughness: .5 }));
      ['#ff3020', '#ffb020', '#30ff70'].forEach((c, i) => mesh(hd, new THREE.CircleGeometry(.15, 16), lamp(i === 2 ? c : '#222'), [0, .42 - i * .42, .235], [0, 0, 0], 1, false));
      lights.push({ g, head: hd }); } }

  // ---------- destruction kit ----------
  const crackTexA = core.canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#000'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2 + hash(i) * .4; let x = w / 2, y = h / 2; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 9; k++) { const r = 18 + hash(i * 7 + k) * 22; x += Math.cos(a + (hash(i + k * 5) - .5) * .9) * r; y += Math.sin(a + (hash(i * 3 + k) - .5) * .9) * r; g.lineWidth = Math.max(1.5, 9 - k); g.lineTo(x, y); } g.stroke(); }
    g.fillStyle = '#000'; g.beginPath(); g.arc(w / 2, h / 2, 26, 0, PI * 2); g.fill(); });
  const crackMat = new THREE.MeshStandardMaterial({ color: '#141210', alphaMap: crackTexA, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  const crackIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), crackMat, 24); crackIM.count = 0; crackIM.userData.outline = false; crackIM.receiveShadow = true; crackIM.renderOrder = 2; crackIM.frustumCulled = false; G.add(crackIM);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  function cracks(list = []) { crackIM.count = Math.min(24, list.length); list.slice(0, 24).forEach((c, i) => { q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.rot || 0); m4.compose(new THREE.Vector3(c.x, (c.y ?? 0) + .03, c.z), q, new THREE.Vector3(c.s, 1, c.s)); crackIM.setMatrixAt(i, m4); }); crackIM.instanceMatrix.needsUpdate = true; }
  const deb = K.debris(G, 160), dust = K.puffs(G, 60);
  return { boards, boardsAll, bridge, lights, cracks, debris: deb.set, dust: dust.set, anchors: { plaza: [-150, 0, 0], bridge: [122, 10.4, 0], crosswalk: [-6, 0, 0] } };
}
