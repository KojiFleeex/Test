// Episode 1 — "How to Stop Scrolling (For Real)"  (9:16 short)
// Each scene: (c) => svg.  c = { t, T, B, D, cam }  T = time since scene start, B = beat offsets.
// c.cam.shake / c.cam.zoom can be set to drive the camera.

function clockFace(x, y, txt, glow = 1) {
  return g(`translate(${x},${y})`,
    `<rect x="-150" y="-70" width="300" height="140" rx="26" fill="#1a1a1f" stroke="${C.ink}" stroke-width="9"/>` +
    `<text y="36" text-anchor="middle" font-family="JetBrains Mono" font-weight="800" font-size="104" fill="#ff3b3b" opacity="${glow}" style="filter:drop-shadow(0 0 14px #ff2020)">${txt}</text>`);
}

function feedScreen(t, speed = 900, sat = 1) {
  return (sx, sy, sw, sh) => {
    let s = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#101218"/>`;
    const cols = ['#FF5FA2', '#4DA3FF', '#FFD93B', '#74C94C', '#FF8A1F', '#A66BFF'];
    const ch = 230, off = (t * speed) % ch;
    for (let i = -1; i < 4; i++) {
      const y = sy + 14 + i * ch - off + ch;
      const idx = Math.abs(Math.floor(i + (t * speed) / ch)) % cols.length;
      const col = sat < 1 ? mixHex(gray(cols[idx]), cols[idx], sat) : cols[idx];
      s += `<rect x="${sx + 14}" y="${y}" width="${sw - 28}" height="150" rx="16" fill="${col}"/>`;
      s += `<rect x="${sx + 14}" y="${y + 162}" width="${(sw - 28) * .8}" height="16" rx="8" fill="#3a3d4a"/>`;
      s += `<rect x="${sx + 14}" y="${y + 186}" width="${(sw - 28) * .5}" height="16" rx="8" fill="#3a3d4a"/>`;
      s += `<path d="M${sx + sw / 2 - 18},${y + 50} L${sx + sw / 2 + 22},${y + 75} L${sx + sw / 2 - 18},${y + 100}Z" fill="#fff" opacity=".85"/>`;
    }
    return s;
  };
}

function notif(x, y, txt, k) {
  if (k <= 0) return '';
  const s = backOut(clamp(k));
  return g(`translate(${x},${y}) scale(${s})`, `<circle r="44" fill="${C.red}" stroke="${C.ink}" stroke-width="7"/><text y="15" text-anchor="middle" font-family="Inter" font-weight="900" font-size="${txt.length > 2 ? 30 : 42}" fill="#fff">${txt}</text>`);
}

