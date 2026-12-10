// fxlib.js — OWNER: FX. W04 effect library. Contract: build(ctx) -> { reset(), <effect>(...) }.
// S.use() calls fx.reset() every frame (hides everything, clears screen FX). Shots then call the effects they need,
// AFTER S.use(), in any order relative to S.cam() (camera-dependent work is deferred to render time).
// Every effect is a pure function of its arguments (no Math.random, no state between frames). Several calls of the
// same effect in one frame are fine (pooled). pos = THREE.Vector3 or [x,y,z] (world, metres, +y up). t = global time,
// t0 = effect start (age = t - t0); before t0 / after its life an effect draws nothing.
//
// GROUND / CHARACTER
//   contactShadow(pos, scale=1, {lift=0, opacity=1, sx=1, sz=1, rotY=0})   pos = ground point under the feet;
//        lift = height of the body above ground (m): shadow shrinks + fades (jumps, falls).
//   dustPuff(pos, t, t0, size=1, {color, life=1, chips=true})   inked cel-shaded dust balls rolling out along the
//        floor + soft haze + flying chips (~0.9 s). pos = ground point of the impact.
//   shockLines(pos, t, t0, {size=1, up=.45, burst=true, rays=true, color})   white ground shock rings + radial
//        streaks + camera-facing ray/ring burst (behind the subject, from the approved clip). life .55 s.
//   floorCracks(pos, t, t0, {size=1, opacity=1, seed=0})   ink crack pattern grows in 0.12 s and stays.
//   sweatDrops(headPos, t, t0, heavy=true, {floorY=0, r=.33, count=4, rotY=0, g=98, seed=0, decal=true})
//        heavy: drops bead on the temples, then fall at 10 g (stretched) and splat on floorY (crown + decal).
//        heavy=false: classic anime fly-off drops (arcs). headPos = head centre (world), r = head radius.
//   heavyWater(pos, t, t0, {floorY=0, to=floorY, g=98, slow=1, count=5, size=1, v=[0,0,0], splat=true})
//        water balls leaving pos, falling with g (slow<1 = slow motion), splash at y=to (decal if splat).
//   plasterFall(pos, t, t0, {floorY=0, g=9.8, count=7, spread=.35, size=1, color})   pos = ceiling point:
//        tumbling inked chunks + dust streams + ceiling puff; chunks bounce once, rest, shrink away (~2.5 s).
// OVERLAYS
//   speedLines(dir, t, strength=1, {center, clear=.22, mode='parallel'|'radial', density=1, color})
//        dir = motion direction: [x,y] on screen (y up) or a world THREE.Vector3 (projected at render time).
//        Lines run along the motion and stream AGAINST it, stepping on twos. center (world V3/[x,y,z], or [u,v]
//        screen 0..1) is kept clear (radius `clear`, in screen heights). 'radial' = focus lines on center.
//   tunnelVision(k, {desat})     k 0..1: ragged black vignette closes from the edges + desaturation; k=1 black.
//   blackout(k)                  k 0..1 fade to black (on top of everything).
//   horseSilhouette(pos, k, {height=2.1, push=.9, flip=false, color=[1.7,1.7,1.6]})   glowing white horse
//        outline behind pos (pos = ground point of the character; billboard pushed `push` m behind it, faces
//        right; flip = faces left). Drive k over 8 frames (e.g. 1 for 6 frames, then fade 2).
//   weightArrows(pos, k, {t, count=3, size=1, color='#ff3b30'})   big inked anime arrows slamming down onto
//        pos (top of head). k 0..1 = drop-in with overshoot; pass t to pump them on twos. Faces the camera.
//   xray(target, k, {t, thick=0, screen=.6})   target = char object from S.chars (bones ride its .rig head/upper/
//        hips/arms if present) or an Object3D. k<.25 off, .25-.75 flicker on twos (pass t), >.75 x-ray: body turns
//        into a blue fresnel ghost, glowing bones show through; screen = dark-blue scanner grade on the frame.
//        thick 0..1 makes the bones fatter (The Body gag). Call AFTER pose() (materials restored by reset()).
//   seasonsParticles(kind, t, {center=[0,2,-3], size=[3,2.5,.6], count, wind=1, scale=1})
//        kind 'leaves'|'snow'|'petals': looping particles inside a box (e.g. outside the window).
//   timeLapseClock(pos, t, {speed=1.5, size=.32, rotY=0, t0=0})   wall clock (pos = centre, faces +z rotated by
//        rotY); minute hand spins `speed` rev/s with motion smear, hour hand 1/12 of that.
// MG / TEXT (W05, OWNER: MG): fx.text = text.js callouts, fx.mg = mg.js infographic inserts + transitions (APIs at
//   the top of those files). Both draw in a HUD overlay after the post chain; reset() clears their queue.
// impact flash: use S.flash. Shake: S.impact. Screen FX live in core.grade (patched once here: fx* uniforms).
import buildText from './text.js'; import buildMg from './mg.js'; import getHud from './hud.js';
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, grade, clamp, easeOut, hash, V } = core; const PI = Math.PI;
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const P = (v) => Array.isArray(v) ? V(v[0], v[1], v[2]) : v.clone();
const lin = (c) => new THREE.Color(c);
const backOut = (x) => { x = clamp(x); const s = 1.9; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
const GLHASH = 'float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}';
const all = [];                                             // every pooled object (hidden on reset)
const FX = (o, order = 6) => { o.userData.noOutline = true; o.userData.outline = false; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; o.renderOrder = order; o.visible = false; scene.add(o); all.push(o); return o; };
const INK = (o, order = 0) => { o.traverse(c => { c.castShadow = c.receiveShadow = false; c.frustumCulled = false; }); o.renderOrder = order; o.visible = false; scene.add(o); all.push(o); return o; };   // gets ink outline
const grad = new THREE.DataTexture(new Uint8Array([105, 255]), 2, 1, THREE.RedFormat); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const TM = (c, o = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...o });
const tex = (w, h, draw) => { const t = core.canvasTex(w, h, draw); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const late = [];                                            // camera-dependent work, run at render time
const prevOBR = scene.onBeforeRender;
scene.onBeforeRender = function (r, s, c, rt) { prevOBR && prevOBR.call(this, r, s, c, rt); for (const f of late) f(c); };

// ---------- shared textures ----------
const puffTex = tex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(.45, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blobTex = tex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.45, 'rgba(0,0,0,.85)'); gr.addColorStop(.75, 'rgba(0,0,0,.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const snowTex = tex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.55, 'rgba(255,255,255,.9)'); gr.addColorStop(.75, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const splatTex = tex(128, 128, (g, w, h) => { g.translate(w / 2, h / 2); g.beginPath();
  for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, r = w * (.3 + .07 * Math.sin(a * 5 + 1) + .05 * Math.sin(a * 9)); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  g.closePath(); g.fillStyle = 'rgba(150,225,255,.85)'; g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(30,70,110,.9)'; g.stroke();
  g.beginPath(); g.ellipse(-w * .08, -h * .08, w * .1, h * .05, -.5, 0, PI * 2); g.fillStyle = '#fff'; g.fill(); });
const planeY = (map, color, op, order) => { const m = FX(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), order); m.rotation.x = -PI / 2; return m; };
const spr = (map, color, order = 5) => FX(new THREE.Sprite(new THREE.SpriteMaterial({ map, color, transparent: true, depthWrite: false })), order);
const pools = [];
const P_ = (n, make) => { const a = []; for (let i = 0; i < n; i++) a.push(make(i)); let k = 0; const p = { get() { return k < n ? a[k++] : null; }, reset() { k = 0; }, a }; pools.push(p); return p; };

