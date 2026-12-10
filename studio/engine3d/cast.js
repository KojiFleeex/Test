// ===== Original 2D cast (SVG) =====
// Style family: huge white round heads with thick ink outlines, small pill/bean bodies in period
// costume, thin ink stick limbs with round mitt hands, flat colours + one soft shade side.
// viewBox 512 x 1024, feet at y≈1005. Returns an SVG string (used as a card texture).
// API: charSVG(role, expr = 'neutral', pose = 'idle', opts = {})
//   opts (all optional, '' = default): mouth: X S W O L (talk shapes) | eyes: half closed L R U D (blink / gaze)
//                                      legs: w1 (stride) w2 (left knee up) w3 (right knee up) | fx: '' or '2' (2nd phase of steam/sweat/laugh lines)
//   Card keys: 'role|expr|pose|mouth|eyes|legs|fx' (old 3-field keys still valid). Use cardKey()/svgForKey().
//   HANDS[pose] = { l:[x,y], r:[x,y] } hand centres in card SVG px (512x1024, y down) for parenting props.
//   roles: king prince guard sci sci2 court1 court2 court3 (+ any unknown role falls back to court1)
//   expr : neutral laugh happy shocked smug angry worried (+ sad sleepy)
//   pose : idle raise strike hold laugh shrug point hips carry (+ wave think)

import { lpSVG } from './lowpoly.js';

// cast style: 'bean' (S01/S02 original) or 'lowpoly' (our own look from S02 v2 on)
let CAST_STYLE = 'bean';
export function setCastStyle(st) { CAST_STYLE = st; }
export function castStyle() { return CAST_STYLE; }

const INK = '#191919';
const SKIN = '#FFFFFF';
const SKIN_SH = '#D9D6D2';
const ANGRY = '#9A5BD8';
const ANGRY_SH = '#6E3AAE';
const LW = 11;            // main outline weight
const LIMB = 13;          // stick limb weight

const CX = 256;
const HEAD = { cx: 256, cy: 262, rx: 166, ry: 156 };
const BODY = { top: 384, bot: 748 };

