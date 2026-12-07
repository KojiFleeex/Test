const {chromium}=require('playwright');const fs=require('fs');(async()=>{
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto('file://'+process.cwd()+'/zed.html');fs.mkdirSync('fr',{recursive:true});
const only=process.argv[2]?process.argv[2].split(',').map(Number):[...Array(72).keys()];
for(const i of only){await p.evaluate(i=>window.render(i),i);await p.locator('#c').screenshot({path:`fr/f${String(i).padStart(3,'0')}.png`})}
await b.close();
})();
