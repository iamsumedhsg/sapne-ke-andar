import { rules,tuning } from '../../shared/difficulty.ts'
import { type Game,type Player,distance } from '../../shared/game.ts'
import { aunties,question,shoes,groom } from '../../shared/wedding.ts'
import { hit } from '../meter.ts'

export const wedding={
  warning(){},
  start(g:Game){g.event.age=0},
  update(g:Game){
    const j=g.job
    aunties(g).forEach((q,i)=>{
      const ring=question(g,i)
      for(const p of g.players){
        const d=distance(q,p)
        if(d<tuning.auntyReach||ring&&Math.abs(d-ring)<.52&&p.y<.7)hit(g,p)
      }
    })
    if(j.holder&&!g.players.some(p=>p.id===j.holder&&!p.down)){
      j.holder='';j.step=0
    }
    if(j.done&&g.keys.every(k=>k.taken))g.event.progress=1
  },
  use(g:Game,p:Player){
    const j=g.job
    if(j.done)return false
    if(!j.step&&distance(p,shoes)<2.3){
      j.step=1
      if(rules(g).twists)j.holder=p.id
      else j.done=true
      return true
    }
    if(j.holder!==p.id||distance(p,groom)>=2.3)return false
    j.done=true;j.holder=''
    return true
  },
  end(){}
}