// ---------- helpers ----------
const f = (n) => Math.round(n * 10) / 10;
const ink = (w = LW) => `stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
function shade(hex, k) { // k<1 darker, k>1 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c) => Math.max(0, Math.min(255, Math.round(k < 1 ? c * k : c + (255 - c) * (k - 1))));
  return '#' + [m(r), m(g), m(b)].map(c => c.toString(16).padStart(2, '0')).join('');
}

// ---------- roles ----------
// hw = half width of the bean body, look = costume drawer
const ROLES = {
  king:   { coat: '#C9342F', hw: 128, legs: '#2A2230', shoe: '#3A1F14', hat: 'crown', hair: '#9A9AA6', stache: 'curl', beard: false, costume: 'robe' },
  prince: { coat: '#3168C2', hw: 108, legs: '#EDEDED', shoe: '#2A1A10', hat: 'beret', hair: '#5B3A1F', fringe: true, costume: 'doublet', sash: '#F0B531' },
  guard:  { coat: '#B23A2E', hw: 116, legs: '#33343D', shoe: '#1F1F1F', hat: 'kettle', costume: 'tabard', stubble: true },
  sci:    { coat: '#8A5C3A', hw: 108, legs: '#2E2E2E', shoe: '#1F1F1F', hat: null, hair: '#E6E6E6', tufts: true, specs: true, costume: 'labcoat' },
  sci2:   { coat: '#2F7A57', hw: 104, legs: '#2E2E2E', shoe: '#1F1F1F', hat: 'goggles', hair: '#C2703A', bun: true, costume: 'apron' },
  court1: { coat: '#6E4AAE', hw: 110, legs: '#F2F2F2', shoe: '#1F1F1F', hat: 'tricorn', hair: '#F4F1EA', wig: true, costume: 'frock', trim: '#F2D27A' },
  court2: { coat: '#E7AE2F', hw: 112, legs: '#2E2E2E', shoe: '#B8324A', hat: null, hair: '#EAD9AE', tall: true, costume: 'dress', trim: '#FFFFFF' },
  // --- S02 (chess Turk) ---
  napoleon: { coat: '#2C3F86', hw: 100, legs: '#F2F2F2', shoe: '#1F1F1F', hat: 'bicorn', hair: '#3A2A1E', fringe: true, costume: 'frock', trim: '#F2D27A' },
  empress:  { coat: '#86BDE2', hw: 118, legs: '#2E2E2E', shoe: '#C9A04A', hat: 'crown', hair: '#D8B878', tall: true, costume: 'dress', trim: '#FFFFFF' },
  franklin: { coat: '#8A6A44', hw: 114, legs: '#E8E0CC', shoe: '#2A1A10', hat: null, hair: '#E6E6E6', tufts: true, specs: true, costume: 'frock', trim: '#D9C9A0' },
  poe:      { coat: '#2A2A33', hw: 100, legs: '#2E2E2E', shoe: '#1F1F1F', hat: null, hair: '#1E1A1A', fringe: true, stache: 'thin', costume: 'frock', trim: '#BBBBBB' },
  showman:  { coat: '#2F8A5A', hw: 108, legs: '#F2F2F2', shoe: '#1F1F1F', hat: 'tricorn', hair: '#F4F1EA', wig: true, costume: 'frock', trim: '#F2D27A' },
  master:   { coat: '#D9CDB0', hw: 104, legs: '#4A3A2A', shoe: '#2A1A10', hat: null, hair: '#6A4428', fringe: true, costume: 'apron', stubble: true },
  turk:     { coat: '#B8352E', hw: 118, legs: '#3A2A20', shoe: '#E2B13C', hat: 'turban', hair: '#1E1A1A', beard: true, stache: 'curl', costume: 'kaftan', trim: '#F2C230' },
  // --- S03 (Carrington Event 1859) ---
  carrington: { coat: '#3A3550', hw: 104, legs: '#4A4A55', shoe: '#1F1F1F', hat: 'tophat', hair: '#7A4A2A', fringe: true, stache: 'thin', costume: 'frock', trim: '#D9C9A0' },
  operator:   { coat: '#E9E2CF', hw: 106, legs: '#3A3A44', shoe: '#2A1A10', hat: 'visor', hair: '#5A3A22', fringe: true, costume: 'apron', stache: 'curl' },
  operator2:  { coat: '#CFE0EA', hw: 102, legs: '#2E2E38', shoe: '#1F1F1F', hat: 'visor', hair: '#C2703A', fringe: true, costume: 'apron' },
  miner:      { coat: '#B8452E', hw: 116, legs: '#3A4A6A', shoe: '#4A3020', hat: 'slouch', hair: '#3A2A1E', beard: true, costume: 'tabard', stubble: true },
  miner2:     { coat: '#3F7A9A', hw: 108, legs: '#5A4A3A', shoe: '#4A3020', hat: 'slouch', hair: '#D8B878', fringe: true, costume: 'apron', stubble: true },
  engineer:   { coat: '#F28C1E', hw: 112, legs: '#2E3A5A', shoe: '#2A1A10', hat: 'hardhat', hair: '#3A2A1E', fringe: true, costume: 'tabard', trim: '#F2F2F2', stubble: true },
  builder:    { coat: '#C9A46A', hw: 118, legs: '#7A5232', shoe: '#5A3A22', hat: 'cap', hair: '#2A1E14', beard: true, costume: 'apron' },
  builder2:   { coat: '#8A9A5A', hw: 106, legs: '#7A5232', shoe: '#5A3A22', hat: null, hair: '#5A3A22', fringe: true, stubble: true, costume: 'tabard', trim: '#C9A46A' },
  labsci:     { coat: '#F2F4F8', hw: 104, legs: '#2E2E38', shoe: '#1F1F1F', hat: null, hair: '#2A1E1A', bun: true, specs: true, costume: 'labcoat' },
  pliny:      { coat: '#F2ECDC', hw: 114, legs: '#E8E0CC', shoe: '#7A5232', hat: 'wreath', hair: '#BDBDBD', tufts: true, costume: 'robe', trim: '#7A3A9A' },
  tourist:    { coat: '#E2465A', hw: 108, legs: '#3A6AAA', shoe: '#F2F2F2', hat: null, hair: '#C2703A', fringe: true, costume: 'apron', specs: true },
  elder:      { coat: '#C9A27A', hw: 112, legs: '#7A4E2D', shoe: '#7A4E2D', hat: 'feathers', hair: '#D8D8D8', tufts: true, beard: true, costume: 'kaftan', trim: '#8A3A2A' },
  carver:     { coat: '#B5734A', hw: 118, legs: '#6A4428', shoe: '#6A4428', hat: 'feathers', hair: '#1E1A1A', fringe: true, costume: 'apron' },
  carver2:    { coat: '#A8663E', hw: 110, legs: '#6A4428', shoe: '#6A4428', hat: null, hair: '#1E1A1A', bun: true, costume: 'tabard', trim: '#E8D9B0' },
  kid:        { coat: '#E2B13C', hw: 96, legs: '#7A4E2D', shoe: '#7A4E2D', hat: null, hair: '#1E1A1A', fringe: true, costume: 'apron' },
  arch1:      { coat: '#5A8A5A', hw: 108, legs: '#8A7050', shoe: '#4A3020', hat: 'sunhat', hair: '#7A4A2A', fringe: true, stubble: true, costume: 'apron' },
  arch2:      { coat: '#3F6FA8', hw: 106, legs: '#3A3A44', shoe: '#2A1A10', hat: null, hair: '#3A2A1E', fringe: true, specs: true, beard: true, costume: 'tabard', trim: '#F2F2F2' },
  explorer:   { coat: '#E8DCC0', hw: 110, legs: '#B8A47A', shoe: '#4A3020', hat: 'pith', hair: '#C2703A', stache: 'curl', costume: 'frock', trim: '#8A6A3E' },
  helper1:    { coat: '#D7263D', hw: 108, legs: '#2E3A5A', shoe: '#F2F2F2', hat: null, hair: '#1E1A1A', fringe: true, costume: 'apron' },
  helper2:    { coat: '#2E9C6A', hw: 112, legs: '#3A3A44', shoe: '#2A1A10', hat: 'cap', hair: '#3A2A1E', stubble: true, costume: 'tabard', trim: '#F2C230' },
  helper3:    { coat: '#F2C230', hw: 104, legs: '#3A6AAA', shoe: '#1F1F1F', hat: null, hair: '#C2703A', bun: true, costume: 'apron' },
  helper4:    { coat: '#7A3AAA', hw: 110, legs: '#2E2E38', shoe: '#F2F2F2', hat: 'sunhat', hair: '#1E1A1A', fringe: true, costume: 'apron' },
  helper5:    { coat: '#2E6FD0', hw: 114, legs: '#5A4A3A', shoe: '#4A3020', hat: null, hair: '#D8B878', tufts: true, beard: true, costume: 'tabard', trim: '#F2F2F2' },
  helper6:    { coat: '#F26A1E', hw: 102, legs: '#2E3A5A', shoe: '#1F1F1F', hat: 'feathers', hair: '#1E1A1A', fringe: true, costume: 'apron' },
  cook:       { coat: '#3FAF9A', hw: 110, legs: '#2E3A5A', shoe: '#F2F2F2', hat: null, hair: '#5A3A22', fringe: true, costume: 'apron', stache: 'thin' },
  lorz:       { coat: '#F4F4F4', hw: 104, legs: '#F4F4F4', shoe: '#1F1F1F', hat: null, hair: '#3A2A1E', fringe: true, costume: 'tabard', trim: '#2E6FD0' },
  hicks:      { coat: '#E8E0CC', hw: 102, legs: '#2A2A33', shoe: '#1F1F1F', hat: null, hair: '#5A3A22', fringe: true, stache: 'curl', costume: 'tabard', trim: '#B8352E' },
  trainer:    { coat: '#3A3550', hw: 112, legs: '#4A4A55', shoe: '#1F1F1F', hat: 'bowler', hair: '#3A2A1E', stache: 'thin', costume: 'frock', trim: '#D9C9A0' },
  trainer2:   { coat: '#6A4A3A', hw: 116, legs: '#3A3A44', shoe: '#1F1F1F', hat: 'bowler', hair: '#C2703A', beard: true, costume: 'frock', trim: '#E8D9B0' },
  carvajal:   { coat: '#F2F0E8', hw: 100, legs: '#6A5A4A', shoe: '#5A3A22', hat: 'beret', hair: '#1E1A1A', stache: 'thin', costume: 'apron' },
  taunyane:   { coat: '#2E9C6A', hw: 102, legs: '#F2F2F2', shoe: '#1F1F1F', hat: null, hair: '#1E1A1A', fringe: true, costume: 'tabard', trim: '#F2C230' },
  runner1:    { coat: '#D7263D', hw: 102, legs: '#F2F2F2', shoe: '#1F1F1F', hat: null, hair: '#D8B878', fringe: true, costume: 'tabard', trim: '#FFFFFF' },
  runner2:    { coat: '#2E6FD0', hw: 104, legs: '#2A2A33', shoe: '#1F1F1F', hat: null, hair: '#1E1A1A', fringe: true, stache: 'thin', costume: 'tabard', trim: '#FFFFFF' },
  runner3:    { coat: '#F2C230', hw: 100, legs: '#2A2A33', shoe: '#1F1F1F', hat: null, hair: '#C2703A', tufts: true, costume: 'tabard', trim: '#2A2A33' },
  sullivan:   { coat: '#2A2630', hw: 116, legs: '#3A3A44', shoe: '#1F1F1F', hat: 'tophat', hair: '#6A6A6A', stache: 'curl', costume: 'frock', trim: '#D9C9A0' },
  official:   { coat: '#3A4A6A', hw: 112, legs: '#E8E0CC', shoe: '#2A1A10', hat: 'boater', hair: '#5A3A22', fringe: true, stache: 'thin', costume: 'frock', trim: '#F2D27A' },
  driver:     { coat: '#8A6A4A', hw: 112, legs: '#4A3A2A', shoe: '#2A1A10', hat: 'goggles', hair: '#3A2A1E', stubble: true, costume: 'frock', trim: '#C9A46A' },
  lady:       { coat: '#E8A0B8', hw: 108, legs: '#2E2E2E', shoe: '#5A3A22', hat: 'boater', hair: '#7A4A2A', bun: true, costume: 'dress', trim: '#FFFFFF' },
  lady2:      { coat: '#8AC0E8', hw: 106, legs: '#2E2E2E', shoe: '#5A3A22', hat: 'boater', hair: '#D8B878', bun: true, costume: 'dress', trim: '#FFFFFF' },
  gent:       { coat: '#5A6A3A', hw: 112, legs: '#3A3A44', shoe: '#2A1A10', hat: 'bowler', hair: '#3A2A1E', stache: 'curl', costume: 'frock', trim: '#E8D9B0' },
  gent2:      { coat: '#C9A46A', hw: 110, legs: '#4A3A2A', shoe: '#2A1A10', hat: 'boater', hair: '#1E1A1A', fringe: true, costume: 'frock', trim: '#7A3A2A' },
  boy:        { coat: '#C8643A', hw: 94, legs: '#4A4A55', shoe: '#2A1A10', hat: 'cap', hair: '#C2703A', fringe: true, costume: 'apron' },
  // --- S07 (1925 Paris con: the Eiffel Tower sale) ---
  lustig:    { coat: '#23232E', hw: 104, legs: '#2E2E38', shoe: '#1A1A1A', hat: 'tophat', hair: '#3A2A1E', fringe: true, stache: 'thin', monocle: true, costume: 'frock', trim: '#B8352E' },
  poisson:   { coat: '#7A5A3A', hw: 128, legs: '#5A4632', shoe: '#2A1A10', hat: 'bowler', hair: '#5A3A22', tufts: true, beard: true, costume: 'frock', trim: '#E8D9B0' },
  dealer1:   { coat: '#4A5A6A', hw: 116, legs: '#3A3A44', shoe: '#1F1F1F', hat: 'fedora', hatC: '#6A5A4A', hair: '#2A1E14', stache: 'curl', costume: 'frock', trim: '#D9C9A0' },
  dealer2:   { coat: '#6A3A3A', hw: 110, legs: '#2E2E38', shoe: '#1F1F1F', hat: 'bowler', hair: '#BDBDBD', tufts: true, specs: true, costume: 'frock', trim: '#E8D9B0' },
  dealer3:   { coat: '#3A5A3A', hw: 120, legs: '#4A3A2A', shoe: '#2A1A10', hat: 'cap', hair: '#C2703A', stubble: true, costume: 'tabard', trim: '#C9A46A' },
  dealer4:   { coat: '#5A4A6A', hw: 108, legs: '#3A3A44', shoe: '#1F1F1F', hat: 'fedora', hatC: '#2E2E38', hair: '#1E1A1A', fringe: true, costume: 'frock', trim: '#C9C9C9' },
  dealer5:   { coat: '#8A7A5A', hw: 114, legs: '#5A4A3A', shoe: '#2A1A10', hat: 'boater', hair: '#7A4A2A', stache: 'thin', costume: 'frock', trim: '#5A3A22' },
  gendarme:  { coat: '#1E2A5A', hw: 112, legs: '#B8352E', shoe: '#1A1A1A', hat: 'kepi', hair: '#3A2A1E', stache: 'curl', costume: 'tabard', trim: '#F2D27A' },
  gendarme2: { coat: '#1E2A5A', hw: 106, legs: '#B8352E', shoe: '#1A1A1A', hat: 'kepi', hair: '#C2703A', fringe: true, costume: 'tabard', trim: '#F2D27A' },
  capone:    { coat: '#2E2E3A', hw: 126, legs: '#2E2E3A', shoe: '#E8E0CC', hat: 'fedora', hatC: '#E8E0CC', bandC: '#2A2A33', hair: '#1E1A1A', fringe: true, costume: 'frock', trim: '#F2ECDC' },
  goon:      { coat: '#3A3A44', hw: 130, legs: '#2E2E38', shoe: '#1A1A1A', hat: 'fedora', hatC: '#2A2A30', hair: '#1E1A1A', stubble: true, costume: 'frock', trim: '#8A8A8A' },
  waiter:    { coat: '#F4F4F4', hw: 102, legs: '#1E1E26', shoe: '#1A1A1A', hat: null, hair: '#1E1A1A', fringe: true, stache: 'curl', costume: 'apron', trim: '#1E1E26' },
  porter:    { coat: '#8A2A2A', hw: 112, legs: '#2E2E38', shoe: '#1A1A1A', hat: 'chauffeur', hatC: '#8A2A2A', hair: '#5A3A22', stubble: true, costume: 'tabard', trim: '#F2D27A' },
  flapper:   { coat: '#2E8A8A', hw: 100, legs: '#E8D8C8', shoe: '#B8352E', hat: 'cloche', hatC: '#B8352E', hair: '#1E1A1A', bun: true, costume: 'dress', trim: '#F2D27A' },
  flapper2:  { coat: '#E8C04A', hw: 104, legs: '#E8D8C8', shoe: '#2A1A10', hat: 'cloche', hatC: '#3A5A8A', hair: '#C2703A', bun: true, costume: 'dress', trim: '#FFFFFF' },
  artist:    { coat: '#C87A4A', hw: 106, legs: '#3A3A44', shoe: '#2A1A10', hat: 'beret', hair: '#1E1A1A', beard: true, costume: 'apron', trim: '#F2ECDC' },
  // --- S08 (1944-45 Ghost Army: inflatable tanks, sound trucks, Rhine deception) ---
  guard:     { coat: '#6B7044', hw: 118, legs: '#6B6A48', shoe: '#4A3220', hat: 'm1', hatC: '#5A6636', net: true, hair: '#5A3A22', fringe: true, stubble: true, costume: 'fatigues', stripes: 2 },
  gi1:       { coat: '#6B7044', hw: 112, legs: '#6B6A48', shoe: '#4A3220', hat: 'm1', hatC: '#5E6B3A', hair: '#C2703A', fringe: true, costume: 'fatigues' },
  gi2:       { coat: '#727648', hw: 120, legs: '#6B6A48', shoe: '#4A3220', hat: 'm1', hatC: '#56633A', hair: '#1E1A1A', stache: 'thin', costume: 'fatigues' },
  gi3:       { coat: '#686C40', hw: 108, legs: '#6B6A48', shoe: '#4A3220', hat: 'garrison', hair: '#D8B878', fringe: true, specs: true, costume: 'fatigues' },
  gi4:       { coat: '#6E7246', hw: 124, legs: '#6B6A48', shoe: '#4A3220', hat: 'm1', hatC: '#5A6636', net: true, hair: '#3A2A1E', stubble: true, costume: 'fatigues' },
  sarge:     { coat: '#6B7044', hw: 126, legs: '#6B6A48', shoe: '#4A3220', hat: 'm1', hatC: '#4E5A30', hair: '#6A6A6A', stache: 'curl', costume: 'fatigues', stripes: 3 },
  painter:   { coat: '#6B7044', hw: 106, legs: '#6B6A48', shoe: '#4A3220', hat: 'beret', hair: '#1E1A1A', beard: true, costume: 'fatigues' },
  designer:  { coat: '#727648', hw: 104, legs: '#6B6A48', shoe: '#4A3220', hat: 'garrison', hair: '#3A2A1E', fringe: true, stache: 'thin', costume: 'fatigues' },
  radioman:  { coat: '#6B7044', hw: 110, legs: '#6B6A48', shoe: '#4A3220', hat: 'headset', hair: '#5A3A22', fringe: true, specs: true, costume: 'fatigues' },
  general:   { coat: '#5A5E3A', hw: 130, legs: '#7A6A50', shoe: '#2A1A10', hat: 'm1gen', hatC: '#4E5A30', hair: '#BDBDBD', stache: 'curl', costume: 'fatigues', medals: 9 },
  cyclist1:  { coat: '#2E4A8A', hw: 112, legs: '#4A4038', shoe: '#2A1A10', hat: 'beret', hair: '#3A2A1E', stache: 'curl', costume: 'apron', trim: '#F2ECDC' },
  cyclist2:  { coat: '#B8633A', hw: 118, legs: '#3A3A44', shoe: '#2A1A10', hat: 'flatcap', hatC: '#6A5A44', hair: '#6A6A6A', beard: true, costume: 'frock', trim: '#E8D9B0' },
  scout:     { coat: '#6A7068', hw: 114, legs: '#5A5E58', shoe: '#1A1A1A', hat: 'stahl', hatC: '#626862', hair: '#D8B878', costume: 'fatigues', belt: '#2A2A26' },
  scout2:    { coat: '#646A62', hw: 122, legs: '#5A5E58', shoe: '#1A1A1A', hat: 'stahl', hatC: '#5A605A', hair: '#3A2A1E', stache: 'thin', costume: 'fatigues', belt: '#2A2A26' },
  villager:  { coat: '#8A3A4A', hw: 106, legs: '#2E2E38', shoe: '#2A1A10', hat: null, hair: '#7A4A2A', bun: true, costume: 'dress', trim: '#FFFFFF' },
  spy:       { coat: '#6A5A44', hw: 110, legs: '#3A3A44', shoe: '#1A1A1A', hat: 'fedora', hatC: '#3A3A36', hair: '#1E1A1A', stache: 'thin', costume: 'frock', trim: '#C9C9C9' },
  court3: { coat: '#2A9C98', hw: 110, legs: '#F2F2F2', shoe: '#1F1F1F', hat: 'bicorn', hair: '#5A3A22', queue: true, costume: 'frock', trim: '#F2F2F2', stache: 'thin' },
};

// ---------- poses ----------
// hand positions + elbow points (arm is a smooth curve through the elbow). sh: shoulder y offset
const SY = 468;
const POSES = {
  idle:   { L: [104, 700], Le: [112, 590], R: [408, 700], Re: [400, 590] },
  raise:  { L: [58, 118], Le: [70, 300], R: [454, 118], Re: [442, 300] },
  strike: { L: [306, 640], Le: [180, 610], R: [348, 624], Re: [400, 560] },
  hold:   { L: [104, 700], Le: [112, 590], R: [440, 590], Re: [430, 560] },
  laugh:  { L: [206, 640], Le: [110, 600], R: [306, 640], Re: [402, 600] },
  shrug:  { L: [52, 500], Le: [104, 600], R: [460, 500], Re: [408, 600] },
  point:  { L: [104, 700], Le: [112, 590], R: [498, 430], Re: [430, 450] },
  hips:   { L: [150, 612], Le: [56, 560], R: [362, 612], Re: [456, 560] },
  carry:  { L: [330, 560], Le: [220, 620], R: [392, 540], Re: [440, 600] },
  wave:   { L: [104, 700], Le: [112, 590], R: [470, 236], Re: [450, 360] },
  think:  { L: [210, 640], Le: [120, 610], R: [318, 392], Re: [430, 560] },
  // --- added: talking gestures, emotion poses, prop-holding poses ---
  gesture:  { L: [104, 700], Le: [112, 590], R: [468, 520], Re: [440, 610] },   // open hand out at chest height (explaining)
  gesture2: { L: [44, 520], Le: [72, 610], R: [408, 700], Re: [400, 590] },     // same, left hand
  fists:    { L: [72, 356], Le: [30, 500], R: [440, 356], Re: [482, 500] },    // angry fists up beside the head
  cheeks:   { L: [118, 330], Le: [52, 470], R: [394, 330], Re: [460, 470] },    // shocked: hands to the cheeks
  swing_up:   { L: [104, 700], Le: [112, 590], R: [430, 150], Re: [470, 330] }, // hammer raised (hand up right, above head)
  swing_down: { L: [104, 700], Le: [112, 590], R: [470, 690], Re: [470, 560] }, // hammer struck down/forward (hand low right)
  hold_out: { L: [104, 700], Le: [112, 590], R: [330, 560], Re: [430, 600] },   // arm extended forward, presenting (hand in front of belly-right)
  pinch:    { L: [104, 700], Le: [112, 590], R: [380, 410], Re: [440, 540] },   // hand raised to eye height, pinching something small
  swingA:   { L: [70, 660], Le: [96, 570], R: [440, 640], Re: [420, 560] },     // walk arm swing (used automatically with legs w2)
  swingB:   { L: [72, 640], Le: [92, 560], R: [442, 660], Re: [416, 570] },     // walk arm swing (legs w3)
  // --- S07 motion pass: partner poses for cyclic arm animation (act() blends A<->B) ---
  wave2:    { L: [104, 700], Le: [112, 590], R: [396, 226], Re: [446, 366] },   // wave, hand swung inward
  raise2:   { L: [34, 250], Le: [44, 400], R: [478, 250], Re: [468, 400] },     // raise, arms half down (cheer pump)
  point2:   { L: [104, 700], Le: [112, 590], R: [486, 470], Re: [424, 476] },   // point, jab back
  gesture3: { L: [150, 560], Le: [70, 620], R: [362, 560], Re: [442, 620] },    // both hands open in front (explaining)
  clap:     { L: [236, 560], Le: [120, 610], R: [276, 560], Re: [392, 610] },   // hands together
  clap2:    { L: [190, 540], Le: [104, 610], R: [322, 540], Re: [408, 610] },   // hands apart
  fists2:   { L: [88, 430], Le: [36, 540], R: [424, 430], Re: [476, 540] },     // fists, pumped down
  shrug2:   { L: [70, 560], Le: [104, 620], R: [442, 560], Re: [408, 620] },    // shrug, shoulders dropping
  // --- S08 (refs: specific gestures sell the beat) ---
  salute:   { L: [104, 700], Le: [112, 590], R: [372, 168], Re: [486, 300] },   // military salute: fingertips at the right brow
  listen:   { L: [104, 700], Le: [112, 590], R: [436, 276], Re: [488, 430] },   // hand cupped behind the ear
  shush:    { L: [104, 700], Le: [112, 590], R: [262, 352], Re: [410, 520] },   // finger to the lips
  flex:     { L: [104, 700], Le: [112, 590], R: [430, 300], Re: [500, 430] },   // one arm flexed up (strong!)
};
// partner pose for the cyclic arm animations (wave hand, cheer pumps, clapping, jabbing, talking hands)
export const POSE_CYCLE = { wave: 'wave2', raise: 'raise2', point: 'point2', fists: 'fists2', clap: 'clap2', gesture: 'gesture3', shrug: 'shrug2', laugh: 'clap' };
// 'A>B.k' = blend of two poses, k in tenths (0..12, >10 overshoots) — pose tweens + cycles without new pose tables
export function poseOf(pose) {
  if (POSES[pose]) return POSES[pose];
  const m = /^(\w+)>(\w+)\.(\d+)$/.exec(pose || '');
  if (!m) return POSES.idle;
  const A = POSES[m[1]] || POSES.idle, B = POSES[m[2]] || POSES.idle, k = +m[3] / 10;
  const L = (a, b) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  return { L: L(A.L, B.L), Le: L(A.Le, B.Le), R: L(A.R, B.R), Re: L(A.Re, B.Re) };
}
export function poseName(pose) { const m = /^(\w+)>(\w+)\.(\d+)$/.exec(pose || ''); return m ? (+m[3] >= 5 ? m[2] : m[1]) : pose; }
// gait legs 'g0'..'g7' (walk) / 'r0'..'r7' (run): 8-phase cycle; idle arms swing opposite to the same-side leg
export function gaitArms(legs) {
  const run = legs[0] === 'r', ph = +legs[1] / 8 * Math.PI * 2, P = {};
  for (const sd of [-1, 1]) {
    const a = sd * Math.sin(ph), cx = 256;          // +1 = this arm forward
    const [h, e] = run
      ? [[cx + sd * (104 - 14 * a), 566 - 70 * a], [cx + sd * (140 + 8 * a), 616 - 26 * a]]
      : [[cx + sd * (156 + 30 * a), 694 - 40 * Math.max(0, a) + 12 * Math.min(0, a)], [cx + sd * (148 + 10 * a), 588 - 10 * a]];
    if (sd < 0) { P.L = h; P.Le = e; } else { P.R = h; P.Re = e; }
  }
  return P;
}
const _HANDS = Object.fromEntries(Object.entries(POSES).map(([k, P]) => [k, { l: P.L.slice(), r: P.R.slice() }]));
// hand centres per pose (SVG px of the 512x1024 card, origin top-left). l = character's right side drawn on the
// viewer's left. Pinch/hold poses: the prop should sit at r. Note: mirrored cards (scale.x<0) swap sides in world.
export const HANDS = new Proxy(_HANDS, { get: (o, k) => o[k] || (typeof k === 'string' && k.includes('>') ? (P => ({ l: P.L.slice(), r: P.R.slice() }))(poseOf(k)) : undefined) });

// limb through elbow: quadratic control so the curve passes through e at t=.5
function arm(s, e, h, w = LIMB) {
  const c = [2 * e[0] - (s[0] + h[0]) / 2, 2 * e[1] - (s[1] + h[1]) / 2];
  return `<path d="M${f(s[0])},${f(s[1])} Q${f(c[0])},${f(c[1])} ${f(h[0])},${f(h[1])}" fill="none" ${ink(w)}/>`;
}
function mitt(x, y, r = 17, angry = false) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${angry ? ANGRY : SKIN}" ${ink(7)}/>` +
    `<path d="M${f(x + r * .1)},${f(y + r * .55)} a${r * .7},${r * .7} 0 0 0 ${f(r * .5)},${f(-r * .7)}" fill="none" stroke="${angry ? ANGRY_SH : SKIN_SH}" stroke-width="5" stroke-linecap="round"/>`;
}

