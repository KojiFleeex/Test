// OWNER model: Zed body, head, tuft, arms (2-bone IK, skinned sleeves), can. Face parts go on rig.head (see face.js).
// Anime-chibi proportions: big bean head, small hoodie body, short legs, chunky sneakers, glove hands.
export const WBK = { value: .55 };   // w07: per-mood white-balance pull-back (keeps the hoodie teal under warm light)
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
// ---------- toon materials: 2 hard steps ----------
const grad = new THREE.DataTexture(new Uint8Array([100, 178, 255]), 3, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
// R1 colour constancy: skin + hoodie keep their own hue under coloured set keys (warm bedroom made the white head beige
// and the teal hoodie dark green). Lit luminance is kept, chroma is pulled 60 % back to the albedo's.
const WB = (m, k = .55) => { m.onBeforeCompile = sh => { sh.uniforms.uWBk = WBK; sh.fragmentShader = 'uniform float uWBk;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
  'float _lo = dot(outgoingLight, vec3(.2126,.7152,.0722)), _la = max(dot(diffuseColor.rgb, vec3(.2126,.7152,.0722)), 1e-3);\n' +
  'outgoingLight = mix(outgoingLight, diffuseColor.rgb * (_lo / _la), uWBk);\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'zedWB' + k; return m; };
const T = (c, o = {}) => { const m = new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o }); return [SKIN, TEAL, TEALD, TEALL].includes(c) ? WB(m) : m; };
const FL = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const SKIN = '#f4f6fb', TEAL = '#178592', TEALD = '#0e5c68', TEALL = '#2ea2aa', PANT = '#2c2946', INK = '#1b1424';
const Y = V(0, 1, 0);
const v2 = (pts) => pts.map(([r, y]) => new THREE.Vector2(r, y));
const lathe = (pts, seg = 36) => new THREE.LatheGeometry(v2(pts), seg);
const root = new THREE.Group(); root.scale.setScalar(.85); scene.add(root);
const hips = new THREE.Group(); hips.position.y = .7; root.add(hips);
const upper = new THREE.Group(); upper.position.y = -.12; hips.add(upper);   // body sits low -> short chibi legs
const mesh = (g, m, p = [0, 0, 0], s = [1, 1, 1], par = upper) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.scale.set(...s); o.castShadow = true; par.add(o); return o; };
// fold / crease texture (multiplied over hoodie colour; also inked by the outline pass' luma edges)
const foldTex = (draw) => { const t = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(8,40,48,.55)'; g.lineCap = 'round'; g.lineWidth = 7; draw(g, w, h); }); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const crv = (g, pts) => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) g.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); g.stroke(); };

// ---------- legs: tapered pants + sneakers ----------
const legM = T(PANT), soleM = T('#d9dbe4'), shoeM = T('#f6f5f0'), accM = T(TEALL), laceM = T('#c9ccd6');
for (const sx of [-1, 1]) {
  const leg = new THREE.Group(); leg.position.set(sx * .105, 0, 0); leg.rotation.z = sx * .03; hips.add(leg);
  mesh(lathe([[.001, -.6], [.083, -.6], [.088, -.56], [.084, -.4], [.088, -.2], [.1, -.05], [.001, .02]], 20), legM, [0, 0, 0], [1, 1, .95], leg);
  const shoe = new THREE.Group(); shoe.position.set(0, -.7, .035); shoe.rotation.y = sx * .14; leg.add(shoe);
  const fp = new THREE.Shape(); fp.moveTo(-.065, -.11); fp.lineTo(.065, -.11); fp.quadraticCurveTo(.085, -.1, .085, -.04); fp.lineTo(.08, .08); fp.quadraticCurveTo(.075, .155, 0, .16); fp.quadraticCurveTo(-.075, .155, -.08, .08); fp.lineTo(-.085, -.04); fp.quadraticCurveTo(-.085, -.1, -.065, -.11);
  const sg = new THREE.ExtrudeGeometry(fp, { depth: .035, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 10 }); sg.rotateX(-PI / 2); sg.translate(0, .008, 0);
  mesh(sg, soleM, [0, 0, 0], [1, 1, 1], shoe);
  mesh(new THREE.SphereGeometry(1, 24, 16, 0, PI * 2, 0, PI * .55), shoeM, [0, .04, .025], [.078, .085, .135], shoe);       // upper (toe box + body)
  mesh(new THREE.CylinderGeometry(.07, .078, .05, 20), shoeM, [0, .09, -.03], [1, 1, 1.05], shoe);                       // collar
  mesh(new THREE.TorusGeometry(.068, .012, 8, 22), T(INK), [0, .115, -.03], [1, 1.05, 1], shoe).rotation.x = PI / 2;   // ankle opening
  const sw = mesh(new THREE.TorusGeometry(.07, .011, 6, 16, PI * .9), accM, [sx * .072, .05, -.005], [1, .55, 1], shoe); sw.rotation.y = sx * PI / 2; sw.rotation.z = -.2; // side swoosh
  for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(.06, .009, .014), laceM, [0, .1 - i * .018, .055 + i * .028], [1, 1, 1], shoe).rotation.x = .6;
}

