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
  but: segStart('win.a'), worked: word('win.a', 'worked'), beat: word('win.a', 'beat'), romans: word('win.a', 'romans'), stayed: word('win.a', 'stayed'), again1: word('win.a', 'again'), again2: word('win.a', 'again', 2), fifteen: word('win.a', 'fifteen'),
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
const MOODS = [   // [start, mood, fade-in seconds before start]
  [0, { sky: 4, az: 2.3, el: .75, sc: '#FFF0DC', si: 2.9, hemi: .95, exp: 1.02, fog: '#B8CCE0', den: .0012, sat: 1.06, tint: [1.0, 1.0, 1.0] }, 0],      // crisp blue-sky Alps
  [13.6, { sky: 1, az: 5.3, el: .32, sc: '#FFC890', si: 2.6, hemi: .7, exp: .72, fog: '#E0C8B0', den: .0010, sat: 1.08, tint: [1.05, 1.0, .94] }, 1.6], // sunrise Rhône (sun to the side)
  [23.4, { sky: 4, az: 2.3, el: .6, sc: '#FFF0DC', si: 2.6, hemi: .95, exp: 1.0, fog: '#B8C8DA', den: .0014, sat: 1.02, tint: [1.0, 1.0, 1.01] }, 1.4],   // high Alps
  [29.6, { sky: 2, az: 2.4, el: .5, sc: '#E8ECF0', si: 1.4, hemi: 1.0, exp: .98, fog: '#B8C0C8', den: .0024, sat: .94, tint: [.97, 1.0, 1.03] }, 1.4],   // snow squall
  [34.6, { sky: 3, az: 2.0, el: .5, sc: '#8AA0D8', si: .4, hemi: .22, exp: 1.0, fog: '#1E2638', den: .0020, sat: .92, tint: [.9, .96, 1.1] }, 2.4],     // night (fire lights the scene)
  [41.8, { sky: 4, az: .9, el: .22, sc: '#FFB878', si: 3.8, hemi: .85, exp: 1.06, fog: '#F0C8A0', den: .0006, sat: 1.12, tint: [1.07, 1.0, .91] }, 3.2],  // golden sunrise on the pass, Italy below
  [47.6, { sky: 4, az: 2.6, el: .85, sc: '#FFF2DC', si: 3.2, hemi: .9, exp: 1.04, fog: '#C4D4E8', den: .0009, sat: 1.08, tint: [1.02, 1.0, .97] }, 1.6], // bright Italy
  [53.0, { sky: 4, con: 1.16, az: 4.2, el: .3, sc: '#FFE0C0', si: 1.8, hemi: .75, exp: .9, fog: '#A8B2C0', den: .0016, sat: .92, tint: [.95, .98, 1.06] }, 1.6], // winter, low golden sun
];
const SKYROT = [1.2, 2.4, .6, 0, .5, 1.2];
function moodAt(t) { let i = 0; while (i < MOODS.length - 1 && t >= MOODS[i + 1][0]) i++; if (i < MOODS.length - 1 && t < MOODS[i + 1][0] - MOODS[i + 1][2]) { /* hold */ } const nx = MOODS[Math.min(i + 1, MOODS.length - 1)];
  const kr = clamp((t - (nx[0] - nx[2])) / nx[2]), k = i === MOODS.length - 1 ? 0 : nx[2] >= 3 ? kr : ease(kr); return { a: MOODS[i][1], b: nx[1], k }; }
const nightK = t => { const n = MOODS[4], d = MOODS[5]; return ease(clamp((t - (n[0] - n[2])) / n[2])) * (1 - ease(clamp((t - (d[0] - d[2])) / d[2]))); };

