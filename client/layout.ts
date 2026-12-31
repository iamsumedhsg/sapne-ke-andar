import { bossSolids } from '../shared/collision.ts'
import { lids } from '../shared/kitchen.ts'
import { platforms,locked,shortcut,platformX } from '../shared/layout.ts'
import type { Game } from '../shared/game.ts'
import type { Movement,Box } from './movement.ts'

// The same boxes drive drawing, collision and rider displacement.
export function layout(g:Game,rider?:Movement):Box[]{
  if(g.boss){
    const solids=bossSolids(g)
    if(rider&&!rider.spectator)rider.carryOnLift(solids)
    return solids
  }
  const solids:Box[]=platforms.map(q=>({...q,x:platformX(g,q)}))
  if(g.stage===9)solids.push(...lids(g))
  if(rider?.grounded&&!rider.spectator){
    for(let i=0;i<solids.length;i++){
      const b=rider.boxes[i]
      if(b&&Math.abs(rider.y-b.h)<.05&&Math.abs(rider.x-b.x)<=b.w/2&&Math.abs(rider.z-b.z)<=b.d/2){
        rider.x+=solids[i].x-b.x
        break
      }
    }
  }
  solids.push({x:0,y:2.6,z:-12.7,w:5.6,h:5.2,d:1.1})
  if(g.stage<=5)solids.push({x:-5,y:1,z:-3.9,w:5.5,h:2,d:2.8})
  if(locked(g))solids.push(shortcut)
  if(g.stage>=2&&g.stage<=6)for(const x of [-8,8])solids.push({x,y:1.57,z:-12.8,w:3.34,h:3.14,d:1.5})
  return solids
}
