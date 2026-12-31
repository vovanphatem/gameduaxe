import * as THREE from 'three';
import { makeRoad, sampleTrack, TRACK_LENGTH } from './road.js';
import { createCar } from './world.js';
import { RaceSim } from './sim.js';
import { createSound } from './sound.js';
import { createEffects } from './fx.js';
import { createCameraRig } from './cam.js';
import { createHUD } from './ui.js';
import { PROVINCES, LEG } from './provinces.js';

const canvas=document.querySelector('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.setSize(innerWidth,innerHeight,false);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace; renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x07101d); scene.fog=new THREE.FogExp2(0x091321,.009);
const camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,380);
scene.add(new THREE.HemisphereLight(0x8cb9dc,0x17111a,1.35));
const moon=new THREE.DirectionalLight(0x9abaff,1.5); moon.position.set(-70,100,40); moon.castShadow=true; moon.shadow.mapSize.set(1024,1024); scene.add(moon);
const city=new THREE.Group(); scene.add(city);
const roadMesh=makeRoad(scene);
const cars=[];
const colors=[0xe52c38,0x15a8dc,0xf1bd32,0xe7e8ec,0x9b55e9,0x21bf83,0xf0782e,0x202832];
for(let i=0;i<8;i++){ const car=createCar(colors[i],i===7); scene.add(car.group); cars.push(car); }
const sim=new RaceSim(cars);
const sound=createSound();
for(let i=0;i<cars.length;i++){const st=sim.states[i],p=sampleTrack(0),lane=st.lane;st.x=p.x+Math.cos(p.heading)*lane;st.z=p.z+Math.sin(p.heading)*lane;cars[i].group.position.set(st.x,.42,st.z);cars[i].group.rotation.y=0;}
const {group:world}=buildCity(); scene.add(world);
const effects=createEffects(scene);
const rig=createCameraRig(camera,cars[7].group);
const hud=createHUD();
let running=false, paused=false, countdown=3, elapsed=0, last=performance.now(), frame=0, fps=60;
const keys={left:false,right:false,drift:false,nitro:false};
function key(e,v){const k=e.key.toLowerCase(); if(['arrowleft','a'].includes(k))keys.left=v;if(['arrowright','d'].includes(k))keys.right=v;if(k===' ')keys.drift=v;if(k==='shift')keys.nitro=v;if(k==='escape'&&v)paused=!paused;}
addEventListener('keydown',e=>key(e,true)); addEventListener('keyup',e=>key(e,false));
document.querySelector('#start').onclick=()=>{running=true;sound.start();document.querySelector('#overlay').classList.add('hidden');};
document.querySelector('#pause').onclick=()=>paused=!paused;
document.querySelector('#again').onclick=()=>location.reload();
const layerState={material:true,shadow:true,bounce:true,reflection:true,smoke:true,camera:true};
function setLayer(id,on){layerState[id]=on;const b=document.querySelector(`[data-layer="${id}"]`);b?.classList.toggle('active',on);
 if(id==='material'){roadMesh.material.roughness=on?.28:.98;roadMesh.material.metalness=on?.18:0;}
 if(id==='shadow')renderer.shadowMap.enabled=on;
 if(id==='bounce')scene.children.find(o=>o.isHemisphereLight).intensity=on?1.35:.25;
 if(id==='reflection')roadMesh.material.metalness=on?.18:0;
 if(id==='smoke')effects.setEnabled(on);
 if(id==='camera')rig.enabled=on;
}
document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>setLayer(b.dataset.layer,!layerState[b.dataset.layer]));
document.querySelector('#beforeAfter').onclick=()=>{const on=Object.values(layerState).some(v=>!v);Object.keys(layerState).forEach(id=>setLayer(id,on));document.querySelector('#beforeAfter').textContent=on?'TRƯỚC / SAU':'TRƯỚC / SAU';};
function bindHold(id,k){const el=document.getElementById(id);for(const ev of ['pointerdown'])el.addEventListener(ev,e=>{e.preventDefault();keys[k]=true;el.setPointerCapture(e.pointerId)});for(const ev of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(ev,()=>keys[k]=false);}
bindHold('left','left');bindHold('right','right');bindHold('drift','drift');bindHold('nitro','nitro');
function buildCity(){
 const g=new THREE.Group(); let seed=7727;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const mats=[0x273548,0x3a3542,0x4b4142,0x243e48,0x554b49].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.88}));
 const signMat=new THREE.MeshStandardMaterial({color:0xe8a33c,emissive:0x7c3510,emissiveIntensity:1.2});
 for(let s=0;s<TRACK_LENGTH;s+=16){const p=sampleTrack(s);for(const side of [-1,1]){
  const x=p.x+Math.cos(p.heading)*side*13.2,z=p.z+Math.sin(p.heading)*side*13.2;
  const w=7+rand()*5,h=7+rand()*15,d=9+rand()*5;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mats[Math.floor(rand()*mats.length)]);b.position.set(x,h/2-0.3,z);b.castShadow=true;b.receiveShadow=true;g.add(b);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(w*.7,.65,.16),signMat);sign.position.set(x,h*.55,z+side*(d/2+.1));g.add(sign);
  for(let y=2.2;y<h-1;y+=2.7){const win=new THREE.Mesh(new THREE.BoxGeometry(.8,1.05,.12),new THREE.MeshBasicMaterial({color:rand()>.4?0xffd78b:0x192b3b}));win.position.set(x-w*.25,y,z+side*(d/2+.12));g.add(win);const win2=win.clone();win2.position.x=x+w*.25;g.add(win2);}
  if(s%48===0){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,7,8),new THREE.MeshStandardMaterial({color:0x34383c}));pole.position.set(p.x+side*7,3.5,p.z);g.add(pole);const bulb=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6),new THREE.MeshBasicMaterial({color:0xffb86b}));bulb.position.set(p.x+side*7,7,p.z);g.add(bulb);}
 }}
 // Skyline silhouettes
 for(let i=0;i<18;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(5+rand()*8,22+rand()*45,5+rand()*8),mats[0]);b.position.set((rand()-.5)*180,12,(rand()-.5)*220-130);g.add(b);}
 return {group:g};
}
// Đèn đường chạy theo xe người chơi để game không bị giật
const lamps=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffb86b,20,26,2);scene.add(l);return l;});
function moveLamps(s){lamps.forEach((l,i)=>{const p=sampleTrack((Math.floor(s/48)+(i>>1))*48),side=i%2?1:-1;l.position.set(p.x+side*6.7,6.7,p.z);});}
// Cổng chào từng tỉnh, thành
function addGate(name,s){const c=document.createElement('canvas');c.width=1024;c.height=160;const x=c.getContext('2d');x.fillStyle='#b3121f';x.fillRect(0,0,1024,160);x.fillStyle='#ffdd4a';x.textAlign='center';x.textBaseline='middle';x.font='900 78px "Be Vietnam Pro",sans-serif';x.fillText(name.toUpperCase(),512,84,980);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;const p=sampleTrack(s),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=-p.heading;
 const board=new THREE.Mesh(new THREE.PlaneGeometry(11,1.72),new THREE.MeshBasicMaterial({map:tex}));board.position.y=6.6;g.add(board);
 for(const side of [-1,1]){const post=new THREE.Mesh(new THREE.BoxGeometry(.25,7.4,.25),new THREE.MeshStandardMaterial({color:0x777d82}));post.position.set(side*5.6,3.7,0);g.add(post);}scene.add(g);}
