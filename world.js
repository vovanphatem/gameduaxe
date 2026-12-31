import * as THREE from 'three';
export function createCar(color,isPlayer=false){
 const group=new THREE.Group(),paint=new THREE.MeshStandardMaterial({color,metalness:.72,roughness:.2}),glass=new THREE.MeshStandardMaterial({color:0x142637,metalness:.35,roughness:.12}),rubber=new THREE.MeshStandardMaterial({color:0x080a0d,roughness:.92}),rim=new THREE.MeshStandardMaterial({color:0xaeb7c2,metalness:.85,roughness:.22});
 const body=new THREE.Mesh(new THREE.BoxGeometry(2.02,.58,4.35),paint);body.position.y=.66;body.castShadow=true;group.add(body);
 const hood=new THREE.Mesh(new THREE.BoxGeometry(1.9,.22,1.12),paint);hood.position.set(0,.91,-1.25);group.add(hood);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.56,.68,1.82),glass);cabin.position.set(0,1.17,.25);cabin.castShadow=true;group.add(cabin);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(1.45,.12,1.35),paint);roof.position.set(0,1.53,.28);group.add(roof);
 const wheels=[];for(const x of [-.99,.99])for(const z of [-1.42,1.42]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.24,20),rubber);w.rotation.z=Math.PI/2;w.position.set(x,.42,z);w.castShadow=true;group.add(w);wheels.push(w);const r=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.25,16),rim);r.rotation.z=Math.PI/2;r.position.copy(w.position);group.add(r);}
 const spoiler=new THREE.Mesh(new THREE.BoxGeometry(1.85,.08,.35),paint);spoiler.position.set(0,1.28,1.95);group.add(spoiler);
 const headmat=new THREE.MeshBasicMaterial({color:0xfff0bd}),tailmat=new THREE.MeshBasicMaterial({color:0xff183d});
 for(const x of [-.68,.68]){let h=new THREE.Mesh(new THREE.BoxGeometry(.32,.16,.06),headmat);h.position.set(x,.72,-2.19);group.add(h);let t=new THREE.Mesh(new THREE.BoxGeometry(.36,.16,.06),tailmat);t.position.set(x,.72,2.19);group.add(t);}
 if(isPlayer){const stripe=new THREE.Mesh(new THREE.BoxGeometry(.16,.012,3.8),new THREE.MeshBasicMaterial({color:0xffffff}));stripe.position.set(0,.97,0);group.add(stripe);}
 return {group,wheels};
}
