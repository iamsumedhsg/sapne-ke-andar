// SPDX-License-Identifier: CC0-1.0
// Original, non-musical sound effects. Each layer is a short filtered noise
// or oscillator sweep, rendered through the game's existing effects bus.
import { canExit, distance, type Game, type Player } from '../shared/game.ts'

type Sweep=(kind:OscillatorType|'air',from:number,to:number,duration:number,level:number,delay?:number)=>void

type Sample=(name:'step'|'grab'|'thump'|'latch',gain:number)=>void
export function claySounds(g:Game,old:Game,me:Player,sweep:Sweep,sample?:Sample){
  const before=old.players.find(p=>p.id===me.id)
  if(!before||g.boss||old.boss||g.stage!==old.stage||g.time<=old.time)return

  // Keep small repetitive sounds local so four people running don't drown out a warning.
  if(!me.down&&!before.down&&me.respawns===before.respawns&&me.grounded){
    if(!before.grounded){
      sample?.('thump',.11)
      sweep('sine',178,57,.105,.053)
      sweep('air',960,190,.15,.064,.008)
    }else if(me.moving>.35&&!me.dashing&&Math.floor(g.time*4)>Math.floor(old.time*4)){
      const pitch=Math.floor(g.time*4)%2?148:126
      sample?.('step',.046)
      sweep('sine',pitch,64,.068,.021)
      sweep('air',730,320,.064,.036)
    }
  }
  if(!before.down&&me.down){
    sweep('triangle',207,58,.21,.055)
    sweep('air',720,185,.14,.07)
  }else if(before.down&&!me.down){
    sweep('sine',185,675,.21,.044)
    sweep('air',590,2100,.17,.05)
  }

  for(const p of g.players){
    if(p.id===me.id||!p.ping||p.ping.until===old.players.find(q=>q.id===p.id)?.ping?.until)continue
    sweep('sine',790,1330,.091,.034)
    sweep('sine',1150,880,.11,.025,.1)
    break
  }
  for(const [i,pillow] of g.pillows.entries()){
    const last=old.pillows[i]
    if(!last)continue
    const level=Math.max(0,1-distance(me,pillow)/10)
    if(level===0)continue
    if(pillow.holder&&!last.holder){
      sample?.('grab',.13*level)
      sweep('air',310,1340,.105,.09*level)
      sweep('sine',152,284,.079,.039*level,.025)
    }else if(last.thrownBy&&!pillow.thrownBy&&!pillow.holder){
      sample?.('thump',.17*level)
      sweep('air',1700,175,.17,.122*level)
      sweep('sine',122,48,.12,.048*level)
    }
  }
  if(g.alarm.mode==='clear'&&old.alarm.mode==='active'){
    sweep('triangle',940,125,.13,.038)
    sweep('air',1120,160,.12,.06)
  }
  if(canExit(g)&&!canExit(old)){
    sample?.('latch',.115)
    // Latch opening, followed by a soft rush of air.
    sweep('triangle',410,164,.052,.047)
    sweep('triangle',540,255,.061,.04,.076)
    sweep('air',250,2100,.62,.11,.105)
  }
}
