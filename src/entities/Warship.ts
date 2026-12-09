import * as THREE from 'three';
import type { ShipState } from '../core/types';
export function createWarship(id:string,name:string,faction:'friendly'|'hostile',color:number,position:THREE.Vector3):ShipState {
  const group=new THREE.Group(); const hullMat=new THREE.MeshStandardMaterial({color,metalness:.58,roughness:.4});
  const deckMat=new THREE.MeshStandardMaterial({color:0x89999a,metalness:.38,roughness:.62});
  const hull=new THREE.Mesh(new THREE.BoxGeometry(8,3.2,30),hullMat);hull.position.y=1;group.add(hull);
  const bow=new THREE.Mesh(new THREE.ConeGeometry(4,9,4),hullMat);bow.rotation.x=Math.PI/2;bow.position.set(0,1,18);group.add(bow);
  const deck=new THREE.Mesh(new THREE.BoxGeometry(6,1.5,13),deckMat);deck.position.set(0,3.1,0);group.add(deck);
  const bridge=new THREE.Mesh(new THREE.BoxGeometry(4,4.5,5),deckMat);bridge.position.set(0,5.7,-2);group.add(bridge);
  const mast=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.12,.2,8),deckMat);mast.add(pole);pole.position.y=4;
  for(let i=0;i<3;i++){const bar=new THREE.Mesh(new THREE.BoxGeometry(3.5,.16,.16),deckMat);bar.position.set(0,3+i*1.5,0);mast.add(bar);}mast.position.set(0,8,-3);group.add(mast);
  for(const z of [-8,10]){const turret=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(1.7,1.9,1.2,12),deckMat);turret.add(base);const barrel=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,4.5,8),deckMat);barrel.rotation.x=Math.PI/2;barrel.position.z=2.3;turret.add(barrel);turret.position.set(0,4,z);group.add(turret);}
  group.position.copy(position);return{id,name,faction,group,position:position.clone(),velocity:new THREE.Vector3(),heading:0,throttle:faction==='hostile'?.25:0,hull:100,flooding:0,heel:0,radius:13,fireCooldown:0,torpedoes:3,sinking:false};
}
export function applyDamage(ship:ShipState,amount:number):void{if(ship.sinking)return;ship.hull=Math.max(0,ship.hull-amount);ship.flooding=Math.min(100,ship.flooding+amount*.42);if(ship.hull<=0){ship.sinking=true;ship.throttle=0;}}
