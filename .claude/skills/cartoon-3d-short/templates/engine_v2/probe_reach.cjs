const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, list, q=""] = process.argv; const types={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((rq,r)=>{const p=path.join(__dirname,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  const pg=await b.newPage({viewport:{width:180,height:320}}); pg.on('pageerror',e=>console.log('[err]',e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=180&h=320&${q}`); await pg.waitForFunction('window.__ready===true',null,{timeout:300000});
  for(const f of list.split(',').map(Number)){
    const r=await pg.evaluate(async(f)=>{ await window.renderFrame(f); const d=window.__eng.story.debug; const hm=d.mara.anchor("handL"), ht=d.tobi.anchor("handL"); const tm=d.strawHand(), tt=d.tipHand(); const f2=(v)=>[v.x,v.y,v.z].map(x=>+x.toFixed(2));
      return {maraHand:f2(hm), maraWant:f2(tm), maraGap:+hm.distanceTo(tm).toFixed(2), tobiHand:f2(ht), tobiWant:f2(tt), tobiGap:+ht.distanceTo(tt).toFixed(2), tobiHead:f2(d.tobi.anchor('head')), maraHead:f2(d.mara.anchor('head'))}; }, f);
    console.log('f'+f, JSON.stringify(r)); }
  await b.close(); srv.close(); });
