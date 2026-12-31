import { defaultDifficulty, isDifficulty, rules, tuning } from '../shared/difficulty.ts'
import { startBoss,tickBoss,useBoss,bossProjectile } from './boss.ts'
import { launch,release } from '../shared/throw.ts'
import { clock,lift,aboard } from '../shared/boss.ts'
import { noise, hit } from './meter.ts'
import { round, tickRound, useRound } from './round.ts'
import { colors, spawn, titles, type Mode } from '../shared/game.ts'
import type { Game, Pillow, Player, Pose } from '../shared/game.ts'

export type Packet = Record<string,unknown>
const clamp = (n:number, low:number, high:number) => Math.max(low, Math.min(high, n))

function label(raw:unknown, slot:number) {
  const clean = typeof raw === 'string'
    ? raw.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').trim().replace(/ +/g, ' ')
    : ''
  return [...clean].slice(0,16).join('') || `Dreamer ${slot+1}`
}

function spawnPose(slot:number):Pose {
  return { x:spawn[slot], y:0, z:8, yaw:Math.PI, moving:0, grounded:true, dashing:false, singing:false }
}

function freshPlayer(g:Game,slot:number){
  const pose=spawnPose(slot)
  return {...pose,using:false,safe:0,down:0,ping:null,revives:rules(g).revives,eliminated:false,
    respawns:0,checkpoint:{x:pose.x,y:pose.y,z:pose.z}}
}

// These counters outlive individual rounds, respawns and boss retries.
function freshStats(){
  return {falls:0,noise:0,keys:0,pillows:0,rescues:0,singing:0}
}

function pillows(stage=1):Pillow[] {
  const spots=stage===5?[[-4,8],[4,8],[0,3]]:[[-3,4],[3,4],[5,-4]]
  return spots.map(([x,z],i) => ({x, z, y:.28, vx:0,vy:0,vz:0,thrownBy:null,holder:null, color:colors[i]}))
}

function move(p:Player, msg:Packet,bound:number) {
  const {x,y,z,yaw,moving} = msg
  if (typeof x !== 'number' || typeof y !== 'number' || typeof z !== 'number' ||
      typeof yaw !== 'number' || typeof moving !== 'number' || ![x,y,z,yaw,moving].every(Number.isFinite)) return
  p.x = clamp(x,-bound,bound)
  p.y = clamp(y,0,8)
  p.z = clamp(z,-bound,bound)
  p.yaw = yaw % (Math.PI*2)
  p.moving = clamp(moving,0,1)
  p.grounded = msg.grounded === true
  p.dashing = msg.dashing === true
  p.using = msg.using === true
  p.singing = msg.singing === true && p.grounded && !p.dashing && p.moving < .05
}

function positionPillow(item:Pillow,p:Player) {
  item.x = clamp(p.x + Math.sin(p.yaw)*.78, -13.5, 13.5)
  item.z = clamp(p.z + Math.cos(p.yaw)*.78, -13.5, 13.5)
  item.y = p.y + 1.05
}

function drop(item:Pillow) {
  item.holder = null
  item.vx=item.vy=item.vz=0;item.thrownBy=null
  item.y = .28
}

function shuffle(stages:number[]){
  for(let i=stages.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[stages[i],stages[j]]=[stages[j],stages[i]]
  }
  return stages
}

export class Room {
  state:Game
  private shuffle:typeof shuffle

  constructor(code:string,solo=false,mode:Mode='challenge',shuffleFn=shuffle) {
    this.shuffle=shuffleFn
    this.state = {code,solo,mode,index:0,order:[],difficulty:defaultDifficulty,host:'',players:[],pillows:pillows(),phase:'lobby',stage:1,time:0,sleep:tuning.initialSleep,...round()}
  }

  join(id:string, name:unknown) {
    const s = this.state
    if(s.boss&&(s.boss.ending>=0||s.boss.wake>=0))return 'That dream just ended.'
    if (s.solo && s.players.length) return 'That room is private.'
    if (s.phase === 'won' || s.phase === 'lost') return 'That dream just ended.'
    const slot = spawn.findIndex((_,i) => !s.players.some(p => p.slot === i))
    if (slot < 0) return 'That room has four players already.'
    s.players.push({ id, slot, name:label(name,slot), noise:0, stats:freshStats(), ...freshPlayer(s,slot) })
    if(s.boss)s.boss.pressed=[]
    if (!s.host) s.host = id
    if (s.solo) this.start()
  }

  leave(id:string) {
    const s = this.state
    s.players = s.players.filter(p => p.id !== id)
    if(s.boss)s.boss.pressed=[]
    if (s.host === id) s.host = s.players[0]?.id ?? ''
    for (const item of s.pillows) if (item.holder === id) drop(item)
  }

  private loadRound(){
    const s=this.state
    s.stage=s.order[s.index]
    s.phase='playing'
    s.time=0
    Object.assign(s,round(s.stage,s.difficulty))
    s.pillows=pillows(s.stage)
    for(const p of s.players)Object.assign(p,freshPlayer(s,p.slot))
  }

  private advance(skipped=false){
    const s=this.state
    s.sleep=skipped?tuning.initialSleep:Math.min(100,s.sleep+tuning.gateBonus)
    if(s.index+1<s.order.length){
      s.index++
      this.loadRound()
    }else if(s.mode==='challenge')startBoss(s,1,true)
    else s.phase='won'
  }