// ================= sets + cast =================
const SETS = buildSets({ THREE, scene, core, PT });
SETS.world.traverse(o => { if (o.isMesh || o.isInstancedMesh) { o.userData.noOutline = true; for (const m of [].concat(o.material)) if (m) m.userData.noToon = true; } });
const H = SETS.H; const GY = (x, z) => H(x, z);
VFX.init(scene, cam);
const C3 = makeChar3D(THREE, core);
const ALL = [];
const add = c => { scene.add(c); ALL.push(c); return c; };
const HANNIBAL = add(C3.person({ name: 'hannibal', hat: 'helm', crest: '#C83A2A', shirt: '#5A2A5A', pants: '#4A3A2A', beard: true, hair: '#2A1E14', skin: '#C8946A', seed: 201, h: 1.8, medal: true }));
const HORSE = C3.horse({ col: '#8A5A34', saddle: '#6A2A5A', seed: 1 }); scene.add(HORSE);
const SOLD = Array.from({ length: 10 }, (_, i) => add(C3.person({ name: 's' + i, hat: i % 3 ? 'helm' : 'cap', hatCol: i % 3 ? '#A8803A' : '#6A5A44', crest: i % 4 === 0 ? '#E8DCC0' : null, shirt: ['#E8E0D0', '#C8B890', '#9A3A2A', '#D8C8A8'][i % 4], pants: '#5A4A3A', beard: i % 3 === 1, mustache: i % 4 === 2 ? 'big' : false, skin: ['#C8946A', '#E8B48A', '#A8704A', '#D8A07A'][i % 4], seed: 210 + i, h: 1.65 + (i % 3) * .07, belly: i % 5 === 1 ? .7 : 0 })));
const GAULS = Array.from({ length: 3 }, (_, i) => add(C3.person({ name: 'gaul' + i, hat: 'none', hair: ['#B8603A', '#D8A050', '#8A5A2A'][i], beard: true, mustache: 'big', shirt: ['#3A6A3A', '#6A3A2A', '#4A5A8A'][i], pants: '#7A5A3A', skin: '#F0C8A0', seed: 230 + i, h: 1.85, girth: 1.15 })));
GAULS.forEach(g => g.scale.setScalar(2.3));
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
const ROCKW = new THREE.Mesh(new THREE.IcosahedronGeometry(2.6, 2), SETS.halves[0].material); ROCKW.scale.set(1.12, 1.1, 1.15); ROCKW.position.set(0, 2.2, 0); ROCKW.castShadow = ROCKW.receiveShadow = true; SETS.ROCKG.add(ROCKW);
const BAN = ['carth', 'carth', 'rome', 'rome'].map(k => { const b = SETS.banner(k); scene.add(b); b.visible = false; return b; });

// ================= the marching army: 420 instanced low-poly soldiers (vertex colours, merged) =================
const LITE = (() => { const parts = [], col = (g, c) => { const cc = new THREE.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = cc.r; a[i * 3 + 1] = cc.g; a[i * 3 + 2] = cc.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
  const ad = (g, c, x, y, z, rx = 0, rz = 0) => { g = g.toNonIndexed(); if (rx) g.rotateX(rx); if (rz) g.rotateZ(rz); g.translate(x, y, z); g.deleteAttribute('uv'); parts.push(col(g, c)); };
  for (const x of [-.1, .1]) ad(new THREE.CylinderGeometry(.07, .06, .75, 5), '#4A3A2A', x, .38, 0);
  ad(new THREE.CylinderGeometry(.2, .26, .75, 7), '#E0D6C4', 0, 1.1, 0); ad(new THREE.IcosahedronGeometry(.2, 1), '#D8A07A', 0, 1.65, 0);
  ad(new THREE.SphereGeometry(.22, 8, 4, 0, TAU, 0, PI / 2), '#A8803A', 0, 1.7, 0); ad(new THREE.CylinderGeometry(.34, .34, .05, 10), '#C89A4A', -.26, 1.05, .1, 0, PI / 2);
  ad(new THREE.CylinderGeometry(.018, .018, 2.3, 4), '#6A4A30', .25, 1.4, .05); ad(new THREE.ConeGeometry(.04, .16, 4), '#C8C0B0', .25, 2.6, .05);
  return mergeGeometries(parts); })();
const ARMY_N = 420;
const ARMY = new THREE.InstancedMesh(LITE, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), ARMY_N); ARMY.castShadow = true; ARMY.receiveShadow = true; ARMY.frustumCulled = false; ARMY.userData.noOutline = false; scene.add(ARMY);
{ const c = new THREE.Color(); for (let i = 0; i < ARMY_N; i++) { c.setHSL(.07 + (i % 7) * .01, .15, .75 + (i % 5) * .05); ARMY.setColorAt(i, c); } ARMY.instanceColor.needsUpdate = true; }
const _c = new THREE.Color(), ROMC = new THREE.Color('#F07060'), CARC = Array.from({ length: 7 }, (_, i) => new THREE.Color().setHSL(.07 + i * .01, .15, .75 + (i % 5) * .05)); const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3();
function army(t, mode, n = ARMY_N) {
  for (let i = 0; i < ARMY_N; i++) { let x, z, yaw = PI / 2, show = i < n, y;
    const lane = (i % 3) - 1, row = Math.floor(i / 3), bob = .11 * Math.abs(Math.sin(t * 6 + i));
    if (mode === 'path') { x = 30 - row * 1.6 + t * .9 - 22 + ((i * 7) % 3) * .2; z = PZ(x) + lane * 1.2; y = GY(x, z); if (x > 34 && x < 40) show = false; }
    else if (mode === 'bank') { x = -232 - (row % 14) * 1.7 - Math.floor(row / 14) * 0; z = -25 + Math.floor(row / 14) * 1.5 + lane * .5; y = GY(x, z); yaw = PI / 2 + .1; }
    else if (mode === 'camp') { const a = i * 2.39996, r = 5 + Math.sqrt(i) * 1.1; x = ROCK[0] - 14 + Math.cos(a) * r * .5; z = PZ(x) + Math.sin(a) * 2.2; y = GY(x, z) - .35; yaw = a; show = i < 120; }
    else if (mode === 'descent') { x = 190 - row * 1.5; z = PZ(x) + lane * 1.2; y = GY(x, z); if (x < 112) show = false; }
    else if (mode === 'pass') { x = PASS[0] - 6 - row * 1.5; z = PZ(x) + lane * 1.2; y = GY(x, z); }
    else if (mode === 'battle') { if (i < 150) { const b = i % 3, j = Math.floor(i / 3), tf = [K.beat, K.again1, K.again2][b], u = clamp((t - tf) / 2.6);
        x = BATTLE[0] + 10 + (j % 10) * 1.5 + u * u * 34 + (u > 0 ? Math.sin(i * 7.1) * 2 * u : 0); z = BATTLE[2] - 16 + b * 9 + Math.floor(j / 10) * 1.6 + Math.sin(i * 3.3) * u * 3; yaw = u > .05 ? PI / 2 + Math.sin(i) * .3 : -PI / 2; }
      else { const k = i - 150; x = BATTLE[0] - 34 + (k % 27) * 1.5 + clamp((t - K.beat) / 4) * 6; z = BATTLE[2] - 16 + Math.floor(k / 27) * 2.4; }
      y = GY(x, z); }
    else show = false;
    if (!show) { _m.makeScale(0, 0, 0); ARMY.setMatrixAt(i, _m); continue; }
    _q.setFromEuler(new THREE.Euler(0, yaw, 0)); _m.compose(_p.set(x, y + bob, z), _q, _s); ARMY.setMatrixAt(i, _m);
    _c.copy(mode === 'battle' && i < 150 ? ROMC : CARC[i % 7]); ARMY.setColorAt(i, _c); }
  ARMY.instanceMatrix.needsUpdate = true; ARMY.instanceColor.needsUpdate = true;
}

