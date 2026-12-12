// w07 look-dev: downtown street (CC0 PBR textures + Poly Haven props + ambientCG leaves). Street runs along X, road z -6..6,
// sidewalks z ±6..±10 (top +.15), towers behind. Origin = world origin. build(ctx, LD) is async (glTF props).
// Returns { group, setMood(name), treeShadows(on), lamps, anchors }.
// r2: framed windows (frame + glass + mullions + sill, per-pane tilt so the HDRI reflection varies), night windows from 4
//     interior variants with warm/cool tints + dark ones, cornices / string courses / ledges, roof AC units + water tanks,
//     shop signs (invented names), leaf-card trees (ambientCG Leaf001 cluster atlas), clear-coat cars, parked cars.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export default async function build(ctx, LD) {
  const { core } = ctx; const { THREE, scene, hash } = core;
  const A = new URL('../../../assets/cc0/', import.meta.url).href;
  const TX = A + 'tex';
  const group = new THREE.Group(); scene.add(group);
  const add = (m, cast = true, recv = true) => { m.castShadow = cast; m.receiveShadow = recv; group.add(m); return m; };
  const boxAt = (w, h, d, mat, x, y, z, uvM, cast = true) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); if (uvM) LD.worldUV(g, uvM); return add(new THREE.Mesh(g, mat), cast); };
  const Y = new THREE.Vector3(0, 1, 0);

  // ---------- materials ----------
  const asphalt = LD.pbr(TX, 'asphalt_02', { color: '#9a9a9a', normalScale: [.8, .8] });
  const pavers = LD.pbr(TX, 'concrete_pavers', { color: '#d8d2c8' });
  const curbM = LD.pbr(TX, 'brushed_concrete', { color: '#c8c4bc' });
  const stoneM = LD.pbr(TX, 'brushed_concrete', { color: '#ece6da' });   // cornices, ledges, sills
  const facades = [
    LD.pbr(TX, 'concrete_tile_facade', { color: '#c9c3bd' }),
    LD.pbr(TX, 'rectangular_facade_tiles', { color: '#d8cdb8' }),
    LD.pbr(TX, 'red_brick', {}),
    LD.pbr(TX, 'white_sandstone_bricks', { color: '#efe6d6' }),
    LD.pbr(TX, 'yellow_plaster_02', {}),
    LD.pbr(TX, 'brushed_concrete', { color: '#b7c2c8' }),
  ];
  const facadeTile = [3.2, 3.6, 2.2, 2.4, 3.0, 4.0];
  const frameCols = ['#2b2d31', '#e9e4da', '#3b3029', '#f1ede4', '#5a4a3a', '#262a30'];   // per facade
  const roofM = new THREE.MeshStandardMaterial({ color: '#5b5d62', roughness: .8 });
  const metalM = new THREE.MeshStandardMaterial({ color: '#a9adb3', roughness: .4, metalness: .8 });
  const paintM = new THREE.MeshStandardMaterial({ color: '#f2efe6', roughness: .6 });
  const yellowPaint = new THREE.MeshStandardMaterial({ color: '#e8b52a', roughness: .6 });
  // glass: partly metallic so it mirrors the HDRI (fresnel alone reads black head-on)
  const glassProps = { color: '#8fa6bb', roughness: .03, metalness: .55, envMapIntensity: 1.25 };
  const crossDraw = (g, w, h) => { g.fillStyle = '#1e1f22'; g.fillRect(w * .47, 0, w * .06, h); g.fillRect(0, h * .3, w, h * .05); };   // mullion + transom
  const glassMap = core.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); crossDraw(g, w, h); }, [1, 1]);
  const glassM = new THREE.MeshStandardMaterial({ ...glassProps, map: glassMap });
  const emissiveByInstance = m => { m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
    '#include <emissivemap_fragment>\n#ifdef USE_INSTANCING_COLOR\n totalEmissiveRadiance *= vColor;\n#endif'); }; m.customProgramCacheKey = () => 'emisInst'; return m; };
  // night interiors (greyscale; the per-window instance colour gives warm / cool)
  const interior = (kind) => core.canvasTex(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.75, '#a8a8a8'); gr.addColorStop(1, '#3a3a3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    if (kind === 0) { g.fillStyle = '#2a2a2a'; g.fillRect(w * .1, h * .62, w * .38, h * .38); g.fillRect(w * .62, h * .5, w * .1, h * .5); }            // room: sofa + lamp
    if (kind === 1) { for (const [x0, x1] of [[0, .3], [.7, 1]]) for (let x = x0 * w; x < x1 * w; x += 6) { g.fillStyle = (x / 6) % 2 ? '#6a6a6a' : '#505050'; g.fillRect(x, 0, 6, h); } } // curtains
    if (kind === 2) { for (let y = 0; y < h; y += 10) { g.fillStyle = '#4a4a4a'; g.fillRect(0, y, w, 4); } }                                          // blinds
    if (kind === 3) { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8d8d8'; g.fillRect(w * .55, h * .45, w * .3, h * .2); }   // dim room + TV
    crossDraw(g, w, h);
  }, [1, 1]);
  const litMs = [0, 1, 2, 3].map(k => { const t = interior(k); return emissiveByInstance(new THREE.MeshStandardMaterial({ ...glassProps, map: glassMap, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0 })); });
  const shopTex = core.canvasTex(512, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff4e0'); gr.addColorStop(1, '#a08060'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let x = 10; x < w; x += 70) { g.fillStyle = '#5a4030'; g.fillRect(x, h * .35, 50, 6); g.fillRect(x, h * .65, 50, 6);
      for (let k = 0; k < 6; k++) { g.fillStyle = ['#c0392b', '#2e86c1', '#f1c40f', '#27ae60', '#8e44ad'][(x + k) % 5]; g.fillRect(x + k * 8, h * .35 - 14, 6, 14); g.fillRect(x + k * 8 + 2, h * .65 - 12, 6, 12); } }
    g.fillStyle = 'rgba(40,30,20,.6)'; g.fillRect(w * .4, h * .55, 24, h * .45); g.fillRect(w * .8, h * .5, 20, h * .5);   // shoppers
  }, [1, 1]);
  const shopM = new THREE.MeshStandardMaterial({ ...glassProps, metalness: .45, emissive: '#ffd9a8', emissiveMap: shopTex, emissiveIntensity: 0 });
  const frameM = emissiveByInstance(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .45, metalness: .3 }));

  // ---------- ground ----------
  const L = 420;
  add(new THREE.Mesh(LD.worldUV(new THREE.PlaneGeometry(L, 12).rotateX(-Math.PI / 2), 7), asphalt), false);
  const far = new THREE.Mesh(LD.worldUV(new THREE.PlaneGeometry(900, 900).rotateX(-Math.PI / 2), 9), asphalt); far.position.y = -.02; add(far, false);
  for (const s of [-1, 1]) {
    boxAt(L, .15, 3.7, pavers, 0, .075, s * 8.15, 1.6, false);          // sidewalk
    boxAt(L, .16, .3, curbM, 0, .08, s * 6.15, 1.2, false);             // curb
  }
  const m4 = new THREE.Matrix4();
  const dash = new THREE.InstancedMesh(new THREE.PlaneGeometry(3, .15).rotateX(-Math.PI / 2), paintM, 60); dash.receiveShadow = true;
  for (let i = 0; i < 60; i++) { m4.makeTranslation(-180 + i * 6, .012, 0); dash.setMatrixAt(i, m4); } group.add(dash);
  for (const s of [-1, 1]) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(L, .15).rotateX(-Math.PI / 2), yellowPaint); ln.position.set(0, .012, s * 5.6); add(ln, false); }
  const CWX = -6;   // crosswalk (zebra) + stop lines
  const cw = new THREE.InstancedMesh(new THREE.PlaneGeometry(4, .55).rotateX(-Math.PI / 2), paintM, 13); cw.receiveShadow = true;
  for (let i = 0; i < 11; i++) { m4.makeTranslation(CWX, .013, -5 + i * 1.0); cw.setMatrixAt(i, m4); }
  for (const [i, sx] of [[11, -1], [12, 1]]) { m4.compose(new THREE.Vector3(CWX + sx * 3.2, .013, -sx * 3), new THREE.Quaternion().setFromAxisAngle(Y, Math.PI / 2), new THREE.Vector3(1.5, 1, .6)); cw.setMatrixAt(i, m4); }
  group.add(cw);

  // ---------- towers ----------
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const L_ = { glass: [], lit: [[], [], [], []], frame: [], stone: [], shop: [], ac: [] };
  const C = (h) => new THREE.Color(h);
  const tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();
  // put a box on a face: face = { O, T, N, ry }, u along face, y up, out from wall (front of box at out + d/2)
  const put = (arr, f, u, y, out, w, h, d, col, tilt = 0) => {
    const p = f.O.clone().addScaledVector(f.T, u).addScaledVector(f.N, out); p.y = y;
    tmpE.set(tilt ? (hash(u * 3.1 + y) - .5) * tilt : 0, f.ry + (tilt ? (hash(u + y * 2.7) - .5) * tilt : 0), 0, 'YXZ'); tmpQ.setFromEuler(tmpE);
    arr.push({ m: new THREE.Matrix4().compose(p, tmpQ.clone(), new THREE.Vector3(w, h, d)), c: col });
  };
  const SHOPS = ['BEANTOWN COFFEE', 'VOLT & CO.', 'NIGHTLY BAKERY', 'GROW MART', 'TALL TALES BOOKS', 'ZIPLINE PRINTS', 'PIXEL PHARMACY', 'NOODLE NOOK', 'STRETCH GYM', 'LUMEN OPTICS', 'BIG SHOES', 'DOUBLE DINER'];
  const signCols = [['#1f3b2f', '#f3e6c4'], ['#7a1f1f', '#fff1d6'], ['#20304f', '#ffd27a'], ['#f2e6cf', '#2a2a2a'], ['#3a2346', '#ffe0f0'], ['#0f4a4f', '#e8fff8']];
  const signMs = [];
  let shopN = 0;
  function sign(f, faceW) {
    const name = SHOPS[shopN % SHOPS.length], [bg, fg] = signCols[shopN % signCols.length]; shopN++;
    const t = core.canvasTex(1024, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
      g.fillStyle = fg; g.font = 'bold 92px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 4); }, [1, 1]);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0, roughness: .5 }); signMs.push(m);
    const sw = Math.min(faceW * .6, 9), geo = new THREE.BoxGeometry(sw, sw * 160 / 1024, .18);
    const mats = [roofM, roofM, roofM, roofM, m, roofM];
    const mesh = new THREE.Mesh(geo, mats); const p = f.O.clone().addScaledVector(f.N, .75); p.y = 4.55; mesh.position.copy(p); mesh.rotation.y = f.ry; add(mesh);
  }
  const towers = [];
  function tower(cx, cz, w, d, h, mi, o = {}) {
    const fm = facades[mi], tile = facadeTile[mi], main = o.store ?? true, fcol = C(frameCols[mi]);
    const body = boxAt(w, h, d, fm, cx, h / 2, cz, tile, o.cast ?? true);
    // parapet, cornice, string course above the shops, a ledge every 4th floor
    boxAt(w + .5, 1.0, d + .5, roofM, cx, h + .5, cz, 0);
    if (main) {
      boxAt(w + 1.1, .8, d + 1.1, stoneM, cx, h - .4, cz, 1.5); boxAt(w + .7, .3, d + .7, stoneM, cx, h - 1.0, cz, 1.5);
      boxAt(w + .5, .45, d + .5, stoneM, cx, 5.1, cz, 1.5);
      for (let y = 5.1 + 3.6 * 4; y < h - 6; y += 3.6 * 4) boxAt(w + .3, .18, d + .3, stoneM, cx, y - .6, cz, 1.5, false);
    }
    // roof: AC units, a water tank, an antenna
    const nAC = 2 + Math.floor(hash(cx * .7 + cz) * 4);
    for (let k = 0; k < nAC; k++) { const ax = cx + (hash(k + cx) - .5) * (w - 4), az = cz + (hash(k * 3 + cz) - .5) * (d - 4);
      L_.ac.push(new THREE.Matrix4().compose(new THREE.Vector3(ax, h + .8, az), new THREE.Quaternion(), new THREE.Vector3(2.2, 1.6, 1.6))); }
    if (hash(cz + cx) > .45) { const tx = cx - w * .22, tz = cz + d * .18;
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 3.2, 16), new THREE.MeshStandardMaterial({ color: '#6b4a32', roughness: .85 })); tank.position.set(tx, h + 3.6, tz); add(tank);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.85, 1.2, 16), roofM); cap.position.set(tx, h + 5.8, tz); add(cap);
      for (const [lx, lz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 2.0, 6), metalM); lg.position.set(tx + lx * 1.1, h + 1.0, tz + lz * 1.1); add(lg); } }
    if (hash(cx * 2.3) > .6) { const an = new THREE.Mesh(new THREE.CylinderGeometry(.06, .1, 9, 6), metalM); an.position.set(cx + w * .2, h + 4.5, cz - d * .2); add(an); }
    const floorH = o.floorH || 3.6, colW = o.colW || 3.2, pw = colW * (o.pw || .6), ph = floorH * (o.ph || .6), fh = main ? 5.6 : 2;
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const ry = Math.atan2(nx, nz), N = new THREE.Vector3(nx, 0, nz), T = new THREE.Vector3(Math.cos(ry), 0, -Math.sin(ry));
      const f = { O: new THREE.Vector3(cx + nx * w / 2, 0, cz + nz * d / 2), T, N, ry };
      if (nz && Math.sign(nz) === Math.sign(cz)) continue;          // faces turned away from the street: never seen
      if (nx && Math.abs(cx) > 160 && Math.sign(nx) === Math.sign(cx)) continue;   // street-end skyline: outer faces
      const faceW = nx ? d : w, n = Math.floor((faceW - 2) / colW), x0 = -((n - 1) * colW) / 2;
      for (let y = fh + 2.2; y < h - 2.5; y += floorH) for (let i = 0; i < n; i++) {
        const u = x0 + i * colW, r = hash(cx * 3.1 + y * 7.7 + cz * 1.9 + u * 5.3), r2 = hash(u * 9.1 + y * 1.3 + cx);
        // frame (instance colour = facade's frame colour), glass, mullion + transom, sill
        if (main) put(L_.frame, f, u, y, .05, pw + .22, ph + .22, .1, fcol);
        const tint = new THREE.Color().setHSL(.55 + (r2 - .5) * .12, .15 + r2 * .2, .45 + r * .2).multiplyScalar(1.9);   // day variation
        if (r < .42) { const v = Math.floor(r2 * 4), warm = hash(r * 77) ; const tc = warm < .6 ? C('#ffcf94') : warm < .82 ? C('#fff1dc') : C('#b8d4ff');
          tc.lerp(new THREE.Color(1, 1, 1), .12).multiplyScalar(.6 + .65 * hash(r2 * 31)); put(L_.lit[v], f, u, y, .07, pw, ph, .1, tc, .03); }
        else put(L_.glass, f, u, y, .07, pw, ph, .1, tint, .03);
        if (main) put(L_.stone, f, u, y - ph / 2 - .12, .12, pw + .5, .12, .26, C('#ffffff'));
      }
      if (main) { // storefront: glass with interior, mullions, transom, awning, sign
        put(L_.shop, f, 0, 2.0, .04, faceW * .86, 3.0, .1, C('#ffffff'));
        for (let k = 0, nm = Math.round(faceW * .86 / 2.4); k <= nm; k++) put(L_.frame, f, (k / nm - .5) * faceW * .86, 2.0, .1, .14, 3.0, .08, fcol);
        put(L_.frame, f, 0, 2.6, .1, faceW * .86, .1, .08, fcol); put(L_.frame, f, 0, .45, .1, faceW * .86, .25, .1, fcol);
        const aw = new THREE.Mesh(new THREE.BoxGeometry(faceW * .9, .25, 1.4), new THREE.MeshStandardMaterial({ color: ['#a8322d', '#2f6f5e', '#2d4f8a', '#c07a28', '#5a3a6e'][Math.floor(hash(cx + cz * 3) * 5)], roughness: .7 }));
        aw.position.copy(f.O).addScaledVector(N, .7); aw.position.y = 3.9; aw.rotation.y = ry; add(aw);
        if (nz) sign(f, faceW);
      }
    }
    towers.push(body); return body;
  }
  const N = [[-78, 22, 18, 58, 0], [-54, 18, 16, 86, 1], [-32, 20, 18, 44, 2], [-6, 24, 20, 96, 5], [26, 16, 18, 52, 3], [50, 22, 18, 74, 4], [76, 20, 18, 40, 2], [100, 22, 18, 66, 0]];
  const Sx = [[-84, 20, 18, 48, 3], [-58, 22, 18, 70, 4], [-32, 18, 16, 38, 0], [-6, 20, 18, 62, 2], [40, 24, 18, 90, 1], [66, 18, 16, 46, 5], [92, 22, 18, 58, 3]];
  for (const [x, w, d, h, mi] of N) tower(x, -10.5 - d / 2, w, d, h, mi);
  for (const [x, w, d, h, mi] of Sx) tower(x, 10.5 + d / 2, w, d, h, mi);
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, x = -150 + (i * 13.7) % 300, z = side * (48 + hash(i * 2.3) * 70), w = 18 + hash(i) * 14, h = 50 + hash(i * 5.1) * 90;
    tower(x, z, w, 18 + hash(i + 9) * 10, h, i % 6, { store: false, colW: 4.2, floorH: 4.2 });
  }
  for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * (175 + hash(i + 40) * 60), z = -60 + i * 13; tower(x, z, 24, 22, 60 + hash(i + 3) * 80, (i + 2) % 6, { store: false, colW: 4.2, floorH: 4.2, cast: false }); }   // street-end skyline: no shadows
  const inst = (arr, mat, geo = unit, cast = false) => { arr = arr.filter(Boolean); if (!arr.length) return null; const im = new THREE.InstancedMesh(geo, mat, arr.length);
    arr.forEach((e, i) => { im.setMatrixAt(i, e.m || e); if (e.c) im.setColorAt(i, e.c); }); im.castShadow = cast; im.receiveShadow = true; im.userData.outline = cast; group.add(im); return im; };   // facade detail: no ink pass
  const paneQ = new THREE.PlaneGeometry(1, 1).translate(0, 0, .5);   // perf: glass = a quad on the front of its box slot (2 tris instead of 12)
  inst(L_.frame, frameM); inst(L_.glass, glassM, paneQ); L_.lit.forEach((a, k) => inst(a, litMs[k], paneQ)); inst(L_.shop, shopM, paneQ); inst(L_.stone, stoneM);
  const acG = mergeGeometries([new THREE.BoxGeometry(1, 1, 1), new THREE.CylinderGeometry(.3, .3, .08, 16).translate(.2, .52, 0)]);
  inst(L_.ac, new THREE.MeshStandardMaterial({ color: '#c9cbcf', roughness: .5, metalness: .4 }), acG, true);

  // ---------- street props ----------
  const S = LD.loadGLTF;
  const [lampSrc, hydSrc, canSrc, shrubSrc] = await Promise.all(['street_lamp_01', 'fire_hydrant', 'metal_trash_can', 'shrub_04'].map(n => S(`${A}models/${n}/${n}.gltf`)));
  const keep = (g, bad) => { g.traverse(o => { if (bad.test(o.name)) o.visible = false; }); return g; };
  const lamps = [], lampHeads = [];
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1, x = -96 + Math.floor(i / 2) * 24 + (s > 0 ? 12 : 0);
    const l = lampSrc.clone(true); l.scale.setScalar(1.5); l.position.set(x, .15, s * 6.9); l.rotation.y = s > 0 ? Math.PI : 0; group.add(l);
    l.traverse(o => { if (o.isMesh && /bulb|glass/.test(o.material.name)) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 0; lampHeads.push(o.material); o.castShadow = false; } });
    lamps.push(new THREE.Vector3(x, 5.6, s * 6.9));
  }
  for (const [x, z] of [[7.5, -6.75], [-14, -6.75], [9, 6.75], [34, -6.75], [-41, 6.75]]) { const h = keep(hydSrc.clone(true), /aged/); h.position.set(x + .3, .15, z); h.scale.setScalar(1.15); group.add(h); }
  for (const [x, z] of [[9.6, -9.7], [10.6, -9.7], [-4, 7.0], [3, -7.0], [-27, -7.0], [45, 7.0]]) { const c = keep(canSrc.clone(true), /rust/); c.position.set(x - .5, .15, z); c.scale.setScalar(1.6); group.add(c); }
  { const bb = new THREE.Box3().setFromObject(shrubSrc), k = 1.1 / Math.max(.01, bb.max.y - bb.min.y);
    for (const [x, z] of [[-1, -9.6], [15.2, -9.7], [-20, -9.6], [30, 9.6], [-36, 9.6]]) { const sh = shrubSrc.clone(true); sh.scale.setScalar(k * (.9 + hash(x) * .3)); sh.position.set(x, .15, z); sh.rotation.y = hash(x * 3) * 6; group.add(sh);
      boxAt(2.2, .5, .9, stoneM, x, .4, z + Math.sign(z) * .05, 1, true); sh.position.y = .65; } }

  // trees: bark trunk + branches, canopy of leaf-cluster cards (ambientCG Leaf001 composited into a cluster atlas),
  // card normals bent outward from the canopy centre so the crown shades as a volume; alpha-cut shadow (dappled)
  const leafTex = new THREE.TextureLoader().load(TX + '/acg/Leaf001/leaf_cluster.png'); leafTex.colorSpace = THREE.SRGBColorSpace; leafTex.anisotropy = 8;
  const leafM = new THREE.MeshStandardMaterial({ map: leafTex, alphaTest: .45, side: THREE.DoubleSide, roughness: .75, color: '#d8e8c8', envMapIntensity: .8 });
  leafM.onBeforeCompile = sh => {   // fade out cards seen edge-on (they smear into streaks)
    sh.vertexShader = 'attribute vec3 aCardN;\nvarying float vFace;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vFace = abs(dot(normalize(normalMatrix * aCardN), normalize(-mvPosition.xyz)));');
    sh.fragmentShader = 'varying float vFace;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', 'if (vFace < 0.28) discard;\n#include <alphatest_fragment>'); };
  leafM.customProgramCacheKey = () => 'leafCard';
  const barkM = LD.pbr(TX, 'bark_brown_02', { repeat: [1, 3] });
  const cards = [], CC = new THREE.Vector3(0, 4.7, 0);
  for (let k = 0; k < 70; k++) {
    const g = new THREE.PlaneGeometry(1.6, 1.6), th = hash(k * 1.3) * 6.283, ph = Math.acos(1 - 2 * hash(k * 2.7)), r = .55 + .45 * Math.cbrt(hash(k * 5.1));
    const p = new THREE.Vector3(Math.sin(ph) * Math.cos(th) * 2.3 * r, Math.cos(ph) * 1.7 * r, Math.sin(ph) * Math.sin(th) * 2.3 * r).add(CC);
    // card faces mostly outward (+ jitter, random roll) so few are seen edge-on; aCardN keeps the true card normal
    const cn = p.clone().sub(CC).normalize().add(new THREE.Vector3(hash(k) - .5, hash(k + 9) - .5, hash(k + 19) - .5).multiplyScalar(.9)).normalize();
    g.rotateZ(hash(k * 7.7) * 6.28); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), cn)); g.translate(p.x, p.y, p.z);
    g.setAttribute('aCardN', new THREE.Float32BufferAttribute([...Array(4)].flatMap(() => [cn.x, cn.y, cn.z]), 3));
    const pos = g.attributes.position, nor = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) { const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(CC); v.y *= 1.3; v.normalize(); nor.setXYZ(i, v.x, v.y, v.z); }
    cards.push(g);
  }
  const crownG = mergeGeometries(cards);
  const trunkG = mergeGeometries([LD.worldUV(new THREE.CylinderGeometry(.14, .22, 4.2, 10).translate(0, 2.1, 0), 1),
    ...[0, 1, 2, 3].map(k => new THREE.CylinderGeometry(.05, .1, 1.5, 6).translate(0, .75, 0).rotateZ(.75).rotateY(k * 1.57 + .4).translate(0, 3.2 + k * .25, 0))]);
  const leafDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: leafTex, alphaTest: .45 });
  const pitM = new THREE.MeshStandardMaterial({ color: '#3b2d22', roughness: 1 });
  const treeMeshes = [];
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? -1 : 1, x = -90 + Math.floor(i / 2) * 26 + (s > 0 ? 6 : 18), z = s * 8.6, sc = .9 + hash(i * 4.4) * .25, ry = hash(i * 1.9) * 6.28;
    boxAt(1.4, .05, 1.4, pitM, x, .16, z, 0, false);
    const tr = new THREE.Mesh(trunkG, barkM); tr.position.set(x, .15, z); tr.scale.setScalar(sc); tr.rotation.y = ry; add(tr);
    const cr = new THREE.Mesh(crownG, leafM); cr.position.set(x, .15, z); cr.scale.setScalar(sc); cr.rotation.y = ry; cr.customDepthMaterial = leafDepth; cr.userData.outline = false; add(cr); treeMeshes.push(cr);
  }

  // cars: clear-coat paint (MeshPhysical), glass, chrome, rubber; parked along both curbs + a few in the lanes
  const tyreM = new THREE.MeshStandardMaterial({ color: '#1c1c1e', roughness: .85 }), rimM = new THREE.MeshStandardMaterial({ color: '#c9ccd2', roughness: .25, metalness: .95 });
  const carGlass = new THREE.MeshStandardMaterial({ color: '#4a5a6a', roughness: .03, metalness: .6, envMapIntensity: 1.3 });
  const trimM = new THREE.MeshStandardMaterial({ color: '#2a2b2e', roughness: .6 });
  const plateM = new THREE.MeshStandardMaterial({ color: '#f3f1e8', roughness: .5 });
  const headM = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#fff1d0', emissiveIntensity: 0, roughness: .1, metalness: .3 });
  const tailM = new THREE.MeshStandardMaterial({ color: '#8a1010', emissive: '#ff2010', emissiveIntensity: 0, roughness: .3 });
  const paints = {};
  const paint = c => paints[c] || (paints[c] = new THREE.MeshPhysicalMaterial({ color: c, metalness: .45, roughness: .38, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: 1.1 }));
  function car(x, z, ry, col, taxi) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; group.add(g); const P = paint(col);
    const part = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); g.add(o); return o; };
    part(new RoundedBoxGeometry(4.4, .72, 1.95, 4, .28), P, 0, .72, 0);
    part(new RoundedBoxGeometry(2.4, .78, 1.78, 4, .32), carGlass, -.25, 1.38, 0);
    part(new RoundedBoxGeometry(2.1, .1, 1.72, 2, .05), P, -.3, 1.78, 0);
    for (const sx of [-1, 1]) { part(new RoundedBoxGeometry(.18, .26, 2.0, 2, .08), trimM, sx * 2.2, .5, 0);                         // bumpers
      part(new THREE.BoxGeometry(.02, .14, .5), plateM, sx * 2.31, .52, 0); }
    for (const sz of [-1, 1]) part(new RoundedBoxGeometry(.18, .12, .16, 2, .04), P, .75, 1.18, sz * 1.02);                       // mirrors
    if (taxi) { const sg = part(new RoundedBoxGeometry(.7, .3, .4, 2, .06), new THREE.MeshStandardMaterial({ color: '#fff3c0', emissive: '#ffe39a', emissiveIntensity: 0, roughness: .4 }), -.3, 1.98, 0); lampHeads.push(sg.material); }
    for (const [wx, wz] of [[1.35, .9], [1.35, -.9], [-1.4, .9], [-1.4, -.9]]) {
      part(new THREE.CylinderGeometry(.38, .38, .26, 20).rotateX(Math.PI / 2), tyreM, wx, .38, wz);
      part(new THREE.CylinderGeometry(.22, .22, .28, 14).rotateX(Math.PI / 2), rimM, wx, .38, wz); }
    for (const sz of [-.65, .65]) { part(new THREE.BoxGeometry(.06, .16, .38), headM, 2.2, .86, sz); part(new THREE.BoxGeometry(.06, .14, .36), tailM, -2.2, .9, sz); }
    // perf: merge the ~25 parts into one mesh per material (draw calls dominate on SwiftShader)
    const byM = new Map(); g.children.slice().forEach(o => { o.updateMatrix(); const gg = o.geometry.clone().applyMatrix4(o.matrix);
      for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k);
      if (!gg.index) gg.setIndex([...Array(gg.attributes.position.count).keys()]);
      (byM.get(o.material) || byM.set(o.material, []).get(o.material)).push(gg); g.remove(o); });
    for (const [m, gs] of byM) { const mm = new THREE.Mesh(mergeGeometries(gs), m); mm.castShadow = mm.receiveShadow = true; g.add(mm); }
    return g;
  }
  const cars = [[-30, -3, 0, '#b8262b'], [-8, 3, Math.PI, '#e8b51f', 1], [14, -3, 0, '#1f4e8c'], [40, 3, Math.PI, '#e9e6df'], [-52, 3, Math.PI, '#2a8a86'], [62, -3, 0, '#e8b51f', 1], [-74, -3, 0, '#3b3f46'], [84, 3, Math.PI, '#b8262b'],
    // parked
    [3.2, -4.75, 0, '#c8cdd3'], [-3.6, -4.75, 0, '#7a1c24'], [-18, -4.75, 0, '#22385a'], [-34, -4.75, 0, '#e9e6df'], [24, 4.75, Math.PI, '#2f5d3a'], [-12, 4.75, Math.PI, '#d9a21b'], [-26, 4.75, Math.PI, '#4a4f57'], [30, -4.75, 0, '#b8262b']];
  for (const [x, z, ry, c, taxi] of cars) car(x, z, ry, c, taxi);

  // night: fake lamp pools (additive decals)
  const pools = lamps.map(p => { const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: core.glowTex, color: '#ffb86a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(p.x, .17, p.z * .82); m.userData.outline = false; m.renderOrder = 2; group.add(m); return m; });

  function setMood(name) {
    const night = name === 'night';
    litMs.forEach(m => m.emissiveIntensity = night ? 1.5 : 0);
    shopM.emissiveIntensity = night ? .9 : 0;
    signMs.forEach(m => m.emissiveIntensity = night ? .7 : 0);
    lampHeads.forEach(m => m.emissiveIntensity = night ? 6 : 0);
    headM.emissiveIntensity = night ? 5 : 0; tailM.emissiveIntensity = night ? 3 : 0;
    pools.forEach(m => m.material.opacity = night ? .5 : 0);
    asphalt.roughness = night ? .75 : 1;
  }
  const treeShadows = on => treeMeshes.forEach(m => m.castShadow = on);
  return { group, setMood, treeShadows, lamps, towers, anchors: { street: new THREE.Vector3(0, 0, 0) } };
}