  private start() {
    const s = this.state
    if(s.boss&&s.phase==='lost'){
      s.sleep=clock.sleep
      for(const p of s.players)p.noise=0
      startBoss(s,s.boss.phase)
      return
    }
    s.sleep=tuning.initialSleep
    if(s.phase==='lost'&&s.mode==='practice')return this.loadRound()
    delete s.boss
    s.index=0
    s.order=this.shuffle(titles.map((_,i)=>i+1))
    if(s.mode==='challenge')s.order.length=5
    for(const p of s.players){
      p.noise=0
      p.stats=freshStats()
    }
    this.loadRound()
    if(s.practice)startBoss(s,s.practice,s.practice===1)
  }

  action(id:string, msg:Packet) {
    const s = this.state
    const p = s.players.find(p => p.id === id)
    if (!p) return
    if(msg.type==='difficulty'){
      if(s.host!==id||s.phase!=='lobby')return 'Only the host can set difficulty in the lobby.'
      if(!isDifficulty(msg.difficulty))return 'Unknown difficulty.'
      s.difficulty=msg.difficulty
      for(const q of s.players)q.revives=rules(s).revives
      Object.assign(s,round(1,s.difficulty))
      return
    }
    if(msg.type==='skipEnding'){
      if(s.phase==='playing'&&s.boss&&s.boss.ending>=0){
        s.boss.ending=clock.creditsEnd
        s.phase='won'
      }
      return
    }
    if(msg.type==='skip'){
      if(s.host!==id)return 'Only the host can skip a round.'
      if(s.phase==='lost'&&s.mode==='practice'&&!s.boss){
        this.advance(true)
      }
      return
    }
    if (msg.type === 'start' || msg.type === 'restart') {
      if (s.host !== id) return 'Only the room host can start the dream.'
      if (msg.type === 'start' ? s.phase === 'lobby' : s.phase === 'won' || s.phase === 'lost') this.start()
      return
    }
    if (s.phase !== 'playing' || p.down > 0 || p.push || (msg.stage!==undefined&&msg.stage!==s.stage)) return
    if(s.boss&&(s.boss.ending>=0||s.boss.wake>=0))return
    if (msg.type === 'move' && (msg.respawns===undefined||msg.respawns===p.respawns)&&!(s.boss&&s.boss.age<0)){
      move(p,msg,s.boss?16:13.58)
      if(s.boss?.phase===2&&aboard(p)&&p.grounded&&p.y>=clock.boardHeight-.01)p.y=lift(s).height
    }
    if (msg.type === 'ping') p.ping = {x:p.x, z:p.z, until:s.time + 3}
    if (msg.type === 'use')this.use(p)
  }

  private use(p:Player) {
    const result=this.state.boss?useBoss(this.state,p):useRound(this.state,p)
    if(result==='exit')return this.advance()
    if(result)return
    const held = this.state.pillows.find(item => item.holder === p.id)
    if (held) {
      positionPillow(held,p)
      const speed=p.slot===2?19:13
      held.holder=null
      held.thrownBy=p.id
      p.stats.pillows++
      held.vx=Math.sin(p.yaw)*speed;held.vz=Math.cos(p.yaw)*speed
      held.vy=4.6
      if(this.state.boss)Object.assign(held,launch(this.state,p))
      return
    }
    // Claim synchronously before another player's use message can run.
    let nearest:Pillow|undefined, range = 2.2
    for (const item of this.state.pillows) {
      if (item.holder || this.state.boss&&item.thrownBy || Math.abs(p.y - item.y) > 1.8) continue
      const distance = Math.hypot(item.x - p.x, item.z - p.z)
      if (distance <= range) { range = distance; nearest = item }
    }
    if (nearest) {
      nearest.holder = p.id
      positionPillow(nearest,p)
    }
  }

  tick(dt:number) {
    const s = this.state
    if (s.phase !== 'playing') return
    s.time += dt
    if(s.boss)tickBoss(s,dt)
    else tickRound(s,dt)
    if(s.boss&&(s.boss.ending>=0||s.boss.wake>=0))return
    for (const p of s.players) if (p.ping && p.ping.until <= s.time) p.ping = null
    for (const item of s.pillows) {
      if (!item.holder) {
        if(item.thrownBy){
          if(s.boss){bossProjectile(s,item,dt);continue}
          item.x+=dt*item.vx;item.z+=dt*item.vz;item.y+=dt*item.vy;item.vy-=dt*16
          const target=s.players.find(p=>p.id!==item.thrownBy&&!p.down&&Math.abs(p.y+.9-item.y)<1.15&&Math.hypot(p.x-item.x,p.z-item.z)<1.15)
          const wall=Math.abs(item.x)>13.4||Math.abs(item.z)>13.4
          const uncle=s.stage<=5&&Math.abs(item.x+5)<2.9&&Math.abs(item.z+3.9)<1.6&&item.y<2.5
          if(target||wall||uncle){
            const owner=s.players.find(p=>p.id===item.thrownBy)
            if(owner)noise(s,owner)
            if(target)hit(s,target)
            item.x=clamp(item.x,-13.3,13.3);item.z=clamp(item.z,-13.3,13.3)
            if(uncle)item.z=-2
            drop(item)
          }else if(item.y<=.28)drop(item)
        }
        continue
      }
      const carrier = s.players.find(p => p.id === item.holder)
      if (carrier && !carrier.down){
        if(s.boss)Object.assign(item,release(s,carrier))
        else positionPillow(item,carrier)
      }
      else drop(item)
    }
  }
}
