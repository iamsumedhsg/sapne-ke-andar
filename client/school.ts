import type { Art } from './art'

const chalk='#fffde8', scarlet='#ff1b43', gold='#ffbf26', pencil='#514199'
const ink='#201735', denim='#384778', shirt='#84cde9', skin='#c8764a', hair='#493453'

function board(a:Art,x:number) {
  const wood='#94483a', edge='#e1964c'
  a.push(x,0,-12.8,-Math.sign(x)*.18)
  for (const s of [-1,1]) {
    a.box(s*1.62,1.46,0,.17,2.92,.21,wood)
    a.box(s*1.62,.092,0,.36,.19,1.35,edge)
  }
  a.box(0,2.25,0,4.83,3.04,.19,wood)
  a.box(0,2.25,.06,4.7,2.91,.14,edge)
  a.box(0,2.25,.147,4.41,2.62,.05,'#105c57')
  a.box(0,.95,.26,4.85,.15,.48,edge)
  a.box(1.4,1.13,.31,.56,.19,.25,ink)
  a.box(1.4,1.2,.31,.58,.099,.25,wood)
  a.box(-1.37,1.07,.29,.36,.084,.084,chalk)
  if(x<0) {
    // Half-finished game of noughts and crosses.
    for(const s of [-1,1]) {
      a.box(.36*s,2.28,.19,.035,2.23,.028,chalk)
      a.box(0,2.28+.36*s,.19,2.4,.035,.029,chalk)
      a.ring(s*.74,2.28-.74*s,.204,.22,.03,'#ffe680')
    }
    for(const [cx,cy] of [[0,0],[.75,.75],[-.75,0]]) {
      for(const s of [-1,1]) {
        a.push(cx,2.28+cy,.208,0,0,s*.79)
        a.box(0,0,0,.57,.064,.03,chalk)
        a.pop()
      }
    }
  } else {
    // A right triangle, its circumcircle, and some algebra.
    a.ring(.91,2.3,.209,.99,.024,'#ffe680')
    a.box(.91,1.6,.201,1.4,.044,.03,chalk)
    a.box(.21,2.3,.201,.044,1.4,.03,chalk)
    a.push(.91,2.3,.206,0,0,-Math.PI/4)
    a.box(0,0,0,2,.043,.03,chalk)
    a.pop()
    a.box(.395,1.7,.208,.03,.19,.03,'#ffc87a')
    a.box(.296,1.79,.208,.19,.03,.03,'#ffc87a')
    a.box(-1.12,2.89,.19,.37,.045,.03,chalk)
    a.box(-1.12,2.89,.19,.045,.37,.03,chalk)
    for(const s of [-1,1]) {
      a.box(-1.12+.55*s,2.89,.19,.063,.47,.03,chalk)
      a.box(-1.45,2.15+s*.075,.19,.43,.045,.03,chalk)
    }
    a.star(-.68,2.15,.21,.309,gold)
    a.box(-1.13,1.52,.21,1.59,.043,.03,chalk)
  }
  a.pop()
}

function sheet(a:Art,t:number) {
  a.push(10,1+.13*Math.sin(3*t),-1,-.33+.26*Math.sin(2*t),-.24,.14)
  a.box(0,0,0,.95,1.29,.06,chalk)
  for(const s of [-1,1]) {
    a.push(0,0,0,s===1?0:Math.PI)
    a.box(-.316,0,.037,.022,1.2,.013,scarlet)
    a.box(.018,.49,.037,.41,.067,.013,pencil)
    for(let j=0;j<5;j++) a.box(.019,.29-.161*j,.037,j%2?.54:.43,.042,.013,pencil)
    a.ring(.27,-.403,.049,.117,.022,scarlet)
    a.pop()
  }
  for(let i=0;i<5;i++) {
    const r=i*tau/5+t
    a.star(.79*Math.cos(r),.88*Math.sin(r),.21*Math.cos(r),.103,gold)
  }
  a.pop()
}

