import type { Art } from './art'
import type { Game } from '../shared/game'
import { tuning } from '../shared/difficulty'

const {PI,sin,cos}=Math
const steel='#605779', silver='#c1d8eb', gold='#ffb433', cream='#fff0bc'
const red='#ea3440', leaf='#41af43', teal='#168a92', wood='#87383a'

function crock(a:Art,utensils:boolean){
  const glaze=utensils?teal:'#bd3d53'
  a.cyl(0,2.12,0,2.1,4.94,cream,2.33)
  a.cyl(0,4.86,0,2.33,.54,glaze,1.86)
  a.cyl(0,5.27,0,1.94,.33,gold)
  a.cyl(0,5.45,0,1.74,.04,wood)
  for(const y of [.53,3.71])a.cyl(0,y,0,2.17+.05*y,.17,glaze)
  for(let j=0;j<12;j++){
    a.push(0,2.16,0,j*PI/6)
    a.push(0,0,2.21,0,0,PI/4)
    a.box(0,0,0,.81,.81,.17,glaze)
    a.box(0,0,.1,.52,.52,.13,gold)
    a.pop()
    a.pop()
  }
  if(!utensils){
    a.cyl(0,5.62,0,2.11,.37,glaze,1.89)
    a.ball(0,5.8,0,3.75,.91,3.75,glaze)
    a.ball(0,6.43,0,.89,.85,.89,gold)
    return
  }
  a.push(-.55,4.84,0,.2,0,.35)
  a.cyl(0,2.21,0,.21,4.74,silver)
  a.ball(0,5.3,0,2.24,2.95,.72,silver)
  a.ball(0,5.3,.155,1.94,2.58,.45,steel)
  a.pop()
  a.push(.77,4.84,0,-.33,0,-.32)
  a.cyl(0,2,0,.187,4.4,wood)
  a.box(0,4.85,0,1.73,2.76,.28,'#bb6034')
  for(let i=-1;i<=1;i++)a.box(i*.44,5.11,0,.19,1.75,.31,wood)
  a.pop()
}

function produce(a:Art){
  a.ball(0,1.63,0,4.94,4.05,4.74,red)
  a.ball(-.99,2.53,1.78,.76,.36,.34,'#ffac77')
  for(let j=0;j<7;j++){
    a.push(0,3.55,0,j*PI*2/7,.23)
    a.ball(0,0,.61,.55,.23,1.61,leaf)
    a.pop()
  }
  a.cyl(0,3.87,0,.18,.68,leaf,.1)
  // A curved green chilli with a golden stem.
  for(let j=0;j<15;j++){
    const r=1.63-j*.094
    a.ball(j*.51-1.4,.55+.47*cos(j*.4),2.34+.86*sin(j*.29),r+.4,r,r,'#399e3d')
  }
  a.push(-2.67,1.22,2.33,0,0,1.11)
  a.cyl(0,0,0,.24,1.66,gold,.11)
  a.pop()
}

function worktop(a:Art){
  a.box(0,-.78,0,41,1.49,41,'#94424f')
  for(let i=0;i<14;i++){
    const z=2*i-13
    a.box(0,.012,z,28,.024,1.98,i%2?'#d18850':'#e59958')
    for(let j=0;j<6;j++){
      const x=(i*7.44+j*4.71)%24-12
      a.box(x,.027,z+(j-2.5)*.31,1.4+(i+j)%3,.006,.034,'#bf7346')
    }
  }
  for(let i=0;i<4;i++){
    const angle=i*PI/2, eye=a.camera.position
    if(-eye.x*sin(angle)-eye.z*cos(angle)>13.3)continue
    a.push(0,0,0,angle)
    a.push(i%2?-8:9,0,-17.4)
    crock(a,i%2===0)
    a.pop()
    a.push(i%2?8:-9,0,-18)
    produce(a)
    a.pop()
    a.pop()
  }
}

