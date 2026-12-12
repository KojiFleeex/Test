// fx.js - frame-pure effects for v2 stories (every function of f/t, no state between frames):
//   snowfall(n)            .update(t, camPos, k)        flakes in a box that travels with the camera (k = density 0..1)
//   fireworks(bursts)      .update(f)                   rocket trail + spherical burst + gravity + fade, bloom-ready
//   flock(n, opts)         .update(f, targets[])         birds fly in on curves, flap, land on target points, fold wings
//   flash()                .update(camera, k)           full-frame light flash in front of the lens (fly-through-glass transitions)
//   water({w,d,seg})       .update(t)                   river plane with CPU waves (reflects the IBL sky)
//   label(text, opts)      sprite with a canvas label (diagram tags like "+0.4 s")
import * as THREE from "three";
import { rng, M } from "./props.js";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler();

export function snowfall(n = 4000, { box = 34, size = 0.05, speed = 1.3 } = {}) {
  const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(size, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffffff").multiplyScalar(1.4), toneMapped: false }), n);
  im.frustumCulled = false; im.castShadow = false;
  const R = rng(17), seeds = Array.from({ length: n }, () => [R(), R(), R(), R()]);
  im.userData.update = (t, cam, k = 1) => {
    im.visible = k > 0.01; if (!im.visible) return;
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = seeds[i];
      if (i / n > k) { _m.makeScale(0, 0, 0); im.setMatrixAt(i, _m); continue; }
      const wrap = (v, c0) => c0 - box / 2 + (((v - (c0 - box / 2)) % box) + box) % box;
      const x = wrap(a * box * 9 + Math.sin(t * 0.9 + d * 20) * 0.6 + t * 0.4, cam.x), z = wrap(c * box * 9 + Math.cos(t * 0.7 + d * 13) * 0.6, cam.z);
      const y = wrap(b * box * 9 - t * speed * (0.7 + d * 0.6), cam.y);
      // flakes right at the lens read as giant polygons: shrink them away inside ~2 m
      const dd = Math.hypot(x - cam.x, y - cam.y, z - cam.z), sc = Math.min(1, Math.max(0, (dd - 0.9) / 1.6));
      _m.makeScale(sc, sc, sc).setPosition(x, y, z); im.setMatrixAt(i, _m);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  return im;
}

/** bursts: [{f, pos:[x,y,z], color, n, r}] - rockets rise for 14 frames from pos.y - 40 */
export function fireworks(bursts, { per = 90 } = {}) {
  const N = bursts.length * (per + 6);
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), N);
  im.frustumCulled = false; im.castShadow = false;
  const col = new THREE.Color();
  const lights = bursts.map((b) => { const l = new THREE.PointLight(b.color, 0, 260, 1.2); l.position.set(...b.pos); return l; });
  im.userData.lights = lights;
  im.userData.update = (f) => {
    let i = 0;
    bursts.forEach((b, bi) => {
      const R = rng(bi * 31 + 7), t = (f - b.f) / 30, rise = 14 / 30, rad = b.r || 16;
      lights[bi].intensity = t > 0 && t < 1.2 ? 9000 * Math.pow(1 - t / 1.2, 2) : 0;
      for (let k = 0; k < per; k++) {
        const u = R() * 2 - 1, ph = R() * Math.PI * 2, sq = Math.sqrt(1 - u * u), sp = rad * (0.75 + R() * 0.25);
        if (t <= 0 || t > 1.8) { _m.makeScale(0, 0, 0); im.setMatrixAt(i, _m); im.setColorAt(i++, col.set(0, 0, 0)); continue; }
        const dr = (1 - Math.exp(-t * 3.2)) / 3.2 * 3.2;
        _p.set(b.pos[0] + sq * Math.cos(ph) * sp * dr, b.pos[1] + u * sp * dr - 4.9 * t * t * 0.9, b.pos[2] + sq * Math.sin(ph) * sp * dr);
        const fade = Math.max(0, 1 - t / 1.8), tw = 0.75 + 0.25 * Math.sin(f * 1.7 + k);
        _m.compose(_p, _q.identity(), _s.setScalar(0.6 + 0.6 * fade)); im.setMatrixAt(i, _m);
        im.setColorAt(i++, col.set(b.color).multiplyScalar(14 * fade * tw));
      }
      for (let k = 0; k < 6; k++) {   // rocket trail
        const tr = (f - (b.f - 14)) / 14 - k * 0.06;
        if (tr <= 0 || tr >= 1) { _m.makeScale(0, 0, 0); im.setMatrixAt(i, _m); im.setColorAt(i++, col.set(0, 0, 0)); continue; }
        _p.set(b.pos[0], b.pos[1] - 40 * (1 - tr), b.pos[2]); _m.compose(_p, _q.identity(), _s.setScalar(0.5 - k * 0.06)); im.setMatrixAt(i, _m); im.setColorAt(i++, col.set("#ffd9a0").multiplyScalar(10 * (1 - k / 6)));
      }
    });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
  };
  return im;
}

