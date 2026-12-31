import { distance,type Game,type Point } from './game.ts'
import { tuning } from './difficulty.ts'

export type Phase=1|2|3
export interface Boss {
  phase:Phase
  age:number
  count:number
  jammed:number[]
  placed:number
  failures:number
  lastThrow:string
  cycle:number
  stuffed:string[]
  pairUntil:number
  lastRing:number
  rings:number
  pressed:string[]
  readyAt:number
  wake:number
  ending:number
}
export const bossMusic={introTick:.72,bpm:[96,120,150]}
export const clock={
  lesson:2.4, hintAfter:2, intro:6, uncleShot:1.55, rise:3, eyes:1.9, spawnGrace:2, protection:tuning.protection,
  sleep:tuning.initialSleep, bonus:tuning.gateBonus, soloReturn:tuning.soloReturn,
  drainScale:.36, maxSleep:100, sing:4, singer:6, shake:.38,
  pushTime:.46,pushDistance:4.4,pushArc:1.25,substep:1/120,
  radius:14, gears:3, handHeight:.57, minute:13.5, hour:8.9, hourRatio:.56,
  reverse:6, reverseWarning:.65, shockSpeed:4.8, waveHeight:.59, waveWidth:.65,
  muffles:3, liftHeight:4.1, boardHeight:.25, ascent:2, descent:1.6,
  pair:2.5, ringDamage:12, ringing:.9, echoes:[0,1.25],
  snoozes:3, split:3.25, splitFlight:1.15, reset:1.65, padRadius:1.65,
  flipEvery:9, flipLength:3.8, tiltPeriod:6, flight:8, peek:1.1,
  shrink:1.75, whistle:4.4, credits:8.6, awards:25, creditsEnd:32, scold:2.8,
  profiles:{
    easy:{sync:2,board:7,charge:8,speed:.55,warning:6,waves:[]},
    medium:{sync:2,board:5.5,charge:6,speed:.84,warning:3,waves:[5]},
    hard:{sync:1.25,board:4,charge:4.5,speed:1.13,warning:1.25,waves:[4,5.6,17,18.6,30,31.6]}
  }
}
export const profile=(g:Game)=>clock.profiles[g.difficulty]
export const radial=(angle:number,r:number)=>({x:r*Math.sin(angle),z:r*Math.cos(angle)})
export const numbers=Array.from({length:12},(_,i)=>({
  ...radial(Math.PI-i*Math.PI/6,11.6),y:.325,w:2.4,d:2.4,h:.65
}))
export const gears=[0,-1.23,1.23].map(angle=>({...radial(angle,3.3),angle}))
export const pillowSpot=(i:number)=>radial((i+.5)*Math.PI/6,11.6)
export const radius=(p:Point)=>Math.hypot(p.x,p.z)
export function padReady(g:Game,p:Point & {y:number},id:string){
  const b=g.boss!
  return b.age>=b.readyAt&&p.y<=.85&&distance(p,pad(g,id))<=clock.padRadius&&!b.pressed.includes(id)
}
export function bellReady(g:Game,p:Point & {y:number},id:string){
  const b=g.boss!,i=p.x<0?0:1
  return lift(g).charge>0&&p.y>=clock.liftHeight-.2&&aboard(p)&&distance(p,bells[i])<=2.1&&
    !b.stuffed[i]&&!b.stuffed.includes(id)
}
export function hands(g:Game,age=g.boss!.age){
  const t=Math.max(0,age),cycle=t%(2*clock.reverse)
  if(g.boss!.phase!==1)return []
  const angle=profile(g).speed*(g.difficulty==='hard'?Math.min(cycle,2*clock.reverse-cycle):t)
  return [{angle:1.7+angle,length:clock.minute},{angle:-1.35+angle*clock.hourRatio,length:clock.hour}]
}
export function waves(g:Game,age=g.boss!.age){
  const {warning,waves}=profile(g)
  const b=g.boss!
  const echoes=b.rings?clock.echoes.map(delay=>(age-b.lastRing-delay)*clock.shockSpeed).filter(r=>r>0&&r<clock.radius+clock.waveWidth):[]
  return echoes.concat(waves.map(start=>(age-start-warning)*clock.shockSpeed)
    .filter(r=>r>=-warning*clock.shockSpeed&&r<=clock.radius+clock.waveWidth))
}
// Work in the players' local frame as the clock rolls relative to the room.
export function roll(g:Game){
  const b=g.boss
  if(b?.phase!==3||b.ending>=0||b.wake>=0)return 0
  if(b.age<0)return 0
  const f=b.age%clock.flipEvery
  const u=Math.min(1,f/clock.flipLength)
  return .24*Math.sin(2*Math.PI*b.age/clock.tiltPeriod)+2*Math.PI*u*u*(3-2*u)
}
export function pad(g:Game,id:string){
  const n=g.players.length,round=g.boss!.count
  const i=g.players.findIndex(p=>p.id===id)
  const angle=n===1?[0,-.85,.85][round%3]:(i-(n-1)/2)*(n===2?1.3:.86)
  return radial(round===1?angle+1.7:round===2?-angle-.55:angle,7.3)
}
export const bells=[{x:-2,z:2.9},{x:2,z:2.9}]
export const liftDeck={width:6.6,from:1.7,to:10.35}
export function aboard(p:Point){
  return Math.abs(p.x)<=liftDeck.width/2&&p.z>=liftDeck.from&&p.z<=liftDeck.to
}
export function lift(g:Game){
  const b=g.boss!,{board,charge}=profile(g)
  const cycle=b.cycle,top=board+clock.ascent
  const up=Math.max(0,Math.min(1,cycle<0?-cycle/clock.descent:(cycle-board)/clock.ascent))
  const height=clock.boardHeight+(clock.liftHeight-clock.boardHeight)*up*up*(3-2*up)
  return {height,left:top+charge-cycle,charge:Math.max(0,Math.min(1,(cycle-top)/charge)),boarding:board-cycle}
}
