const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:800}});
await p.goto('file://'+__dirname+'/logo.html');await p.waitForTimeout(300);
await p.locator('#s').screenshot({path:__dirname+'/bloky_explains_profilbild.png'});
await p.evaluate(()=>document.getElementById('name').remove());
await p.locator('#s').screenshot({path:__dirname+'/bloky_explains_profilbild_ohne_text.png'});
await b.close();})();