// ---------- body ----------
function bodyPath(hw, top = BODY.top, bot = BODY.bot, flare = 0) {
  const mid = (top + bot) / 2 + 20, bw = hw + flare;
  return `M${CX},${top} C${CX + hw * .92},${top} ${CX + hw},${top + 70} ${CX + hw},${mid - 40} ` +
    `C${CX + bw},${bot - 70} ${CX + bw * .75},${bot} ${CX},${bot} ` +
    `C${CX - bw * .75},${bot} ${CX - bw},${bot - 70} ${CX - hw},${mid - 40} ` +
    `C${CX - hw},${top + 70} ${CX - hw * .92},${top} ${CX},${top} Z`;
}

function costume(r, d) {
  const hw = r.hw, c = r.coat, dk = shade(c, .7);
  const T = BODY.top, B = BODY.bot;
  let s = '';
  switch (r.costume) {
    case 'robe': {
      // ermine front panel + hem, gold chain with medallion
      s += `<path d="M${CX - 34},${T} L${CX - 44},${B + 10} L${CX + 44},${B + 10} L${CX + 34},${T}Z" fill="#FFFFFF"/>`;
      s += `<path d="M${CX - hw - 10},${B - 70} Q${CX},${B - 40} ${CX + hw + 10},${B - 70} L${CX + hw + 10},${B + 10} L${CX - hw - 10},${B + 10}Z" fill="#FFFFFF"/>`;
      s += `<path d="M${CX - hw - 10},${B - 70} Q${CX},${B - 40} ${CX + hw + 10},${B - 70}" fill="none" stroke="${INK}" stroke-width="6"/>`;
      s += `<path d="M${CX - 34},${T + 30} L${CX - 40},${B - 50} M${CX + 34},${T + 30} L${CX + 40},${B - 50}" stroke="${INK}" stroke-width="6"/>`;
      for (const [x, y] of [[-14, 470], [14, 540], [-12, 610], [12, 680], [-70, 722], [-20, 735], [40, 732], [88, 720]])
        s += `<path d="M${CX + x},${y} l0,14 M${CX + x - 5},${y + 3} l10,0" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      s += `<path d="M${CX - 88},${T + 34} Q${CX},${T + 150} ${CX + 88},${T + 34}" fill="none" stroke="#F2C230" stroke-width="10" stroke-dasharray="2 14" stroke-linecap="round"/>`;
      s += `<path d="M${CX - 88},${T + 34} Q${CX},${T + 150} ${CX + 88},${T + 34}" fill="none" stroke="${INK}" stroke-width="3" opacity=".35"/>`;
      s += `<circle cx="${CX}" cy="${T + 104}" r="22" fill="#F2C230" ${ink(6)}/><circle cx="${CX}" cy="${T + 104}" r="8" fill="#D7263D"/>`;
      break;
    }
    case 'kaftan': {
      // open front with gold borders, wide striped sash
      s += `<path d="M${CX - 30},${T} L${CX - 52},${B + 10} L${CX + 52},${B + 10} L${CX + 30},${T}Z" fill="${shade(c, 1.35)}"/>`;
      s += `<path d="M${CX - 30},${T} L${CX - 52},${B + 10} M${CX + 30},${T} L${CX + 52},${B + 10}" stroke="${r.trim}" stroke-width="16"/>`;
      s += `<path d="M${CX - 30},${T} L${CX - 52},${B + 10} M${CX + 30},${T} L${CX + 52},${B + 10}" stroke="${INK}" stroke-width="4" opacity=".5"/>`;
      s += `<path d="M${CX - hw - 10},${T + 170} Q${CX},${T + 196} ${CX + hw + 10},${T + 170} L${CX + hw + 10},${T + 226} Q${CX},${T + 252} ${CX - hw - 10},${T + 226}Z" fill="#2E6FB8" ${ink(7)}/>`;
      s += `<path d="M${CX - hw - 10},${T + 198} Q${CX},${T + 224} ${CX + hw + 10},${T + 198}" fill="none" stroke="${r.trim}" stroke-width="8"/>`;
      s += `<path d="M${CX - hw - 10},${B - 40} Q${CX},${B - 10} ${CX + hw + 10},${B - 40}" fill="none" stroke="${r.trim}" stroke-width="12"/>`;
      break;
    }
    case 'doublet': {
      s += `<path d="M${CX - hw - 10},${B - 120} L${CX + hw + 10},${B - 120}" stroke="${dk}" stroke-width="22"/>`;
      s += `<path d="M${CX - hw - 10},${B - 132} L${CX + hw + 10},${B - 132} M${CX - hw - 10},${B - 108} L${CX + hw + 10},${B - 108}" stroke="${INK}" stroke-width="5"/>`;
      s += `<path d="M${CX - 46},${T + 6} Q${CX},${T + 40} ${CX + 46},${T + 6} L${CX + 30},${T + 34} Q${CX},${T + 54} ${CX - 30},${T + 34}Z" fill="#FFFFFF" ${ink(6)}/>`;
      s += `<path d="M${CX - hw + 6},${T + 70} L${CX + hw - 4},${B - 140}" stroke="${r.sash}" stroke-width="34"/>`;
      s += `<path d="M${CX - hw + 2},${T + 52} L${CX + hw},${B - 160} M${CX - hw + 10},${T + 88} L${CX + hw - 10},${B - 120}" stroke="${INK}" stroke-width="5"/>`;
      s += `<circle cx="${CX - 50}" cy="${T + 140}" r="16" fill="#F2C230" ${ink(5)}/>`;
      for (let i = 0; i < 3; i++) s += `<circle cx="${CX + 4}" cy="${T + 230 + i * 44}" r="7" fill="#F2C230" ${ink(3)}/>`;
      break;
    }
    case 'tabard': {
      // chainmail texture under a red tabard
      for (let y = T + 40; y < B - 10; y += 22) for (let x = CX - hw; x < CX + hw; x += 24)
        s += `<path d="M${x + ((y / 22) % 2) * 12},${y} q12,12 24,0" fill="none" stroke="#7D8590" stroke-width="4"/>`;
      s += `<path d="M${CX - 72},${T + 18} L${CX + 72},${T + 18} L${CX + 78},${B - 30} L${CX},${B - 4} L${CX - 78},${B - 30}Z" fill="${c}" ${ink(7)}/>`;
      s += `<path d="M${CX - 72},${T + 40} L${CX + 72},${T + 40}" stroke="${dk}" stroke-width="10"/>`;
      s += `<circle cx="${CX}" cy="${T + 160}" r="34" fill="#F2C230" ${ink(6)}/>`;
      s += `<path d="M${CX},${T + 136} L${CX + 8},${T + 154} L${CX + 26},${T + 158} L${CX + 10},${T + 170} L${CX + 14},${T + 188} L${CX},${T + 178} L${CX - 14},${T + 188} L${CX - 10},${T + 170} L${CX - 26},${T + 158} L${CX - 8},${T + 154}Z" fill="${c}" ${ink(3)}/>`;
      s += `<path d="M${CX - hw - 10},${B - 110} L${CX + hw + 10},${B - 110}" stroke="#4A2E1C" stroke-width="20"/>`;
      s += `<rect x="${CX - 18}" y="${B - 124}" width="36" height="28" rx="4" fill="#C9CED6" ${ink(5)}/>`;
      break;
    }
    case 'labcoat': {
      // long open coat over a waistcoat, bow tie
      s += `<path d="M${CX - 40},${T} L${CX - 30},${B} L${CX + 30},${B} L${CX + 40},${T}Z" fill="#E9DFC9"/>`;
      s += `<path d="M${CX - 40},${T + 10} L${CX - 30},${B - 10} M${CX + 40},${T + 10} L${CX + 30},${B - 10}" stroke="${INK}" stroke-width="7"/>`;
      s += `<path d="M${CX - 40},${T + 8} L${CX - 80},${T + 110} L${CX - 36},${T + 120}Z M${CX + 40},${T + 8} L${CX + 80},${T + 110} L${CX + 36},${T + 120}Z" fill="${dk}" ${ink(6)}/>`;
      s += `<path d="M${CX - 26},${T + 30} L${CX},${T + 44} L${CX + 26},${T + 30} L${CX + 26},${T + 60} L${CX},${T + 46} L${CX - 26},${T + 60}Z" fill="#B8324A" ${ink(5)}/>`;
      for (let i = 0; i < 4; i++) s += `<circle cx="${CX}" cy="${T + 110 + i * 50}" r="6" fill="${INK}"/>`;
      s += `<rect x="${CX + 50}" y="${T + 150}" width="44" height="40" rx="6" fill="${dk}" ${ink(5)}/>`;
      s += `<path d="M${CX + 62},${T + 150} l0,-36" stroke="#2E6FD0" stroke-width="7" stroke-linecap="round"/><path d="M${CX + 78},${T + 150} l4,-28" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    }
    case 'apron': {
      s += `<path d="M${CX - 58},${T + 70} L${CX + 58},${T + 70} L${CX + 72},${B - 20} Q${CX},${B + 4} ${CX - 72},${B - 20}Z" fill="#F4F1EA" ${ink(7)}/>`;
      s += `<path d="M${CX - 58},${T + 72} L${CX - hw + 10},${T + 20} M${CX + 58},${T + 72} L${CX + hw - 10},${T + 20}" stroke="#F4F1EA" stroke-width="12"/>`;
      s += `<path d="M${CX - hw},${T + 210} L${CX + hw},${T + 210}" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="${CX - 34}" y="${T + 240}" width="68" height="48" rx="6" fill="none" ${ink(6)}/>`;
      s += `<path d="M${CX - 30},${T + 6} L${CX},${T + 34} L${CX + 30},${T + 6}" fill="none" ${ink(6)}/>`;
      // little flask in pocket
      s += `<path d="M${CX - 12},${T + 244} l0,-26 l-12,-20 l48,0 l-12,20 l0,26" fill="#7FD6E8" ${ink(5)}/>`;
      break;
    }
    case 'frock': {
      s += `<path d="M${CX - 44},${T + 4} Q${CX},${T + 60} ${CX + 44},${T + 4} L${CX + 34},${B - 4} L${CX - 34},${B - 4}Z" fill="#FFFFFF"/>`;
      s += `<path d="M${CX - 44},${T + 6} L${CX - 34},${B - 4} M${CX + 44},${T + 6} L${CX + 34},${B - 4}" stroke="${INK}" stroke-width="7"/>`;
      s += `<path d="M${CX - 44},${T + 6} L${CX - 34},${B - 4}" stroke="${r.trim}" stroke-width="3" transform="translate(-10,0)"/>`;
      s += `<path d="M${CX + 44},${T + 6} L${CX + 34},${B - 4}" stroke="${r.trim}" stroke-width="3" transform="translate(10,0)"/>`;
      s += `<path d="M${CX - 30},${T + 20} Q${CX - 12},${T + 70} ${CX},${T + 100} Q${CX + 12},${T + 70} ${CX + 30},${T + 20}" fill="#FFFFFF" ${ink(5)}/>`;
      s += `<path d="M${CX - 16},${T + 48} Q${CX},${T + 60} ${CX + 16},${T + 48} M${CX - 10},${T + 72} Q${CX},${T + 80} ${CX + 10},${T + 72}" fill="none" ${ink(4)}/>`;
      for (let i = 0; i < 4; i++) s += `<circle cx="${CX - 56}" cy="${T + 130 + i * 48}" r="7" fill="${r.trim}" ${ink(3)}/><circle cx="${CX + 56}" cy="${T + 130 + i * 48}" r="7" fill="${r.trim}" ${ink(3)}/>`;
      s += `<path d="M${CX - hw + 14},${B - 150} q30,-14 54,6 M${CX + hw - 14},${B - 150} q-30,-14 -54,6" fill="none" ${ink(6)}/>`;
      break;
    }
    case 'dress': {
      s += `<path d="M${CX - 56},${T + 14} Q${CX},${T + 70} ${CX + 56},${T + 14}" fill="none" stroke="${r.trim}" stroke-width="16"/>`;
      s += `<path d="M${CX - 56},${T + 4} Q${CX},${T + 80} ${CX + 56},${T + 4}" fill="none" ${ink(5)}/>`;
      for (let i = 0; i < 7; i++) { const t = (i + .5) / 7, x = CX - 50 + 100 * t, y = T + 16 + 46 * (1 - Math.pow(2 * t - 1, 2)); s += `<circle cx="${f(x)}" cy="${f(y + 14)}" r="7" fill="#FFFFFF" ${ink(3)}/>`; }
      s += `<path d="M${CX - hw},${T + 170} Q${CX},${T + 196} ${CX + hw},${T + 170}" fill="none" stroke="#B8324A" stroke-width="18"/>`;
      s += `<path d="M${CX - 18},${T + 176} l-30,-22 l0,44Z M${CX + 18},${T + 176} l30,-22 l0,44Z" fill="#B8324A" ${ink(5)}/><circle cx="${CX}" cy="${T + 178}" r="12" fill="#B8324A" ${ink(5)}/>`;
      for (const [x, y] of [[-80, 640], [-20, 600], [50, 650], [90, 590], [-60, 560], [10, 700], [-110, 700], [110, 690]])
        s += `<circle cx="${CX + x}" cy="${y}" r="8" fill="${shade(c, 1.45)}"/>`;
      s += `<path d="M${CX - hw - 30},${B - 40} Q${CX},${B - 4} ${CX + hw + 30},${B - 40}" fill="none" stroke="${r.trim}" stroke-width="12"/>`;
      break;
    }
  }
  return s;
}

