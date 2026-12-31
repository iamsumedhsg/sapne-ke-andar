// SPDX-License-Identifier: CC0-1.0
// Original interactive score for Sapne Ke Andar, synthesized locally.
import { bossMusic,clock } from '../shared/boss'
import type { Game } from '../shared/game'

// Tonic, tempo, eight bars of harmony and two call-and-response phrases.
type Tune={root:number,bpm:number,bass:number[],phrase:string,answer:string,drive:number}
const home:Tune={root:62,bpm:78,bass:[0,5,9,7,0,5,2,7],phrase:'4..2.10.2...4.6.',answer:'7..64..2.1..0...',drive:0}
const finale:Tune={root:65,bpm:92,bass:[0,5,7,0],phrase:'0..24..67...9...',answer:'7..6.4..2..10...',drive:1}
const song:Tune={root:64,bpm:123,bass:[0,7,9,5,0,2,5,7],phrase:'4.46.7.9.76.4.2.',answer:'2.14..6.4.2.0...',drive:3}
const boss:Tune={root:59,bpm:96,bass:[0,3,5,1,0,8,7,1],phrase:'0..3.2.0.5.32.1.',answer:'7..6.5.3.2..1.0.',drive:3}
const rounds=[
  ['0.2.4..6.7..4.2.','4..7.6.4.1..2...'],
  ['2...1.2.4.1.0...','6.42..1.2..0.1..'],
  ['7..4.2..1.2.4..2','5..2.0..1.4...2.'],
  ['4.6.7.9.7..4..6.','9.7..6.47...2...'],
  ['2.02.4..1.01.4..','6.46..7.4.2..0..'],
  ['6..4..2.1.2...4.','7...6.4..2.10...'],
  ['4.67.9.7.4.20..2','9..79.6.4.2.4...'],
  ['0..4.4.7..6.2.4.','0.20.4..7.64.2..'],
  ['0.12..4.0.21..4.','6.77.6..42.1.0..']
].map(([phrase,answer],i):Tune=>({
  root:[62,60,65,64,59,62,65,67,60][i],bpm:[102,92,110,115,124,96,123,128,119][i],
  bass:i%2?[9,5,0,7,9,2,5,7]:[0,5,7,2,0,9,5,7],phrase,answer,drive:i%3+1
}))
const scale=[0,2,4,5,7,9,11,12,14,16],minor=[0,1,3,5,7,8,10,12,13,15]
const hz=(note:number)=>440*2**((note-69)/12)

export function tuneFor(g?:Game){
  if(!g||g.phase==='lobby')return home
  if(g.phase==='lost')return null
  if(g.phase==='won')return finale
  const b=g.boss
  if(!b)return rounds[g.stage-1]
  if(b.wake>=0)return null
  if(b.ending>=0){
    if(b.ending<clock.whistle+.65)return null
    if(b.ending<clock.credits)return finale
    return song
  }
  return b.age<0?null:bossPhases[b.phase-1]
}
const bossPhases=bossMusic.bpm.map((bpm,i)=>({...boss,bpm,root:boss.root+i}))

export class Score {
  private c:AudioContext
  private destination:GainNode
  private bus?:GainNode
  private tune:Tune|null=null
  private step=0
  private next=0
  constructor(context:AudioContext,destination:GainNode){
    this.c=context
    this.destination=destination
  }
  play(tune:Tune|null){
    if(this.tune===tune)return
    const c=this.c,t=c.currentTime
    if(this.bus){
      const old=this.bus
      old.gain.setTargetAtTime(0,t,tune ? .085 : .014)
      window.setTimeout(()=>old.disconnect(),550)
      this.bus=undefined
    }
    this.tune=tune
    if(!tune)return
    const bus=this.bus=c.createGain()
    bus.connect(this.destination)
    bus.gain.setValueAtTime(.01,t)
    bus.gain.setTargetAtTime(1,t,.09)
    // A single quiet slapback adds room to the wooden plucks.
    const echo=c.createDelay(),wet=c.createGain()
    echo.delayTime.value=22.5/tune.bpm
    wet.gain.value=.16
    bus.connect(echo).connect(wet).connect(this.destination)
    this.step=0
    this.next=t+.02
    this.schedule()
  }
  private voice(at:number,f:number,duration:number,volume:number,shape:OscillatorType='sine',attack=.009,bend=1){
    const c=this.c,osc=c.createOscillator(),gain=c.createGain()
    osc.type=shape
    osc.frequency.setValueAtTime(f*bend,at)
    osc.frequency.exponentialRampToValueAtTime(f,at+Math.min(.06,duration*.4))
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(volume,at+attack)
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
    osc.connect(gain).connect(this.bus!)
    osc.start(at)
    osc.stop(at+duration+.01)
  }
  schedule(){
    const t=this.tune,c=this.c
    if(!t||c.state!=='running')return
    const eighth=30/t.bpm
    if(this.next<c.currentTime)this.next=c.currentTime+.008
    while(this.next<c.currentTime+.16){
      const i=this.step++,beat=i%8,bar=Math.floor(i/8)%t.bass.length
      const at=this.next+(beat%2?eighth*.068:0)
      this.next+=eighth
      const tense=bossPhases.includes(t),root=t.root+t.bass[bar]
      const phrase=bar%4<2?t.phrase:t.answer
      const key=phrase[i%16]
      if(key&&key!=='.'){
        const note=t.root+(tense?minor:scale)[Number(key)]
        const f=hz(note),held=phrase[(i+1)%16]==='.'
        const len=eighth*(held?3.5:1.68)
        this.voice(at,f,len,.078,'sine',held?.026:.006,held?.982:1.012)
        this.voice(at,f*2.006,len*.48,.022,'sine',.005)
        if(t===song||tense)this.voice(at,f/2,len*.84,.032,'triangle')
        if(bar>=4&&held)this.voice(at+eighth*.66,f*1.5,eighth*2,.032)
      }
      if(beat===0||beat===4){
        this.voice(at,hz(root-24+(beat===4?7:0)),eighth*4,.093,'triangle',.016)
        this.voice(at,hz(root-12),eighth*6,.036,'sine',.09)
        this.voice(at,hz(root-5),eighth*6,.029,'sine',.13)
      }
      if(beat===3||beat===6)this.voice(at,hz(root+7),.36,.034,'triangle',.004,1.027)
      if(t.drive){
        if(beat===0||beat===4||beat===3&&t.drive===3)this.voice(at,71,.215,.12,'sine',.004,2.22)
        if(beat===2||beat===6)this.voice(at,beat===2?249:309,.13,.049,'triangle',.003,1.37)
        if(beat%2&&t.drive>1)this.voice(at,tense?1560:1110,.048,.018,'triangle',.003,1.6)
      }
    }
  }
}
