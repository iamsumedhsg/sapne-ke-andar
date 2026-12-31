import type { Game,Point } from './game.ts'
import { rules,tuning } from './difficulty.ts'
export const shoes={x:0,z:-5},groom={x:10,z:0}
export function aunties(g:Game):Point[]{
  const t=g.event.mode==='active'?g.event.age:0
  return [
    {x:8*Math.sin(.62*t),z:2+3*Math.sin(.91*t)},
    {x:8*Math.cos(.68*t),z:-4+3*Math.sin(.87*t)}
  ]
}
// Stagger the questions. A growing circle starts at the speaker's feet.
export function question(g:Game,i:number){
  if(rules(g).twists<2||g.event.mode!=='active')return 0
  const phase=(g.event.age+i*tuning.questionPeriod/2)%tuning.questionPeriod
  const fraction=1-(tuning.questionPeriod-phase)/tuning.questionDuration
  return Math.max(0,fraction*tuning.questionRange)
}
