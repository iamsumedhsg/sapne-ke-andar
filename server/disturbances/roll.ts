import { rules } from '../../shared/difficulty.ts'
import { teamSize, anchors, distance, type Game, type Player } from '../../shared/game.ts'

export const roll = {
  warning(g:Game) { g.event.x = 1 },
  start(g:Game) { g.event.age = 0 },
  update(g:Game,dt:number) {
    const anchored = g.players.filter(p => !p.down && p.using && roll.use(g,p))
    const required = teamSize(g)
    const opposite=rules(g).twists<2||required===1||
      anchored.some(p=>p.x<0)&&anchored.some(p=>p.x>0)
    g.event.progress = opposite && anchored.length >= required ? Math.min(1, g.event.progress + dt / 2) : 0
  },
  use(_g:Game,p:Player) { return anchors.some(a => distance(a,p) < 3) },
  end(g:Game) { g.event.x = 0 }
}
