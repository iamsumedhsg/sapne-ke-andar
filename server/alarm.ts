import { distance,type Game,type Player } from '../shared/game.ts'
import { rules,tuning } from '../shared/difficulty.ts'

// A second, independent clock. Once ringing it can be silenced or waited out.
export function tickAlarm(g:Game,dt:number){
  const a=g.alarm,c=rules(g)
  if(!c.alarmEvery||g.stage%c.alarmEvery||g.event.mode==='quiet')return
  if(a.mode==='quiet'||a.mode==='clear'){
    if(g.event.mode==='clear')return
    a.age+=dt
    if(a.age<(a.mode==='quiet'?c.alarmDelay:c.alarmRepeat))return
    a.x=a.x>0?-11:11
    // Keep the clock clear of the rails, groom and boiling pots.
    a.z=[6,7,9].includes(g.stage)?10:2
    if(g.stage===6&&a.x<0)a.x=-4
    a.mode='warning'
    a.age=0
  }
  a.age+=dt
  if(a.mode==='warning'&&a.age>=c.warning){a.mode='active';a.age=0}
  if(a.mode==='active'){
    g.sleep=Math.max(0,g.sleep-dt*c.drain*tuning.alarmDrainFactor)
    if(a.age>=tuning.alarmDuration){a.mode='clear';a.age=0}
  }
}
export function hush(g:Game,p:Player){
  if(g.alarm.mode!=='active'||distance(p,g.alarm)>2.5)return false
  g.alarm.mode='clear';g.alarm.age=0
  return true
}
