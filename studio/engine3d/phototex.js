// ===== phototex.js — real CC0 photo PBR textures (Poly Haven, studio/assets/textures) for a REALISTIC world (S10 v14+) =====
// User: "the figures stay 3D low-poly, but they live in a realistic world". Load once with top-level await in world.js:
//   const PT = await loadPhoto(THREE, ['muddy_tracks', 'brick_wall_001', ...]);
//   PT.mat('muddy_tracks', { rx: 24, ry: 3, tint: '#ffffff', normalScale: 1, roughness: 1 })  → MeshStandardMaterial
//   PT.img['brick_wall_001']  → HTMLImageElement (e.g. for canvas facades: city.js photo option)
// Files: <name>_diff.jpg (sRGB), <name>_nor.jpg (OpenGL normal), <name>_rough.jpg. All CC0 (see ATTRIBUTION.md).
export async function loadPhoto(THREE, names, base = '../assets/textures/') {
  const load = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error('texture ' + src)); im.src = src; });
  const img = {}, nor = {}, rough = {};
  await Promise.all(names.map(async n => { [img[n], nor[n], rough[n]] = await Promise.all([load(`${base}${n}_diff.jpg`), load(`${base}${n}_nor.jpg`), load(`${base}${n}_rough.jpg`)]); }));
  // ONE base texture per image (one GPU upload); every material gets a clone that shares the same Source
  const baseT = new Map(); const T = (im, srgb, rx, ry) => { let b0 = baseT.get(im); if (!b0) { b0 = new THREE.Texture(im); b0.needsUpdate = true; b0.wrapS = b0.wrapT = THREE.RepeatWrapping; b0.anisotropy = 8; b0.generateMipmaps = true; b0.minFilter = THREE.LinearMipmapLinearFilter; if (srgb) b0.colorSpace = THREE.SRGBColorSpace; baseT.set(im, b0); }
    const t = b0.clone(); t.repeat.set(rx, ry); return t; };
  // NOTE (S10 v14): Poly Haven roughness maps are glossy for many floors/woods → at grazing angles the ground mirrors the sky
  // (uniform blue streets). Default: NO roughness map, roughness .95, low env; opt in with useRough for wet surfaces.
  function mat(n, { rx = 1, ry = 1, tint = '#ffffff', normalScale = 1, roughness = .95, metalness = 0, envMapIntensity = .35, useRough = false, ...o } = {}) {
    const m = new THREE.MeshStandardMaterial({ map: T(img[n], true, rx, ry), normalMap: T(nor[n], false, rx, ry), roughnessMap: useRough ? T(rough[n], false, rx, ry) : null, color: tint, roughness, metalness, envMapIntensity, ...o });
    m.normalScale = new THREE.Vector2(normalScale, normalScale); m.userData.noToon = true; return m;
  }
  const cache = new Map(); const matC = (n, o = {}) => { const k = n + JSON.stringify(o); if (!cache.has(k)) cache.set(k, mat(n, o)); return cache.get(k); };
  return { img, mat, matC, tex: (n, rx = 1, ry = 1) => T(img[n], true, rx, ry) };
}
