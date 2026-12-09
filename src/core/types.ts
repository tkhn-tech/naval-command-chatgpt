import * as THREE from 'three';
export type Formation = 'line' | 'echelon' | 'line abreast';
export interface WeatherState { storm: number; sea: number; wind: number; }
export interface ShipState {
  id: string; name: string; faction: 'friendly' | 'hostile'; group: THREE.Group;
  position: THREE.Vector3; velocity: THREE.Vector3; heading: number; throttle: number;
  hull: number; flooding: number; heel: number; radius: number; fireCooldown: number;
  torpedoes: number; sinking: boolean;
}
export interface InputState { forward: boolean; reverse: boolean; port: boolean; starboard: boolean; fire: boolean; torpedo: boolean; }
