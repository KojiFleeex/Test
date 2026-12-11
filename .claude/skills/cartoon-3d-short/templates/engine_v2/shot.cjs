// usage: node shot.cjs page.html out.png [w h] [frame]
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, page, out, w=540, h=960, frame=0] = process.argv;
const root=__dirname; const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.png':'image/png','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:(process.env.GL==='sw'?['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader'])});
  const pg=await b.newPage({viewport:{width:+w,height:+h}});
  pg.on('console',m=>console.log('[page]',m.text())); pg.on('pageerror',e=>console.log('[err]',e.message));
  const [pp,qq=""]=page.split("?");await pg.goto(`http://localhost:${srv.address().port}/${pp}?w=${w}&h=${h}&${qq}`);
  await pg.waitForFunction('window.__done===true',null,{timeout:300000});
  await pg.screenshot({path:out}); await b.close(); srv.close();
});
