import type { Art } from './art'

const gold='#ffb72f', light='#fff6b5', crimson='#e83355', steel='#30315b', teal='#029596'
const fire='#ff2c34', cherry='#8e2148', sky='#66e8f5'

function tracks(a:Art,t:number) {
  for (let i=0;i<32;i++) a.box((i-15.5)*.875,.046,0,.38,.085,2.68,'#853e59')
  for (const s of [-1,1]) {
    a.box(0,.12,s,28,.1,.153,steel)
    a.box(0,.178,s,28,.035,.19,'#a5b1d2')
  }
  signal(a,t,10)
}
export function signal(a:Art,t:number,x:number){
  a.push(x,0,-3.5)
  a.cyl(0,.13,0,.82,.26,steel)
  a.cyl(0,.27,0,.78,.09,gold)
  a.cyl(0,.47,0,.47,.34,cherry,.34)
  a.cyl(0,.65,0,.38,.1,gold)
  a.push(0,.72,0,0,0,-.53)
  a.cyl(0,.54,0,.1,1.2,gold)
  a.ball(0,1.23,0,.59,.59,.59,fire)
  a.ball(-.08,1.38,.2,.116,.092,.094,light)
  a.pop()
  a.cyl(-.42,1.3,-.32,.098,2.15,steel)
  for(const s of [-1,1]) {
    a.push(-.42,2.4,-.32,0,0,s*.77)
    a.box(0,0,0,1.68,.26,.17,gold)
    a.box(0,0,0,1.45,.205,.2,fire)
    a.pop()
  }
  a.ball(-.42,2.4,-.32,.66,.66,.51,steel)
  a.ball(-.42,2.4,-.32,.48,.48,.66,Math.sin(t*10)>0 ? '#ffdd5d' : fire)
  a.push(0,.065,0,0,Math.PI/2)
  a.ring(0,0,0,1.01+.08*Math.cos(t*6),.06,light)
  a.pop()
  a.pop()
}

function wheels(a:Art,x:number,s:number) {
  const angle=-x/.48
  const pinX=.205*Math.cos(angle), pinY=.205*Math.sin(angle)
  for (const at of [-1.1,0,1.1]) {
    a.push(at,.67,s*1.02,0,0,angle)
    a.push(0,0,0,0,Math.PI/2)
    a.cyl(0,0,0,.48,.26,steel)
    a.cyl(0,s*.142,0,.37,.065,crimson)
    a.pop()
    a.ring(0,0,s*.174,.37,.031,gold)
    for (let i=0;i<3;i++) {
      a.push(0,0,0,0,0,i*Math.PI/3)
      a.box(0,0,s*.182,.69,.055,.035,gold)
      a.pop()
    }
    a.ball(0,0,s*.2,.23,.23,.08,light)
    a.pop()
    a.ball(at+pinX,.67+pinY,s*1.295,.14,.14,.07,gold)
  }
  a.box(pinX,.67+pinY,s*1.27,2.36,.12,.053,'#bbc7e6')
}

export function train(a:Art,x:number,t:number,active:boolean) {
  tracks(a,t)
  if (!active) return
  a.push(x,0,0)
  a.ball(0,.074,0,4,.06,2.44,'#514179')
  a.box(0,.84,0,3.79,.36,1.84,steel)
  a.box(0,1.13,0,3.94,.22,2.28,cherry)
  a.box(0,1.24,0,3.95,.055,2.32,gold)
  for (const s of [-1,1]) wheels(a,x,s)

  // Cab and brass-trimmed windows.
  a.push(0,.025*Math.sin(x*4),0)
  a.box(-1.09,2,0,1.46,1.6,1.97,teal)
  a.box(-1.09,2.84,0,1.83,.16,2.44,gold)
  a.box(-1.09,2.94,0,1.86,.14,2.46,crimson)
  a.box(-1.09,2.01,0,1.51,.075,2.02,gold)
  for (const s of [-1,1]) {
    a.box(-1.1,2.39,.99*s,1.03,.69,.06,gold)
    a.box(-1.1,2.39,1.03*s,.9,.56,.04,steel)
    a.box(-1.1,2.39,1.055*s,.74,.44,.04,sky)
    a.box(-1.1,2.39,1.09*s,.06,.48,.04,gold)
    a.star(-1.1,1.63,s,.32,gold)
    a.box(-1.83,2.35,s*.44,.06,.57,.65,gold)
    a.box(-1.87,2.35,s*.44,.06,.45,.55,sky)
    a.ball(1.87,1.4,.86*s,.25,.37,.37,gold)
    a.ball(1.95,1.4,.86*s,.16,.26,.26,light)
  }
  // Boiler along +X with a smiling smokebox door.
  a.push(0,1.82,0,0,0,-Math.PI/2)
  a.cyl(0,.62,0,.73,2.02,crimson)
  for (const p of [-.28,.34,1.46]) a.cyl(0,p,0,.77,.105,gold)
  a.cyl(0,1.66,0,.7,.22,steel)
  a.cyl(0,1.79,0,.57,.08,gold)
  for (const s of [-1,1]) {
    a.ball(-.08,1.83,.21*s,.29,.08,.16,steel)
    a.ball(-.14,1.88,.21*s,.07,.03,.07,light)
  }
  a.ball(.21,1.85,0,.21,.05,.37,cherry)
  a.pop()
  a.cyl(1.05,2.57,0,.24,.45,steel)
  a.cyl(1.05,2.83,0,.24,.29,steel,.39)
  a.cyl(1.05,3,0,.41,.105,gold)
  a.cyl(1.05,3.055,0,.31,.02,steel)
  a.ball(.01,2.52,0,.46,.57,.46,gold)
  a.pop()
  for (let i=0;i<7;++i) {
    const k=(t*1.42+i/7)%1
    const r=(.38+1.2*k)*Math.min(1,(1-k)*3.5)
    a.ball(1.05-k*k*3.1,3.12+2.7*k,.18*Math.sin(k*15),r,r*.9,r,i%2?'#f9eaff':'#d8d1ff')
  }
  a.pop()
}
