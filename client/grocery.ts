import type { Art } from './art'

const red='#ed2939', leaf='#26b050', lime='#8fce27', bark='#7f4240', honey='#f7b34f'
const ivory='#fff7d3', plum='#6622a1', ink='#32183e', orange='#ff7717'
const tau=2*Math.PI

function stall(a:Art,x:number) {
  const stripe=x>0?'#e2377a':'#019b99'
  const fruit=x>0?[lime,red,plum]:[orange,'#ffdd33',leaf]
  a.push(x,0,-12.8)
  a.box(0,.497,0,3.28,1,1.41,bark)
  for(const y of [.27,.71]) a.box(0,y,.722,3.21,.36,.078,'#c17847')
  for(const s of [-1,1]) {
    a.box(s*1.496,1.44,.34,.154,2.88,.162,bark)
    a.box(s*1.49,.524,.786,.155,1.02,.079,honey)
  }
  for (let i=-1;i<=1;i++) {
    a.push(i*1.055,1.182,0)
    a.box(0,0,0,1,.31,1.23,honey)
    a.box(0,.159,0,.92,.065,1.13,bark)
    for(let j=0;j<4;j++) {
      a.ball(j%2===0?-.21:.21,.283,j<2?-.23:.23,.443,.451,.444,fruit[i+1])
    }
    a.ball(0,.567,0,.461,.467,.46,fruit[i+1])
    a.ball(.097,.791,0,.267,.101,.16,leaf)
    a.pop()
  }
  a.push(0,2.815,0,0,.165)
  const w=3.34/9
  for(let j=-4;j<=4;j++) {
    const c=j%2===0?stripe:ivory
    a.box(w*j,0,0,w,.149,1.52,c)
    a.ball(w*j,-.088,.712,w,.436,.192,c)
  }
  a.pop()
  a.pop()
}

function carrot(a:Art,x:number,y:number,z:number,roll:number) {
  a.push(x,y,z,0,0,roll)
  a.cyl(0,.37,0,.086,.873,orange,.24)
  a.ball(0,.806,0,.476,.253,.476,orange)
  for(let j=0;j<3;j++) {
    const width=.201+j*.043
    a.box(-.042,.25+j*.18,.116+j*.033,width,.035,.058,'#bf3b13')
  }
  for(const s of [-1,1]) {
    a.push(.066*s,.863,0,0,0,-.31*s)
    a.ball(0,.248,0,.184,.612,.229,s===1?leaf:lime)
    a.pop()
  }
  a.pop()
}

function baguette(a:Art) {
  a.push(-.678,1.897,-.23,0,0,.47)
  a.ball(0,.53,0,.516,1.94,.535,'#d98933')
  for(let i=0;i<4;i++) {
    a.push(0,.42+i*.243,.23-i*.012,0,0,.369)
    a.ball(0,0,0,.347,.107,.087,ivory)
    a.pop()
  }
  a.pop()
}

function bag(a:Art) {
  a.box(0,1.428,0,1.847,1.45,1.303,'#c58240')
  a.box(0,1.457,.636,1.724,1.223,.112,'#f8b864')
  a.box(0,2.04,0,1.951,.21,1.387,'#ffdc88')
  for(let i=-4;i<=4;i++) {
    a.push(i*.208,2.144,.621,0,0,Math.PI/4)
    a.box(0,0,0,.149,.149,.15,'#ffdc88')
    a.pop()
  }
  for(const s of [-1,1]) {
    a.ring(0,1.74,s*.766,.425,.055,bark)
    a.ball(s*.415,1.794,.766,.143,.143,.143,honey)
  }
  a.ball(0,1.141,.737,.528,.46,.115,red)
  a.ball(0,1.396,.77,.113,.177,.073,leaf)
  a.ball(.115,1.41,.77,.23,.104,.085,lime)
  carrot(a,.671,1.974,-.172,-.41)
  baguette(a)
  a.ball(.46,2.448,-.502,.739,1.57,.732,plum)
  a.ball(-.58,2.344,-.517,1.04,.648,.769,leaf)
}

function tomato(a:Art,t:number,dizzy:boolean) {
  a.push(0,2.664,.317,0,0,dizzy?.18*Math.sin(4*t):.067*Math.sin(8*t))
  a.ball(0,0,0,1.896,1.421,1.657,red)
  a.ball(-.483,.474,.486,.283,.124,.16,'#ff7565')
  for(let j=0;j<5;j++) {
    a.push(0,.661,0,j*tau/5,.24)
    a.ball(0,0,.254,.256,.149,.82,leaf)
    a.pop()
  }
  a.cyl(0,.764,0,.096,.308,'#40892a',.055)
  for(const s of [-1,1]) {
    a.ball(s*.367,.023,.711,.597,.536,.329,ivory)
    if(dizzy) {
      for (const d of [-1,1]) {
        a.push(s*.351,.017,.877,0,0,d*.809)
        a.box(0,0,0,.338,.077,.033,ink)
        a.pop()
      }
    } else {
      a.ball(s*.298,.006,.886,.212,.288,.075,ink)
      a.ball(s*.298+.038,.077,.927,.07,.076,.035,ivory)
      a.push(s*.364,.26,.833,0,0,s*.422)
      a.ball(0,0,0,.663,.139,.119,ink)
      a.pop()
    }
  }
  a.ball(0,-.359,.719,.649,.367,.156,ink)
  a.ball(0,-.441,.783,.312,.127,.092,'#ff6b8d')
  for (const s of [-1,1]) a.cyl(.157*s,-.293,.805,.018,.172,ivory,.079)
  a.pop()
}

function monster(a:Art,x:number,z:number,yaw:number,t:number,dizzy:boolean) {
  const beat=dizzy?0:Math.sin(t*10)
  const lift=.107*Math.abs(beat)
  a.push(x,0,z,yaw)
  a.ball(0,.093,0,2.36,.07,1.97,'#644785')
  for(const s of [-1,1]) {
    const step=Math.max(0,s*beat)*.369
    a.push(.526*s,.312+step,beat*s*.338)
    a.cyl(0,.287,0,.22,.538,leaf)
    a.ball(0,0,.111,.828,.595,1.155,plum)
    a.ball(0,.246,-.046,.682,.228,.761,leaf)
    a.ball(.164,.095,.597,.24,.122,.119,'#ca8dea')
    a.pop()
  }
  a.push(0,lift,0,0,dizzy?.166:0,.075*beat)
  bag(a)
  tomato(a,t,dizzy)
  for(const s of [-1,1]) {
    a.push(.86*s,1.773,0,0,.324+beat*s*.53,.37*s)
    a.ball(0,-.37,0,.473,.999,.448,leaf)
    a.ball(0,-.792,.012,.573,.573,.608,orange)
    for (let j=-1;j<=1;j++) a.ball(.152*j,-.874,.24,.168,.258,.187,honey)
    a.pop()
  }
  a.pop()
  if(dizzy) {
    for(let i=0;i<5;i++) {
      const phi=i*tau/5+t*3.8
      a.push(Math.sin(phi)*1.08,3.894+.108*Math.cos(phi),Math.cos(phi)*1.08,0,0,.48*Math.sin(2*phi))
      a.star(0,0,0,.278,i%2?'#ffdc33':ivory)
      a.pop()
    }
  }
  a.pop()
}

export function grocery(a:Art,x:number,z:number,yaw:number,t:number,stun:number) {
  stall(a,-8)
  stall(a,8)
  monster(a,x,z,yaw,t,stun>0)
}
