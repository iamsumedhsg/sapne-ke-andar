import { Art } from './art'

const tau = Math.PI * 2
const gold = '#f4ad55', light = '#fff1a4'
const flags = ['#ff647a','#fdb02e','#39e8d3','#fb66bb','#b889ff']
const stone = ['#7262ba','#3c7fad','#875baf','#b68360','#486a9c']
const tile = ['#bdabff','#8ad5ef','#dcb1f9','#f9c884','#b8bafb']

// A sagging strand of pennants and lamps. Local X is along the parapet.
function garland(a:Art,t:number,x:number,width:number,seed:number) {
  const height = (i:number) => 6.2 - 1.45*Math.sin(i*Math.PI/10)
  for (let i=0; i<10; ++i) {
    const dx = width/10, dy = height(i+1)-height(i)
    a.push(x+(i+.5)*dx,height(i)+dy/2,0,0,0,Math.atan2(dy,dx))
    a.box(0,0,0,Math.hypot(dx,dy)+.02,.04,.04,'#443065')
    if (i%2===0) {
      a.push(0,0,0,0,Math.sin(2.3*t+i+seed)*.29)
      const c = flags[(seed+i/2)%5]
      for (const dir of [-1,1]) {
        a.push(.095*dir,-.305,0,0,0,dir*.36)
        a.box(0,0,0,.31,.57,.048,c)
        a.pop()
      }
      a.box(0,-.075,0,.68,.13,.06,gold)
      a.pop()
    } else {
      a.box(0,-.09,0,.095,.2,.095,gold)
      a.ball(0,-.24,0,.25,.33,.25,light)
    }
    a.pop()
  }
  a.push(x+width*.5,height(5),0,0,0,Math.sin(t*1.7+seed)*.19)
  a.box(0,-.51,0,.024,1.02,.024,gold)
  a.star(0,-1.16,0,.35,'#ffcd52')
  a.pop()
}

function parapet(a:Art,t:number,stage:number,side:number,eye?:readonly number[]) {
  const base = stone[(stage-1)%5], trim = tile[(stage-1)%5]
  const angle = side*tau/4
  const sin = Math.sin(angle), cos = Math.cos(angle)
  if(eye && -sin*eye[0]-cos*eye[2]>13.2) return
  a.push(-14*sin,0,-14*cos,angle)
  for (const sign of [-1,1]) {
    const gap = side===0 ? 4 : 0, w = 14-gap, x = sign*(14-w/2)
    a.box(x,.15,0,w,.77,.49,base)
    a.box(x,.47,.025,w,.085,.54,gold)
    a.box(x,.57,0,w,.13,.61,trim)
    for (let j=gap+1;j<14;j+=2) {
      a.push(j*sign,.25,.25,0,0,Math.PI*.25)
      a.box(0,0,0,.245,.245,.06,trim)
      a.box(0,0,.04,.125,.125,.04,gold)
      a.pop()
    }
  }
  const posts = [-14,-5,5,14]
  for(let i=0;i<3;++i) {
    const x = posts[i]
    if (i!==1 || side!==0) garland(a,t,x,posts[i+1]-x,side*3+i)
    if (eye && Math.hypot(eye[0]-x*cos+14*sin,eye[2]+x*sin+14*cos)<1.1) continue
    a.box(x,.45,0,.79,.94,.79,base)
    a.box(x,.92,0,.86,.15,.86,trim)
    a.cyl(x,3.65,0,.139,5.5,'#573967',.093)
    a.cyl(x,1.15,0,.27,.31,gold,.16)
    a.cyl(x,6.19,0,.13,.38,gold,.33)
    a.ball(x,6.65,0,.54,.68,.54,light)
    a.cyl(x,7.06,0,.31,.34,gold,.015)
  }
  a.pop()
}

// Open chhatri on a floating tower. The front always faces the courtyard.
function tower(a:Art,index:number) {
  const base = index%2 ? '#574596' : '#3d498b'
  const trim = index%2 ? '#ae91d9' : '#9698dd'
  const roof = ['#b563bd','#4274ba','#8667cb','#468eaf'][index%4]
  a.cyl(0,-6,0,1.9,12,base,2.15)
  a.cyl(0,-.25,0,2.18,.45,trim,2.46)
  a.cyl(0,.045,0,2.47,.15,gold)
  for(let j=-2;j<=2;++j) {
    a.push(0,0,0,j*tau/8)
    a.box(0,-2.4,2.15,.57,1.72,.08,'#ffcd86')
    a.cyl(0,1.25,1.92,.215,2.52,trim,.145)
    a.pop()
  }
  a.cyl(0,2.56,0,2.15,.32,trim,2.68)
  a.cyl(0,2.86,0,2.68,.27,roof,2.26)
  a.ball(0,3.04,0,3.74,3.27,3.74,roof)
  a.cyl(0,4.44,0,1.09,1.18,roof,.09)
  a.ball(0,5.04,0,.56,.65,.56,gold)
  a.cyl(0,5.62,0,.12,1.02,gold,.01)
}

export function scenery(a:Art,t:number,stage:number,eye?:readonly number[]) {
  for (let i=0;i<4;++i) parapet(a,t,stage,i,eye)
  for (let i=0;i<11;++i) {
    const angle = (i+.47)*tau/11
    const d = 30+7*Math.cos(i*12.3)
    a.push(-d*Math.sin(angle),-2+1.8*Math.sin(i*5),-d*Math.cos(angle),angle,0,0,1.1+.33*Math.sin(i*2.4))
    tower(a,i)
    a.pop()
  }
  for (let i=0;i<17;++i) {
    const angle = i*tau/17
    const d = 25+4*Math.cos(8*i)
    a.push(-d*Math.sin(angle),-3.25+1.12*Math.sin(i*2.7+t*.18),-d*Math.cos(angle),angle)
    for (let k=-2;k<=2;++k) {
      const h = 4+2*Math.cos(i+k*5)
      a.ball(k*2.2,0,0,6.8,h,6,i%3 ? '#b3a9f8' : '#ceaff2')
    }
    a.pop()
  }
  // Backlit crescent, built from overlapping tapered beads.
  a.push(-16.4,9.3,-36,.41,-.16,-.48)
  for (let j=-12;j<=12;++j) {
    const ang = j*.176
    const r = .24+1.94*Math.cos(j*Math.PI/24)
    a.ball(-2.65*Math.cos(ang),2.65*Math.sin(ang),0,r,r,r,'#ffec9a')
  }
  a.pop()
  for (let i=0;i<90;++i) {
    const angle = 2.39996*i
    const r = .11+.17*(1+Math.sin(i*7.1+t*1.6))
    a.push(-40*Math.sin(angle),4+(i*17.7)%22,-40*Math.cos(angle),angle,-.18,i)
    a.star(0,0,0,r,i%4 ? '#f8eaff' : light)
    a.pop()
  }
}

