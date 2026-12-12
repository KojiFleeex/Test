// Act files (OWNER: world/ACT1). Each default-exports build(S) -> [shots]; world.js flattens + sorts them by start.
//   act1.js S01-S08 (VO lines 1-18)   act2.js / act3.js: the rest of SCRIPT.md §2 (owned by the other shot agents).
import a1 from './act1.js'; import a2 from './act2.js'; import a3 from './act3.js';
export default [a1, a2, a3];
