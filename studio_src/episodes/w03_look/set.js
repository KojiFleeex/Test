// OWNER set: sky, city, roof, props. Returns {redL, update(t)}.
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
// ---------- sky ----------
const skyTex = core.canvasTex(8, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120a38'); gr.addColorStop(.5, '#4a2a78'); gr.addColorStop(.78, '#b2506f'); gr.addColorStop(1, '#f08a72'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, toneMapped: false })); sky.userData.noOutline = true; scene.add(sky);
const starG = new THREE.BufferGeometry(), sp = [];
for (let i = 0; i < 500; i++) { const a = hash(i) * PI * 2, e = .12 + hash(i + 9) * 1.2, r = 170; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, -Math.abs(Math.sin(a) * Math.cos(e)) * r - 10); }
starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: '#ffffff', size: 1.6, sizeAttenuation: false, fog: false })); stars.userData.noOutline = true; scene.add(stars);
const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ color: '#fbf0cc', fog: false, toneMapped: false })); moon.position.set(26, 38, -120); moon.userData.noOutline = true; scene.add(moon);
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffe9b0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, opacity: .6 })); halo.scale.set(60, 60, 1); halo.position.copy(moon.position); scene.add(halo);

// ---------- city ----------
function winTex(seed, base) {
  return core.canvasTex(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { const lit = hash(seed * 100 + y * 7 + x) > .5; g.fillStyle = lit ? (hash(seed + x * y) > .8 ? '#8fe8ff' : '#ffd27a') : '#1a1236'; g.fillRect(14 + x * 40, 14 + y * 30, 24, 18); } });
}
const wins = [winTex(1, '#2a1c52'), winTex(2, '#33225e'), winTex(3, '#241848')];
for (let i = 0; i < 60; i++) {
  const side = hash(i) - .5, x = side * 130, z = -22 - hash(i + 3) * 80, wd = 7 + hash(i + 5) * 10, ht = 12 + hash(i + 7) * 46, t = wins[i % 3].clone(); t.needsUpdate = true; t.repeat.set(wd / 10, ht / 24); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: .9 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(wd, ht, wd), m); b.position.set(x, ht / 2 - 26, z); scene.add(b);
}
// ---------- roof ----------
const concrete = core.canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#4b3f6e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${hash(i) > .5 ? 255 : 0},${hash(i) > .5 ? 255 : 0},${hash(i) > .5 ? 255 : 0},.05)`; g.fillRect(hash(i + 1) * w, hash(i + 2) * h, 3 + hash(i + 3) * 8, 2 + hash(i + 4) * 6); } g.strokeStyle = 'rgba(20,10,40,.6)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, [3, 2]);
const roof = new THREE.Mesh(new THREE.BoxGeometry(16, .5, 12), new THREE.MeshStandardMaterial({ map: concrete, roughness: .95 })); roof.position.set(0, -.25, -1); roof.receiveShadow = true; scene.add(roof);
const par = M('#5d4f86');
for (const [w, h, d, x, y, z] of [[16, 1.0, .5, 0, .5, -6.75], [.5, 1.0, 12, -8.25, .5, -1], [.5, 1.0, 12, 8.25, .5, -1]]) core.box(w, h, d, par, x, y, z);
core.box(2.6, 1.5, 1.8, M('#6b5c96'), -4.6, .75, -4.2); core.cyl(.7, .7, .08, M('#3a3060'), -4.6, 1.52, -4.2);       // AC unit
core.cyl(1.6, 1.6, 2.2, M('#7a5a8e'), 5.2, 3.6, -4.8, 20); for (const sx of [-1, 1]) for (const sz of [-1, 1]) core.cyl(.09, .09, 2.5, M('#2e2548'), 5.2 + sx * 1.1, 1.25, -4.8 + sz * 1.1, 8);
core.cyl(.06, .06, 6, M('#2e2548'), -6.6, 3, -5.4, 8);
const redL = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ff3040', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); redL.position.set(-6.6, 6.1, -5.4); scene.add(redL);
core.box(.9, .7, .9, M('#8a5a3a'), 3.2, .35, -1.0); core.box(.7, .5, .7, M('#9a6a46'), 3.3, .95, -1.0);                         // crates


const update = (t) => { redL.material.opacity = (Math.floor(t * 2) % 2) ? 1 : .15; redL.scale.set(.7, .7, 1); };
  return { redL, update };
}
