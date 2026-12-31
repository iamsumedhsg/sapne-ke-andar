import type { Art } from './art'
import type { Game } from '../shared/game'

const gold='#ffbd32', light='#fff09f', mint='#44ffdd', ink='#282045'
const red='#f53361', teal='#058595', tau=Math.PI*2

function net(a:Art,t:number) {
  a.push(-10,.115,-3.5,0,-Math.PI/2)
  for(let j=-4;j<=4;++j) {
    const d=j*.46, len=2*Math.sqrt(2.25*2.25-d*d)
    a.box(d,0,0,.056,len,.05,mint)
    a.box(0,d,0,len,.056,.05,mint)
  }
  a.ring(0,0,0,2.25,.12,teal)
  a.ring(0,0,.088,2.25,.052,light)
  for(let j=0;j<10;++j) {
    const ang=j*tau/10
    a.ball(2.25*Math.cos(ang),2.25*Math.sin(ang),.17+.12*Math.cos(3*t+j),.24,.24,.24,gold)
  }
  a.pop()
}

function mosquito(a:Art,g:Game,t:number) {
  net(a,t)
  const {x,z}=g.event
  let yaw=0,nearest=Infinity
  for (const p of g.players) {
    const d=Math.hypot(x-p.x,z-p.z)
    if (!p.down && d<nearest) {
      nearest=d
      yaw=Math.atan2(p.x-x,p.z-z)
    }
  }
  a.ball(x,.08,z,1.8,.04,1.56,'#685587')
  a.push(x,1.66+.16*Math.sin(6*t),z,yaw,.07*Math.cos(6*t))
  a.ball(0,0,-.22,1.28,1.23,1.74,ink)
  a.ball(0,0,-.52,1.31,1.26,.73,gold)
  a.ball(0,-.08,-1.02,.92,.93,.88,ink)
  a.ball(0,-.13,-1.41,.52,.54,.61,red)
  a.ball(0,.17,.59,1.37,1.36,1.28,'#5f3c8c')
  a.push(0,-.05,1.08,0,1.87)
  a.cyl(0,.52,0,.128,1.06,ink,.016)
  a.ball(0,1.04,0,.109,.13,.109,red)
  a.pop()
  for(const s of [-1,1]) {
    a.ball(.372*s,.24,1,.668,.73,.53,'#fff8e9')
    a.ball(.31*s,.21,1.21,.38,.48,.24,red)
    a.ball(.28*s,.21,1.314,.18,.31,.14,ink)
    a.ball(.25*s,.29,1.378,.085,.1,.063,light)
    a.push(.332*s,.57,1.22,0,0,s*.44)
    a.box(0,0,0,.78,.16,.14,ink)
    a.pop()
    a.push(.24*s,.69,.49,0,0,-s*.59)
    a.cyl(0,.29,0,.048,.62,ink)
    a.ball(0,.62,0,.17,.17,.17,gold)
    a.pop()
    a.push(.41*s,.38,-.22,s*.47,0,s*(.61+.5*Math.sin(39*t)))
    a.ball(1.03*s,0,0,2.16,.17,1.02,'#81ddff')
    a.ball(1.08*s,.064,0,1.86,.116,.81,'#dafbff')
    a.pop()
    for(let i=0;i<3;++i) {
      const offset=Math.sin(8*t+i)*.21
      a.push(.49*s,-.13,.25-i*.48,0,offset,.99*s)
      a.cyl(0,-.29,0,.053,.62,ink)
      a.push(0,-.61,0,0,0,-1.29*s)
      a.cyl(0,-.27,0,.046,.59,ink)
      a.ball(0,-.56,0,.15,.15,.15,gold)
      a.pop()
      a.pop()
    }
  }
  a.pop()
}

function shelter(a:Art,x:number,t:number) {
  a.push(x,0,9,0,-Math.PI/2)
  a.ring(0,0,.09,2.6,.078,mint)
  a.ring(0,0,.09,2.43,.044,light)
  for(let i=0;i<3;i++) {
    const h=(t+i)%3
    a.ring(0,0,h,2.6*Math.sqrt(1-h*h/9.61),.027,mint)
  }
  for(let i=0;i<12;i++) {
    const angle=i*tau/12
    const h=(i*.82+t*.65)%2.8
    const r=2.53*Math.sqrt(1-h*h/9.61)
    a.ball(Math.sin(angle)*r,Math.cos(angle)*r,h,.13,.17,.19,mint)
  }
  a.pop()
}