// ================= state helpers =================
const act = (c, t, spec) => { c.visible = true; C3.act(c, t, { talk: null, ...spec }); };
function hideAll() { SETS.HOUSES.forEach(h => h.visible = !(h.userData.vill < 2 && TNOW > K.and - .5)); BAN.forEach(b => b.visible = false); for (const c of ALL) { c.visible = false; c.position.set(0, -50, 0); } ELE.forEach(e => { e.visible = false; }); HORSE.visible = false; amph.visible = false; }
const P = (x, dy = 0, dz = 0) => [x, PY(x) + dy, PZ(x) + dz];
const G = (x, dy, z) => [x, GY(x, z) + dy, z];
const onPath = (x, dz = 0) => V(x, GY(x, PZ(x) + dz), PZ(x) + dz);
function rider(c, h, t, spec) { h.updateMatrixWorld(true); const p = h.localToWorld(V(0, 1.72, -.05)); c.position.set(p.x, 0, p.z); act(c, t, { legs: 'wide', ...spec, y: p.y - .85, face: h.rotation.y }); }

// ================= labels / FX =================
const L = (t0, p, text, o = {}) => VFX.label(t0, p, text, { ss: 10, size: 1.0, dur: 1.5, color: '#FFE14A', ...o, band: [.4, .78], marginX: .83 });
L(K.two - .1, V(...P(10, 9, -2)), '218 BC', { size: 1.3, dur: 2.2, color: '#FFE14A' });
L(K.hannibal, V(...P(34, 4.2, 0)), 'HANNIBAL', { size: 1.1, dur: 1.6 });
L(K.sea - .3, V(60, 2, 640), 'ROME RULES THE SEA', { size: 1.3, dur: 1.2, color: '#FFE14A' });
L(K.rhone - .1, V(-175, 8, 0), 'RHÔNE', { size: 1.2, dur: 1.2, color: '#FFE14A' });
L(K.refuse, V(-218, 6.2, -12), 'NOPE!', { size: 1.0, dur: 1.2, color: '#FF5A2A', tilt: -.08 });
L(K.dirt - .1, V(-190, 6.5, -6), 'FAKE GROUND', { size: .8, dur: 1.6 });
L(K.alps - .05 + (K.then - K.alps) + .6, V(...P(-30, 18, -10)), 'THE ALPS', { size: 1.3, dur: 1.4, color: '#FFE14A' });
L(K.vinegar - .05, V(...P(35, 3.6, 1.5)), 'VINEGAR', { size: .9, dur: 1.0 });
L(K.cracked, V(...P(36, 5.2, 0)), 'CRACK!', { size: 1.2, dur: .8, color: '#FF9A3A', tilt: .1 });
L(K.italy - .2, V(250, 28, 0), 'ITALY', { size: 1.5, dur: 1.6, color: '#FFE14A' });
L(K.half - .1, V(...P(176, 9, 0)), 'HALF THE ARMY LOST', { size: .8, dur: 1.4, color: '#FF7A6A' });
L(K.fifteen - .1, V(BATTLE[0] + 10, GY(BATTLE[0], BATTLE[2]) + 12, BATTLE[2] - 14), '15 YEARS IN ITALY', { size: .75, dur: 1.6 });
L(K.legend2 + .2, V(WINTER[0] + 2.5, GY(WINTER[0], WINTER[2]) + 5.8, WINTER[2] + 3.5), 'SURUS', { size: .8, dur: .75, color: '#FFE14A' });
L(K.one + .1, V(WINTER[0] + 1, GY(WINTER[0], WINTER[2]) + 7, WINTER[2]), '1 SURVIVOR', { size: 1.0, dur: 1.4 });
VFX.ambient('snow', new THREE.Box3(V(-25, PY(-25) - 10, -20), V(40, PY(40) + 30, 40)), { n: 3000, w: .045, t0: K.snow - .8, t1: K.after - .5 });
VFX.ambient('snow', new THREE.Box3(V(BATTLE[0] - 30, GY(BATTLE[0], BATTLE[2]) - 5, BATTLE[2] - 40), V(BATTLE[0] + 60, GY(BATTLE[0], BATTLE[2]) + 35, BATTLE[2] + 50)), { n: 2500, w: .05, t0: K.fifteen - .3, t1: K.and + 1 });
VFX.ambient('snow', new THREE.Box3(V(WINTER[0] - 40, GY(WINTER[0], WINTER[2]) - 5, WINTER[2] - 40), V(WINTER[0] + 40, GY(WINTER[0], WINTER[2]) + 30, WINTER[2] + 40)), { n: 3000, w: .05, t0: K.and - 1, t1: DUR });
VFX.ambient('embers', new THREE.Box3(V(ROCK[0] - 5, PY(ROCK[0]), PZ(ROCK[0])), V(ROCK[0] - 2, PY(ROCK[0]) + 6, PZ(ROCK[0]) + 4)), { n: 90, t0: K.when - .2, t1: K.after + .5 });
VFX.cartoonSmoke(K.slipped + .3, V(...P(12, -3, 9)), { n: 8, size: .5, spread: 2.5, dur: .6, life: 1.2, fill: '#E8E4DC', shade: '#A8A49C' });
VFX.cartoonSmoke(K.slipped - .2, V(...P(12, .3, 4)), { n: 7, size: .35, spread: 1.5, dur: .5, life: 1.0, fill: '#FFFFFF', shade: '#C8D0DC' });
VFX.cartoonSmoke(K.cracked + .02, V(...P(36, 2.5, 1)), { n: 8, size: .4, spread: 2.5, dur: .3, life: 1.0, fill: '#C8C0B0', shade: '#8A847C' });
VFX.steamPuffs(K.vinegar, K.cracked, V(...P(36, 2.6, 1.8)), { mode: 'head', width: 1.2, size: .45, period: .2, life: 1.2, fill: '#F0F0F0', shade: '#B8BCC4' });
[K.beat, K.again1, K.again2].forEach((tb, b) => VFX.cartoonSmoke(tb, V(BATTLE[0] + 9, GY(BATTLE[0] + 9, BATTLE[2] - 14 + b * 9) + .6, BATTLE[2] - 14 + b * 9), { n: 9, size: .9, spread: 6, dur: .4, life: 1.4, fill: '#D8C8A0', shade: '#A89870' }));
SETS.VILL.forEach((p, i) => { if (i % 3 === 0) VFX.steamPuffs(0, DUR, p, { mode: 'head', width: .5, size: .6, period: .6, life: 2.4, fill: '#E0DCD6', shade: '#A8A29C' }); });
for (let k = 0; k < 4; k++) VFX.cartoonSmoke(K.rolling + .3 + k * .35, V(-5 + k * 3, PY(-5) + 2, PZ(-5) + 2), { n: 5, size: .35, spread: 2, dur: .25, life: .8, fill: '#B8B0A0', shade: '#8A847C' });