// ---------- tubes: real 3D tapered tubes (crisp strokes/streaks; from the approved clip) ----------
function tubes(maxStrips, ptsPer, S = 5, order = 8) {
  const nv = maxStrips * ptsPer * S, pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = [];
  for (let st = 0; st < maxStrips; st++) for (let p = 0; p < ptsPer - 1; p++) for (let k = 0; k < S; k++) {
    const a = (st * ptsPer + p) * S, k1 = (k + 1) % S; idx.push(a + k, a + S + k, a + k1, a + k1, a + S + k, a + S + k1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide }));
  m.userData.outline = true; m.userData.noOutline = true; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.renderOrder = order; scene.add(m);
  const T = new THREE.Vector3(), N1 = new THREE.Vector3(), N2 = new THREE.Vector3(), REF = new THREE.Vector3();
  let used = 0;
  return {
    begin() { used = 0; m.visible = false; },
    add(pts, w, c, a) { if (used >= maxStrips) return; const st = used++, n = pts.length;
      for (let p = 0; p < ptsPer; p++) { const k = Math.min(p, n - 1), Pp = pts[k], kk = k / Math.max(1, n - 1);
        T.subVectors(pts[Math.min(n - 1, k + 1)], pts[Math.max(0, k - 1)]).normalize(); REF.set(0, 1, 0); if (Math.abs(T.y) > .9) REF.set(1, 0, 0);
        N1.crossVectors(T, REF).normalize(); N2.crossVectors(T, N1);
        const al = typeof a === 'function' ? a(kk) : a, r = (typeof w === 'function' ? w(kk) : w) * .5 * clamp(al), br = .95 * Math.max(.6, al);
        for (let j = 0; j < S; j++) { const v = (st * ptsPer + p) * S + j, an = j / S * PI * 2, cx = Math.cos(an) * r, cy = Math.sin(an) * r;
          pos[v * 3] = Pp.x + N1.x * cx + N2.x * cy; pos[v * 3 + 1] = Pp.y + N1.y * cx + N2.y * cy; pos[v * 3 + 2] = Pp.z + N1.z * cx + N2.z * cy;
          col[v * 3] = c.r * br; col[v * 3 + 1] = c.g * br; col[v * 3 + 2] = c.b * br; } } },
    end() { for (let v = used * ptsPer * S; v < nv; v++) { pos[v * 3] = pos[v * 3 + 1] = pos[v * 3 + 2] = 0; }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; m.visible = used > 0; },
  };
}
const strokes = tubes(64, 2, 4);
const WH = lin('#ffffff'), PALE = lin('#fff1a8'), YE = lin('#ffd21f'), SPLASH = lin('#d8f6ff');

