import './style.css'
import { difficulties,tuning } from '../shared/difficulty'
import {canExit,roles,powers,anchors,distance} from '../shared/game'
import {setup,hud,dreams} from './play'
import { icon } from './icons'
import { guides } from './guides'
import { collisionDebug } from './collisionDebug'
import { release } from '../shared/throw'
import { arena,bubble,phaseNames } from './boss'
import { finale,clearFinale,photo } from './finale'
import { clock,profile,roll } from '../shared/boss'
import { effects,pop,silence,soundtrack,dive,result } from './audio'
import { Movement } from './movement'
import { Art } from './art'
import { layout } from './layout'
import { avatar,room } from './world'
import { colors, type Game, type Mode, type Player } from '../shared/game'

const $=(id:string)=>document.getElementById(id)!
const canvas=document.querySelector('canvas')!, dialog=document.querySelector('dialog')!,panel=$('panel')
const m=new Movement(canvas)
let lastRing=0
let respawns=0,bumps=0,shake=0
let mode:Mode='challenge'
const modeName=(g:Game)=>g.mode==='practice'?'Practice':'Challenge'
for(const choice of ['practice','challenge'] as const){
  $(choice).onclick=()=>{
    mode=choice
    for(const key of ['practice','challenge'])$(key).setAttribute('aria-pressed',String(mode===key))
    document.querySelector('.subtitle')!.textContent=mode==='practice'
      ?'All 9 shuffled rounds · Retry or skip':'5 random rounds + Alarm Clock King'
  }
}
// Keep direct phase previews for local boss regression tests.
const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
const practice=local?['','tick','ring','snooze'].indexOf(new URLSearchParams(location.search).get('boss')||''):0
if(practice>0){
  document.querySelector('.subtitle')!.textContent='ALARM CLOCK KING · '+phaseNames[practice-1].toUpperCase()
  document.querySelector<HTMLElement>('.modes')!.hidden=true
}
let art:Art,ws:WebSocket|undefined,id='',game:Game|undefined,previous='',toastTimer=0
const others=new Map<string,Player>()
function toast(text:string){
  $('toast').textContent=text;$('toast').hidden=false
  clearTimeout(toastTimer);toastTimer=window.setTimeout(()=>$('toast').hidden=true,2800)
}
function modal(html:string,canClose=true){
  panel.innerHTML=html
  $('back').hidden=!canClose
  if(!dialog.open)dialog.showModal()
  m.enabled=false
}
function close(){
  if($('back').hidden)return
  dialog.close();m.enabled=game?.phase==='playing'
}
$('back').onclick=close
dialog.oncancel=e=>{e.preventDefault();close()}
dialog.onclick=e=>{if(e.target===dialog)close()}
const row=(a:string,b:string)=>'<div class="row">'+a+'<span>'+b+'</span></div>'
function difficultySummary(g:Game){
  const d=difficulties[g.difficulty]
  if(g.practice||g.boss)return [
    'Slow hands · Long warnings',
    'Faster hands · One snore per phase',
    'Reversing hands · Overlapping snores'
  ][d.twists]+' · '+profile(g).sync+'s team sync<br>Pop a teammate’s bubble with Use. Retry from the current phase.'
  const recovery={checkpoint:'Key checkpoints',revive:`${d.revives} revive each per dream`,none:'No revives'}
  const route=d.revealRadius?'Hidden keys & moving platforms':d.unlockAt?'Locked paths':'Open paths & hints'
  const events=!d.alarmEvery?'One at a time':d.alarmEvery===1?'Frequent overlaps':'Occasional overlaps'
  return `${d.keys} keys · ${d.drain} sleep/s · ${d.warning}s warning · ${recovery[d.recovery]}<br>${route} · ${events}`
}
function help(){
  const touch=matchMedia('(any-pointer:coarse)').matches
  const rules=game && game.phase==='playing'?'<strong>'+difficulties[game.difficulty].label+'</strong><br>'+difficultySummary(game):
    'The host picks a difficulty in the lobby. On Hard, get close to reveal hidden keys.'
  const guide=game?.boss||(!game&&practice>0)?
    'Throw pillows at the three glowing gears. Ride the purple hand with pillows and stuff opposite bells within '+clock.pair+' seconds. Then carry another pillow to your own pad and press Use together. In solo play one pillow muffles both bells.':
    'Practice shuffles all nine rounds. Retry or skip failed rounds. Challenge takes you through five dreams and the Alarm Clock King. Join Room follows the host’s mode. Collect the keys, finish the task and stop disturbances to open each gate.'
  modal('<h2>How to Play</h2><p>'+guide+' Stand still and sing to refill the sleep meter.</p><p>'+rules+'</p>'+
    (touch?[['Move','Left joystick'],['Look','Drag on the right'],['Jump / dash','Jump / Dash'],['Interact, grab, throw','Use'],['Restore sleep','Hold Sing while still']]:[['Move','W A S D'],['Look & zoom','Drag / scroll'],['Jump / dash','Space / Shift'],['Interact, grab, throw','E'],['Ping friends','Q'],['Sing a lori','Hold F while still']]).map(([a,b])=>row(a,b)).join('')+
    '<button class="big primary" id="ok">Got it</button>')
  $('ok').onclick=close
}
$('help').onclick=help
$('screen').hidden=!document.fullscreenEnabled
$('screen').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast('Fullscreen unavailable')}
}
document.onfullscreenchange=()=>$('screen').innerHTML=icon(document.fullscreenElement?'shrink':'expand')
for(let n=1;n<=44;n++){
  const b=document.createElement('b');b.innerText='✦'
  b.style.cssText='left:'+n*39.57%100+'%;top:'+n*7.23%100+'%;font-size:'+(5+n%12)+'px;animation-delay:-'+n*.41+'s;animation-duration:'+(2+n%5)+'s'
  $('sparkles').append(b)
}
function enter(join:boolean){
  modal('<h2>'+(join?'Join Room':'Create Room')+'</h2><form><label for="name">Your name</label><input id="name" placeholder="Dreamer" autocomplete="nickname" maxlength="16">'+
    (join?'<label for="code">Room code</label><input id="code" autocomplete="off" placeholder="4 letters" minlength="4" maxlength="4" required>':'')+
    '<p id="error" role="alert"></p><button class="big primary" type="submit">'+icon(join?'join':'create')+(join?'Join Room':'Create Room')+'</button></form>')
  const name=$('name') as HTMLInputElement
  name.value=localStorage.dreamName||''
  if(join)($('code') as HTMLInputElement).focus();else name.focus()
  panel.querySelector('form')!.onsubmit=e=>{
    e.preventDefault()
    localStorage.dreamName=name.value.trim()
    connect(join?'join':'create',join?($('code') as HTMLInputElement).value.toUpperCase():'')
  }
}
$('create').onclick=()=>enter(false)
$('join').onclick=()=>enter(true)
$('solo').onclick=()=>connect('solo')
function send(msg:object){if(ws?.readyState===1)ws.send(JSON.stringify(msg))}
function leave(){
  clearFinale()
  silence()
  soundtrack()
  ws?.close();ws=undefined;game=undefined;previous='';others.clear()
  dialog.close();m.enabled=false;canvas.hidden=$('hud').hidden=$('pause').hidden=true
  $('home').hidden=false
}
function connect(type:string,code=''){
  ws?.close()
  const sock=ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play')
  sock.onopen=()=>send({type,code,mode,practice,name:localStorage.dreamName||''})
  sock.onclose=()=>{if(sock===ws){leave();toast('Disconnected. Check the game server and try again.')}}
  sock.onmessage=e=>{
    if(sock!==ws)return
    const data=JSON.parse(e.data)
    if(data.type==='error'){
      if(!game){ws=undefined;sock.close()}
      if(dialog.open&&$('error'))$('error').textContent=data.message
      else toast(data.message)
    }
    if(data.type==='welcome')id=data.id
    if(data.type==='state')update(data.state)
  }
}
function powerHint(g:Game,slot:number){
  return slot===3 && !g.practice && !g.boss && !difficulties[g.difficulty].revives ? '' : powers[slot]
}
function roster(g:Game,score=false){
  const div=document.createElement('div')
  for(const p of g.players){
    const item=document.createElement('div');item.className='row'
    const dot=document.createElement('b');dot.className='dot';dot.style.color=colors[p.slot]
    const role=document.createElement('span')
    role.textContent=score?p.noise+' noise':(p.id===g.host?'Host · ':'')+roles[p.slot]
    role.title=powerHint(g,p.slot)
    item.append(dot,p.name+(p.id===id?' (you)':''),role);div.append(item)
  }
  return div.innerHTML
}
function lobby(g:Game){
  const host=id===g.host,selected=difficulties[g.difficulty]
  const options=Object.entries(difficulties).map(([key,d])=>
    `<label><input type="radio" name="difficulty" value="${key}" ${key===g.difficulty?'checked':''}>
      <span>${d.name}<small>${d.label}</small></span></label>`).join('')
  const focused=panel.querySelector<HTMLInputElement>('input[name=difficulty]:focus')?.value
  modal(`<section id="lobby">
    <h2>${g.practice?'Alarm Clock King':modeName(g)}</h2>
    <div class="invite">Share room code <button id="copy" class="code">${g.code}${icon('copy')}</button></div>
    <p>${g.players.length} / 4 players</p>${roster(g)}
    <small>${powerHint(g,g.players.find(p=>p.id===id)!.slot)}</small>
    ${host?`<fieldset id="difficulty" aria-describedby="difficulty-summary">
      <legend>Difficulty</legend><div>${options}</div></fieldset>`:''}
    <p id="difficulty-summary" role="status">
      ${host?'':`<strong>${selected.label} (${selected.name})</strong><br>`}
      ${difficultySummary(g)}
    </p>
    ${host?`<button id="start" class="big primary">${icon('play')}Start Game</button>`:'<p>Waiting for the host to start…</p>'}
    <button class="solo" id="leave">Leave Room</button>
  </section>`,false)
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(g.code);$('copy').textContent='Copied!'}
    catch{$('copy').textContent=g.code;window.getSelection()?.selectAllChildren($('copy'))}
  }
  if(host){
    for(const input of panel.querySelectorAll<HTMLInputElement>('input[name=difficulty]')){
      input.onchange=()=>send({type:'difficulty',difficulty:input.value})
      if(input.value===focused)input.focus({preventScroll:true})
    }
    $('start').onclick=()=>send({type:'start'})
  }
  $('leave').onclick=leave
}
function update(g:Game){
  const me=g.players.find(p=>p.id===id)
  if(!me)return
  const arriving=game?.phase==='playing'&&game.stage!==g.stage
  game=g
  soundtrack(g)
  const key=g.phase+g.stage+g.difficulty+(g.boss?.phase??0)+(g.phase!=='playing'?g.host+g.players.map(p=>p.id).join(','):'')
  if(key===previous)return
  previous=key
  clearFinale()
  if(g.phase==='lobby')return lobby(g)
  if(g.phase==='playing'){
    canvas.hidden=$('hud').hidden=$('pause').hidden=false;$('home').hidden=true
    dialog.close()
    try{art??=new Art(canvas)}catch(e){leave();toast('WebGL is unavailable. Enable graphics acceleration and try again.');console.error(e);return}
    lastRing=g.boss?.rings??0;m.arena=!!g.boss;bumps=me.bumps??0;shake=0
    m.reset(me.x,me.z);m.y=me.y;m.enabled=true;others.clear()
    respawns=me.respawns
    m.boxes=layout(g)
    setup(g)
    if(!g.boss||arriving)dive()
    if(arriving){
      canvas.classList.add('arrive')
      canvas.onanimationend=()=>canvas.classList.remove('arrive')
    }
  }else{
    const win=g.phase==='won'
    const loudest=[...g.players].sort((a,b)=>b.noise-a.noise)[0]
    silence()
    if(win&&g.boss){
      m.enabled=false
      dialog.close()
      panel.replaceChildren()
      $('hud').hidden=$('pause').hidden=true
      result(true,true)
      return photo(art,g,id,()=>send({type:'restart'}),leave)
    }
    result(win)
    const training=g.mode==='practice'&&!g.boss
    const retry=win?'Play Again':g.boss?'Retry '+phaseNames[g.boss.phase-1]:training?'Retry Round':'Restart Challenge'
    modal('<h2>'+(win?(training?'Practice complete!':'Dream escaped!'):'Uncle woke up!')+'</h2><p>'+(win?(training?'You’ve seen all nine dreams.':'Tiwari uncle is still snoring. Sweet dreams!'):'“Arre '+loudest.name+', itna shor kyun? Let me sleep!”')+'</p>'+roster(g,true)+
      (id===g.host?'<button class="big primary" id="retry">'+retry+'</button>'+(training&&!win?'<button class="big" id="skip">Skip Round</button>':''):'<p>Waiting for the host…</p>')+
      '<button class="solo" id="leave">Main Menu</button>',false)
    if($('retry'))$('retry').onclick=()=>send({type:'restart'})
    if($('skip'))$('skip').onclick=()=>send({type:'skip'})
    $('leave').onclick=leave
  }
}
function pause(){
  if(game?.phase!=='playing'||dialog.open||!m.enabled)return
  modal('<h2>Dream Menu</h2><p>'+(game.solo?'Solo':'Room '+game.code)+' · The dream continues</p><p><strong>'+difficulties[game.difficulty].label+'</strong><br>'+difficultySummary(game)+'</p>'+roster(game,true)+
    '<button class="solo" id="shake"></button><button class="big primary" id="resume">Resume</button><button class="big" id="guide">How to Play</button><button class="solo" id="leave">Leave Dream</button>')
  const labelShake=()=>$('shake').textContent='Screen shake · '+(localStorage.dreamShake==='off'?'Off':'On')
  labelShake()
  $('shake').onclick=()=>{localStorage.dreamShake=localStorage.dreamShake==='off'?'on':'off';labelShake()}
  $('guide').onclick=help;$('resume').onclick=close;$('leave').onclick=leave
}
$('pause').onclick=pause
window.addEventListener('keydown',e=>{if(e.code==='Escape'&&!dialog.open){e.preventDefault();pause()}})
m.onAction=code=>{
  if(game?.boss&&game.boss.age<0){
    if(code==='KeyE'||code==='Space')send({type:'use',stage:game.stage})
    return
  }
  if(code==='KeyE'&&game){sendPose(game);send({type:'use',stage:game.stage})}
  if(code==='KeyQ'){send({type:'ping'});pop(900,1340,.22)}
  if(code==='Space')pop(200,630,.26)
  if(code.startsWith('Shift'))pop(410,60,.25)
}
function sendPose(g:Game){
  if(m.spectator)return
  const {x,y,z,yaw,moving,grounded,dashing}=m
  send({type:'move',stage:g.stage,respawns,x,y,z,yaw,moving,grounded,dashing,using:m.held.has('KeyE'),singing:m.held.has('KeyF')&&moving<.1&&grounded})
}
let last=performance.now(),nextSend=0
function frame(now:number){
  requestAnimationFrame(frame)
  const g=game,t=now/1000,dt=Math.min(.1,(now-last)/1000);last=now
  if(!g||g.phase!=='playing')return
  const me=g.players.find(p=>p.id===id)!
  if(g.boss&&(g.boss.ending>=0||g.boss.wake>=0)){
    dialog.close()
    $('hud').hidden=$('pause').hidden=true
    if(m.enabled)m.enabled=false
    effects(g,me)
    finale(art,g,t,()=>send({type:'skipEnding'}))
    return
  }
  if(me.respawns!==respawns){
    respawns=me.respawns
    if(g.boss)m.forcedPose(me)
    else{m.reset(me.x,me.z);m.y=me.y}
  }
  m.spectator=!!me.down
  const solids=m.boxes=layout(g,m)
  const rolling=g.stage===5&&g.event.mode==='active'
  const held=m.held.has('KeyE')
  m.tilt=g.boss?.phase===3 ? .34*Math.sin(roll(g)):rolling&&!(held&&anchors.some(q=>distance(q,m)<3)) ? .32 : 0
  m.speedScale=me.slot===0?1.12:1
  if(g.stage===6&&!g.job.done&&m.y<.15)m.speedScale*=tuning.floodSpeed
  if(g.boss&&g.boss.rings!==lastRing){lastRing=g.boss.rings;shake=clock.shake}
  if(g.boss&&bumps!==(me.bumps??0)){
    bumps=me.bumps??0;shake=clock.shake
  }
  if(me.push)m.forcedPose(me)
  else if(!g.boss||g.boss.age>=0)m.update(dt)
  if(now>nextSend){
    sendPose(g)
    nextSend=now+45
  }
  const camera=m.camera(),a=art
  if(g.boss)arena(a,g,t,camera,id)
  else{
    room(a,t,g,canExit(g),camera.eye,solids)
    dreams(a,g,t)
  }
  shake=Math.max(0,shake-dt)
  if(shake&&localStorage.dreamShake!=='off')camera.eye[0]+=shake*.58*Math.sin(t*95)
  for(const p of g.players){
    let q=others.get(p.id)
    if(!q)others.set(p.id,q={...p})
    const f=1-Math.exp(-dt*16)
    for(const k of ['x','y','z'] as const)q[k]+=(p[k]-q[k])*f
    if(g.boss&&(p.push||p.respawns!==q.respawns)){
      q.x=p.x;q.y=p.y;q.z=p.z;q.respawns=p.respawns
    }
    if(g.boss&&p.grounded)q.y=p.y
    q.yaw+=Math.atan2(Math.sin(p.yaw-q.yaw),Math.cos(p.yaw-q.yaw))*f
    q.moving=p.moving;q.grounded=p.grounded
    const pos=p.id===id?m:q
    if(g.boss&&g.boss.age<0)continue
    if(g.boss&&p.down)bubble(a,p,t)
    avatar(a,g.boss&&p.down?{...p,y:.67}:pos,p.slot,t,g.pillows.some(o=>o.holder===p.id),p.singing,!!p.down,p)
    if(p.id===g.job.holder&&g.stage===7){
      a.push(pos.x,pos.y+2.42,pos.z,t)
      for(const x of [-.17,.17]){
        a.ball(x,0,0,.32,.28,.64,'#eb344a')
        a.ball(x,.09,.29,.18,.15,.16,'#ffcf54')
      }
      a.pop()
    }
    if(p.id===g.job.holder&&g.stage===3){
      a.push(pos.x,pos.y+2.3,pos.z,.15,.22,-.18)
      a.box(0,0,0,.53,.66,.04,'#fff9c9')
      for(let i=-1;i<=1;i++)a.box(0,i*.11,.03,.35,.04,.03,'#523771')
      a.pop()
    }
    if(p.ping){
      a.push(p.ping.x,2.6+Math.sin(t*4)*.2,p.ping.z,t*2)
      a.star(0,0,0,.5,colors[p.slot])
      a.pop()
    }
  }
  for(const o of g.pillows){
    if(g.boss&&g.boss.age<0)continue
    const p=o.holder===id?m:o.holder&&others.get(o.holder)
    if(g.boss&&p){
      const at=release(g,p)
      a.push(at.x,at.y,at.z,p.yaw)
    }else if(p)a.push(p.x,p.y+1.04,p.z,p.yaw)
    else a.push(o.x,o.y,o.z)
    a.push(0,0,p&&!g.boss ? .86:0,0,0,!p&&o.thrownBy?t*8:0)
    const fabric=g.boss?'#d0f6ff':o.color
    a.ball(0,0,0,1.45,.58,.88,fabric)
    for(const s of [-1,1])for(const u of [-1,1])a.ball(s*.58,0,u*.31,.33,.18,.23,fabric)
    a.ball(0,.25,0,.25,.11,.25,'#ffea6e')
    a.pop()
    a.pop()
  }
  const aim=g.boss&&g.boss.age>=0&&!me.down?guides(a,g,m,me,t):undefined
  a.render(camera,g.stage===4&&g.event.mode==='active' ? .82 : 0,rolling ? -.17 : -.31*Math.sin(roll(g)))
  collisionDebug(a,g,m,id)
  $('labels').replaceChildren()
  hud(a,g,m,me,aim)
  effects(g,me)
  if(g.boss&&g.boss.age<0)return
  for(const p of g.players){
    if(p.id===id)continue
    const q=others.get(p.id)!,screen=a.project(q.x,q.y+2.1,q.z)
    if(screen&&screen.x>=0&&screen.x<=innerWidth&&screen.y>=0&&screen.y<=innerHeight){
      const tag=document.createElement('span');tag.className='tag';tag.textContent=p.name
      const edge=Math.min(innerWidth*.25,18+Array.from(p.name).length*5)
      const x=Math.min(innerWidth-edge,Math.max(edge,screen.x))
      tag.style.cssText='left:'+x+'px;top:'+screen.y+'px;color:'+colors[p.slot]+';max-width:'+(edge*2)+'px;overflow:hidden;text-overflow:ellipsis'
      $('labels').append(tag)
    }
  }
}
requestAnimationFrame(frame)
