// SANDBOX TEST (ZEDRIG): pose sheet. Slot i = 1 s per case, 4 Zeds (0, 3/4, side, back) in a row.
import buildZed from '../chars/zed.js';
export const CASES = [
  ['stand', { pose: 'stand' }],
  ['strain_floor0', { pose: 'strain_up', up: 0 }],
  ['strain_floor1', { pose: 'strain_up', up: 1 }],
  ['strain_bed', { pose: 'strain_up', strainMode: 'bed', up: .6 }],
  ['knees_buckle', { pose: 'knees_buckle' }],
  ['stiff_fall', { pose: 'stiff_fall', fallA: .7 }],
  ['lie_back', { pose: 'lie_back' }],
  ['lie_front', { pose: 'lie_front' }],
  ['lie_side', { pose: 'lie_side' }],
  ['crawl', { pose: 'crawl', phase: .1 }],
  ['kneel', { pose: 'kneel' }],
  ['sit', { pose: 'sit' }],
  ['climb_step', { pose: 'climb_step', stepH: .2 }],
  ['hold_two_hands', { pose: 'hold_two_hands' }],
  ['drink_tilt', { pose: 'drink_tilt', drink: .8 }],
  ['jump', { pose: 'jump', jumpH: .4 }],
  ['rub_head', { pose: 'rub_head' }],
  ['thumbs_up', { pose: 'thumbs_up', armHang: 1 }],
  ['flex', { pose: 'flex' }],
  ['sag', { pose: 'stand', sag: 1, expr: 'pain' }],
  ['dense', { pose: 'lie_back', dense: 1 }],
  ['faces', null],
];
export default function build(S) {
  const { V, R } = S;
  const Z = [S.chars.zed, ...[1, 2, 3].map(() => buildZed(S.ctx))];
  const ROT = [0, -.8, -Math.PI / 2, Math.PI];
  const FACES = [{ expr: 'determined', mouth: 'S' }, { expr: 'pain', eyes: 'squeeze', mouth: 'W', sweat: 1 }, { expr: 'happy', mouth: 'L' }, { expr: 'skeptical' },
    { expr: 'panic' }, { eyes: 'tunnel' }, { eyes: 'half', sag: 1 }, { eyes: 'closed', mouth: 'O' }];
  return [{ start: 0, name: 'posesheet', fn(T, t) {
    const st = S.use('A', t); const i = Math.min(CASES.length - 1, Math.floor(t)); const [name, p] = CASES[i];
    const lying = /lie|fall|strain|crawl|thumbs|dense/.test(name);
    const gap = lying ? 2.1 : 1.25;
    if (name === 'faces') {
      Z.forEach((z, j) => { const f = FACES[(j + (t % 1 > .5 ? 4 : 0))]; z.pose(Object.assign({ pos: [st.origin.x + (j - 1.5) * 1.25, 0, 0], rotY: -.25, blink: false }, f), 5); });
      S.lights.focus(V(st.origin.x, 1.1, 0)); S.cam(() => R.frameAt([st.origin.x, 1.3, 0], { dist: 6.2, yaw: 0, dy: .2, fov: 30, screen: [.5, .5] }), T);
      return { focus: V(st.origin.x, 1.3, 0) };
    }
    Z.forEach((z, j) => z.pose(Object.assign({ pos: [st.origin.x + (j - 1.5) * gap, 0, 0], rotY: ROT[j], blink: false }, p), 5 + (t % 1)));
    S.lights.focus(V(st.origin.x, .8, 0));
    const yaw = t % 1 > .5 ? .55 : .12;
    S.cam(() => R.frameAt([st.origin.x, lying ? .35 : .8, 0], { dist: lying ? 10 : 7.2, yaw, dy: lying ? 3.2 : .7, fov: 30, screen: [.5, .5] }), T);
    return { focus: V(st.origin.x, .8, 0) };
  } }];
}
