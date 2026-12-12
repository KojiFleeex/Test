// ===== facet3d.js — "FACET" style: our own low-poly look for the 3D cast (2026-12-12) =====
// Studied from a low-poly fashion figure (private reference, not copied): grown-up proportions, hard triangle
// facets with per-facet tone jitter, layered clothes (open jacket over shirt, hood + drawstrings, rolled cuffs,
// chunky sneakers). OUR twist for vertical shorts: head a bit big (~5.7 heads) with a small readable face
// (almond eyes, chunky brows, mouth shapes), big mitten hands, a colour accent on every figure.
// Same rig contract as char3d.person (hips/spine/chest/head, arm{sh,el,wr}, leg{hip,knee,ank}, eyes, mouths, blush,
// blob, hat) so char3d.act() and cast3d.Puppet drive it unchanged.  Use: C3.person({ style:'facet', ... }).
import * as CA from './charanim.js';

export function makeFacet(THREE, X) {
  const { M, MB, mesh, grp, noInk, jit, shade, MOUTH_GEO, TEETH_GEO, TONGUE_GEO, addHat } = X;
  const PI = Math.PI, TAU = PI * 2;
  // soft contact-shadow blob (radial gradient, no hard polygon edge)
  let _blobTex = null; const softBlob = (op) => { if (!_blobTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.7)'); g.addColorStop(.6, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); _blobTex = new THREE.CanvasTexture(c); }
    return new THREE.MeshBasicMaterial({ color: '#1A1410', alphaMap: _blobTex, transparent: true, opacity: op, depthWrite: false }); };
  // facet tone jitter: every triangle gets its own brightness (vertex colours, flat shaded) -> the painted-facet look
  function facet(geo, seed, j = 0, v = .07) {
    if (j) jit(geo, j, seed);
    const g = geo.index ? geo.toNonIndexed() : geo, n = g.attributes.position.count, c = new Float32Array(n * 3);
    for (let i = 0; i < n; i += 3) { const k = 1 + (CA.hash(i * .1371 + seed * 3.17) - .5) * 2 * v; for (let q = 0; q < 9; q++) c[i * 3 + q] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
  }
  const MV = (c, o) => M(c, { vertexColors: true, ...(o || {}) });
  // lathe from a (radius, y) profile; y runs DOWN from the pivot when down=true (limbs hang from their joint)
  const lathe = (prof, segs, down = false, phi0 = 0, phiL = TAU) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, down ? -y : y)), segs, phi0, phiL);
  const fm = (p, geo, col, seed, x = 0, y = 0, z = 0, j = 0, v = .07, mo) => mesh(p, facet(geo, seed, j, v), MV(col, mo), x, y, z);

  function person(o = {}) {
    o = { h: 1.7, skin: '#E8B48C', shirt: '#2A2A2E', jacket: '#24305A', pants: '#5A2A30', shoes: '#1C1C20', sole: '#D8D4CC',
      hair: '#2A1E18', accent: '#E0702A', hat: 'none', hatCol: '#8A7650', band: '#3A3024', mustache: false, beard: false,
      hood: true, strings: true, cuffs: true, girth: 1, seed: X.nextSeed(), ...o };
    if (o.jacket === false) o.jacket = null;
    const s = o.h / 1.7, G = o.girth, sd = o.seed;
    const root = new THREE.Group(); root.userData.c3 = true; root.hgt = o.h; root.name = o.name || 'cf_' + sd;
    const R = root.userData.rig = {}; root.userData.o = o;
    const outer = o.jacket || o.shirt, lo = shade(outer, .78);
    // ---- legs (hip pivot at legLen; thigh .41, shin .38, shoe .05) ----
    const legLen = .84 * s, TH = .41 * s, SH = .38 * s;
    const hips = R.hips = grp(root, 0, legLen, 0);
    fm(hips, lathe([[.13, -.05], [.155, -.02], [.16, .06], [.15, .12]].map(([r, y]) => [r * s * G, y * s]), 7), o.pants, sd + 1, 0, 0, 0, .006 * s).scale.z = .74;
    for (const side of [1, -1]) {
      const L = grp(hips, side * .085 * s * G, 0, 0);
      fm(L, lathe([[.086, 0], [.084, .08], [.08, .16], [.076, .24], [.07, .32], [.064, .42]].map(([r, y]) => [r * s, y * s]), 7, true), o.pants, sd + 2 + side, 0, 0, 0, .011 * s, .1);
      const knee = grp(L, 0, -TH, 0);
      fm(knee, lathe([[.064, -.02], [.063, .06], [.06, .14], [.057, .22], [.055, .3], [.056, .38]].map(([r, y]) => [r * s, y * s]), 7, true), o.pants, sd + 4 + side, 0, 0, 0, .01 * s, .1);
      if (o.cuffs) fm(knee, new THREE.CylinderGeometry(.066 * s, .068 * s, .045 * s, 6), shade(o.pants, .85), sd + 6, 0, -SH + .035 * s, 0, .004 * s);
      const ank = grp(knee, 0, -SH, 0);
      // chunky sneaker: upper + light sole + toe cap + tongue
      fm(ank, new THREE.BoxGeometry(.115 * s, .075 * s, .25 * s, 1, 1, 2), o.shoes, sd + 7 + side, 0, -.008 * s, .045 * s, .01 * s);
      fm(ank, new THREE.IcosahedronGeometry(.06 * s, 0), o.shoes, sd + 8, 0, .005 * s, -.005 * s, .004 * s).scale.set(1, .9, 1.1);
      const toe = fm(ank, new THREE.IcosahedronGeometry(.062 * s, 0), o.shoes, sd + 9, 0, -.02 * s, .14 * s, .004 * s); toe.scale.set(1, .6, 1.05);
      fm(ank, new THREE.BoxGeometry(.125 * s, .032 * s, .275 * s), o.sole, sd + 10, 0, -.052 * s, .05 * s, .003 * s, .04);
      R[side > 0 ? 'legL' : 'legR'] = { hip: L, knee, ank };
    }
    // ---- torso: shirt core + open jacket shell ----
    const spine = R.spine = grp(hips, 0, .06 * s, 0);
    const TL = .5 * s;
    const tor = fm(spine, lathe([[.13, -.02], [.14, .1], [.155, .26], [.165, .38], [.15, .44], [.07, .5]].map(([r, y]) => [r * s * G, y * s]), 7), o.shirt, sd + 11, 0, 0, 0, .006 * s);
    tor.scale.z = .68;
    if (G > 1.1) { const bel = fm(spine, new THREE.IcosahedronGeometry(.125 * s * G, 1), o.shirt, sd + 50, 0, .14 * s, .05 * s, .006 * s); bel.scale.set(1.05, .85, .62); }
    if (o.jacket) {
      const jm = MV(o.jacket, { side: THREE.DoubleSide });
      const jg = facet(lathe([[.168, -.07], [.17, .02], [.172, .1], [.18, .18], [.186, .26], [.19, .33], [.18, .39], [.15, .45], [.11, .49], [.09, .51]].map(([r, y]) => [r * s * G, y * s]), 10, false, .42, TAU - .84), sd + 12, .009 * s, .1);
      const jk = mesh(spine, jg, jm); jk.scale.z = .72;
      // lapel edges, hem band
      for (const sg of [1, -1]) { const lp = fm(spine, new THREE.BoxGeometry(.035 * s, .44 * s, .03 * s), lo, sd + 13 + sg, sg * .062 * s * G, .2 * s, .125 * s * G, .004 * s); lp.rotation.z = sg * .1; lp.rotation.x = -.05; }
      const hem = mesh(spine, facet(new THREE.CylinderGeometry(.17 * s * G, .17 * s * G, .05 * s, 9, 1, true, .42, TAU - .84), sd + 15, .004 * s), MV(lo, { side: THREE.DoubleSide }), 0, -.05 * s, 0); hem.scale.z = .74;
    }
    // belt line peeks out under a shirt-only outfit
    if (!o.jacket) fm(spine, new THREE.CylinderGeometry(.142 * s * G, .142 * s * G, .035 * s, 7), shade(o.pants, .7), sd + 16, 0, .0, 0).scale.z = .72;
    const chest = R.chest = grp(spine, 0, TL * .92, 0);
    // hood bunched behind the neck + collar ring + drawstrings (accent colour)
    if (o.hood && o.jacket !== null) {
      const hd = fm(chest, new THREE.IcosahedronGeometry(.13 * s, 1), o.jacket ? shade(o.shirt, 1.15) : o.shirt, sd + 17, 0, .02 * s, -.08 * s, .012 * s); hd.scale.set(1.25, .6, .8);
      const col = fm(chest, new THREE.TorusGeometry(.085 * s, .028 * s, 4, 8), o.jacket ? shade(o.shirt, 1.15) : o.shirt, sd + 18, 0, .0, .0, .004 * s); col.rotation.x = PI / 2 + .25;
      if (o.strings) for (const sg of [1, -1]) { const st = fm(chest, new THREE.CylinderGeometry(.008 * s, .008 * s, .2 * s, 4), o.accent, sd + 19, sg * .035 * s, -.1 * s, .105 * s, 0, .03); st.rotation.z = sg * .06; st.rotation.x = -.15;
        fm(chest, new THREE.IcosahedronGeometry(.013 * s, 0), o.accent, sd + 20, sg * .041 * s, -.2 * s, .118 * s); }
    } else if (o.collar) fm(chest, new THREE.CylinderGeometry(.08 * s, .11 * s, .05 * s, 7), o.collar, sd + 18, 0, -.01 * s, 0);
    fm(chest, new THREE.CylinderGeometry(.048 * s, .056 * s, .1 * s, 6), o.skin, sd + 21, 0, .04 * s, 0, .003 * s);
    // ---- head: built in NOMINAL units (headR .3) and scaled by KH, so act()'s face offsets + shared hats stay valid ----
    const KH = .46, headR = .3 * s;
    const head = R.head = grp(chest, 0, .075 * s, .005 * s); head.scale.setScalar(KH);
    const HC = new THREE.Vector3(0, headR * 1.02, 0), ax = headR * .92, ay = headR * 1.1, az = headR * .98;
    const skin = o.skin, skinD = shade(skin, .9);
    const sk = fm(head, new THREE.IcosahedronGeometry(headR, 1), skin, sd + 22, 0, HC.y, 0, .018 * s, .06); sk.scale.set(.92, 1.1, .98);
    // jaw + chin wedge, cheekbones, brow ridge, nose (the planes that make the face read in low poly)
    const jaw = fm(head, new THREE.CylinderGeometry(headR * .66, headR * .38, headR * .62, 6), skin, sd + 23, 0, HC.y - headR * .62, headR * .1, .01 * s, .06); jaw.scale.z = .95;
    const br = fm(head, new THREE.BoxGeometry(headR * 1.25, headR * .16, headR * .3), skinD, sd + 26, 0, HC.y + headR * .32, headR * .78, .006 * s, .05); br.rotation.x = -.25;
    const nose = fm(head, new THREE.ConeGeometry(headR * .12, headR * .36, 4), skinD, sd + 27, 0, HC.y - headR * .1, headR * .98, 0, .05); nose.rotation.set(1.95, PI / 4, 0); nose.scale.set(.9, 1, .7);
    for (const sg of [1, -1]) { const e = fm(head, new THREE.IcosahedronGeometry(headR * .2, 0), skinD, sd + 28, sg * ax * 1.0, HC.y - headR * .05, -headR * .05); e.scale.set(.45, 1, .75); }
    const surf = (x, y, out = .004) => { const u = 1 - (x * x) / (ax * ax) - (y * y) / (ay * ay); const z = az * Math.sqrt(Math.max(.02, u)); const n = new THREE.Vector3(x / (ax * ax), y / (ay * ay), z / (az * az)).normalize(); return { p: new THREE.Vector3(x, HC.y + y, z).addScaledVector(n, out), n }; };
    const onFace = (obj, x, y, out = .004) => { const { p, n } = surf(x, y, out); obj.position.copy(p); obj.lookAt(p.clone().add(n)); return obj; };
    // eyes: small almond white + dark iris + glint, set into the brow shadow
    const eyes = [];
    for (const side of [1, -1]) {
      const eg = grp(head); onFace(eg, side * .105 * s, .055 * s, .01 * s);
      const white = noInk(mesh(eg, new THREE.SphereGeometry(.058 * s, 8, 5), MB('#ECE6DC'), 0, 0, 0, false)); white.scale.set(1.12, .82, .4);
      const pup = mesh(eg, new THREE.SphereGeometry(.03 * s, 8, 5), MB('#18100C'), 0, 0, .024 * s, false); pup.scale.set(1, 1.15, .45);
      noInk(mesh(pup, new THREE.SphereGeometry(.01 * s, 5, 3), MB('#E8E8E8'), .012 * s, .014 * s, .02 * s, false));
      const arc = mesh(eg, new THREE.TorusGeometry(.042 * s, .012 * s, 3, 6, PI), MB('#18100C'), 0, -.015 * s, .02 * s, false); arc.visible = false;
      const brow = grp(head); onFace(brow, side * .11 * s, .155 * s, .03 * s);
      const bm = fm(brow, new THREE.BoxGeometry(.15 * s, .042 * s, .04 * s), o.brows || shade(o.hair, .85), sd + 30 + side, 0, 0, 0, .004 * s); bm.castShadow = false;
      eyes.push({ side, eg, white, pup, arc, brow, brow0: brow.position.clone(), q0: brow.quaternion.clone() });
    }
    R.eyes = eyes;
    R.blush = [1, -1].map(side => { const b = noInk(mesh(head, new THREE.CircleGeometry(.05 * s, 6), MB('#FF7A6A', { transparent: true, opacity: 0, depthWrite: false }), 0, 0, 0, false)); onFace(b, side * .15 * s, -.06 * s, .02 * s); b.scale.y = .6; return b; });
    // mouth: same shape set as classic, in a .72 sub-scale (smaller, grown-up mouth)
    const mouth = R.mouth = grp(head); onFace(mouth, 0, -.18 * s, .035 * s); mouth.scale.setScalar(1.05);
    const mouthM = MB('#24080A', { side: THREE.DoubleSide }), teethM = MB('#E8E4DC', { side: THREE.DoubleSide }), tongueM = MB('#C8505A', { side: THREE.DoubleSide });
    R.mouths = {}; for (const k in MOUTH_GEO) { const g = grp(mouth); g.scale.setScalar(s * 1.35); mesh(g, MOUTH_GEO[k], mouthM, 0, 0, 0, false);
      if (TEETH_GEO[k]) mesh(g, TEETH_GEO[k], teethM, 0, 0, .002, false); if (k === 'big' || k === 'open') mesh(g, TONGUE_GEO, tongueM, 0, k === 'open' ? .02 : 0, .001, false); g.visible = false; R.mouths[k] = g; }
    // facial hair
    const hairC = o.hair;
    if (o.mustache) { const m = fm(head, new THREE.BoxGeometry(.2 * s, .05 * s, .05 * s), hairC, sd + 33, 0, 0, 0, .01 * s); onFace(m, 0, -.12 * s, .03 * s); }
    if (o.beard) { const b = fm(head, new THREE.IcosahedronGeometry(.2 * s, 1), hairC, sd + 34, 0, HC.y - .2 * s, .12 * s, .025 * s); b.scale.set(1.15, .75, .7); }
    // hair: tilted faceted cap + fringe chunks (skipped under helmets/hats that cover it)
    if (o.hat === 'none' || o.hat === 'bonnet' || o.hairVisible) {
      const style = o.hairStyle || ['crop', 'swept', 'tuft'][sd % 3];
      if (style !== 'bald') {
        const cap = fm(head, new THREE.SphereGeometry(headR * 1.04, 8, 5, 0, TAU, 0, PI * .56), hairC, sd + 35, 0, HC.y + headR * .06, -headR * .04, .02 * s, .09); cap.rotation.x = -.42; cap.scale.set(.98, 1.12, 1.02);
        const nF = style === 'swept' ? 4 : 3;
        for (let i = 0; i < nF; i++) { const u = i / (nF - 1) - .5;
          const ch = fm(head, new THREE.IcosahedronGeometry(headR * .3, 0), hairC, sd + 36 + i, u * headR * 1.05 + (style === 'swept' ? headR * .12 : 0), HC.y + headR * (.86 - .1 * Math.abs(u)), headR * (.6 - .25 * Math.abs(u)), .012 * s, .1);
          ch.rotation.set(-.55, u * .8, (style === 'swept' ? -.5 : 0) + u * .3); ch.scale.set(1.15, .42, .9); }
        if (style === 'tuft') { const tf = fm(head, new THREE.ConeGeometry(headR * .22, headR * .5, 4), hairC, sd + 40, headR * .1, HC.y + headR * 1.12, headR * .15, .01 * s, .1); tf.rotation.set(-.5, .4, -.3); }
      }
    }
    addHat(head, HC, headR, s, o, R);
    // ---- arms: sleeve (jacket), cuff, mitten hand with thumb ----
    for (const side of [1, -1]) {
      const sh = grp(chest, side * (.15 * G + .02) * s, -.085 * s, 0);
      fm(sh, lathe([[.0, -.085], [.04, -.075], [.062, -.045], [.067, -.01], [.064, .08], [.06, .16], [.057, .24], [.055, .3]].map(([r, y]) => [r * s, y * s]), 6, true), outer, sd + 42 + side, 0, 0, 0, .009 * s, .1);
      const el = grp(sh, 0, -.29 * s, 0);
      fm(el, lathe([[.058, -.02], [.056, .06], [.053, .13], [.051, .19], [.052, .24]].map(([r, y]) => [r * s, y * s]), 6, true), outer, sd + 44 + side, 0, 0, 0, .008 * s, .1);
      fm(el, new THREE.CylinderGeometry(.054 * s, .052 * s, .045 * s, 6), o.jacket ? shade(o.shirt, 1.1) : lo, sd + 46, 0, -.24 * s, 0, .003 * s);
      const wr = grp(el, 0, -.26 * s, 0);
      const hand = fm(wr, new THREE.BoxGeometry(.085 * s, .12 * s, .045 * s, 1, 2, 1), skin, sd + 47 + side, 0, -.06 * s, .005 * s, .009 * s, .05); hand.rotation.y = side * .25;
      fm(wr, new THREE.IcosahedronGeometry(.026 * s, 0), skin, sd + 49, side * -.05 * s, -.035 * s, .02 * s, .003 * s, .05).scale.set(.9, 1.3, .9);
      R[side > 0 ? 'armL' : 'armR'] = { sh, el, wr };
    }
    const blob = noInk(mesh(root, new THREE.CircleGeometry(.34 * s * G, 24), softBlob(.42), 0, .012, 0, false)); blob.rotation.x = -PI / 2; blob.renderOrder = 1; R.blob = blob;
    const chestY = legLen + .06 * s + TL * .92;
    root.userData.headTop = () => chestY + .075 * s + (HC.y + ay) * KH;
    root.userData.rest = { legLen, s };
    return root;
  }
  return { person };
}
