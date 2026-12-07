// looks.ts — mood presets v2 (animation/analysis/color.md). Old skill had only day/golden.
// Starting values from measurement: calibrate lit/shade/lift on the first render against the hex targets
// (blackPt/whitePt/palette PNGs in animation/analysis/color/). sun az: 0 = backlit (from image direction), 180 = behind camera.
// Rules: never pure black (blackPt per mood), shadows are COLOURED (day violet-neutral, golden wine-red/violet, canyon
// bordeaux, office cobalt, night monochrome blue), never grey/brown. Bloom/vignette/DOF depend on the mood.
/* eslint-disable */
export type Mood = "day" | "overcast" | "canyon" | "golden" | "stormNight" | "bulb" | "neon" | "underwater" | "office";
export const MOODS: Record<Mood, any> = {
day:        { sun:{az:75, el:48}, lit:[1.58,1.50,1.33], shade:[.30,.29,.36], lift:[.05,.06,.11],
              sky:{top:'#3d78cf', horizon:'#cfe3f5'}, fog:{color:'#cfe3f5', near:25, far:300, haze:.15}, uSat:1.08 },
overcast:   { sun:{az:90, el:62}, lit:[1.27,1.25,1.26], shade:[.32,.45,.38], lift:[.05,.03,.04],
              sky:{top:'#7a8bb7', horizon:'#afbfe3'}, fog:{color:'#a8b4d0', near:15, far:200, haze:.30}, uSat:.80 },   // v03 Schlacht
canyon:     { sun:{az:60, el:35}, lit:[1.82,1.30,.85], shade:[.50,.22,.20], lift:[.06,.01,.02],
              sky:{top:'#4f8ad1', horizon:'#d5e8f9'}, fog:{color:'#e8b896', near:30, far:260, haze:.20}, uSat:1.20 },  // roter Fels: C* p90 72
golden:     { sun:{az:10, el:8}, lit:[2.20,1.77,1.17], shade:[.50,.34,.42 /*violett, nie braun*/], lift:[.07,.02,.05],
              sky:{top:'#8a82b4', horizon:'#f3e4d1'}, sunDisc:{color:'#fffce6', radius:.07}, fog:{color:'#f6cfab', near:20, far:360, haze:.33}, uSat:1.0 },
stormNight: { sun:{az:-50, el:40 /*Mond oben links*/}, lit:[.43,.53,1.30], shade:[.08,.25,1.44], lift:[.01,.01,.15],
              sky:{top:'#0d3397', horizon:'#3f5db3'}, fog:{color:'#3a4fb0', near:10, far:150, haze:.35}, uSat:1.30 },   // C* p50 66
bulb:       { sun:null, key:{type:'point', pos:'above-head', color:'#fff2c8', int:6}, lit:[1.42,1.05,.69], shade:[.19,.16,.14],
              lift:[.02,.01,.025 /*Raum-Blau #2833a0 als Fill*/], fill:{color:'#2833a0', int:.25}, sky:null, fog:{color:'#1a1420', near:5, far:60, haze:.25}, uSat:.95 },
neon:       { sun:null, keys:[{color:'#e0409a'},{color:'#30d0e8'},{color:'#ffb030'}], lit:[.97,.66,.63], shade:[.08,.11,.41], lift:[.005,.005,.04],
              wetFloorReflect:.6, sky:{top:'#10234e', horizon:'#4e4772'}, fog:{color:'#1b1f44', near:8, far:90, haze:.30}, uSat:1.10 },
underwater: { sun:{az:0, el:80 /*Strahlen von oben*/}, lit:[.45,.75,.82], shade:[.08,.16,.36], lift:[.003,.006,.03],
              sky:{top:'#97aec5', horizon:'#34637c'}, fog:{color:'#305673', near:3, far:40, haze:.60}, caustics:true, uSat:.95 },
office:     { sun:null, key:{type:'ceiling-flat', color:'#f4f0e0', int:1.6}, lit:[1.6,1.44,1.02], shade:[.27,.45,.80 /*kobalt-Fill*/], lift:[.017,.014,.038],
              fog:{color:'#e6ded4', near:20, far:120, haze:.08}, uSat:.95 },
};
export const GRADES_V2: Record<Mood, { blackPt: string; whitePt: string; sat: number; vignette: number; bloom: { thr: number; int: number; radius?: number } }> = {
day:        { blackPt:'#2c1827', whitePt:'#e9eaea', sat:1.08, vignette:.84, bloom:{thr:1.0, int:.00} },
overcast:   { blackPt:'#312025', whitePt:'#d9dae3', sat:.80, vignette:.73, bloom:{thr:1.0, int:.00} },
canyon:     { blackPt:'#3d131a', whitePt:'#f5e7db', sat:1.20, vignette:.75, bloom:{thr:1.0, int:.00} },
golden:     { blackPt:'#3c1e24', whitePt:'#fdf6dc', sat:1.00, vignette:.82, bloom:{thr:1.0, int:.45, radius:.7} },   // Sonnenscheibe
stormNight: { blackPt:'#16185a', whitePt:'#9fa4dd', sat:1.30, vignette:.73, bloom:{thr:.90, int:.55, radius:.6} },    // p98 nur 0.70: Weiß capped
bulb:       { blackPt:'#25131a', whitePt:'#e7d8c6', sat:.95, vignette:.51, bloom:{thr:.85, int:.60, radius:.8} },     // Halo ~8 % Breite
neon:       { blackPt:'#13112c', whitePt:'#d3c6c1', sat:1.10, vignette:.38, bloom:{thr:.80, int:.80, radius:.9} },
underwater: { blackPt:'#0f152b', whitePt:'#9ab4c7', sat:.95, vignette:.42, bloom:{thr:.9, int:.30, radius:.8} },
office:     { blackPt:'#211e30', whitePt:'#e6ded4', sat:.95, vignette:.91, bloom:{thr:1.0, int:.00} },
};
/** lens blur cInf px @1080 by mood and shot size (Tag sharp; night/bulb/neon/underwater blur the background even in MS) */
export const DOF_V2: Record<Mood, { wide: number; ms: number; cu: number }> = {
  day: { wide: 0, ms: 4, cu: 12 }, overcast: { wide: 0, ms: 4, cu: 10 }, canyon: { wide: 0, ms: 3, cu: 10 }, office: { wide: 0, ms: 4, cu: 10 },
  golden: { wide: 3, ms: 8, cu: 13 }, stormNight: { wide: 4, ms: 10, cu: 13 }, bulb: { wide: 6, ms: 11, cu: 14 },
  neon: { wide: 6, ms: 11, cu: 14 }, underwater: { wide: 8, ms: 12, cu: 14 },
};
/** story-beat -> mood mapping seen in the references: setting day, escalation day/overcast, explanation switches
 *  location AND mood (night-blue / bulb interior / underwater infographic), payoff returns or goes golden. */
