// test harness shots (not production): gait checks
export default function build(S) {
  const C = S.chars, L = S.L, V = S.V; const st = S.chars.zed.info;
  const shot = (start, walk) => ({ start, name: walk ? 'walk test' : 'run test', fx: 'w7Day', fn(T, t) {
    S.use('stage', t); L.mood('day', { tgt: V(0, 0, 5000), r: 10, az: 40, el: 50 });
    const v = walk ? 1.0 : 1.7, x = -3 + v * T, stride = walk ? st.walkStride : st.runStride;
    const zp = [x, 0, 5000]; C.zed.pose({ pos: zp, rotY: Math.PI / 2, pose: walk ? 'walk' : 'run', phase: (x + 3) / stride, expr: 'determined' }, t); L.contact(0, zp, .5);
    const cx = walk ? -1.3 : -.55; S.cam(S.keys([[0, { pos: [cx, .75, 5003.4], look: [cx, .65, 5000], fov: 40 }], [100, { pos: [cx, .75, 5003.4], look: [cx, .65, 5000], fov: 40 }]]), T);
    return { focus: V(...zp) }; } });
  return [shot(0, false), shot(50, true)];
}
