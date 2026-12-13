// dump camera yaw/pitch/fov per frame: node camdump.cjs story out.json
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, story, out] = process.argv;
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json'};
const srv=http.createServer((rq,r)=>{const p=path.join(__dirname,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
  const pg=await b.newPage({viewport:{width:270,height:480}});
  pg.on('pageerror',e=>console.log('[err]',e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=270&h=480&dio=1&story=${story}`);
  await pg.waitForFunction('window.__ready===true',null,{timeout:600000});
  const r = await pg.evaluate(()=>{ const R=globalThis.__rigD, o=[]; for(let f=0;f<1996;f++){ const s=R(f); const d=[s.look[0]-s.pos[0],s.look[1]-s.pos[1],s.look[2]-s.pos[2]]; const h=Math.hypot(d[0],d[2]);
    o.push([f, Math.atan2(d[0],d[2])*180/Math.PI, Math.atan2(d[1],h)*180/Math.PI, s.fov, s.roll||0, Math.hypot(...d)]); } return o; });
  fs.writeFileSync(out, JSON.stringify(r)); await b.close(); srv.close();
});
