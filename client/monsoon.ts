import type { Art } from './art'
import type { Game } from '../shared/game'
import { uncleFace } from './characters'
import { rules } from '../shared/difficulty'

const ink='#282347', cream='#fff4c9', gold='#ffb324', foam='#bcfaff', silver='#9bb9d8'
// Five pixels per row for the MUMBAI station sign.
const glyphs={
  M:[17,27,21,17,17], U:[17,17,17,17,14], B:[30,17,30,17,30],
  A:[14,17,31,17,17], I:[31,4,4,4,31]
}
const stationName=[glyphs.M,glyphs.U,glyphs.M,glyphs.B,glyphs.A,glyphs.I]

// Uncle races the station clock with his office briefcase.
function commuter(a:Art,t:number){
  const stride=Math.sin(t*10), skin='#da7947'
  a.push(-5.2,.1+.14*Math.abs(stride),-6,.85,.13,0,.83)
  a.ball(0,1.55,0,1.72,1.55,1.42,'#fff4cd')
  a.ball(0,1,0,1.45,.72,1.06,'#d72246')
  a.push(0,2.76,.06,0,.08)
  uncleFace(a)
  a.ball(.69,.25,.42,.12,.27,.12,'#66e7ff')
  a.pop()
  for(const s of [-1,1]){
    a.push(.38*s,1,0,0,stride*s*.87)
    a.cyl(0,-.4,0,.28,.85,'#d72246',.36)
    for(let i=0;i<4;i++)a.cyl(0,-.7+i*.2,0,.31+i*.016,.033,'#ffa58a')
    a.ball(0,-.87,.08,.54,.28,.78,'#472840')
    a.pop()
    a.push(.82*s,2.05,0,0,s===1?-1.34:-stride*s*.49,-s*.26)
    a.ball(0,-.45,0,.43,1.22,.46,skin)
    if(s===1){
      a.cyl(0,-.79,0,.23,.16,'#442d59')
      a.ball(0,-.79,.19,.32,.29,.1,'#ffde72')
    }else{
      a.ring(0,-1.21,0,.21,.05,'#422338')
      a.box(0,-1.68,0,1.17,.72,.42,'#843844')
      a.box(0,-1.58,0,1.2,.09,.44,'#f4b350')
      a.box(0,-1.58,.24,.23,.23,.05,'#ffe89b')
    }
    a.pop()
  }
  a.pop()
}
function flood(a:Art,t:number,drained:boolean){
  if(!drained){
    a.box(0,.04,0,28,.08,28,'#288fb6')
    for(let i=0;i<44;i++){
      const x=(i*13.237)%25-12.5, z=(i*7.712)%27-13.5
      a.ball(x+.4*Math.sin(i+t),.081,z,1.5+.63*Math.cos(i+t),.017,.21,i%3?'#43bdce':'#3484a9')
    }
  }
  // Each slanted streak ends in a widening ring at its landing point.
  for(let i=0;i<190;i++){
    const phase=(t*1.1+i*.618)%1
    const x=(i*7.361)%27-13.5, z=(i*11.719)%27-13.5
    if(phase<.8){
      const h=(.8-phase)*12
      a.push(x-h*.16,.23+h,z,0,0,.16)
      a.box(0,0,0,.023,.35,.023,'#a9e9ff')
    }else{
      const r=.08+(phase-.8)*2
      a.push(x,.092,z,0,Math.PI/2)
      a.ring(0,0,0,r,r*.065,phase<.89?foam:'#64d6e6')
    }
    a.pop()
  }
}

function station(a:Art,t:number){
  for(const x of [-8,8]){
    a.box(x,1.1,-13.1,.43,2.2,.45,ink)
    a.push(x,3.12,-13.1)
    a.push(0,0,0,0,Math.PI/2)
    a.cyl(0,0,0,1.54,.43,ink)
    a.cyl(0,.24,0,1.4,.11,cream)
    a.pop()
    if(x<0){
      a.ring(0,0,.29,1.41,.09,gold)
      for(let i=0;i<12;i++){
        a.push(0,0,.32,0,0,i*Math.PI/6)
        a.box(0,1.13,0,.09,i%3?.16:.34,.05,ink)
        a.pop()
      }
      for(const [angle,len,color] of [[-t*.32,.67,ink],[-t*3.84,1.04,'#ec365e']] as const){
        a.push(0,0,.38,0,0,angle)
        a.box(0,len*.45,0,.12,len,.09,color)
        a.pop()
      }
      a.ball(0,0,.45,.31,.31,.21,gold)
    }else{
      // The local station roundel with a miniature enamel nameplate.
      a.ring(0,0,.28,1.31,.19,'#ee3351')
      a.box(0,0,.48,4.47,1.02,.14,cream)
      a.box(0,0,.56,4.34,.91,.07,'#123982')
      for(const [i,glyph] of stationName.entries()){
        for(let y=0;y<5;y++)for(let x=0;x<5;x++){
          if(glyph[y]&(16>>x))a.box((i*6+x-17)*.115,.26-y*.13,.61,.117,.131,.04,cream)
        }
      }
    }
    a.pop()
  }
}

