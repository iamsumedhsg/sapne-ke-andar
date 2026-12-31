import type { Difficulty } from './difficulty.ts'
export interface Point { x:number; z:number }
export interface Pose extends Point { y:number; yaw:number; moving:number; grounded:boolean; dashing:boolean; singing:boolean }
export interface MatchStats {
  falls:number; noise:number; keys:number; pillows:number; rescues:number; singing:number
}
export interface Player extends Pose {
  stats:MatchStats
  push?:Point & {fromX:number,fromY:number,fromZ:number,until:number}
  bumps?:number
  id:string; name:string; slot:number; noise:number; down:number
  revives:number; eliminated:boolean; respawns:number
  checkpoint:Point & { y:number }
  using:boolean; safe:number; ping: (Point & {until:number}) | null
}
export interface Pillow extends Point { y:number; vx:number; vy:number; vz:number; thrownBy:string|null; holder:string|null; color:string }
export type Mode = 'practice'|'challenge'
export interface Game {
  mode:Mode
  order:number[]
  index:number
  practice?:import('./boss.ts').Phase
  boss?:import('./boss.ts').Boss
  difficulty:Difficulty
  alarm:Disturbance
  code:string; solo:boolean; host:string; players:Player[]; pillows:Pillow[]
  job:Job; keys:Key[]; event:Disturbance
  phase:'lobby'|'playing'|'won'|'lost'; stage:number; time:number; sleep:number
}
export interface Job extends Point {done:boolean; yaw:number; step:number; holder:string; stun:number; mutedUntil:number}
export interface Key extends Point { y:number; taken:boolean; hidden:boolean; home:number }
export interface Disturbance extends Point {
  mode:'quiet'|'warning'|'active'|'clear'; age:number; progress:number
}
export const gate={x:0,z:-11.9}
export const pump={x:-10,z:9}
export const localBrakes=[{x:11,z:-5},{x:-10,z:-5}]
export const brake={x:-10,z:-3.5}
export const lever={x:10,z:-3.5}
export const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export const canExit=(g:Game)=>!g.boss&&g.job.done&&g.keys.every(k=>k.taken)&&g.event.mode==='clear'&&g.alarm.mode!=='active'&&g.alarm.mode!=='warning'
export const teamSize=(g:Game)=>Math.min(2,g.players.filter(p=>!p.eliminated).length)
export const titles=['Dream Begins','Sarkari Office','School Exam','Lottery Palace','Shopping List Nightmare','Monsoon Local Train',"Relatives' Wedding",'Cricket Final','Giant Kitchen']
export const ticket={x:10,z:-3},archive={x:-4,z:8}
export const sheet={x:10,z:-1}, bedPos={x:-5,z:-3.9}
export const drains=[{x:-10,z:-1},{x:10,z:-1}]
export const pedal={x:5,z:-3}
export const net={x:-10,z:-3.5}, fanBase={x:0,z:-6}
export const shelters=[{x:-7,z:9},{x:7,z:9}]
export const anchors=[{x:-4,z:4},{x:4,z:4},{x:-4,z:-6},{x:4,z:-6}]
export const roles=['Runner','Singer','Pitcher','Medic']
export const powers=['Run 12% faster','Restore 6 sleep/s','Throw faster','Revive from farther away']
export const spawn=[0,-2,2,4]
export const colors=['#36e4ce','#ff806d','#ffda4a','#bd95ff']