// ---------- hair (behind head) and hair caps (over head) ----------
function hairBack(r) {
  const { cx, cy } = HEAD;
  let s = '';
  if (r.wig) for (const sd of [-1, 1]) for (let i = 0; i < 3; i++)
    s += `<circle cx="${cx + sd * (166 + (i % 2) * 8)}" cy="${cy - 40 + i * 50}" r="38" fill="${r.hair}" ${ink(8)}/>`;
  if (r.queue) s += `<path d="M${cx + 120},${cy + 60} Q${cx + 190},${cy + 140} ${cx + 160},${cy + 220}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="M${cx + 120},${cy + 60} Q${cx + 190},${cy + 140} ${cx + 160},${cy + 220}" fill="none" stroke="${r.hair}" stroke-width="16" stroke-linecap="round"/><path d="M${cx + 170},${cy + 150} l-30,-10 l6,30Z M${cx + 170},${cy + 150} l30,-8 l-8,28Z" fill="${INK}"/>`;
  if (r.tall) {
    s += `<ellipse cx="${cx}" cy="${cy - 146}" rx="112" ry="98" fill="${r.hair}" ${ink(LW)}/>`;
    s += `<path d="M${cx - 70},${cy - 196} q40,-26 80,0 M${cx - 10},${cy - 222} q36,-20 70,6 M${cx - 86},${cy - 146} q30,-24 64,-6" fill="none" stroke="${shade(r.hair, .72)}" stroke-width="8" stroke-linecap="round"/>`;
    s += `<path d="M${cx + 70},${cy - 222} l40,-24 l6,40Z M${cx + 70},${cy - 222} l44,10 l-24,30Z" fill="#E45C8C" ${ink(6)}/><circle cx="${cx + 72}" cy="${cy - 220}" r="11" fill="#E45C8C" ${ink(5)}/>`;
  }
  if (r.bun) s += `<circle cx="${cx}" cy="${cy - 160}" r="44" fill="${r.hair}" ${ink(LW)}/>`;
  return s;
}
function hairFront(r) {
  const { cx, cy, rx, ry } = HEAD;
  let s = '';
  if (r.tufts) {
    for (const sd of [-1, 1]) s += `<path d="M${cx + sd * 120},${cy - 120} q${sd * 70},-10 ${sd * 66},40 q${sd * 40},10 ${sd * 30},56 q${sd * 34},20 ${sd * 10},58 q${sd * -30},10 ${sd * -50},-10 Z" fill="${r.hair}" ${ink(8)}/>`;
    s += `<path d="M${cx - 20},${cy - ry + 4} q10,-34 30,-26 q4,-20 26,-8" fill="none" ${ink(8)}/>`;
  }
  if (r.fringe || r.bun) s += `<path d="M${cx - rx + 18},${cy - 50} Q${cx - rx + 10},${cy - ry - 10} ${cx},${cy - ry - 4} Q${cx + rx - 10},${cy - ry - 10} ${cx + rx - 18},${cy - 50} Q${cx + 60},${cy - 110} ${cx + 10},${cy - 92} Q${cx - 60},${cy - 120} ${cx - rx + 18},${cy - 50}Z" fill="${r.hair}" ${ink(9)}/>`;
  if (r.hat === 'crown' || r.hat === 'tricorn' || r.hat === 'bicorn') {
    // little side hair under the hat
    if (!r.wig) for (const sd of [-1, 1]) s += `<path d="M${cx + sd * (rx - 30)},${cy - 110} q${sd * 40},30 ${sd * 30},90 q${sd * -24},-10 ${sd * -40},-40Z" fill="${r.hair}" ${ink(7)}/>`;
  }
  return s;
}