// ================= ONE CAMERA =================
function camPath(keys) {   // S11: interpolate look DIRECTION + log-distance, not look points (far/near targets averaged into the ground)
  const D = keys.map(k => V(...k[2]).sub(V(...k[1]))), LD = D.map(d => Math.log(Math.max(1, d.length())));
  const Pc = new THREE.CatmullRomCurve3(keys.map(k => V(...k[1])), false, 'centripetal'), Dc = new THREE.CatmullRomCurve3(D.map(d => d.clone().normalize().multiplyScalar(10)), false, 'centripetal'), n = keys.length - 1;
  return t => { let i = 0; while (i < n - 1 && t >= keys[i + 1][0]) i++; let u = clamp((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    const smu = u * u * (3 - 2 * u); u = i === 0 ? 2 * u * u - u * u * u : i === n - 1 ? u + u * u - u * u * u : lerp(u, smu, .35);
    const f = (i + u) / n, p = Pc.getPoint(f), dir = Dc.getPoint(f).normalize(), dist = Math.exp(lerp(LD[i], LD[i + 1], u));
    return { p, l: p.clone().addScaledVector(dir, dist), dir, dist, fov: lerp(keys[i][3], keys[i + 1][3], u) }; };
}

const CAM = camPath([
  [0, P(30, 7, 12), P(-30, -2, 14), 46],
  [K.elephants, P(21, 3.2, 6.5), P(10, 2.6, -1), 44],
  [K.alps, P(27, 6, 13), P(-20, 4, 6), 46],
  
  [K.hannibal, P(37.5, 3.0, 3.6), P(34, 2.7, 0), 38],
  [K.behind, P(40, 3.6, 8), P(35.3, 3, 0), 44],
  [K.behind + .6, P(44, 22, 24), [40, 50, 200], 50],
  [K.sea, [40, 135, 60], [40, 0, 640], 50],
  [(K.sea + K.mountains - .4) / 2, [10, 150, 70], [300, 60, 40], 52],
  [K.mountains - .4, [-20, 150, 60], [22, 160, -300], 52],
  [K.first + .15, [-100, 90, 38], [-175, 0, 0], 50],
  [K.rhone + .6, [-192, 24, -40], [-215, 0, -12], 50],
  [K.refuse, G(-206, 3.4, -28), G(-219, 2.6, -13), 46],
  [K.boats + .3, G(-204, 3.6, -26), G(-215, 2.2, -9), 46],
  [K.rafts, [-186, 10, -32], [-196, 1, -4], 50],
  [K.thought, [-180, 3.6, -16], [-186, 2.4, -6], 42],
  [K.land + .2, [-172, 9, -22], [-182, 1.5, -4], 48],
  [K.then + .4, [-128, 68, -24], P(-20, 5, 0), 50],
  [K.narrow + .4, P(-44, 6, 15), P(-10, 7, 2), 46],
  [K.rockslides, P(-15, 7.5, 10), P(-3, 6, -6), 56],
  [K.above, P(-10, 2.4, 6), [-4, PY(-4) + 13, PZ(-4) - 15], 54],
  [K.snow, P(2, 3, 9), P(10, 1.6, 0), 48],
  [K.slipped - .7, P(8, -3, 12.5), P(12.5, .5, 4), 52],
  [K.cliffs + .1, P(8.5, -4, 13.5), P(12.5, -3, 8), 54],
  [K.when, P(25, 3.2, 9.5), P(35, 2.3, 0), 46],
  [K.fire, P(27.5, 2.3, 9), P(32.6, 1.3, 2.5), 42],
  [K.vinegar, P(31, 2.7, 10.5), P(35.2, 2.0, 3.5), 44],
  [K.cracked + .2, P(28.5, 3.4, 9.5), P(36, 2.4, 0), 50],
  [K.after + .2, P(58, 10, 15), P(84, 5, 0), 50],
  [K.hann2 + .6, P(79.5, 3.8, 3.2), P(84, 2.7, 0), 40],
  [K.showed, P(78, 3.6, .9), [200, 42, 9], 48],
  [K.italy - .3, P(77, 4.0, 1.0), [220, 30, 8], 50],
  
  [K.half + .3, [128, 98, 26], P(178, 0, 0), 48],
  [K.worked, G(232, 40, 40), G(300, 0, -10), 52],
  [K.romans + .5, G(312, 4.5, 14), G(303, 2, -8), 48],
  [K.stayed, G(315, 24, 36), G(328, 2, -20), 54],
  [K.eleph3, G(392, 4.4, 44), G(398, 1.6, 30), 48],
  [K.one, G(407, 3.4, 39), G(401.5, 2.8, 31), 40],
  [K.survived + .5, G(408, 5, 42), G(401.5, 3, 32), 44],
  [K.forgot + .6, G(414, 9, 52), G(398, 8, 22), 50],
  [DUR - .8, G(437, 5.5, 47), [60, 95, -80], 44],
  [DUR, G(438, 6, 48), [60, 95, -80], 44],
]);

// ================= the one shot =================
let LOOK = V(0, 0, 0), TNOW = 0;
const LOOKS_T = MOODS;
const shots = [{ start: 0, cut: true, fx: 'exteriorDay', name: 'one', fn: (T, t) => {
  TNOW = t; hideAll(); SETS.update(t);
  // mood: HDRI cross-fade, sun, hemi, fog, grade
  const { a, b, k } = moodAt(t), m = (x, y) => lerp(x, y, k);
  skyMat.uniforms.A.value = HDR[a.sky]; skyMat.uniforms.B.value = HDR[b.sky]; skyMat.uniforms.k.value = k; skyMat.uniforms.rot.value = m(SKYROT[a.sky], SKYROT[b.sky]); const G0 = x => x === 3 ? .3 : x === 1 ? .5 : .62; skyMat.uniforms.gain.value = m(G0(a.sky), G0(b.sky));
  scene.environment = ENV[4]; scene.environmentIntensity = (x => x)(((x, y) => x * Math.pow(y / x, k))(a.sky === 3 ? .1 : .75, b.sky === 3 ? .1 : .75));
  const c = (() => { const acc = { p: V(0, 0, 0), d: V(0, 0, 0), ld: 0, fov: 0 }; let ws = 0; for (let j = -6; j <= 6; j++) { const dt = j * .1, w = Math.exp(-(dt * dt) / (2 * .3 * .3)), s = CAM(clamp(t + dt, 0, DUR)); acc.p.addScaledVector(s.p, w); acc.d.addScaledVector(s.dir, w); acc.ld += Math.log(s.dist) * w; acc.fov += s.fov * w; ws += w; }
    acc.p.multiplyScalar(1 / ws); acc.fov /= ws; acc.l = acc.p.clone().addScaledVector(acc.d.normalize(), Math.exp(acc.ld / ws)); return acc; })();
  LOOK.copy(c.l);
  R.run(cam, () => R.state(c.p.toArray(), c.l.toArray(), c.fov), t, R.handheld(t + 3.1, R.DEFAULTS.handheld.amp * .5));
  const az = m(a.az, b.az), el = m(a.el, b.el), dist = cam.position.distanceTo(LOOK), half = clamp(dist * .8, 14, 160);
  sun.position.copy(LOOK).add(V(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)).multiplyScalar(260)); sun.target.position.copy(LOOK); sun.target.updateMatrixWorld();
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 700 }); sun.shadow.camera.updateProjectionMatrix();
  sun.color.set(a.sc).lerp(new THREE.Color(b.sc), k); const gm = (x, y) => x * Math.pow(y / x, k); sun.intensity = gm(a.si, b.si); hemi.intensity = gm(a.hemi, b.hemi);
  const u = core.grade.uniforms; renderer.toneMappingExposure = m(a.exp, b.exp); u.contrast.value = m(a.con ?? 1.06, b.con ?? 1.06); u.sat.value = m(a.sat, b.sat); u.lift.value = 0; u.vignette.value = .2; u.tint.value.set(...a.tint.map((v, j) => m(v, b.tint[j]))); bloom.strength = .14; bloom.threshold = .95;
  const fogc = new THREE.Color(a.fog).lerp(new THREE.Color(b.fog), k); scene.fog.color.copy(fogc);
  // winter: snow line drops to the plains
  SETS.TU.snowLine.value = 120 - 52 * ease(clamp((t - K.snow + .8) / 1.6)) + 52 * ease(clamp((t - K.crossing) / 2.2)) - 90 * ease(clamp((t - K.stayed + 1.6) / 1.6)) - 42 * clamp((t - K.stayed) / 3.4);
  world(t);
  VFX.update(t, null);
  return { focus: clamp(dist, 3, 80), fx: { fog: { color: '#' + fogc.getHexString(), density: m(a.den, b.den) * (dist > 60 ? .6 : 1), start: 30, max: .5, skyFog: .0, sunColor: '#3A2A1A', sunPow: 8 }, dof: { farK: dist > 40 ? .04 : .25, nearK: 1.0, maxBlur: dist > 40 ? 3 : 8 } } };
} }];

