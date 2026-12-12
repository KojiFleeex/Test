// OWNER animation: pose(t) drives rig + face every frame (character on twos = 12 fps). Returns {hyper}.
export default function build(ctx, rig, face) {
const core = ctx.core; const { THREE, scene, cam, bloom, grade, renderer, clamp, lerp, ease, easeOut, hash, V, M } = core; const R = ctx.R; const PI = Math.PI;
const { root, hips, upper, head, tuft, arms, can, ik, Y } = rig; const { eyes, mouth, MT } = face;
const sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function pose(t) {
  const q = Math.floor(t * 12 + 1e-6) / 12;            // twos
  const slump = q < 1 ? sm((q - .3) / .4) * (1 - sm((q - .9) / .1)) : 0;
  const jolt = q >= 1 ? Math.exp(-(q - 1) * 7) : 0, jc = Math.cos((q - 1) * 38);
  const drinkIn = sm((q - 1.1) / .25) * (1 - sm((q - 1.95) / .2));
  const buzz = q >= 2 ? 1 : 0, bz = Math.sin(t * 95);
  let mo = 'X', eo = 1, ex = 0, brow = 0, brow2 = 0;
  if (q < .3) eo = .55; else if (q < .92) eo = 0; else if (q < 1.0) eo = .5; else eo = 1.28;
  if (q < 1) { mo = slump > .5 ? 'O' : 'X'; brow = -.25; }
  if (q >= 1) { mo = 'O'; brow = .9; }
  if (q >= 1.15) mo = 'W';
  if (q >= 1.55 && q < 1.95) { mo = (Math.floor((q - 1.55) * 12) % 2) ? 'S' : 'O'; eo = .1; }
  if (q >= 2) { mo = (Math.floor(q * 12) % 2) ? 'L' : 'W'; ex = (Math.floor(q * 12) % 2) ? -.02 : .02; brow = 1; brow2 = .45; eo = 1.3; }
  // body
  hips.position.y = .7 + (buzz ? Math.abs(Math.sin(t * 14)) * .05 : 0) - slump * .05 - jolt * jc * .03;
  hips.position.x = buzz ? bz * .012 : jolt * Math.sin(t * 90) * .02;
  upper.rotation.set(slump * .38 - jolt * .22 * Math.cos((q - 1) * 20) + Math.sin(t * 2.2) * .02 * (1 - slump), 0, -slump * .08 + (buzz ? bz * .03 : 0));
  head.rotation.set(slump * .45 - jolt * .25 + (drinkIn > .2 ? -.3 * drinkIn : 0) + (q >= 1.55 && q < 1.95 ? -.08 * Math.sin((q - 1.55) * 40) : 0), 0, -slump * .2 + (buzz ? Math.sin(t * 11) * .05 : 0));
  head.scale.set(1 + jolt * .06 * jc, 1 - jolt * .06 * jc, 1);
  tuft.rotation.z = Math.sin(t * 3) * .05 + jolt * .3 + (buzz ? Math.sin(t * 60) * .25 : 0);
  // face
  eyes.forEach((e, i) => { const k = eo; e.eg.scale.y = Math.max(.08, k); e.eg.visible = eo > .12; e.lid.visible = eo <= .12; e.iris.position.x = ex * (i ? 1 : 1) + (buzz ? (i ? 1 : -1) * .01 : 0); e.iris.position.y = eo < .7 ? -.03 : 0;
    e.brow.rotation.z = e.sx * (-.35 * (brow < 0 ? 1 : -1) * Math.abs(brow) * .7) + (brow2 ? -e.sx * .3 : 0); e.brow.position.y = .15 + .07 * clamp(brow, 0, 1) + .04 * Math.max(0, -brow); e.brow.scale.x = 1; if (brow > .5 && !brow2) e.brow.rotation.z = e.sx * .12; });
  mouth.material.map = MT[mo]; mouth.material.needsUpdate = true;
  // arms (targets in upper-local)
  const idle = (sx) => V(sx * .3 + Math.sin(t * 2.2 + sx) * .01, -.15 + slump * .0, .02 + slump * .08);
  const poleOut = (sx) => V(sx * .6, -.3, -.4);
  ik(arms[0], buzz ? V(-.45 + bz * .015, 1.42 + Math.abs(Math.sin(t * 14)) * .08, .15) : idle(-1), buzz ? V(-.7, .2, -.2) : poleOut(-1));
  const tgtD = V(.075, .63 + (q >= 1.55 && q < 1.95 ? Math.sin((q - 1.55) * 40) * .01 : 0), .42);
  const hr = buzz ? V(.45 + bz * .015, 1.42 + Math.abs(Math.sin(t * 14 + 1)) * .08, .15) : idle(1).lerp(tgtD, drinkIn);
  ik(arms[1], hr, buzz ? V(.7, .2, -.2) : V(.6, -.2, -.3));
  can.rotation.set(-1.1 * drinkIn - (buzz ? .3 : 0), 0, -.25 * drinkIn); can.visible = true;
  root.updateMatrixWorld(true);
  return { hyper: buzz > 0 };
}
  return pose;
}