// ---------- torso: hoodie ----------
const bodyTex = foldTex((g, w, h) => {
  for (let i = 0; i < 9; i++) { const x = (i / 9 + .03) * w; crv(g, [x, h * .93, x + 8, h * .86, x + 2, h * .8]); }   // hem gathers
  for (const u of [.2, .3, .7, .8]) { const x = u * w, d = u < .5 ? -1 : 1; crv(g, [x, h * .25, x + d * 20, h * .4, x + d * 50, h * .5]); } // armpit drag folds
  crv(g, [w * .06, h * .45, w * .03, h * .55, w * .07, h * .62]); crv(g, [w * .95, h * .42, w * .98, h * .52, w * .94, h * .6]);
});
const TORSO = [[.001, -.03], [.2, -.03], [.238, .03], [.245, .12], [.236, .24], [.222, .33], [.2, .4], [.165, .46], [.1, .5], [.001, .51]];
const TZ = .8;
mesh(lathe(TORSO, 40), T(TEAL, { map: bodyTex }), [0, 0, 0], [1, 1, TZ]);
mesh(lathe([[.212, -.075], [.226, -.07], [.228, -.015], [.215, -.005]], 40), T(TEALD), [0, 0, 0], [1, 1, TZ * 1.02]);   // ribbed hem band
const rAt = (y) => { for (let i = 1; i < TORSO.length; i++) { const [r0, y0] = TORSO[i - 1], [r1, y1] = TORSO[i]; if (y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; };
// kangaroo pocket: rounded trapezoid, bent onto the belly
{ const s = new THREE.Shape(); s.moveTo(-.15, 0); s.lineTo(.15, 0); s.quadraticCurveTo(.165, 0, .158, .02); s.lineTo(.105, .14); s.lineTo(-.105, .14); s.lineTo(-.158, .02); s.quadraticCurveTo(-.165, 0, -.15, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 6 });
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zf = rAt(y) * TZ; p.setZ(i, p.getZ(i) + zf - .008 - (x * x) / (2 * rAt(y) * .55)); } g.computeVertexNormals();
  mesh(g, T(TEAL), [0, .0, 0]);
  for (const sx of [-1, 1]) { const st = mesh(new THREE.BoxGeometry(.012, .13, .02), T(TEALD), [sx * .128, .075, rAt(.075) * TZ - .02], [1, 1, 1]); st.rotation.z = sx * .36; st.rotation.y = sx * .45; } }
// collar / hood rim: closed loop around the neck, dipping into a V at the front
{ const pts = []; for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2, c = Math.cos(a); pts.push(V(Math.sin(a) * .175, .47 - .06 * Math.pow(Math.max(0, c), 3) + .03 * Math.max(0, -c), c * .15)); }
  mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, .042, 10, true), T(TEALD)); }