function pot(a:Art,x:number,t:number,hot:boolean){
  a.push(x,0,0)
  a.cyl(0,-.29,0,4.21,.7,steel,4.34)
  a.cyl(0,.073,0,4.14,.054,hot?'#e84b13':'#46afb2')
  a.push(0,.12,0,0,-PI/2)
  a.ring(0,0,0,4.22,.137,silver)
  a.ring(0,0,0,4.04,.064,steel)
  a.pop()
  for(const s of [-1,1]){
    a.push(0,.118,s*4.45,0,-PI/2)
    a.ring(0,0,0,.62,.137,steel)
    a.pop()
    a.box(0,.143,s*5.01,1.35,.29,.37,wood)
  }
  // Peas, paneer and coriander drift on the surface.
  for(let i=0;i<15;i++){
    const theta=i*2.4+(hot?.23*t:0), radius=1+(i*1.26)%2.69
    a.push(sin(theta)*radius,.14,cos(theta)*radius,theta,i%3===2?PI/2:0)
    if(i%3===0)a.box(0,0,0,.47,.19,.48,cream)
    else if(i%3===1)a.ball(0,0,0,.3,.31,.3,leaf)
    else a.star(0,0,0,.39,leaf)
    a.pop()
  }
  if(hot){
    for(let i=0;i<24;i++){
      const f=(t*1.36+i*.618)%1, r=.49*sin(f*PI)
      if(r<.015)continue
      const px=(i*3.63)%6.4-3.2,pz=(i*1.765)%4.01-2
      a.ball(px,.11+r*.17,pz,r,r*1.13,r,i%2?gold:'#ff8320')
      a.ball(px-r*.19,.12+r*.61,pz+r*.14,r*.23,r*.19,r*.18,cream)
    }
    for(let i=0;i<11;i++){
      const f=(i*.29+t*.46)%1, r=.43*sin(f*PI)
      if(r<.01)continue
      a.ball((i%2?1:-1)*(3.21+.31*sin(f*5)),.21+3.34*f,1.51*sin(i*4),r,r*1.47,r,'#ffe6b7')
    }
  }
  a.pop()
}

function belan(a:Art,z:number){
  a.push(0,.56,z,0,z/.55)
  a.push(0,0,0,0,0,-PI/2)
  a.cyl(0,0,0,.55,27.6,'#b95928')
  for(const s of [-1,1]){
    a.cyl(0,s*14.03,0,s===1?.55:.24,.49,wood,s===1?.24:.55)
    a.cyl(0,s*14.9,0,.224,1.45,wood)
    a.ball(0,s*15.67,0,.68,.62,.68,gold)
    for(const y of [4.5,9.2,13.4]){
      a.cyl(0,s*y,0,.56,.44,wood)
      a.cyl(0,s*y,0,.568,.22,gold)
    }
  }
  for(let i=0;i<10;i++){
    a.push(0,0,0,i*PI/5)
    for(let j=-2;j<=2;j++){
      a.box(0,4.57*j+sin(i+j),.549,.047,1.58+.4*cos(i),.014,'#e99342')
    }
    a.star(0,0,.554,.171,gold)
    a.pop()
  }
  a.pop()
  a.pop()
}

export function kitchen(a:Art,g:Game,t:number){
  const hot=g.event.mode!=='clear'
  worktop(a)
  if(hot)a.box(0,.047,0,28,.03,2*tuning.boilingHalfWidth,'#ff6324')
  for(const x of [-9,0,9])pot(a,x,t+x+9,hot)
  if(hot){
    for(const s of [-1,1]){
      a.box(0,.244,s*tuning.boilingHalfWidth,28,.033,.13,'#ff4c35')
      for(let i=-14;i<14;i++){
        a.push(i+.5,.268,s*tuning.boilingHalfWidth,.38)
        a.box(0,0,0,.57,.029,.17,sin(t*5+i)>.3?cream:gold)
        a.pop()
      }
    }
  }
  if(g.event.mode==='warning'||g.event.mode==='active')belan(a,g.event.z)
}
