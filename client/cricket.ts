import type { Art } from './art'
import type { Game } from '../shared/game'
import { uncleFace } from './characters'
import { delivery } from '../shared/cricket'
import { tuning } from '../shared/difficulty'

const {sin,cos,PI}=Math
const gold='#ffbd3f', cream='#fff5dd', ink='#271e3c', red='#d72246', skin='#da7947'
const shirts=['#28debe','#fa555e','#1892fb','#feaf23','#f959c8','#8663ea','#ffea9b']
const faces=['#a85237','#e48a53','#80422f','#bb653e','#f9a56d']

function stadium(a:Art,t:number,phase:number){
  // Stepped octagonal stands. Leave the near section open when zoomed through it.
  for(let section=0;section<8;section++){
    const angle=section*PI/4,eye=a.camera.position
    if(-eye.x*sin(angle)-eye.z*cos(angle)>15)continue
    a.push(0,0,0,angle)
    for(let row=0;row<3;row++){
      const z=-16.72-row*1.34, y=.58+row*1.48, width=-z*.827
      a.box(0,y-2.7,z,width,5.4,1.39,'#463a79')
      a.box(0,y-.12,z+.73,width,.18,.12,row===0?gold:'#c27bff')
      for(let i=0;i<14;i++){
        const seed=section*43+row*19+i
        const x=((i+.5)/14-.5)*width
        const cheer=Math.max(0,1-Math.abs(phase-.81)*5)
        const hop=cheer*(.3+.27*sin(t*13+seed))+.07*sin(t*4+seed*1.7)
        const jersey=shirts[(seed*5+row)%shirts.length]
        a.box(x,y+.42+hop*.5,z,.84,.83+hop,.64,jersey)
        a.ball(x,y+1.1+hop,z,.75,.75,.74,faces[(seed*3+row)%faces.length])
        if(seed%3===0){
          a.push(x,y+.61+hop,z,0,0,.21*sin(seed+t*5))
          for(const s of [-1,1]){
            a.push(.45*s,0,0,0,0,-s*(1.16-.85*cheer))
            a.box(0,.33,0,.22,.88,.23,jersey)
            a.pop()
          }
          a.pop()
        }else if(seed%3===1)a.box(x,y+1.41+hop,z+.1,.79,.16,.92,jersey)
      }
    }
    a.box(0,5.67,-19.92,16.44,.27,.42,'#603965')
    if(section%2){
      a.cyl(0,6.23,-20.4,.22,8.42,'#474068')
      a.push(0,10,-20.4,0,.46)
      a.box(0,0,0,4.98,2.49,.36,ink)
      for(let x=-2;x<=2;x++)for(let y=-1;y<=1;y++){
        a.box(x*.93,y*.76,.22,.81,.64,.19,'#fffadd')
      }
      a.pop()
    }
    a.pop()
  }
}

function pitch(a:Art){
  for(let x=-14;x<14;x+=2)a.box(x+1,.012,0,2,.024,28,x%4?'#58b564':'#48a25f')
  a.box(0,.034,1.5,4.48,.02,14,'#d69c5b')
  a.box(0,.048,1.5,4.18,.014,13.82,'#ecc07f')
  for(const side of [-1,1]){
    const z=1.5+side*5.94
    a.box(0,.062,z,3.62,.01,.078,cream)
    a.box(0,.062,z-side*2.31,4.74,.01,.098,cream)
    for(const s of [-1,1])a.box(s*1.79,.062,z-side*1.02,.077,.01,3.03,cream)
    if(side===1)continue // Leave the bowler's end clear at the spawn.
    for(const x of [-.34,0,.34]){
      a.cyl(x,.96,z,.068,1.83,cream)
      a.cyl(x,1.44,z,.075,.33,red)
    }
    a.push(0,1.91,z,0,0,PI/2)
    for(const s of [-1,1])a.cyl(0,s*.175,0,.058,.34,gold)
    a.pop()
  }
}