// hood lying on the upper back
const hood = mesh(new THREE.SphereGeometry(1, 28, 18), T(TEAL), [0, .43, -.15], [.21, .15, .12]); hood.rotation.x = -.35;
mesh(new THREE.TorusGeometry(.13, .03, 8, 24, PI), T(TEALD), [0, .47, -.22], [1.25, 1, 1]).rotation.x = -.5;   // hood opening edge
// drawstrings + aglets
for (const sx of [-1, 1]) {
  const c = new THREE.CatmullRomCurve3([V(sx * .05, .43, .13), V(sx * .058, .34, rAt(.34) * TZ + .012), V(sx * .062, .22, rAt(.22) * TZ + .015), V(sx * .06, .15, rAt(.15) * TZ + .02)]);
  mesh(new THREE.TubeGeometry(c, 20, .009, 6), T('#eef2f2'));
  mesh(new THREE.CylinderGeometry(.012, .012, .035, 8), T('#9aa3b0'), [sx * .06, .135, rAt(.15) * TZ + .02]);
}

// ---------- head: bean (narrower crown, fuller cheeks) ----------
const head = new THREE.Group(); head.position.set(0, .93, .02); upper.add(head);
const HR = [.39, .43, .36];
const KX = .07, KZ = .04;                        // taper: rx = HR0*(1-KX*yn), rz = HR2*(1-KZ*yn), yn = y/HR1
const hg = new THREE.SphereGeometry(1, 48, 32); { const p = hg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * HR[0] * (1 - KX * y), y * HR[1], z * HR[2] * (1 - KZ * y)); } hg.computeVertexNormals(); }
const skullGrad = new THREE.DataTexture(new Uint8Array([178, 255]), 2, 1, THREE.RedFormat); skullGrad.minFilter = skullGrad.magFilter = THREE.NearestFilter; skullGrad.needsUpdate = true;
const skullM = T(SKIN, { gradientMap: skullGrad });   // R9: WHITE head - lighter toon shadow step on the skull only (rims are capped now)
// R9 LOOK: very light terminator on the far side only (~#E6E3EE), skull has its own light toon step -> the bean stays WHITE
// white bean reads as a form, not a flat disc. Key = the scene's shadow-casting directional light, set per draw.
// R15 P0: head + tuft = FIXED two-tone cel (lit / shade colour), independent of the scene light level -> head always reads WHITE.
// Shade side from the key light direction; at night (cool key) the lit side gets a warm lamp fill #FFF1DC. Excluded from the set toon pass.
// P9 HEAD WHITE: the skull pre-cancels the post-pass depth fog (lookfx: same formula, same uniforms copied from window.FX.P each draw),
// gets a fixed .4 camera-side fill and stays under the bloom threshold -> reads WHITE in every mood (sunset, dawn, haze, night).
const UF = { uFogOn: { value: 0 }, uFogDen: { value: 0 }, uFogFall: { value: 0 }, uFogBase: { value: 0 }, uFogStart: { value: 0 }, uFogMax: { value: 1 }, uFogCol: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() }, uSunDir: { value: new THREE.Vector3(1, 0, 0) }, uSunPow: { value: 8 } };
const fogSync = () => { const P = window.FX && window.FX.P; if (!P || !P.fog) return; const f = P.fog; UF.uFogOn.value = f.enabled ? 1 : 0; UF.uFogDen.value = f.density; UF.uFogFall.value = f.falloff; UF.uFogBase.value = f.base; UF.uFogStart.value = f.start; UF.uFogMax.value = f.max;
  UF.uFogCol.value.set(f.color); UF.uSunCol.value.set(f.sunColor); UF.uSunDir.value.set(...f.sunDir).normalize(); UF.uSunPow.value = f.sunPow; };
let keyL = null; const kv = new THREE.Vector3(), uKey = { value: new THREE.Vector3(0, 1, 0) }, uKeyC = { value: new THREE.Color(1, 1, 1) }, uNight = { value: 0 }, uFill = { value: 0 };
let keyLs = null; const keyUpdate = (camera) => { if (!keyLs) { keyLs = []; scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) keyLs.push(o); }); }
  keyL = null; for (const o of keyLs) if (o.visible && o.intensity > 0 && (!keyL || o.intensity > keyL.intensity)) keyL = o;
  if (!keyL) return; kv.copy(keyL.position).sub(keyL.target.position).normalize().transformDirection(camera.matrixWorldInverse); uKey.value.copy(kv); uKeyC.value.copy(keyL.color); };