function aunty(a:Art,t:number) {
  shelter(a,-7,t)
  shelter(a,7,t)
  const hair='#321a46',skin='#d88562'
  a.push(-7.5,4.6+.33*Math.cos(t*2),-7,.53*Math.sin(t*1.5),.31,.058*Math.sin(t*4))
  a.ball(0,2.27,-.63,2.06,2.16,2.02,hair)
  a.ball(0,2.02,-.53,2.24,.44,2.18,gold)
  a.ball(0,.53,-.34,4.25,4.27,3.49,hair)
  a.ball(0,.04,.2,3.97,4.13,3.6,skin)
  a.ball(0,.82,1.923,.26,.32,.21,red)
  a.ball(0,-.29,2.01,.53,.47,.46,'#bd634c')
  a.ball(-.18,-.42,2.17,.15,.15,.13,gold)
  const talk=.4+.28*Math.sin(t*13)
  a.ball(0,-.989,1.79,1.15,talk+.2,.19,'#c4285e')
  a.ball(0,-.989,1.87,.92,talk,.13,ink)
  for(const s of [-1,1]) {
    a.push(1.13*s,1.49,.96,0,0,-s*.59)
    a.ball(0,0,0,2.45,1.32,1.36,hair)
    a.pop()
    a.ball(1.92*s,-.28,.15,.69,.99,.44,skin)
    a.ring(2.05*s,-.95,.25,.34,.091,gold)
    a.star(2.05*s,-1.36,.27,.26,light)
    a.ball(.785*s,.04,1.844,1.08,.71,.39,'#fff8f1')
    const look=.74*s+.17*Math.sin(t*3)
    a.ball(look,.009,2.03,.49,.55,.12,ink)
    a.ball(look-.08,.118,2.084,.135,.135,.08,light)
    a.ring(.75*s,.009,2.11,.69,.065,gold)
    a.push(.77*s,.74,1.86,0,0,.32*s)
    a.ball(0,0,0,1.05,.19,.21,hair)
    a.pop()
  }
  a.pop()
}

function cactus(a:Art,x:number,z:number,h:number) {
  const jade='#2baa6d'
  a.push(x,0,z,0,0,0,h)
  a.cyl(0,.89,0,.66,1.78,'#c06842',1.02)
  a.cyl(0,1.72,0,1.14,.39,'#ffac5e')
  a.cyl(0,2.56,0,.53,1.78,jade)
  a.ball(0,3.39,0,1.07,1.15,1.07,jade)
  for(const s of [-1,1]) {
    a.ball(.61*s,2.55,0,1.1,.49,.51,jade)
    a.ball(.94*s,2.89+s*.1,0,.48,1.05+s*.26,.49,jade)
    a.ball(.21*s,3.36,.51,.13,.19,.11,ink)
    a.ball(.36*s,3.19,.398,.22,.09,.098,'#ff877d')
  }
  a.star(-.25,3.91,.28,.29,red)
  a.pop()
}

function fan(a:Art,t:number,progress:number) {
  for(const [x,z,h] of [[12,-11,.93],[-12,11,.94],[-12,-2,.68],[12,3,.73],[-4,-12,.6],[6,12,.73]]) cactus(a,x,z,h)
  a.push(0,0,-6)
  a.cyl(0,.14,0,1.23,.28,teal,.91)
  a.cyl(0,.32,0,.81,.095,gold)
  a.cyl(0,1.36,0,.19,2.21,teal)
  a.ball(0,2.55,0,1.14,1.14,1.59,teal)
  a.ring(0,2.55,.27,1.95,.145,teal)
  a.ring(0,2.55,.69,1.91,.065,gold)
  a.ring(0,2.55,.82,1.32,.04,teal)
  for(let i=0;i<12;i++) {
    a.push(0,2.55,.79,0,0,i*tau/12)
    a.box(0,1.01,0,.055,1.81,.064,teal)
    a.pop()
  }
  // Progress drives blade travel so rotation stays continuous as players join.
  for(let i=0;i<4;i++) {
    a.push(0,2.55,.38,0,0,t*.61+progress*progress*44+i*tau/4)
    a.ball(.18,1.04,0,.95,1.47,.19,'#87f5ee')
    a.pop()
  }
  a.ball(0,2.55,.84,.97,.97,.46,gold)
  a.star(0,2.55,1.1,.31,light)
  a.push(0,2.55,1.19,0,0,progress*15)
  a.box(0,-.47,0,.15,1.08,.13,ink)
  a.ball(0,-.99,.21,.41,.41,.59,red)
  a.pop()
  a.pop()
}

function anchors(a:Art,t:number) {
  for(const x of [-4,4]) for(const z of [4,-6]) {
    a.push(x,0,z)
    a.cyl(0,.15,0,.82,.3,ink,.72)
    a.cyl(0,.34,0,.71,.09,gold)
    a.cyl(0,.86,0,.28,1.07,teal)
    a.cyl(0,1.39,0,.47,.24,gold)
    a.ball(0,1.54,0,.69,.32,.69,mint)
    a.ring(0,1.96,0,.53,.129,gold)
    a.push(0,.072,0,0,Math.PI/2)
    a.ring(0,0,0,1.12+.16*Math.cos(4*t),.046,mint)
    a.pop()
    a.pop()
  }
  for(let i=0;i<30;++i) {
    const x=(i*5.87+t*(11+i%3))%32-16
    const z=(i*8.17)%27-13.5
    const y=.45+(i*.764)%3.18
    a.ball(x,y,z,2.1+i%2,.053,.055,'#bdeeff')
    if(i%3===0) {
      for(const s of [-1,1]) {
        a.push(x+.86,y+.15*s,z,0,0,-s*.61)
        a.box(0,0,0,.51,.067,.067,light)
        a.pop()
      }
    }
  }
}

export function hazards(a:Art,g:Game,t:number) {
  if(g.event.mode!=='warning' && g.event.mode!=='active') return
  switch(g.stage) {
    case 2: mosquito(a,g,t); break
    case 3: aunty(a,t); break
    case 4: fan(a,t,g.event.progress); break
    case 5: anchors(a,t); break
  }
}
