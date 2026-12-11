// camcheck.mjs — samples a one-take episode's camPath (+ the ±.45 s Gaussian smoothing) every 0.1 s and prints speed (m/s) and turn (deg/s).
// Usage: edit ep= below, then node camcheck.mjs | awk 'violations'. Limits: turn ≤45°/s, ≤6–9 m/s below 3 m, ≤60 m/s at altitude.
import * as THREE from '/home/user/test/studio/engine3d/node_modules/three/build/three.module.js';
import fs from 'fs';
const ep='/home/user/test/studio/episodes/s10_raising_chicago/';
const src=fs.readFileSync(ep+'world.js','utf8');
const TL=JSON.parse(fs.readFileSync(ep+'timeline.json','utf8'));
const a=src.indexOf('const segOf'), b=src.indexOf('// ================= lights');
const c=src.indexOf('function camPath'), d=src.indexOf('// ================= the one shot');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t, V=(x,y,z)=>new THREE.Vector3(x,y,z);
const FN=-8.5, HOTEL=[104,136], RAILX=160;
const code=src.slice(a,b).replace('const DUR = TL.duration;','const DUR=TL.duration;')+src.slice(c,d)+'\nreturn {K,CAM,DUR};';
const {K,CAM,DUR}=new Function('TL','THREE','clamp','lerp','V','FN','HOTEL','RAILX',code)(TL,THREE,clamp,lerp,V,FN,HOTEL,RAILX);
const sm=t=>{const acc={p:V(0,0,0),l:V(0,0,0),fov:0};let ws=0;for(let k=-6;k<=6;k++){const dt=k*.075,w=Math.exp(-(dt*dt)/(2*.22*.22)),s=CAM(clamp(t+dt,0,DUR));acc.p.addScaledVector(s.p,w);acc.l.addScaledVector(s.l,w);acc.fov+=s.fov*w;ws+=w;}acc.p.multiplyScalar(1/ws);acc.l.multiplyScalar(1/ws);acc.fov/=ws;return acc;};
console.log('DUR',DUR.toFixed(2));
console.log(Object.entries(K).map(([k,v])=>k+'='+v.toFixed(2)).join(' '));
const dt=0.1; let prev=sm(0);
for(let t=dt;t<=DUR+1e-6;t+=dt){const s=sm(t);const v=s.p.distanceTo(prev.p)/dt;
 const d0=prev.l.clone().sub(prev.p).normalize(), d1=s.l.clone().sub(s.p).normalize(); const ang=Math.acos(clamp(d0.dot(d1),-1,1))*180/Math.PI/dt;
 if(Math.round(t*10)%5==0||v>12||ang>40) console.log(t.toFixed(1),'v',v.toFixed(1),'m/s turn',ang.toFixed(0),'deg/s pos',s.p.toArray().map(x=>x.toFixed(1)).join(','),'fov',s.fov.toFixed(0));
 prev=s;}
