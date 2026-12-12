// OWNER face: eyes, brows, mouths on the head surface. Returns {eyes, mouth, MT}.
export default function build(ctx, rig) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
const { head, surfZ, HR, FL, T } = rig;
// eyes
function onHead(o, x, y, off) { const z = surfZ(x, y), n = V(x / HR[0] ** 2, y / HR[1] ** 2, z / HR[2] ** 2).normalize(); o.position.set(x, y, z).addScaledVector(n, off); o.lookAt(o.position.clone().add(n)); }
const mk2 = (g, m, p, par) => { const o = new THREE.Mesh(g, m); o.position.set(...p); par.add(o); return o; };
const eyes = [-1, 1].map(sx => {
  const g = new THREE.Group(); const ex = sx * .15, ey = .03; onHead(g, ex, ey, .012); head.add(g);
  const bag = mk2(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: '#5a3c8c', transparent: true, opacity: .6, toneMapped: false }), [0, -.105, -.002], g); bag.scale.set(.1, .035, 1);
  const eg = new THREE.Group(); g.add(eg);
  const ring = mk2(new THREE.CircleGeometry(1, 32), FL('#241726'), [0, 0, .0], eg); ring.scale.set(.108, .13, 1);
  const wh = mk2(new THREE.CircleGeometry(1, 32), FL('#ffffff'), [0, 0, .002], eg); wh.scale.set(.094, .116, 1);
  const iris = mk2(new THREE.CircleGeometry(1, 24), FL('#e0262b'), [0, 0, .004], eg); iris.scale.set(.058, .058, 1);
  const pup = mk2(new THREE.CircleGeometry(1, 16), FL('#241726'), [0, 0, .006], iris); pup.scale.set(.33, .33, 1);
  const lid = mk2(new THREE.PlaneGeometry(1, 1), FL('#241726'), [0, 0, .008], g); lid.scale.set(.2, .012, 1); lid.visible = false; // closed-eye line
  const brow = mk2(new THREE.BoxGeometry(.2, .022, .01), FL('#241726'), [0, .17, .004], g);
  return { g, eg, iris, lid, brow, sx };
});
// mouths
const mouthTex = (kind) => core.canvasTex(256, 160, (g, w, h) => { g.lineWidth = 12; g.strokeStyle = '#241726'; g.lineCap = 'round'; g.fillStyle = '#5b1a2c';
  if (kind === 'X') { g.beginPath(); g.moveTo(60, 100); g.quadraticCurveTo(128, 70, 196, 104); g.stroke(); }
  if (kind === 'S') { g.beginPath(); g.moveTo(70, 80); g.quadraticCurveTo(128, 120, 186, 80); g.stroke(); }
  if (kind === 'O') { g.beginPath(); g.ellipse(128, 80, 36, 46, 0, 0, 7); g.fill(); g.stroke(); }
  if (kind === 'W') { g.beginPath(); g.ellipse(128, 82, 62, 26, 0, 0, 7); g.fill(); g.stroke(); }
  if (kind === 'L') { g.beginPath(); g.moveTo(40, 50); g.quadraticCurveTo(128, 190, 216, 50); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(58, 54, 140, 22); } });
const MT = {}; ['X', 'S', 'O', 'W', 'L'].forEach(k => MT[k] = mouthTex(k));
const mouth = mk2(new THREE.PlaneGeometry(.26, .16), new THREE.MeshBasicMaterial({ map: MT.X, transparent: true, toneMapped: false }), [0, 0, 0], head); onHead(mouth, 0, -.19, .014);
  return { eyes, mouth, MT, onHead };
}
