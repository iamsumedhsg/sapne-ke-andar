import { rules, tuning } from './difficulty.ts'
import type { Game, Point } from './game.ts'

export const platforms=[
  ...[[-10,5],[8,-6],[10,6],[-10,-9]].map(([x,z])=>({x,z,y:.66,w:2.6,h:1.32,d:2.6})),
  ...[[-7,9],[7,9],[6,3],[-6,3]].map(([x,z])=>({x,z,y:.4,w:2.2,h:.8,d:2.2}))
]
export function platformX(g:Game,q:Point){
  return q.x+rules(g).travel*Math.sin(g.time*tuning.platformSpeed+q.z)
}
export const shortcut={x:0,y:1.65,z:-8,w:6.5,h:3.3,d:.45}
export function locked(g:Game){
  return g.keys.filter(k=>k.taken).length<rules(g).unlockAt
}
