import { rules,tuning } from './difficulty.ts'
import { teamSize,type Game,type Point } from './game.ts'
import { platformX } from './layout.ts'

export const valves=[{x:-5,z:-10},{x:5,z:-10}]
export const splitStove=(g:Game)=>rules(g).twists===2&&teamSize(g)>1
export function lids(g:Game){
  return [-9,0,9].map(x=>({
    x:platformX(g,{x,z:0}),y:.65,z:0,w:3.6,h:1.3,d:3.6
  }))
}
export function onLid(g:Game,p:Point&{y:number}){
  return lids(g).findIndex(b=>Math.abs(p.x-b.x)<b.w/2+.15&&Math.abs(p.z)<b.d/2+.15&&Math.abs(p.y-b.h)<.2)
}
export function steam(g:Game,i:number){
  if(!rules(g).twists||g.event.mode!=='active')return 'cool'
  const cycle=g.event.age/tuning.steamInterval
  if(Math.floor(cycle)%3!==i)return 'cool'
  const left=(1-cycle%1)*tuning.steamInterval
  if(left<tuning.steamBlast)return 'hot'
  return left<tuning.steamBlast+tuning.steamWarning?'warning':'cool'
}
