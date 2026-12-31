import { rules,tuning } from './difficulty.ts'
import { distance,teamSize,type Game } from './game.ts'
export const crease={x:0,z:4}
export const stands=[{x:-9,z:-2},{x:9,z:-2}]
export function delivery(g:Game){
  return g.event.mode==='active'?g.event.age/tuning.ballPeriod%1:0
}
export function speaker(g:Game){
  return rules(g).twists?stands[g.job.step%2]:crease
}
export function cheering(g:Game){
  const phase=delivery(g)
  return phase>=tuning.shotAt&&phase<tuning.cheerEnds
}
export function needsLori(g:Game){
  return rules(g).twists===2&&teamSize(g)>1
}
export function singingAtCrease(g:Game){
  return g.players.some(p=>!p.down&&p.singing&&distance(p,crease)<2.5)
}
