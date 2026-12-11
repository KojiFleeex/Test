import * as THREE from '/home/user/test/studio/engine3d/node_modules/three/build/three.module.js';
import fs from 'fs';
import { H, PY, PZ } from '/home/user/test/studio/episodes/s11_hannibal_alps/sets.js';
const ep='/home/user/test/studio/episodes/s11_hannibal_alps/';
const src=fs.readFileSync(ep+'world.js','utf8'); const TL=JSON.parse(fs.readFileSync(ep+'timeline.json','utf8'));
const a=src.indexOf('const segOf'), b=src.indexOf('// ================= assets'), c=src.indexOf('function camPath'), d=src.indexOf('// ================= the one shot');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, V=(x,y,z)=>new THREE.Vector3(x,y,z);
const GY=H, P=(x,dy=0,dz=0)=>[x,PY(x)+dy,PZ(x)+dz], G=(x,dy,z)=>[x,GY(x,z)+dy,z];
const code=src.slice(a,b)+src.slice(c,d)+'\nreturn {K,CAM,DUR};';
const {K,CAM,DUR}=new Function('TL','THREE','clamp','lerp','V','P','G','GY','PY','PZ',code)(TL,THREE,clamp,lerp,V,P,G,GY,PY,PZ);
const sm=t=>{const acc={p:V(0,0,0),d:V(0,0,0)};let ws=0;for(let k=-6;k<=6;k++){const dt=k*.1,w=Math.exp(-(dt*dt)/(2*.3*.3)),s=CAM(clamp(t+dt,0,DUR));acc.p.addScaledVector(s.p,w);acc.d.addScaledVector(s.dir,w);ws+=w;}acc.p.multiplyScalar(1/ws);acc.l=acc.p.clone().add(acc.d.normalize());return acc;};
const dt=0.1; let prev=sm(0);
for(let t=dt;t<=DUR+1e-6;t+=dt){const s=sm(t);const v=s.p.distanceTo(prev.p)/dt; const agl=s.p.y-H(s.p.x,s.p.z);
 const d0=prev.l.clone().sub(prev.p).normalize(), d1=s.l.clone().sub(s.p).normalize(); const ang=Math.acos(clamp(d0.dot(d1),-1,1))*180/Math.PI/dt;
 const bad=(agl<3&&v>9)||v>60||ang>45||agl<.8; if(bad) console.log(t.toFixed(1),'v',v.toFixed(1),'turn',ang.toFixed(0),'agl',agl.toFixed(1));
 prev=s;}
