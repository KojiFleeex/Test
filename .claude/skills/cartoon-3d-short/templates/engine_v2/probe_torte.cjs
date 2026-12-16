// framing probe for stories/torte.js: node probe_torte.cjs "0,30,90" "story=torte&cam=A"  -> NDC (x,y in -1..1, + = right/up) + pixel size hints of key points per frame
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, list, q=""] = process.argv; const types={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((rq,r)=>{const p=path.join(__dirname,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const pg=await b.newPage({viewport:{width:360,height:640}}); pg.on('pageerror',e=>console.log('[err]',e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=360&h=640&${q}`); await pg.waitForFunction('window.__ready===true',null,{timeout:300000});
  for(const f of list.split(',').map(Number)){
    const r=await pg.evaluate(async(f)=>{ await window.renderFrame(f); const E=window.__eng, d=E.story.debug, cam=E.camera, T=cam.constructor; const V=(a)=>a.clone();
      const pr=(v)=>{ const p=v.clone().project(cam); const dist=v.distanceTo(cam.position); return [+p.x.toFixed(2),+p.y.toFixed(2),+dist.toFixed(2)]; };
      const pts={ tobiHead:d.tobi.anchor('head'), maraHead:d.mara.anchor('head'), maraHandL:d.mara.anchor('handL'), tobiHandR:d.tobi.anchor('handR'), hole0:d.cake.group.localToWorld(new cam.position.constructor(d.SL[0].x, d.RY-0.75, d.SL[0].z)), bagTip:d.bag.position.clone(), cup:d.cup.position.clone().add(new cam.position.constructor(0,0.25,0)) };
      const o={}; for(const k in pts) o[k]=pr(pts[k]); o.cam=[cam.position.x,cam.position.y,cam.position.z].map(x=>+x.toFixed(2)); o.fov=cam.fov; return o; }, f);
    console.log('f'+f, JSON.stringify(r)); }
  await b.close(); srv.close(); });
