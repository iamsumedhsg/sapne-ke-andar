import type { Art } from './art'
import { distance, type Game, type Point } from '../shared/game'
import { rules } from '../shared/difficulty'
import { aunties, shoes as shoePos, groom as groomPos } from '../shared/wedding'

const gold='#ffbd36', saffron='#fa6a13', rose='#e52357', crimson='#9d144d'
const cream='#fff1c9', ink='#331c38', jade='#079184'
const {PI,sin,cos}=Math

function mandap(a:Art,t:number){
  a.box(0,.02,0,5,.04,26,crimson)
  a.box(0,.044,0,4.8,.02,26,gold)
  a.box(0,.058,0,4.63,.02,26,rose)
  for(const s of [-1,1]){
    a.box(s*1.67,.07,0,.047,.01,26,gold)
    for(let z=-12;z<=12;z++){
      a.push(s*2,.072,z,PI/4)
      a.box(0,0,0,.34,.01,.34,gold)
      a.box(0,.008,0,.21,.01,.21,crimson)
      a.pop()
    }
    for(const z of [-11.42,-13.58]){
      a.cyl(s*4,3.4,z,.27,6.8,crimson)
      for(const y of [.25,6.53])a.cyl(s*4,y,z,.56,.46,gold)
      for(const y of [.64,2.8,5.97])a.cyl(s*4,y,z,.35,.18,gold)
      a.ball(s*4,7.17,z,.64,.82,.64,gold)
    }
    // Gathered silk drapes and strings of marigolds.
    for(let i=-2;i<=2;i++){
      const color=i%2?rose:'#f64a74'
      a.push(s*4,2.81,-11.45+i*.065,0,0,i*.128)
      a.cyl(0,1.88,0,.15,3.81,color,.32)
      a.cyl(0,-1.37,0,.27,2.77,color,.15)
      a.pop()
    }
    a.cyl(s*4,2.81,-11.45,.42,.32,gold)
    for(let i=0;i<16;i++){
      const y=6.44-i*.26
      a.ball(s*(3.16+.84*sin((6.44-y)*.43)),y,-10.99,.31,.32,.3,i%3?gold:saffron)
    }
  }
  a.box(0,6.92,-12.5,9.96,.38,3.44,crimson)
  a.box(0,6.73,-12.5,10.02,.14,3.49,gold)
  for(let i=0;i<=48;i++){
    const x=(i-24)*.2, drop=.86*Math.sin(i*PI/24)**2
    a.box(x,6.67-drop/2,-10.78,.21,drop+.15,.17,i%2?rose:'#ff5468')
    a.ball(x,6.58-drop,-10.63,.29,.31,.28,i%4<2?gold:saffron)
    if(i%6===0){
      a.push(x,6.53-drop,-10.63,0,0,.13*sin(t*2+i))
      a.cyl(0,-.32,0,.026,.64,gold)
      a.cyl(0,-.72,0,.16,.26,gold,.065)
      a.ball(0,-.9,0,.15,.18,.15,cream)
      a.pop()
    }
  }
  for(let i=0;i<48;i++){
    const k=(i*.637+t*.19)%1
    a.push((i*3.3)%15-7.5+sin(i+k*7),6.4*(1-k),(i*7.7)%24-12,i+t,8*k,i)
    a.box(0,0,0,.14,.035,.21,i%2?gold:rose)
    a.pop()
  }
}

function shoes(a:Art,t:number){
  a.push(shoePos.x,.14,shoePos.z)
  a.cyl(0,.02,0,1.24,.18,gold)
  a.cyl(0,.16,0,1.15,.16,jade)
  a.push(0,.52+.09*sin(t*3),0,.28*sin(t*2))
  for(const s of [-1,1]){
    a.push(s*.41,0,0,s*.26)
    a.ball(0,-.08,0,.73,.21,1.56,gold)
    a.ball(0,0,0,.69,.39,1.52,rose)
    a.ball(0,.13,-.29,.49,.18,.72,gold)
    a.ball(0,.16,-.29,.4,.14,.63,ink)
    a.star(0,.16,.4,.15,cream)
    for(let i=0;i<=9;i++){
      const angle=i*.33, size=.3-i*.02
      a.ball(0,.27-.25*cos(angle),.62+.25*sin(angle),size,size,size,i<6?rose:gold)
    }
    a.pop()
  }
  a.pop()
  a.pop()
}