function local(a:Art,g:Game,t:number,dir:number){
  const stripe=dir===1?'#b02275':'#2862ba'
  a.push(dir*g.event.x,0,dir*g.event.z,dir===1?0:Math.PI)
  a.box(0,.65,0,4.89,.31,2.06,ink)
  a.box(0,1.74,0,5.02,2.08,2.23,'#fff0d9')
  a.box(0,1.05,0,5.04,.62,2.27,stripe)
  a.box(0,2.63,0,5.04,.11,2.27,stripe)
  a.box(0,2.78,0,5.11,.15,2.36,silver)
  a.ball(0,2.83,0,5.08,.34,2.3,silver)
  for(const s of [-1,1]){
    a.push(0,0,0,s===1?0:Math.PI)
    for(const x of [-1.63,1.63]){
      a.push(x,.53,.91,0,Math.PI/2)
      a.cyl(0,0,0,.36,.38,ink)
      a.cyl(0,.19,0,.2,.05,silver)
      a.pop()
      a.box(x,1.98,1.13,1.38,.88,.07,ink)
      a.box(x,1.99,1.17,1.24,.7,.04,'#53c5d5')
      a.box(x,1.98,1.2,.075,.81,.04,ink)
      for(const y of [1.78,1.94])a.box(x,y,1.2,1.32,.045,.04,silver)
    }
    // Open doorway, poles and two swinging hand straps.
    a.box(0,1.66,1.14,1.4,1.93,.09,ink)
    a.box(0,.71,1.16,1.6,.09,.12,silver)
    for(const side of [-1,1]){
      a.box(side*.58,1.65,1.2,.055,1.8,.05,gold)
      a.push(side*.24,2.56,1.2,0,0,s*.36*Math.sin(t*6))
      a.box(0,-.12,0,.04,.24,.04,cream)
      a.ring(0,-.33,0,.111,.027,gold)
      a.pop()
    }
    a.pop()
    // Yellow cab, paired windscreens and dipped lamps.
    a.box(s*2.52,1.78,0,.075,1.94,2.23,gold)
    a.box(s*2.56,2.54,0,.045,.25,1.22,ink)
    for(const v of [-1,1]){
      a.box(s*2.56,1.96,v*.49,.055,.81,.89,ink)
      a.box(s*2.59,1.97,v*.49,.025,.67,.76,'#317394')
      a.ball(s*2.56,1.18,v*.75,.16,.31,.31,s===1?cream:'#ef285d')
    }
    for(let i=0;i<14;i++){
      const k=(t*2+i/14)%1
      a.ball(2.36-k*5,.15+.4*Math.sin(k*Math.PI*3)**2,s*(1.07+.49*k),.39,.21,.25,i%3?foam:'#52d0ef')
    }
  }
  a.pop()
}

export function monsoon(a:Art,g:Game,t:number){
  flood(a,t,!!rules(g).twists&&g.job.done)
  station(a,t)
  commuter(a,t)
  const running=g.event.mode==='active'||g.event.mode==='warning'
  const split=rules(g).twists===2
  for(const z of [-1.6,1.6]){
    for(let i=-14;i<14;i++)a.box(i+.5,.1,z,.35,.07,2.4,'#62476a')
    const incoming=running&&(split||g.event.z*z>0)
    for(const side of [-1,1]){
      a.box(0,.155,z+side*.88,28,.1,.18,ink)
      a.box(0,.214,z+side*.88,28,.035,.19,incoming?'#ff7955':silver)
    }
  }
  if(running){
    local(a,g,t,1)
    if(split)local(a,g,t,-1)
  }
}
