import { rules } from '../../shared/difficulty.ts'
import { pedal,teamSize, distance, fanBase, type Game, type Player } from '../../shared/game.ts'

export const fan = {
  warning(g:Game) { Object.assign(g.event,fanBase) },
  start(g:Game) { g.event.age = 0 },
  update(g:Game,dt:number) {
    const helpers = g.players.filter(p => !p.down && p.using && fan.use(g,p))
    const required = teamSize(g)
    const split=rules(g).twists<2||required===1||
      [fanBase,pedal].every(q=>helpers.some(p=>distance(p,q)<2.65))
    g.event.progress = split && helpers.length >= required ? Math.min(1, g.event.progress + dt / 3) : 0
  },
  use(g:Game,p:Player) {
    return rules(g).twists===2&&teamSize(g)>1
      ? [fanBase,pedal].some(q=>distance(p,q)<2.65)
      : distance(p,fanBase)<3
  },
  end(g:Game) { g.event.age = 0 }
}
