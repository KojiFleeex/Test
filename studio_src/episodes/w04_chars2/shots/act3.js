// CHARS2 sandbox test shots (Set C): Zed + Dr. Nutmeg + The Body, three angles + close-ups + variants.
export default function build(S) {
  const { V } = S;
  const fix = (o) => S.glide(o, o, 0, 1);
  const X = 400;
  const lineup = (t, o = {}) => {
    S.chars.zed.pose({ pos: [X - 1.15, 0, .1], rotY: .25 }, t);
    S.chars.nutmeg.pose(Object.assign({ pos: [X, 0, 0], rotY: 0 }, o.n || {}), t);
    S.chars.body.pose(Object.assign({ pos: [X + .95, 0, .15], rotY: -.2 }, o.b || {}), t);
  };
  const shot = (start, name, cam, o = {}, focus = [X, .8, 0]) => ({ start, name, fn(T, t) {
    const st = S.use('C', t); lineup(t, o); S.lights.focus(V(X, .8, 0)); S.cam(fix(cam), T); return { focus: V(...focus) }; } });
  return [
    shot(90.4, 'front', { p: [X, .75, 0], dist: 4.2, yaw: 0, dy: .35, screen: [.5, .52], fov: 35 }, { n: { gesture: 'explain', mouth: 'O' }, b: { count: true, mouth: 'O' } }),
    shot(95, 'three-quarter', { p: [X, .75, 0], dist: 4.0, yaw: .75, dy: .5, screen: [.5, .52], fov: 35 }, { n: { gesture: 'point', point: [X + .9, .6, .6] }, b: { push: true } }),
    shot(100, 'side-back', { p: [X, .75, 0], dist: 4.0, yaw: 2.4, dy: .6, screen: [.5, .52], fov: 35 }, { n: { gesture: 'smug' }, b: { flex: true, muscular: 1 } }),
    shot(105, 'nutmeg-close', { p: [X, 1.0, 0], dist: 1.6, yaw: .3, dy: .1, screen: [.5, .5], fov: 35 }, { n: { gesture: 'smug' } }, [X, 1, 0]),
    shot(110, 'nutmeg-close2', { p: [X, 1.0, 0], dist: 1.6, yaw: -.2, dy: .0, screen: [.5, .5], fov: 35 }, { n: { gesture: 'turn_dial', dial: [X - .35, .75, .45], eyes: 'wide', mouth: 'W', sweat: 1, brow: 'worried' } }, [X, 1, 0]),
    shot(112.5, 'body-push', { p: [X + .95, .3, .3], dist: 1.6, yaw: 1.3, dy: .15, screen: [.5, .5], fov: 35 }, { b: { push: true, pushT: 1.2 } }, [X + .95, .3, .3]),
    shot(113.5, 'body-flex', { p: [X + .95, .3, .15], dist: 1.4, yaw: -.3, dy: .1, screen: [.5, .5], fov: 35 }, { b: { flex: true, muscular: 1, rotY: 0 } }, [X + .95, .3, .15]),
    shot(114.2, 'body-count', { p: [X + .95, .3, .15], dist: 1.3, yaw: .4, dy: .1, screen: [.5, .5], fov: 35 }, { b: { count: true, pump: true, rotY: 0 } }, [X + .95, .3, .15]),
    shot(115, 'body-close', { p: [X + .95, .3, .15], dist: 1.3, yaw: -.1, dy: .1, screen: [.5, .5], fov: 35 }, { b: { panic: true, sweat: 1, beat: .6 } }, [X + .85, .3, .15]),
  ];
}
