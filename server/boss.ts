import {padReady,bellReady,profile,lift,aboard,clock,pillowSpot,radius,type Phase} from '../shared/boss.ts'
import {colors,spawn,distance,type Game,type Player,type Pillow} from '../shared/game.ts'
import {rules} from '../shared/difficulty.ts'
import {advanceThrow} from '../shared/throw.ts'
import {clearMotion,checkImpact,advancePush} from './impulse.ts'
import {noise} from './meter.ts'

function replacement(i:number):Pillow{
  return {...pillowSpot(i),y:.28,vx:0,vy:0,vz:0,holder:null,thrownBy:null,color:colors[i%4]}
}
export function startBoss(g:Game,phase:Phase=1,intro=false){
  const placed=g.phase==='playing'&&g.boss&&phase>g.boss.phase?g.boss.placed:0
  const failures=g.phase==='lost'&&g.boss?.phase===phase?g.boss.failures:0
  const lesson=phase===3?clock.split+clock.lesson:clock.lesson
  g.stage=10;g.time=0;g.phase='playing';g.keys=[]
  g.alarm.mode=g.event.mode='quiet'
  g.boss={
    phase,placed,failures,age:phase===1&&intro?-clock.intro:-lesson,count:0,jammed:[],lastThrow:'',
    cycle:0,stuffed:['',''],pairUntil:0,lastRing:0,rings:0,
    pressed:[],readyAt:0,wake:-1,ending:-1
  }
  g.pillows=Array.from({length:12},(_,i)=>replacement(i))
  for(const p of g.players)clearMotion(p)
  for(const p of g.players)Object.assign(p,{
    x:spawn[p.slot],y:0,z:8,yaw:Math.PI,grounded:true,moving:0,down:0,
    dashing:false,singing:false,using:false,eliminated:false,ping:null,
    safe:clock.spawnGrace,respawns:p.respawns+1
  })
}
function revive(p:Player){
  p.down=0;p.safe=clock.protection;p.respawns++
}
export function useBoss(g:Game,p:Player){
  const b=g.boss!
  if(b.age<0){b.age=0;return true}
  for(const q of g.players)if(q.down&&distance(p,q)<(p.slot===3?5:2.6)){
    revive(q)
    p.stats.rescues++
    return true
  }
  // Empty hands always use the existing nearest-pillow grab. With a pillow,
  // Tick uses the normal throw and the other phases deposit at the target.
  const index=g.pillows.findIndex(o=>o.holder===p.id)
  if(index<0||b.phase===1)return false
  if(b.phase===3){
    if(!padReady(g,p,p.id))return true
    g.pillows[index]=replacement(index)
    p.stats.pillows++
    b.placed++
    if(!b.pressed.length)b.pairUntil=b.age+profile(g).sync
    b.pressed.push(p.id)
    if(g.players.every(q=>b.pressed.includes(q.id))){
      b.count++;b.failures=0
      b.pressed=[]
      b.readyAt=b.age+clock.reset
      if(b.count===clock.snoozes)b.ending=0
    }
    return true
  }
  if(b.phase===2){
    const i=p.x<0?0:1
    if(bellReady(g,p,p.id)){
      p.stats.pillows++
      b.placed++
      b.stuffed[i]=p.id;b.pairUntil=b.age+clock.pair
      g.pillows[index]=replacement(index)
      if(g.players.length===1||b.stuffed.every(Boolean)){
        if(g.players.length===1)b.stuffed.fill(p.id)
        b.count++;b.failures=0;b.cycle=-clock.descent
        if(b.count===clock.muffles){
          g.sleep=Math.min(clock.maxSleep,g.sleep+clock.bonus)
          startBoss(g,3)
        }
      }
    }
    return true
  }
  return false
}
export function bossProjectile(g:Game,item:Pillow,dt:number){
  const b=g.boss!
  if(b.phase!==1)return
  const hit=advanceThrow(g,item,dt)
  if(!hit)return
  if(hit.kind==='gear'&&!b.jammed.includes(hit.index)&&item.thrownBy){
    b.jammed.push(hit.index);b.count++;b.placed++;b.failures=0;b.lastThrow=item.thrownBy
    if(b.count===clock.gears){
      g.sleep=Math.min(clock.maxSleep,g.sleep+clock.bonus)
      startBoss(g,2)
      return
    }
  }else b.failures++
  Object.assign(item,replacement(g.pillows.indexOf(item)))
}
function bubble(g:Game,p:Player){
  clearMotion(p)
  const k=9.5/radius(p)
  const item=g.pillows.find(o=>o.holder===p.id)
  if(item)Object.assign(item,replacement(g.pillows.indexOf(item)))
  p.x*=k;p.z*=k;p.y=0;p.down=clock.soloReturn;p.moving=0
  p.stats.falls++
  p.singing=p.dashing=p.using=false
  if(!p.safe)noise(g,p)
}
export function tickBoss(g:Game,dt:number){
  const b=g.boss!
  if(b.ending>=0){
    b.ending+=dt
    if(b.ending>=clock.creditsEnd)g.phase='won'
    return
  }
  if(b.wake>=0){
    b.wake+=dt
    if(b.wake>=clock.scold)g.phase='lost'
    return
  }
  // Only the portion of a tick after the shot ends belongs to gameplay.
  if(b.age<0){
    b.age+=dt
    if(b.age<=0)return
    dt=b.age
  }else b.age+=dt
  const failuresBefore=b.failures
  if(b.pressed.length&&b.age>b.pairUntil){
    b.pressed=[]
    b.failures++
  }
  if(b.phase===2){
    const oldHeight=lift(g).height
    b.cycle+=dt
    for(const p of g.players){
      if(!p.down&&!p.push&&p.grounded&&aboard(p)&&Math.abs(p.y-oldHeight)<.01)p.y=lift(g).height
    }
    if(b.cycle>=0&&b.age>b.pairUntil)b.stuffed=['','']
    if(lift(g).left<=0){
      b.rings++;b.failures++;b.lastRing=b.age;b.cycle=-clock.descent;b.stuffed=['','']
      g.sleep=Math.max(0,g.sleep-clock.ringDamage)
      if(!g.sleep){b.wake=0;return}
    }
  }
  for(const p of g.players){
    if(p.down){
      if(g.players.length===1&&(p.down-=dt)<=0)revive(p)
      continue
    }
    p.safe=Math.max(0,p.safe-dt)
    if(p.push){
      advancePush(g,p)
      if(radius(p)>clock.radius)bubble(g,p)
      continue
    }
    if(radius(p)>clock.radius){bubble(g,p);continue}
    if(p.singing){
      p.stats.singing+=dt
      g.sleep=Math.min(clock.maxSleep,g.sleep+dt*(p.slot===1?clock.singer:clock.sing))
    }
    checkImpact(g,p,dt)
  }
  g.sleep=Math.max(0,g.sleep-dt*rules(g).drain*clock.drainScale)
  if(!g.sleep||g.players.length>1&&g.players.every(p=>p.down)){
    if(b.failures===failuresBefore)b.failures++
    b.wake=0
  }
}
