import { rules,tuning } from '../../shared/difficulty.ts'
import { distance,type Game,type Player } from '../../shared/game.ts'
import { onLid,steam,splitStove,valves } from '../../shared/kitchen.ts'
import { hit } from '../meter.ts'

export const kitchen={
  warning(g:Game){g.event.z=tuning.belanRange},
  start(g:Game){g.event.age=0},
  update(g:Game,dt:number){
    const e=g.event,j=g.job
    e.z=tuning.belanRange*Math.cos(e.age*tuning.belanRate)
    for(const p of g.players){
      if(p.down)continue
      const lid=onLid(g,p)
      if(Math.abs(p.z-e.z)<.8&&p.y<1.06||lid>=0&&steam(g,lid)==='hot')hit(g,p)
    }
    if(splitStove(g)){
      const held=valves.every(q=>g.players.some(p=>!p.down&&p.using&&distance(q,p)<2.3))
      e.progress=j.step&&held?Math.min(1,e.progress+dt/tuning.valveHold):0
      j.done=e.progress>=1
    }else if(j.done)e.progress=1
  },
  use(g:Game,p:Player){
    const i=valves.findIndex(q=>distance(p,q)<2.3)
    if(i<0)return false
    const j=g.job
    if(!j.step||splitStove(g))return true
    j.step|=2<<i
    j.done=rules(g).twists===1?j.step===7:true
    return true
  },
  end(){}
}

// Hot liquid is present before the belan arrives. A landing on any lid
// counts for the team, even during the warning.
export const crossing={
  tick(g:Game){
    if(g.event.mode==='clear')return
    for(const p of g.players){
      if(p.down)continue
      if(Math.abs(p.z)<tuning.boilingHalfWidth&&p.y<.35)hit(g,p)
      const i=onLid(g,p)
      if(i>=0&&p.grounded&&steam(g,i)!=='hot')g.job.step|=1
    }
  },
  use(){return false}
}
