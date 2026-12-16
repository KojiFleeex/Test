// where_dump.cjs - dump where/head of cast members for listed voice frames: node where_dump.cjs <story> <names,csv> <frames,csv>
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const ENG=__dirname;
const [,, story, names, frames] = process.argv;
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((rq,r)=>{const p=path.join(ENG,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
  const pg=await b.newPage({viewport:{width:270,height:480}});
  pg.on('pageerror',e=>console.log('[err]',e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=270&h=480&story=${story}`);
  await pg.waitForFunction('window.__ready===true',null,{timeout:600000});
  const r = await pg.evaluate(async({names,frames})=>{const C=globalThis.__CATS.C, o={}; const V=new (C.P.cat.object.position.constructor)(); for(const f of frames.split(',').map(Number)){ await window.renderFrame(f+3); o[f]={}; for(const n of names.split(',')){ try{ const ob=C.P[n].object; ob.getWorldPosition(V); o[f][n]=[+V.x.toFixed(1),+V.y.toFixed(1),+V.z.toFixed(1)]; }catch(e){o[f][n]='err'} } } return o; },{names,frames});
  console.log(JSON.stringify(r)); await b.close(); srv.close();
});
