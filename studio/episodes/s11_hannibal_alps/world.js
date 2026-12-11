// Short S11 — "The General Who Brought Elephants Over the Alps" (Hannibal, 218 BC)
// REALISTIC WORLD (photo PBR, triplanar mountains, CC0 HDRI skies cross-faded per beat) + low-poly toon characters with ink lines.
// ONE CAMERA: a single spline flight across one continuous journey landscape. Every time comes from timeline.json words.
import * as core from '../../engine3d/core.js';
import { makeChar3D } from '../../engine3d/char3d.js';
import * as VFX from '../../engine3d/vfx.js';
import * as R from '../../engine3d/camrig.js';
import { loadPhoto } from '../../engine3d/phototex.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildSets, PZ, PY, RX, PASS, ROCK, BATTLE, WINTER } from './sets.js';

const { THREE, scene, cam, bloom, renderer, clamp, lerp, ease, V } = core;
const PI = Math.PI, TAU = PI * 2;
export const TL = window.TL;
export const OUTLINE = { thickness: 3.0, minAlpha: .65, fadeNear: 10, fadeFar: 120, thinFar: .7, depthK: .025, normalK: .18 };
const segOf = sb => { const [s, b = 'a'] = sb.split('.'); const g = TL.segments.find(x => x.scene === s && x.beat === b); if (!g) throw new Error('no segment ' + sb); return g; };
const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
const word = (sb, p, n = 1) => { const g = segOf(sb); let k = 0; for (const w of g.words) if (norm(w.w).startsWith(p) && ++k === n) return w.start; throw new Error(`word not found: ${sb} "${p}"`); };
const segStart = sb => segOf(sb).words[0].start;
const DUR = TL.duration;
const K = {
  two: word('hook.a', 'two'), general: word('hook.a', 'general'), sneak: word('hook.a', 'sneak'), elephants: word('hook.a', 'elephants'), alps: word('hook.a', 'alps'),
  his: segStart('set.a'), hannibal: word('set.a', 'hannibal'), attack: word('set.a', 'attack'), behind: word('set.a', 'behind'),
  rome: segStart('set.b'), sea: word('set.b', 'sea'), nobody: word('set.b', 'nobody'), mountains: word('set.b', 'mountains'),
  first: segStart('river.a'), rhone: word('river.a', 'rh'), eleph2: word('river.a', 'elephants'), refuse: word('river.a', 'refuse'), boats: word('river.a', 'boats'),
  so: segStart('river.b'), engineers: word('river.b', 'engineers'), rafts: word('river.b', 'rafts'), covered: word('river.b', 'covered'), dirt: word('river.b', 'dirt'), thought: word('river.b', 'thought'), land: word('river.b', 'land'),
  then: segStart('alps.a'), narrow: word('alps.a', 'narrow'), ice: word('alps.a', 'ice'), rockslides: word('alps.a', 'rockslides'), tribes: word('alps.a', 'tribes'), rolling: word('alps.a', 'rolling'), above: word('alps.a', 'above'),
  snow: segStart('alps.b'), men: word('alps.b', 'men'), slipped: word('alps.b', 'slipped'), cliffs: word('alps.b', 'cliffs'),
  when: segStart('rock.a'), giant: word('rock.a', 'giant'), blocked: word('rock.a', 'blocked'), legend: word('rock.a', 'legend'), heated: word('rock.a', 'heated'), fire: word('rock.a', 'fire'), poured: word('rock.a', 'poured'), vinegar: word('rock.a', 'vinegar'), cracked: word('rock.a', 'cracked'),
  after: segStart('top.a'), hann2: word('top.a', 'hannibal'), stood: word('top.a', 'stood'), showed: word('top.a', 'showed'), green: word('top.a', 'green'), italy: word('top.a', 'italy'),
  crossing: segStart('cost.a'), half: word('cost.a', 'half'), army: word('cost.a', 'army'),
  but: segStart('win.a'), worked: word('win.a', 'worked'), beat: word('win.a', 'beat'), romans: word('win.a', 'romans'), stayed: word('win.a', 'stayed'), fifteen: word('win.a', 'fifteen'),
  and: segStart('end.a'), eleph3: word('end.a', 'elephants'), died: word('end.a', 'died'), winter: word('end.a', 'winter'), legend2: word('end.a', 'legend'), one: word('end.a', 'one'), survived: word('end.a', 'survived'),
  rome2: segStart('end.b'), forgot: word('end.b', 'forgot'), sent: word('end.b', 'sent'),
};

