import { rules,tuning } from '../../shared/difficulty.ts'
import { localBrakes,teamSize,distance,type Game,type Player } from '../../shared/game.ts'
import { hit } from '../meter.ts'

export const monsoon={
  warning(g:Game){Object.assign(g.event,{x:-17,z:1.6})},
  start(g:Game){g.event.age=0},
  update(g:Game,dt:number){
    const e=g.event,travel=e.age*tuning.localSpeed
    e.x=travel%34-17
    e.z=Math.floor(travel/34)%2?-1.6:1.6
    const split=rules(g).twists===2
    for(const p of g.players){
      if(p.y>3)continue
      const collision=(s:number)=>Math.abs(s*e.x-p.x)<2.8&&Math.abs(s*e.z-p.z)<1.45
      if(collision(1)||split&&collision(-1))hit(g,p)
    }
    const stops=split&&teamSize(g)>1?localBrakes:localBrakes.slice(0,1)
    const held=stops.every(q=>g.players.some(p=>!p.down&&p.using&&distance(p,q)<2.4))
    e.progress=g.job.done&&held?Math.min(1,e.progress+dt/tuning.brakeHold):0
  },
  use(_g:Game,p:Player){return localBrakes.some(q=>distance(p,q)<2.4)},
  end(g:Game){g.event.x=-17}
}
