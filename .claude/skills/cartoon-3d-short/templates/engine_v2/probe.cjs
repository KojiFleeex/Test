// render a list of frames of a story page: node stills.cjs page.html outdir 10,60,100 [w h] [query]
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, page, outdir, list, w=540, h=960, q=""] = process.argv;
fs.mkdirSync(outdir,{recursive:true});
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((rq,r)=>{const p=path.join(__dirname,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:(process.env.GL==='sw'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])});
  const pg=await b.newPage({viewport:{width:+w,height:+h}});
  pg.on('pageerror',e=>console.log('[err]',e.message)); pg.on('console',m=>{const t=m.text(); if(!/GPU stall|X3595|X4000|Program Info|^\(/.test(t))console.log('[page]',t.slice(0,300))});
  await pg.goto(`http://localhost:${srv.address().port}/${page}?w=${w}&h=${h}&${q}`);
  await pg.waitForFunction('window.__ready===true',null,{timeout:600000});
  const JS=process.env.PROBE; for(const f of list.split(',').map(Number)){ await pg.evaluate(async(f)=>{await window.renderFrame(f)},f);
    if(JS) console.log('[probe]',f,JSON.stringify(await pg.evaluate(JS))); else await pg.screenshot({path:path.join(outdir,`s_${String(f).padStart(5,'0')}.png`)}); }
  await b.close(); srv.close();
});
