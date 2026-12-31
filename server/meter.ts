import { rules,tuning } from '../shared/difficulty.ts'
import type { Game,Player } from '../shared/game.ts'

export function noise(g:Game,p:Player){
  p.noise+=tuning.impact
  p.stats.noise+=tuning.impact
  g.sleep=Math.max(0,g.sleep-tuning.impact)
}
export function hit(g:Game,p:Player){
  if(p.safe>0||p.down>0)return
  noise(g,p)
  p.stats.falls++
  const config=rules(g)
  p.eliminated=config.recovery==='none'||(config.recovery==='revive'&&!p.revives)
  p.down=p.eliminated?1:g.players.length===1?Math.min(config.returnDelay,tuning.soloReturn):config.returnDelay
  p.using=false;p.singing=false;p.moving=0;p.dashing=false
  if(g.players.every(q=>q.eliminated))g.phase='lost'
}
export function recover(g:Game,p:Player){
  if(!p.down||p.eliminated)return
  if(rules(g).recovery==='checkpoint')Object.assign(p,p.checkpoint)
  else p.revives--
  p.down=0
  p.safe=tuning.protection
  p.respawns++
}