/** birds: body + 2 wings (instanced). update(f, targets, {f0, f1}) - each bird i flies from its start to targets[i]
 *  between f0 + stagger and f1 + stagger, then perches (wings folded, small hops/head bobs). size = wing span (m). */
export function flock(n = 30, { size = 0.7, color = "#1e2026", start = [-40, 70, 30], spread = 18, seed = 5 } = {}) {
  const g = new THREE.Group(); g.name = "flock";
  const bodyG = new THREE.SphereGeometry(size * 0.16, 10, 8); bodyG.scale(1, 0.75, 2.0);
  const wingG = new THREE.BufferGeometry(); wingG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -size * 0.1, 0, 0, size * 0.18, size * 0.5, 0, -size * 0.04], 3)); wingG.computeVertexNormals();
  const mat = M(color, 0.5, 0.2, { side: THREE.DoubleSide });
  // head (+beak) in front, fan tail behind -> reads as a bird silhouette from the side, not a bead
  const headG = new THREE.SphereGeometry(size * 0.1, 10, 8); headG.translate(0, size * 0.07, size * 0.33);
  const beakG = new THREE.ConeGeometry(size * 0.035, size * 0.12, 6); beakG.rotateX(Math.PI / 2); beakG.translate(0, size * 0.06, size * 0.46);
  const tailG = new THREE.BufferGeometry(); tailG.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -size * 0.2, -size * 0.09, size * 0.04, -size * 0.52, size * 0.09, size * 0.04, -size * 0.52], 3)); tailG.computeVertexNormals();
  const body = new THREE.InstancedMesh(bodyG, mat, n), wl = new THREE.InstancedMesh(wingG, mat, n), wr = new THREE.InstancedMesh(wingG, mat, n);
  const head = new THREE.InstancedMesh(headG, mat, n), tail = new THREE.InstancedMesh(tailG, mat, n), beak = new THREE.InstancedMesh(beakG, M("#d8a030", 0.5, 0.1), n);
  for (const im of [body, wl, wr, head, tail, beak]) { im.frustumCulled = false; im.castShadow = true; g.add(im); }
  const R = rng(seed), birds = Array.from({ length: n }, () => ({ s: V(start[0] + R.s(spread), start[1] + R.s(spread * 0.4), start[2] + R.s(spread)), st: R() * 14, ph: R() * 6, bend: V(R.s(8), 6 + R() * 6, R.s(8)) }));
  const tmp = new THREE.Object3D(), wing = new THREE.Object3D();
  g.userData.update = (f, targets, { f0 = 0, f1 = 40, face = 0 } = {}) => {
    birds.forEach((b, i) => {
      const tg = targets[i % targets.length], t0 = f0 + b.st, t1 = f1 + b.st, u = Math.min(1, Math.max(0, (f - t0) / (t1 - t0)));
      const e = u * u * (3 - 2 * u), mid = b.s.clone().lerp(tg, 0.5).add(b.bend);
      const p = b.s.clone().multiplyScalar((1 - e) * (1 - e)).add(mid.clone().multiplyScalar(2 * e * (1 - e))).add(tg.clone().multiplyScalar(e * e));
      const vis = f >= t0 - 30;   // birds enter the frame from off-screen
      let flap = 0, yaw = face, pitch = 0;
      if (u < 1) { const p2 = (() => { const e2 = Math.min(1, u + 0.02), ee = e2 * e2 * (3 - 2 * e2); return b.s.clone().multiplyScalar((1 - ee) * (1 - ee)).add(mid.clone().multiplyScalar(2 * ee * (1 - ee))).add(tg.clone().multiplyScalar(ee * ee)); })();
        const d = p2.sub(p); yaw = Math.atan2(d.x, d.z); pitch = -Math.atan2(d.y, Math.hypot(d.x, d.z)) * 0.6; flap = Math.sin(f * 1.3 + b.ph) * (u > 0.85 ? 1.1 : 0.8); }
      else { p.y += Math.abs(Math.sin((f + b.ph * 10) * 0.12)) * 0.05; yaw = face + Math.sin(f * 0.05 + b.ph) * 0.6; }
      tmp.position.copy(p); tmp.rotation.set(pitch, yaw, 0, "YXZ"); tmp.scale.setScalar(vis ? 1 : 0); tmp.updateMatrix(); body.setMatrixAt(i, tmp.matrix); head.setMatrixAt(i, tmp.matrix); tail.setMatrixAt(i, tmp.matrix); beak.setMatrixAt(i, tmp.matrix);
      for (const [im, s] of [[wl, 1], [wr, -1]]) {
        wing.position.copy(p); wing.rotation.set(pitch, yaw, 0, "YXZ"); wing.updateMatrix();
        const fold = u < 1 ? flap : -0.2, wm = new THREE.Matrix4().makeRotationZ(s * fold).premultiply(new THREE.Matrix4().makeScale(s * (u < 1 ? 1 : 0.45), 1, 1));
        _m.multiplyMatrices(wing.matrix, wm); if (!vis) _m.makeScale(0, 0, 0); im.setMatrixAt(i, _m);
      }
    });
    for (const im of [body, wl, wr, head, tail, beak]) im.instanceMatrix.needsUpdate = true;
  };
  return g;
}

