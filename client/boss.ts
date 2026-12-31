import type { Game,Player,Point } from '../shared/game'
import { distance,colors } from '../shared/game'
import {roll,pad,profile,lift,liftDeck,aboard,bells,clock,gears,hands,waves,padReady,bellReady} from '../shared/boss'
import type {Art} from './art'
import type {Movement} from './movement'
import {snooze} from './snooze'
import {clockArena,bedroom,flyingFurniture} from './clockArena'
import {targetShot} from './guides'
import {target} from './target'
import {king} from './king'

const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const gold='#ffcb39',ink='#332049',mint='#4effcd',pink='#ff4056'
const $=(id:string)=>document.getElementById(id)!
export const phaseNames=['Tick','Ring','Snooze']
function minuteLift(a:Art,g:Game,t:number){
  const {height,charge}=lift(g),b=g.boss!
  const {width,from,to}=liftDeck
  const len=to-from
  a.push(0,height,(from+to)/2)
  a.box(0,-.23,0,width,.42,len,ink)
  a.box(0,-.09,0,width,.15,len,gold)
  a.box(0,-.04,0,width-.37,.08,len-.32,'#8740a4')
  for(const s of [-1,1]){
    a.box(3.1*s,-.22,0,.4,.44,len,gold)
    for(let i=0;i<9;i++)a.ball(s*3.09,.07,i-4,.22,.11,.22,i<charge*9?pink:mint)
    a.box(2.97*s,-.22,len/2-.6,.66,.44,1.2,'#9377ee')
    for(let i=0;i<3;i++){
      a.push(s*.49,.04,1.42*i+.35,.53*-s)
      a.box(0,0,0,1.24,.04,.31,Math.floor(5*t+i)%3===0?mint:gold)
      a.pop()
    }
    const done=b.stuffed[s<0?0:1]
    a.push(s*2,.04,2.9-(from+to)/2,0,Math.PI/2)
    if(done)a.ring(0,0,0,.87,.088,mint)
    else target(a,.87,b.age)
    a.star(0,0,0,.52,done?mint:'#fff2bd')
    a.pop()
  }
  a.pop()
  a.box(0,height-.17,1,1.2,.34,2,gold)
}
export function arena(a:Art,g:Game,t:number,camera:ReturnType<Movement['camera']>,id:string){
  const b=g.boss!
  const rise=b.phase===1?clamp((b.age+clock.intro-clock.uncleShot)/(clock.intro-clock.uncleShot-clock.lesson)):1
  const peek=b.phase===3&&b.age+clock.lesson+clock.split<clock.peek
  const angle=peek?0:roll(g)
  a.push(0,0,0,0,0,-angle)
  // Keep the orbiting camera inside the bedroom as the dial turns over.
  const eyeY=camera.eye[0]*Math.sin(angle)+camera.eye[1]*Math.cos(angle)
  a.push(0,Math.min(0,eyeY+12),0)
  bedroom(a,t,b.phase===3 ? .5 : 0)
  a.pop();a.pop()
  if(peek){
    camera.eye=[-6,2,-13.6];camera.target=[-5,-5,-21]
    return
  }
  if(b.phase===3)flyingFurniture(a,b.age)
  a.push(0,-9*(1-rise)**2)
  if(b.age<0&&b.age>=-clock.lesson)targetShot(g,id,camera)
  else if(b.phase===1&&b.age<0){
    camera.eye=[6*(1-rise),7+9*(1-rise),18+10*(1-rise)]
    camera.target=[0,2-6*(1-rise),0]
    if(b.age<-clock.intro+clock.uncleShot){
      camera.eye=[-6,2,-13.6];camera.target=[-5,-6,-21]
    }
  }
  clockArena(a)
  king(a,t,b.phase===1?clamp(1+b.age/clock.eyes):1,b.phase===2?{
    charge:lift(g).charge,stuffed:b.stuffed.map(Boolean),ringing:!!b.rings&&b.age-b.lastRing<clock.ringing
  }:undefined)
  if(b.phase===3)snooze(a,g,id)
  if(b.phase===2){
    minuteLift(a,g,t)
    b.stuffed.forEach((done,i)=>{
      if(done)return
      a.push(i?2:-2,5.87,.37)
      target(a,1.42,b.age)
      a.pop()
    })
  }
  if(b.phase===1)gears.forEach(({x,z,angle},i)=>{
    const done=b.jammed.includes(i)
    const color=done?mint:gold
    a.push(x,1.55,z,angle,0,done?0:t*(i?-1:1))
    for(let j=0;j<10;j++){
      a.push(0,0,0,0,0,Math.PI*j/5)
      a.box(0,.94,0,.32,.47,.42,color)
      a.pop()
    }
    a.ring(0,0,0,.78,.24,color)
    a.ball(0,0,0,1.35,1.35,.28,ink)
    a.ring(0,0,.17,.54,.07,done?mint:gold)
    if(done)a.ball(0,0,.34,1.32,.8,.83,'#fff3d9')
    else{
      a.star(0,0,.22,.35,gold)
      a.push(0,0,.24)
      target(a,1.24,b.age)
      a.pop()
    }
    a.pop()
  })
  hands(g).forEach(({angle,length})=>{
    a.push(0,.30,0,angle)
    a.box(0,0,length/2,.69,.35,length,ink)
    a.box(0,.04,length/2,.57,.36,length,pink)
    for(let n=3;n<length-1;n++){
      a.box(0,.23,n,.28,.02,.14,'#fff0be')
    }
    a.box(0,0,length-.45,1.5,.55,.81,'#893149')
    for(const s of [-1,1])a.box(s*.67,0,length-.45,.3,.60,.9,pink)
    a.pop()
  })
  for(const r of waves(g))if(r>.1){
    a.push(0,.36,0,0,Math.PI/2)
    a.ring(0,0,0,r,.23,pink);a.ring(0,0,.12,r+.22,.09,pink)
    a.pop()
  }
  a.pop()
}
export function bubble(a:Art,q:Player,t:number){
  a.push(q.x,1.7+.24*Math.sin(3*t),q.z,t)
  for(let i=0;i<3;i++){
    a.push(0,0,0,i*Math.PI/3)
    a.ring(0,0,0,1.21,.046,'#82faff')
    a.ball(-.62,.78,.51,.28,.38,.23,'#fffddb')
    a.pop()
  }
  a.star(0,1.47,0,.35,colors[q.slot])
  a.pop()
}
export function bossHud(g:Game,m:Movement,p:Player,tag:(q:Point,y:number,msg:string,c?:string)=>void,touch:boolean,aim?:string){
  const b=g.boss!,held=g.pillows.some(o=>o.holder===p.id)
  $('goal').querySelector('strong')!.textContent='Alarm Clock King'
  const phase=b.phase-1
  const objectives=['Tick · Gears','Ring · Bell pairs','Snooze · Team syncs']
  const total=[clock.gears,clock.muffles,clock.snoozes]
  $('task').textContent=objectives[phase]+' '+b.count+'/'+total[phase]
  const solo=g.players.length===1
  $('hud').classList.toggle('lesson',b.age<0)
  const showHint=b.failures>=clock.hintAfter&&b.age>=0&&!p.down
  $('advice').hidden=!showHint
  if(showHint)$('advice').textContent=[
    'Aim with movement. Throw when the dotted path turns yellow.',
    solo?'Bring a pillow onto a star. Place it when the bells charge.':'Take opposite stars. Count down together as the bells charge.',
    solo?'Carry a fresh pillow onto your glowing pad each round.':'Get everyone onto their pad with a pillow before the countdown.'
  ][phase]
  let danger=false
  let alert='',prompt=''
  const next=g.pillows.filter(o=>!o.holder&&!o.thrownBy).sort((a,b)=>distance(m,a)-distance(m,b))[0]
  if(b.age<0){
    if(b.age>=-clock.lesson){
      prompt=[
        'Throw a pillow into each glowing gear.',
        solo?'Ride up with a pillow to muffle both bells.':'Ride up with pillows and fill both bells together.',
        solo?'Place a pillow on your glowing pad.':'Place a pillow on your pad at the same time.'
      ][phase]
    }else prompt=b.phase===3?'Watch your pad split off…':'Keep Tiwari uncle asleep…'
  }else{
    if(b.phase===3){
      const q=pad(g,p.id),pressed=b.pressed.includes(p.id)
      if(b.age<b.readyAt)prompt=b.count?'Great timing! Pads moving…':'Uncle is stirring…'
      else{
        if(held||pressed)tag(q,1.5,pressed?'Ready':'Your pad',colors[p.slot])
        if(b.pressed.length)alert=b.pressed.length+' / '+g.players.length+' ready · '+(b.pairUntil-b.age).toFixed(1)+'s'
        if(pressed)prompt='Pillow placed · Waiting for your team'
        else if(!held&&next){
          if(distance(next,m)<=2.2)prompt='E · Grab pillow'
          else {tag(next,1.3,'Pillow',mint);prompt='Grab a pillow for your pad'}
        }else prompt=padReady(g,m,p.id)?'E · Place pillow':'Carry it to your pad · '+profile(g).sync+'s to sync'
      }
    }else if(b.phase===2){
      const {height,left,charge,boarding}=lift(g)
      danger=charge>0||b.cycle<0&&b.rings>0&&b.age-b.lastRing<clock.ringing
      const riding=aboard(m)&&m.y>=height-.2
      if(b.cycle<0)alert=b.age-b.lastRing<clock.ringing&&b.rings?'BRRING! Jump the waves':'Minute hand descending'
      else if(charge)alert='Ring in '+left.toFixed(1)+'s'+(b.stuffed.some(Boolean)?' · Pair in '+Math.max(0,b.pairUntil-b.age).toFixed(1)+'s':'')
      else alert=boarding>0?'Lift in '+Math.ceil(boarding)+'s':'Going up!'
      if(b.cycle<0&&b.stuffed.includes(p.id))prompt='Muffled! Grab another pillow'
      else if(b.stuffed.includes(p.id))prompt='Pillow in! Waiting for your team'
      else if(!held&&next){
        if(distance(next,m)<2.2&&m.y<2)prompt='E · Grab pillow'
        else {tag(next,1.3,'Pillow',mint);prompt='Take a pillow to the minute hand'}
      }else if(!riding){
        tag({x:0,z:8},height+1,'Lift',mint)
        prompt=height>2?'Wait for the hand to lower':'Board the purple hand'
      }else{
        bells.forEach((q,i)=>{if(!b.stuffed[i])tag(q,5.9,i?'Right':'Left',gold)})
        prompt=bellReady(g,m,p.id)?'E · Stuff '+(g.players.length===1?'both bells':m.x<0?'left bell':'right bell'):(solo?'Stand on a glowing star':'Stand on a star · Stuff together')
      }
    }else{
      if(held){
        if(!aim?.startsWith('E'))gears.forEach((q,i)=>{if(!b.jammed.includes(i))tag(q,3,'Gear',gold)})
        prompt=aim??'Face a glowing gear'
      }else if(next){
        if(distance(next,m)<=2.2)prompt='E · Grab pillow'
        else {tag(next,1.3,'Pillow',mint);prompt='Jump the hands · Find a pillow'}
      }
    }
    const wave=waves(g)[0]
    if(!b.pressed.length&&wave!==undefined&&(b.phase!==2||!aboard(m)||m.y<clock.waveHeight)){
      danger=true
      alert=wave<0?'Uncle’s snore in '+Math.ceil(-wave/clock.shockSpeed)+'s':b.rings&&b.age-b.lastRing<clock.ringing+clock.echoes[1]+clock.radius/clock.shockSpeed?'Jump the ringing waves!':'Jump the snore!'
    }
    if(b.phase===1&&g.difficulty==='hard'&&clock.reverse-b.age%clock.reverse<clock.reverseWarning){
      danger=true;alert='Reversing!'
    }
    for(const q of g.players){
      if(q.ping&&q.id!==p.id)tag(q.ping,3.6,q.name+' pinged')
      if(q.down&&q.id!==p.id){
        tag(q,3.6,'Rescue '+q.name,'#ffafae')
        if(distance(q,m)<(p.slot===3?5:2.6))prompt='E · Pop bubble'
      }
    }
    if(p.singing)prompt='Singing a lori · Restoring sleep'
    if(p.down)prompt=g.players.length===1?'Floating back…':'Ask a teammate to pop your bubble'
  }
  $('warning').classList.toggle('info',!danger)
  $('warning').hidden=!alert;$('warning').textContent=alert
  $('prompt').hidden=!prompt;$('prompt').textContent=touch?prompt.replace(/^E ·/,'Use ·'):prompt
}
