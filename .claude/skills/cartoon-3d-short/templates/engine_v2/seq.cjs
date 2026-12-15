// render a frame range of a page that defines window.renderFrame(f) (async ok) and sets window.__ready
// usage: node seq.cjs page.html outdir f0 f1 [w h] [query]  -> outdir/f_00000.png ...
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, page, outdir, f0, f1, w=540, h=960, q=""] = process.argv;
fs.mkdirSync(outdir,{recursive:true});
const types={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((rq,r)=>{const p=path.join(__dirname,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:(process.env.GL==='sw'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])});
  const pg=await b.newPage({viewport:{width:+w,height:+h}});
  let ready=false;   // [CM-18] a page error BEFORE __ready (syntax error, broken module) used to hang 10 min until the timeout -> abort at once
  pg.on('pageerror',e=>{console.log('[err]',e.message, (e.stack||'').split('\n').slice(0,4).join(' | ')); if(!ready){console.log('[err] Fehler vor __ready: Abbruch (Syntax/Modul pruefen: node --check <datei>)'); b.close().finally(()=>{srv.close(); process.exit(2);});}}); pg.on('console',m=>{const t=m.text(); if(!t.includes('GPU stall'))console.log('[page]',t)});
  await pg.goto(`http://localhost:${srv.address().port}/${page}?w=${w}&h=${h}&${q}`);
  await pg.waitForFunction('window.__ready===true',null,{timeout:600000}); ready=true;
  const t0=Date.now();
  for(let f=+f0;f<=+f1;f++){ await pg.evaluate(async(f)=>{await window.renderFrame(f)},f);
    await pg.screenshot({path:path.join(outdir,`f_${String(f).padStart(5,'0')}.png`)});
    if((f-f0)%10==0) console.log(`frame ${f} ${(Date.now()-t0)/1000|0}s`); }
  await b.close(); srv.close();
});
