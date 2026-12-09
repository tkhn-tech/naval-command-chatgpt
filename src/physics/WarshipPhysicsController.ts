import * as THREE from 'three';
import type { ShipState } from '../core/types';
import { OceanEnvironment } from '../environment/OceanEnvironment';
export class WarshipPhysicsController {
  private readonly buoyancyOffsets:THREE.Vector3[]=[];
  constructor(private ocean:OceanEnvironment){for(const x of [-3,0,3])for(const z of [-11,-5,1,7])this.buoyancyOffsets.push(new THREE.Vector3(x,0,z));}
  update(ship:ShipState,dt:number,time:number):void{
    const forward=new THREE.Vector3(Math.sin(ship.heading),0,Math.cos(ship.heading));
    const desired=ship.sinking?0:ship.throttle*25;
    const acceleration=(desired-ship.velocity.dot(forward))*.72;
    ship.velocity.addScaledVector(forward,acceleration*dt);
    const drag=Math.exp(-(.13+ship.flooding*.003)*dt);ship.velocity.multiplyScalar(drag);
    ship.position.addScaledVector(ship.velocity,dt);
    let average=0;for(const p of this.buoyancyOffsets){const local=p.clone().applyAxisAngle(new THREE.Vector3(0,1,0),ship.heading);average+=this.ocean.sample(ship.position.x+local.x,ship.position.z+local.z,time);}
    average/=this.buoyancyOffsets.length;
    const sinkingOffset=ship.sinking?Math.min(13,(time%100)*.14):ship.flooding*.035;
    ship.group.position.set(ship.position.x,average-1.8-sinkingOffset,ship.position.z);
    ship.heel=THREE.MathUtils.damp(ship.heel,Math.sin(time*.8+ship.position.x*.01)*this.ocean.weather.sea*.08+ship.flooding*.001,2,dt);
    ship.group.rotation.set(ship.heel,ship.heading,Math.sin(time*.65+ship.position.z*.01)*this.ocean.weather.sea*.045);
    if(ship.flooding>0&&!ship.sinking)ship.flooding=Math.min(100,ship.flooding+dt*.12);
  }
}