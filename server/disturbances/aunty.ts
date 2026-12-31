import { rules } from '../../shared/difficulty.ts'
import { teamSize,distance, shelters, type Game, type Player } from '../../shared/game.ts'

export const aunty = {
  warning(g:Game) { g.event.z = -14 },
  start(g:Game) { g.event.age = 0 },
  update(g:Game,dt:number) {
    const awake = g.players.filter(p => !p.down)
    const {twists}=rules(g)
    const still=!twists||awake.every(p=>!p.singing&&p.grounded&&p.moving<.05&&!p.dashing)
    const split=twists<2||teamSize(g)<2||shelters.every(s=>awake.some(p=>distance(p,s)<=2.6))
    const hidden = still&&split&&awake.length > 0 && awake.every(p => shelters.some(s => distance(p,s) <= 2.6))
    g.event.progress = hidden ? Math.min(1, g.event.progress + dt / 2) : 0
  },
  use(_g:Game,_p:Player) { return false },
  end(g:Game) { g.event.z = -20 }
}