// ---------- hats ----------
function hat(r) {
  const { cx, cy, ry } = HEAD, top = cy - ry; // ≈106
  switch (r.hat) {
    case 'turban':
      return `<path d="M${cx - 168},${top + 74} Q${cx - 190},${top - 40} ${cx - 90},${top - 92} Q${cx},${top - 130} ${cx + 90},${top - 92} Q${cx + 190},${top - 40} ${cx + 168},${top + 74} Q${cx},${top + 40} ${cx - 168},${top + 74}Z" fill="#F4EEDC" ${ink(LW)}/>` +
        `<path d="M${cx - 160},${top + 30} Q${cx - 20},${top - 40} ${cx + 150},${top - 50} M${cx - 150},${top - 10} Q${cx},${top - 80} ${cx + 120},${top - 84} M${cx - 166},${top + 60} Q${cx + 10},${top} ${cx + 166},${top + 2}" fill="none" stroke="#C9BFA4" stroke-width="9" stroke-linecap="round"/>` +
        `<path d="M${cx + 40},${top - 100} Q${cx + 170},${top - 60} ${cx + 168},${top + 74} Q${cx + 100},${top + 54} ${cx + 60},${top + 56}Z" fill="#000" opacity=".16"/>` +
        `<path d="M${cx + 6},${top - 60} Q${cx - 10},${top - 170} ${cx + 70},${top - 200} Q${cx + 40},${top - 130} ${cx + 30},${top - 60}Z" fill="#FFFFFF" ${ink(7)}/>` +
        `<ellipse cx="${cx + 14}" cy="${top - 40}" rx="26" ry="32" fill="#D7263D" ${ink(7)}/><circle cx="${cx + 6}" cy="${top - 50}" r="7" fill="#fff" opacity=".8"/>`;
    case 'crown':
      return `<path d="M${cx - 104},${top + 56} L${cx - 116},${top - 56} L${cx - 56},${top - 6} L${cx},${top - 86} L${cx + 56},${top - 6} L${cx + 116},${top - 56} L${cx + 104},${top + 56} Q${cx},${top + 74} ${cx - 104},${top + 56}Z" fill="#F4C531" ${ink(LW)}/>` +
        `<path d="M${cx + 30},${top - 30} L${cx + 60},${top + 4} L${cx + 104},${top - 30} L${cx + 98},${top + 56} Q${cx + 60},${top + 64} ${cx + 30},${top + 66}Z" fill="#D29A17" opacity=".55"/>` +
        `<path d="M${cx - 106},${top + 26} Q${cx},${top + 44} ${cx + 106},${top + 26}" fill="none" ${ink(6)}/>` +
        `<circle cx="${cx}" cy="${top + 18}" r="16" fill="#D7263D" ${ink(6)}/><circle cx="${cx - 64}" cy="${top + 16}" r="11" fill="#2E86DE" ${ink(5)}/><circle cx="${cx + 64}" cy="${top + 16}" r="11" fill="#2E86DE" ${ink(5)}/>` +
        [[-116, -56], [0, -86], [116, -56]].map(([x, y]) => `<circle cx="${cx + x}" cy="${top + y}" r="11" fill="#F4C531" ${ink(6)}/>`).join('');
    case 'beret':
      return `<path d="M${cx - 150},${top + 40} Q${cx - 150},${top - 50} ${cx - 10},${top - 54} Q${cx + 150},${top - 50} ${cx + 160},${top + 30} Q${cx + 20},${top + 66} ${cx - 150},${top + 40}Z" fill="#7A1F3D" ${ink(LW)}/>` +
        `<path d="M${cx + 40},${top - 50} Q${cx + 150},${top - 46} ${cx + 160},${top + 30} Q${cx + 110},${top + 44} ${cx + 70},${top + 50}Z" fill="#561429" opacity=".6"/>` +
        `<path d="M${cx - 146},${top + 40} Q${cx + 10},${top + 70} ${cx + 160},${top + 30}" fill="none" stroke="#F0B531" stroke-width="10"/>` +
        `<path d="M${cx + 70},${top + 10} Q${cx + 120},${top - 96} ${cx + 226},${top - 92} Q${cx + 176},${top - 40} ${cx + 96},${top + 14}Z" fill="#FFFFFF" ${ink(8)}/>` +
        `<path d="M${cx + 86},${top + 10} Q${cx + 136},${top - 60} ${cx + 206},${top - 86}" fill="none" ${ink(4)}/>` +
        `<circle cx="${cx + 80}" cy="${top + 18}" r="14" fill="#F0B531" ${ink(5)}/>`;
    case 'kettle':
      return `<path d="M${cx - 150},${top + 70} Q${cx - 150},${top - 64} ${cx},${top - 70} Q${cx + 150},${top - 64} ${cx + 150},${top + 70}Z" fill="#AEB5BF" ${ink(LW)}/>` +
        `<path d="M${cx + 60},${top - 60} Q${cx + 150},${top - 40} ${cx + 150},${top + 70} L${cx + 90},${top + 70} Q${cx + 100},${top - 20} ${cx + 60},${top - 60}Z" fill="#7F8792" opacity=".6"/>` +
        `<path d="M${cx - 110},${top - 10} Q${cx - 90},${top - 50} ${cx - 40},${top - 58}" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity=".8"/>` +
        `<path d="M${cx - 214},${top + 86} Q${cx},${top + 40} ${cx + 214},${top + 86} Q${cx + 200},${top + 104} ${cx + 160},${top + 96} Q${cx},${top + 66} ${cx - 160},${top + 96} Q${cx - 200},${top + 104} ${cx - 214},${top + 86}Z" fill="#C9CED6" ${ink(LW - 1)}/>` +
        `<path d="M${cx},${top - 70} L${cx},${top + 50}" stroke="${INK}" stroke-width="7"/>` +
        `<path d="M${cx - 6},${top - 68} Q${cx + 10},${top - 110} ${cx + 96},${top - 100} Q${cx + 60},${top - 80} ${cx + 34},${top - 64}Z" fill="#D2352B" ${ink(8)}/>`;
    case 'goggles':
      return `<path d="M${cx - 162},${top + 50} Q${cx},${top + 14} ${cx + 162},${top + 50}" fill="none" stroke="${INK}" stroke-width="30"/>` +
        `<path d="M${cx - 162},${top + 50} Q${cx},${top + 14} ${cx + 162},${top + 50}" fill="none" stroke="#5A3A22" stroke-width="16"/>` +
        [-54, 54].map(x => `<circle cx="${cx + x}" cy="${top + 34}" r="40" fill="#C9CED6" ${ink(9)}/><circle cx="${cx + x}" cy="${top + 34}" r="24" fill="#7FD6E8" ${ink(6)}/><path d="M${cx + x - 12},${top + 50} q6,-8 14,-8" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`).join('');
    case 'tricorn':
      return `<path d="M${cx - 196},${top + 64} Q${cx - 150},${top - 64} ${cx},${top - 50} Q${cx + 150},${top - 64} ${cx + 196},${top + 64} Q${cx + 120},${top + 20} ${cx},${top + 46} Q${cx - 120},${top + 20} ${cx - 196},${top + 64}Z" fill="#23232D" ${ink(LW)}/>` +
        `<path d="M${cx - 170},${top + 44} Q${cx - 120},${top + 10} ${cx},${top + 32} Q${cx + 120},${top + 10} ${cx + 170},${top + 44}" fill="none" stroke="#F2D27A" stroke-width="8"/>` +
        `<path d="M${cx + 40},${top - 40} Q${cx + 150},${top - 60} ${cx + 180},${top + 50} Q${cx + 110},${top + 20} ${cx + 60},${top + 30}Z" fill="#000" opacity=".25"/>` +
        `<circle cx="${cx - 100}" cy="${top + 10}" r="18" fill="#FFFFFF" ${ink(6)}/>`;
    case 'bicorn':
      return `<path d="M${cx - 210},${top + 50} Q${cx - 120},${top - 20} ${cx},${top - 74} Q${cx + 120},${top - 20} ${cx + 210},${top + 50} Q${cx},${top + 30} ${cx - 210},${top + 50}Z" fill="#3B2A4A" ${ink(LW)}/>` +
        `<path d="M${cx - 190},${top + 40} Q${cx},${top + 18} ${cx + 190},${top + 40}" fill="none" stroke="#F2D27A" stroke-width="9"/>` +
        `<path d="M${cx + 20},${top - 66} Q${cx + 120},${top - 20} ${cx + 200},${top + 44} Q${cx + 100},${top + 30} ${cx + 30},${top + 30}Z" fill="#000" opacity=".25"/>` +
        `<path d="M${cx - 150},${top + 20} Q${cx - 190},${top - 40} ${cx - 140},${top - 60} Q${cx - 140},${top - 20} ${cx - 110},${top + 10}Z" fill="#F4F1EA" ${ink(7)}/>` +
        `<rect x="${cx - 24}" y="${top - 20}" width="48" height="26" rx="6" fill="#F2D27A" ${ink(6)}/>`;
  }
  return '';
}

