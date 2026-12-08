// ===== sets.js — locations for S03 "The Day the Sun Sent a Telegram" (Carrington Event, 1859) =====
// OFFICE : night telegraph office (Boston), desk with key / sounder / paper-tape register / battery jars, wires up the
//          wall to porcelain insulators and out of the window; the aurora glows in the window.        origin (0,0,0)
// OBS    : Carrington's private observatory by day: brass refractor through an open roof hatch, the Sun projected
//          onto a white board (sunspots + two flare beads), sketch desk.                               origin OBS
// COAST  : tropical night coast under the aurora (palms, sea, a little stone fort + lighthouse).      origin COAST
// CAMP   : Rocky Mountain miners' camp at night (tent, fire, pan, coffee pot), peaks, telegraph line.  origin CAMP
// SPACE  : Sun, Earth with dipole field lines, CME cloud, satellites.                                  origin SPACE
// DYNAMO : studio insert: bicycle wheel + bottle dynamo + headlamp.                                     origin DYN
export const OBS = [60, 0, 0], COAST = [0, 0, 400], CAMP = [0, 0, 200], SPACE = [0, 0, -700], DYN = [-80, 0, 0];

export function buildSets({ THREE, scene, core, P, TX }) {
  const { canvasTex, card } = core;
  const PI = Math.PI, TAU = PI * 2;
  const R = P.rng(303);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o });
  const mesh = (g, geo, m, x = 0, y = 0, z = 0, sh = true) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = sh; g.add(o); return o; };
  const Bx = (g, w, h, d, m, x, y, z, sh = true) => mesh(g, new THREE.BoxGeometry(w, h, d), m, x, y, z, sh);
  const Cy = (g, rt, rb, h, m, x, y, z, seg = 20, sh = true) => mesh(g, new THREE.CylinderGeometry(rt, rb, h, seg), m, x, y, z, sh);
  const Sp = (g, r, m, x, y, z, sh = true) => mesh(g, new THREE.SphereGeometry(r, 24, 16), m, x, y, z, sh);
  const put = (g, o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; if (s !== 1) o.scale.setScalar(s); g.add(o); return o; };
  const unlit = (c, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), toneMapped: false });
  const brass = M('#C9A24A', { metalness: .8, roughness: .32 });
  const iron = M('#3E434B', { metalness: .7, roughness: .45 });
  const wood = M('#7A4E2D'), woodD = M('#4E2E18');
  const noInk = o => { o.userData.noOutline = true; return o; };
  const tube = (g, pts, r, m, seg = 40) => mesh(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 8), m, 0, 0, 0);

  // ---------- aurora curtain shader (additive, animated rays; green base, red crown) ----------
  const auroraMats = [];
  function auroraMat({ green = '#3CFF8A', red = '#FF3A6A', alpha = 1, speed = 1, seed = 0 } = {}) {
    const m = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, cg: { value: new THREE.Color(green) }, cr: { value: new THREE.Color(red) }, alpha: { value: alpha }, spd: { value: speed }, seed: { value: seed } },
      vertexShader: `varying vec2 vUv; uniform float time, spd, seed; void main(){ vUv = uv; vec3 p = position; p.z += sin(uv.x * 9.0 + time * .6 * spd + seed) * 2.2 + sin(uv.x * 23.0 - time * .9 * spd) * .6; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
      fragmentShader: `varying vec2 vUv; uniform float time, alpha, spd, seed; uniform vec3 cg, cr;
        float h(float n){ return fract(sin(n) * 43758.5453); }
        float n1(float x){ float i = floor(x), f = fract(x); return mix(h(i), h(i + 1.0), f * f * (3.0 - 2.0 * f)); }
        void main(){
          float x = vUv.x * 60.0 + seed * 13.0;
          float rays = .55 + .45 * n1(x + time * .8 * spd) * n1(x * 2.7 - time * 1.3 * spd);
          float base = smoothstep(0.0, .08, vUv.y) * (1.0 - smoothstep(.15, 1.0, vUv.y));
          float edge = smoothstep(0.0, .06, vUv.x) * smoothstep(1.0, .94, vUv.x);
          vec3 c = mix(cg, cr, smoothstep(.25, .85, vUv.y));
          float a = rays * base * edge * alpha * (1.0 + .5 * smoothstep(.02, .0, abs(vUv.y - .06)));
          gl_FragColor = vec4(c * a * 1.6, a);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false });
    auroraMats.push(m); return m;
  }
  function aurora(g, { x = 0, y = 6, z = -60, w = 120, h = 40, ry = 0, bend = 40, ...o } = {}) {
    const geo = new THREE.PlaneGeometry(w, h, 80, 8); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w; p.setZ(i, -bend * (1 - Math.cos(u * PI)) ); }
    geo.computeVertexNormals();
    const a = noInk(mesh(g, geo, auroraMat(o), x, y + h / 2, z, false)); a.rotation.y = ry; a.renderOrder = -1; a.frustumCulled = false; return a;
  }
  function starDome(g, r = 300, { top = '#0B1236', mid = '#1B2A66', low = '#3A3F7A', stars = 500 } = {}) {
    const T = canvasTex(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.42, mid); gr.addColorStop(.5, low); gr.addColorStop(1, '#05070F'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < stars; i++) { const y = R() * h * .5; c.globalAlpha = .4 + R() * .6; c.fillStyle = '#FFFFFF'; const s = R() < .08 ? 3 : 1.6; c.fillRect(R() * w, y, s, s); } c.globalAlpha = 1; });
    return noInk(mesh(g, new THREE.SphereGeometry(r, 32, 16), new THREE.MeshBasicMaterial({ map: T, side: THREE.BackSide, fog: false, toneMapped: false }), 0, 0, 0, false));
  }
  const lowHill = (g, x, z, r, h, col, seed) => { const geo = new THREE.ConeGeometry(r, h, 7, 2); const p = geo.attributes.position; const rr = P.rng(seed);
    for (let i = 0; i < p.count; i++) if (p.getY(i) < h / 2 - .01) { p.setX(i, p.getX(i) * (.85 + rr() * .3)); p.setZ(i, p.getZ(i) * (.85 + rr() * .3)); }
    geo.computeVertexNormals(); return mesh(g, geo, new THREE.MeshStandardMaterial({ color: col, flatShading: true, roughness: 1 }), x, h / 2 - .02, z); };

  // ---------- cards ----------
  function person(parent, x, z, role, { h = 1.7, y = 0 } = {}) { const m = card(h); m.hgt = h; m.role = role; m.name = role + '_' + x.toFixed(1); parent.add(m); m.position.set(x, y, z); return m; }

  // =========================================================================================
  // OFFICE (Boston telegraph office, night)
  // =========================================================================================
  const office = new THREE.Group(); office.name = 'office'; scene.add(office);
  const officeA = {};
  {
    const papT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2F5A57'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3C6E69'; g.lineWidth = 10; for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x + 32, 0); g.lineTo(x + 32, h); g.stroke(); }
      g.fillStyle = '#C9A24A'; for (let y = 32; y < h; y += 96) for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x + 32, y - 10); g.lineTo(x + 40, y); g.lineTo(x + 32, y + 10); g.lineTo(x + 24, y); g.fill(); } }, [3, 2]);
    const wm = new THREE.MeshStandardMaterial({ map: papT, roughness: .95 });
    const fl = mesh(office, new THREE.PlaneGeometry(8, 8), TX.applyTex(M('#fff'), TX.woodPlanks({ base: '#6A4428', base2: '#7C5232' }), { normalScale: .5 })); fl.rotation.x = -PI / 2; TX.worldUV(fl, 1.4);
    const back = mesh(office, new THREE.PlaneGeometry(8, 3.6), wm, 0, 1.8, -2.6);
    const lw = mesh(office, new THREE.PlaneGeometry(8, 3.6), wm, -3, 1.8, 0); lw.rotation.y = PI / 2;
    const rw = mesh(office, new THREE.PlaneGeometry(8, 3.6), wm, 3, 1.8, 0); rw.rotation.y = -PI / 2;
    const ceil = mesh(office, new THREE.PlaneGeometry(8, 8), M('#3A2A22'), 0, 3.6, 0); ceil.rotation.x = PI / 2;
    // wainscot
    for (const [x, z, ry, w] of [[0, -2.57, 0, 8], [-2.97, 0, PI / 2, 8], [2.97, 0, -PI / 2, 8]]) { const b = Bx(office, w, 1.0, .04, M('#5A3620'), x, .5, z); b.rotation.y = ry; const r = Bx(office, w, .06, .07, M('#C9A24A', { metalness: .5, roughness: .4 }), x, 1.02, z); r.rotation.y = ry; }
    // window (aurora outside, animated): frame + an aurora "sky box" behind it
    const winX = 1.25;
    const outT = canvasTex(256, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0A1030'); gr.addColorStop(1, '#1E2A5E'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#fff'; for (let i = 0; i < 50; i++) g.fillRect(R() * w, R() * h * .7, 2, 2); g.fillStyle = '#0A0E20'; for (let i = 0; i < 7; i++) { const bw = 30 + R() * 30, bh = 60 + R() * 90; g.fillRect(i * 38, h - bh, bw, bh); } g.fillStyle = '#FFD27A'; for (let i = 0; i < 14; i++) g.fillRect(R() * w, h - 20 - R() * 80, 5, 7); });
    const outside = new THREE.Group(); put(office, outside, winX, 0, -2.6);
    noInk(mesh(outside, new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: outT, toneMapped: false }), 0, 1.9, -1.6, false));
    const aW = aurora(outside, { x: 0, y: 1.6, z: -1.4, w: 3.6, h: 2.4, bend: .3, alpha: .55, seed: 2 }); aW.scale.set(1, 1, .2);
    for (const [w, h, x, y] of [[1.4, .1, winX, 2.86], [1.4, .1, winX, 1.04], [.1, 1.9, winX - .66, 1.95], [.1, 1.9, winX + .66, 1.95], [.05, 1.8, winX, 1.95], [1.3, .05, winX, 1.95]]) Bx(office, w, h, .1, M('#E8DCC0'), x, y, -2.56);
    // cut the wall around the window: simplest = draw the outside as a hole by putting the wall in pieces
    back.visible = false;
    Bx(office, 8, 3.6 - 2.9 + .02, .02, wm, 0, 2.9 + .35, -2.6); Bx(office, 8, 1.0, .02, wm, 0, .5, -2.6);
    Bx(office, winX - .7 + 4, 1.9, .02, wm, (-4 + winX - .7) / 2, 1.95, -2.6); Bx(office, 4 - winX - .7, 1.9, .02, wm, (winX + .7 + 4) / 2, 1.95, -2.6);
    officeA.auroraWin = aW;
    // wall clock, sign, posters
    const clockT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#F4ECD6'; g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.fill(); g.strokeStyle = '#2A1E14'; g.lineWidth = 8; g.stroke(); g.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(128 + Math.sin(a) * 96, 128 - Math.cos(a) * 96); g.lineTo(128 + Math.sin(a) * 108, 128 - Math.cos(a) * 108); g.stroke(); }
      g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(128, 128); g.lineTo(175, 150); g.stroke(); });
    const clock = noInk(mesh(office, new THREE.CircleGeometry(.24, 32), new THREE.MeshStandardMaterial({ map: clockT, roughness: .6 }), -.9, 2.6, -2.56)); Cy(office, .26, .26, .05, woodD, -.9, 2.6, -2.58, 24).rotation.x = PI / 2;
    const signT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1F3A2A'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E2B13C'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#F2D27A'; g.font = 'bold 64px Georgia, serif'; g.textAlign = 'center'; g.fillText('TELEGRAPH', w / 2, 88); });
    noInk(mesh(office, new THREE.PlaneGeometry(1.6, .4), new THREE.MeshBasicMaterial({ map: signT, toneMapped: false, color: '#B0B0B0' }), -1.2, 3.1, -2.56, false));
    const mapT = canvasTex(384, 256, (g, w, h) => { g.fillStyle = '#E9DCB8'; g.fillRect(0, 0, w, h); g.fillStyle = '#9CB98A'; g.beginPath(); g.moveTo(40, 40); g.bezierCurveTo(160, 20, 300, 60, 340, 200); g.lineTo(60, 230); g.closePath(); g.fill(); g.strokeStyle = '#8A2D3A'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, 180); g.lineTo(200, 120); g.lineTo(290, 70); g.stroke(); g.fillStyle = '#2A1E14'; for (const [x, y] of [[120, 180], [200, 120], [290, 70]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } g.strokeStyle = '#5A3A22'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
    const mapM = noInk(mesh(office, new THREE.PlaneGeometry(1.2, .8), new THREE.MeshStandardMaterial({ map: mapT, roughness: .9 }), -2.95, 2.0, -.6)); mapM.rotation.y = PI / 2;
    // desk
    const desk = new THREE.Group(); put(office, desk, 0, 0, -1.9); officeA.desk = desk;
    Bx(desk, 2.6, .07, .9, wood, 0, .78, 0); Bx(desk, 2.5, .74, .1, woodD, 0, .38, -.38); for (const x of [-1.2, 1.2]) Bx(desk, .1, .74, .8, woodD, x, .38, 0);
    Bx(desk, .5, .5, .78, woodD, -.95, .45, 0); for (let i = 0; i < 2; i++) Bx(desk, .44, .2, .02, M('#6A4428'), -.95, .32 + i * .24, .4);
    // telegraph key (lever pivots) at the front centre
    const keyBase = Bx(desk, .26, .03, .12, M('#3A2416', { roughness: .4 }), -.15, .83, .22);
    const keyPiv = new THREE.Group(); keyPiv.position.set(-.15, .87, .22); desk.add(keyPiv);
    Bx(keyPiv, .2, .014, .02, brass, .02, 0, 0); const knob = Cy(keyPiv, .022, .022, .018, M('#141414', { roughness: .3 }), .12, .018, 0, 16);
    Cy(desk, .012, .012, .04, brass, -.15, .86, .22, 10); Cy(desk, .01, .01, .03, brass, -.04, .855, .22, 10);
    officeA.key = keyPiv; officeA.keyPos = () => desk.localToWorld(new THREE.Vector3(-.03, .9, .22));
    // sounder: two coils + armature bar
    const snd = new THREE.Group(); put(desk, snd, .3, .815, .05); Bx(snd, .26, .025, .14, M('#3A2416', { roughness: .4 }), 0, 0, 0);
    for (const x of [-.04, .04]) { Cy(snd, .024, .024, .08, M('#8A2D3A', { roughness: .5 }), x, .055, 0, 16); Cy(snd, .027, .027, .01, brass, x, .1, 0, 16); }
    const arm = new THREE.Group(); arm.position.set(-.11, .12, 0); snd.add(arm); Bx(arm, .22, .016, .025, brass, .11, 0, 0); Bx(snd, .02, .11, .02, brass, -.11, .06, 0);
    officeA.sounderArm = arm; officeA.sounderPos = () => snd.localToWorld(new THREE.Vector3(0, .13, 0));
    // paper-tape register (Morse register) with a long tape strip
    const reg = new THREE.Group(); put(desk, reg, -.7, .815, -.05); officeA.reg = reg;
    Bx(reg, .34, .18, .2, M('#2E3A4A', { metalness: .3, roughness: .5 }), 0, .09, 0); Cy(reg, .07, .07, .03, brass, -.1, .2, 0, 20).rotation.x = PI / 2; Cy(reg, .03, .03, .05, brass, .12, .17, .02, 16).rotation.x = PI / 2;
    const tapeT = canvasTex(1024, 64, (g, w, h) => { g.fillStyle = '#F6EED8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1E2A5A'; let x = 20; for (let i = 0; i < 60; i++) { const L = R() < .45 ? 30 : 9; g.fillRect(x, 28, L, 8); x += L + 12 + (R() < .2 ? 20 : 0); } });
    const tapeGeo = new THREE.PlaneGeometry(.9, .035, 40, 1); const tp = tapeGeo.attributes.position;
    for (let i = 0; i < tp.count; i++) { const u = (tp.getX(i) + .45) / .9; tp.setY(i, tp.getY(i) - .12 * u * u * 1.0); tp.setZ(i, .1 * Math.sin(u * 3)); }
    tapeGeo.computeVertexNormals();
    const tape = mesh(reg, tapeGeo, new THREE.MeshStandardMaterial({ map: tapeT, side: THREE.DoubleSide, roughness: .9 }), .62, .17, .05); tape.rotation.z = -.15;
    officeA.tape = tape; officeA.tapePos = () => reg.localToWorld(new THREE.Vector3(.75, .08, .08));
    const burnt = noInk(mesh(reg, new THREE.PlaneGeometry(.2, .05), new THREE.MeshBasicMaterial({ color: '#1A1410', transparent: true, opacity: 0 }), .8, .07, .09, false)); officeA.burnt = burnt;
    // battery jars (Daniell cells: glass jar, copper + zinc, blue liquid)
    const bat = new THREE.Group(); put(desk, bat, .85, .815, -.12); officeA.bat = bat;
    const glassM = new THREE.MeshStandardMaterial({ color: '#BFE3F0', transparent: true, opacity: .45, roughness: .1, metalness: 0 });
    const liqM = M('#2E7FD0', { roughness: .2, emissive: '#0A2A55', emissiveIntensity: .3 });
    for (let i = 0; i < 3; i++) { const x = (i - 1) * .13; Cy(bat, .05, .05, .16, glassM, x, .08, 0, 18); Cy(bat, .046, .046, .11, liqM, x, .055, 0, 18); Cy(bat, .012, .012, .2, M('#C8763A', { metalness: .7, roughness: .35 }), x - .02, .12, 0, 8); Cy(bat, .014, .014, .19, M('#9AA0A6', { metalness: .6 }), x + .02, .11, 0, 8); }
    // battery lead (the wire the operator unplugs): from the last jar to a terminal on the desk; its free end can be lifted
    const leadEnd = new THREE.Group(); bat.add(leadEnd); leadEnd.position.set(-.38, .02, .12); Cy(leadEnd, .012, .012, .05, M('#B8352E'), 0, .02, 0, 8);
    officeA.leadEnd = leadEnd; officeA.leadHome = leadEnd.position.clone();
    const leadM = M('#B8352E', { roughness: .5 });
    const leadMesh = { m: null };
    officeA.updateLead = () => { if (leadMesh.m) { leadMesh.m.geometry.dispose(); bat.remove(leadMesh.m); }
      const a = new THREE.Vector3(.15, .2, 0), b = leadEnd.position.clone().add(new THREE.Vector3(0, .045, 0)), mid = a.clone().lerp(b, .5); mid.y += .08;
      leadMesh.m = mesh(bat, new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, mid, b), 16, .006, 6), leadM, 0, 0, 0); };
    officeA.updateLead();
    // wires: from the sounder up the back wall to insulators and out through the window frame
    const wireM = M('#2A2A2A', { roughness: .6 });
    const wirePts = [[.3, .85, -1.85], [.42, 1.4, -2.5], [.5, 2.5, -2.5], [.62, 2.95, -2.5], [1.9, 2.95, -2.5], [2.6, 2.6, -2.58]];
    tube(office, wirePts, .008, wireM, 60);
    const wire2 = wirePts.map(([x, y, z]) => [x + .06, y + (y > 2.9 ? .08 : 0), z]); tube(office, wire2, .008, wireM, 60);
    for (const [x] of [[.62], [1.25], [1.9]]) { Cy(office, .03, .04, .07, M('#F4F1EA', { roughness: .3 }), x, 3.0, -2.5, 12); }
    officeA.wirePts = wirePts.map(p => new THREE.Vector3(...p));
    // lamp (oil lamp on desk) + a second lamp on the wall
    const lamp = new THREE.Group(); put(desk, lamp, .05, .815, -.25);
    Cy(lamp, .06, .07, .07, brass, 0, .035, 0, 16); Cy(lamp, .02, .03, .06, brass, 0, .1, 0, 12);
    Cy(lamp, .04, .05, .13, new THREE.MeshStandardMaterial({ color: '#FFF4D8', transparent: true, opacity: .5, emissive: '#FFB860', emissiveIntensity: 1.2 }), 0, .2, 0, 16);
    P.addFlame(lamp, 0, .16, 0, .05);
    const lampL = new THREE.PointLight('#FFB45A', 6, 7, 1.3); lampL.position.set(.05, 1.15, -2.15); office.add(lampL); officeA.lampL = lampL;
    // chairs, shelf with ledgers, coat stand
    put(office, P.chair({ wood: '#4E2E18', cushion: '#2F5A57' }), -1.75, 0, -1.0, .9);
    put(office, P.bookshelf({ w: 1.2, h: 2.0 }), -2.4, 0, -2.25);
    const stand = new THREE.Group(); put(office, stand, 2.4, 0, -1.6); Cy(stand, .025, .03, 1.8, woodD, 0, .9, 0, 10); Sp(stand, .2, M('#2A2630'), .08, 1.6, .05); Cy(stand, .2, .2, .3, M('#2A2630'), .1, 1.5, 0, 16);
    // cards
    officeA.op = person(office, -.15, -.95, 'operator', { h: 1.7 });
    officeA.op2 = person(office, 1.35, -.95, 'operator2', { h: 1.66 });
  }

  // =========================================================================================
  // OBSERVATORY (Carrington, Redhill, day)
  // =========================================================================================
  const obs = new THREE.Group(); obs.name = 'obs'; obs.position.set(...OBS); scene.add(obs);
  const obsA = {};
  {
    const fl = mesh(obs, new THREE.PlaneGeometry(8, 8), TX.applyTex(M('#fff'), TX.woodPlanks({ base: '#9A6A3E', base2: '#B07A48' }), { normalScale: .5 })); fl.rotation.x = -PI / 2; TX.worldUV(fl, 1.2);
    const wm = M('#E9D9B6', { roughness: .95 });
    // octagonal timber room with a roof hatch (sky visible)
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8, r = 3.2; const w = Bx(obs, 2.66, 3.2, .1, wm, Math.sin(a) * r, 1.6, Math.cos(a) * r); w.rotation.y = a;
      const b = Bx(obs, .14, 3.4, .16, woodD, Math.sin(a + PI / 8) * 3.25, 1.7, Math.cos(a + PI / 8) * 3.25); b.rotation.y = a; }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + PI / 8; const s = Bx(obs, 2.7, .12, .16, woodD, Math.sin(a) * 3.15, 3.25, Math.cos(a) * 3.15); s.rotation.y = a; const d = Bx(obs, 2.7, 1.0, .14, wood, Math.sin(a) * 3.15, .5, Math.cos(a) * 3.15); d.rotation.y = a; }
    // roof: low cone with a slot opening toward -z, blue sky beyond
    const roof = mesh(obs, new THREE.ConeGeometry(3.5, 1.6, 8, 1, true, PI * .62, PI * 1.76), M('#6B4226', { side: THREE.DoubleSide }), 0, 4.1, 0); roof.rotation.y = PI / 8;
    const skyT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F6FD8'); gr.addColorStop(1, '#BFE0FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    noInk(mesh(obs, new THREE.SphereGeometry(60, 24, 12), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false, toneMapped: false }), 0, 0, 0, false));
    // the Sun in the sky through the hatch (bright disc) + sunbeam
    const sunD = noInk(mesh(obs, new THREE.CircleGeometry(2.2, 32), unlit('#FFF6D0', 3), 0, 40, -42, false)); sunD.lookAt(new THREE.Vector3(0, 0, 0).add(obs.position));
    // telescope on a wooden pier, pointing up through the hatch toward -z
    const tel = new THREE.Group(); put(obs, tel, 0, 0, -.6); obsA.tel = tel;
    Cy(tel, .2, .3, 1.7, woodD, 0, .85, 0, 8); Bx(tel, .3, .08, .3, brass, 0, 1.74, 0);
    const tubeG = new THREE.Group(); tubeG.position.set(0, 1.85, 0); tubeG.rotation.x = -.78; tel.add(tubeG);
    Cy(tubeG, .085, .085, 2.4, brass, 0, .5, 0, 24); for (const y of [-.4, .2, .9, 1.55]) Cy(tubeG, .095, .095, .05, M('#8A6A2A', { metalness: .8, roughness: .3 }), 0, y, 0, 24);
    Cy(tubeG, .1, .085, .18, M('#2A2A2A'), 0, 1.75, 0, 24); Cy(tubeG, .03, .03, .22, brass, 0, -.78, 0, 12);
    // projection board behind the eyepiece (the Sun's image lands here)
    const scr = new THREE.Group(); put(obs, scr, 0, 0, .55); obsA.scr = scr;
    Cy(scr, .02, .02, 1.0, woodD, 0, .5, -.1, 8); Bx(scr, .8, .04, .04, woodD, 0, .98, -.1);
    Bx(scr, .78, .78, .03, M('#F7F4EC', { roughness: .95 }), 0, 1.4, -.12); scr.rotation.x = -.18;
    const sunImgT = canvasTex(512, 512, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createRadialGradient(256, 256, 40, 256, 256, 230); gr.addColorStop(0, '#FFF7DC'); gr.addColorStop(.8, '#FFE7A8'); gr.addColorStop(1, '#F0C878'); g.fillStyle = gr; g.beginPath(); g.arc(256, 256, 230, 0, TAU); g.fill();
      g.strokeStyle = '#B89048'; g.lineWidth = 4; g.stroke();
      // sunspot group (penumbra + umbra) — like Carrington's 1859 drawing
      for (const [x, y, s] of [[300, 230, 26], [330, 250, 18], [270, 255, 14], [350, 225, 10], [190, 320, 12], [210, 330, 8]]) { g.fillStyle = '#8A6A40'; g.beginPath(); g.ellipse(x, y, s * 1.6, s * 1.2, .3, 0, TAU); g.fill(); g.fillStyle = '#2A1E14'; g.beginPath(); g.arc(x, y, s * .7, 0, TAU); g.fill(); } });
    const sunImg = noInk(mesh(scr, new THREE.CircleGeometry(.33, 48), new THREE.MeshBasicMaterial({ map: sunImgT, transparent: true, toneMapped: false, color: '#E8E0CC' }), 0, 1.4, -.1, false));
    obsA.sunImg = sunImg; obsA.screenC = () => scr.localToWorld(new THREE.Vector3(0, 1.4, -.09));
    // the two flare beads (pure white, HDR for bloom), positioned inside the spot group
    obsA.beads = [[.04, .02], [.075, -.025]].map(([x, y]) => { const b = noInk(mesh(scr, new THREE.CircleGeometry(.03, 20), unlit('#FFFFFF', 6), x, 1.4 + y, -.085, false)); b.scale.set(.001, .001, 1); return b; });
    // sunbeam from the hatch to the objective
    const beamM = new THREE.MeshBasicMaterial({ color: '#FFE7B0', transparent: true, opacity: .14, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const beam = noInk(mesh(obs, new THREE.CylinderGeometry(.9, .2, 6, 16, 1, true), beamM, 0, 5.2, -3.95, false)); beam.rotation.x = -.78; obsA.beam = beam;
    // desk with sketchbook, chronometer, star chart
    const desk = new THREE.Group(); put(obs, desk, 1.35, 0, .35, -.5); obsA.desk = desk;
    Bx(desk, 1.2, .06, .7, wood, 0, .76, 0); for (const [x, z] of [[-.55, -.3], [.55, -.3], [-.55, .3], [.55, .3]]) Bx(desk, .06, .74, .06, woodD, x, .37, z);
    const skT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#F4ECD6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2A1E14'; g.lineWidth = 4; g.beginPath(); g.arc(256, 192, 150, 0, TAU); g.stroke();
      g.fillStyle = '#2A1E14'; for (const [x, y, s] of [[290, 170, 16], [310, 182, 11], [270, 186, 9], [200, 240, 8]]) { g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
      g.strokeStyle = '#C62828'; g.lineWidth = 5; for (const [x, y] of [[296, 176], [318, 160]]) { g.beginPath(); g.arc(x, y, 12, 0, TAU); g.stroke(); }
      g.font = 'italic 26px Georgia, serif'; g.fillStyle = '#2A1E14'; g.fillText('Sept 1, 11.18', 20, 40); g.fillText('A', 285, 150); g.fillText('B', 330, 145); });
    const sk = mesh(desk, new THREE.PlaneGeometry(.46, .34), new THREE.MeshStandardMaterial({ map: skT, roughness: .9 }), -.1, .795, .05); sk.rotation.x = -PI / 2; obsA.sketch = sk;
    const watch = new THREE.Group(); put(desk, watch, .32, .8, .1); Cy(watch, .045, .045, .015, brass, 0, 0, 0, 24);
    noInk(mesh(watch, new THREE.CircleGeometry(.04, 24), M('#FFFFFF'), 0, .009, 0)).rotation.x = -PI / 2; obsA.watch = watch;
    put(obs, P.bookshelf({ w: 1.3, h: 2.2 }), -2.35, 0, 1.25, PI * .75);
    put(obs, P.globe({}), -1.9, 0, -.9, 0);
    put(obs, P.chair({ wood: '#4E2E18', cushion: '#2B4A6C' }), 1.9, 0, 1.1, -1.2);
    obsA.car = person(obs, .45, .78, 'carrington', { h: 1.74 });
  }

  // =========================================================================================
  // COAST (tropical night under the aurora — Cuba)
  // =========================================================================================
  const coast = new THREE.Group(); coast.name = 'coast'; coast.position.set(...COAST); scene.add(coast);
  const coastA = {};
  {
    starDome(coast, 280, { top: '#060B26', mid: '#14205A', low: '#2A3A7A' });
    coastA.aur = [aurora(coast, { x: 0, y: 8, z: -90, w: 220, h: 70, bend: 60, alpha: 1.1, seed: 1 }), aurora(coast, { x: 30, y: 14, z: -120, w: 200, h: 80, bend: 50, alpha: .8, seed: 4, green: '#5AFFB0', red: '#FF2A8A', speed: 1.3 })];
    // sea: dark blue with aurora reflection (emissive streak texture)
    const seaT = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#0E1E48'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const y = R() * h, x = R() * w; g.fillStyle = R() < .5 ? 'rgba(60,255,140,.35)' : 'rgba(255,80,140,.22)'; g.fillRect(x, y, 10 + R() * 40, 2); } });
    const sea = noInk(mesh(coast, new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ map: seaT, roughness: .25, metalness: .2, emissive: '#FFFFFF', emissiveMap: seaT, emissiveIntensity: .35 }), 0, -.25, -270, false)); sea.rotation.x = -PI / 2;
    // beach + low hills
    const sand = mesh(coast, new THREE.CylinderGeometry(30, 30, .6, 32), M('#C9B48A', { roughness: 1 }), 0, -.3, 10); sand.frustumCulled = false;
    for (let i = 0; i < 6; i++) lowHill(coast, 18 + i * 6, -4 - i * 5, 9 + R() * 5, 4 + R() * 4, '#1E3A3A', 40 + i);
    // palms (low-poly): curved trunk + frond fans
    const palm = (x, z, h, lean, seed) => { const g = new THREE.Group(); put(coast, g, x, 0, z, seed);
      const pts = []; for (let i = 0; i <= 6; i++) { const u = i / 6; pts.push([lean * u * u * h * .35, u * h, 0]); }
      tube(g, pts, .14, M('#6A4A2E', { flatShading: true }), 12);
      const top = new THREE.Vector3(...pts[6]); const fm = new THREE.MeshStandardMaterial({ color: '#2E6A3A', flatShading: true, side: THREE.DoubleSide, roughness: 1 });
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; const f = new THREE.Group(); f.position.copy(top); f.rotation.y = a; g.add(f);
        const geo = new THREE.BufferGeometry(); const L = 2.4; geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, L * .5, .25, .35, L, -.6, 0, 0, 0, 0, L, -.6, 0, L * .5, .25, -.35], 3)); geo.computeVertexNormals(); mesh(f, geo, fm, 0, 0, 0); }
      return g; };
    coastA.palms = [palm(-3.2, 2, 6.5, 1.2, .3), palm(-5.5, -1, 8, .8, 1.9), palm(4.5, 3.5, 5.5, -1.1, 2.6), palm(7, -2, 7.2, -.6, 4.1)];
    // little stone fort + lighthouse on a point (generic Caribbean harbour fort silhouette)
    const fort = new THREE.Group(); put(coast, fort, -16, 0, -26, .4);
    const stoneM = M('#8A7A62', { flatShading: true });
    Bx(fort, 10, 3, 5, stoneM, 0, 1.5, 0); for (let i = 0; i < 9; i++) Bx(fort, .6, .6, .6, stoneM, -4.6 + i * 1.15, 3.3, 2.3);
    Cy(fort, 1.2, 1.5, 9, M('#D8CDB4', { flatShading: true }), 3.5, 4.5, -.5, 8); Cy(fort, 1.0, 1.0, 1.0, M('#2A2A2A'), 3.5, 9.5, -.5, 8);
    const lh = noInk(mesh(fort, new THREE.SphereGeometry(.7, 12, 8), unlit('#FFE6A0', 3), 3.5, 9.6, -.5, false)); coastA.light = lh;
    // a couple of locals on the beach looking up
    coastA.p1 = person(coast, -1.2, 4.5, 'operator2', { h: 1.6 }); coastA.p2 = person(coast, .4, 4.9, 'miner2', { h: 1.66 });
  }

  // =========================================================================================
  // CAMP (Rocky Mountains, night)
  // =========================================================================================
  const camp = new THREE.Group(); camp.name = 'camp'; camp.position.set(...CAMP); scene.add(camp);
  const campA = {};
  {
    starDome(camp, 280, { top: '#070C2A', mid: '#17235E', low: '#323C78' });
    campA.aur = [aurora(camp, { x: -20, y: 18, z: -110, w: 240, h: 80, bend: 70, alpha: 1.15, seed: 7 }), aurora(camp, { x: 40, y: 24, z: -140, w: 200, h: 90, bend: 40, alpha: .85, seed: 9, green: '#50FF9A', red: '#FF3060', speed: .8 })];
    const gnd = mesh(camp, new THREE.CircleGeometry(160, 32), M('#2E4A3A', { roughness: 1 }), 0, 0, 0); gnd.rotation.x = -PI / 2;
    // mountains (low-poly peaks with snow caps)
    for (let i = 0; i < 9; i++) { const x = -90 + i * 24 + R() * 8, z = -70 - R() * 40, r = 18 + R() * 10, h = 26 + R() * 22; lowHill(camp, x, z, r, h, '#33405E', 60 + i);
      const cap = new THREE.ConeGeometry(r * .3, h * .3, 7, 1); mesh(camp, cap, new THREE.MeshStandardMaterial({ color: '#DCE6F4', flatShading: true }), x, h * .85, z); }
    for (let i = 0; i < 7; i++) lowHill(camp, -40 + i * 13 + R() * 5, -22 - R() * 10, 6 + R() * 4, 5 + R() * 4, '#263D33', 80 + i);
    // pines
    const pine = (x, z, s) => { const g = new THREE.Group(); put(camp, g, x, 0, z, R() * 6, s); Cy(g, .1, .14, .8, M('#4A3222'), 0, .4, 0, 6); for (let k = 0; k < 3; k++) mesh(g, new THREE.ConeGeometry(.9 - k * .22, 1.3, 7), new THREE.MeshStandardMaterial({ color: '#1F4A36', flatShading: true }), 0, 1.1 + k * .7, 0); return g; };
    for (let i = 0; i < 26; i++) { const a = R() * TAU, d = 8 + R() * 18; pine(Math.sin(a) * d, -Math.abs(Math.cos(a)) * d - 2, .9 + R() * .9); }
    // tent (A-frame canvas), bedroll, fire, logs, pan, coffee pot, pickaxe, mule-less cart wheel
    const tent = new THREE.Group(); put(camp, tent, -1.8, 0, -1.2, .5); campA.tent = tent;
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([-1.1, 0, -1.2, 0, 1.5, -1.2, 0, 1.5, 1.2, -1.1, 0, -1.2, 0, 1.5, 1.2, -1.1, 0, 1.2, 1.1, 0, -1.2, 0, 1.5, 1.2, 0, 1.5, -1.2, 1.1, 0, -1.2, 1.1, 0, 1.2, 0, 1.5, 1.2], 3)); tg.computeVertexNormals();
    mesh(tent, tg, new THREE.MeshStandardMaterial({ color: '#D8C8A0', flatShading: true, side: THREE.DoubleSide, roughness: 1 }), 0, 0, 0);
    const fire = new THREE.Group(); put(camp, fire, .3, 0, .1); campA.fire = fire;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; const l = Cy(fire, .06, .06, .6, M('#5A3A22'), Math.sin(a) * .15, .08, Math.cos(a) * .15, 8); l.rotation.set(PI / 2 - .5, a, 0); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; Sp(fire, .09, M('#6A6A70', { flatShading: true }), Math.sin(a) * .38, .04, Math.cos(a) * .38); }
    P.addFlame(fire, 0, .12, 0, .5, { glow: 1.4 }); P.addFlame(fire, .08, .1, .05, .32, { glow: 0 }); P.addFlame(fire, -.07, .1, -.04, .36, { glow: 0 });
    const fireL = new THREE.PointLight('#FF9A40', 9, 9, 1.4); fireL.position.set(.3, .9, .1); camp.add(fireL); campA.fireL = fireL;
    // pan on a stone with two eggs
    const pan = new THREE.Group(); put(camp, pan, .85, .12, .55); campA.pan = pan;
    Cy(pan, .17, .15, .04, iron, 0, 0, 0, 20); Cy(pan, .015, .015, .3, iron, .3, .02, 0, 8).rotation.z = PI / 2;
    campA.eggs = [[-.05, .03], [.06, -.04]].map(([x, z]) => { const e = new THREE.Group(); e.position.set(x, .025, z); pan.add(e); noInk(mesh(e, new THREE.CircleGeometry(.06, 16), M('#FFFFFF'), 0, 0, 0)).rotation.x = -PI / 2; Sp(e, .022, M('#FFB020'), 0, .005, 0); e.scale.setScalar(.001); return e; });
    const pot = new THREE.Group(); put(camp, pot, -.25, .1, .6); Cy(pot, .07, .09, .2, M('#3A5A8A', { metalness: .4 }), 0, .1, 0, 14); Cy(pot, .02, .03, .07, M('#3A5A8A', { metalness: .4 }), .09, .14, 0, 8).rotation.z = -.9;
    const pick = new THREE.Group(); put(camp, pick, -.9, 0, 1.0, .6); Cy(pick, .02, .02, .9, M('#7A5232'), 0, .4, 0, 8).rotation.z = .5; Bx(pick, .5, .05, .05, iron, -.2, .8, 0).rotation.z = .3;
    const bed = Cy(camp, .18, .18, 1.6, M('#8A2D3A'), -.6, .18, .2, 12); bed.rotation.set(0, .5, PI / 2);
    // telegraph line along the trail (poles + two wires) — "any long wire"
    const poles = []; for (let i = 0; i < 9; i++) { const x = 4 + i * 7, z = 4 - i * 6.5; const g = new THREE.Group(); put(camp, g, x, 0, z, -.7); Cy(g, .1, .13, 6, M('#5A3A22'), 0, 3, 0, 8); Bx(g, 1.2, .1, .1, M('#5A3A22'), 0, 5.6, 0); for (const s of [-.45, .45]) Cy(g, .05, .06, .14, M('#F4F1EA'), s, 5.72, 0, 8); poles.push(g); }
    campA.poles = poles;
    const wpts = s => poles.map(p => p.localToWorld(new THREE.Vector3(s, 5.78, 0)).sub(camp.position).toArray());
    camp.updateMatrixWorld(true);
    const wA = wpts(-.45), wB = wpts(.45);
    const sag = pts => { const o = []; for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 6; k++) { const u = k / 6; o.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u - .5 * Math.sin(u * PI), pts[i][2] + (pts[i + 1][2] - pts[i][2]) * u]); } o.push(pts[pts.length - 1]); return o; };
    campA.wire = sag(wA).map(p => new THREE.Vector3(...p)); tube(camp, sag(wA), .02, M('#1A1A1A'), 200); tube(camp, sag(wB), .02, M('#1A1A1A'), 200);
    // glowing current pulses that run along the wire (sprites)
    campA.pulses = [...Array(14)].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#8AF0FF', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(.01); camp.add(s); return s; });
    campA.m1 = person(camp, .9, .9, 'miner', { h: 1.72 }); campA.m2 = person(camp, -.5, .75, 'miner2', { h: 1.64 });
  }

  // =========================================================================================
  // SPACE (Sun -> CME -> Earth's magnetic field)
  // =========================================================================================
  const space = new THREE.Group(); space.name = 'space'; space.position.set(...SPACE); scene.add(space);
  const spaceA = {};
  {
    const stT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#04030C'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1400; i++) { g.globalAlpha = .3 + R() * .7; g.fillStyle = R() < .1 ? '#FFD8A0' : R() < .2 ? '#A0C8FF' : '#FFFFFF'; const s = R() < .05 ? 2.5 : 1.2; g.fillRect(R() * w, R() * h, s, s); } g.globalAlpha = 1;
      const gr = g.createRadialGradient(700, 200, 10, 700, 200, 260); gr.addColorStop(0, 'rgba(90,60,160,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    noInk(mesh(space, new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: stT, side: THREE.BackSide, fog: false, toneMapped: false }), 0, 0, 0, false));
    // Sun (left, big) with a corona glow sprite and surface texture
    const sunT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#FFB830'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = R() < .5 ? 'rgba(255,240,160,.5)' : 'rgba(255,120,20,.45)'; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 7, 0, TAU); g.fill(); } g.fillStyle = '#5A2A0A'; for (const [x, y] of [[300, 110], [318, 120], [150, 150]]) { g.beginPath(); g.arc(x, y, 7, 0, TAU); g.fill(); } });
    const sun = noInk(mesh(space, new THREE.SphereGeometry(14, 48, 32), new THREE.MeshBasicMaterial({ map: sunT, color: new THREE.Color(2.2, 1.6, 1.0), toneMapped: false }), -6, 30, -60, false)); spaceA.sun = sun;
    const corona = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#FF9A30', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .9 })); corona.position.copy(sun.position); corona.scale.setScalar(62); space.add(corona);
    // Earth (right): ocean + continents + clouds; night side city lights (emissive), atmosphere rim
    const eT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#1F5FB0'; g.fillRect(0, 0, w, h); g.fillStyle = '#3E9A4A'; const blob = (cx, cy, rx, ry, n) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = 1 + (R() - .5) * .45; g.lineTo(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r); } g.fill(); };
      blob(230, 170, 120, 90, 14); blob(290, 330, 60, 110, 12); blob(540, 160, 150, 80, 16); blob(560, 300, 70, 100, 12); blob(800, 200, 140, 90, 16); blob(860, 380, 60, 40, 10);
      g.fillStyle = '#F2F6FF'; g.fillRect(0, 0, w, 28); g.fillRect(0, h - 30, w, 30); g.globalAlpha = .55; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(R() * w, 60 + R() * (h - 120), 30 + R() * 60, 6 + R() * 8, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; });
    const cityT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFC860'; for (let i = 0; i < 1600; i++) { const cl = [[230, 170, 110, 80], [540, 160, 140, 70], [800, 200, 130, 80]][i % 3]; g.fillRect(cl[0] + (R() - .5) * cl[2] * 1.6, cl[1] + (R() - .5) * cl[3] * 1.6, 2, 2); } });
    const earthM = new THREE.MeshStandardMaterial({ map: eT, roughness: .8, emissive: '#FFFFFF', emissiveMap: cityT, emissiveIntensity: 0 });
    const earth = mesh(space, new THREE.SphereGeometry(3, 48, 32), earthM, 22, 0, 0, false); earth.rotation.z = .4; spaceA.earth = earth; spaceA.earthM = earthM;
    const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#6AB8FF', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .55 })); atm.position.copy(earth.position); atm.scale.setScalar(9.5); space.add(atm);
    // dipole field lines (cyan tubes), squashed on the Sun side; the group wobbles when the cloud hits
    const field = new THREE.Group(); field.position.copy(earth.position); space.add(field); spaceA.field = field;
    const fM = new THREE.MeshBasicMaterial({ color: new THREE.Color(.3, .9, 1.1), transparent: true, opacity: .42, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    for (const Lr of [5, 7, 9.5, 12.5]) for (const ph of [0, PI / 3, 2 * PI / 3, PI, 4 * PI / 3, 5 * PI / 3].map(x => x + PI / 6)) {
      const pts = []; for (let i = 0; i <= 40; i++) { const th = .25 + (PI - .5) * i / 40; const r = Lr * Math.sin(th) ** 2; const squash = Math.cos(ph) < 0 ? .7 : 1.25; pts.push(new THREE.Vector3(r * Math.sin(th) * Math.cos(ph) * squash, r * Math.cos(th), r * Math.sin(th) * Math.sin(ph))); }
      const tm = noInk(mesh(field, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .05, 5), fM, 0, 0, 0, false)); }
    field.rotation.z = .4;
    // CME cloud: a cluster of glowing puffs that flies from the Sun toward Earth
    const cme = new THREE.Group(); space.add(cme); spaceA.cme = cme;
    for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: R() < .5 ? '#FFB040' : '#FF6A30', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: .7 }));
      const a = R() * TAU, r = Math.sqrt(R()) * 5; s.position.set((R() - .5) * 3, Math.sin(a) * r, Math.cos(a) * r); s.scale.setScalar(2.5 + R() * 3); cme.add(s); }
    cme.visible = false;
    // satellites (box + gold foil + solar panels)
    spaceA.sats = [0, 1, 2].map(i => { const g = new THREE.Group(); space.add(g); Bx(g, .5, .5, .7, M('#D8A838', { metalness: .9, roughness: .25 }), 0, 0, 0);
      for (const s of [-1, 1]) { const p = Bx(g, 1.4, .02, .5, M('#1F3A8A', { metalness: .6, roughness: .2, emissive: '#0A1A4A', emissiveIntensity: .4 }), s * 1.0, 0, 0); } Cy(g, .04, .04, .4, M('#DDD'), 0, .45, 0, 6); g.scale.setScalar(.8); return g; });
  }

  // =========================================================================================
  // DYNAMO insert (bicycle wheel + bottle dynamo + lamp) on a coloured sweep
  // =========================================================================================
  const dyn = new THREE.Group(); dyn.name = 'dyn'; dyn.position.set(...DYN); scene.add(dyn);
  const dynA = {};
  {
    const swT = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A6F8A'); gr.addColorStop(1, '#7FD0C8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const sw = mesh(dyn, new THREE.CylinderGeometry(6, 6, 8, 32, 1, true, PI * .75, PI * 1.5), new THREE.MeshStandardMaterial({ map: swT, side: THREE.BackSide, roughness: 1 }), 0, 3, 0, false); noInk(sw);
    const fl = mesh(dyn, new THREE.CircleGeometry(6, 32), M('#7FD0C8', { roughness: 1 }), 0, 0, 0); fl.rotation.x = -PI / 2;
    const wheel = new THREE.Group(); put(dyn, wheel, 0, .36, 0); dynA.wheel = wheel; wheel.rotation.y = PI / 2;
    const spin = new THREE.Group(); wheel.add(spin); dynA.spin = spin;
    const tire = mesh(spin, new THREE.TorusGeometry(.33, .025, 10, 48), M('#1E1E1E', { roughness: .8 }), 0, 0, 0); Cy(spin, .03, .03, .06, M('#AAB', { metalness: .8 }), 0, 0, 0, 12).rotation.x = PI / 2;
    for (let i = 0; i < 16; i++) { const s = Cy(spin, .003, .003, .32, M('#CFD4DA', { metalness: .9 }), 0, 0, 0, 4); s.rotation.z = i / 16 * TAU; s.position.set(Math.sin(i / 16 * TAU) * -.16, Math.cos(i / 16 * TAU) * .16, 0); }
    mesh(spin, new THREE.TorusGeometry(.31, .008, 6, 48), M('#C0C6CC', { metalness: .9 }), 0, 0, 0);
    Cy(wheel, .012, .012, .55, M('#C62828', { metalness: .4 }), 0, .2, -.07, 8).rotation.x = .3; Cy(wheel, .012, .012, .55, M('#C62828', { metalness: .4 }), 0, .2, .07, 8).rotation.x = -.3;
    // bottle dynamo touching the tyre (top-right), roller spins
    const dy = new THREE.Group(); put(wheel, dy, .27, .27, .06); dy.rotation.z = -PI / 4; dynA.dyn = dy;
    Cy(dy, .03, .035, .12, M('#D8DDE2', { metalness: .85, roughness: .25 }), 0, .02, 0, 16); const roll = Cy(dy, .015, .015, .03, M('#555'), 0, -.055, 0, 10); dynA.roller = roll;
    // magnet + coil cutaway hint: a small red/blue magnet inside a copper coil, drawn on the dynamo body as a decal
    // headlamp with glowing lens + light
    const lamp = new THREE.Group(); put(dyn, lamp, 0, .78, .1); Cy(lamp, .05, .06, .1, M('#D8DDE2', { metalness: .85, roughness: .25 }), 0, 0, 0, 16).rotation.x = PI / 2;
    const lens = noInk(mesh(lamp, new THREE.CircleGeometry(.048, 24), unlit('#FFE6A0', 0), 0, 0, .051, false)); dynA.lens = lens;
    const lampSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#FFE0A0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 })); lampSpr.position.set(0, 0, .08); lampSpr.scale.setScalar(.5); lamp.add(lampSpr); dynA.lampSpr = lampSpr;
    tube(dyn, [[0, .36 + .27 * .7, .06 + .27 * .7], [0, .6, .2], [0, .78, .1]].map(([x, y, z]) => [z, y, x]), .004, M('#C62828'), 12);
    dynA.lampL = new THREE.PointLight('#FFE0A0', 0, 4, 1.5); dynA.lampL.position.set(0, .78, .4); dyn.add(dynA.lampL);
  }

  // =========================================================================================
  // set switching + per-set lighting
  // =========================================================================================
  const sets = { office, obs, coast, camp, space, dyn };
  let sunL = null, hemi = null;
  function bindLights(s, h) { sunL = s; hemi = h; }
  const LIGHT = {
    office: { pos: [3, 6, 4], tgt: [0, 0, 0], i: .35, c: '#7F90E8', hemi: .3, fog: ['#141A2E', 12, 40] },
    obs: { pos: [OBS[0] + 2, 12, OBS[2] - 10], tgt: [OBS[0], 0, OBS[2]], i: 2.6, c: '#FFE9C0', hemi: .8, fog: ['#E9DCC8', 20, 80] },
    coast: { pos: [COAST[0] - 10, 20, COAST[2] - 30], tgt: [COAST[0], 0, COAST[2]], i: .6, c: '#7FFFC0', hemi: .35, fog: ['#1A2450', 30, 220] },
    camp: { pos: [CAMP[0] - 10, 20, CAMP[2] - 30], tgt: [CAMP[0], 0, CAMP[2]], i: .6, c: '#7FFFB0', hemi: .32, fog: ['#1A2450', 30, 200] },
    space: { pos: [SPACE[0] - 40, 6, SPACE[2] - 40], tgt: [SPACE[0] + 22, 0, SPACE[2]], i: 3.2, c: '#FFE6C0', hemi: .06, fog: ['#000000', 900, 1000] },
    dyn: { pos: [DYN[0] + 3, 6, DYN[2] + 5], tgt: [DYN[0], 0, DYN[2]], i: 2.2, c: '#FFF4E0', hemi: .7, fog: ['#7FD0C8', 30, 60] },
  };
  function use(name) {
    for (const k in sets) sets[k].visible = (k === name);
    if (!sunL) return; const L = LIGHT[name];
    sunL.position.set(...L.pos); sunL.target.position.set(...L.tgt); sunL.intensity = L.i; sunL.color.set(L.c); hemi.intensity = L.hemi;
    scene.fog.color.set(L.fog[0]); scene.fog.near = L.fog[1]; scene.fog.far = L.fog[2]; sunL.target.updateMatrixWorld();
  }
  function update(t) { for (const m of auroraMats) m.uniforms.time.value = t;
    for (const k in sets) if (sets[k].visible) sets[k].traverse(o => { if (o.userData.flames) o.userData.flames.forEach((f, i) => { const h = f.userData.h, q = 1 + .12 * Math.sin(t * 17 + i * 2.1) + .08 * Math.sin(t * 29 + i * 5.3); f.scale.set(h * .9 * (2 - q) ** .5, h * q, h * .9 * (2 - q) ** .5); f.rotation.z = .1 * Math.sin(t * 11 + i * 3.7); }); }); }
  return { sets, office, obs, coast, camp, space, dyn, officeA, obsA, coastA, campA, spaceA, dynA, use, update, bindLights, aurora };
}
