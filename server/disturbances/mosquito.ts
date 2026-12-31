import { distance, net, type Game, type Player } from '../../shared/game.ts'
import { hit } from '../meter.ts'

export const mosquito = {
  warning(g:Game) {
    Object.assign(g.event, {x:10, z:-9})
  },
  start(g:Game) { g.event.age = 0 },
  update(g:Game,dt:number) {
    const e = g.event
    let target:Player|undefined, nearest = Infinity
    for (const p of g.players) {
      if (p.down) continue
      const d = distance(e,p)
      if (d < nearest) { target = p; nearest = d }
    }
    // Keep pursuing a newly revived player through their short invulnerability
    // window so they can lead the mosquito away from a downed teammate.
    if (target && nearest > 0) {
      const step = Math.min(1, 3.75 * dt / nearest)
      e.x += (target.x - e.x) * step
      e.z += (target.z - e.z) * step
    }
    if (distance(e,net) <= 2.25) {
      e.progress = 1
      return
    }
    if (target && distance(e,target) < 1.15) hit(g,target)
  },
  use(_g:Game,_p:Player) { return false },
  end(g:Game) { Object.assign(g.event,net) }
}
