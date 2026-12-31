import type {Game} from '../shared/game'
import type {Art} from './art'
import {bed,hero} from './characters'

const {PI,cos,sin,max,min}=Math
const gold='#ffb435',cream='#ffefc6',wood='#864132',dark='#462139',teal='#197a76'
const clamp=(v:number)=>min(1,max(0,v))
function ease(t:number){
  const u=clamp(t)
  return u*u*(3-2*u)
}
const arc=(t:number)=>4*clamp(t)*(1-clamp(t))

function bedroom(a:Art){
  a.box(0,6,-4.5,44,30,.5,'#fac284')
  a.box(0,1,-4.18,44,2,.17,teal)
  a.box(0,2,-4.05,44,.14,.29,gold)
  a.box(0,.17,-4.05,44,.3,.23,wood)
  a.box(0,-.32,3,44,.6,20,'#d3824f')
  for(let i=-7;i<=7;i++)a.box(i*1.45,-.055,3,1.43,.11,19,i%2?'#df885a':'#e79460')
  // A tasseled dhurrie, wide enough to catch four landing dreamers.
  a.box(0,.025,1,8,.044,5.55,'#ac3052')
  a.box(0,.053,1,7.66,.03,5.2,gold)
  a.box(0,.07,1,7.51,.027,5.05,'#db4556')
  for(const s of [-1,1]){
    for(let i=-10;i<=10;i++)a.box(.36*i,.028,1+s*2.84,.16,.04,.27,cream)
    for(let i=-6;i<=6;i++){
      a.push(.54*i,.087,1+s*2.31,PI/4)
      a.box(0,0,0,.22,.018,.22,cream)
      a.pop()
    }
  }
  // Sunny window with a pair of gathered curtains.
  a.push(-3.88,4.24,-4.02)
  a.box(0,0,0,3.64,4.5,.22,wood)
  a.box(0,0,.12,3.28,4.14,.15,'#86d7ef')
  a.ball(-.68,.72,.2,.98,.98,.09,gold)
  for(let i=0;i<5;i++)a.ball(.17+i*.28,-.4+.13*sin(i),.22,.69,.45,.1,cream)
  a.box(0,0,.3,.12,4.25,.15,wood)
  a.box(0,0,.3,3.5,.13,.15,wood)
  a.box(0,-2.16,.28,4.12,.27,.62,wood)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      a.push(side*(1.3+.26*j),.72,.47,0,0,side*.29)
      a.ball(0,0,0,.55,3.8,.45,j%2?'#ec5167':'#fb7363')
      a.pop()
      a.ball(side*(1.38+.23*j),-1.35,.47,.51,1.72,.48,j%2?'#ec5167':'#fb7363')
    }
    a.ball(side*1.66,-.69,.47,1.14,.28,.65,gold)
  }
  a.pop()
  // Marigold torans, framed flower and a potted plant.
  for(let j=-2;j<=1;j++)for(let i=0;i<21;i++){
    const x=4.6*(j+i/21),y=6.83-1.14*sin(i*PI/21)
    a.ball(x,y,-3.18,.29,.32,.28,i%3?gold:'#ee5d23')
    if(i%4===2)a.ball(x,y-.23,-3.18,.19,.45,.16,'#40944a')
  }
  a.push(2.8,3.94,-4.04,0,0,-.055)
  a.box(0,0,0,1.94,2.5,.22,wood)
  a.box(0,0,.13,1.68,2.21,.08,cream)
  for(let i=0;i<8;i++){
    a.push(0,0,.19,0,0,i*PI/4)
    a.ball(0,.41,0,.29,.62,.13,i%2?'#eb4a4a':'#f17d2e')
    a.pop()
  }
  a.ball(0,0,.24,.52,.52,.19,gold)
  a.pop()
  a.push(-4.27,0,-.25)
  a.cyl(0,.63,0,.39,1.19,'#ae4230',.64)
  a.cyl(0,1.15,0,.7,.19,gold)
  for(let i=0;i<10;i++){
    a.push(0,1.09,0,i*2.4,0,.13+.1*i)
    a.ball(0,.87,0,.57,1.8,.24,i%2?'#56ab54':'#147d60')
    a.pop()
  }
  a.pop()
}

