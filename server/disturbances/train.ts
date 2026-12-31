import { rules } from '../../shared/difficulty.ts'
import { brake,teamSize,distance,lever,type Game,type Player } from '../../shared/game.ts'
import { hit } from '../meter.ts'
export const train={
  warning(g:Game){g.event.x=-17},
  start(g:Game){g.event.age=0},
  update(g:Game,dt:number){
    const e=g.event
    e.x=-17+e.age*9%35
    for(const p of g.players){
      if(Math.abs(e.x-p.x)<2.25&&Math.abs(p.z)<1.52&&p.y<2.45)hit(g,p)
    }
  },
  use(g:Game,p:Player){
    if(rules(g).twists&&distance(brake,p)<2.55){
      g.job.step=1
      return true
    }
    if(distance(lever,p)>2.55)return false
    const split=rules(g).twists===2&&teamSize(g)>1
    if(split&&!g.players.some(q=>!q.down&&q.using&&distance(q,brake)<2.55))return false
    if(!split&&rules(g).twists&&!g.job.step)return false
    g.event.progress=1
    return true
  },
  end(g:Game){g.event.x=-17}
}
