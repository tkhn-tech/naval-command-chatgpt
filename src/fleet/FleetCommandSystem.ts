import * as THREE from 'three';
import type { Formation, ShipState } from '../core/types';
function dampAngle(current:number,target:number,lambda:number,dt:number):number{const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));return current+delta*(1-Math.exp(-lambda*dt));}
export class FleetCommandSystem {
  formation:Formation='line';spacing=55;waypoint:THREE.Vector3|null=null;selectedIndex=0;
  constructor(readonly friendly:ShipState[],readonly enemies:ShipState[]){}
  selectNext():void{this.selectedIndex=(this.selectedIndex+1)%this.friendly.length;}
  setFormation(value:Formation):void{this.formation=value;}
  setWaypoint(point:THREE.Vector3):void{this.waypoint=point.clone();}
  update(dt:number):void{
    const lead=this.friendly[0];if(!lead)return;
    for(let i=0;i<this.friendly.length;i++){const ship=this.friendly[i];if(ship.sinking)continue;
      if(i===this.selectedIndex&&this.waypoint){const dx=this.waypoint.x-ship.position.x,dz=this.waypoint.z-ship.position.z;const desired=Math.atan2(dx,dz);ship.heading=dampAngle(ship.heading,desired,1.1,dt);if(Math.hypot(dx,dz)>12)ship.throttle=THREE.MathUtils.damp(ship.throttle,.58,.5,dt);else{ship.throttle=0;this.waypoint=null;}continue;}
      if(i===0)continue;
      const side=this.formation==='echelon'?-i*this.spacing:this.formation==='line abreast'?(i===1?-1:1)*this.spacing:0;
      const back=this.formation==='line'? -i*this.spacing:this.formation==='echelon'?-i*this.spacing:-8;
      const c=Math.cos(lead.heading),s=Math.sin(lead.heading);
      const targetX=lead.position.x+side*c+back*s,targetZ=lead.position.z-side*s+back*c;
      const dx=targetX-ship.position.x,dz=targetZ-ship.position.z;
      ship.heading=THREE.MathUtils.dampAngle(ship.heading,Math.atan2(dx,dz),1.3,dt);
      ship.throttle=THREE.MathUtils.damp(ship.throttle,Math.min(.72,Math.hypot(dx,dz)*.012),.7,dt);
    }
    for(const enemy of this.enemies){if(enemy.sinking)continue;const target=this.friendly.filter(s=>!s.sinking).sort((a,b)=>a.position.distanceToSquared(enemy.position)-b.position.distanceToSquared(enemy.position))[0];if(!target)continue;const dx=target.position.x-enemy.position.x,dz=target.position.z-enemy.position.z;enemy.heading=THREE.MathUtils.dampAngle(enemy.heading,Math.atan2(dx,dz),.5,dt);enemy.throttle=.36;enemy.fireCooldown-=dt;if(enemy.fireCooldown<=0&&Math.hypot(dx,dz)<190){enemy.fireCooldown=4.5;target.hull=Math.max(0,target.hull-1.5);target.flooding=Math.min(100,target.flooding+.7);if(target.hull<=0)target.sinking=true;}}
  }
}