// ================= what happens where (pure functions of t) =================
const near = (t, a, b) => t > a - .8 && t < b + .8;
function world(t) {
  const nk = nightK(t), night = nk > .02;
  SETS.fireLight.intensity = (60 + 12 * Math.sin(t * 17) + 8 * Math.sin(t * 29)) * nk; SETS.FIRE.visible = night || t > K.after;
  SETS.FLAMES.forEach((f, i) => { const fl = 1 + .25 * Math.sin(t * 13 + i * 2) + .15 * Math.sin(t * 23 + i); f.scale.set(.7, night ? fl * .75 * Math.max(.05, nk) : .01, .7); f.material.blending = THREE.AdditiveBlending; f.material.opacity = .75; f.rotation.y = t * (1 + i * .3); f.visible = night; });
  // rock + crack
  const cr = t > K.cracked; SETS.crack.visible = false; ROCKW.visible = !cr; SETS.halves.forEach(h => h.visible = cr); SETS.halves.forEach((h, i) => { const sdir = i ? 1 : -1, u = ease(clamp((t - K.cracked) / .5)); h.position.x = sdir * (.62 + u * 1.9); h.rotation.z = sdir * u * .35; });
  SETS.ROCKG.visible = t > K.when - 2;
  // boulders roll off the north wall across the path and over the cliff
  SETS.BOULDERS.forEach((b, i) => { const t0 = K.rolling + .2 + i * .35, u = clamp((t - t0) / 1.6); const x = -6 + i * 3.2; const z0 = PZ(x) - 15, z1 = PZ(x) + 30; const z = lerp(z0, z1, u); const y = u <= 0 ? GY(x, z0) + 1.2 : GY(x, z) + 1.2 + (u > .45 ? -(u - .45) * 30 : 0);
    b.position.set(x, Math.max(y, -40), z); b.rotation.set(u * 12, 0, u * 7); b.visible = t > t0 - 1 && t < K.snow + .5; });
  // rafts crossing the Rhône (with elephants + polers)
  SETS.RAFTS.forEach((r, i) => { const u = clamp((t - K.so + .6 - i * .5) / 14); const x = lerp(-206 + i * 2, -142, u), z = -6 + i * 15; r.position.set(x, -.35 + .06 * Math.sin(t * 1.7 + i), z); r.rotation.set(.012 * Math.sin(t * 1.3 + i), .05 * Math.sin(t * .4 + i), .015 * Math.sin(t * 1.9 + i)); });
  army(t, t < K.rome - .5 ? 'path' : t < K.first ? 'none' : t < K.then + .4 ? 'bank' : t < K.when - .3 ? 'path' : t < K.after + .2 ? 'camp' : t < K.crossing - .3 ? 'none' : t < K.worked ? 'descent' : t < K.and - .4 ? 'battle' : 'none', t > K.crossing - .2 && t < K.worked ? 210 : ARMY_N);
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
      GAULS.forEach((g, i) => { const x = -7 + i * 3.4, z = PZ(x) - 15.5; g.position.set(x, 0, z); act(g, t, { pose: [[0, 'idle'], [K.rolling - .2, 'reach'], [K.above, 'cheer']], expr: [[0, 'smug'], [K.rolling, 'laugh']], y: GY(x, z), face: 0, legs: 'wide' }); g.scale.setScalar(2.3); });
      SOLD.slice(0, 6).forEach((c, i) => { const x = -10 + i * 2.6, p = onPath(x, (i % 2 ? .9 : -.9)); c.position.set(p.x, 0, p.z); act(c, t, { pose: t > K.rolling ? 'cover' : 'idle', expr: t > K.rolling ? 'scared' : 'determined', y: p.y, face: PI / 2, march: t < K.rolling ? { cadence: 1.8 } : null }); });
      [[SOLD[5], 10.8, 4.6], [SOLD[4], 13.4, 4.8]].forEach(([c, x, dz]) => { act(c, t, { pose: t > K.slipped - .2 ? 'reach' : 'hold', expr: t > K.slipped - .2 ? 'shocked' : 'determined', y: onPath(x, dz).y, face: 0, lean: t > K.slipped ? { deg: 20, t0: K.slipped, dur: .3 } : null }); c.position.set(x, 0, PZ(x) + dz); });
      const sl = SOLD[6], u = clamp((t - K.slipped + .25) / 1.7), x = 12, z = PZ(x) + 3 + u * u * 14; sl.position.set(x, 0, z); act(sl, t, { pose: u > 0 ? 'flail' : 'hold', expr: u > 0 ? 'shocked' : 'worried', y: GY(x, z) + .15 + Math.abs(Math.sin(u * 9)) * .5 * u, face: PI / 2 + u * 2.5 }); sl.rotation.z = u * .9;
    }
  }
  // --- Rhône: elephant refusing a boat on the west bank; rafts with elephants + polers; army waiting on the bank
  if (near(t, K.first, K.then + .3)) {
    const e0 = ELE[6]; e0.position.set(-218, GY(-218, -12), -12); C3.elephantAct(e0, t, { face: PI / 2 + .6, trunk: t > K.refuse ? 'up' : 'sway', expr: t > K.refuse ? 'scared' : 'neutral', y: GY(-218, -12) }); e0.visible = true; const rear = Math.sin(PI * clamp((t - K.refuse + .1) / 1.1)); e0.rotation.order = 'YXZ'; e0.rotation.y += .9 * ease(clamp((t - K.refuse) / .6)) * (1 - ease(clamp((t - K.so) / .6))); e0.rotation.x = -.42 * rear; e0.position.y += .7 * rear; e0.rotation.z = 0;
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
    SOLD.slice(0, 4).forEach((c, i) => { const p = onPath(PASS[0] + .5 + i * .9, [-2.4, 2.6, -3.6, 3.4][i]); c.position.set(p.x, 0, p.z); act(c, t, { pose: [[0, 'cover'], [K.green, i % 2 ? 'cheer' : 'pointL']], expr: [[0, 'exhausted'], [K.green, 'excited']], y: p.y, face: PI / 2 + (i - 2) * .2, hop: K.green + i * .1 }); });
    ELE.slice(0, 3).forEach((e, i) => { const p = onPath(PASS[0] - 10 - i * 7, 0); e.position.copy(p); C3.elephantAct(e, t, { face: PI / 2, trunk: t > K.green ? 'up' : 'sway', expr: t > K.green ? 'happy' : 'sad', y: p.y }); e.visible = true; });
  }
  // --- Italy: Romans flee, Carthaginians cheer
  if (near(t, K.worked, K.and - .4)) {
    ROMANS.forEach((c, i) => { const x0 = BATTLE[0] + 6 + i * 1.6, z0 = BATTLE[2] - 2 + (i % 2) * 2; const u = clamp((t - K.beat) / 3); const x = x0 + u * 26; c.position.set(x, 0, z0 - u * 4); act(c, t, { pose: 'flail', expr: 'scared', y: GY(x, z0), face: PI / 2 + .2, march: { cadence: 3 } }); });
    SOLD.slice(0, 5).forEach((c, i) => { const x = BATTLE[0] - 2 + i * 1.8, z = BATTLE[2] + 3 + (i % 2) * 1.5; c.position.set(x, 0, z); act(c, t, { pose: i % 2 ? 'cheer' : 'pointUp', expr: 'laugh', y: GY(x, z), face: PI / 2 + (i - 2) * .25, hop: K.beat + i * .12 }); });
    ELE.slice(0, 2).forEach((e, i) => { const x = BATTLE[0] - 8 - i * 7, z = BATTLE[2] + 8; e.position.set(x, 0, z); C3.elephantAct(e, t, { face: PI / 2, trunk: 'up', expr: 'happy', y: GY(x, z) }); e.visible = true; });
    BAN.forEach((b, i) => { const rom = i > 1, u = rom ? clamp((t - (i === 2 ? K.beat : K.again2)) / 2.6) : 0; const x = rom ? BATTLE[0] + 13 + u * u * 30 : BATTLE[0] - 20 + i * 12 + clamp((t - K.beat) / 4) * 6, z = rom ? BATTLE[2] - 12 + (i - 2) * 16 : BATTLE[2] - 17;
      b.position.set(x, GY(x, z), z); b.rotation.set(0, rom ? PI : 0, rom ? -1.2 * ease(clamp((t - (i === 2 ? K.again1 : K.again2) - .4) / .6)) : 0); b.visible = true; });
    const hx = BATTLE[0] - 4, hz = BATTLE[2] + 9; HORSE.position.set(hx, GY(hx, hz), hz); HORSE.visible = true; C3.horseAct(HORSE, t, { face: PI / 2, y: GY(hx, hz) }); rider(HANNIBAL, HORSE, t, { pose: 'cheer', expr: 'laugh' });
  }
  // --- winter: the others lie down in the snow one by one; Surus walks forward alone with his rider
  if (t > K.and - .9) {
    ELE.slice(1, 6).forEach((e, i) => { const x = WINTER[0] - 12 + i * 5.5, z = WINTER[2] - 6 + (i % 2) * 5; e.position.set(x, 0, z); const ld = ease(clamp((t - K.died - i * .25) / .9));
      C3.elephantAct(e, t, { face: PI / 2 + i * .9, trunk: 'down', expr: 'sad', y: GY(x, z) - .35 + ld * 1.0, flap: 0 }); e.rotation.order = 'YXZ'; e.rotation.z = ld * 1.35 + (1 - ld) * .025 * Math.sin(t * 38 + i); e.visible = true; });
    const x0 = WINTER[0] - 2, z0 = WINTER[2] - 1, wu = ease(clamp((t - K.legend2) / 1.8)), x = lerp(x0, WINTER[0] + 2.5, wu), z = lerp(z0, WINTER[2] + 3.5, wu);
    SURUS.position.set(x, 0, z); C3.elephantAct(SURUS, t, { face: Math.atan2(4.5, 4.5), march: wu > 0 && wu < 1 ? { cadence: .9 } : null, trunk: t > K.one ? 'up' : 'sway', expr: t > K.one ? 'happy' : 'sad', y: GY(x, z) }); SURUS.visible = true;
    const mh = MAHOUT[0]; SURUS.updateMatrixWorld(true); const q = SURUS.localToWorld(V(0, 3.05 * SURUS.userData.sc, .7)); mh.position.set(q.x, 0, q.z); act(mh, t, { pose: t > K.survived ? 'cheer' : 'hold', legs: 'wide', expr: t > K.one ? 'happy' : 'worried', y: q.y - .8, face: SURUS.rotation.y });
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