const lin = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };   // THREE.Color(hex) is linear in r152+
const celFlat = (m, lit, shade, warm, key) => { const prev = m.onBeforeCompile;
  m.onBeforeCompile = sh => { if (prev) prev(sh); sh.uniforms.uKeyV = uKey; sh.uniforms.uKeyC = uKeyC; sh.uniforms.uNight = uNight; sh.uniforms.uFill = uFill; sh.uniforms.uTintG = grade.uniforms.tint; if (key === 'head') Object.assign(sh.uniforms, UF);
    sh.fragmentShader = 'uniform vec3 uKeyV;\nuniform vec3 uKeyC;\nuniform vec3 uTintG;\nuniform float uNight;\nuniform float uFill;\n' + (key === 'head' ? 'uniform float uFogOn, uFogDen, uFogFall, uFogBase, uFogStart, uFogMax, uSunPow;\nuniform vec3 uFogCol, uSunCol, uSunDir;\n' : '') + sh.fragmentShader.replace('#include <opaque_fragment>',
      '{ float _nl = dot(normalize(normal), uKeyV); float _sh = (1.0 - smoothstep(-.05, .03, _nl)) * (1.0 - uFill)' + (key === 'head' ? ' * (1.0 - .4 * max(normalize(normal).z, 0.0))' : '') + ';\n' +
      '  float _cool = max(uNight, clamp(1.6 * (uKeyC.b - uKeyC.r) / max(uKeyC.b, 1e-3), 0.0, 1.0));\n' +
      '  vec3 _wm = mix(vec3(1.0), ' + warm + ', _cool) * mix(1.0, 1.4, uNight);\n' +   /* R16: compensate the darker night exposure */
      '  outgoingLight = min(mix(' + lit + ', ' + shade + ', _sh) * _wm / pow(uTintG, vec3(1.6)), vec3(3.0));\n' +
      (key === 'head' ? '  outgoingLight *= mix(.8, 1.0, smoothstep(-.55, .75, _nl)) * mix(.9, 1.0, smoothstep(-.7, .1, normalize(normal).y));\n' : '') +   /* w07: soft form shadow, head stays white */
      (key === 'head' ? '  outgoingLight = min(outgoingLight, vec3(2.15));\n' +
        '  if (uFogOn > .5) { vec3 _dv = normalize(-vViewPosition); vec3 _dw = normalize((vec4(_dv, 0.0) * viewMatrix).xyz); float _dist = length(vViewPosition);\n' +
        '    float _fd = max(_dist - uFogStart, 0.0); float _k = uFogFall; float _h = exp(-_k * (cameraPosition.y - uFogBase)); float _kd = _k * _dw.y * _dist;\n' +
        '    float _in = abs(_kd) > 1e-3 ? (1.0 - exp(-_kd)) / _kd : 1.0; float _f = min(1.0 - exp(-uFogDen * _h * _in * _fd), uFogMax);\n' +
        '    vec3 _fc = uFogCol + uSunCol * pow(max(dot(_dw, uSunDir), 0.0), uSunPow); _f = min(_f, .8);\n' +
        '    outgoingLight = max((outgoingLight - _fc * _f) / (1.0 - _f), vec3(0.0)); }\n' : '') +
      ' }\n#include <opaque_fragment>'); };
  m.customProgramCacheKey = () => 'zedCelFlat_' + key; };
