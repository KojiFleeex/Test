// Contact sheet of card looks (lowpoly) — check gait phases, faces, pose blends before a render.
// node .claude/skills/cartoon-short-studio/scripts/cards_sheet.mjs <out.png> <role> [role2 ...]
// Rows per role: run r0-r7, walk g0-g7, 9 classic + 9 new expressions, pose blends/cycles.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const { setCastStyle, charSVG } = await import(path.resolve(here, '../../../../studio/engine3d/cast.js'));
const { chromium } = createRequire(import.meta.url)('playwright');
const [out = 'cards.png', ...roles] = process.argv.slice(2); setCastStyle('lowpoly');
const E = ['neutral', 'happy', 'laugh', 'smug', 'angry', 'worried', 'sad', 'sleepy', 'shocked', 'excited', 'surprised', 'scared', 'determined', 'exhausted', 'dizzy', 'suspicious', 'proud', 'disgusted'];
const rows = (roles.length ? roles : ['lorz']).flatMap(r => [
  [...Array(8)].map((_, i) => charSVG(r, 'determined', 'idle', { legs: 'r' + i })).concat([...Array(8)].map((_, i) => charSVG(r, 'neutral', 'idle', { legs: 'g' + i }))),
  E.slice(0, 16).map(e => charSVG(r, e, 'idle', {})),
  E.slice(16).map(e => charSVG(r, e, 'idle', {})).concat(['idle>point.3', 'idle>point.7', 'point', 'wave', 'wave2', 'raise', 'raise2', 'clap', 'clap2', 'fists', 'gesture3', 'shrug2', 'hold_out', 'cheeks'].map(p => charSVG(r, 'happy', p, {}))),
]);
const html = '<body style="margin:0;background:#9cc">' + rows.map(r => '<div style="display:flex">' + r.map(s => `<img style="width:100px;height:200px" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}">`).join('') + '</div>').join('') + '</body>';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 200 * rows.length } });
await p.setContent(html); await p.screenshot({ path: out }); await b.close(); console.log('wrote', out);