// ================= assets: photo textures + HDRI skies =================
const PT = await loadPhoto(THREE, ['leafy_grass', 'rock_face', 'snow_02', 'gray_rocks', 'forrest_ground_01', 'brown_planks_07', 'dark_wooden_planks', 'stone_wall', 'aerial_grass_rock']);
const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js');
const HDRN = ['kloofendal_overcast_puresky', 'qwantani_sunrise_puresky', 'kloofendal_28d_misty_puresky', 'qwantani_night_puresky', 'sky_partly_cloudy_2k', 'qwantani_dusk_2_puresky'];
const HDR = await Promise.all(HDRN.map(n => new RGBELoader().loadAsync(`../assets/hdri/${n}.hdr`)));
const pm = new THREE.PMREMGenerator(renderer); HDR.forEach(h => h.mapping = THREE.EquirectangularReflectionMapping);
const ENV = HDR.map(h => pm.fromEquirectangular(h).texture);
// sky sphere that CROSS-FADES two HDRIs (no popping between beats)
const skyMat = new THREE.ShaderMaterial({ uniforms: { A: { value: HDR[0] }, B: { value: HDR[0] }, k: { value: 0 }, gain: { value: .6 }, rot: { value: 0 } }, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
  fragmentShader: `uniform sampler2D A, B; uniform float k, gain, rot; varying vec3 vD;
    vec2 eq(vec3 d){ float a = atan(d.z, d.x) + rot; return vec2(a / 6.2831853 + .5, asin(clamp(d.y, -1.0, 1.0)) / 3.1415927 + .5); }
    void main(){ vec3 d = normalize(vD); vec2 uv = eq(d); vec3 c = mix(texture2D(A, uv).rgb, texture2D(B, uv).rgb, k) * gain; gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 24), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; sky.userData.noOutline = true; scene.add(sky);
cam.far = 6000; cam.near = .15; cam.updateProjectionMatrix();

// ================= lights =================
const hemi = new THREE.HemisphereLight('#C8DCFF', '#6A5A48', .8); scene.add(hemi);
const sun = new THREE.DirectionalLight('#FFE8C8', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#B8C4D0', 600, 5200);
// mood table per beat: sky index, sun dir (azimuth, elevation), sun colour/intensity, hemi, exposure, fog, grade
const MOODS = [
  [0, { sky: 0, az: 2.2, el: .9, sc: '#DCE4EC', si: 1.6, hemi: 1.05, exp: 1.0, fog: '#AEB8C2', den: .0016, sat: 1.0, tint: [.97, 1.0, 1.04] }],     // overcast Alps
  [12.9, { sky: 1, az: 3.9, el: .26, sc: '#FFC890', si: 3.4, hemi: .8, exp: 1.04, fog: '#E8C8A8', den: .0011, sat: 1.08, tint: [1.06, 1.0, .93] }],  // sunrise Rhône
  [22.4, { sky: 2, az: 2.4, el: .55, sc: '#E8ECF0', si: 1.4, hemi: 1.0, exp: .98, fog: '#B8C0C8', den: .0022, sat: .94, tint: [.96, 1.0, 1.04] }],   // misty high Alps
  [32.8, { sky: 3, az: 2.0, el: .5, sc: '#7A90C8', si: .25, hemi: .08, exp: .9, fog: '#141A2A', den: .0022, sat: .9, tint: [.88, .95, 1.12] }],     // night (fire lights the scene)
  [39.0, { sky: 1, az: .9, el: .22, sc: '#FFB878', si: 3.8, hemi: .85, exp: 1.06, fog: '#F0C8A0', den: .0012, sat: 1.12, tint: [1.08, 1.0, .9] }],   // golden sunrise on the pass, Italy below
  [46.9, { sky: 4, az: 2.6, el: .85, sc: '#FFF2DC', si: 3.2, hemi: .9, exp: 1.04, fog: '#C4D4E8', den: .0009, sat: 1.08, tint: [1.02, 1.0, .97] }],  // bright Italy
  [52.2, { sky: 5, az: 4.2, el: .16, sc: '#FFB888', si: 2.0, hemi: .6, exp: .97, fog: '#AEB4C2', den: .0016, sat: .9, tint: [1.01, 1.0, 1.02] }],  // winter dusk
];
const SKYROT = [1.2, 2.4, .6, 0, .5, 1.2, 3.8];
function moodAt(t) { let i = 0; while (i < MOODS.length - 1 && t >= MOODS[i + 1][0]) i++; const a = MOODS[i][1], b = MOODS[Math.min(i + 1, MOODS.length - 1)][1], t1 = MOODS[Math.min(i + 1, MOODS.length - 1)][0];
  const k = i === MOODS.length - 1 ? 0 : ease(clamp((t - (t1 - .9)) / .9)); return { a, b, k }; }

// ================= sets + cast =================
const SETS = buildSets({ THREE, scene, core, PT });
SETS.world.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.userData.noOutline = true; for (const m of [].concat(o.material)) if (m) m.userData.noToon = true; } });
const H = SETS.H; const GY = (x, z) => H(x, z);
VFX.init(scene, cam);
const C3 = makeChar3D(THREE, core);
const ALL = [];
const add = c => { scene.add(c); ALL.push(c); return c; };
const HANNIBAL = add(C3.person({ name: 'hannibal', hat: 'helm', crest: '#C83A2A', shirt: '#5A2A5A', pants: '#4A3A2A', beard: true, hair: '#2A1E14', skin: '#C8946A', seed: 201, h: 1.8, medal: true }));
const HORSE = C3.horse({ col: '#3A2A20', saddle: '#6A2A5A', seed: 1 }); scene.add(HORSE);
const SOLD = Array.from({ length: 10 }, (_, i) => add(C3.person({ name: 's' + i, hat: i % 3 ? 'helm' : 'cap', hatCol: i % 3 ? '#A8803A' : '#6A5A44', crest: i % 4 === 0 ? '#E8DCC0' : null, shirt: ['#E8E0D0', '#C8B890', '#9A3A2A', '#D8C8A8'][i % 4], pants: '#5A4A3A', beard: i % 3 === 1, mustache: i % 4 === 2 ? 'big' : false, skin: ['#C8946A', '#E8B48A', '#A8704A', '#D8A07A'][i % 4], seed: 210 + i, h: 1.65 + (i % 3) * .07, belly: i % 5 === 1 ? .7 : 0 })));
const GAULS = Array.from({ length: 3 }, (_, i) => add(C3.person({ name: 'gaul' + i, hat: 'none', hair: ['#B8603A', '#D8A050', '#8A5A2A'][i], beard: true, mustache: 'big', shirt: ['#3A6A3A', '#6A3A2A', '#4A5A8A'][i], pants: '#7A5A3A', skin: '#F0C8A0', seed: 230 + i, h: 1.85, girth: 1.15 })));
const ROMANS = Array.from({ length: 5 }, (_, i) => add(C3.person({ name: 'rom' + i, hat: 'helm', hatCol: '#B8B0A0', crest: '#B82A22', shirt: '#A83A2A', pants: '#6A4A3A', skin: '#E8B48A', seed: 240 + i, h: 1.72 })));
const ELE = Array.from({ length: 9 }, (_, i) => { const e = C3.elephant({ s: .9 + (i % 3) * .06, seed: 300 + i, blanket: ['#6A2A5A', '#9A3A2A', '#2A4A6A'][i % 3], trim: '#C9A24A' }); e.userData.sc = .9 + (i % 3) * .06; scene.add(e); return e; });
const SURUS = ELE[0];
// mahouts riding the first 3 elephants
const MAHOUT = Array.from({ length: 3 }, (_, i) => add(C3.person({ name: 'mahout' + i, hat: 'none', hair: '#1A1410', shirt: '#E8DCC0', pants: '#C8B890', skin: '#8A5A3A', seed: 260 + i, h: 1.55 })));
// shields + spears for the hero soldiers (props in hands)
const shieldGeo = new THREE.CylinderGeometry(.42, .42, .06, 14); shieldGeo.rotateX(PI / 2);
SOLD.forEach((c, i) => { const sh = new THREE.Mesh(shieldGeo, new THREE.MeshStandardMaterial({ color: i % 2 ? '#B8893A' : '#7A2A2A', metalness: .4, roughness: .45 })); c.userData.rig.armL.wr.add(sh); sh.position.set(.05, -.15, .12); sh.castShadow = true;
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 2.4, 5), new THREE.MeshStandardMaterial({ color: '#6A4A30' })); c.userData.rig.armR.wr.add(sp); sp.position.set(0, -.1, .05); });
const amph = SETS.AMPH;

// ================= the marching army: 420 instanced low-poly soldiers (vertex colours, merged) =================
const LITE = (() => { const parts = [], col = (g, c) => { const cc = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const ad = (g, c, x, y, z, rx = 0, rz = 0) => { g = g.toNonIndexed(); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); g.deleteAttribute('uv'); parts.push(col(g, c)); };
  for (const x of [-.1, .1]) ad(new THREE.CylinderGeometry(.07, .06, .75, 5), '#4A3A2A', x, .38, 0);
  ad(new THREE.CylinderGeometry(.2, .26, .75, 7), '#E0D6C4', 0, 1.1, 0); ad(new THREE.IcosahedronGeometry(.2, 1), '#D8A07A', 0, 1.65, 0);
  ad(new THREE.SphereGeometry(.22, 8, 4, 0, TAU, 0, PI / 2), '#A8803A', 0, 1.7, 0); ad(new THREE.CylinderGeometry(.34, .34, .05, 10), '#8A2A2A', -.26, 1.05, .1, 0, PI / 2);
  ad(new THREE.CylinderGeometry(.018, .018, 2.3, 4), '#6A4A30', .25, 1.4, .05); ad(new THREE.ConeGeometry(.04, .16, 4), '#C8C0B0', .25, 2.6, .05);
  return mergeGeometries(parts); })();
const ARMY_N = 420;
const ARMY = new THREE.InstancedMesh(LITE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), ARMY_N); ARMY.castShadow = true; ARMY.receiveShadow = true; ARMY.frustumCulled = false; ARMY.userData.noOutline = false; scene.add(ARMY);
{ const c = new THREE.Color(); for (let i = 0; i < ARMY_N; i++) { c.setHSL(.07 + (i % 7) * .01, .15, .75 + (i % 5) * .05); ARMY.setColorAt(i, c); } ARMY.instanceColor.needsUpdate = true; }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
function army(t, mode, n = ARMY_N) {
  for (let i = 0; i < ARMY_N; i++) { let x, z, yaw = PI / 2, show = i < n, y;
    const lane = (i % 3) - 1, row = Math.floor(i / 3), bob = .05 * Math.abs(Math.sin(t * 6 + i));
    if (mode === 'path') { x = 30 - row * 1.6 + t * .9 - 22 + ((i * 7) % 3) * .2; z = PZ(x) + lane * 1.2; y = GY(x, z); if (x > 34 && x < 40) show = false; }
    else if (mode === 'bank') { x = -232 - (row % 14) * 1.7 - Math.floor(row / 14) * 0; z = -25 + Math.floor(row / 14) * 1.5 + lane * .5; y = GY(x, z); yaw = PI / 2 + .1; }
    else if (mode === 'camp') { const a = i * 2.39996, r = 5 + Math.sqrt(i) * 1.1; x = ROCK[0] - 14 + Math.cos(a) * r * .5; z = PZ(x) + Math.sin(a) * 2.2; y = GY(x, z) - .35; yaw = a; show = i < 120; }
    else if (mode === 'descent') { x = 262 - row * 1.5; z = PZ(x) + lane * 1.2; y = GY(x, z); }
    else if (mode === 'pass') { x = PASS[0] - 6 - row * 1.5; z = PZ(x) + lane * 1.2; y = GY(x, z); }
    else if (mode === 'battle') { x = BATTLE[0] - 56 + (i % 30) * 1.6; z = BATTLE[2] - 12 + Math.floor(i / 30) * 1.8; y = GY(x, z); yaw = PI / 2 + .15 * Math.sin(i); }
    else show = false;
    if (!show) { _m.makeScale(0, 0, 0); ARMY.setMatrixAt(i, _m); continue; }
    _q.setFromEuler(new THREE.Euler(0, yaw, 0)); _m.compose(_p.set(x, y + bob, z), _q, _s); ARMY.setMatrixAt(i, _m); }
  ARMY.instanceMatrix.needsUpdate = true;
}

// ================= state helpers =================
const act = (c, t, spec) => { c.visible = true; C3.act(c, t, { talk: null, ...spec }); };
function hideAll() { for (const c of ALL) { c.visible = false; c.position.set(0, -50, 0); } ELE.forEach(e => { e.visible = false; }); HORSE.visible = false; amph.visible = false; }
const P = (x, dy = 0, dz = 0) => [x, PY(x) + dy, PZ(x) + dz];
const G = (x, dy, z) => [x, GY(x, z) + dy, z];
const onPath = (x, dz = 0) => V(x, GY(x, PZ(x) + dz), PZ(x) + dz);
function rider(c, h, t, spec) { h.updateMatrixWorld(true); const p = h.localToWorld(V(0, 1.72, -.05)); c.position.set(p.x, 0, p.z); act(c, t, { legs: 'wide', ...spec, y: p.y - .85, face: h.rotation.y }); }

// ================= labels / FX =================
const L = (t0, p, text, o = {}) => VFX.label(t0, p, text, { ss: 10, size: 1.0, dur: 1.3, color: '#FFE14A', ...o });
L(K.two - .1, V(...P(10, 9, -2)), '218 BC', { size: 1.3, dur: 2.2, color: '#FFFFFF' });
L(K.hannibal, V(...P(34, 4.2, 0)), 'HANNIBAL', { size: 1.1, dur: 1.6 });
L(K.sea - .3, V(60, 2, 640), 'ROME RULES THE SEA', { size: 1.3, dur: 1.6, color: '#FFFFFF' });
L(K.rhone - .1, V(-175, 8, 0), 'RHÔNE', { size: 1.2, dur: 1.2, color: '#FFFFFF' });
L(K.refuse, V(-218, 4.6, -12), 'NOPE!', { size: .9, dur: 1.0, color: '#FF7A3A', tilt: -.08 });
L(K.dirt - .1, V(-187, 5, -6), 'FAKE GROUND', { size: 1.0, dur: 1.6 });
L(K.alps - .05 + (K.then - K.alps) + .6, V(...P(-30, 18, -10)), 'THE ALPS', { size: 1.3, dur: 1.4, color: '#FFFFFF' });
L(K.vinegar - .05, V(...P(35, 3.6, 1.5)), 'VINEGAR', { size: .9, dur: 1.0 });
L(K.cracked, V(...P(36, 5.2, 0)), 'CRACK!', { size: 1.2, dur: .8, color: '#FF9A3A', tilt: .1 });
L(K.italy - .2, V(330, 40, 0), 'ITALY', { size: 1.5, dur: 1.6, color: '#FFFFFF' });
L(K.half - .1, V(...P(246, 6, 0)), '−HALF THE ARMY', { size: 1.0, dur: 1.4, color: '#FF7A6A' });
L(K.fifteen - .1, V(BATTLE[0] + 20, 9, BATTLE[2] - 20), '15 YEARS IN ITALY', { size: 1.0, dur: 1.6 });
L(K.one, V(WINTER[0] + 1, 5.5, WINTER[2]), '1 SURVIVOR', { size: 1.0, dur: 1.4 });
VFX.ambient('snow', new THREE.Box3(V(-40, 0, -30), V(70, 190, 30)), { n: 1400, t0: K.snow - .6, t1: K.when - .3 });
VFX.ambient('snow', new THREE.Box3(V(WINTER[0] - 40, 0, WINTER[2] - 40), V(WINTER[0] + 40, 30, WINTER[2] + 40)), { n: 1200, t0: K.and - .3, t1: DUR });
VFX.ambient('embers', new THREE.Box3(V(ROCK[0] - 5, PY(ROCK[0]), PZ(ROCK[0])), V(ROCK[0] - 2, PY(ROCK[0]) + 6, PZ(ROCK[0]) + 4)), { n: 90, t0: K.when - .2, t1: K.after + .5 });
VFX.cartoonSmoke(K.cracked + .02, V(...P(36, 2.5, 1)), { n: 8, size: .4, spread: 2.5, dur: .3, life: 1.0, fill: '#C8C0B0', shade: '#8A847C' });
VFX.steamPuffs(K.vinegar, K.cracked, V(...P(36, 2.6, 1.8)), { mode: 'head', width: 1.2, size: .45, period: .2, life: 1.2, fill: '#F0F0F0', shade: '#B8BCC4' });
SETS.VILL.forEach((p, i) => { if (i % 3 === 0) VFX.steamPuffs(0, DUR, p, { mode: 'head', width: .5, size: .6, period: .6, life: 2.4, fill: '#E0DCD6', shade: '#A8A29C' }); });
for (let k = 0; k < 4; k++) VFX.cartoonSmoke(K.rolling + .3 + k * .35, V(-5 + k * 3, PY(-5) + 2, PZ(-5) + 2), { n: 5, size: .35, spread: 2, dur: .25, life: .8, fill: '#B8B0A0', shade: '#8A847C' });

// ================= ONE CAMERA =================
function camPath(keys) {
  const Pc = new THREE.CatmullRomCurve3(keys.map(k => V(...k[1])), false, 'centripetal'), Lk = new THREE.CatmullRomCurve3(keys.map(k => V(...k[2])), false, 'centripetal'), n = keys.length - 1;
  return t => { let i = 0; while (i < n - 1 && t >= keys[i + 1][0]) i++; let u = clamp((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    const smu = u * u * (3 - 2 * u); u = i === 0 ? 2 * u * u - u * u * u : i === n - 1 ? u + u * u - u * u * u : lerp(u, smu, .35);
    const f = (i + u) / n; return { p: Pc.getPoint(f), l: Lk.getPoint(f), fov: lerp(keys[i][3], keys[i + 1][3], u) }; };
}
const CAM = camPath([
  [0, P(18, 2.4, 3.6), P(14, 2.6, 0), 40],
  [K.elephants, P(26, 7, 30), P(-6, 12, -16), 50],
  [K.alps + .5, P(31, 5, 9), P(34, 2.4, 0), 46],
  [K.hannibal, P(37.5, 3.0, 3.6), P(34, 2.7, 0), 38],
  [K.behind, P(41, 9, 13), P(33, 2.4, 0), 46],
  [(K.behind + K.sea) / 2, P(44, 45, 35), [38, 5, 160], 50],
  [K.sea, [40, 135, 60], [40, 0, 640], 50],
  [K.mountains - .4, [-20, 150, 60], [-150, 40, 200], 52],
  [K.first + .15, [-100, 90, 38], [-175, 0, 0], 50],
  [K.rhone + .6, [-185, 22, 18], [-205, 0, -6], 50],
  [K.refuse, G(-208, 3.0, -21), G(-217, 1.8, -11), 44],
  [K.boats, G(-207.5, 3.2, -20), G(-217, 1.8, -10.5), 42],
  [K.rafts, [-189, 9, 22], [-196, 1, -6], 50],
  [K.thought, [-179, 3.4, 6], [-185.5, 2.4, -6], 42],
  [K.then + .2, [-125, 35, 30], [-120, 15, -10], 50],
  [K.narrow + .4, P(-44, 6, 15), P(-10, 7, 2), 46],
  [K.rockslides, P(-14, 2.2, 5), P(-6, 10, -14), 54],
  [K.above, P(-10, 2.4, 6), [-4, PY(-4) + 13, PZ(-4) - 15], 54],
  [K.snow, P(2, 3, 9), P(10, 1.6, 0), 48],
  [K.slipped, P(14, 1, 24), P(12, 1, 5), 50],
  [K.when, P(25, 3.2, 9.5), P(35, 2.3, 0), 46],
  [K.fire, P(27.5, 2.3, 9), P(32.6, 1.3, 2.5), 42],
  [K.vinegar, P(31, 2.7, 10.5), P(35.2, 2.0, 3.5), 44],
  [K.cracked + .2, P(28.5, 3.4, 9.5), P(36, 2.4, 0), 50],
  [K.after + .2, [62, 105, 28], P(84, 2, 0), 52],
  [K.hann2 + .5, P(79.5, 2.8, 5), P(84, 2.6, 0), 40],
  [K.showed, P(78.5, 3.4, 1.8), [180, 52, 12], 50],
  [K.italy, [200, 70, 12], [430, 0, 0], 54],
  [K.half, [205, 45, 40], P(252, 0, 0), 48],
  [K.worked, G(360, 35, 40), G(430, 0, -10), 52],
  [K.romans + .5, G(442, 4.5, 14), G(433, 2, -8), 48],
  [K.stayed, G(445, 24, 36), G(458, 2, -20), 54],
  [K.eleph3, G(552, 4.4, 44), G(558, 1.6, 30), 48],
  [K.one, G(567, 3.4, 39), G(561.5, 2.8, 30), 40],
  [K.forgot, G(590, 34, 64), G(520, 4, 0), 52],
  [DUR, G(660, 150, 130), [60, 130, 0], 52],
]);

// ================= the one shot =================
let LOOK = V(0, 0, 0);
const LOOKS_T = MOODS;
const shots = [{ start: 0, cut: true, fx: 'exteriorDay', name: 'one', fn: (T, t) => {
  hideAll(); SETS.update(t);
  // mood: HDRI cross-fade, sun, hemi, fog, grade
  const { a, b, k } = moodAt(t), m = (x, y) => lerp(x, y, k);
  skyMat.uniforms.A.value = HDR[a.sky]; skyMat.uniforms.B.value = HDR[b.sky]; skyMat.uniforms.k.value = k; skyMat.uniforms.rot.value = m(SKYROT[a.sky], SKYROT[b.sky]); skyMat.uniforms.gain.value = m(a.sky === 3 ? .22 : .6, b.sky === 3 ? .22 : .6);
  scene.environment = ENV[k < .5 ? a.sky : b.sky]; scene.environmentIntensity = m(a.sky === 3 ? .12 : .75, b.sky === 3 ? .12 : .75);
  const c = (() => { const acc = { p: V(0, 0, 0), l: V(0, 0, 0), fov: 0 }; let ws = 0; for (let j = -6; j <= 6; j++) { const dt = j * .075, w = Math.exp(-(dt * dt) / (2 * .22 * .22)), s = CAM(clamp(t + dt, 0, DUR)); acc.p.addScaledVector(s.p, w); acc.l.addScaledVector(s.l, w); acc.fov += s.fov * w; ws += w; } acc.p.multiplyScalar(1 / ws); acc.l.multiplyScalar(1 / ws); acc.fov /= ws; return acc; })();
  LOOK.copy(c.l);
  R.run(cam, () => R.state(c.p.toArray(), c.l.toArray(), c.fov), t, R.handheld(t + 3.1, R.DEFAULTS.handheld.amp * .5));
  const az = m(a.az, b.az), el = m(a.el, b.el), dist = cam.position.distanceTo(LOOK), half = clamp(dist * .8, 14, 160);
  sun.position.copy(LOOK).add(V(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(260)); sun.target.position.copy(LOOK); sun.target.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 700 }); sun.shadow.camera.updateProjectionMatrix();
  sun.color.set(a.sc).lerp(new THREE.Color(b.sc), k); sun.intensity = m(a.si, b.si); hemi.intensity = m(a.hemi, b.hemi);
  const u = core.grade.uniforms; renderer.toneMappingExposure = m(a.exp, b.exp); u.contrast.value = 1.06; u.sat.value = m(a.sat, b.sat); u.lift.value = 0; u.vignette.value = .2; u.tint.value.set(...a.tint.map((v, j) => m(v, b.tint[j]))); bloom.strength = .22; bloom.threshold = .9;
  const fogc = new THREE.Color(a.fog).lerp(new THREE.Color(b.fog), k); scene.fog.color.copy(fogc);
  // winter: snow line drops to the plains
  SETS.TU.snowLine.value = t > K.and - .4 ? lerp(120, -12, ease(clamp((t - K.and + .4) / 1.2))) : (t > K.snow - .5 && t < K.after ? 66 : t > K.snow ? 82 : 120);
  world(t);
  VFX.update(t, null);
  return { focus: clamp(dist, 3, 80), fx: { fog: { color: '#' + fogc.getHexString(), density: m(a.den, b.den) * (dist > 60 ? .6 : 1), start: 30, max: .5, skyFog: .0, sunColor: '#3A2A1A', sunPow: 8 }, dof: { farK: dist > 40 ? .04 : .25, nearK: 1.0, maxBlur: dist > 40 ? 3 : 8 } } };
} }];

// ================= what happens where (pure functions of t) =================
const near = (t, a, b) => t > a - .8 && t < b + .8;
function world(t) {
  const night = t > K.when - .3 && t < K.after + .3;
  SETS.fireLight.intensity = night ? (60 + 12 * Math.sin(t * 17) + 8 * Math.sin(t * 29)) * ease(clamp((t - K.when + .3) / 1.4)) * (1 - ease(clamp((t - K.after + .5) / .8))) : 0; SETS.FIRE.visible = night || t > K.after;
  SETS.FLAMES.forEach((f, i) => { const fl = 1 + .25 * Math.sin(t * 13 + i * 2) + .15 * Math.sin(t * 23 + i); f.scale.set(.7, night ? fl * .75 : .01, .7); f.material.blending = THREE.AdditiveBlending; f.material.opacity = .75; f.rotation.y = t * (1 + i * .3); f.visible = night; });
  // rock + crack
  const cr = t > K.cracked; SETS.crack.visible = t > K.vinegar + .3 && !cr; SETS.halves.forEach((h, i) => { const sdir = i ? 1 : -1, u = ease(clamp((t - K.cracked) / .5)); h.position.x = sdir * (1.0 + u * 1.6); h.rotation.z = sdir * u * .35; });
  SETS.ROCKG.visible = t > K.when - 2;
  // boulders roll off the north wall across the path and over the cliff
  SETS.BOULDERS.forEach((b, i) => { const t0 = K.rolling + .2 + i * .35, u = clamp((t - t0) / 1.6); const x = -6 + i * 3.2; const z0 = PZ(x) - 15, z1 = PZ(x) + 30; const z = lerp(z0, z1, u); const y = u <= 0 ? GY(x, z0) + 1.2 : GY(x, z) + 1.2 + (u > .45 ? -(u - .45) * 30 : 0);
    b.position.set(x, Math.max(y, -40), z); b.rotation.set(u * 12, 0, u * 7); b.visible = t > t0 - 1 && t < K.snow + .5; });
  // rafts crossing the Rhône (with elephants + polers)
  SETS.RAFTS.forEach((r, i) => { const u = clamp((t - K.so + .6 - i * .5) / 14); const x = lerp(-206 + i * 2, -142, u), z = -6 + i * 15; r.position.set(x, -.35 + .06 * Math.sin(t * 1.7 + i), z); r.rotation.set(.012 * Math.sin(t * 1.3 + i), .05 * Math.sin(t * .4 + i), .015 * Math.sin(t * 1.9 + i)); });
  army(t, t < K.rome - .5 ? 'path' : t < K.first ? 'none' : t < K.then + .4 ? 'bank' : t < K.when - .3 ? 'path' : t < K.after + .2 ? 'camp' : t < K.crossing - .3 ? 'pass' : t < K.worked ? 'descent' : t < K.and - .4 ? 'battle' : 'none', t > K.crossing - .2 && t < K.worked ? 210 : ARMY_N);
  cast(t);
}
function cast(t) {
  // --- column on the Alpine ledge (hook + alps beats): elephants with mahouts, Hannibal on horseback at the head
  const alpsA = t < K.rome + .6, alpsB = near(t, K.then + .6, K.cliffs + .3);
  if (alpsA || alpsB) {
    ELE.slice(0, 6).forEach((e, i) => { const x = 14 - i * 9 + (t - (alpsA ? 0 : K.then)) * .9; const p = onPath(x, i % 2 ? .6 : -.6); e.position.copy(p); C3.elephantAct(e, t, { march: { cadence: .9 }, face: PI / 2 + Math.atan2(PZ(x + 1) - PZ(x), 1) * -1, y: p.y, trunk: alpsB && t > K.snow ? 'curl' : 'sway', expr: alpsB && t > K.snow ? 'scared' : 'neutral' }); e.visible = true;
      if (i < 3) { const mh = MAHOUT[i]; e.updateMatrixWorld(true); const q = e.localToWorld(V(0, 3.05 * e.userData.sc, .7)); mh.position.set(q.x, 0, q.z); act(mh, t, { pose: 'hold', legs: 'wide', expr: alpsB ? 'worried' : 'neutral', y: q.y - .8, face: e.rotation.y }); } });
    const hx = alpsA ? 34 + t * .15 : 30 + (t - K.then) * .9; const hp = onPath(hx, 0); HORSE.position.copy(hp); HORSE.visible = true; C3.horseAct(HORSE, t, { march: { cadence: 1.2 }, face: PI / 2, y: hp.y });
    rider(HANNIBAL, HORSE, t, { pose: [[0, 'hold'], [K.attack - .2, 'point'], [K.behind + .4, 'hold']], expr: [[0, 'determined'], [K.hannibal, 'smug']], look: alpsA ? cam.position : null });
    if (alpsB) { // Gauls on the wall top pushing boulders, soldiers ducking, one slipping off the cliff at "slipped"
      GAULS.forEach((g, i) => { const x = -7 + i * 3.4, z = PZ(x) - 15.5; g.position.set(x, 0, z); act(g, t, { pose: [[0, 'idle'], [K.rolling - .2, 'reach'], [K.above, 'cheer']], expr: [[0, 'smug'], [K.rolling, 'laugh']], y: GY(x, z), face: 0, legs: 'wide' }); });
      SOLD.slice(0, 6).forEach((c, i) => { const x = -10 + i * 2.6, p = onPath(x, (i % 2 ? .9 : -.9)); c.position.set(p.x, 0, p.z); act(c, t, { pose: t > K.rolling ? 'cover' : 'idle', expr: t > K.rolling ? 'scared' : 'determined', y: p.y, face: PI / 2, march: t < K.rolling ? { cadence: 1.8 } : null }); });
      const sl = SOLD[6], u = clamp((t - K.slipped) / 1.1), x = 12, z = PZ(x) + 3 + u * 10; sl.position.set(x, 0, z); act(sl, t, { pose: u > 0 ? 'flail' : 'hold', expr: u > 0 ? 'shocked' : 'worried', y: u > 0 ? GY(x, PZ(x) + 2) - u * u * 30 : GY(x, PZ(x) + 2), face: PI / 2 + u * 2 }); sl.rotation.z = u * 1.2;
    }
  }
  // --- Rhône: elephant refusing a boat on the west bank; rafts with elephants + polers; army waiting on the bank
  if (near(t, K.first, K.then + .3)) {
    const e0 = ELE[6]; e0.position.set(-218, GY(-218, -12), -12); C3.elephantAct(e0, t, { face: PI / 2 + .6, trunk: t > K.refuse ? 'up' : 'sway', expr: t > K.refuse ? 'scared' : 'neutral', y: GY(-218, -12) }); e0.visible = true; e0.rotation.z = t > K.refuse && t < K.so ? .05 * Math.sin(t * 9) : 0;
    const eng = SOLD[0]; eng.position.set(-214.5, 0, -9); act(eng, t, { pose: [[0, 'point'], [K.refuse + .2, 'shrug']], expr: [[0, 'determined'], [K.refuse + .2, 'confused']], y: GY(-214.5, -9), face: -2.2 });
    SETS.RAFTS.forEach((r, i) => { r.updateMatrixWorld(true); const e = ELE[7 + (i % 2)]; if (i < 2) { const q = r.localToWorld(V(0, .6, 0)); e.position.copy(q); C3.elephantAct(e, t, { face: PI / 2, trunk: t > K.thought ? 'up' : 'sway', expr: t > K.thought ? 'happy' : 'neutral', y: q.y }); e.visible = true; }
      const pl = SOLD[1 + i]; const q2 = r.localToWorld(V(-4.2, .6, 4.6)); pl.position.set(q2.x, 0, q2.z); act(pl, t, { pose: 'reach', expr: 'grit', y: q2.y, face: PI / 2, lean: { deg: 15, t0: 0, dur: .1 } }); });
    const sh = SOLD[4]; sh.position.set(-196, 0, -3.5); act(sh, t, { pose: [[0, 'hips'], [K.thought, 'think']], expr: [[0, 'proud'], [K.thought, 'smug']], y: -.2, face: 1.4 }); sh.visible = t > K.rafts - .5;
    HANNIBAL.position.set(-226, 0, 2); act(HANNIBAL, t, { pose: 'hips', expr: 'determined', y: GY(-226, 2), face: PI / 2 });
  }
  // --- night at the rock: soldiers heat the rock, pour vinegar, cheer at the crack; army camped
  if (near(t, K.when, K.after - .2)) {
    const r0 = ROCK[0]; [[SOLD[0], r0 - 4.6, 2.4, 'hold', 1.2], [SOLD[1], r0 - 3.4, 4.4, 'carry', PI * .85], [SOLD[2], r0 - 5.2, -.6, 'think', 1.6], [SOLD[3], r0 - .6, 4.3, 'reach', PI]].forEach(([c, x, dz, pose, f], i) => { const p = onPath(x, dz); c.position.set(p.x, 0, p.z);
      act(c, t, { pose: i === 3 ? [[0, 'idle'], [K.poured - .1, 'reach'], [K.cracked, 'cheer']] : [[0, pose], [K.cracked, 'cheer']], expr: [[0, 'determined'], [K.cracked, 'excited']], y: p.y, face: f, hop: K.cracked + i * .08 }); });
    const ap = onPath(r0 - .6, 3.5); amph.position.set(ap.x, ap.y + .9 + (t > K.poured ? .1 : 0), ap.z); amph.rotation.set(0, 0, t > K.poured ? -1.6 * ease(clamp((t - K.poured) / .3)) : 0); amph.visible = t > K.poured - .5;
    ELE.slice(0, 2).forEach((e, i) => { const x = ROCK[0] - 12 - i * 6; const p = onPath(x, 0); e.position.copy(p); C3.elephantAct(e, t, { face: PI / 2, trunk: 'down', expr: 'sad', y: p.y, flap: .3 }); e.visible = true; });
  }
  // --- dawn on the pass: Hannibal shows Italy
  if (near(t, K.after, K.worked)) {
    const hp = onPath(PASS[0], 0); HORSE.position.copy(hp); HORSE.visible = true; C3.horseAct(HORSE, t, { face: PI / 2 + .25, y: hp.y });
    rider(HANNIBAL, HORSE, t, { pose: [[0, 'hold'], [K.showed - .3, 'point']], expr: [[0, 'determined'], [K.green, 'proud']], look: V(400, 20, 0) });
    SOLD.slice(0, 5).forEach((c, i) => { const p = onPath(PASS[0] - 3 - i * 1.4, (i % 2 ? 1.1 : -1.1)); c.position.set(p.x, 0, p.z); act(c, t, { pose: [[0, 'cover'], [K.green, i % 2 ? 'cheer' : 'pointL']], expr: [[0, 'exhausted'], [K.green, 'excited']], y: p.y, face: PI / 2 + (i - 2) * .2, hop: K.green + i * .1 }); });
    ELE.slice(0, 3).forEach((e, i) => { const p = onPath(PASS[0] - 10 - i * 7, 0); e.position.copy(p); C3.elephantAct(e, t, { face: PI / 2, trunk: t > K.green ? 'up' : 'sway', expr: t > K.green ? 'happy' : 'sad', y: p.y }); e.visible = true; });
  }
  // --- Italy: Romans flee, Carthaginians cheer
  if (near(t, K.worked, K.and - .4)) {
    ROMANS.forEach((c, i) => { const x0 = BATTLE[0] + 6 + i * 1.6, z0 = BATTLE[2] - 2 + (i % 2) * 2; const u = clamp((t - K.beat) / 3); const x = x0 + u * 26; c.position.set(x, 0, z0 - u * 4); act(c, t, { pose: 'flail', expr: 'scared', y: GY(x, z0), face: PI / 2 + .2, march: { cadence: 3 } }); });
    SOLD.slice(0, 5).forEach((c, i) => { const x = BATTLE[0] - 2 + i * 1.8, z = BATTLE[2] + 3 + (i % 2) * 1.5; c.position.set(x, 0, z); act(c, t, { pose: i % 2 ? 'cheer' : 'pointUp', expr: 'laugh', y: GY(x, z), face: PI / 2 + (i - 2) * .25, hop: K.beat + i * .12 }); });
    ELE.slice(0, 2).forEach((e, i) => { const x = BATTLE[0] - 8 - i * 7, z = BATTLE[2] + 8; e.position.set(x, 0, z); C3.elephantAct(e, t, { face: PI / 2, trunk: 'up', expr: 'happy', y: GY(x, z) }); e.visible = true; });
    const hx = BATTLE[0] - 4, hz = BATTLE[2] + 9; HORSE.position.set(hx, GY(hx, hz), hz); HORSE.visible = true; C3.horseAct(HORSE, t, { face: PI / 2, y: GY(hx, hz) }); rider(HANNIBAL, HORSE, t, { pose: 'cheer', expr: 'laugh' });
  }
  // --- winter: the elephants lie in the snow; one (Surus) still stands
  if (t > K.and - .9) {
    ELE.slice(1, 6).forEach((e, i) => { const x = WINTER[0] - 12 + i * 5.5, z = WINTER[2] - 4 + (i % 2) * 6; e.position.set(x, 0, z); C3.elephantAct(e, t, { face: PI / 2 + i * .9, trunk: 'down', expr: 'sad', y: GY(x, z) - .35, flap: 0 }); e.rotation.z = .025 * Math.sin(t * 38 + i); e.visible = true; });
    const x = WINTER[0] + 1.5, z = WINTER[2]; SURUS.position.set(x, 0, z); C3.elephantAct(SURUS, t, { face: .6, trunk: t > K.one ? 'up' : 'sway', expr: t > K.one ? 'happy' : 'sad', y: GY(x, z) }); SURUS.visible = true;
  }
}

export const SHOTS = shots;
export function neededCards() { return []; }
window.SHOTLIST = shots.map(s => ({ start: 0, cut: true, name: s.name }));
export async function setupPost(core) {
  const { GTAOPass } = await import('three/addons/postprocessing/GTAOPass.js');
  const ao = new GTAOPass(core.scene, core.cam, 1080, 1920); ao.output = GTAOPass.OUTPUT.Default; ao.blendIntensity = .75;
  ao.updateGtaoMaterial({ radius: .9, distanceExponent: 1.4, thickness: 1.5, scale: 1.0, samples: 12, distanceFallOff: 1, screenSpaceRadius: false });
  ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
  core.composer.insertPass(ao, 1);
}