celFlat(skullM, 'vec3(2.1)', lin('#d9e0f0') + ' * 1.9', 'vec3(1.0, .93, .82)', 'head');   /* night: warm lamp face fill #FFF1DC + cancel the blue fog */
skullM.userData.update = c => { keyUpdate(c); fogSync(); };
const skull = mesh(hg, skullM, [0, 0, 0], [1, 1, 1], head);
skull.onBeforeRender = (r, sc, camera) => skullM.userData.update(camera);
// P9 head mask: the skull gets a reserved outline object id (.98, others live in .05-.95); a pass after the grade
// pulls the chroma of exactly those pixels to neutral white, so the head reads WHITE under every mood / fog / bloom spill.
const HID = 250 / 255; let headPassOn = false;
const installHeadPass = () => { headPassOn = true; const comp = core.composer; if (!comp) return;
  const ol = comp.passes.find(p => p.rt && p.rt.depthTexture && p._over); if (!ol) return;
  const o0 = ol._over.bind(ol); ol._over = (me, m) => { const ov = o0(me, m); if (me === skull) ov.uniforms.objId.value = HID; return ov; };
  const mat = new THREE.ShaderMaterial({ uniforms: { tDiffuse: { value: null }, tId: { value: ol.rt.texture }, texel: { value: new THREE.Vector2(1 / ol.rt.width, 1 / ol.rt.height) }, amt: { value: .9 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D tDiffuse, tId; uniform vec2 texel; uniform float amt; varying vec2 vUv;\n' +
      'float hm(vec2 o){ return 1.0 - step(.0025, abs(texture2D(tId, vUv + o * texel).b - ' + HID.toFixed(6) + ')); }\n' +
      'void main(){ vec4 c = texture2D(tDiffuse, vUv); float m = (hm(vec2(0.)) * 2.0 + hm(vec2(1.,0.)) + hm(vec2(-1.,0.)) + hm(vec2(0.,1.)) + hm(vec2(0.,-1.))) / 6.0;\n' +
      '  float mx = max(c.r, max(c.g, c.b)), sat = (mx - min(c.r, min(c.g, c.b))) / max(mx, 1e-3); m *= 1.0 - smoothstep(.32, .5, sat);   /* face decals (red eyes) keep their colour */\n' +
      '  float l = dot(c.rgb, vec3(.2126,.7152,.0722)); vec3 w = vec3(.985, 1.0, 1.02) * mix(l, 1.0 - (1.0 - l) * .8, smoothstep(.25, .8, l));\n' +
      '  vec3 o = mix(c.rgb, min(w, vec3(1.0)), m * amt);\n' +
      /* P11: protect face decals from warm grades: orange-shifted irises snap back to canonical red, brown brows/lines go neutral dark */
      '  float m0 = (hm(vec2(0.)) * 2.0 + hm(vec2(1.,0.)) + hm(vec2(-1.,0.)) + hm(vec2(0.,1.)) + hm(vec2(0.,-1.))) / 6.0;\n' +
      '  float rh = m0 * step(c.b, c.g + .02) * step(mx - .001, c.r), red = rh * smoothstep(.58, .68, sat) * smoothstep(.45, .6, mx), brn = rh * smoothstep(.2, .3, sat) * (1.0 - smoothstep(.58, .68, sat)) * (1.0 - smoothstep(.4, .5, l));\n' +
      '  o = mix(o, vec3(mx, mx * .12, mx * .14), red * .85); o = mix(o, vec3(l * .45, l * .43, l * .5), brn);\n' +
      '  float dk = m0 * (1.0 - smoothstep(.16, .3, l)) * (1.0 - step(.5, mx) * step(mx - .001, c.r)); o = mix(o, vec3(l * .92, l * .92, l * 1.02), dk * .9);\n' +
      '  gl_FragColor = vec4(o, c.a); }', depthTest: false, depthWrite: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pass = { enabled: true, needsSwap: true, clear: false, renderToScreen: false, setSize() {}, dispose() {},
    render(r, wb, rb) { mat.uniforms.tDiffuse.value = rb.texture; r.setRenderTarget(this.renderToScreen ? null : wb); r.render(q, oc); } };
  const fin = comp.passes.findIndex(p => p.constructor && p.constructor.name === 'FinishPass');
  comp.insertPass(pass, fin >= 0 ? fin : comp.passes.length); };
if (core.composer) { const r0 = core.composer.render.bind(core.composer); core.composer.render = (...a) => { if (!headPassOn) installHeadPass(); return r0(...a); }; }   // install before the pass loop caches its length
const surfZ = (x, y) => { const yn = y / HR[1], rx = HR[0] * (1 - KX * yn), rz = HR[2] * (1 - KZ * yn); return rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2 - yn * yn)); };
// tuft: big lightning bolt, bevelled, rooted in the crown (anim drives tuft.rotation.z)
const bs = new THREE.Shape(); [[.55, -.15], [.15, .55], [.45, .55], [.3, 1], [.85, .4], [.55, .4], [.78, -.15]].forEach(([x, y], i) => { x = (x - .5) * .5; y = y * .42; i ? bs.lineTo(x, y) : bs.moveTo(x, y); }); bs.closePath();
const tg = new THREE.ExtrudeGeometry(bs, { depth: .05, bevelEnabled: true, bevelSize: .014, bevelThickness: .018, bevelSegments: 2 }); tg.translate(0, 0, -.025);
const tuft = new THREE.Group(); tuft.position.set(.0, .34, -.03); head.add(tuft);
const boltM = T('#ffd21f'); celFlat(boltM, 'vec3(1.1, .6, 0.0)', 'vec3(.82, .44, 0.0)', 'vec3(1.0, .92, .0)', 'tuft');   /* R15: saturated yellow under any key, shade #e8b800-ish */ const bolt = new THREE.Mesh(tg, boltM); bolt.onBeforeRender = (r, sc, camera) => keyUpdate(camera); bolt.rotation.z = -.12; bolt.rotation.y = .12; bolt.castShadow = true; tuft.add(bolt);

// ---------- arms: one skinned sleeve per arm (no visible elbow joint), cuff, glove hand ----------
const L1 = .25, L2 = .24, SH = [.19, .42, 0], LL = L1 + L2;
const sleeveTex = foldTex((g, w, h) => { const vy = (v) => h * (1 - v);   // elbow creases on the inner side (u ~ .5)
  for (let i = 0; i < 3; i++) crv(g, [w * (.38 + i * .03), vy(.5 + i * .04), w * .5, vy(.47 + i * .04), w * (.62 - i * .03), vy(.5 + i * .04)]);
  crv(g, [w * .05, vy(.8), w * .0, vy(.85), w * .07, vy(.9)]); crv(g, [w * .9, vy(.25), w * .95, vy(.3), w * .9, vy(.35)]); });
const sleeveM = T(TEAL, { map: sleeveTex });
const SLEEVE = [[.001, -.04], [.05, -.035], [.074, .0], [.074, .08], [.068, .18], [.063, L1], [.066, L1 + .06], [.069, L1 + .13], [.062, LL - .07], [.05, LL - .045], [.001, LL - .04]];
function skinnedSleeve() {
  const g = lathe(SLEEVE, 24), p = g.attributes.position, si = [], sw = [];
  for (let i = 0; i < p.count; i++) { const w = THREE.MathUtils.smoothstep(p.getY(i), L1 - .07, L1 + .07); si.push(0, 1, 0, 0); sw.push(1 - w, w, 0, 0); }
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const up = new THREE.Bone(), lo = new THREE.Bone(); lo.position.y = L1; upper.add(up); upper.add(lo);
  const sm = new THREE.SkinnedMesh(g, sleeveM); sm.castShadow = true; sm.frustumCulled = false; upper.add(sm);
  root.updateMatrixWorld(true); sm.bind(new THREE.Skeleton([up, lo]));
  return { sm, up, lo };
}
// glove hand in lo-space: forearm = +Y, bend axis = X, palm faces -Z. grip=true -> fist around the can.
function gloveHand(sx, grip) {
  const hm = T(SKIN), h = new THREE.Group();
  mesh(new THREE.CylinderGeometry(.053, .05, .05, 16), T(TEALD), [0, -.045, 0], [1, 1, .92], h);          // ribbed cuff
  mesh(new THREE.SphereGeometry(1, 20, 14), hm, [0, .04, .0], [.062, .058, .044], h);                     // palm / back of hand
  [-.039, -.013, .013, .039].forEach((x, i) => { const len = i === 3 ? .85 : i === 0 ? .92 : 1;
    if (grip) { const f = mesh(new THREE.TorusGeometry(.064, .018, 8, 14, PI * 1.1 * len), hm, [x, .075, -.05], [1, 1, 1], h); f.rotation.y = PI / 2; f.rotateX(-.15); }
    else { const f = mesh(new THREE.TorusGeometry(.045, .017, 8, 14, PI * .75 * len), hm, [x, .075, -.035], [1, 1, 1], h); f.rotation.y = PI / 2; f.rotateX(.35); } });
  const th = mesh(new THREE.CapsuleGeometry(.019, .05, 6, 10), hm, [sx * .055, .045, -.04], [1, 1, 1], h); th.rotation.set(-.6, 0, sx * -.9);
  return h;
}
const arms = [-1, 1].map(sx => {
  const { sm, up, lo } = skinnedSleeve();
  const hand = gloveHand(sx, sx > 0); hand.position.y = L2; hand.scale.setScalar(1.15); lo.add(hand);
  return { up, lo, sx, hand, sleeve: sm };
});

// ---------- energy drink can: dark can, glowing blue bolt, silver rims ----------
const boltPath = (g) => { g.beginPath(); [[-18, -92], [34, -92], [8, -14], [38, -14], [-26, 96], [-6, 12], [-36, 12]].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
const labelTex = core.canvasTex(512, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0); ['#15131f', '#2e2b3d', '#15131f', '#2e2b3d', '#15131f'].forEach((c, i) => gr.addColorStop(i / 4, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3a6dff'; g.fillRect(0, h * .08, w, h * .05); g.fillRect(0, h * .87, w, h * .05);
  for (const cx of [w * .25, w * .75]) { g.save(); g.translate(cx, h / 2); boltPath(g); g.shadowColor = '#4fc3ff'; g.shadowBlur = 24; g.fillStyle = '#7fdcff'; g.fill(); g.restore(); }
});
const glowMap = core.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); for (const cx of [w * .25, w * .75]) { g.save(); g.translate(cx, h / 2); boltPath(g); g.fillStyle = '#fff'; g.fill(); g.restore(); } });
const can = new THREE.Group();
const canIn = new THREE.Group(); can.add(canIn); { const A = V(.85, .45, .1).normalize(); canIn.quaternion.setFromUnitVectors(Y, A); canIn.position.copy(A).multiplyScalar(.085); } // can axis ~ knuckle line, tuned so anim's drink tilt points the top at the mouth
const CR = .048, CH = .175;
mesh(new THREE.CylinderGeometry(CR, CR, CH * .86, 28, 1, true), T('#ffffff', { map: labelTex, emissive: '#3aa8ff', emissiveMap: glowMap, emissiveIntensity: 2.2 }), [0, 0, 0], [1, 1, 1], canIn);
const silver = T('#c8cdd8');
mesh(new THREE.CylinderGeometry(CR * .86, CR, CH * .07, 28), silver, [0, CH * .465, 0], [1, 1, 1], canIn);
mesh(new THREE.CylinderGeometry(CR, CR * .86, CH * .07, 28), silver, [0, -CH * .465, 0], [1, 1, 1], canIn);
mesh(new THREE.CylinderGeometry(CR * .8, CR * .8, .006, 24), T('#9aa1b0'), [0, CH * .5, 0], [1, 1, 1], canIn);
mesh(new THREE.BoxGeometry(.03, .005, .018), silver, [0, CH * .505, .012], [1, 1, 1], canIn);   // pull tab
arms[1].lo.add(can); can.position.set(0, L2 + .086, -.058);
// ---------- 2-bone IK with stable twist (bend axis = lo-space X) ----------
const _m = new THREE.Matrix4(), _x = V(0, 0, 0), _z = V(0, 0, 0);
const orient = (o, dir, n) => { _x.copy(n).addScaledVector(dir, -n.dot(dir)).normalize(); _z.crossVectors(_x, dir); _m.makeBasis(_x, dir, _z); o.quaternion.setFromRotationMatrix(_m); };
// keep hands out of the big head: if the reachable hand point lies inside the (inflated) head, slide it sideways out
const HC = head.position, HPAD = .1;
function outOfHead(p) { const dx = p.x - HC.x, dy = (p.y - HC.y) / (HR[1] + HPAD), dz = p.z - HC.z, rx = HR[0] + HPAD, rz = HR[2] + HPAD;
  const q = (dx / rx) ** 2 + dy * dy + (dz / rz) ** 2; if (q >= 1 || dy * dy >= 1) return null;
  const k = Math.sqrt((1 - dy * dy) / Math.max(1e-6, (dx / rx) ** 2 + (dz / rz) ** 2)); return V(HC.x + dx * k, p.y, HC.z + dz * k); }