function uncle(a:Art,phase:number){
  // The downswing crosses vertical at the moment of contact.
  const progress=Math.max(-1,Math.min(1,(phase-tuning.shotAt)*7.4))
  const swing=2.03*sin(progress*PI/2)*Math.min(1,(1-phase)*4,phase*4)
  const sway=.15*sin(swing), lean=.12*cos(swing)
  a.push(0,0,-3)
  a.ball(0,.061,.05,2.14,.024,1.58,'#8c614c')
  for(const s of [-1,1]){
    a.push(.39*s,.16,.12*s,0,0,s*.18)
    a.cyl(0,.48,0,.29,.97,red,.36)
    for(let j=0;j<4;j++)a.cyl(0,.14+.21*j,0,.311+.014*j,.034,'#ff9f87')
    for(let i=0;i<8;i++){
      a.push(0,.47,0,i*PI/4,-.07)
      a.box(0,0,.33,.033,.91,.018,'#ff9f87')
      a.pop()
    }
    a.ball(0,-.01,.13,.59,.27,.87,skin)
    a.pop()
  }
  a.ball(0,1,0,1.45,.72,1.05,red)
  a.ball(sway,1.53,.06,1.74,1.43,1.44,cream)
  a.ball(sway,2.03,.01,1.48,.85,1.08,cream)
  a.push(sway,2.83-lean,lean,.23*sin(swing),.11,-.07*sin(swing))
  uncleFace(a)
  a.pop()

  // Both hands follow the handle. Arms span shoulder to grip.
  const grip=.34+.66*sin(swing), height=1.96+.33*(1-cos(swing))
  for(const s of [-1,1]){
    const x=s*.7+sway, dx=grip-s*.145*sin(swing)-x
    const dy=height+s*.145*cos(swing)-2.06, dz=1.03
    const length=Math.hypot(dx,dy,dz)
    a.push(x,2.06,0,Math.atan2(dx,dz),Math.acos(dy/length))
    a.ball(0,length/2,0,.38,length+.3,.39,skin)
    a.pop()
  }
  a.push(grip,height,1.03,0,-.26,swing)
  a.cyl(0,-.04,0,.097,1.13,ink)
  for(const s of [-1,1])a.ball(0,s*.145,0,.38,.31,.39,cream)
  a.box(0,-1.21,0,.48,1.54,.215,'#ffda8d')
  a.box(0,-1.27,-.08,.18,1.33,.18,'#d39053')
  a.box(0,-.79,.113,.42,.53,.022,'#2264b8')
  a.star(0,-.78,.134,.173,gold)
  a.box(0,-1.94,0,.5,.11,.23,red)
  a.pop()
  a.pop()
}

function ball(a:Art,phase:number){
  const u=(phase-tuning.shotAt)/.3, approach=phase/tuning.shotAt
  if(u>1)return
  const bounce=(approach-.72)/.28
  const x=.34+Math.max(0,u)*11
  const z=u<0?8-approach*9.64:-1.64+18*u
  let y=.89+u*(22-18*u)
  if(u<0)y=.235+(bounce<0?-bounce*(1.2+.15*bounce):bounce*(1.1-.445*bounce))
  a.push(x,y,z,0,phase*33,phase*13)
  a.ball(0,0,0,.35,.35,.35,red)
  a.ring(0,0,0,.171,.014,cream)
  a.pop()
  if(u>0)for(let i=0;i<5;i++){
    const k=Math.max(0,u-.014*(i+1))
    a.star(.34+k*11,.89+k*(22-18*k),-1.64+18*k,.13-i*.021,gold)
  }
}

export function cricket(a:Art,g:Game,t:number){
  const phase=delivery(g)
  stadium(a,t,phase)
  pitch(a)
  uncle(a,phase)
  if(g.event.mode==='active')ball(a,phase)
}
