// snow.js - board-wide winter layer as a material patch (Eiffel 2026-12-15, "Neue Technik"). One shared uniform SNOW.value
// 0..1; snowify(material) whitens surfaces whose WORLD normal points up (+ a little noise so edges break up), kills metalness,
// raises roughness. Chains an existing onBeforeCompile (outdoor.js hazed materials). Works for Mesh + InstancedMesh.
//   import { SNOW, snowify, snowifyTree } from "./snow.js";  snowifyTree(worldGroup);  each frame: SNOW.value = k;
export const SNOW = { value: 0 };
const DONE = new WeakSet();
export function snowify(mat, { amount = 1, up = [0.32, 0.72] } = {}) {
  if (!mat || DONE.has(mat) || !mat.isMeshStandardMaterial) return mat;
  DONE.add(mat);
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey.bind(mat) : () => "";
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uSnow = SNOW; sh.uniforms.uSnowAmt = { value: amount };
    if (!sh.vertexShader.includes("vSnowW")) {
      sh.vertexShader = sh.vertexShader.replace("void main() {", "varying vec3 vSnowW;\nvoid main() {")
        .replace("#include <project_vertex>", "#include <project_vertex>\n{ vec4 sw = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n sw = instanceMatrix * sw;\n#endif\n vSnowW = (modelMatrix * sw).xyz; }");
      sh.fragmentShader = sh.fragmentShader.replace("void main() {", "uniform float uSnow; uniform float uSnowAmt; varying vec3 vSnowW;\nfloat snH(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\nvoid main() {")
        .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
{ vec3 nW = normalize((vec4(normal, 0.0) * viewMatrix).xyz);
  float nz = snH(floor(vSnowW.xz * 3.0)) * 0.35 + snH(floor(vSnowW.xz * 0.9)) * 0.25;
  float s = uSnow * uSnowAmt * smoothstep(${up[0].toFixed(2)}, ${up[1].toFixed(2)}, nW.y + nz * 0.25 - 0.08);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.92, 0.95, 1.0), s);
  roughnessFactor = mix(roughnessFactor, 0.85, s); metalnessFactor = mix(metalnessFactor, 0.0, s); }`);
    }
  };
  mat.customProgramCacheKey = () => prevKey() + "|snow";
  mat.needsUpdate = true;
  return mat;
}
/** snowify every standard material under root (skip objects with userData.noSnow, e.g. water, sky, lupe face) */
export function snowifyTree(root, opts) {
  root.traverse((o) => { if (!o.isMesh || o.userData.noSnow) return; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) snowify(m, opts); });
}