function ik(a, tgt, pole, _r) {
  const s = V(a.sx * SH[0], SH[1], SH[2]), d0 = tgt.clone().sub(s), dl = d0.length();
  // W06 R4: cartoon arm STRETCH (only when a.stretch > 1 and the target is out of reach; rest design unchanged)
  const st = Math.max(1, Math.min(a.stretch || 1, dl / (LL * .95))), l1 = L1 * st, l2 = L2 * st;
  a.up.scale.set(1, st, 1); a.lo.scale.set(1, st, 1); a.hand.scale.set(1.15, 1.15 / st, 1.15);
  const d = clamp(dl, .08, LL * st * .95), u = d0.normalize();
  if (!_r) { const o = outOfHead(s.clone().addScaledVector(u, d)); if (o) return ik(a, o, pole, 1); }
  const ca = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const perp = pole.clone().sub(u.clone().multiplyScalar(pole.dot(u))).normalize();
  const n = V(0, 0, 0).crossVectors(u, perp).normalize();
  const e = s.clone().add(u.clone().multiplyScalar(l1 * ca)).add(perp.clone().multiplyScalar(l1 * sa)), h = s.clone().add(u.clone().multiplyScalar(d));
  a.up.position.copy(s); orient(a.up, e.clone().sub(s).normalize(), n);
  a.lo.position.copy(e); orient(a.lo, h.clone().sub(e).normalize(), n);
}
// ---------- W04 knees: the leg lathe becomes ONE skinned mesh per leg (thigh + shin bone), same shape at rest ----------
// legs[i] = { sx, th, sh (bones, hips-local, bone -Y runs down the leg), foot (pivot at the ankle; holds the original shoe),
//             sock (hip socket), l1, l2, q0 (rest quaternion), sleeve:SkinnedMesh }. Rest: ankle = sock + q0*(0,-.6,0).
const LEG1 = .3, LEG2 = .3;
const legs = hips.children.filter(c => c.isGroup && c !== upper).map(leg => {
  const sx = Math.sign(leg.position.x) || 1;
  const lm = leg.children.find(c => c.isMesh), shoe = leg.children.find(c => c.isGroup);
  leg.updateMatrix(); lm.updateMatrix();
  const g = lm.geometry.clone(), p = g.attributes.position, si = [], sw = [];
  for (let i = 0; i < p.count; i++) { const w = THREE.MathUtils.smoothstep(-p.getY(i), LEG1 - .07, LEG1 + .07); si.push(0, 1, 0, 0); sw.push(1 - w, w, 0, 0); }
  g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(leg.matrix, lm.matrix));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  const th = new THREE.Bone(), sh = new THREE.Bone(); th.position.copy(leg.position); th.quaternion.copy(leg.quaternion);
  sh.position.copy(V(0, -LEG1, 0).applyMatrix4(leg.matrix)); sh.quaternion.copy(leg.quaternion); hips.add(th, sh);
  const sm = new THREE.SkinnedMesh(g, lm.material); sm.castShadow = true; sm.frustumCulled = false; hips.add(sm);
  leg.remove(lm);
  const foot = new THREE.Group(); foot.position.copy(V(0, -LEG1 - LEG2, 0).applyMatrix4(leg.matrix)); foot.quaternion.copy(leg.quaternion); hips.add(foot);
  shoe.position.y += LEG1 + LEG2; foot.add(shoe);
  return { sx, th, sh, foot, shoe, sm, sock: leg.position.clone(), q0: leg.quaternion.clone(), l1: LEG1, l2: LEG2 };
}).sort((a, b) => a.sx - b.sx);
root.updateMatrixWorld(true); legs.forEach(l => l.sm.bind(new THREE.Skeleton([l.th, l.sh])));
  return { headKeyC: uKeyC, headNight: uNight, headFill: uFill, root, hips, upper, head, tuft, skull, arms, can, ik, mesh, T, FL, surfZ, HR, Y, legs, gloveHand };
}
