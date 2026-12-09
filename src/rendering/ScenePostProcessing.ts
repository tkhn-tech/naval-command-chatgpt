import * as THREE from 'three';
export class ScenePostProcessing {
  constructor(private renderer:THREE.WebGLRenderer,private scene:THREE.Scene,private camera:THREE.Camera){renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.outputColorSpace=THREE.SRGBColorSpace;scene.fog=new THREE.FogExp2(0x819da6,.00145);camera.layers.enableAll();}
  render():void{this.renderer.render(this.scene,this.camera);}
  resize(width:number,height:number):void{this.renderer.setSize(width,height);}
}