// ---------- screen-space overlays: patched into core.grade (after tone mapping, before grain) ----------
const gu = grade.uniforms;
const GU = { fxTun: 0, fxBlack: 0, fxDesat: 0, fxSL: 0, fxSLSeed: 0, fxSLMode: 0, fxSLClear: .22, fxSLDens: 1, fxXr: 0, fxXrW: 1, fxAsp: core.W / core.H };
for (const k in GU) if (!gu[k]) gu[k] = { value: GU[k] };
if (!gu.fxSLDir) { gu.fxSLDir = { value: new THREE.Vector2(0, 1) }; gu.fxSLC = { value: new THREE.Vector2(.5, .5) }; gu.fxSLCol = { value: new THREE.Vector3(1, 1, 1) }; }
if (!grade.material.fragmentShader.includes('fxTun')) {
  let fs = grade.material.fragmentShader.replace(/void\s+main\s*\(\s*\)/, 'void gradeMain()').replace(/gl_FragColor/g, 'gOut');
  fs = `uniform float fxTun, fxBlack, fxDesat, fxSL, fxSLSeed, fxSLMode, fxSLClear, fxSLDens, fxXr, fxXrW, fxAsp; uniform vec2 fxSLDir, fxSLC; uniform vec3 fxSLCol;
vec4 gOut;
float fxh(float n){ return fract(sin(n*127.1+311.7)*43758.5453); }
` + fs + `
void main(){
  gradeMain(); vec3 c = gOut.rgb; vec2 A = vec2(fxAsp, 1.);
  if (fxXr > 0.) { float l = dot(c, vec3(.2126,.7152,.0722)); vec3 xc = vec3(.015,.04,.11) + vec3(.3,.8,1.)*pow(l,1.25)*1.05;
    float yl = 1. - fxXrW, wm = fxXrW >= 1. ? 1. : smoothstep(yl - .004, yl + .004, vUv.y);   // R2 scanline wipe: graded above the bar
    c = mix(c, xc, fxXr * wm); if (fxXrW < 1.) { float d = abs(vUv.y - yl); c += vec3(.35,.95,1.2) * (exp(-d * 420.) * 1.4 + exp(-d * 40.) * .25); } }
  if (fxSL > 0.) {
    vec2 p = (vUv - fxSLC) * A; float a = 0.;
    if (fxSLMode < .5) {
      vec2 d = normalize(fxSLDir), n = vec2(-d.y, d.x);
      float along = dot(p, d), L = dot(p, n) * 64. * fxSLDens, c0 = floor(L), f = fract(L);
      float h1 = fxh(c0), h2 = fxh(c0*1.7+3.1), h3 = fxh(c0*2.9+7.7), h4 = fxh(c0*4.3+1.3);
      float per = .8 + .9*h2, len = per*(.3 + .35*h3);
      float s = mod(along + h1*per*3. - fxSLSeed*(.13 + .1*h4), per), u = s / len;
      float w = (.1 + .3*h4) * sin(3.14159*clamp(u,0.,1.)) * step(u, 1.);
      a = step(.5, h1) * (1. - smoothstep(w*.45, w, abs(f-.5)));
      a *= smoothstep(fxSLClear, fxSLClear + .3, length(p));
    } else {
      float ang = atan(p.y, p.x)/6.28318 + .5, r = length(p);
      float N = 150., c0 = floor(ang*N), f = fract(ang*N);
      float hs = fxh(c0 + fxSLSeed*17.3), hw = fxh(c0*2.3 + fxSLSeed*5.1);
      float rin = fxSLClear * (1. + 1.2*hw);
      float w = (.08 + .22*hs) * smoothstep(rin, rin + .5, r);
      a = (1. - smoothstep(w*.35, w, abs(f-.5))) * step(.42, hs) * smoothstep(rin, rin + .1, r) * .85;
    }
    c = mix(c, fxSLCol, clamp(a * fxSL, 0., 1.));
  }
  if (fxDesat > 0.) { float l = dot(c, vec3(.2126,.7152,.0722)); c = mix(c, vec3(l)*vec3(.96,.98,1.03), fxDesat); }
  if (fxTun > 0.) {
    vec2 q = (vUv - .5) * A; float r = length(q) / length(A*.5), ang = atan(q.y, q.x);
    float nz = .012*sin(ang*3. + 1.3) + .008*sin(ang*7. + 4.1);
    float R = fxTun < .9 ? 1.1 - .98*fxTun/.9 : .12 - .42*(fxTun - .9)/.1;
    float m = smoothstep(R - .03, R + .2, r + nz);
    c *= (1. - m) * (1. - .35*fxTun*smoothstep(R - .5, R + .1, r));
  }
  c *= 1. - fxBlack;
  gl_FragColor = vec4(c, gOut.a);
}`;
  grade.material.fragmentShader = fs; grade.material.needsUpdate = true;
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const toUv = (v, c) => { _a.copy(v).project(c); return [_a.x * .5 + .5, _a.y * .5 + .5, _a.z]; };

// ---------- 1) contact shadow ----------
const shP = P_(4, () => ({ w: planeY(blobTex, '#0a0518', .55, 1), c: planeY(blobTex, '#0a0518', .8, 2) }));
function contactShadow(pos, s = 1, o = {}) { const it = shP.get(); if (!it) return; const p = P(pos), h = clamp((o.lift || 0) / 1.4), op = o.opacity ?? 1, sx = o.sx || 1, sz = o.sz || 1;
  it.w.position.set(p.x, p.y + .012, p.z); it.c.position.set(p.x, p.y + .014, p.z); it.w.rotation.z = it.c.rotation.z = o.rotY || 0;
  it.w.scale.set(1.15 * s * sx * (1 + .35 * h), .85 * s * sz * (1 + .35 * h), 1); it.w.material.opacity = .6 * op * (1 - .65 * h);
  it.c.scale.set(.62 * s * sx * (1 - .35 * h), .44 * s * sz * (1 - .35 * h), 1); it.c.material.opacity = .9 * op * (1 - .85 * h);
  it.w.visible = it.c.visible = true; }

// ---------- 2) dust puff: inked cel dust balls ----------
const ballGeo = new THREE.IcosahedronGeometry(1, 3), chipGeo = new THREE.DodecahedronGeometry(1, 0);
const dustP = P_(4, () => { const mat = TM('#e3d2b6'); const balls = []; for (let i = 0; i < 20; i++) balls.push(INK(new THREE.Mesh(ballGeo, mat)));
  const cm = TM('#8a7660'); const chips = []; for (let i = 0; i < 6; i++) chips.push(INK(new THREE.Mesh(chipGeo, cm)));
  const haze = [0, 1, 2].map(() => spr(puffTex, '#efe4d2', 4)); return { mat, cm, balls, chips, haze }; });
function dustPuff(pos, t, t0, size = 1, o = {}) {
  const life = (o.life || 1) * .9, a = Math.floor((t - t0) * 24) / 24; if (a < 0 || a > life) return; const it = dustP.get(); if (!it) return;
  const p = P(pos), q = a / life; it.mat.color.set(o.color || '#e3d2b6'); it.cm.color.set(o.color ? lin(o.color).multiplyScalar(.55) : '#8a7660');
  it.balls.forEach((b, i) => { const ring = i < 15, h = hash(i * 3.17 + 1), h2 = hash(i * 5.3 + 2), h3 = hash(i * 7.1 + 3);
    const ang = ring ? i / 15 * PI * 2 + h * .35 : i * 2.3 + h, e = easeOut(clamp(a / (.38 + .2 * h2)));
    const R = (ring ? .32 + .3 * h2 : .3 + .25 * h2) * size * (.2 + .8 * e);
    const y = (ring ? .03 + .03 * h3 : .07 + .05 * h3) * size + (ring ? .02 : .12 + .08 * h) * size * e;
    const g = sm(a / .04) * (1 - sm((a - (.1 + .3 * h) * life) / (.45 * life))), s = (ring ? .045 + .04 * h3 : .04 + .03 * h3) * size * g * (.8 + .45 * e);
    b.position.set(p.x + Math.cos(ang) * R, p.y + y, p.z + Math.sin(ang) * R); b.scale.set(s * 1.12, s * .9, s * 1.12); b.rotation.y = ang; b.visible = s > .004; });
  if (o.chips !== false) it.chips.forEach((c, i) => { const ang = i / 6 * PI * 2 + .4 + hash(i + 9), v = (1.3 + .9 * hash(i * 2.2)) * size, vy = (1.4 + 1.2 * hash(i * 4.1)) * Math.sqrt(size), g = 9.8;
    const tt = Math.min(a, 2 * vy / g); c.position.set(p.x + Math.cos(ang) * v * .5 * tt, p.y + .02 + vy * tt - .5 * g * tt * tt, p.z + Math.sin(ang) * v * .5 * tt);
    const s = .022 * Math.sqrt(size) * (1 - sm((a - .5) / .3)); c.scale.setScalar(s); c.rotation.set(a * 9 + i, a * 7, 0); c.visible = s > .003; });
  it.haze.forEach((h, i) => { const e = easeOut(clamp(a / .6)); h.position.set(p.x + (i - 1) * .25 * size * e, p.y + (.15 + .12 * i) * size * (.5 + e), p.z); const s = (.5 + .5 * e) * size; h.scale.set(s * 1.6, s * .8, 1);
    h.material.opacity = .26 * sm(a / .05) * (1 - sm((q - .3) / .7)); h.visible = true; });
}

// ---------- 3) shock lines: ground rings + radial streaks + camera-facing burst ----------
const ringMat = () => new THREE.ShaderMaterial({ uniforms: { uR: { value: .5 }, uTh: { value: .05 }, uA: { value: 1 }, uCol: { value: new THREE.Color(1.25, 1.25, 1.2) } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform float uR, uTh, uA; uniform vec3 uCol; varying vec2 vUv;
    void main(){ float r = length(vUv - .5) * 2.; float ring = smoothstep(uTh, uTh * .35, abs(r - uR));
      float inner = smoothstep(uR, uR * .55, r) * smoothstep(0., uR * .5, r) * .18;
      gl_FragColor = vec4(uCol, clamp(ring + inner, 0., 1.) * uA); }`,
  transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
const burstMat = () => new THREE.ShaderMaterial({
  uniforms: { uC: { value: V(0, 1.2, 0) }, uS: { value: 1 }, uPush: { value: .9 }, uP: { value: 0 }, uI: { value: 0 }, uSeed: { value: 0 }, uRay: { value: PALE.clone() }, uRing: { value: WH.clone() }, uRim: { value: YE.clone() }, uRayK: { value: 1 } },
  vertexShader: `uniform vec3 uC; uniform float uS, uPush; varying vec2 vUv;
    void main(){ vUv = position.xy; vec4 v = viewMatrix * vec4(uC,1.); float k = (-v.z + uPush) / max(.05, -v.z); v.xyz *= k; v.xy += position.xy * uS * k; gl_Position = projectionMatrix * v; }`,
  fragmentShader: `${GLHASH} uniform float uP, uI, uSeed, uRayK; uniform vec3 uRay, uRing, uRim; varying vec2 vUv;
    void main(){ float r = length(vUv), a = atan(vUv.y, vUv.x) / 6.28318 + .5;
      float N = 22.; float c = floor(a * N), f = fract(a * N);
      float len = (.55 + .45 * h1(c + uSeed * 7.)) * (.35 + .65 * sqrt(uP));
      float w = .24 * clamp(1. - r / len, 0., 1.) * (.5 + .5 * h1(c * 3.1 + uSeed));
      float ray = smoothstep(w, w * .5, abs(f - .5)) * smoothstep(.3, .45, r) * (1. - uP) * step(.3, h1(c * 5.7 + uSeed * 2.));
      float rr = .25 + .8 * (1. - pow(1. - uP, 3.)); float th = .06 * (1. - uP) + .008;
      float ring = smoothstep(th, th * .3, abs(r - rr)); float ring2 = smoothstep(th * .6, 0., abs(r - rr * .72)) * .6;
      ray *= uRayK; vec3 col = uRay * ray * 1.3 + uRing * ring * 1.1 + uRim * ring2 * 1.0;
      float al = clamp(ray * .85 + ring + ring2, 0., 1.) * uI;
      gl_FragColor = vec4(col * uI, al); }`,
  transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending });
const shockP = P_(3, () => { const r1 = FX(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringMat()), 3), r2 = FX(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), ringMat()), 3);
  r1.rotation.x = r2.rotation.x = -PI / 2; const b = FX(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), burstMat()), 3); return { r1, r2, b }; });
function shockLines(pos, t, t0, o = {}) {
  const a = t - t0; if (a < 0 || a > .55) return; const it = shockP.get(); if (!it) return;
  const p = P(pos), s = o.size || 1, col = o.color ? lin(o.color) : null;
  [[it.r1, 0, 1.35, .06], [it.r2, .05, .9, .04]].forEach(([m, d, R, th]) => { const aa = a - d; if (aa < 0) return; const e = easeOut(clamp(aa / .38));
    m.position.set(p.x, p.y + .018, p.z); m.scale.set(4 * s, 4 * s, 1); const u = m.material.uniforms;
    u.uR.value = (.06 + R * e) / 2; u.uTh.value = th * (1.2 - .7 * e) / 2 * (1 + .3 * (1 - e)); u.uA.value = sm(aa / .02) * (1 - sm((aa - .18) / .3)); if (col) u.uCol.value.copy(col).multiplyScalar(1.25); m.visible = true; });
  if (o.rays !== false) for (let i = 0; i < 12; i++) { const ang = i / 12 * PI * 2 + hash(i * 2.7) * .35, el = .12 + .45 * hash(i * 4.9), dl = hash(i * 6.1) * .04, aa = a - dl; if (aa < 0) continue;
    const e = easeOut(clamp(aa / .22)), d = V(Math.cos(ang) * Math.cos(el), Math.sin(el), Math.sin(ang) * Math.cos(el)), r0 = (.25 + .5 * e) * s, r1 = r0 + (.18 + .3 * hash(i * 8.3)) * s * (1 - .6 * e);
    strokes.add([p.clone().addScaledVector(d, r0).setY(p.y + .03 + d.y * r0), p.clone().addScaledVector(d, r1).setY(p.y + .03 + d.y * r1)], k => (.035 * (1 - k * .8)) * s, col || WH, sm(aa / .02) * (1 - sm((aa - .1) / .15)) * 1.1); }
  if (o.burst !== false) { const bI = sm(a / .03) * (1 - sm((a - .2) / .2)); const u = it.b.material.uniforms;
    u.uC.value.set(p.x, p.y + (o.up ?? .45) * s, p.z); u.uI.value = bI; u.uP.value = clamp(a / .42); u.uSeed.value = Math.floor(t0 * 12) % 31; u.uS.value = .95 * s; u.uPush.value = .8; u.uRay.value.copy(col || PALE); u.uRayK.value = o.burstRays ? 1 : 0;
    it.b.visible = bI > .002; }
}

// ---------- 4) floor cracks ----------
const crackTex = (seed) => tex(512, 512, (g, w, h) => { g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(25,12,8,1)';
  const branch = (x, y, ang, len, wd, depth, sd) => { let px = x, py = y; const n = 6;
    for (let i = 1; i <= n; i++) { const a2 = ang + (hash(sd + i * 1.3) - .5) * .9; g.beginPath(); g.moveTo(px, py); px += Math.cos(a2) * len / n; py += Math.sin(a2) * len / n; g.lineTo(px, py); g.lineWidth = Math.max(1.5, wd * (1 - i / (n + 1))); g.stroke();
      if (depth < 2 && hash(sd + i * 7.7) > .62) branch(px, py, a2 + (hash(sd + i) > .5 ? .7 : -.7), len * .45, wd * .6, depth + 1, sd * 1.7 + i); } };
  for (let i = 0; i < 8; i++) branch(0, 0, i / 8 * PI * 2 + hash(seed + i) * .5, w * (.28 + .18 * hash(seed + i * 3)), 15, 0, seed * 13 + i * 31);
  g.beginPath(); g.arc(0, 0, 16, 0, PI * 2); g.fillStyle = 'rgba(25,12,8,.9)'; g.fill(); });
const crackTexes = [crackTex(1), crackTex(2)];
const crackP = P_(3, () => FX(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ uniforms: { map: { value: crackTexes[0] }, uR: { value: 0 }, uA: { value: 1 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform sampler2D map; uniform float uR, uA; varying vec2 vUv; void main(){ float r = length(vUv - .5) * 2.; float m = smoothstep(uR, uR - .08, r);' +
    ' float c = texture2D(map, vUv).a; float ao = 0.; for (int i = 0; i < 8; i++) { float a = float(i) * .785; ao += texture2D(map, vUv + vec2(cos(a), sin(a)) * .014).a; } ao /= 8.;' +
    ' float lip = clamp(texture2D(map, vUv + vec2(.006, -.006)).a - c, 0., 1.);' +   // R2: groove depth: dark core, AO halo, light splinter lip
    ' vec3 col = mix(vec3(.22,.12,.06), vec3(.03,.015,.01), c); col = mix(col, vec3(.95,.82,.6), lip * (1. - c));' +
    ' float al = max(c, max(ao * .5, lip * .8)); gl_FragColor = vec4(col, al * m * uA); }',
  transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), 2));
function floorCracks(pos, t, t0, o = {}) { const a = t - t0; if (a < 0) return; const m = crackP.get(); if (!m) return; const p = P(pos), s = o.size || 1;
  m.rotation.set(-PI / 2, 0, (o.seed || 0) * 1.7); m.position.set(p.x, p.y + .013, p.z); m.scale.set(2.2 * s, 2.2 * s, 1); const u = m.material.uniforms;
  u.map.value = crackTexes[(o.seed || 0) % 2]; u.uR.value = 1.1 * easeOut(clamp(Math.floor(a * 30) / 30 / .26)); u.uA.value = o.opacity ?? 1; m.visible = true;   // R3: grows outward over ~6 frames
  if (o.burst !== false && a < 1.2) dustPuff(pos, t, t0, .45 * s, { chips: true, life: .8 }); }   // R3: splinter/dust burst at the contact point

// ---------- 5) drops: teardrops (inked, from the approved clip), crown droplets, splat decals ----------
const dropProf = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = -1 + 2.6 * u; const r = u < .4 ? Math.sin(Math.acos(clamp(-1 + u / .4, -1, 1))) : Math.cos((u - .4) / .6 * PI / 2) ** 1.4; dropProf.push(new THREE.Vector2(Math.max(1e-3, r), y)); }
const dropGeo = new THREE.LatheGeometry(dropProf, 14), dropMat = new THREE.MeshBasicMaterial({ color: '#8fe0ff', toneMapped: false }), glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
const glintGeo = new THREE.SphereGeometry(.28, 8, 6);
const dropP = P_(12, () => { const s = new THREE.Group(); s.add(new THREE.Mesh(dropGeo, dropMat)); const gl = new THREE.Mesh(glintGeo, glintMat); gl.position.set(-.35, -.25, .62); gl.userData.noOutline = true; s.add(gl); return INK(s, 1); });
const dropletP = P_(48, () => INK(new THREE.Mesh(ballGeo, dropMat), 1));
const splatP = P_(10, () => planeY(splatTex, '#ffffff', 1, 2));
const waterMat = TM('#3fb2ff', { emissive: '#0a3a66' });
const waterP = P_(10, () => { const s = new THREE.Group(); s.add(new THREE.Mesh(ballGeo, waterMat)); const gl = new THREE.Mesh(glintGeo, glintMat); gl.position.set(-.38, .4, .55); gl.scale.set(1, .7, .7); gl.userData.noOutline = true; s.add(gl); return INK(s, 1); });
// crown splash at p (age a since contact), sz = drop size
function splash(p, a, sz, seed, decal = true, col = SPLASH) {
  if (a < 0 || a > .6) return;
  for (let i = 0; i < 6; i++) { const d = dropletP.get(); if (!d) break; const ang = i / 6 * PI * 2 + hash(seed + i) * .6, v = (1.1 + .8 * hash(seed + i * 3)) * sz * 9, vy = (1.6 + 1.2 * hash(seed + i * 5)) * Math.sqrt(sz * 20), g = 22;
    const tt = Math.min(a, 2 * vy / g); d.position.set(p.x + Math.cos(ang) * v * tt * .35, p.y + .01 + vy * tt - .5 * g * tt * tt, p.z + Math.sin(ang) * v * tt * .35);
    const s = sz * .32 * (1 - sm((a - .18) / .15)); d.scale.setScalar(s); d.visible = s > .002; }
  for (let i = 0; i < 4; i++) { const ang = i / 4 * PI * 2 + .5 + hash(seed + i * 9), e = easeOut(clamp(a / .12)), dd = V(Math.cos(ang), .9, Math.sin(ang)).normalize();
    const r0 = sz * (1.2 + 2.5 * e), r1 = r0 + sz * 2.4 * (1 - e); strokes.add([p.clone().addScaledVector(dd, r0), p.clone().addScaledVector(dd, r1)], sz * .5, col, (1 - sm((a - .05) / .1)) * 1.1); }
  if (decal) { const m = splatP.get(); if (m) { const e = easeOut(clamp(a / .06)); m.position.set(p.x, p.y + .015, p.z); m.rotation.z = seed; m.scale.set(sz * 9 * e, sz * 7 * e, 1); m.material.opacity = 1 - sm((a - .35) / .25); m.visible = true; } }
}

// ---------- 6) sweat drops ----------
function sweatDrops(headPos, t, t0, heavy = true, o = {}) {
  const hp = P(headPos), r = o.r || .33, n = o.count || 4, fy = o.floorY ?? 0, yaw = o.rotY || 0, cs = Math.cos(yaw), sn = Math.sin(yaw), seed = (o.seed || 0) * 17;
  const W = (x, y, z) => V(hp.x + x * cs + z * sn, hp.y + y, hp.z - x * sn + z * cs);
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, h = hash(seed + i * 3.3), h2 = hash(seed + i * 5.9), a = t - t0 - (i * .11 + h * .06); if (a < 0) continue;
    if (heavy) { const g = o.g || 98, cling = .14 + .06 * h2, sz = .05 * (r / .33) * (.8 + .4 * h);
      const p0 = W(side * r * (.86 + .06 * h), r * (.05 + .35 * h2), r * .38);
      if (a < cling) { const d = dropP.get(); if (!d) continue; const k = sm(a / .08); d.position.copy(p0); d.position.y -= .03 * r * (a / cling); d.rotation.set(0, 0, 0); d.scale.set(sz * k, sz * k * (1 + .4 * a / cling), sz * k); d.visible = true; continue; }
      const fa = a - cling, drop = p0.y - fy, th = Math.sqrt(2 * Math.max(.01, drop) / g);
      if (fa < th) { const d = dropP.get(); if (!d) continue; const v = g * fa; d.position.set(p0.x, p0.y - .5 * g * fa * fa, p0.z); d.rotation.set(0, 0, 0); const st = 1 + Math.min(2.6, v * .12); d.scale.set(sz / Math.sqrt(st), sz * st, sz / Math.sqrt(st)); d.visible = true;
        if (v > 3) strokes.add([d.position.clone().add(V(0, sz * 2, 0)), d.position.clone().add(V(0, sz * 2 + Math.min(.35, v * .02), 0))], sz * .35, SPLASH, .55); }
      else splash(V(p0.x, fy, p0.z), fa - th, sz, seed + i * 7, o.decal !== false);
    } else { const hasF = o.floorY != null, life = hasF ? 1.4 : .62, g = o.g ? -o.g / 7.8 : -12.6; if (a > life) continue;   // P3: 10G fly-off drops fall 3x faster
      const p0 = W(side * r * .86, r * (.25 + .35 * h2), r * .35), v0 = V(side * (.8 + .2 * h) * cs + .3 * sn, .5 + .35 * h2, -side * .8 * sn + .3 * cs).multiplyScalar(.85);
      if (hasF) { const A2 = .5 * g, B = v0.y, Cc = p0.y - fy, disc = B * B - 4 * A2 * Cc, ta = disc > 0 ? (-B - Math.sqrt(disc)) / (2 * A2) : 1e9;   // hits the floor -> flat splat
        if (a >= ta) { splash(V(p0.x + v0.x * ta, fy, p0.z + v0.z * ta), a - ta, .045 * r / .33, seed + i * 7, o.decal !== false); continue; } }
      else if (a > .62) continue;
      const d = dropP.get(); if (!d) continue;
      d.position.copy(p0).addScaledVector(v0, a); d.position.y += .5 * g * a * a; const vel = v0.clone(); vel.y += g * a; d.quaternion.setFromUnitVectors(V(0, 1, 0), vel.normalize().negate());
      const k = sm(a / .06) * (1 - sm((a - (life - .2)) / .2)), sz = .04 * k * r / .33; d.scale.set(sz, sz * (1 + .25 * Math.min(1, a * 3)), sz); d.visible = k > .01; }
  }
}

// ---------- 7) heavy water ----------
function heavyWater(pos, t, t0, o = {}) {
  const sl = o.slow ?? 1, a0 = (t - t0) * sl; if (a0 < 0) return; const p = P(pos), g = o.g || 98, n = o.count || 5, sz0 = o.size || 1, to = o.to ?? (o.floorY ?? 0), v = o.v || [0, 0, 0];
  for (let i = 0; i < n; i++) { const a = a0 - i * .035, h = hash(i * 4.7 + 1); if (a < 0) continue; const r = (i ? .035 + .03 * h : .085) * sz0;
    const off = V((h - .5) * .05, 0, (hash(i * 2.1) - .5) * .04).multiplyScalar(sz0), y0 = p.y, vy = v[1], th = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (y0 - to)))) / g;
    if (a < th) { const w = waterP.get(); if (!w) continue; const vv = Math.abs(vy - g * a); w.position.set(p.x + off.x + v[0] * a, y0 + vy * a - .5 * g * a * a, p.z + off.z + v[2] * a);
      const st = 1 + Math.min(.5, vv * .015), wob = 1 + .08 * Math.sin(a * 25 + i * 2); w.scale.set(r / Math.sqrt(st) * wob, r * st / wob, r / Math.sqrt(st) * wob); w.visible = true; }
    else splash(V(p.x + off.x + v[0] * th, to, p.z + off.z + v[2] * th), a - th, r * .9, i * 11 + 3, o.splat !== false, SPLASH); }
}

// ---------- 8) plaster fall ----------
const plasterMat = TM('#efe7da', { emissive: '#4a4236' });
const chunkP = P_(24, () => INK(new THREE.Mesh(chipGeo, plasterMat), 1));
const dustSprP = P_(16, () => spr(puffTex, '#efe6d6', 4));
const powderP = P_(48, () => spr(snowTex, '#f3eadb', 4));
function plasterFall(pos, t, t0, o = {}) {
  const a = t - t0; if (a < 0 || a > 3) return; const p = P(pos), fy = o.floorY ?? 0, g = o.g || 9.8, n = o.count || 7, sp = o.spread ?? .35, S = o.size || 1;
  plasterMat.color.set(o.color || '#efe7da');
  for (let i = 0; i < n; i++) { const h = hash(i * 3.1 + 2), h2 = hash(i * 7.3 + 1), h3 = hash(i * 1.9 + 5), aa = a - h * .18; if (aa < 0) continue;
    const c = chunkP.get(); if (!c) break; const r = (.045 + .06 * h2) * S, x = p.x + (h3 - .5) * sp * 2, z = p.z + (hash(i * 9.1) - .5) * sp * 2, vx = (h3 - .5) * .6, vz = (hash(i * 5.5) - .5) * .6;
    const drop = p.y - r - fy, th = Math.sqrt(2 * drop / g); let y, tt = aa, sc = r;
    if (aa < th) y = p.y - r - .5 * g * aa * aa; else { const b = aa - th, vb = Math.sqrt(2 * g * drop) * .18, tb = 2 * vb / g; y = fy + r * .7 + (b < tb ? vb * b - .5 * g * b * b : 0); tt = th + Math.min(b, tb) * .6; sc = r * (1 - sm((b - .8 - h * .4) / .35)); }
    c.position.set(x + vx * tt, y, z + vz * tt); c.rotation.set(tt * (6 + 8 * h), tt * (4 + 6 * h2), i); c.scale.set(sc * (1 + .4 * h), sc * .7, sc); c.visible = sc > .003; }
  // ceiling puff + streaming dust
  for (let i = 0; i < 40; i++) { const h = hash(i * 2.3 + 7), per = .7, aa = a - h * 1.1; if (aa < 0 || aa > 1.6) continue; const d = powderP.get(); if (!d) break;
    const ph = aa % per, x = p.x + (hash(i * 5.1) - .5) * sp * 1.4, z = p.z + (hash(i * 6.6) - .5) * sp, yy = p.y - .05 - (.5 * 3.5 * ph * ph + .4 * ph) * (1 + h);
    d.position.set(x + Math.sin(ph * 4 + i) * .03, yy, z); const s = (.012 + .014 * hash(i * 8.8)) * S; d.scale.set(s, s, 1); d.material.opacity = .9 * sm(ph / .05) * (1 - sm((aa - 1.1) / .5)) * (yy > fy + .02 ? 1 : 0); d.visible = d.material.opacity > .01; }
  for (let i = 0; i < 4; i++) { const h = hash(i * 2.9 + 4), aa = a - h * .1; if (aa < 0 || aa > 1.6) continue; const d = dustSprP.get(); if (!d) break;
    { const e = easeOut(clamp(aa / .5)), ang = i * PI * .5 + h; d.position.set(p.x + Math.cos(ang) * .25 * e * S, p.y - .06 - .12 * e, p.z + Math.sin(ang) * .2 * e * S); const s = (.25 + .35 * e) * S; d.scale.set(s, s * .7, 1); d.material.opacity = .5 * sm(aa / .05) * (1 - sm((aa - .3) / .6)); }
    d.visible = d.material.opacity > .003; }
}

// ---------- 9) horse silhouette (glowing white outline, billboard behind the subject) ----------
const horseTex = tex(640, 480, (g, w, h) => {
  const S = document.createElement('canvas'); S.width = w; S.height = h; const s = S.getContext('2d'); s.fillStyle = s.strokeStyle = '#fff'; s.lineCap = s.lineJoin = 'round'; s.translate(64, 72);
  const poly = (pts) => { s.beginPath(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); s.fill(); };
  const limb = (pts, ws) => { for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], w1 = ws[i], w2 = ws[i + 1], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    poly([[x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x2 + nx * w2 / 2, y2 + ny * w2 / 2], [x2 - nx * w2 / 2, y2 - ny * w2 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2]]); s.beginPath(); s.arc(x2, y2, w2 / 2, 0, PI * 2); s.fill(); } };
  const hoof = (x) => poly([[x - 11, 350], [x + 11, 350], [x + 15, 370], [x - 14, 370]]);
  s.beginPath(); s.ellipse(262, 212, 120, 50, -.04, 0, PI * 2); s.fill();                                       // barrel
  s.beginPath(); s.ellipse(178, 214, 52, 48, 0, 0, PI * 2); s.fill(); s.beginPath(); s.ellipse(346, 210, 46, 52, 0, 0, PI * 2); s.fill();   // rump, chest
  poly([[306, 192], [334, 150], [370, 116], [392, 102], [420, 108], [418, 140], [400, 178], [390, 232], [340, 242]]);   // neck
  poly([[388, 104], [392, 84], [398, 62], [408, 84], [416, 90], [474, 140], [482, 156], [474, 170], [452, 172], [428, 156], [408, 142], [394, 124]]);   // head + ear
  for (let i = 0; i < 6; i++) { const u = i / 6, x = 386 - 76 * u, y = 104 + 84 * u; poly([[x + 8, y - 4], [x - 16, y - 2], [x - 4, y + 16]]); }   // mane tufts
  limb([[362, 236], [370, 300], [367, 350]], [32, 17, 13]); hoof(368); limb([[334, 238], [336, 302], [330, 350]], [30, 16, 13]); hoof(330);
  limb([[196, 222], [222, 276], [196, 306], [200, 350]], [58, 26, 16, 13]); hoof(201); limb([[164, 226], [184, 280], [160, 308], [164, 350]], [52, 24, 16, 13]); hoof(165);
  poly([[150, 180], [126, 200], [106, 246], [110, 300], [126, 312], [134, 262], [146, 224], [164, 204]]);       // tail
  // ring = dilated silhouette minus silhouette
  const R = document.createElement('canvas'); R.width = w; R.height = h; const r = R.getContext('2d');
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; r.drawImage(S, Math.cos(a) * 6, Math.sin(a) * 6); }
  r.globalCompositeOperation = 'destination-out'; r.drawImage(S, 0, 0); r.globalCompositeOperation = 'source-over';
  g.globalAlpha = .16; g.drawImage(S, 0, 0); g.globalAlpha = 1;
  g.filter = 'blur(10px)'; g.globalAlpha = .75; g.drawImage(R, 0, 0); g.filter = 'blur(3px)'; g.drawImage(R, 0, 0); g.filter = 'none'; g.globalAlpha = 1; g.drawImage(R, 0, 0);
  g.translate(64, 72); g.strokeStyle = '#fff'; g.lineWidth = 4; g.lineCap = 'round';
  g.beginPath(); g.arc(438, 128, 6, 0, PI * 2); g.stroke();                                                   // eye
  g.beginPath(); g.moveTo(300, 232); g.quadraticCurveTo(262, 252, 220, 236); g.stroke();                      // belly line
  g.beginPath(); g.moveTo(366, 236); g.quadraticCurveTo(352, 205, 368, 180); g.stroke();                      // shoulder
});
const horseMat = new THREE.ShaderMaterial({ uniforms: { map: { value: horseTex }, uC: { value: V(0, 1, 0) }, uS: { value: 1 }, uPush: { value: .9 }, uK: { value: 0 }, uFlip: { value: 1 }, uG: { value: 1 }, uCol: { value: new THREE.Vector3(1.7, 1.7, 1.6) } },
  vertexShader: `uniform vec3 uC; uniform float uS, uPush, uFlip, uG; varying vec2 vUv;
    void main(){ vUv = vec2(uFlip > 0. ? uv.x : 1. - uv.x, uv.y); vec4 v = viewMatrix * vec4(uC,1.); float hv = position.y * uS + uG; float k = (-v.z + uPush * smoothstep(.0, .5, hv)) / max(.05, -v.z); v.xy += position.xy * uS; vec4 c0 = projectionMatrix * v, c1 = projectionMatrix * vec4(v.xyz * k, 1.); gl_Position = c0; gl_Position.z = c1.z / c1.w * c0.w; }`,
  fragmentShader: 'uniform sampler2D map; uniform float uK; uniform vec3 uCol; varying vec2 vUv; void main(){ vec4 t = texture2D(map, vUv); gl_FragColor = vec4(uCol * t.rgb, t.a * uK); }',
  transparent: true, depthWrite: false, toneMapped: false });
const horse = FX(new THREE.Mesh(new THREE.PlaneGeometry(2 * 640 / 480, 2, 1, 24), horseMat), 2);
function horseSilhouette(pos, k, o = {}) { if (k <= .002) return; const p = P(pos), H = o.height || 2.1, u = horseMat.uniforms;
  // texture 480 px tall; horse spans y 110..442 px (332 px), ground 38 px above the bottom edge
  const pop = 1 + .06 * (1 - clamp(k)); u.uS.value = H / (332 / 480) / 2 * pop; u.uG.value = .03 + u.uS.value * (1 - 2 * 38 / 480); u.uC.value.set(p.x, p.y + u.uG.value, p.z);
  u.uPush.value = o.push ?? .45; u.uK.value = clamp(k); u.uFlip.value = o.flip ? -1 : 1; if (o.color) u.uCol.value.set(...o.color); else u.uCol.value.set(1.7, 1.7, 1.6); horse.visible = true; }

// ---------- 10) weight arrows ----------
const arrowGeo = (() => { const s = new THREE.Shape(); s.moveTo(-.11, .55); s.lineTo(.11, .55); s.lineTo(.11, .12); s.lineTo(.26, .12); s.lineTo(0, -.2); s.lineTo(-.26, .12); s.lineTo(-.11, .12); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 2 }); g.translate(0, .2, -.05); return g; })();   // tip at y=0
const arrowMat = TM('#ff3b30', { emissive: '#3a0500' });
const arrowP = P_(2, () => { const gr = new THREE.Group(); const ar = [0, 1, 2, 3, 4].map(() => { const m = new THREE.Mesh(arrowGeo, arrowMat); gr.add(m); return m; }); INK(gr, 1); return { gr, ar }; });
function weightArrows(pos, k, o = {}) { if (k <= .002) return; const it = arrowP.get(); if (!it) return; const p = P(pos), S = o.size || 1, n = Math.min(5, o.count || 3), t = o.t ?? 0, st = Math.floor(t * 12);
  arrowMat.color.set(o.color || '#ff3b30');
  // R3: arrows FALL in (gravity ease-in from 2 m above, contact at k=.3), squash 1-2 frames on contact, then pump
  const ki = clamp(k / .3), kin = ki, drop = (1 - ki * ki) * 2.0 * S, pump = k < .3 ? 0 : (st / 12 * 2.2) % 1;
  const ps = k < .3 ? 0 : clamp((k - .3) / .18), sq = k < .3 ? -.25 * ki * ki : .38 * Math.exp(-ps * 5) * Math.cos(ps * 9);   // stretch while falling, squash on hit
  it.gr.position.set(p.x, p.y + drop, p.z); it.gr.scale.set(S * (1 + .6 * Math.max(0, sq)), S * (1 - sq), S);
  it.ar.forEach((m, i) => { if (i >= n) { m.visible = false; return; } const side = i === 0 ? 0 : (i % 2 ? -1 : 1) * Math.ceil(i / 2), sc = i === 0 ? 1.15 : .8 - .1 * Math.ceil(i / 2);
    const yy = .05 + (i === 0 ? 0 : .25) - .12 * pump * (i % 2 ? 1 : .8) + (k > .3 ? 0 : .3 * (1 - kin) * i); m.position.set(side * .38, yy + .02 * Math.abs(side), -.08 * Math.abs(side)); m.scale.set(sc, sc * (1 + .12 * pump), sc); m.visible = true; });
  it.gr.visible = true;
  late.push(c => { it.gr.rotation.y = Math.atan2(c.position.x - it.gr.position.x, c.position.z - it.gr.position.z); it.gr.updateMatrixWorld(true); });
  // heavy motion streaks above the arrows while slamming / pumping
  const sa = k < .3 ? 1 : .55 * Math.max(0, 1 - (k - .3) * 2); for (let i = -1; i <= 1; i++) { const x = p.x + i * .3 * S, y0 = p.y + drop + (.85 + .15 * hash(i + 3 + st)) * S;
    strokes.add([V(x, y0, p.z), V(x, y0 + (.25 + .2 * hash(i * 7 + st)) * S, p.z)], .02 * S, WH, sa); }
}

// ---------- 11) x-ray ----------
// R1: crisper x-ray: bones just under the bloom threshold (no fog halo) + a dark ink hull behind every bone.
// R2: bones are toon-shaded (2 steps from a fixed screen light + dark rim) so they read as round 3D bones, not flat blobs
const boneMat = new THREE.ShaderMaterial({ vertexShader: `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 vN; void main(){ vec3 n = normalize(vN); float l = dot(n, normalize(vec3(-.45, .6, .65))); float f = 1. - abs(n.z);
    vec3 c = l > .15 ? vec3(.96, 1.06, 1.1) : vec3(.42, .62, .78); c = mix(c, vec3(.1, .22, .38), smoothstep(.55, .9, f)); gl_FragColor = vec4(c, 1.); }`,
  transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
const boneInk = new THREE.MeshBasicMaterial({ color: '#02081a', side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, toneMapped: false });
const sockMat = new THREE.MeshBasicMaterial({ color: '#06142e', transparent: true, depthTest: false, depthWrite: false });
const ghostM = new THREE.ShaderMaterial({ uniforms: { uA: { value: 1 } },
  vertexShader: `#include <common>
    #include <skinning_pars_vertex>
    varying vec3 vN; varying vec3 vV;
    void main(){
      #include <beginnormal_vertex>
      #include <skinbase_vertex>
      #include <skinnormal_vertex>
      #include <defaultnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      #include <project_vertex>
      vN = normalize(transformedNormal); vV = normalize(-mvPosition.xyz); }`,
  fragmentShader: `uniform float uA; varying vec3 vN; varying vec3 vV;
    void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2); vec3 c = mix(vec3(.01,.05,.16), vec3(.3,.85,1.1), f);
      gl_FragColor = vec4(c, (.24 + .74 * pow(f, 1.5)) * uA); }`,
  transparent: true, depthWrite: false, toneMapped: false });
ghostM.userData.outline = true;                                  // ghost writes depth into the ink/DoF pre-pass (sharp), no ink lines
const xrCache = new Map(); let swapped = [];
function makeBones(target) {
  const root = target.root || target, rig = target.rig || {};
  const B = { groups: [], parts: [] };
  const grp = (par, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.fxBone = true; g.visible = false; (par || root).add(g); B.groups.push(g); return g; };
  const add = (g, geo, mat, p, s = [1, 1, 1], rot = [0, 0, 0], ax = [1, 0, 1]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.scale.set(...s); m.rotation.set(...rot); m.renderOrder = mat === sockMat ? 41 : 40; m.frustumCulled = false; m.userData.fxBone = true; m.userData.outline = true; m.userData.noOutline = true; m.castShadow = false;
    g.add(m); B.parts.push({ m, s: s.slice(), ax });
    if (mat === boneMat) { const ik = new THREE.Mesh(geo, boneInk); ik.position.copy(m.position); ik.rotation.copy(m.rotation); ik.renderOrder = 39; ik.frustumCulled = false;
      Object.assign(ik.userData, { fxBone: true, outline: true, noOutline: true }); ik.castShadow = false; g.add(ik);
      const si = s.map(v => v * 1.22 + .006); ik.scale.set(...si); B.parts.push({ m: ik, s: si, ax }); }
    return m; };
  const sph = new THREE.SphereGeometry(1, 18, 12), cap = new THREE.CapsuleGeometry(1, 1, 4, 10), tor = (arc) => new THREE.TorusGeometry(1, .09, 6, 24, arc), N0 = [0, 0, 0];
  // long bone along +Y from y to y+L, knobby ends
  const longBone = (g, L, r, x = 0, y = 0, z = 0) => { add(g, cap, boneMat, [x, y + L / 2, z], [r, Math.max(.01, L - 2 * r), r]); for (const e of [0, L]) for (const sx of [-1, 1]) add(g, sph, boneMat, [x + sx * r * .7, y + e, z], [r * 1.25, r * 1.25, r * 1.25], N0, [1, 1, 1]); };
  const hg = rig.head ? grp(rig.head) : grp(root, 0, 1.51, .02);                    // skull
  add(hg, sph, boneMat, [0, .06, -.01], [.27, .28, .27], N0, N0); add(hg, sph, boneMat, [0, -.14, .06], [.19, .12, .17], N0, N0);
  for (const sx of [-1, 1]) add(hg, sph, sockMat, [sx * .1, -.01, .23], [.075, .085, .04], N0, N0);
  add(hg, sph, sockMat, [0, -.12, .225], [.03, .035, .03], N0, N0);
  for (let i = -2; i <= 2; i++) add(hg, sph, sockMat, [i * .035, -.215, .2], [.012, .03, .012], N0, N0);
  const ug = rig.upper ? grp(rig.upper) : grp(root, 0, .58, 0);                    // spine, ribs, sternum, clavicles
  for (let i = 0; i < 9; i++) add(ug, sph, boneMat, [0, .04 + i * .085, -.05], [.038, .03, .036], N0, [1, 1, 1]);
  for (let i = 0; i < 4; i++) { const y = .3 + i * .085, r = .15 - Math.abs(i - 1.5) * .018; add(ug, tor(PI * 1.55), boneMat, [0, y, -.02], [r, r * .8, r * 1.3], [PI / 2 + .25, 0, PI * .5 + PI * .225]); }
  add(ug, cap, boneMat, [0, .45, .13], [.022, .18, .02], [.15, 0, 0]);
  for (const sx of [-1, 1]) add(ug, cap, boneMat, [sx * .1, .66, .03], [.018, .12, .018], [0, 0, sx * 1.45]);
  const pg = rig.hips ? grp(rig.hips) : grp(root, 0, .7, 0);                       // pelvis + legs
  add(pg, tor(PI * 1.3), boneMat, [0, -.04, 0], [.13, .1, .1], [PI / 2 - .3, 0, PI * .5 + PI * .35]);
  for (const sx of [-1, 1]) { add(pg, sph, boneMat, [sx * .1, -.02, 0], [.06, .07, .05]); const lg = grp(pg, sx * .105, 0, 0); longBone(lg, .29, .03, 0, -.33); longBone(lg, .28, .026, 0, -.64); add(lg, cap, boneMat, [0, -.67, .06], [.025, .08, .025], [PI / 2, 0, 0]); }
  if (rig.arms) rig.arms.forEach(A => { const ua = grp(A.up); longBone(ua, Math.min(.3, (A.lo && A.lo.position.length()) || .25), .024); const la = grp(A.lo); longBone(la, .22, .02); add(la, sph, boneMat, [0, .27, 0], [.04, .045, .025]); });
  else for (const sx of [-1, 1]) { const ag = grp(root, sx * .19, 1.0, 0); ag.rotation.z = sx * (PI - .25); longBone(ag, .25, .024); longBone(ag, .24, .02, 0, .26); }
  return B;
}
// R2: o.wipe 0..1 = scanline wipe from the top of the screen: bones appear above the bar only, body stays normal until 1
const xrCut = { value: -1 };   // pixel row (gl_FragCoord.y) below which x-ray bones are discarded (-1 = off)
boneMat.uniforms = { uCut: xrCut }; boneMat.fragmentShader = 'uniform float uCut;\n' + boneMat.fragmentShader.replace('void main(){', 'void main(){ if (gl_FragCoord.y < uCut) discard;');
[boneInk, sockMat].forEach(m => { m.onBeforeCompile = sh => { sh.uniforms.uCut = xrCut; sh.fragmentShader = 'uniform float uCut;\n' + sh.fragmentShader.replace('void main() {', 'void main() { if (gl_FragCoord.y < uCut) discard;'); }; m.customProgramCacheKey = () => 'xrcut'; });
const _rs = new THREE.Vector2();
function xray(target, k, o = {}) {
  if (o.wipe != null && o.wipe < 1) { const w = clamp(o.wipe); if (w <= 0) return; const root = target.root || target; let B = xrCache.get(root); if (!B) { B = makeBones(target); xrCache.set(root, B); }
    B.groups.forEach(g => g.visible = true); const th = 1 + .55 * (o.thick || 0); B.parts.forEach(({ m, s, ax }) => m.scale.set(s[0] * (ax[0] ? th : 1), s[1] * (ax[1] ? th : 1), s[2] * (ax[2] ? th : 1)));
    gu.fxXr.value = Math.max(gu.fxXr.value, o.screen ?? .6); gu.fxXrW.value = w;
    late.push(() => { const rt = core.renderer.getRenderTarget(), H = rt ? rt.height : core.renderer.getDrawingBufferSize(_rs).y; xrCut.value = (1 - w) * H; });   // bones only ABOVE the scan bar
    return; }
  const on = k >= .75 || (k > .25 && (o.t == null ? k >= .5 : Math.floor(o.t * 12) % 2 === 0)); if (!on) return;
  const root = target.root || target; let B = xrCache.get(root); if (!B) { B = makeBones(target); xrCache.set(root, B); }
  const th = 1 + .55 * (o.thick || 0);   // R2: thick gag less blobby
  B.groups.forEach(g => g.visible = true); B.parts.forEach(({ m, s, ax }) => m.scale.set(s[0] * (ax[0] ? th : 1), s[1] * (ax[1] ? th : 1), s[2] * (ax[2] ? th : 1)));
  root.traverse(m => { if (!m.isMesh || m.userData.fxBone) return; const mt = m.material; swapped.push([m, mt, m.visible, m.userData.noOutline]);
    if (Array.isArray(mt) || mt.transparent || mt.alphaTest > 0 || (mt.isMeshBasicMaterial && mt.map)) m.visible = false; else { m.material = ghostM; m.userData.noOutline = true; } });
  gu.fxXr.value = Math.max(gu.fxXr.value, o.screen ?? .6);
}

// ---------- 12) seasons ----------
const leafTex = (fill, vein) => tex(64, 64, (g, w, h) => { g.translate(w / 2, h / 2); g.beginPath(); g.moveTo(0, -28); g.bezierCurveTo(22, -16, 20, 14, 0, 28); g.bezierCurveTo(-20, 14, -22, -16, 0, -28); g.fillStyle = fill; g.fill(); g.lineWidth = 3.5; g.strokeStyle = '#2a140c'; g.stroke();
  g.beginPath(); g.moveTo(0, -22); g.lineTo(0, 24); g.lineWidth = 2; g.strokeStyle = vein; g.stroke(); });
const LEAF = ['#ff8a1f', '#e8451e', '#ffc229', '#c8361a'].map(c => new THREE.MeshToonMaterial({ map: leafTex(c, 'rgba(60,20,5,.7)'), gradientMap: grad, alphaTest: .5, side: THREE.DoubleSide }));
const PETAL = new THREE.MeshToonMaterial({ map: leafTex('#ffc2dc', 'rgba(200,80,130,.6)'), gradientMap: grad, alphaTest: .5, side: THREE.DoubleSide });
const leafGeo = new THREE.PlaneGeometry(1, 1);
const leafP = P_(60, (i) => { const m = new THREE.Mesh(leafGeo, LEAF[i % 4]); m.userData.noOutline = true; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.visible = false; scene.add(m); all.push(m); return m; });
const snowP = P_(160, () => spr(snowTex, '#ffffff', 3));
function seasonsParticles(kind, t, o = {}) {
  const C = P(o.center || [0, 2, -3]), S = o.size || [3, 2.5, .6], wind = o.wind ?? 1, sc = o.scale || 1;
  if (kind === 'snow') { const n = Math.min(160, o.count || 120); for (let i = 0; i < n; i++) { const s = snowP.get(); if (!s) break; const h = hash(i * 1.37), h2 = hash(i * 2.71), h3 = hash(i * 4.13), sp = .25 + .25 * h3, ph = (t * sp / S[1] + h) % 1;
      s.position.set(C.x + (h2 - .5) * S[0] + Math.sin(t * (.8 + h) + i) * .08 + wind * .15 * ph, C.y + S[1] / 2 - ph * S[1], C.z + (h3 - .5) * S[2]); const sz = (.025 + .03 * h2) * sc; s.scale.set(sz, sz, 1);
      s.material.opacity = sm(ph / .1) * (1 - sm((ph - .85) / .15)) * .95; s.visible = true; } return; }
  const n = Math.min(60, o.count || (kind === 'petals' ? 36 : 28));
  for (let i = 0; i < n; i++) { const m = leafP.get(); if (!m) break; const h = hash(i * 1.91), h2 = hash(i * 3.33), h3 = hash(i * 5.77), sp = .35 + .3 * h3, ph = (t * sp / S[1] + h) % 1;
    m.material = kind === 'petals' ? PETAL : LEAF[i % 4];
    m.position.set(C.x + (h2 - .5) * S[0] + Math.sin(t * (1.2 + h) * 1.3 + i) * .18 + wind * .4 * ph, C.y + S[1] / 2 - ph * S[1], C.z + (h3 - .5) * S[2]);
    m.rotation.set(Math.sin(t * (2 + 2 * h) + i) * .9, Math.sin(t * (1.3 + h2) + i * 2) * 1.1, t * (1 + 2 * h) + i); const sz = (kind === 'petals' ? .1 : .2 + .08 * h2) * sc * sm(ph / .06) * (1 - sm((ph - .9) / .1)); m.scale.set(sz * .75, sz, 1); m.visible = sz > .002; }
}

// ---------- 13) time-lapse clock ----------
const clock = (() => { const gr = new THREE.Group();
  const face = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, .12, 48), TM('#fbf6ea')); face.rotation.x = PI / 2; gr.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.02, .1, 10, 48), TM('#d8402f')); rim.position.z = .04; gr.add(rim);
  const ink = TM('#1b1424');
  for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2, big = i % 3 === 0; const tk = new THREE.Mesh(new THREE.BoxGeometry(big ? .07 : .04, big ? .2 : .12, .03), ink); tk.position.set(Math.sin(a) * .8, Math.cos(a) * .8, .075); tk.rotation.z = -a; tk.userData.noOutline = true; gr.add(tk); }
  const hand = (L, w) => { const p = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, L, .03), ink); m.position.y = L / 2 - .08; m.userData.noOutline = true; p.add(m); p.position.z = .1; gr.add(p); return p; };
  const hH = hand(.5, .09), mH = hand(.72, .055); hH.position.z = .095; mH.position.z = .11;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, .05, 16), TM('#d8402f')); cap.rotation.x = PI / 2; cap.position.z = .13; gr.add(cap);
  const smear = new THREE.Mesh(new THREE.CircleGeometry(.7, 32, 0, 1), new THREE.MeshBasicMaterial({ color: '#1b1424', transparent: true, opacity: .25, depthWrite: false })); smear.position.z = .105; smear.userData.outline = false; gr.add(smear);
  INK(gr, 1); return { gr, hH, mH, smear }; })();
function timeLapseClock(pos, t, o = {}) { const p = P(pos), sp = o.speed ?? 1.5, a = (t - (o.t0 || 0)) * sp * PI * 2, s = o.size || .32;
  clock.gr.position.copy(p); clock.gr.rotation.set(0, o.rotY || 0, 0); clock.gr.scale.setScalar(s);
  clock.mH.rotation.z = -a; clock.hH.rotation.z = -a / 12 - 1.2;
  const sw = Math.min(PI * 1.2, Math.abs(sp) * PI * 2 / 12);                      // smear = angle swept in 2.5 frames
  clock.smear.geometry.dispose(); clock.smear.geometry = new THREE.CircleGeometry(.7, 24, PI / 2 - a, Math.max(.01, sw)); clock.smear.material.opacity = Math.min(.35, sw * .25); clock.smear.visible = sw > .05;
  clock.gr.visible = true; }

// ---------- screen FX ----------
function speedLines(dir, t, strength = 1, o = {}) { if (strength <= .002) return; const u = gu;
  u.fxSL.value = Math.min(1.2, strength); u.fxSLSeed.value = Math.floor(t * 12); u.fxSLMode.value = o.mode === 'radial' ? 1 : 0; u.fxSLClear.value = o.clear ?? .22; u.fxSLDens.value = o.density || 1;
  if (o.color) { const c = lin(o.color); u.fxSLCol.value.set(c.r, c.g, c.b); } else u.fxSLCol.value.set(1, 1, 1);
  const c0 = o.center, scr = Array.isArray(c0) && c0.length === 2; if (scr) u.fxSLC.value.set(c0[0], c0[1]); else u.fxSLC.value.set(.5, .5);
  const asp = core.W / core.H;
  if (Array.isArray(dir)) u.fxSLDir.value.set(-dir[0], -dir[1]).normalize();
  if (!Array.isArray(dir) || (c0 && !scr)) {
    const cw = c0 && !scr ? P(c0) : null, dw = Array.isArray(dir) ? null : dir.clone().normalize();
    late.push(c => { const base = cw || _b.copy(c.position).add(V(0, 0, -5).applyQuaternion(c.quaternion));
      if (cw) { const q = toUv(cw, c); u.fxSLC.value.set(q[0], q[1]); }
      if (dw) { const q0 = toUv(base, c), q1 = toUv(base.clone().addScaledVector(dw, .3), c); const dx = (q1[0] - q0[0]) * asp, dy = q1[1] - q0[1]; if (Math.hypot(dx, dy) > 1e-5) u.fxSLDir.value.set(-dx, -dy).normalize(); } });
  }
}
function tunnelVision(k, o = {}) { gu.fxTun.value = clamp(k); gu.fxDesat.value = clamp(o.desat ?? Math.min(1, k * 1.15) * .9); }
function blackout(k) { gu.fxBlack.value = clamp(k); }

let reset = function () {
  for (const o of all) o.visible = false; for (const p of pools) p.reset();
  strokes.begin(); late.length = 0; late.push(() => strokes.end());
  for (const [m, mt, v, no] of swapped) { m.material = mt; m.visible = v; if (no === undefined) delete m.userData.noOutline; else m.userData.noOutline = no; } swapped = [];
  for (const B of xrCache.values()) B.groups.forEach(g => g.visible = false);
  gu.fxTun.value = gu.fxBlack.value = gu.fxDesat.value = gu.fxSL.value = gu.fxXr.value = 0; gu.fxXrW.value = 1; xrCut.value = -1;
}
const text = buildText(ctx), mg = buildMg(ctx), hud = getHud(core);
{ const r0 = reset; reset = function () { r0(); hud.clear(); }; }
reset();
return { text, mg, reset, contactShadow, dustPuff, shockLines, floorCracks, sweatDrops, heavyWater, plasterFall, speedLines, tunnelVision, blackout,
  horseSilhouette, weightArrows, xray, seasonsParticles, timeLapseClock };
}
