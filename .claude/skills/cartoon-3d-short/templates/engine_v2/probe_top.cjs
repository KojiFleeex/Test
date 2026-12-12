// debug: render frame f, then re-render it from straight above (shows where the sun's shadows fall). node probe_top.cjs f out.png
const { chromium } = require('playwright'); const http=require('http'),fs=require('fs'),path=require('path');
const [,, f, out] = process.argv; const types={'.js':'text/javascript','.html':'text/html'};
const srv=http.createServer((rq,r)=>{const p=path.join(__dirname,decodeURIComponent(rq.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'Content-Type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0,async()=>{
  const b=await chromium.launch({args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']}); const pg=await b.newPage({viewport:{width:540,height:960}});
  pg.on('pageerror',e=>console.log('[err]',e.message));
  await pg.goto(`http://localhost:${srv.address().port}/_run_t_story.html?w=540&h=960&story=pisa`); await pg.waitForFunction('window.__ready===true',null,{timeout:600000});
  await pg.evaluate(async(f)=>{ const e=window.__eng; await window.renderFrame(f); e.camera.position.set(-30,260,0.01); e.camera.up.set(0,0,-1); e.camera.lookAt(-30,0,0); e.camera.fov=40; e.camera.far=3000; e.camera.updateProjectionMatrix(); e.renderer.render(e.scene,e.camera); }, +f);
  await pg.screenshot({path:out}); await b.close(); srv.close(); });
