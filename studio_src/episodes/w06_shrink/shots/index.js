// W06 PILOT: only the pilot shot file is loaded (the old act1/2/3 files of video 03 stay on disk, unused).
import pilot from './pilot.js';
import epB from './ep_b.js';   // FULL part A: S09-S17 (lines 17-33)
import epC from './ep_c.js';   // FULL part B: S18-S25 (lines 34-49)
export default [pilot, epB, epC];
