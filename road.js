import * as THREE from 'three';
import {PROVINCES,LEG} from './provinces.js';
export const TRACK_LENGTH=PROVINCES.length*LEG, ROAD_WIDTH=10.4;
const turns=[
 [0,80,0,280],[80,222,1,115],[222,240,0,260],[240,322,-1,116],[322,640,0,280],
 [640,752,1,114],[752,798,0,270],[798,918,0,260],[918,1084,0,285],
 [1084,1222,-1,116],[1222,1240,0,260],[1240,1322,1,115],[1322,1538,0,280],
 [1538,1676,0,260],[1676,1724,0,285],[1724,1876,-1,117],[1876,2040,0,270]
];
const table=[{x:0,z:0,heading:0}];
for(let d=0;d<TRACK_LENGTH;d+=2){const m=d%2040,seg=turns.find(t=>m>=t[0]&&m<t[1]),p=table.at(-1),h=p.heading+seg[2]/seg[3]*2;table.push({x:p.x+Math.sin(h)*2,z:p.z-Math.cos(h)*2,heading:h});}
export function sampleTrack(s){
 const u=Math.max(0,Math.min(TRACK_LENGTH,s))/2,i=Math.min(table.length-2,Math.floor(u)),f=u-i,a=table[i],b=table[i+1];
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,heading:a.heading+(b.heading-a.heading)*f};
}
export function makeRoad(scene){
 const verts=[],uv=[],idx=[],n=TRACK_LENGTH/2;
 for(let i=0;i<=n;i++){const p=sampleTrack(i*2);const nx=Math.cos(p.heading),nz=Math.sin(p.heading);
 for(const side of [-1,1]){verts.push(p.x+nx*side*ROAD_WIDTH/2,.02,p.z+nz*side*ROAD_WIDTH/2);uv.push(side*.5+.5,i/20);}
 if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals();
 const road=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x202a33,roughness:.28,metalness:.18}));road.receiveShadow=true;scene.add(road);
 for(let side of [-1,1]){
  const points=[];for(let s=0;s<=TRACK_LENGTH;s+=4){const p=sampleTrack(s),nx=Math.cos(p.heading),nz=Math.sin(p.heading);points.push(new THREE.Vector3(p.x+nx*side*5.2,.42,p.z+nz*side*5.2));}
  const curve=new THREE.CatmullRomCurve3(points);const rail=new THREE.Mesh(new THREE.TubeGeometry(curve,points.length*2,.28,8,false),new THREE.MeshStandardMaterial({color:0x777d82,roughness:.8}));rail.castShadow=true;scene.add(rail);
  const curb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p.x,.05,p.z))),points.length*2,.1,6,false),new THREE.MeshStandardMaterial({color:0xf2c34d}));scene.add(curb);
 }
 // road lane dashes
 for(let s=0;s<TRACK_LENGTH;s+=18){const p=sampleTrack(s);const m=new THREE.Mesh(new THREE.BoxGeometry(.14,.025,7),new THREE.MeshBasicMaterial({color:0xc5cbd0}));m.position.set(p.x,.06,p.z);m.rotation.y=-p.heading;scene.add(m);}
 return road;
}