// ---------- face ----------
function face(expr, r, o = {}) {
  const { cx, cy } = HEAD;
  const ex = 58, ey = cy + 14;            // eye offset / height
  const by = cy - 40;                     // brow height
  const my = cy + 90;                     // mouth height
  const purple = expr === 'angry';
  let s = '';
  const eye = (x, sd) => {
    switch (expr) {
      case 'laugh': return `<path d="M${x - 24},${ey + 8} Q${x},${ey - 26} ${x + 24},${ey + 8}" fill="none" ${ink(11)}/>`;
      case 'sleepy': return `<path d="M${x - 22},${ey + 2} Q${x},${ey + 16} ${x + 22},${ey + 2}" fill="none" ${ink(10)}/>`;
      case 'shocked': return `<circle cx="${x}" cy="${ey - 6}" r="32" fill="#FFFFFF" ${ink(8)}/><circle cx="${x + sd * -3}" cy="${ey - 4}" r="7" fill="${INK}"/>`;
      case 'smug': return `<path d="M${x - 22},${ey - 2} L${x + 22},${ey - 2} Q${x + 20},${ey + 20} ${x},${ey + 20} Q${x - 20},${ey + 20} ${x - 22},${ey - 2}Z" fill="${INK}"/><path d="M${x - 28},${ey - 4} L${x + 28},${ey - 4}" ${ink(8)}/>`;
      case 'angry': return `<path d="M${x - 18},${ey - 10 + sd * -8} L${x + 18},${ey - 10 + sd * 8} Q${x + 14},${ey + 20} ${x},${ey + 20} Q${x - 14},${ey + 20} ${x - 18},${ey - 10 + sd * -8}Z" fill="${INK}" transform="scale(${sd},1) translate(${sd === 1 ? 0 : -2 * x},0)"/>`;
      case 'worried': return `<ellipse cx="${x}" cy="${ey}" rx="12" ry="17" fill="${INK}"/><circle cx="${x - 4}" cy="${ey - 6}" r="4" fill="#fff"/>`;
      case 'sad': return `<ellipse cx="${x}" cy="${ey + 4}" rx="11" ry="15" fill="${INK}"/><path d="M${x - 22},${ey - 10} L${x + 22},${ey - 10}" ${ink(6)}/>`;
      case 'happy': return `<ellipse cx="${x}" cy="${ey}" rx="13" ry="18" fill="${INK}"/><circle cx="${x - 4}" cy="${ey - 7}" r="4.5" fill="#fff"/>`;
      default: return `<ellipse cx="${x}" cy="${ey}" rx="12" ry="17" fill="${INK}"/>`;
    }
  };
  // angry eyes: simple slanted half-ovals (inner corners lower)
  const skinC = purple ? ANGRY : SKIN;
  const gz = { L: [-13, 0], R: [13, 0], U: [0, -9], D: [0, 9] }[o.eyes] || [0, 0];
  const closedEyes = expr === 'laugh' || expr === 'sleepy';
  if (o.eyes === 'closed' && !closedEyes) {
    for (const sd of [-1, 1]) {
      const x = cx + sd * ex;
      const tilt = purple ? sd * -6 : 0;
      s += `<path d="M${x - 24},${ey + 2 - tilt} Q${x},${ey + 12} ${x + 24},${ey + 2 + tilt}" fill="none" ${ink(9)}/>`;
    }
  } else if (purple) {
    for (const sd of [-1, 1]) {
      const x = cx + sd * ex, inner = x - sd * 20, outer = x + sd * 20;
      s += `<path d="M${outer},${ey - 14} L${inner},${ey - 2} Q${inner + sd * 2},${ey + 20} ${x},${ey + 20} Q${outer},${ey + 18} ${outer},${ey - 14}Z" fill="${INK}"/>`;
    }
  } else s += `<g transform="translate(${gz[0]},${gz[1]})">` + eye(cx - ex, -1) + eye(cx + ex, 1) + `</g>`;
  if (o.eyes === 'half' && !closedEyes) {  // upper lid down to the eye centre
    for (const sd of [-1, 1]) {
      const x = cx + sd * ex, h = expr === 'shocked' ? 44 : 30, yl = expr === 'shocked' ? ey - 4 : ey;
      s += `<rect x="${x - 36}" y="${yl - h}" width="72" height="${h}" fill="${skinC}"/><path d="M${x - 26},${yl} L${x + 26},${yl}" ${ink(8)}/>`;
    }
  }

  // brows: [inner y offset, outer y offset]
  const BR = {
    neutral: [4, 0], happy: [-10, -6], laugh: [-14, -10], shocked: [-34, -28], smug: null,
    angry: [26, -10], worried: [-20, 8], sad: [-16, 10], sleepy: [8, 6],
  }[expr] || [4, 0];
  const brow = (sd, bi, bo) => {
    const xi = cx + sd * 26, xo = cx + sd * 92;
    return `<path d="M${xi},${by + bi} Q${(xi + xo) / 2},${by + (bi + bo) / 2 - 6} ${xo},${by + bo}" fill="none" ${ink(14)}/>`;
  };
  if (BR) s += brow(-1, ...BR) + brow(1, ...BR);
  else s += brow(-1, 6, 4) + brow(1, -24, -30); // smug: one brow raised

  // mouth
  const m = ink(10);
  if (o.mouth) s += talkMouth(expr, o.mouth, cx, my);
  else switch (expr) {
    case 'neutral': s += `<path d="M${cx - 22},${my + 4} Q${cx},${my - 6} ${cx + 22},${my + 4}" fill="none" ${m}/>`; break;
    case 'sleepy': s += `<ellipse cx="${cx + 6}" cy="${my}" rx="12" ry="9" fill="${INK}"/>`; break;
    case 'sad': s += `<path d="M${cx - 30},${my + 10} Q${cx},${my - 14} ${cx + 30},${my + 10}" fill="none" ${m}/>`; break;
    case 'happy': s += `<path d="M${cx - 40},${my - 10} Q${cx},${my + 30} ${cx + 40},${my - 10}" fill="none" ${m}/>`; break;
    case 'smug': s += `<path d="M${cx - 30},${my + 6} Q${cx + 8},${my + 14} ${cx + 38},${my - 14}" fill="none" ${m}/>`; break;
    case 'worried': s += `<path d="M${cx - 34},${my + 4} q8.5,-12 17,0 q8.5,12 17,0 q8.5,-12 17,0 q8.5,12 17,0" fill="none" ${ink(8)}/>`; break;
    case 'shocked': s += `<ellipse cx="${cx}" cy="${my + 10}" rx="20" ry="27" fill="#5A1A1A" ${ink(8)}/><ellipse cx="${cx}" cy="${my + 26}" rx="11" ry="6" fill="#E46A6A"/>`; break;
    case 'laugh': {
      const w = 62, top = my - 22, bot = my + 52;
      s += `<path d="M${cx - w},${top} Q${cx},${top + 10} ${cx + w},${top} Q${cx + w - 6},${bot} ${cx},${bot} Q${cx - w + 6},${bot} ${cx - w},${top}Z" fill="#5A1A1A" ${ink(9)}/>`;
      s += `<clipPath id="mclip"><path d="M${cx - w},${top} Q${cx},${top + 10} ${cx + w},${top} Q${cx + w - 6},${bot} ${cx},${bot} Q${cx - w + 6},${bot} ${cx - w},${top}Z"/></clipPath>`;
      s += `<g clip-path="url(#mclip)"><rect x="${cx - w}" y="${top}" width="${2 * w}" height="20" fill="#FFFFFF"/><path d="M${cx - w},${top + 20} L${cx + w},${top + 20}" stroke="${INK}" stroke-width="4"/><ellipse cx="${cx}" cy="${bot + 4}" rx="34" ry="22" fill="#E46A6A"/></g>`;
      s += `<path d="M${cx - w},${top} Q${cx},${top + 10} ${cx + w},${top} Q${cx + w - 6},${bot} ${cx},${bot} Q${cx - w + 6},${bot} ${cx - w},${top}Z" fill="none" ${ink(9)}/>`;
      break;
    }
    case 'angry': {
      const w = 46, h = 40, y0 = my - 16;
      s += `<rect x="${cx - w}" y="${y0}" width="${2 * w}" height="${h}" rx="10" fill="#FFFFFF" ${ink(8)}/>`;
      s += `<path d="M${cx - w},${y0 + h / 2} L${cx + w},${y0 + h / 2}` + [-23, 0, 23].map(d => ` M${cx + d},${y0} L${cx + d},${y0 + h}`).join('') + `" stroke="${INK}" stroke-width="5"/>`;
      break;
    }
  }
  // facial hair (drawn over mouth top)
  if (r.beard) s += `<path d="M${cx - 120},${cy + 40} Q${cx - 110},${cy + 150} ${cx - 40},${cy + 200} Q${cx},${cy + 250} ${cx + 40},${cy + 200} Q${cx + 110},${cy + 150} ${cx + 120},${cy + 40} Q${cx + 100},${cy + 120} ${cx + 50},${my + 30} Q${cx},${my + 50} ${cx - 50},${my + 30} Q${cx - 100},${cy + 120} ${cx - 120},${cy + 40}Z" fill="${r.hair}" ${ink(7)}/>`;
  if (r.stache === 'curl') s += `<path d="M${cx},${my - 30} Q${cx - 30},${my - 48} ${cx - 62},${my - 26} Q${cx - 86},${my - 10} ${cx - 92},${my - 34} Q${cx - 84},${my + 2} ${cx - 56},${my - 6} Q${cx - 24},${my - 12} ${cx},${my - 22} Q${cx + 24},${my - 12} ${cx + 56},${my - 6} Q${cx + 84},${my + 2} ${cx + 92},${my - 34} Q${cx + 86},${my - 10} ${cx + 62},${my - 26} Q${cx + 30},${my - 48} ${cx},${my - 30}Z" fill="${r.hair}" ${ink(6)}/>`;
  if (r.stache === 'thin') s += `<path d="M${cx - 48},${my - 30} Q${cx - 22},${my - 46} ${cx},${my - 36} Q${cx + 22},${my - 46} ${cx + 48},${my - 30}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  if (r.stubble) for (const [x, y] of [[-70, 40], [-56, 56], [-84, 60], [70, 42], [58, 58], [84, 62], [-40, 70], [40, 72], [-24, 92], [24, 92]])
    s += `<circle cx="${cx + x}" cy="${cy + y + 30}" r="2.6" fill="${INK}" opacity=".6"/>`;
  if (r.specs) {
    for (const sd of [-1, 1]) s += `<circle cx="${cx + sd * ex}" cy="${ey - 2}" r="40" fill="#FFFFFF" fill-opacity=".18" ${ink(7)}/>`;
    s += `<path d="M${cx - 18},${ey - 8} Q${cx},${ey - 18} ${cx + 18},${ey - 8}" fill="none" ${ink(6)}/>`;
  }
  // cheeks
  if (expr === 'laugh' || expr === 'happy') for (const sd of [-1, 1]) s += `<ellipse cx="${cx + sd * 100}" cy="${cy + 50}" rx="24" ry="13" fill="#F29C9C" opacity=".55"/>`;
  return s;
}

// ---------- talking mouth shapes (measured on refs: closed line, small slit, wide flat, round O, large open) ----------
const MOUTH_IN = '#5A1A1A', TONGUE = '#E46A6A';
function talkMouth(expr, k, cx, my) {
  const m = ink(10);
  if (expr === 'angry') {  // gritted teeth box, opening grows
    const d = { X: [44, 26, 0], S: [46, 34, 6], W: [52, 46, 14], O: [40, 52, 18], L: [54, 60, 24] }[k] || [44, 26, 0];
    const [w, h, gap] = d, y0 = my - 16;
    let s = `<rect x="${cx - w}" y="${y0}" width="${2 * w}" height="${h}" rx="10" fill="#FFFFFF" ${ink(8)}/>`;
    if (gap) s += `<rect x="${cx - w + 5}" y="${y0 + (h - gap) / 2}" width="${2 * w - 10}" height="${gap}" fill="${MOUTH_IN}"/>`;
    const th = (h - gap) / 2;
    s += `<path d="` + [-w / 2, 0, w / 2].map(dx => `M${cx + dx},${y0} L${cx + dx},${y0 + th} M${cx + dx},${y0 + h - th} L${cx + dx},${y0 + h}`).join(' ') +
      (gap ? '' : ` M${cx - w},${y0 + h / 2} L${cx + w},${y0 + h / 2}`) + `" stroke="${INK}" stroke-width="5"/>`;
    return s;
  }
  const smiley = expr === 'happy' || expr === 'laugh' || expr === 'smug';
  const sad = expr === 'sad' || expr === 'worried';
  switch (k) {
    case 'X':
      if (smiley) return `<path d="M${cx - 34},${my - 6} Q${cx},${my + 22} ${cx + 34},${my - 6}" fill="none" ${m}/>`;
      if (sad) return `<path d="M${cx - 26},${my + 8} Q${cx},${my - 10} ${cx + 26},${my + 8}" fill="none" ${m}/>`;
      if (expr === 'shocked') return `<ellipse cx="${cx}" cy="${my + 6}" rx="11" ry="13" fill="${MOUTH_IN}" ${ink(7)}/>`;
      return `<path d="M${cx - 22},${my + 2} L${cx + 22},${my + 2}" fill="none" ${m}/>`;
    case 'S': {
      const c = smiley ? 6 : sad ? -4 : 0;
      return `<path d="M${cx - 26},${my - c} Q${cx},${my + 14 + c} ${cx + 26},${my - c} Q${cx},${my - 6} ${cx - 26},${my - c}Z" fill="${MOUTH_IN}" ${ink(7)}/>`;
    }
    case 'W': {  // wide flat open, top teeth
      const w = 40, top = my - 10 - (smiley ? 6 : 0), bot = my + 24, c = smiley ? 10 : sad ? -6 : 0;
      const P = `M${cx - w},${top + c} Q${cx},${top - c * .3} ${cx + w},${top + c} Q${cx + w - 4},${bot} ${cx},${bot} Q${cx - w + 4},${bot} ${cx - w},${top + c}Z`;
      return `<path d="${P}" fill="${MOUTH_IN}"/><ellipse cx="${cx}" cy="${bot - 4}" rx="20" ry="8" fill="${TONGUE}"/>` +
        `<path d="M${cx - w + 8},${top + c + 4} Q${cx},${top + 4} ${cx + w - 8},${top + c + 4}" fill="none" stroke="#FFFFFF" stroke-width="9"/><path d="${P}" fill="none" ${ink(8)}/>`;
    }
    case 'O':
      return `<ellipse cx="${cx}" cy="${my + 8}" rx="19" ry="24" fill="${MOUTH_IN}" ${ink(8)}/><ellipse cx="${cx}" cy="${my + 22}" rx="10" ry="6" fill="${TONGUE}"/>`;
    case 'L': {
      const w = smiley ? 50 : 34, top = my - 18, bot = my + 46;
      const P = smiley ? `M${cx - w},${top} Q${cx},${top + 8} ${cx + w},${top} Q${cx + w - 6},${bot} ${cx},${bot} Q${cx - w + 6},${bot} ${cx - w},${top}Z`
        : `M${cx},${top} C${cx + w * 1.3},${top} ${cx + w * 1.1},${bot} ${cx},${bot} C${cx - w * 1.1},${bot} ${cx - w * 1.3},${top} ${cx},${top}Z`;
      return `<path d="${P}" fill="${MOUTH_IN}"/><ellipse cx="${cx}" cy="${bot - 8}" rx="${w * .55}" ry="12" fill="${TONGUE}"/>` +
        `<path d="M${cx - w * .7},${top + 8} Q${cx},${top + 2} ${cx + w * .7},${top + 8}" fill="none" stroke="#FFFFFF" stroke-width="10"/><path d="${P}" fill="none" ${ink(9)}/>`;
    }
  }
  return '';
}