const tau=2*Math.PI

function teacher(a:Art,x:number,z:number,t:number) {
  const stride=Math.sin(x*2.2)
  a.push(x,0,z)
  a.ball(0,.073,0,1.85,.09,1.49,'#704459')
  a.push(0,.102,0,0,Math.PI/2)
  a.ring(0,0,0,2.05,.091,scarlet)
  a.ring(0,0,0,1.91,.025,'#ffba65')
  for(let j=0;j<12;j++) {
    a.push(0,0,0,0,0,j*tau/12+t*.8)
    a.box(0,1.76,0,.31,.078,.055,scarlet)
    a.pop()
  }
  a.pop()
  for(const s of [-1,1]) {
    const lift=.16*Math.max(0,s*stride)
    a.push(.33*s,.96,0,0,0,.38*s*stride)
    a.cyl(0,-.38+lift*.5,0,.218,.81-lift,denim,.26)
    a.ball(0,-.786+lift,.093,.54,.35,.76,ink)
    a.pop()
  }

  a.push(0,.064*Math.abs(stride),0)
  a.ball(0,1,0,1.25,.6,1.01,denim)
  a.cyl(0,1.615,0,.625,1.09,shirt,.71)
  a.cyl(0,1.119,0,.656,.132,ink)
  a.box(0,1.119,.658,.26,.127,.061,gold)
  a.box(0,1.59,.697,.18,.71,.063,scarlet)
  a.box(.396,1.685,.54,.29,.26,.062,'#447bb7')
  a.push(0,1.985,.72,0,0,Math.PI/4)
  a.box(0,0,0,.211,.211,.092,scarlet)
  a.pop()
  for (const s of [-1,1]) {
    a.push(.65*s,1.909,0,0,s>0?-.91:-.16,.35*s)
    a.cyl(0,-.301,0,.201,.67,shirt)
    a.ball(0,.019,0,.397,.414,.39,shirt)
    a.cyl(0,-.63,0,.214,.133,chalk)
    a.ball(0,-.806,0,.47,.467,.47,skin)
    a.pop()
  }
  a.push(.84,1.449,.65,0,0,-.51+.094*Math.sin(6*t))
  a.box(0,.64,0,.23,1.84,.1,gold)
  for(let j=0;j<17;j++) a.box(-.083,.01+j*.087,.059,j%3===0?.125:.061,.022,.021,ink)
  a.pop()
  a.push(0,2.819,0,.19*Math.sin(3*t),.041)
  a.ball(0,0,0,1.82,1.67,1.63,skin)
  a.ball(0,.464,-.178,1.94,1.053,1.646,hair)
  a.push(-.21,.695,.456,0,0,.281)
  a.ball(0,0,0,1.41,.452,.567,hair)
  a.pop()
  for(const s of [-1,1]) {
    a.ball(.886*s,-.031,.02,.39,.475,.323,skin)
    a.ball(.824*s,.237,.063,.196,.587,.91,'#93859e')
    a.ball(.356*s,-.018,.73,.561,.46,.172,chalk)
    a.ball(.286*s,-.049,.829,.17,.23,.096,ink)
    a.ring(.349*s,-.027,.87,.312,.047,ink)
    a.push(.357*s,.25,.842,0,0,.384*s)
    a.ball(0,0,0,.621,.159,.145,hair)
    a.pop()
    a.push(.118*s,-.526,.648,0,0,-.42*s)
    a.ball(0,0,0,.327,.086,.128,ink)
    a.pop()
  }
  a.box(0,.007,.859,.19,.066,.074,ink)
  a.ball(0,-.262,.795,.32,.29,.31,'#e18853')
  a.pop()
  a.pop()
  a.pop()
}

export function school(a:Art,x:number,z:number,t:number,showSheet:boolean) {
  board(a,-8)
  board(a,8)
  if(showSheet) sheet(a,t)
  teacher(a,x,z,t)
}

