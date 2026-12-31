import { bossHud } from './boss'
import { rules,tuning } from '../shared/difficulty'
import { locked,shortcut } from '../shared/layout'
import { kitchen } from './kitchen'
import { valves,splitStove,lids,steam } from '../shared/kitchen'
import { cricket } from './cricket'
import { crease,stands,cheering,delivery,needsLori,singingAtCrease,speaker } from '../shared/cricket'
import { wedding } from './wedding'
import { aunties,shoes,groom,question } from '../shared/wedding'
import { monsoon } from './monsoon'
import { titles,pump,localBrakes,pedal,ticket,archive,teamSize,brake,drains,sheet,bedPos,net,fanBase,shelters,anchors,roles,canExit, distance, gate,lever,type Game, type Player, type Point } from '../shared/game'
import type { Art } from './art'
import type { Movement } from './movement'
import { signal,train } from './train'
import { pop } from './audio'
const touch=matchMedia('(any-pointer:coarse)').matches
const $=(id:string)=>document.getElementById(id)!
import { grocery } from './grocery'
import { lottery } from './lottery'
import { school } from './school'
import { office } from './office'
import { hazards } from './hazards'
let lastMode='',keyCount=0,wasDown=false
export function setup(g:Game){
  $('hud').classList.remove('lesson')
  $('hud').classList.toggle('boss',!!g.boss)
  $('advice').hidden=true
  $('warning').classList.remove('info')
  $('status').innerHTML='<div class="meter-title"><span>Sleep</span><b id="percent"></b></div><div class="meter"><div id="fill"></div></div><small>'+(g.solo?'Solo':'Room '+g.code)+'</small>'
  $('goal').innerHTML='<strong>'+(g.boss?'Alarm Clock King':(g.index+1)+' / '+g.order.length+' · '+titles[g.stage-1])+'</strong><div id="task"></div>'
  $('hint').innerHTML=[['WASD','Move'],['Drag','Look'],['Space','Jump'],['Shift','Dash'],['E','Use'],['Q','Ping'],['F','Sing']].map(([k,l])=>'<kbd>'+k+'</kbd>'+l).join('')
  keyCount=0;lastMode='';wasDown=false
}
export function dreams(a:Art,g:Game,t:number){
  if(g.alarm.mode==='active'||g.alarm.mode==='warning'){
    const {x,z}=g.alarm
    a.push(x,1.32,z,0,0,.14*Math.sin(t*36))
    a.ball(0,0,0,1.8,1.8,.86,'#df2948')
    a.ring(0,0,.29,.72,.09,'#ffd952')
    a.ball(0,0,.36,1.38,1.38,.16,'#fff6af')
    for(const s of [-1,1]){
      a.ball(.62*s,.77,0,.79,.5,.7,'#ffa415')
      a.box(.48*s,-.87,0,.17,.65,.17,'#452057')
    }
    a.box(0,.24,.47,.09,.52,.05,'#412568')
    a.box(.18,0,.47,.39,.09,.05,'#412568')
    a.pop()
  }
  for(const {x,y,z,taken,hidden} of g.keys){
    if(hidden){a.star(x,y+.55+.1*Math.sin(t*4),z,.16,'#ffebb4');continue}
    if(taken)continue
    a.push(x,y+1.26+.13*Math.sin(t*2+x),z,Math.sin(t*2+z)*.85,0,-.57)
    const gold='#ffa61b',bright='#ffea63'
    a.ring(0,.41,0,.36,.12,gold);a.ring(0,.41,.045,.36,.1,bright)
    a.box(0,-.41,0,.19,1.06,.18,gold)
    a.box(0,-.41,.04,.125,1.03,.14,bright)
    for(const i of [-.49,-.81])a.box(.17,i,0,.36,.16,.19,bright)
    for(let j=0;j<6;j++)a.star(Math.sin(j*5+t)*.68,Math.cos(t*1.6+j*3.6),Math.cos(j*5+t)*.7,.075,'#fff8c8')
    a.pop()
  }
  const j=g.job
  if(g.stage===9){
    kitchen(a,g,t)
    valves.forEach(({x,z},i)=>{
      const off=j.done||j.step&(2<<i)
      a.push(x,0,z)
      a.cyl(0,.22,0,1.25,.44,'#332856')
      a.cyl(0,.59,0,1.02,.4,off?'#46efcf':'#d53153')
      a.push(0,.87,0,off?1.6:0)
      a.box(0,0,0,.45,.44,1.68,'#fff2ba')
      a.pop();a.pop()
    })
  }
  if(g.stage===8){
    cricket(a,g,t)
    for(const q of rules(g).twists?stands:[crease]){
      const live=q===speaker(g)&&!j.done
      const color=live?cheering(g)&&j.mutedUntil<=g.event.age?'#50ffe0':'#ffbd32':'#7984ac'
      a.push(q.x,0,q.z)
      a.box(0,.96,0,1.36,1.92,.85,'#2b2048')
      for(const h of [.64,1.48]){
        const r=h<1?.49:.27
        a.ring(0,h,.46,r,.063,color)
        a.ball(0,h,.44,r*1.5,r*1.5,.24,'#655885')
        a.ball(0,h,.55,r*.75,r*.75,.11,color)
      }
      a.push(0,.1,0,0,Math.PI/2)
      a.ring(0,0,0,2.5,.06,color)
      if(live&&cheering(g)&&j.mutedUntil<=g.event.age)
        a.ring(0,0,-.68,.6+2*(t%1),.07,color)
      a.pop();a.pop()
    }
    if(needsLori(g)){
      a.push(crease.x,.1,crease.z,0,Math.PI/2)
      a.ring(0,0,0,2.5,.085,singingAtCrease(g)?'#5af3ce':'#fc72ab')
      a.pop()
    }
  }
  if(g.stage===7){
    wedding(a,g,t)
    if(g.event.mode==='warning'||g.event.mode==='active'){
      aunties(g).forEach(({x,z},i)=>{
        a.push(x,.12,z,0,Math.PI/2)
        a.ring(0,0,0,tuning.auntyReach,.06,'#ffb69c')
        const r=question(g,i)
        if(r>.1)a.ring(0,0,-.15,r,.12,'#ffe778')
        a.pop()
      })
    }
  }
  if(g.stage===6){
    monsoon(a,g,t)
    if(!j.done){
      a.push(pump.x,0,pump.z)
      a.cyl(0,.76,0,.52,1.5,'#127191')
      a.ring(0,1.62,.58,.6,.12,'#ff4c43')
      for(let i=0;i<3;i++){
        a.push(0,1.62,.58,0,0,i*Math.PI/3)
        a.box(0,0,0,.12,1.2,.1,'#ff8845');a.pop()
      }
      a.pop()
    }
    for(const q of localBrakes.slice(0,rules(g).twists===2?teamSize(g):1)){
      a.cyl(q.x,.15,q.z,1.36,.3,'#322c54')
      a.cyl(q.x,.36,q.z,1.17,.13,g.event.mode==='clear'?'#72fdd6':'#ff523a')
      a.star(q.x,1.1,q.z,.44,'#ffed8a')
    }
  }
  if(g.stage===5&&!j.done)grocery(a,j.x,j.z,j.yaw,t,j.stun)
  if(g.stage===4){
    lottery(a,t,j.step)
    if(rules(g).twists===2&&teamSize(g)>1){
      a.cyl(pedal.x,.12,pedal.z,1.28,.24,'#433577')
      a.cyl(pedal.x,.29,pedal.z,1.08,.18,'#39e8d3')
      a.star(pedal.x,.94,pedal.z,.43,'#ffdb50')
    }
  }
  if(g.stage===3)school(a,j.x,j.z,t,!j.holder&&!j.done)
  if(g.stage===2){
    office(a,j.x,j.z,t,j.done||j.step===2)
    if(rules(g).twists&&!j.done&&j.step!==1){
      const q=j.step?archive:ticket
      a.push(q.x,0,q.z)
      a.box(0,.74,0,1.45,1.48,.95,'#1b6679')
      a.box(0,1.51,0,1.56,.15,1.06,'#ffb842')
      a.box(0,1,.5,.98,.19,.06,'#302143')
      a.box(0,.88,.61,.7,.45,.06,'#fff1bc')
      a.star(0,2+.14*Math.sin(t*4),0,.32,'#ffdb50')
      a.pop()
    }
  }
  const e=g.event
  if(e.mode==='warning'||e.mode==='active'){
    if(g.stage===1){
      train(a,e.x,t,e.mode==='active')
      if(rules(g).twists)signal(a,t,brake.x)
    }
    else hazards(a,g,t)
  }
}
const markers:{x:number,y:number}[]=[]
function mark(a:Art,m:Movement,point:Point,y:number,text:string,color='#ffde6f'){
  let screen=a.project(point.x,y,point.z)
  const w=innerWidth,h=innerHeight
  if(!screen||screen.x<45||screen.x>w-45||screen.y<85||screen.y>h-80){
    const dx=point.x-m.x,dz=point.z-m.z,view=a.camera.viewMatrix
    const u=view[0]*dx+view[8]*dz,v=view[2]*dx+view[10]*dz
    const angle=Math.atan2(v,u)
    screen={x:w*(.5+.41*Math.cos(angle)),y:h*(.5+.31*Math.sin(angle))}
    text=['→','↘','↓','↙','←','↖','↑','↗'][(8+Math.round(angle*4/Math.PI))%8]+' '+text
  }else text='▾ '+text
  const yMin=w<=650&&w<h?190:Math.max(110,h*.15)
  screen.x=Math.max(51,Math.min(w-51,screen.x))
  if(Math.abs(screen.x-w/2)<195)screen.y=Math.max(screen.y,w<=650&&w<h?221:yMin+50)
  else screen.y=Math.max(screen.y,yMin)
  const pos=screen
  for(let i=0;i<5&&markers.some(o=>Math.abs(o.y-pos.y)<26&&Math.abs(o.x-pos.x)<92);i++){
    pos.y+=28
    if(pos.y>h-60)pos.y=h*.48
  }
  if(m.arena&&w<=650&&w<h&&pos.y>h*.66)pos.y=h*.66
  markers.push(pos)
  const el=document.createElement('span')
  el.className='tag';el.textContent=text;el.style.cssText='color:'+color+';left:'+screen.x+'px;top:'+screen.y+'px'
  $('labels').append(el)
}
export function hud(a:Art,g:Game,m:Movement,p:Player,aim?:string){
  markers.length=0
  const c=rules(g)
  const e=g.event,count=g.keys.filter(k=>k.taken).length
  if(lastMode!==e.mode){
    if(e.mode==='warning')pop(330,100,.65)
    if(e.mode==='clear')pop(420,1240,.6)
    lastMode=e.mode
  }
  if(count>keyCount)pop(680,1900,.39)
  keyCount=count
  if(wasDown!==!!p.down)pop(p.down?180:540,p.down?50:900,.45)
  wasDown=!!p.down
  $('status').querySelector('small')!.textContent=(g.solo?'Solo':g.code)+' · '+roles[p.slot]+' · '+c.name+(!g.boss&&c.recovery==='revive'?' · '+p.revives+' revive':'')
  $('percent').textContent=Math.ceil(g.sleep)+'%'
  $('fill').style.width=g.sleep+'%'
  $('fill').style.background=g.sleep<25?'#ff5267':''
  if(g.boss)return bossHud(g,m,p,(q,y,msg,c)=>mark(a,m,q,y,msg,c),touch,aim)
  $('task').textContent=canExit(g)?'Open the dream gate':'Dream keys · '+count+' / '+g.keys.length
  const active=e.mode==='active'
  let alert='',prompt=''
  const warnings=['Cooker whistle! Clear the tracks','Mosquito incoming! Find the net','Aunty is calling! Get to cover','The fan is stopping! Find the crank','Uncle is rolling! Find an anchor','Late again! Clear the flooded tracks','Aunties incoming! Avoid the pink circles','Final over! Get to the speaker','Belan rolling! Jump over it']
  if(e.mode==='warning')alert=warnings[g.stage-1]+' · '+Math.max(1,Math.ceil(c.warning-e.age))
  const percent=' · '+Math.floor(e.progress*100)+'%'
  const team=teamSize(g)>1?'Two players':'One player'
  if(active&&g.stage===2){
    alert='Lure the mosquito into the net'
    mark(a,m,net,2.9,'Net','#79fbd9')
    mark(a,m,e,3.6,'Mosquito','#ff958c')
  }
  if(active&&g.stage===3){
    alert=(c.twists===2&&teamSize(g)>1?'Use both zones · Stand still and silent':
      c.twists?'Hide · Stand still without singing':'Everyone hide in the blue zones')+percent
    for(const q of shelters)mark(a,m,q,3,'Hide','#79fbd9')
  }
  if(active&&g.stage===4){
    const split=c.twists===2&&teamSize(g)>1
    if(split){
      mark(a,m,pedal,2,'Pedal','#79fbd9')
      if(distance(m,pedal)<2.65)prompt='Hold E · Press pedal'
    }
    alert=(split?'Hold the pedal and crank together':team+' must crank the fan')+percent
    mark(a,m,fanBase,4,'Fan','#79fbd9')
    if(distance(m,fanBase)<(split?2.65:3))prompt='Hold E · Crank fan'
  }
  if(active&&g.stage===5){
    alert=(c.twists===2&&teamSize(g)>1?'Hold left and right anchors together':team+' must hold on')+percent
    const near=[...anchors].sort((a,b)=>distance(a,m)-distance(b,m))
    for(const q of c.twists===2?[near[0],near.find(q=>q.x!==near[0].x)!]:near.slice(0,2))mark(a,m,q,2.5,'Anchor','#79fbd9')
    if(anchors.some(q=>distance(q,m)<3))prompt='Hold E · Anchor'
  }
  if(active&&g.stage===1){
    const split=c.twists===2&&teamSize(g)>1
    alert=split?'Hold the west brake while a teammate pulls the lever':
      c.twists&&!g.job.step?'Set the west brake first':'Pull the red lever to stop the train'
    if(c.twists&&(!g.job.step||split)){
      mark(a,m,brake,2.8,'Brake','#79fbd9')
      if(distance(brake,m)<2.55)prompt=split?'Hold E · Brake':'E · Set brake'
    }
    mark(a,m,lever,2.8,'Lever','#ff987c')
    if((!c.twists||g.job.step||split)&&distance(lever,m)<2.55)prompt='E · Pull lever'
  }
  const j=g.job
  if(g.stage===2&&!j.done){
    const token=c.twists&&!j.step,file=j.step===2
    const q=token?ticket:file?archive:j
    mark(a,m,q,3,token?'Token':file?'Archive':'Stamp','#93ffdc')
    if(distance(m,q)<(q===j?2.8:2.3))prompt=token?'E · Take token':file?'E · File papers':'E · Stamp file'
    else if(!alert)alert=token?'Take a token before stamping':file?'File the stamped papers':'Catch the moving stamp counter'
  }
  if(g.stage===3&&!j.done){
    if(!j.holder){
      if(!alert)alert='Get the answers and avoid the teacher'
      if(!active)mark(a,m,sheet,2.5,'Answers','#a4ffde')
      if(distance(m,sheet)<2.35)prompt='E · Take answers'
    }else if(j.holder===p.id){
      if(!alert)alert='Sneak the answers to uncle'
      mark(a,m,bedPos,3,'Uncle','#a4ffde')
      if(distance(m,bedPos)<3.65)prompt='E · Pass answers'
    }else if(!alert)alert='Your teammate has the answers'
  }
  if(g.stage===4&&!j.done){
    if(!alert)alert=c.twists&&!j.step?'Open the west drain first':'Open both drains to stop the coin flood'
    drains.forEach((q,i)=>{
      if(j.step&(1<<i)||c.twists&&i===1&&!j.step)return
      if(!active)mark(a,m,q,2.6,'Drain','#fff693')
      if(distance(m,q)<2.55)prompt='E · Open drain'
    })
  }
  if(g.stage===5&&!j.done&&!alert){
    alert=j.stun>0?'Monster stunned · '+Math.ceil(j.stun)+'s':c.twists&&!j.step?'Hit the monster with a thrown pillow':'Dodge the monster or throw a pillow at it'
    mark(a,m,j,4.15,'Monster','#ff958c')
  }
  if(g.stage===6&&e.mode!=='clear'){
    if(!j.done){
      if(!alert)alert='Uncle is late! Drain the flood at the red pump'
      mark(a,m,pump,2.8,'Pump','#79fbd9')
      if(distance(m,pump)<=2.3)prompt='E · Drain flood'
    }else if(active||e.mode==='warning'){
      const split=c.twists===2&&teamSize(g)>1
      if(active)alert=(split?'Split up · Hold both train brakes':'Cross the tracks and hold the brake')+percent
      for(const q of localBrakes.slice(0,split?2:1)){
        mark(a,m,q,2.3,'Brake','#79fbd9')
        if(distance(m,q)<2.4)prompt='Hold E · Brake'
      }
    }else alert='Uncle is late! Find keys before the local arrives'
  }
  if(g.stage===7&&e.mode!=='clear'){
    if(active||e.mode==='warning')aunties(g).forEach((q,i)=>{
      if(distance(m,q)<10)mark(a,m,q,3.4,i?'Salary kitni?':'Shaadi kab?','#ffafae')
    })
    if(!alert)alert=active&&c.twists===2?'Dodge aunties · Jump the yellow questions':'Avoid aunties while finding the keys'
    if(!j.done){
      const q=j.step?groom:shoes
      mark(a,m,q,2.6,j.step?'Groom':'Juttis','#ffea89')
      if(active&&(!j.holder||j.holder===p.id)){
        prompt=j.step?'Return the juttis to the groom':'Steal the wedding shoes'
        if(distance(m,q)<2.3)prompt=j.step?'E · Return shoes':'E · Steal shoes'
      }
    }
  }
  if(g.stage===8&&e.mode!=='clear'){
    const q=speaker(g),ready=cheering(g)&&j.mutedUntil<=e.age
    const singer=needsLori(g)
    mark(a,m,q,2.6,ready?'Mute now':'Speaker',ready?'#79fbd9':'#ffde6f')
    if(singer)mark(a,m,crease,1.9,'Lori','#fc93b1')
    if(active){
      const wait=Math.ceil(((tuning.shotAt-delivery(g)+1)%1)*tuning.ballPeriod)
      alert=(ready?'Mute the cheer now!':'Next shot in '+wait+'s')+' · '+j.step+' / '+tuning.saves
      if(singer&&!singingAtCrease(g))alert+=' · Sing in the pink circle'
      if(distance(m,q)<2.5)prompt=ready?'E · Mute cheer':'Wait for the shot'
      if(singer&&distance(m,crease)<2.5)prompt=touch?'Hold Sing here':'Stand still · Hold F here'
    }else if(!alert)alert='Collect keys, then mute the crowd after each shot'
  }
  if(g.stage===9&&e.mode!=='clear'){
    if(!j.step){
      if(!alert)alert=c.twists?'Land on a mint lid · Avoid steam and jump the belan':'Jump onto a pot lid, then cross'
      for(const [i,q] of lids(g).entries())if(steam(g,i)==='cool')mark(a,m,q,2.2,'Land','#79fbd9')
    }else if(active){
      const split=splitStove(g)
      alert=split?'Hold opposite knobs together'+percent:
        c.twists===1?'Turn both stove knobs':'Turn a stove knob'
      valves.forEach((q,i)=>{
        if(j.step&(2<<i))return
        mark(a,m,q,2.2,'Knob','#79fbd9')
        if(distance(m,q)<2.3)prompt=split?'Hold E · Turn knob':'E · Turn knob'
      })
    }else if(!alert)alert='Find keys to start the stove challenge'
  }
  if(canExit(g)){
    mark(a,m,gate,4,'Exit','#83ffce')
    if(distance(gate,m)<2.8)prompt=g.index+1<g.order.length?'E · Next dream':g.mode==='practice'?'E · Finish Practice':'E · Face the Alarm Clock King'
  }
  for(const k of g.keys)if(!k.taken&&!k.hidden&&distance(k,m)>4&&(c.hints||!active||g.stage===1||g.stage===7))mark(a,m,k,k.y+2.5,'Key')
  if(locked(g)&&distance(m,shortcut)<6)mark(a,m,shortcut,3.6,c.unlockAt+' keys to unlock')
  if(g.alarm.mode==='warning'||g.alarm.mode==='active'){
    const ringing=g.alarm.mode==='active'
    const left=Math.ceil((ringing?tuning.alarmDuration:c.warning)-g.alarm.age)
    mark(a,m,g.alarm,2.9,(ringing?'Silence ':'Alarm in ')+left+'s','#ffafae')
    if(ringing&&distance(m,g.alarm)<=2.5)prompt='E · Silence alarm'
    if(!alert)alert=ringing?'Silence the alarm or wait it out':'Alarm about to ring!'
  }
  if(!prompt&&g.keys.some(k=>k.hidden)&&!g.keys.some(k=>!k.taken&&!k.hidden))prompt='Search sparkling platforms for hidden keys'
  if(!prompt&&g.pillows.some(o=>o.holder===p.id))prompt='E · Throw pillow'
  if(!prompt&&g.pillows.some(o=>!o.holder&&distance(m,o)<2.2))prompt='E · Grab pillow'
  if(!prompt&&g.keys.some(k=>!k.taken&&k.y>m.y+.5&&distance(m,k)<3))prompt='Jump onto the platform'
  if(!prompt&&g.time<12&&!count)prompt=c.hints?'Run into keys to save checkpoints':
    c.revealRadius?'Check sparkling platforms for hidden keys':'Run into the golden keys'
  if(g.sleep<35&&!p.down&&!prompt)prompt=touch?'Stand still and hold Sing':'Stand still and hold F to sing'
  if(p.singing)prompt='♫  Singing a lori · +'+(p.slot===1?'6':'4')+' sleep/s'
  for(const q of g.players){
    if(q.ping&&q.id!==p.id)mark(a,m,q.ping,3.6,q.name+' pinged')
    if(q.down&&!q.eliminated&&c.recovery==='revive'&&q.id!==p.id){
      mark(a,m,q,q.y+2.7,'Revive','#ffafae')
      if(distance(m,q)<(p.slot===3?5:2.5))prompt='E · Revive '+q.name
    }
  }
  if(p.down)prompt=p.eliminated?'Spectating until the next dream':
    (c.recovery==='checkpoint'?'Checkpoint in ':'Revive in ')+Math.ceil(p.down)+'s'
  $('warning').hidden=!alert;$('warning').textContent=alert
  if(touch)prompt=prompt.replace('Hold E ·','Hold Use ·').replace(/^E ·/,'Use ·')
  $('prompt').hidden=!prompt;$('prompt').textContent=prompt
}