// ---------- extras: steam, sweat, laugh shakes ----------
function puff(x, y, k = 1) {
  const c = [[0, 0, 30], [28, -12, 24], [-26, -8, 22], [6, -30, 22]];
  return `<g transform="translate(${x},${y}) scale(${k})">` + c.map(([a, b, rr]) => `<circle cx="${a}" cy="${b}" r="${rr}" fill="#FFFFFF" ${ink(7)}/>`).join('') +
    c.map(([a, b, rr]) => `<circle cx="${a}" cy="${b}" r="${rr - 3.5}" fill="#FFFFFF"/>`).join('') +
    `<path d="M-14,8 Q8,16 26,2" fill="none" stroke="${SKIN_SH}" stroke-width="7" stroke-linecap="round"/></g>`;
}
function extras(expr, fx = '') {
  const { cx, cy, rx, ry } = HEAD;
  const p2 = fx === '2';
  if (expr === 'angry' && p2) return puff(cx - rx - 30, cy - ry + 20, 1.25) + puff(cx + rx + 28, cy - ry + 66, .8) + puff(cx + rx + 44, cy - ry - 10, .55) +
    `<path d="M${cx - rx + 20},${cy - ry + 70} l-26,-10 M${cx + rx - 20},${cy - ry + 66} l26,-10" ${ink(8)}/>`;
  if (expr === 'worried' && p2) return `<g transform="translate(6,34)"><path d="M${cx + 122},${cy - 124} Q${cx + 150},${cy - 82} ${cx + 144},${cy - 62} Q${cx + 134},${cy - 40} ${cx + 112},${cy - 50} Q${cx + 96},${cy - 62} ${cx + 106},${cy - 84} Z" transform="translate(22,82)" fill="#8FD3FF" ${ink(6)}/><path transform="translate(22,82)" d="M${cx + 116},${cy - 72} q2,-10 8,-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  if (expr === 'laugh' && p2) return [-1, 1].map(sd => `<path d="M${cx + sd * (rx + 26)},${cy - 52} l${sd * 30},-20 M${cx + sd * (rx + 32)},${cy + 6} l${sd * 36},4 M${cx + sd * (rx + 22)},${cy + 52} l${sd * 28},20" ${ink(8)}/>`).join('');
  if (expr === 'shocked' && p2) return [-1, 1].map(sd => `<path d="M${cx + sd * (rx - 4)},${cy - ry - 14} l${sd * 22},-34 M${cx + sd * (rx + 24)},${cy - ry + 30} l${sd * 36},-18" ${ink(8)}/>`).join('');
  if (expr === 'angry') return puff(cx - rx - 14, cy - ry + 50, 1.05) + puff(cx + rx + 14, cy - ry + 40, 1.05) +
    `<path d="M${cx - rx + 20},${cy - ry + 70} l-20,-14 M${cx + rx - 20},${cy - ry + 66} l20,-14" ${ink(8)}/>`;
  if (expr === 'worried') return `<path d="M${cx + 122},${cy - 124} Q${cx + 150},${cy - 82} ${cx + 144},${cy - 62} Q${cx + 134},${cy - 40} ${cx + 112},${cy - 50} Q${cx + 96},${cy - 62} ${cx + 106},${cy - 84} Z" transform="translate(22,82)" fill="#8FD3FF" ${ink(6)}/><path transform="translate(22,82)" d="M${cx + 116},${cy - 72} q2,-10 8,-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if (expr === 'laugh') return [-1, 1].map(sd => `<path d="M${cx + sd * (rx + 18)},${cy - 40} l${sd * 26},-14 M${cx + sd * (rx + 24)},${cy} l${sd * 30},0 M${cx + sd * (rx + 18)},${cy + 40} l${sd * 26},14" ${ink(8)}/>`).join('');
  if (expr === 'shocked') return [-1, 1].map(sd => `<path d="M${cx + sd * (rx - 10)},${cy - ry - 4} l${sd * 18},-28 M${cx + sd * (rx + 16)},${cy - ry + 34} l${sd * 30},-16" ${ink(8)}/>`).join('');
  if (expr === 'sleepy') return `<text x="${cx + rx - 10}" y="${cy - ry + 10}" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="54" fill="#fff" stroke="${INK}" stroke-width="6" paint-order="stroke">z</text>`;
  return '';
}

