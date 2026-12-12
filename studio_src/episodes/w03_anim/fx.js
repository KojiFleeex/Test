// OWNER fx: contact shadow, energy burst, sparks. update(t, st, headWorldPos, hipsX)
export default function build(ctx) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
// shadow blob + fx
const blobTex = core.canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(0,0,0,.85)'); gr.addColorStop(.5, 'rgba(0,0,0,.4)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: .8 })); blob.rotation.x = -PI / 2; blob.position.y = .01; blob.scale.set(1.1, .6, 1); blob.userData.noOutline = true; scene.add(blob);
const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: '#ffd21f', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(burst);
const sparks = []; for (let i = 0; i < 28; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: core.glowTex, color: i % 3 ? '#ffe45a' : '#7ff6ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); scene.add(s); sparks.push(s); }
function update(t, st, hw, hx) {
  burst.position.set(0, hw.y, -.5); const bp = st.hyper ? .9 + .25 * Math.sin(t * 30) : 0; burst.scale.set(bp * 3.2, bp * 3.2, 1); burst.material.opacity = st.hyper ? .45 : 0;
  sparks.forEach((s, i) => { if (!st.hyper) { s.visible = false; return; } s.visible = true; const ph = ((t * 1.8 + hash(i) * 3) % 1), a = hash(i + 4) * PI * 2, r = .5 + ph * 1.5; s.position.set(Math.cos(a) * r, hw.y + Math.sin(a) * r * .8 + .2, -.2 + hash(i + 8) * .3); const sc = (1 - ph) * (.1 + .12 * hash(i + 2)); s.scale.set(sc, sc, 1); s.material.opacity = 1 - ph; });
  blob.position.x = hx;
}
  return { update };
}
