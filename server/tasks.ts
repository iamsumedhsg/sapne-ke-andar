import { crossing } from './disturbances/kitchen.ts'
import { rules } from '../shared/difficulty.ts'
import { hit } from './meter.ts'
import {pump,ticket,archive,anchors,drains,sheet,bedPos,distance,type Game,type Player} from '../shared/game.ts'

type Objective={tick(g:Game,dt:number):void;use(g:Game,p:Player):boolean}
const office:Objective={
  tick(g){
    if(g.job.done||g.job.step===2)return
    g.job.x=Math.sin(g.time*.78)*6.9
    g.job.z=-.58+Math.cos(g.time*1.56)*1.05
  },
  use(g,p){
    const j=g.job
    if(j.done)return false
    if(rules(g).twists&&!j.step){
      if(distance(p,ticket)>2.3)return false
      j.step=1
      return true
    }
    if(j.step===2){
      if(distance(p,archive)>2.3)return false
    }else{
      if(distance(p,j)>=2.8)return false
      if(rules(g).twists===2){j.step=2;return true}
    }
    j.done=true
    return true
  }
}

const school:Objective={
  tick(g){
    const j=g.job
    j.x=8*Math.sin(g.time*.87);j.z=-.28
    if(j.done)return
    const carrier=g.players.find(p=>p.id===j.holder)
    if(!carrier||carrier.down){j.holder='';return}
    if(distance(carrier,j)<2.05){
      hit(g,carrier)
      if(carrier.down)j.holder=''
    }
  },
  use(g,p){
    const j=g.job
    if(j.done)return false
    if(!j.holder&&distance(p,sheet)<2.35){j.holder=p.id;return true}
    if(j.holder===p.id&&distance(bedPos,p)<3.65){j.done=true;j.holder='';return true}
    return false
  }
}
const lottery:Objective={
  tick(g,dt){
    if(!g.job.done)g.sleep=Math.max(0,g.sleep-dt*rules(g).drain*(g.job.step ? .175 : .35))
  },
  use(g,p){
    for(const [i,q] of drains.entries()){
      if(distance(p,q)>=2.55||(g.job.step&(1<<i)))continue
      if(rules(g).twists&&i===1&&!g.job.step)return false
      g.job.step|=1<<i
      g.job.done=g.job.step===3
      return true
    }
    return false
  }
}
const grocery:Objective={
  tick(g,dt){
    const j=g.job
    if(j.done)return
    if(g.keys.every(k=>k.taken)&&g.event.mode==='clear'&&(!rules(g).twists||j.step)){
      j.done=true
      return
    }
    j.stun=Math.max(0,j.stun-dt)
    if(j.stun>0)return
    const pillow=g.pillows.find(o=>o.thrownBy&&distance(o,j)<1.9&&o.y<3.7)
    if(pillow){
      j.step=1
      j.stun=6
      Object.assign(pillow,{y:.28,vx:0,vy:0,vz:0,thrownBy:null})
      return
    }
    const rolling=g.event.mode==='active'||g.event.mode==='warning'
    const prey=g.players.filter(p=>!p.down&&!(rolling&&p.using&&anchors.some(a=>distance(p,a)<3))).sort((a,b)=>distance(j,a)-distance(j,b))[0]
    if(!prey)return
    j.yaw=Math.atan2(prey.x-j.x,prey.z-j.z)
    const step=Math.min(distance(j,prey),dt*(rolling?1.65:3.4))
    j.x+=Math.sin(j.yaw)*step
    j.z+=Math.cos(j.yaw)*step
    if(distance(j,prey)<1.52&&!prey.safe){hit(g,prey);j.stun=3}
  },
  use(){return false}
}
const flood:Objective={
  tick(){},
  use(g,p){
    if(g.job.done||distance(p,pump)>2.3)return false
    g.job.done=true
    return true
  }
}
export const tasks:Record<number,Objective>={2:office,3:school,4:lottery,5:grocery,6:flood,9:crossing}