/** a white plane glued in front of the camera: k 0..1 */
export function flash(color = "#fff4e0") {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.6), toneMapped: false, transparent: true, opacity: 0, depthTest: false, depthWrite: false }));
  m.renderOrder = 999; m.frustumCulled = false; m.castShadow = false;
  m.userData.update = (cam, k) => {
    m.visible = k > 0.005; if (!m.visible) return;
    const d = cam.near * 1.5, h = 2 * d * Math.tan((cam.fov * Math.PI) / 360) * 1.2;
    m.position.copy(cam.position).add(cam.getWorldDirection(_p).multiplyScalar(d)); m.quaternion.copy(cam.quaternion); m.scale.set(h * cam.aspect, h, 1);
    m.material.opacity = Math.min(1, k);
  };
  return m;
}

export function water({ w = 1200, d = 180, seg = [220, 48], color = "#3f6f78", amp = 0.12 } = {}) {
  const geo = new THREE.PlaneGeometry(w, d, seg[0], seg[1]); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.12, metalness: 0.25, envMapIntensity: 1.2 });
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = false;
  const pa = geo.attributes.position, base = Float32Array.from(pa.array);
  m.userData.update = (t) => {
    for (let i = 0; i < pa.count; i++) { const x = base[i * 3], z = base[i * 3 + 2];
      pa.setY(i, amp * (Math.sin(x * 0.18 + t * 1.3) + 0.6 * Math.sin(z * 0.31 - t * 1.7 + x * 0.05) + 0.35 * Math.sin((x + z) * 0.7 + t * 2.4))); }
    pa.needsUpdate = true; geo.computeVertexNormals();
  };
  return m;
}

/** canvas label sprite (world size h metres high) */
export function label(text, { h = 0.5, color = "#ffe08a", bg = "rgba(20,24,34,0.82)", font = "bold 120px Georgia, serif", glow = 1.6 } = {}) {
  const c = document.createElement("canvas"), x = c.getContext("2d"); x.font = font; const w = Math.ceil(x.measureText(text).width) + 120; c.width = w; c.height = 200;
  x.font = font; x.fillStyle = bg; x.beginPath(); x.roundRect(4, 4, w - 8, 192, 60); x.fill(); x.strokeStyle = color; x.lineWidth = 8; x.stroke();
  x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, w / 2, 106);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, toneMapped: false, transparent: true, depthWrite: false, depthTest: false, color: new THREE.Color(1, 1, 1).multiplyScalar(glow) }));   // labels always read on top of props
  s.scale.set(h * w / 200, h, 1); s.renderOrder = 50; s.castShadow = false; return s;
}
