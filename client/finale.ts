import './finale.css'
import type { Art } from './art'
import { clock } from '../shared/boss'
import { colors,roles,type Game } from '../shared/game'
import { awards } from '../shared/awards'
import { bedroom,clockArena } from './clockArena'
import { king } from './king'
import { hero } from './characters'
import { wakeup } from './wakeup'
import { panic } from './panic'

const scene=document.createElement('div'),skip=document.createElement('button')
scene.id='finale'
skip.id='skip-ending'
skip.className='big'
document.body.append(scene,skip)
let redraw:(()=>void)|undefined
let lastAge=-1,lastTime=0,roster=''
window.addEventListener('resize',()=>{if(redraw)requestAnimationFrame(()=>redraw?.())})
export function clearFinale(){
  scene.hidden=skip.hidden=true
  scene.replaceChildren()
  scene.className=''
  lastAge=-1
  roster=''
  redraw=undefined
}
clearFinale()
const clamp=(x:number)=>Math.min(1,Math.max(0,x))
function layer(name:string,g:Game){
  const ids=g.players.map(p=>p.id).join(',')
  if(scene.className===name&&roster===ids)return false
  roster=ids
  scene.className=name
  scene.replaceChildren()
  return true
}
function text(parent:HTMLElement,tag:string,value:string){
  const node=document.createElement(tag)
  node.textContent=value
  parent.append(node)
  return node
}

// Nameplates and 3D actors share the same frustum at z=0. The feet follow
// each rotating plate until the actor jumps and kicks it out of the reel.
function credits(a:Art,g:Game,t:number){
  if(layer('reel',g)){
    const lines=[
      ['A dream by','The Dream Team'],
      ...g.players.map(p=>[roles[p.slot],p.name]),
      ['As himself','Tiwari Uncle'],
      ['Now pocket-sized','Alarm Clock King'],
      ['Wake-up call','Pressure Cooker'],
      ['Sound effects · CC0','Kenney'],
      ['Original score','Dream in D'],
      ['Sweet dreams','Sapne Ke Andar']
    ]
    for(const [role,name] of lines){
      const board=text(scene,'div','')
      text(board,'small',role)
      const label=text(board,'b',name)
      if([...name].length>11)label.style.fontSize=9.6/[...name].length+'em'
    }
  }
  const height=16*Math.tan(a.camera.fov*Math.PI/360),width=height*innerWidth/innerHeight
  const unit=Math.min(height,width*1.12)
  for(let i=0;i<54;i++){
    const x=(i*.618034%1-.5)*width*1.65,y=((i*.421+t*.028)%1-.5)*height*1.65
    a.push(x,y,-5,0,0,i+.5*t)
    a.star(0,0,0,unit*(.006+.01*(1+Math.sin(i+t))),i%3?'#fff3cf':'#ffcb5c')
    a.pop()
  }
  const count=scene.children.length,duration=5.8
  for(let i=0;i<count;i++){
    const board=scene.children[i] as HTMLElement
    const u=(t-i*(clock.awards-clock.credits-duration)/(count-1))/duration
    board.hidden=u<0||u>1
    if(board.hidden)continue
    const p=g.players[(i+g.players.length-1)%g.players.length]
    const side=i%2?1:-1,launch=clamp((u-.62)/.38)
    const x=side*width*(.115+.031*Math.sin(6*u))
    const y=(u*1.4-.68)*height
    const tilt=side*(.055*Math.sin(12*u)+launch*launch*1.65)
    const drop=launch*launch*.66*height
    const bx=x+launch*side*width*.58
    const bw=unit*.535,bh=unit*.111
    const px=innerHeight/height
    board.style.cssText='width:'+bw*px+'px;height:'+bh*px+'px;font-size:'+unit*px*.046+'px;transform:translate(-50%,-50%) translate('+bx*px+'px,'+((drop-y)*px)+'px) rotate('+(-tilt)+'rad)'
    a.push(bx,y-drop,0,0,0,tilt)
    a.box(0,0,-.12,bw,bh,.22,'#54243f')
    for(const s of [-1,1])a.ball(s*bw*.455,0,.008,unit*.024,unit*.024,.07,colors[p.slot])
    a.pop()
    const walk=side*bw*(.33-.58*Math.min(1,u/.62))
    const hop=launch*(1-launch)*unit*1.25
    a.push(x+walk-side*launch*width*.29,y+bh/2+walk*(tilt-side*launch*launch*1.65)+hop,0,
      -.39*side,0,-side*launch*2*Math.PI,unit*.095)
    hero(a,p.slot,t,launch?0:.8,launch>0,false,false,false)
    a.pop()
  }
  a.render({eye:[0,0,8],target:[0,0,0]})
}

function medals(g:Game){
  const list=text(scene,'section','')
  for(const {name,title,detail} of awards(g)){
    const item=text(list,'div','')
    text(item,'small',title)
    text(item,'b',name)
    text(item,'span',detail)
  }
}
export function photo(a:Art,g:Game,id:string,restart:()=>void,leave:()=>void){
  scene.hidden=false
  layer('photo',g)
  redraw=()=>wakeup(a,g,5,true)
  redraw()
  text(scene,'h2','Sapne Ke Andar')
  const bar=text(scene,'footer','')
  text(bar,'strong',g.players.map(p=>p.name).join('  ·  '))
  if(g.host===id){
    const again=text(bar,'button','Play Again')
    again.id='retry';again.className='big primary';again.onclick=restart
  }else text(bar,'span','Waiting for the host')
  const menu=text(bar,'button','Main Menu')
  menu.id='leave';menu.className='big';menu.onclick=leave
}

export function finale(a:Art,g:Game,t:number,onSkip:()=>void){
  const b=g.boss!
  scene.hidden=false
  if(b.wake>=0){
    bedroom(a,t,1)
    a.render({eye:[-6,2,-13.6],target:[-4,-3.5,-21]})
    const loud=[...g.players].sort((p,q)=>q.noise-p.noise)[0]
    scene.className='scolding'
    scene.textContent='“Arre '+loud.name+', itna shor kyun? Let me sleep!”'
    return
  }
  if(skip.hidden){
    skip.hidden=false
    skip.textContent=g.solo?'Skip':'Skip for everyone'
    skip.onclick=onSkip
  }
  if(lastAge!==b.ending){lastAge=b.ending;lastTime=t}
  const age=b.ending+Math.min(.05,t-lastTime)
  if(age<clock.shrink){
    const u=age/clock.shrink,size=.13+.87*(1-u)**2
    bedroom(a,t)
    clockArena(a)
    a.push(0,Math.sin(Math.PI*u)*1.8,0,u*2*Math.PI,0,0,size)
    king(a,t,1-u)
    a.pop()
    a.render({eye:[0,1+size*5,3+size*10],target:[0,.35+size*2,0]})
  }else if(age<clock.credits){
    wakeup(a,g,age-clock.whistle)
  }else if(age<clock.awards){
    credits(a,g,age-clock.credits)
  }else{
    a.render(panic(a,g.players,age-clock.awards))
    if(layer('medals',g)){
      text(scene,'h2','The Dream Awards')
      medals(g)
    }
  }
}