document.fonts.load('900 78px "Be Vietnam Pro"').finally(()=>{PROVINCES.forEach((n,i)=>addGate(n,i*LEG+20));addGate('VỀ ĐÍCH • TP. HỒ CHÍ MINH',PROVINCES.length*LEG-4);});
function tick(now){
 const dt=Math.min((now-last)/1000,.04);last=now;frame++;elapsed+=dt;if(frame%30===0)fps=Math.round(1/dt);
 if(running&&!paused){
  if(countdown>0){countdown-=dt;if(countdown<=0)hud.toast('XUẤT PHÁT!');}
  else sim.step(dt,keys);
  for(let i=0;i<cars.length;i++){const st=sim.states[i];const p=sampleTrack(st.s);cars[i].group.position.set(st.x,.42,st.z);cars[i].group.rotation.y=-st.heading;cars[i].wheels.forEach(w=>w.rotation.x-=st.speed*dt*1.6);}
  effects.update(dt,sim.states[7],keys);sound.update(sim.states[7],keys,dt);
  if(sim.states[7].s>=TRACK_LENGTH){running=false;document.querySelector('#result').classList.remove('hidden');}
 }
 moveLamps(sim.states[7].s);
 rig.update(dt,sim.states[7]);
 hud.update(sim.states,sim,Math.max(0,countdown),fps,paused);
 renderer.render(scene,camera);
 requestAnimationFrame(tick);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=innerHeight>innerWidth?71:50;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.15:1.7));}
addEventListener('resize',resize);resize();
window.__raceDebug={setDistance(distance){const s=sim.states[7];s.s=distance;const p=sampleTrack(distance);s.x=p.x;s.z=p.z;s.heading=p.heading;s.speed=42;for(let i=0;i<cars.length;i++){const q=sim.states[i];if(i!==7){q.s=Math.max(0,distance-(i*11));const pp=sampleTrack(q.s);q.x=pp.x;q.z=pp.z;q.heading=pp.heading;}cars[i].group.position.set(q.x,.42,q.z);cars[i].group.rotation.y=-q.heading;}rig.update(.016,s);renderer.render(scene,camera);}};
requestAnimationFrame(tick);