function pressureCooker(a:Art,t:number){
  a.push(4.15,0,.1)
  a.box(0,.62,0,2.3,1.28,1.86,'#8e4134')
  a.box(0,1.25,0,2.56,.24,2.02,'#632e2c')
  a.box(0,1.59,0,2.22,.47,1.82,teal)
  a.ball(0,1.58,.93,.37,.37,.2,dark)
  a.box(0,1.65,1.025,.04,.15,.04,cream)
  a.cyl(0,1.87,0,.86,.19,dark)
  const pressure=ease(t*6)*(1-ease((t-1.4)*2))
  a.push(0,1.95,0,0,0,.045*pressure*sin(75*t))
  a.ball(0,.54,0,1.88,1.28,1.75,'#b1c8d4')
  a.cyl(0,.83,0,.86,.57,'#d9e7ed')
  a.cyl(0,1.12,0,.96,.14,dark)
  a.box(1.16,1.07,0,1.16,.23,.45,dark)
  a.box(-.92,.89,0,.65,.18,.55,dark)
  a.ball(0,1.18,0,1.91,.48,1.9,'#b2c5d2')
  a.cyl(0,1.44,0,.093,.23,dark)
  a.cyl(0,1.61+.1*pressure*Math.abs(sin(t*43)),0,.19,.24,'#d52e35')
  a.ball(0,1.74+.1*pressure*Math.abs(sin(t*43)),0,.42,.19,.42,dark)
  for(let i=0;i<36;i++){
    const age=t-.05*i
    if(age<=0||age>=.85)continue
    const r=(.125+.77*age)*(1-ease((age-.48)/.37))
    a.ball(-.21-age*.8+.31*age*sin(15*age+i),1.62+age*(2.87+.83*age),.2*sin(i),r,r*1.28,r,cream)
  }
  a.pop()
  a.pop()
}

function entrance(a:Art,slot:number,time:number,x:number,pose:boolean,z:number,feet:number){
  if(time<0)return
  const u=clamp(time/1.22),landed=time-1.22
  // Constant gravity to first contact, followed by two shorter, lower hops.
  const y=4.83*(1-u*u)+1.44*u*(1-u)+.58*arc(landed/.46)+.092*arc((landed-.46)/.18)
  const scale=pose?1:max(.01,ease(time/.34))
  const side=slot%2?1:-1
  const flip=side*2*PI*ease(min(1,u*1.06))
  a.push(x*(1.13-.13*u),feet+y+.86*scale,z-.68*(1-u),-.12*x,
    -.43*sin(u*PI),flip+(pose?side*.046:0),scale)
  a.push(0,-.86)
  if(!pose)a.squash(1-.16*arc(landed/.14)+.062*arc((landed-.14)/.22)-.058*arc((landed-.46)/.13))
  hero(a,slot,time,0,landed<0,false,false,false,0,0,pose||landed>.61)
  a.pop()
  a.pop()
  if(!pose&&time>0&&time<.68){
    const r=.86*ease(time/.23)
    for(let j=0;j<10;j++){
      const angle=.2+2*PI*j/10+time
      a.star(x*1.13+r*cos(angle),5.36+r*sin(angle),z-1,.118*sin(PI*time/.68),j%2?cream:gold)
    }
  }
  if(pose||landed<0||landed>.53)return
  for(let j=0;j<7;j++){
    const radius=.15*(1-landed/.53)
    a.star(x+sin(j*5)*landed*2.3,.13+arc(landed/.53)*(.35+.08*j),z+.55*cos(j*5),radius,gold)
  }
}

// Time is relative to the cooker whistle and comes from the shared run clock.
export function wakeup(a:Art,g:Game,t:number,photo=false){
  const aspect=innerWidth/innerHeight
  const halfHeight=Math.tan(a.camera.fov*PI/360)
  const width=aspect*halfHeight
  const wake=ease((t-.64)/.38)
  const surprise=arc((t-.63)/.77)
  bedroom(a)
  pressureCooker(a,t)
  bed(a,t+6,wake,{
    smile:photo?1:max(ease((t+2.6)/1.33)*(1-wake),ease((t-3.35)/.71)),
    leap:1.04*surprise+.125*arc((t-1.4)/.22),
    glance:photo?.1:wake*(.65-.81*ease((t-1.12)/.58)+.24*cos(4*t))
  })
  if(t<0){
    const d=max(1.46/width,1.76/halfHeight)*(1+.24*ease(-t/2.65))
    a.render({eye:[-1.46+d*.39,1.86+d*.69,.07+d*.61],target:[-1.46,1.86,.07]})
    return
  }
  if(t<.64){
    const d=max(1.82/width,1.71/halfHeight)
    a.render({eye:[4.15-d*.32,3.37+d*.13,d*.94],target:[4.15,3.17,.1]})
    return
  }
  const count=g.players.length
  const stacked=photo&&aspect<.95&&count>=3
  g.players.forEach(({slot},i)=>{
    const back=stacked&&i<2
    const x=back?(i===0?-1.43:1.43):(i-(count-1)/2-(stacked?1:0))*1.38
    entrance(a,slot,t-1.3-.213*i,x,photo,back?1.02:2.23,back?.99:.094)
  })
  const span=stacked?2.37:max(1.68,.82+count*.69)
  const roomWidth=photo?span:aspect<1?3.83:5.52
  const d=max((photo?3.55:4.32)/halfHeight,roomWidth/width)
  const focus=photo?0:.44*(1-ease((t-1.33)/1.4))
  const y=photo?1.78:2.52
  a.render({eye:[focus,y+1.15,2.11+d],target:[focus,y,1]})
}
