// props_act2.js — P5 local helpers for ACT 2 (OWNER: ACT2). build(S) -> helpers; everything hidden by hideAll() (call from the
// act's fx.reset wrapper) so nothing leaks into other shots.
//   lay(...layers)                 sum camera offset layers (impact / whip / punch) into one for S.cam
//   punch(t, t0, deg=4, dur=.22)   fov push-in on a punch word (fast out-expo, then holds)
//   whipIn(T, at, yaw=.5, dur=.22) / whipOut(T, at, ...)   whip-pan layers (S.R.whip)
//   camOf(rig, T)                  camera state of a rig (for billboards / particles in front of the lens)
//   ahead(st, d, dx=0, dy=0)       world V3 d m in front of camera state st (+dx right, +dy up)
//   silhouette(kind, pos, k, camPos, o)  glowing white comparison silhouette ('lion' | 'piano'), pos = ground point, billboard
//                                  turns to camPos (yaw only); o.h height m, o.flip, o.color. k 0..1 (pop with overshoot)
//   ripples(pos, t, t0, o)         expanding water rings on a surface (pond splash); o.n, o.r, o.life
//   dustRing(pos, t, t0, size)     inked dust ring + 6 radial puffs (bigger impacts)
import getHud from '../hud.js';
export default function build(S) {
  const { core, THREE, fx } = S, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = S.clamp;
  const A3 = v => Array.isArray(v) ? v : [v.x, v.y, v.z];
  const all = [];
  const add = o => { o.visible = false; o.userData.noOutline = true; o.userData.outline = false; o.castShadow = o.receiveShadow = false; o.frustumCulled = false; core.scene.add(o); all.push(o); return o; };
  const lay = (...ls) => { const o = { yaw: 0, pitch: 0, roll: 0, fov: 0 }; let any = false; for (const l of ls) if (l) { any = true; for (const k in o) o[k] += l[k] || 0; } return any ? o : null; };
  const outExpo = x => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  const punch = (t, t0, deg = 4, dur = .22) => t < t0 ? null : { fov: -deg * outExpo(clamp((t - t0) / dur)) };
  const whipIn = (T, at, yaw = .5, dur = .22) => S.R.whip(T, { at, dur, yaw, mode: 'in', fovKick: 5 });
  const whipOut = (T, at, yaw = .5, dur = .22) => (T < at - dur ? null : S.R.whip(T, { at, dur, yaw, fovKick: 5 }));
  const camOf = (rig, T) => rig(T);
  const ahead = (st, d, dx = 0, dy = 0) => { const p = V(...st.pos), f = V(...st.look).sub(p).normalize(), r = new THREE.Vector3().crossVectors(f, V(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(r, f);
    return p.addScaledVector(f, d).addScaledVector(r, dx).addScaledVector(u, dy); };

  // ---------- comparison silhouettes ----------
  const drawSil = (kind) => core.canvasTex(1024, 640, (g, w, h) => { g.clearRect(0, 0, w, h);
    const G = h - 40, shapes = [];
    if (kind === 'lion') {   // facing right; ground at y = G
      shapes.push(() => { g.moveTo(170, G - 250); g.bezierCurveTo(260, G - 320, 520, G - 330, 640, G - 300); g.bezierCurveTo(660, G - 230, 660, G - 160, 650, G - 110);
        g.lineTo(660, G); g.lineTo(610, G); g.lineTo(590, G - 110); g.lineTo(560, G - 120); g.lineTo(565, G); g.lineTo(515, G); g.lineTo(500, G - 125);
        g.bezierCurveTo(400, G - 140, 320, G - 140, 270, G - 130); g.lineTo(285, G); g.lineTo(235, G); g.lineTo(215, G - 120);
        g.lineTo(195, G - 115); g.lineTo(190, G); g.lineTo(140, G); g.bezierCurveTo(130, G - 120, 130, G - 200, 170, G - 250); g.closePath(); });
      shapes.push(() => { g.moveTo(160, G - 230); g.bezierCurveTo(90, G - 200, 70, G - 120, 40, G - 160); g.bezierCurveTo(30, G - 175, 55, G - 195, 75, G - 180);
        g.bezierCurveTo(95, G - 160, 110, G - 200, 150, G - 245); g.closePath(); });
      shapes.push(() => { const cx = 700, cy = G - 330, R = 150; g.moveTo(cx + R, cy);
        for (let i = 1; i <= 36; i++) { const a = i / 36 * PI * 2, rr = R * (i % 2 ? .82 : 1.04); g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); });
      shapes.push(() => { g.moveTo(870, G - 320); g.bezierCurveTo(880, G - 280, 860, G - 250, 800, G - 245); g.lineTo(760, G - 250); g.lineTo(760, G - 330); g.bezierCurveTo(800, G - 345, 850, G - 345, 870, G - 320); g.closePath(); });
    } else {
      for (const r of [[260, G - 480, 500, 360], [240, G - 500, 540, 30], [230, G - 150, 560, 50], [270, G - 100, 40, 100], [710, G - 100, 40, 100], [330, G - 40, 360, 20]]) shapes.push(() => g.rect(...r));
    }
    const each = f => { for (const sh of shapes) { g.beginPath(); sh(); f(); } };
    g.save(); g.shadowColor = 'rgba(255,240,160,.95)'; g.shadowBlur = 40; g.fillStyle = 'rgba(255,250,225,.92)'; each(() => g.fill()); g.restore();
    g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#150c08'; each(() => g.stroke());
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff2b0'); gr.addColorStop(.6, '#ffc94a'); gr.addColorStop(1, '#f39a1e'); g.fillStyle = gr; each(() => g.fill());
    g.save(); g.globalAlpha = .35; g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.setLineDash([26, 18]); each(() => g.stroke()); g.restore();
    if (kind === 'lion') { g.fillStyle = '#150c08'; g.beginPath(); g.arc(800, h - 40 - 345, 12, 0, PI * 2); g.fill();
      g.lineWidth = 8; g.beginPath(); g.moveTo(860, h - 40 - 280); g.quadraticCurveTo(835, h - 40 - 262, 810, h - 40 - 272); g.stroke(); }
    else { g.fillStyle = '#150c08'; for (let i = 0; i < 14; i++) g.fillRect(250 + i * 38, h - 40 - 145, 14, 26); }
  });
  const SIL = {}; for (const kind of ['lion', 'piano']) { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(1, .625), new THREE.MeshBasicMaterial({ map: drawSil(kind), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })));
    m.renderOrder = 7; SIL[kind] = m; }
  const backOut = x => { x = clamp(x); const s = 2.2; return 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };
  const silhouette = (kind, pos, k, camPos, o = {}) => { if (k <= .001) return; const m = SIL[kind], p = V(...A3(pos)), hgt = o.h || 1.2, W = hgt / .625 * (kind === 'lion' ? 1 : 1);
    const s = W * backOut(k); m.scale.set(o.flip ? -s : s, s, s); m.position.set(p.x, p.y + s * .625 / 2 - s * .625 * 40 / 640, p.z);
    const c = A3(camPos); m.rotation.set(0, Math.atan2(c[0] - p.x, c[2] - p.z), 0);
    m.material.color.set(o.color || '#ffffff').multiplyScalar(o.glow ?? 1.08); m.material.opacity = Math.min(1, k * 1.5) * (o.opacity ?? 1); m.visible = true; };

  // ---------- water ripples ----------
  const RP = []; for (let i = 0; i < 6; i++) { const m = add(new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color: '#eafaff', transparent: true, depthWrite: false, side: THREE.DoubleSide })));
    m.rotation.x = -PI / 2; m.renderOrder = 6; RP.push(m); }
  let rpN = 0;
  const ripples = (pos, t, t0, o = {}) => { const n = o.n || 4, life = o.life || 1.4, R = o.r || 2.2, p = V(...A3(pos));
    for (let i = 0; i < n && rpN < RP.length; i++) { const a = t - t0 - i * .16; if (a < 0 || a > life) continue; const k = a / life, m = RP[rpN++];
      const r = R * (1 - Math.pow(1 - k, 2.2)) * (1 - i * .12); m.scale.set(r, r, r); m.position.set(p.x, p.y + .02, p.z); m.material.opacity = .85 * (1 - k); m.visible = true; } };
  const dustRing = (pos, t, t0, size = 1, o = {}) => { const p = V(...A3(pos)); fx.dustPuff(p, t, t0, 1.1 * size, o); fx.shockLines(p, t, t0, { size: 1.2 * size, rays: false, burst: false });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .3; fx.dustPuff(p.clone().add(V(Math.cos(a) * .9 * size, 0, Math.sin(a) * .9 * size)), t, t0 + .03 + .015 * i, .55 * size, Object.assign({ chips: i % 2 === 0 }, o)); } };
  // ---------- P7: phone camera viewfinder HUD (REC dot, timecode, frame) — k 0..1 slide-in, drawn crisp after post ----------
  const hud = getHud(core);
  const phoneUI = (t, t0, k = 1) => { if (k <= 0) return; hud.add(30, (g) => { const W = hud.W, H = hud.H, s = H / 1080, e = 1 - Math.pow(1 - Math.min(1, k), 3);
    const m = 46 * s + (1 - e) * 120 * s, r = 70 * s; g.save(); g.globalAlpha = Math.min(1, k * 1.5);
    // dark phone bezel outside a rounded screen
    g.fillStyle = '#121016'; g.beginPath(); g.rect(0, 0, W, H); g.roundRect(m, m, W - 2 * m, H - 2 * m, r); g.fill('evenodd');
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4 * s; g.beginPath(); g.roundRect(m, m, W - 2 * m, H - 2 * m, r); g.stroke();
    // focus brackets in the centre
    const cx = W / 2, cy = H * .5, bw = 300 * s, bh = 380 * s, L = 60 * s; g.lineWidth = 6 * s; g.strokeStyle = '#ffd83a';
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(cx + sx * bw, cy + sy * (bh - L)); g.lineTo(cx + sx * bw, cy + sy * bh); g.lineTo(cx + sx * (bw - L), cy + sy * bh); g.stroke(); }
    // REC dot (blinks on a 1 s cycle) + timecode + battery + format
    const a = Math.max(0, t - t0), on = (a % 1) < .62;
    g.font = `700 ${58 * s}px MGRound, sans-serif`; g.textBaseline = 'middle';
    if (on) { g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(m + 90 * s, m + 80 * s, 22 * s, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = '#ffffff'; g.fillText('REC', m + 128 * s, m + 82 * s);
    const fr = Math.floor(a * 30) % 30, sec = Math.floor(a);
    g.textAlign = 'center'; g.fillText(`00:00:${String(sec).padStart(2, '0')}:${String(fr).padStart(2, '0')}`, W / 2, m + 82 * s);
    g.textAlign = 'right'; g.font = `700 ${40 * s}px MGRound, sans-serif`; g.fillText('4K · 60', W - m - 170 * s, m + 82 * s);
    g.strokeStyle = '#ffffff'; g.lineWidth = 4 * s; g.strokeRect(W - m - 140 * s, m + 62 * s, 80 * s, 40 * s); g.fillStyle = '#8dff5c'; g.fillRect(W - m - 134 * s, m + 68 * s, 50 * s, 28 * s); g.fillStyle = '#ffffff'; g.fillRect(W - m - 58 * s, m + 74 * s, 8 * s, 16 * s);
    // shutter button + zoom pill
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(W - m - 90 * s, H / 2, 46 * s, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ff2a2a'; g.beginPath(); g.roundRect(W - m - 108 * s, H / 2 - 18 * s, 36 * s, 36 * s, 6 * s); g.fill();
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.roundRect(W / 2 - 80 * s, H - m - 90 * s, 160 * s, 54 * s, 27 * s); g.fill(); g.fillStyle = '#ffd83a'; g.textAlign = 'center'; g.font = `700 ${36 * s}px MGRound, sans-serif`; g.fillText('1×', W / 2, H - m - 63 * s);
    g.restore(); }); };
  const hideAll = () => { for (const o of all) o.visible = false; rpN = 0; };
  return { phoneUI, lay, punch, whipIn, whipOut, camOf, ahead, silhouette, ripples, dustRing, hideAll, outExpo, backOut };
}
