import './styles.css';
import * as THREE from 'three';
import { OceanEnvironment } from './environment/OceanEnvironment';
import { createWarship } from './entities/Warship';
import { WarshipPhysicsController } from './physics/WarshipPhysicsController';
import { FleetCommandSystem } from './fleet/FleetCommandSystem';
import { NavalCollisionSystem } from './combat/NavalCollisionSystem';
import { ScenePostProcessing } from './rendering/ScenePostProcessing';
import type { Formation, InputState, ShipState } from './core/types';
const canvas=document.querySelector<HTMLCanvasElement>('#game-canvas')!;
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
const scene=new THREE.Scene();scene.background=new THREE.Color(0x829da7);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,5000);camera.position.set(0,110,175);
scene.add(new THREE.HemisphereLight(0xc5e4ee,0x293b43,2));const sun=new THREE.DirectionalLight(0xffe4c7,3.2);sun.position.set(-120,180,80);scene.add(sun);
const ocean=new OceanEnvironment(scene);const physics=new WarshipPhysicsController(ocean);
const friendly:ShipState[]=[
 createWarship('F01','AEGIS / F-01','friendly',0x687f88,new THREE.Vector3(0,0,0)),
 createWarship('F02','VANGUARD / F-02','friendly',0x82908c,new THREE.Vector3(-12,0,-55)),
 createWarship('F03','RESOLUTE / F-03','friendly',0x526e7b,new THREE.Vector3(12,0,-110))
];
const enemies:ShipState[]=[
 createWarship('H01','HOSTILE / H-01','hostile',0x87574a,new THREE.Vector3(90,0,240)),
 createWarship('H02','HOSTILE / H-02','hostile',0x765046,new THREE.Vector3(-110,0,330))
];
const all=[...friendly,...enemies];all.forEach(s=>scene.add(s.group));
const fleet=new FleetCommandSystem(friendly,enemies),collisions=new NavalCollisionSystem(),post=new ScenePostProcessing(renderer,scene,camera);
const input:InputState={forward:false,reverse:false,port:false,starboard:false,fire:false,torpedo:false};
const $=<T extends HTMLElement>(id:string)=>document.getElementById(id) as T;
const fleetList=$('fleet-list');let selected=fleet.selectedIndex;
function notify(message:string){const el=$('toast');el.textContent=message;el.classList.add('show');window.setTimeout(()=>el.classList.remove('show'),1500);}
function renderFleet():void{fleetList.innerHTML=friendly.map((s,i)=>'<button class="ship-row '+(i===selected?'active':'')+'" data-index="'+i+'"><span><b>'+s.name+'</b><small>DESTROYER / '+(s.sinking?'DISABLED':'OPERATIONAL')+'</small></span><strong>'+Math.round(s.hull)+'%</strong></button>').join('');fleetList.querySelectorAll<HTMLButtonElement>('[data-index]').forEach(b=>b.onclick=()=>{selected=Number(b.dataset.index);fleet.selectedIndex=selected;renderFleet();});}
renderFleet();
const keys=new Set<string>();
addEventListener('keydown',e=>{const key=e.key.toLowerCase();keys.add(key);if(e.key==='Tab'){e.preventDefault();fleet.selectNext();selected=fleet.selectedIndex;renderFleet();}if(['1','2','3'].includes(e.key)){const f:Formation[]=['line','echelon','line abreast'];fleet.setFormation(f[Number(e.key)-1]);document.querySelectorAll('[data-formation]').forEach((b)=>b.classList.toggle('selected',(b as HTMLElement).dataset.formation===fleet.formation));}if(key==='f'||e.code==='Space')fireWeapon(false);if(key==='g')fireWeapon(true);});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll<HTMLButtonElement>('[data-formation]').forEach(b=>b.onclick=()=>{fleet.setFormation(b.dataset.formation as Formation);document.querySelectorAll('[data-formation]').forEach(x=>x.classList.toggle('selected',x===b));notify('Formation order acknowledged');});
$('spacing').addEventListener('input',e=>{fleet.spacing=Number((e.target as HTMLInputElement).value);$('spacing-out').textContent=fleet.spacing+' m';});
for(const id of ['storm','sea'])$(id).addEventListener('input',e=>{const value=Number((e.target as HTMLInputElement).value)/100;ocean.setWeather(id==='storm'?value:ocean.weather.storm,id==='sea'?value:ocean.weather.sea);$(id+'-out').textContent=Math.round(value*100)+'%';});
function fireWeapon(torpedo:boolean):void{const ship=friendly[selected];if(ship.sinking)return;if(torpedo&&ship.torpedoes<=0){notify('Torpedoes depleted');return;}const target=enemies.filter(e=>!e.sinking).sort((a,b)=>a.position.distanceToSquared(ship.position)-b.position.distanceToSquared(ship.position))[0];if(!target){notify('No hostile contacts');return;}if(torpedo)ship.torpedoes--;const projectile=new THREE.Mesh(new THREE.SphereGeometry(torpedo?.65:.38,10,8),new THREE.MeshBasicMaterial({color:torpedo?0xffa86b:0xffe0a0}));projectile.position.copy(ship.group.position).add(new THREE.Vector3(0,4,0));scene.add(projectile);const start=projectile.position.clone(),end=target.group.position.clone().add(new THREE.Vector3(0,2,0));const duration=torpedo?2.5:1.2;let elapsed=0;const tick=(dt:number)=>{elapsed+=dt;projectile.position.lerpVectors(start,end,Math.min(1,elapsed/duration));projectile.position.y+=Math.sin(Math.min(1,elapsed/duration)*Math.PI)*14;if(elapsed>=duration){target.hull=Math.max(0,target.hull-(torpedo?34:14));target.flooding=Math.min(100,target.flooding+(torpedo?24:8));if(target.hull<=0)target.sinking=true;scene.remove(projectile);projectile.geometry.dispose();(projectile.material as THREE.Material).dispose();return true;}return false;};projectiles.push(tick);notify(torpedo?'Torpedo away':'Main battery firing');}
const projectiles:Array<(dt:number)=>boolean>=[];
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2(),waterPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0);
addEventListener('pointerdown',e=>{if((e.target as HTMLElement).closest('.panel,.footer,button,input'))return;pointer.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);raycaster.setFromCamera(pointer,camera);const point=new THREE.Vector3();if(raycaster.ray.intersectPlane(waterPlane,point)){fleet.setWaypoint(point);notify('Fleet waypoint assigned');}});
const islands=new THREE.Group();for(let i=0;i<11;i++){const angle=i*2.4,radius=430+(i%3)*65;const island=new THREE.Mesh(new THREE.ConeGeometry(28+(i%4)*8,75+(i%3)*25,7),new THREE.MeshStandardMaterial({color:0x465a50,roughness:1}));island.position.set(Math.cos(angle)*radius,25,Math.sin(angle)*radius);islands.add(island);}scene.add(islands);
const cameraTarget=new THREE.Vector3(),cameraDesired=new THREE.Vector3();let last=performance.now(),time=0;
function animate(now:number):void{requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;time+=dt;
 const helm=friendly[selected];if(helm&&!helm.sinking){if(keys.has('w'))helm.throttle=Math.min(1,helm.throttle+dt*.55);if(keys.has('s'))helm.throttle=Math.max(-.2,helm.throttle-dt*.65);if(keys.has('a'))helm.heading+=dt*.65*(.4+Math.abs(helm.throttle));if(keys.has('d'))helm.heading-=dt*.65*(.4+Math.abs(helm.throttle));}
 fleet.update(dt);ocean.update(dt);for(const ship of all)physics.update(ship,dt,time);collisions.update(all);
 for(let i=projectiles.length-1;i>=0;i--)if(projectiles[i](dt))projectiles.splice(i,1);
 const selectedShip=friendly[selected];cameraDesired.set(selectedShip.position.x-Math.sin(selectedShip.heading)*135,100+ocean.weather.sea*30,selectedShip.position.z-Math.cos(selectedShip.heading)*135);camera.position.lerp(cameraDesired,1-Math.exp(-dt*.8));cameraTarget.set(selectedShip.position.x,0,selectedShip.position.z);camera.lookAt(cameraTarget);
 $('hostiles').textContent=String(enemies.filter(s=>!s.sinking).length).padStart(2,'0');$('wind').textContent=Math.round(ocean.weather.wind)+' kn';$('visibility').textContent=(8-ocean.weather.storm*6).toFixed(1)+' km';$('ship-name').textContent=selectedShip.name;$('speed').textContent=(selectedShip.velocity.length()*1.944).toFixed(1)+' kn';$('hull').textContent=Math.round(selectedShip.hull)+'%';$('hull-bar').style.width=selectedShip.hull+'%';$('flood').textContent=Math.round(selectedShip.flooding)+'%';$('heel').textContent=(selectedShip.heel*57.3).toFixed(1)+'°';renderFleet();post.render();}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();post.resize(innerWidth,innerHeight);});
