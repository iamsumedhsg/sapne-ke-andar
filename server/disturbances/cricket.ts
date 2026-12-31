import { tuning } from '../../shared/difficulty.ts'
import { cheering,needsLori,singingAtCrease,speaker } from '../../shared/cricket.ts'
import { distance,type Game,type Player } from '../../shared/game.ts'

export const cricket={
  warning(){},
  start(g:Game){g.event.age=0},
  update(g:Game,dt:number){
    const e=g.event
    // One chance per ball. A missed cheer costs sleep and repeats the same side.
    const ball=Math.floor((e.age-dt)/tuning.ballPeriod)
    const end=(ball+tuning.cheerEnds)*tuning.ballPeriod
    if(e.age>=end&&e.age-dt<end&&g.job.mutedUntil<=end)
      g.sleep=Math.max(0,g.sleep-tuning.cheerCost)
  },
  use(g:Game,p:Player){
    if(distance(p,speaker(g))>=2.5)return false
    const j=g.job,e=g.event
    if(!cheering(g)||j.mutedUntil>e.age||needsLori(g)&&!singingAtCrease(g))return true
    j.mutedUntil=(Math.floor(e.age/tuning.ballPeriod)+1)*tuning.ballPeriod
    j.step++
    j.done=j.step>=tuning.saves
    e.progress=j.step/tuning.saves
    return true
  },
  end(){}
}
