import * as THREE from 'three';
import type { WeatherState } from '../core/types';
type Wave = { direction: THREE.Vector2; amplitude: number; waveNumber: number; speed: number; steepness: number };
export class OceanEnvironment {
  readonly mesh: THREE.Mesh;
  readonly waves: Wave[] = [
    {direction:new THREE.Vector2(1,.25).normalize(),amplitude:1.5,waveNumber:.045,speed:1.0,steepness:.42},
    {direction:new THREE.Vector2(.35,1).normalize(),amplitude:1.0,waveNumber:.075,speed:.82,steepness:.35},
    {direction:new THREE.Vector2(-.8,.4).normalize(),amplitude:.58,waveNumber:.13,speed:.72,steepness:.3},
    {direction:new THREE.Vector2(.2,-1).normalize(),amplitude:.34,waveNumber:.21,speed:.62,steepness:.25},
    {direction:new THREE.Vector2(-1,-.3).normalize(),amplitude:.19,waveNumber:.34,speed:.5,steepness:.2},
    {direction:new THREE.Vector2(.7,.7).normalize(),amplitude:.11,waveNumber:.52,speed:.4,steepness:.15}
  ];
  weather: WeatherState = {storm:.25,sea:.3,wind:18};
  private geometry: THREE.PlaneGeometry;
  private positions: THREE.BufferAttribute;
  private time = 0;
  constructor(scene: THREE.Scene) {
    this.geometry = new THREE.PlaneGeometry(2400,2400,220,220);
    this.geometry.rotateX(-Math.PI/2);
    this.positions = this.geometry.attributes.position as THREE.BufferAttribute;
    const material = new THREE.MeshPhysicalMaterial({color:0x155064,metalness:.22,roughness:.24,clearcoat:.9,clearcoatRoughness:.13});
    this.mesh = new THREE.Mesh(this.geometry,material); this.mesh.position.y=-1; this.mesh.frustumCulled=false; scene.add(this.mesh);
  }
  sample(x:number,z:number,t=this.time): number {
    let y=0; const scale=.55+this.weather.sea*2.5+this.weather.storm*.6;
    for(const w of this.waves){const phase=w.waveNumber*(x*w.direction.x+z*w.direction.y)-t*w.speed;y+=w.amplitude*scale*Math.sin(phase);}
    return y;
  }
  update(dt:number): void {
    this.time+=dt;
    for(let i=0;i<this.positions.count;i++){const x=this.positions.getX(i),z=this.positions.getZ(i);this.positions.setY(i,this.sample(x,z));}
    this.positions.needsUpdate=true; this.geometry.computeVertexNormals();
    const m=this.mesh.material as THREE.MeshPhysicalMaterial;
    m.color.setRGB(.025,.19-this.weather.storm*.055,.25-this.weather.storm*.065);
  }
  setWeather(storm:number,sea:number):void{this.weather.storm=THREE.MathUtils.clamp(storm,0,1);this.weather.sea=THREE.MathUtils.clamp(sea,0,1);this.weather.wind=12+this.weather.storm*52;}
  getTime():number{return this.time;}
}