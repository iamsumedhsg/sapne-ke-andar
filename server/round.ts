import { defaultDifficulty, difficulties, rules, tuning, type Difficulty } from '../shared/difficulty.ts'
import { platformX } from '../shared/layout.ts'
import { tickAlarm,hush } from './alarm.ts'
import { recover } from './meter.ts'
import { type Game,type Player,distance,canExit,gate } from '../shared/game.ts'
import { tasks } from './tasks.ts'
import { train } from './disturbances/train.ts'
import { mosquito } from './disturbances/mosquito.ts'
import { aunty } from './disturbances/aunty.ts'
import { fan } from './disturbances/fan.ts'
import { roll } from './disturbances/roll.ts'
import { monsoon } from './disturbances/monsoon.ts'
import { wedding } from './disturbances/wedding.ts'
import { cricket } from './disturbances/cricket.ts'
import { kitchen } from './disturbances/kitchen.ts'
const disturbances=[train,mosquito,aunty,fan,roll,monsoon,wedding,cricket,kitchen]
export function round(stage=1,difficulty:Difficulty=defaultDifficulty){
  const c=difficulties[difficulty]
  return {
    job:{x:0,z:stage===5?-8:-1,yaw:0,step:0,done:stage===1||stage===6&&!c.twists,holder:"",stun:0,mutedUntil:0},
    keys:[
      [[0,3,0],[-10,5,1.32],[8,-6,1.32],[7,9,.8]],
      [[10,6,1.32],[-6,3,.8],[-10,-9,1.32],[7,9,.8]],
      [[6,3,.8],[-10,-9,1.32],[8,-6,1.32],[-7,9,.8]],
      [[-10,5,1.32],[10,6,1.32],[0,-10,0],[8,-6,1.32]],
      [[7,9,.8],[-10,-9,1.32],[8,-6,1.32],[-10,5,1.32]],
      [[10,6,1.32],[-10,-9,1.32],[8,-6,1.32],[-10,5,1.32]],
      [[-6,3,.8],[10,6,1.32],[-10,-9,1.32],[8,-6,1.32]],
      [[-10,5,1.32],[8,-6,1.32],[6,3,.8],[-10,-9,1.32]],
      [[7,9,.8],[-10,-9,1.32],[10,6,1.32],[8,-6,1.32]]
    ][stage-1].slice(0,c.keys).map(([x,z,y],i)=>({
      x:x+(y?c.travel*Math.sin(z):0),home:x,z,y,taken:false,
      hidden:c.revealRadius>0&&(i+1)%tuning.hiddenEvery===0
    })),
    alarm:{mode:'quiet' as const,x:0,z:0,age:0,progress:0},
    event:{mode:'quiet' as const,x:0,z:0,age:0,progress:0}
  }
}
export function tickRound(g:Game,dt:number){
  const e=g.event,disturbance=disturbances[g.stage-1]
  const c=rules(g)
  if(!g.players.some(p=>!p.eliminated)){g.phase='lost';return}
  for(const k of g.keys){
    if(k.y&&!k.taken)k.x=platformX(g,{x:k.home,z:k.z})
    if(k.hidden&&g.players.some(p=>!p.down&&distance(p,k)<=c.revealRadius))k.hidden=false
  }
  for(const p of g.players){
    if(p.eliminated)continue
    p.safe=Math.max(0,p.safe-dt)
    if(p.down>0){
      if(p.down<=dt)recover(g,p)
      else p.down-=dt
    }
    if(p.down)continue
    if(p.singing){
      p.stats.singing+=dt
      g.sleep=Math.min(100,g.sleep+dt*(p.slot===1?6:4))
    }
    for(const k of g.keys){
      if(k.taken||distance(k,p)>1.17||p.y<k.y-.45||p.y>k.y+2.1)continue
      k.taken=true;k.hidden=false
      p.stats.keys++
      if(c.recovery==='checkpoint')p.checkpoint={x:k.x,y:k.y,z:k.z}
    }
  }
  tasks[g.stage]?.tick(g,dt)
  if(e.mode==='quiet'&&(g.time>=tuning.triggerAfter||g.keys.some(k=>k.taken))){
    e.mode='warning';e.age=0;disturbance.warning(g)
  }
  tickAlarm(g,dt)
  e.age+=dt
  if(e.mode==='warning'&&e.age>=c.warning){
    e.mode='active';disturbance.start(g)
  }
  if(e.mode==='active'){
    disturbance.update(g,dt)
    g.sleep=Math.max(0,g.sleep-c.drain*dt)
    if(e.progress>=1){e.mode='clear';disturbance.end(g)}
  }
  if(g.sleep<=0)g.phase='lost'
}

export function useRound(g:Game,p:Player){
  for(const other of g.players){
    if(other.down>0&&!other.eliminated&&rules(g).recovery==='revive'&&distance(other,p)<(p.slot===3?5:2.5)){
      recover(g,other)
      p.stats.rescues++
      return true
    }
  }
  if(hush(g,p))return true
  if(g.event.mode==='active'&&disturbances[g.stage-1].use(g,p))return true
  if(tasks[g.stage]?.use(g,p))return true
  if(distance(gate,p)<2.8&&canExit(g))return 'exit'
  return false
}