const SCENES = {
  // ---------------- 1. BED: 2 AM, phone glow ----------------
  bed(c) {
    const { t, T, B } = c;
    const flash = T >= B.b && T < B.c;              // flashback to 11:00
    const spin = prog(T, B.c, 0.7);
    let clock = '2:00';
    if (flash) clock = '11:00';
    if (T >= B.c) {
      const mins = Math.round(lerp(23 * 60, 26 * 60 + 7, easeInOut(spin)));
      const hh = Math.floor(mins / 60) % 24 || 12, mm = mins % 60;
      clock = `${hh > 12 ? hh - 12 : hh}:${String(mm).padStart(2, '0')}`;
    }
    const expr = flash ? 'smirk' : T >= B.c + 0.5 ? 'dead' : 'tired';
    if (T >= B.c && T < B.c + 0.7) c.cam.shake = 6;
    c.cam.zoom = 1 + T * 0.012 + (T > B.c + 0.6 ? easeOut(prog(T, B.c + 0.6, .5)) * .12 : 0);
    let s = `<rect width="${W}" height="${H}" fill="url(#bgNight)"/>`;
    // window + moon
    s += `<rect x="620" y="250" width="330" height="420" rx="14" fill="#1d2a52" stroke="${C.ink}" stroke-width="10"/><line x1="785" y1="250" x2="785" y2="670" stroke="${C.ink}" stroke-width="8"/><line x1="620" y1="460" x2="950" y2="460" stroke="${C.ink}" stroke-width="8"/>`;
    s += `<circle cx="870" cy="340" r="44" fill="#F5EBC8"/><circle cx="890" cy="328" r="40" fill="#1d2a52"/>`;
    for (let i = 0; i < 6; i++) s += `<circle cx="${650 + hash(i) * 120}" cy="${280 + hash(i + 4) * 160}" r="3" fill="#fff" opacity="${.4 + .6 * Math.abs(Math.sin(t * 2 + i))}"/>`;
    // nightstand + clock
    s += `<rect x="60" y="1060" width="330" height="330" rx="12" fill="#2a2236" stroke="${C.ink}" stroke-width="10"/>`;
    s += clockFace(225, 990, clock, 0.9 + 0.1 * Math.sin(t * 6));
    // bed
    s += `<rect x="-40" y="1240" width="1160" height="800" rx="40" fill="#22305e" stroke="${C.ink}" stroke-width="10"/>`;
    s += `<ellipse cx="560" cy="1220" rx="300" ry="110" fill="#e8e3f2" stroke="${C.ink}" stroke-width="10"/>`;
    // head on pillow
    s += sproutHead({ x: 560, y: 1120, s: 1.35, expr, look: [0.6, -0.7], blink: flash ? blinkAt(t) : 0, leafG: .14, t, lit: 0.9, rot: -6 });
    // blanket over body
    s += `<path d="M-40,1300 Q300,1230 560,1290 Q820,1240 1120,1300 L1120,2000 L-40,2000Z" fill="#3c4f97" stroke="${C.ink}" stroke-width="10"/>`;
    s += `<path d="M80,1420 Q300,1380 520,1430 M600,1460 Q820,1400 1000,1450" stroke="#2f3f7d" stroke-width="10" fill="none" stroke-linecap="round"/>`;
    // arm out of blanket holding phone
    s += `<path d="M820,1330 Q860,1150 800,1000" stroke="${C.ink}" stroke-width="44" fill="none" stroke-linecap="round"/><path d="M820,1330 Q860,1150 800,1000" stroke="${C.skin}" stroke-width="30" fill="none" stroke-linecap="round"/>`;
    const thumb = Math.sin(t * (flash ? 5 : 9)) * 6;
    s += phoneObj({ x: 790, y: 900 + thumb, s: .62, rot: -14, screen: 'back' });
    s += `<circle cx="800" cy="1000" r="26" fill="${C.skin}" stroke="${C.ink}" stroke-width="8"/>`;
    // phone light on the scene
    s += `<ellipse cx="700" cy="1000" rx="520" ry="520" fill="url(#glowBlue)" opacity="${.9 + .1 * Math.sin(t * 13)}"/>`;
    if (flash) {
      const k = backOut(prog(T, B.b + 0.1, .35));
      s += g(`translate(300,700) scale(${k})`, `<path d="M-200,-90 Q-200,-130 -160,-130 L160,-130 Q200,-130 200,-90 L200,40 Q200,80 160,80 L-20,80 L-60,140 L-60,80 L-160,80 Q-200,80 -200,40Z" fill="#fff" stroke="${C.ink}" stroke-width="9"/><text y="-12" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="${C.ink}">5 more</text><text y="50" text-anchor="middle" font-family="Inter" font-weight="900" font-size="58" fill="${C.ink}">minutes</text>`);
    }
    s += vignette(.75);
    return s;
  },

  // ---------------- 2. PHONE: not weak / designed to beat you ----------------
  phone(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#1b1430"/>`;
    s += rays(540, 820, t, '#6b3cff', .12);
    if (T < B.b) {
      // close-up: sad -> brows lift on "not weak"
      const k = prog(T, 0.35, .2);
      s += sproutHead({ x: 540, y: 960, s: 2.5, expr: k > .5 ? 'sad' : 'tired', look: [0, k > .5 ? -.3 : .8], blink: blinkAt(t, 2), leafG: .14, t });
      c.cam.zoom = 1 + T * .03;
    } else {
      const k = easeOut(prog(T, B.b, .55));
      const px = lerp(1500, 600, k);
      s += phoneObj({ x: px, y: 860, s: 1.7, rot: lerp(25, -4, k), screen: feedScreen(t, 1100), t });
      const tb = T - B.b;
      s += notif(px + 250, 400, '1', prog(tb, .5, .25));
      s += notif(px + 280, 540, '5', prog(tb, .85, .25));
      s += notif(px + 230, 680, '99+', prog(tb, 1.2, .25));
      s += sproutHead({ x: lerp(540, 250, k), y: lerp(960, 1660, k), s: lerp(2.5, 1.2, k), expr: 'shocked', look: [.7, -.8], leafG: .14, t });
      c.cam.zoom = 1 + tb * .02;
    }
    s += vignette(.6);
    return s;
  },

  // ---------------- 3. SLOT MACHINE ----------------
  slot(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="url(#bgPurple)"/>`;
    s += rays(540, 800, t, '#ff5fa2', .10, 20);
    // reels: spin, near-miss stop during b, spin again in c (pulled)
    const reels = [0, 1, 2].map(i => {
      const stopAt = B.b + 0.5 + i * 0.35;
      const restart = B.c + 0.3 + i * 0.05;
      const target = [0, 0, 1][i];
      let pos;
      if (T < stopAt) pos = T * 9 + i * 1.3;
      else if (T < restart) {
        const k = easeOut(prog(T, stopAt, .45));
        const pStop = stopAt * 9 + i * 1.3;
        let N = Math.ceil(pStop) + 2; N += ((target - N) % 4 + 4) % 4;
        pos = lerp(pStop, N, k);
      }
      else pos = (T - restart) * 11 + i;
      return pos;
    });
    const screen = (sx, sy, sw, sh) => {
      let r = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="#2b0f3a"/>`;
      r += `<text x="0" y="${sy + 90}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="46" fill="${C.yellow}" stroke="${C.ink}" stroke-width="8" paint-order="stroke">JACKPOT?</text>`;
      const rw = 72, rh = 220, y0 = -110;
      for (let i = 0; i < 3; i++) {
        const cx = -82 + i * 82;
        r += `<rect x="${cx - rw / 2}" y="${y0}" width="${rw}" height="${rh}" rx="12" fill="#fff" stroke="${C.ink}" stroke-width="6"/>`;
        r += `<clipPath id="reel${i}"><rect x="${cx - rw / 2}" y="${y0}" width="${rw}" height="${rh}" rx="12"/></clipPath><g clip-path="url(#reel${i})">`;
        const p = reels[i], base = Math.floor(p), fr = p - base;
        for (let j = -1; j <= 1; j++) {
          const idx = ((base + j) % 4 + 4) % 4;
          r += SYMS[idx](cx, y0 + rh / 2 + (j - fr) * 100 + (fr ? 0 : 0), .6);
        }
        r += `</g>`;
      }
      r += `<rect x="${sx}" y="${y0 + 100}" width="${sw}" height="6" fill="${C.red}" opacity=".7"/>`;
      return r;
    };
    // lever
    const pulls = T >= B.c ? Math.max(0, Math.sin((T - B.c) * 9)) : (T < 0.4 ? Math.sin(T / 0.4 * Math.PI) : 0);
    const lev = pulls * 60;
    const px = 500, py = 820, ps = 1.6;
    s += g(`translate(${px + 250},${py - 60})`, `<rect x="0" y="-10" width="60" height="40" fill="#999" stroke="${C.ink}" stroke-width="8"/>` +
      g(`rotate(${lev})`, `<path d="M40,10 L40,-260" stroke="${C.ink}" stroke-width="30" stroke-linecap="round"/><path d="M40,10 L40,-260" stroke="#c9c9c9" stroke-width="16" stroke-linecap="round"/><circle cx="40" cy="-270" r="46" fill="${C.red}" stroke="${C.ink}" stroke-width="9"/>`));
    s += phoneObj({ x: px, y: py, s: ps, rot: 0, screen, t });
    // near-miss text
    if (T >= B.b + 1.3 && T < B.c) s += bigText('SO CLOSE!', 540, 250, 120, prog(T, B.b + 1.3, .3), C.yellow, -4);
    // dopamine bubbles while pulling
    if (T >= B.c) {
      s += bubbles(t, c.sceneStart + B.c, 540, 1300, 16);
      s += bigText('DOPAMINE', 540, 250, 130, prog(T, B.c + .2, .3), C.pink, 3);
      c.cam.shake = 2 * pulls;
    }
    if (T < B.b + 1.3) s += sproutHead({ x: 200, y: 1660, s: 1.1, expr: T > B.b ? 'shocked' : 'tired', look: [.8, -.8], leafG: .14, t, blink: blinkAt(t, 4) });
    c.cam.zoom = 1 + T * .015;
    s += vignette(.6);
    return s;
  },

  // ---------------- 4. WIN ----------------
  win(c) {
    const { t, T } = c;
    let s = `<rect width="${W}" height="${H}" fill="url(#bgWin)"/>`;
    s += rays(540, 900, t * 3, '#FFD36B', .25, 18);
    s += `<ellipse cx="540" cy="1560" rx="300" ry="40" fill="#000" opacity=".25"/>`;
    const k = easeOut(prog(T, 0, .3));
    s += sprout({ x: 540, y: 1560, s: 1.35 * (0.85 + .15 * k), expr: 'determined', pose: 'fists', leafG: .18, t, look: [0, 0], blink: blinkAt(t, 1) });
    s += bigText("LET'S FIX IT.", 540, 420, 130, prog(T, .15, .3), '#fff', -3);
    if (T < .35) c.cam.shake = 10 * (1 - T / .35);
    c.cam.zoom = 1.06 - T * .02;
    s += vignette(.45);
    return s;
  },

  // ---------------- 5. DOOR: phone sleeps outside ----------------
  door(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="url(#bgRoom)"/>`;
    s += `<rect x="0" y="1500" width="${W}" height="420" fill="#B59A74"/><line x1="0" y1="1500" x2="${W}" y2="1500" stroke="${C.ink}" stroke-width="10"/>`;
    // doorway
    const closeK = easeIn(prog(T, B.b - 0.05, .25));
    s += `<rect x="700" y="760" width="320" height="740" fill="#2a2333" stroke="${C.ink}" stroke-width="12"/>`;
    // outside table + charger glow
    s += `<rect x="760" y="1260" width="200" height="40" fill="#7b5a3c" stroke="${C.ink}" stroke-width="7"/>`;
    const fly = prog(T, 1.0, .7);
    if (fly >= 1 && closeK < 1) s += phoneObj({ x: 860, y: 1225, s: .22, rot: 90, screen: 'dark' });
    // door panel swinging closed
    const dw = lerp(40, 320, closeK);
    s += `<rect x="${1020 - dw}" y="760" width="${dw}" height="740" fill="#9c6b43" stroke="${C.ink}" stroke-width="10"/>`;
    if (closeK > .9) s += `<circle cx="740" cy="1140" r="16" fill="${C.yellow}" stroke="${C.ink}" stroke-width="6"/>`;
    // flying phone
    let hasPhone = T < 1.0;
    if (fly > 0 && fly < 1) {
      const fx = lerp(470, 860, fly), fy = lerp(1060, 1225, fly) - Math.sin(fly * Math.PI) * 380;
      s += phoneObj({ x: fx, y: fy, s: .34 - .12 * fly, rot: fly * 540, screen: 'glow' });
    }
    const pose = T < 0.75 ? 'phone' : T < 1.15 ? 'throw' : T >= B.b ? 'dust' : 'idle';
    const hands = pose === 'dust' ? { L: [-24 + Math.sin(t * 22) * 12, -150], R: [24 - Math.sin(t * 22) * 12, -150] } : null;
    s += sprout({ x: 330, y: 1580, s: 1.15, expr: T >= B.b ? 'relieved' : T > 1 ? 'smirk' : 'determined', pose, hands, phone: hasPhone && pose === 'phone' ? 'glow' : null, leafG: .22, t, look: [.8, -.2], blink: blinkAt(t, 3) });
    if (T >= B.b) s += bigText('Zzz', 860, 700, 110, prog(T, B.b + .2, .3), '#fff', -8);
    s += badge(1, 540, 330, prog(T, 0, .3));
    if (closeK > 0.95 && T < B.b + .3) c.cam.shake = 8;
    c.cam.zoom = 1 + T * .012;
    return s + vignette(.35);
  },

  // ---------------- 6. GRAYSCALE ----------------
  gray(c) {
    const { t, T, B } = c;
    const sat = 1 - easeInOut(prog(T, B.a + 1.1, .7));
    const bg = mixHex('#55565c', '#2E7DD7', sat);
    let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
    s += rays(540, 820, t, '#fff', .08 * sat + .02);
    const apps = ['#FF5FA2', '#FF4B4B', '#FFD93B', '#74C94C', '#4DA3FF', '#A66BFF', '#FF8A1F', '#22C3B6', '#FF5FA2', '#4DA3FF', '#FFD93B', '#74C94C'];
    const screen = (sx, sy, sw, sh) => {
      let r = `<rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" fill="${mixHex('#3a3a3a', '#1d2b4a', sat)}"/>`;
      apps.forEach((col, i) => {
        const cx = -82 + (i % 3) * 82, cy = -170 + Math.floor(i / 3) * 100;
        const wig = sat > .5 ? Math.sin(t * 8 + i) * 4 : 0;
        r += `<rect x="${cx - 30}" y="${cy - 30 + wig}" width="60" height="60" rx="16" fill="${mixHex(gray(col), col, sat)}" stroke="${C.ink}" stroke-width="5"/>`;
        if (i % 4 === 0) r += `<circle cx="${cx + 26}" cy="${cy - 26 + wig}" r="13" fill="${mixHex('#777', C.red, sat)}" stroke="${C.ink}" stroke-width="4"/>`;
      });
      return r;
    };
    s += phoneObj({ x: 540, y: 860, s: 1.65, screen, t });
    s += sproutHead({ x: 540, y: 1690, s: 1.05, expr: T > B.b ? 'bored' : 'neutral', look: [-.8, -.6], leafG: .26, t, blink: blinkAt(t, 5), rot: -8 });
    if (T > B.b + .2) s += bigText('meh.', 820, 1620, 120, prog(T, B.b + .3, .3), '#fff', -6);
    s += badge(2, 540, 230, prog(T, 0, .3));
    c.cam.zoom = 1 + T * .012;
    return s + vignette(.5);
  },

  // ---------------- 7. ASK: what am I here for? ----------------
  ask(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="#2C4A6B"/>`;
    s += rays(540, 900, t, '#ffffff', .06);
    const qk = prog(T, 1.6, .35);
    const drop = prog(T, B.b + 0.85, .5);
    // thought bubble
    if (qk > 0) {
      const sc = backOut(qk), bob = Math.sin(t * 3) * 8;
      const txt = T < B.b ? ['WHAT AM I', 'HERE FOR?'] : ['...', ''];
      s += g(`translate(540,${470 + bob}) scale(${sc})`, `<circle cx="-60" cy="300" r="20" fill="#fff" stroke="${C.ink}" stroke-width="7"/><circle cx="-30" cy="240" r="30" fill="#fff" stroke="${C.ink}" stroke-width="7"/>` +
        `<rect x="-330" y="-140" width="660" height="330" rx="160" fill="#fff" stroke="${C.ink}" stroke-width="10"/>` +
        `<text y="${txt[1] ? -10 : 40}" text-anchor="middle" font-family="Inter" font-weight="900" font-size="80" fill="${C.ink}">${txt[0]}</text><text y="80" text-anchor="middle" font-family="Inter" font-weight="900" font-size="80" fill="${C.ink}">${txt[1]}</text>`);
    }
    let phone = drop > 0 ? null : 'glow';
    s += sprout({ x: 540, y: 1600, s: 1.2, expr: T < B.b ? 'confused' : drop > 0 ? 'smirk' : 'neutral', pose: drop > 0 ? 'hips' : 'phone', phone, leafG: .32, t, look: T < B.b ? [.3, -1] : [.6, .4], blink: blinkAt(t, 6) });
    if (drop > 0 && drop < 1) s += phoneObj({ x: 584 + drop * 40, y: lerp(1225, 2200, easeIn(drop)), s: .74, rot: drop * 120, screen: 'glow' });
    if (drop >= 1 && T < B.b + 1.6) c.cam.shake = 5;
    s += badge(3, 540, 230, prog(T, 0, .3));
    c.cam.zoom = 1 + T * .01;
    return s + vignette(.45);
  },

  // ---------------- 8. DAYS: 1 -> 7 -> 30 ----------------
  days(c) {
    const { t, T, B } = c;
    const kb = easeInOut(prog(T, B.b - .1, .5)), kc = easeInOut(prog(T, B.c - .1, .6));
    let s = `<rect width="${W}" height="${H}" fill="${mixHex('#45464d', '#2E5C86', kb)}"/>`;
    if (kc > 0) s += `<rect width="${W}" height="${H}" fill="url(#bgSunrise)" opacity="${kc}"/>`;
    if (kc > 0) {
      s += `<circle cx="540" cy="${lerp(1500, 1050, kc)}" r="260" fill="#FFE08A" opacity="${kc}"/>`;
      s += rays(540, lerp(1500, 1050, kc), t, '#FFF3C4', .22 * kc);
    }
    s += `<rect x="0" y="1560" width="${W}" height="360" fill="${mixHex('#2f3035', '#3E8A5E', kc)}"/>`;
    let day = 1;
    if (T >= B.b) day = Math.round(lerp(1, 7, easeOut(prog(T, B.b, .6))));
    if (T >= B.c) day = Math.round(lerp(7, 30, easeOut(prog(T, B.c, .9))));
    const pk = T >= B.c ? prog(T, B.c, .9) : T >= B.b ? prog(T, B.b, .6) : prog(T, 0, .3);
    s += bigText(`DAY ${day}`, 540, 470, 210, 1, kc > .5 ? C.yellow : '#fff', 0);
    const leafG = lerp(.2, .45, kb) + kc * .55;
    const expr = T >= B.c + .4 ? 'happy' : T >= B.b ? 'calm' : 'sad';
    s += sprout({ x: 540, y: 1600, s: 1.3, expr, pose: T >= B.c + .4 ? 'cheer' : 'idle', leafG, t, blink: blinkAt(t, 7), look: [0, T < B.b ? .6 : 0] });
    if (T >= B.c) s += sparkles(t, 540, 1080, 330, 12, c.sceneStart + B.c);
    if (pk < 1 && T >= B.b) c.cam.shake = 1.5;
    c.cam.zoom = 1 + T * .01;
    return s + vignette(.4);
  },

  // ---------------- 9. END: tool, not boss ----------------
  end(c) {
    const { t, T, B } = c;
    let s = `<rect width="${W}" height="${H}" fill="url(#bgSunrise)"/>`;
    s += `<circle cx="540" cy="1050" r="260" fill="#FFE08A"/>` + rays(540, 1050, t, '#FFF3C4', .22);
    s += `<rect x="0" y="1560" width="${W}" height="360" fill="#3E8A5E"/>`;
    const pocket = T >= B.b + .3;
    s += sprout({ x: 540, y: 1600, s: 1.3, expr: T >= B.b ? 'smirk' : 'happy', pose: pocket ? 'hips' : 'phone', phone: pocket ? null : 'dark', leafG: 1, t, blink: blinkAt(t, 8), look: [0, 0] });
    s += bigText('TOOL ✓', 540, 360, 150, prog(T, .3, .3), C.yellow, -3);
    if (T >= B.b) s += bigText('BOSS ✗', 540, 560, 150, prog(T, B.b + .1, .3), '#fff', 3);
    s += sparkles(t, 540, 1080, 360, 8, c.sceneStart);
    c.cam.zoom = 1.02 + T * .01;
    return s + vignette(.35);
  },
};