function aunty(a:Art,t:number,index:number){
  const sari=index?jade:'#8f34c3', border=index?'#18486f':rose
  const skin=index?'#bd643a':'#dc854f'
  a.cyl(0,.62,0,.58,1.14,sari,.42)
  a.cyl(0,.18,0,.58,.18,border,.56)
  a.cyl(0,.28,0,.56,.052,gold)
  for(let i=-2;i<=2;i++)a.box(i*.106,.66,.46,.065,1,.049,border)
  a.ball(0,1.27,0,1.04,.81,.84,border)
  a.push(0,1.28,.32,0,0,.84)
  a.box(0,0,0,.44,1.21,.21,sari)
  a.box(.19,0,.12,.056,1.23,.034,gold)
  a.pop()
  a.box(-.46,1.07,-.29,.31,1.18,.26,sari)
  for(const s of [-1,1]){
    a.push(s*.48,1.5,0,0,s===1?-.34:-.11,s*.46)
    a.ball(0,-.17,0,.38,.54,.37,border)
    a.cyl(0,-.38,0,.153,.11,gold)
    a.push(0,-.4,0,0,s===1?-2.14+.25*sin(t*8):-1.21,s===1?.13:1.1)
    a.cyl(0,-.24,0,.127,.52,skin)
    for(const y of [-.37,-.44])a.cyl(0,y,0,.149,.05,gold)
    a.ball(0,-.56,0,.3,.37,.28,skin)
    if(s===1)a.cyl(0,-.77,0,.064,.32,skin)
    a.pop()
    a.pop()
  }
  a.push(0,2+.04*sin(6*t),0,.2*sin(t*3),.14,.09*cos(t*5))
  a.ball(0,.15,-.08,1.37,1.29,1.28,ink)
  a.ball(0,.6,-.48,.81,.75,.75,ink)
  for(let j=0;j<10;j++)a.ball(.44*sin(j*PI/5),.57+.21*cos(j*PI/5),-.46+.38*cos(j*PI/5),.18,.18,.18,cream)
  a.ball(0,0,.12,1.28,1.15,1.09,skin)
  for(const s of [-1,1]){
    a.ball(s*.62,0,.08,.24,.32,.24,skin)
    a.ring(s*.69,-.21,.15,.14,.036,gold)
    a.ball(s*.69,-.39,.15,.11,.14,.11,gold)
    a.push(s*.248,.031,.615,s*.32,0,-s*.16)
    a.ball(0,0,0,.114,.17,.067,ink)
    a.ball(-.026,.04,.028,.044,.049,.031,cream)
    a.ball(0,.166,0,.27,.066,.049,ink)
    if(index)a.ring(0,0,.08,.21,.031,gold)
    a.pop()
  }
  if(index)a.box(0,.03,.75,.16,.029,.035,gold)
  a.ball(0,.22,.64,.119,.119,.07,rose)
  a.ball(0,-.085,.65,.222,.17,.16,skin)
  a.ball(0,-.27,.61,.26,.143+.08*sin(t*14),.064,crimson)
  a.pop()
}

function groom(a:Art,t:number){
  a.push(groomPos.x,0,groomPos.z,-1.14)
  for(const s of [-1,1]){
    a.cyl(s*.21,.4,0,.16,.8,cream)
    a.cyl(s*.49,1.22,0,.15,.77,cream)
    a.cyl(s*.49,.89,0,.16,.1,gold)
    a.ball(s*.49,.76,0,.31,.32,.31,'#cf7649')
    a.ball(s*.21,.1,.04,.31,.2,.48,'#cf7649')
  }
  a.cyl(0,1.13,0,.54,1.17,cream,.38)
  a.cyl(0,.62,0,.55,.1,gold)
  a.box(-.31,1.17,.41,.23,1.45,.12,crimson)
  for(let i=-9;i<=9;i++)a.ball(i*.04,1.08+i*i*.007,.52-.002*i*i,.14,.16,.14,i%3?rose:gold)
  a.push(0,2.08+.043*sin(t*3),0,.22*sin(t*2))
  a.ball(0,0,0,1.22,1.22,1.19,'#cf7649')
  for(const s of [-1,1]){
    a.ball(s*.22,.02,.552,.122,.169,.076,ink)
    a.push(s*.143,-.209,.57,0,0,s*.29)
    a.ball(0,0,0,.36,.094,.11,ink)
    a.pop()
    a.push(0,.44,0,0,0,s*.21)
    a.ball(0,0,0,1.44,.71,1.33,s===1?rose:crimson)
    a.pop()
  }
  a.ball(0,-.077,.62,.219,.188,.161,'#d8834e')
  a.push(.19,.87,.47,0,0,-.44)
  a.ball(0,0,0,.23,.78,.14,cream)
  a.pop()
  a.star(0,.46,.69,.235,gold)
  a.pop()
  a.pop()
}

function facing(g:Game,q:Point){
  let yaw=0,nearest=Infinity
  for(const p of g.players){
    const d=distance(q,p)
    if(!p.down&&d<nearest){nearest=d;yaw=Math.atan2(p.x-q.x,p.z-q.z)}
  }
  return yaw
}

export function wedding(a:Art,g:Game,t:number){
  mandap(a,t)
  if(!g.job.step)shoes(a,t)
  if(rules(g).twists)groom(a,t)
  if(g.event.mode==='warning'||g.event.mode==='active'){
    for(const [i,q] of aunties(g).entries()){
      a.push(q.x,0,q.z,facing(g,q))
      aunty(a,t+i,i)
      a.pop()
    }
  }
}