// ---------- main ----------
export function charSVG(role, expr = 'neutral', pose = 'idle', o = {}) {
  o = o || {};
  const r = ROLES[role] || ROLES.court1;
  const legs = o.legs || '';
  // walking with an idle pose: arms swing opposite to the lifted leg
  if ((!pose || pose === 'idle') && (legs === 'w2' || legs === 'w3')) pose = legs === 'w2' ? 'swingA' : 'swingB';
  let P = poseOf(pose);
  if ((!pose || pose === 'idle') && /^[gr][0-7]$/.test(legs)) P = gaitArms(legs);
  if (CAST_STYLE === 'lowpoly') return lpSVG(r, role, expr, poseName(pose), P, o);
  pose = poseName(pose);
  const { cx, cy, rx, ry } = HEAD;
  const purple = expr === 'angry';
  const skin = purple ? ANGRY : SKIN, skinSh = purple ? ANGRY_SH : SKIN_SH;
  const dress = r.costume === 'dress', robe = r.costume === 'robe';
  const hw = r.hw, flare = dress ? 54 : robe ? 14 : 0;
  const bot = dress ? BODY.bot + 30 : BODY.bot;
  const body = bodyPath(hw, BODY.top, bot, flare);
  const headP = `M${cx - rx},${cy} A${rx},${ry} 0 1 0 ${cx + rx},${cy} A${rx},${ry} 0 1 0 ${cx - rx},${cy}Z`;
  let s = `<defs>` +
    `<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>` +
    `<filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter>` +
    `<clipPath id="bclip"><path d="${body}"/></clipPath><clipPath id="hclip"><path d="${headP}"/></clipPath></defs>`;

  // legs + shoes (thin stick legs, slight outward bend)
  const lx = 48, legTop = bot - 30, footY = 992;
  for (const sd of [-1, 1]) {
    const x0 = cx + sd * lx;
    // foot position + knee control per leg frame (sd=-1 is the leg on the viewer's left)
    let x1 = cx + sd * (lx + 6), fy = footY, kx = x0 + sd * 10, ky = (legTop + footY) / 2, rot = 0;
    if (legs === 'w1') { x1 = cx + sd * (lx + 44); kx = x0 + sd * 30; rot = sd * 8; }
    const up = (legs === 'w2' && sd === -1) || (legs === 'w3' && sd === 1);
    if (up) { x1 = cx + sd * (lx - 6); fy = footY - 62; kx = x0 + sd * 74; ky = legTop + 90; rot = sd * -14; }
    else if (legs === 'w2' || legs === 'w3') { x1 = cx + sd * (lx - 4); kx = x0 - sd * 6; }
    s += `<path d="M${x0},${legTop} Q${kx},${ky} ${x1},${fy - 6}" fill="none" ${ink(LIMB)}/>`;
    s += `<path transform="rotate(${rot} ${x1} ${fy})" d="M${x1 - sd * 14},${fy - 14} Q${x1 + sd * 10},${fy - 26} ${x1 + sd * 40},${fy - 6} Q${x1 + sd * 44},${fy + 10} ${x1 + sd * 20},${fy + 10} L${x1 - sd * 14},${fy + 10} Q${x1 - sd * 24},${fy - 2} ${x1 - sd * 14},${fy - 14}Z" fill="${r.shoe}" ${ink(6)}/>`;
  }
  // hair behind head
  s += hairBack(r);
  // body
  s += `<path d="${body}" fill="${r.coat}"/>`;
  s += `<g clip-path="url(#bclip)">${costume(r)}` +
    // one-side soft shade (right) + soft shadow of the head on the shoulders
    `<ellipse cx="${cx + hw + 20}" cy="${(BODY.top + bot) / 2 + 30}" rx="${hw * .62}" ry="${(bot - BODY.top) * .7}" fill="#000" opacity=".22" filter="url(#soft)"/>` +
    `<ellipse cx="${cx + 10}" cy="${BODY.top + 4}" rx="${hw * 1.05}" ry="46" fill="#000" opacity=".2" filter="url(#soft2)"/>` +
    `<ellipse cx="${cx - hw * .7}" cy="${BODY.top + 120}" rx="18" ry="60" fill="#fff" opacity=".18" filter="url(#soft2)"/></g>`;
  s += `<path d="${body}" fill="none" ${ink(LW)}/>`;

  // arms + mitts (shoulders at the bean's upper sides)
  const shL = [cx - hw + 14, SY], shR = [cx + hw - 14, SY];
  s += arm(shL, P.Le, P.L) + arm(shR, P.Re, P.R);
  s += mitt(P.L[0], P.L[1], 17, purple) + mitt(P.R[0], P.R[1], 17, purple);

  // head: flat fill + soft shade on the right/lower side + faint rim light
  s += `<path d="${headP}" fill="${skin}"/>`;
  s += `<g clip-path="url(#hclip)"><ellipse cx="${cx + rx * .95}" cy="${cy + ry * .35}" rx="${rx * .55}" ry="${ry * 1.1}" fill="${skinSh}" opacity=".9" filter="url(#soft)"/>` +
    `<ellipse cx="${cx + 20}" cy="${cy + ry + 10}" rx="${rx}" ry="36" fill="${skinSh}" opacity=".6" filter="url(#soft2)"/></g>`;
  s += `<path d="${headP}" fill="none" ${ink(LW + 1)}/>`;
  s += hairFront(r);
  s += face(expr, r, o);
  s += hat(r);
  // pose-specific front mitt (think: hand on chin over the head)
  if (pose === 'think' || pose === 'cheeks' || pose === 'pinch' || pose === 'fists' || pose === 'swing_up' || pose === 'salute' || pose === 'listen' || pose === 'shush')
    s += (pose === 'cheeks' || pose === 'fists' ? mitt(P.L[0], P.L[1], 17, purple) : '') + mitt(P.R[0], P.R[1], 17, purple);
  s += extras(expr, o.fx);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="1024" viewBox="0 0 512 1024">${s}</svg>`;
}

export const CAST_ROLES = Object.keys(ROLES);
export const CAST_EXPRS = ['neutral', 'laugh', 'happy', 'shocked', 'smug', 'angry', 'worried', 'sad', 'sleepy',
  'excited', 'determined', 'exhausted', 'dizzy', 'scared', 'suspicious', 'proud', 'surprised', 'disgusted'];   // 2nd row: lowpoly only
export const CAST_POSES = Object.keys(POSES);
export const CAST_MOUTHS = ['X', 'S', 'W', 'O', 'L'];
export const CAST_EYES = ['half', 'closed', 'L', 'R', 'U', 'D'];
export const CAST_LEGS = ['w1', 'w2', 'w3', ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => ['g' + i, 'r' + i])];

// ---------- card keys ----------
// 'role|expr|pose|mouth|eyes|legs|fx' — trailing empty fields are dropped, so plain looks keep the old 3-field key.
export function cardKey(role, expr = 'neutral', pose = 'idle', o = {}) {
  const f = [role, expr || 'neutral', pose || 'idle', o.mouth || '', o.eyes || '', o.legs || '', o.fx || ''];
  while (f.length > 3 && !f[f.length - 1]) f.pop();
  return f.join('|');
}
export function parseKey(key) {
  const [role, expr, pose, mouth = '', eyes = '', legs = '', fx = ''] = key.split('|');
  return { role, expr, pose, o: { mouth, eyes, legs, fx } };
}
export function svgForKey(key) { const k = parseKey(key); return charSVG(k.role, k.expr, k.pose, k.o); }
