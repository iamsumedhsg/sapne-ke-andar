import {clock,radius,waves} from '../shared/boss.ts'
import {bossSolids,capsule,clearance,handBoxes} from '../shared/collision.ts'
import {distance,type Game,type Player} from '../shared/game.ts'
import {noise} from './meter.ts'

type Position=Pick<Player,'x'|'y'|'z'>
const previous=new WeakMap<Player,Position>()
export function clearMotion(p:Player){
  previous.delete(p)
  delete p.push
}

// Both shapes can move during one room tick. Bound tip travel to ~13 cm
// per sample, including across a reversal. Don't sweep teleports or respawns.
export function checkImpact(g:Game,p:Player,dt:number){
  const old=previous.get(p)
  const from=old&&distance(old,p)<Math.max(1.9,dt*18)?old:p
  previous.set(p,{x:p.x,y:p.y,z:p.z})
  if(p.safe>0)return
  const age=g.boss!.age
  const steps=Math.ceil(Math.max(1,dt/clock.substep,distance(from,p)/.12))
  for(let i=0;i<=steps;i++){
    const u=i/steps,at=age-dt*(1-u)
    const x=from.x+(p.x-from.x)*u,z=from.z+(p.z-from.z)*u,y=from.y+(p.y-from.y)*u
    const struck=handBoxes(g,at).some(b=>{
      const top=b.y+b.h/2
      if(y>=top)return false
      return Math.hypot(clearance({x,z},b),Math.max(0,y+capsule.radius-top))<capsule.radius
    })
    if(struck||y<clock.waveHeight&&waves(g,at).some(r=>r>0&&Math.abs(Math.hypot(x,z)-r)<clock.waveWidth)){
      knock(g,p)
      return
    }
  }
}

function knock(g:Game,p:Player){
  noise(g,p)
  p.safe=clock.protection
  p.bumps=(p.bumps??0)+1
  p.dashing=p.singing=p.using=p.grounded=false
  const r=radius(p)||1
  let x=p.x,z=p.z
  const solids=bossSolids(g)
  for(let i=1;i<=44;i++){
    const k=1+clock.pushDistance*i/(44*r)
    const q={x:p.x*k,z:p.z*k}
    if(solids.some(b=>b.h>1&&clearance(q,b)<capsule.radius&&b.y-b.h/2<p.y+capsule.height&&clearance(q,b)<clearance(p,b)))break
    x=q.x;z=q.z
  }
  p.push={x,z,fromX:p.x,fromY:p.y,fromZ:p.z,until:g.time+clock.pushTime}
  previous.delete(p)
}

// Ignore delayed movement packets until all clients have the new pose epoch.
export function advancePush(g:Game,p:Player){
  const push=p.push!
  const u=Math.min(1,1+(g.time-push.until)/clock.pushTime)
  p.x=push.fromX+(push.x-push.fromX)*u
  p.z=push.fromZ+(push.z-push.fromZ)*u
  let floor=0
  for(const b of bossSolids(g)){
    if(b.kind==='number'||b.kind==='pad'||b.kind==='lift'&&b.y<1){
      const gap=clearance(p,b)
      if(gap===0)floor=Math.max(floor,b.y+b.h/2)
    }
  }
  p.y=Math.max(floor,push.fromY*(1-u)+4*clock.pushArc*u*(1-u))
  if(u>=1){
    p.grounded=true;p.moving=0;p.respawns++
    delete p.push
  }
}
