import { clock,gears } from './boss.ts'
import { bossSolids,handBoxes,type BossSolid,type HandBox } from './collision.ts'
import { distance,type Pillow,type Game } from './game.ts'

type Pos=Pick<Pillow,'x'|'y'|'z'>
type Thrower=Pos & {yaw:number,slot:number,id:string}
type Collider=BossSolid | HandBox
export type Flight=Pick<Pillow,'x'|'y'|'z'|'vx'|'vy'|'vz'>
export type Impact={kind:'gear'|'king'|'floor'|'rim'|'hand'|'number',index:number}

// The soft corners fold away on contact. Use the same core at every spin angle.
export const pillowRadius=.44, pillowHeight=.29
const gravity=16

function local(p:Pos,b:Collider){
  const c=Math.cos(b.angle??0),s=Math.sin(b.angle??0),x=p.x-b.x,z=p.z-b.z
  return {x:x*c-z*s,y:p.y-b.y,z:x*s+z*c}
}

// Sweep against expanded slabs in obstacle space. For a rotating hand, transform
// each endpoint with the hand's pose at that instant to account for both motions.
function contact(from:Pos,to:Pos,b:Collider,end=b){
  const a=local(from,b),c=local(to,end)
  const w=b.w/2+pillowRadius,h=b.h/2+pillowHeight,d=b.d/2+pillowRadius
  let enter=0,exit=1
  function slab(start:number,finish:number,half:number){
    const delta=finish-start
    if(!delta)return Math.abs(start)<=half
    const left=(-half-start)/delta,right=(half-start)/delta
    enter=Math.max(enter,Math.min(left,right))
    exit=Math.min(exit,Math.max(left,right))
    return enter<=exit
  }
  if(!slab(a.z,c.z,d)||!slab(a.x,c.x,w)||!slab(a.y,c.y,h))return Infinity
  if(b.kind==='gear'){
    // The teeth sit on a round face; a near miss at a box corner is still a miss.
    const x=a.x/w,y=a.y/h,vx=(c.x-a.x)/w,vy=(c.y-a.y)/h
    const speed=vx*vx+vy*vy,proj=x*vx+y*vy,offset=x*x+y*y-1
    if(!speed)return offset<=0?enter:Infinity
    const disc=proj*proj-speed*offset
    if(disc<0)return Infinity
    enter=Math.max(enter,(-proj-Math.sqrt(disc))/speed)
    exit=Math.min(exit,(-proj+Math.sqrt(disc))/speed)
  }
  return enter<=exit?enter:Infinity
}

function sweep(g:Game,solids:BossSolid[],from:Pos,to:Pos,age:number,dt:number){
  let at=Infinity,hit:Impact|undefined
  function record(t:number,kind:Impact['kind'],index=-1){
    if(t>=0&&t<=1&&t<at){at=t;hit={kind,index}}
  }
  for(const box of solids){
    if(box.kind==='lift'||box.kind==='pad')continue
    record(contact(from,to,box),box.kind==='body'?'king':box.kind,box.index)
  }
  if(Math.min(from.y,to.y)<=clock.handHeight+pillowHeight+.1){
    const end=handBoxes(g,age+dt)
    handBoxes(g,age).forEach((box,i)=>record(contact(from,to,box,end[i]),'hand'))
  }
  if(from.y<=pillowHeight)record(0,'floor')
  else if(to.y<=pillowHeight)record((from.y-pillowHeight)/(from.y-to.y),'floor')
  const r=clock.radius-pillowRadius
  if(Math.hypot(to.x,to.z)>=r){
    const dx=to.x-from.x,dz=to.z-from.z
    const dot=from.x*dx+from.z*dz,speed=dx*dx+dz*dz
    const inside=r*r-from.x*from.x-from.z*from.z
    record(inside<=0?0:(-dot+Math.sqrt(dot*dot+speed*inside))/speed,'rim')
  }
  if(hit){
    to.x=from.x+(to.x-from.x)*at
    to.y=from.y+(to.y-from.y)*at
    to.z=from.z+(to.z-from.z)*at
    return {hit,at}
  }
}

export function release(g:Game,p:Pos & {yaw:number}){
  const from={x:p.x,y:p.y+1.04,z:p.z}
  const to={x:p.x+.86*Math.sin(p.yaw),y:from.y,z:p.z+.86*Math.cos(p.yaw)}
  // Sweep even the short carry offset so a point-blank throw cannot start
  // behind a gear. Nudge into contact to retain the hit across float roundoff.
  if(sweep(g,bossSolids(g),from,to,g.boss!.age,0)){
    to.x+=Math.sin(p.yaw)*1e-6
    to.z+=Math.cos(p.yaw)*1e-6
  }
  return to
}

export function launch(g:Game,p:Thrower):Flight{
  const start=release(g,p),speed=p.slot===2?19:13
  const fx=Math.sin(p.yaw),fz=Math.cos(p.yaw)
  const flight={...start,vx:fx*speed,vy:4.6,vz:fz*speed}
  const target=gears.filter((q,i)=>{
    const range=distance(start,q)
    return !g.boss!.jammed.includes(i)&&range>.01&&range<11&&
      (q.x-start.x)*fx+(q.z-start.z)*fz>.6*range
  }).sort((a,b)=>distance(start,a)-distance(start,b))[0]
  if(target){
    const time=distance(start,target)/speed
    flight.vx=(target.x-start.x)/time
    flight.vz=(target.z-start.z)/time
    flight.vy=(1.55-start.y)/time+gravity*time/2
  }
  return flight
}

export function advanceThrow(g:Game,item:Flight,dt:number,age=g.boss!.age-dt,solids=bossSolids(g)):Impact|undefined{
  // Bound curvature error during long frames. No limit on linear travel per
  // step is necessary because contact is swept over the entire segment.
  const count=Math.max(1,Math.ceil(dt/(clock.substep*3))),step=dt/count
  for(let i=0;i<count;i++){
    const to={x:item.x+item.vx*step,y:item.y+(item.vy-gravity*step/2)*step,z:item.z+item.vz*step}
    const impact=sweep(g,solids,item,to,age+i*step,step)
    item.x=to.x;item.y=to.y;item.z=to.z
    item.vy-=gravity*step*(impact?.at??1)
    if(impact)return impact.hit
  }
}

export function predictThrow(g:Game,p:Thrower){
  const item=launch(g,p),points=[{...item}]
  const step=clock.substep*6,solids=bossSolids(g)
  // Every throw moves horizontally at constant speed and must reach the rim.
  const samples=Math.ceil(2*clock.radius/(step*Math.hypot(item.vx,item.vz)))
  for(let i=0;i<samples;i++){
    const impact=advanceThrow(g,item,step,g.boss!.age+i*step,solids)
    points.push({...item})
    if(impact)return {points,impact}
  }
  return {points,impact:{kind:'rim',index:-1} as Impact}
}
