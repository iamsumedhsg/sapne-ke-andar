import type { Art } from './art'
import { bed } from './characters'
import { clock, numbers } from '../shared/boss'

const { PI, sin, cos } = Math
const brass = '#d68232', gold = '#f8bc55', light = '#ffe9a2'
const ink = '#242046', enamel = '#115071', jade = '#127485'

// Rounded strokes, drawn flat on each key. Coordinates run from top left to bottom right.
const strokes = [
  [[0,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,0]],
  [[.1,.34,.56,0],[.56,0,.56,2],[.08,2,1,2]],
  [[0,0,1,0],[1,0,1,.85],[1,.85,0,1.36],[0,1.36,0,2],[0,2,1,2]],
  [[0,0,1,0],[1,0,1,2],[1,2,0,2],[.23,1,1,1]],
  [[0,0,0,1.22],[0,1.22,1.13,1.22],[.88,0,.88,2]],
  [[1,0,0,0],[0,0,0,.94],[0,.94,1,.94],[1,.94,1,2],[1,2,0,2]],
  [[1,0,0,0],[0,0,0,2],[0,2,1,2],[1,2,1,1],[1,1,0,1]],
  [[0,0,1,0],[1,0,.26,2]],
  [[0,0,1,0],[1,0,1,2],[1,2,0,2],[0,2,0,0],[0,1,1,1]],
  [[1,2,1,0],[1,0,0,0],[0,0,0,1],[0,1,1,1]]
]
function numeral(a:Art, value:number) {
  const width = value < 10 ? .85 : .6, weight = value < 10 ? .22 : .19
  const text = String(value)
  for(let i=0; i<text.length; i++) {
    const x = (i - (text.length-1)/2) * .975 - width/2
    for(const [x0,z0,x1,z1] of strokes[Number(text[i])]) {
      const dx = (x1-x0)*width, dz = (z1-z0)*.707
      a.push(x+x0*width,0,(z0-1)*.707,-Math.atan2(dz,dx))
      a.box(Math.hypot(dx,dz)/2,0,0,Math.hypot(dx,dz),.047,weight,light)
      a.cyl(0,0,0,weight/2,.047,light)
      a.cyl(Math.hypot(dx,dz),0,0,weight/2,.047,light)
      a.pop()
    }
  }
}

export function clockArena(a:Art) {
  // Layer enamel over a fluted pocket-watch case. The outer lip follows the collision edge.
  a.cyl(0,-.81,0,13.78,1.15,ink)
  a.cyl(0,-1.25,0,13.91,.22,brass)
  a.cyl(0,-.28,0,13.98,.38,gold)
  a.cyl(0,-.14,0,13.67,.2,ink)
  a.cyl(0,-.074,0,12.88,.098,jade)
  a.cyl(0,-.041,0,9.87,.056,enamel)
  a.cyl(0,-.021,0,8.98,.042,'#185e7c')
  a.push(0,0,0,0,-PI/2)
  a.ring(0,0,-.115,13.8,.12,gold)
  a.ring(0,0,-.111,13.46,.12,brass)
  a.ring(0,0,-.103,9.84,.09,gold)
  a.ring(0,0,-.089,8.96,.08,jade)
  a.ring(0,0,-.036,4.61,.04,jade)
  a.pop()
  for(let i=0;i<60;i++){
    const major = i%5===0
    a.push(0,0,0,i*PI/30)
    a.box(0,-.86,13.66,.4,.74,.26,brass)
    a.ball(0,-.84,13.87,.2,.2,.14,light)
    a.box(0,-.027,13.13,major?.24:.11,.04,major?.45:.33,major?light:gold)
    a.box(0,-.006,9.38,major?.23:.088,.033,major?.6:.28,major?gold:'#70b9b6')
    if(major){
      a.push(0,.007,8.38,PI/4)
      a.box(0,0,0,.36,.017,.36,'#56a8ad')
      a.box(0,.013,0,.18,.017,.18,enamel)
      a.pop()
      // Inlaid lotus petals point out to the twelve hour marks.
      a.ball(0,.002,5.94,1.04,.016,3.47,'#1a6880')
      a.ball(0,.009,5.94,.25,.015,2.21,'#298094')
      a.ball(0,.009,7.92,.125,.015,.125,'#51a3aa')
    }
    a.pop()
  }
  for(const [i,{x,z,w,d,h}] of numbers.entries()){
    const cardinal = i%3===0
    a.push(x,0,z)
    a.box(0,.011,0,w+.18,.03,d+.18,ink)
    a.box(0,h*.45,0,w,h*.9,d,brass)
    a.box(0,h*.43,0,w+.012,h*.57,d+.012,cardinal?'#574499':enamel)
    a.box(0,h-.087,0,w+.028,.15,d+.028,gold)
    a.box(0,h-.02,0,w-.19,.04,d-.19,cardinal?'#443286':ink)
    for(const sign of [-1,1])for(const side of [-1,1]){
      a.ball(sign*(w/2-.224),h,side*(d/2-.224),.103,.051,.103,gold)
    }
    a.push(0,h+.01,0)
    numeral(a,i || 12)
    a.pop()
    a.pop()
  }
}

const wood = '#79395c', rose = '#c85479', wall = '#494996'

function sideTable(a:Art) {
  a.box(0,1.96,0,5,3.9,4.4,wood)
  a.box(0,3.99,0,5.4,.27,4.68,rose)
  for (const y of [1.09,2.94]) {
    a.box(0,y,2.24,4.63,1.57,.16,rose)
    a.ball(0,y,2.43,.52,.52,.46,gold)
  }
  // Bedside lamp and a glass of water.
  a.cyl(-.49,4.24,0,1.38,.27,brass)
  a.ball(-.49,5.46,0,2.3,2.87,2.3,jade)
  a.cyl(-.49,6.7,0,.31,1.74,gold)
  a.ball(-.49,7.39,0,1.78,2,1.78,light)
  a.cyl(-.49,8.47,0,2.44,2.93,'#ff9b53',1.45)
  a.cyl(-.49,7,0,2.49,.24,light)
  a.cyl(-.49,9.97,0,1.49,.22,light)
  a.cyl(1.47,4.93,1.12,.52,1.61,'#8bb9d6',.65)
  a.cyl(1.47,5.76,1.12,.61,.07,'#4e74be')
}

function windowFrame(a:Art) {
  a.box(0,0,0,16.7,14.7,.6,ink)
  a.box(0,0,.29,16.1,14,.43,'#262e84')
  for(const x of [-2.72,2.72])a.box(x,0,.68,.31,14,.26,wall)
  a.box(0,-1.16,.68,16,.35,.26,wall)
  a.box(0,-7.27,.79,18.1,.62,1.68,'#847ac5')
  a.box(0,8,0,20,.21,.39,brass)
  for(const s of [-1,1]){
    a.ball(10*s,8,0,.79,.79,.79,gold)
    for(let j=0;j<4;j++){
      const x = s*(9-j*.91)
      a.push(x,7.84,1)
      a.ring(0,.14,0,.38,.06,gold)
      a.push(0,0,0,0,0,s*.07*j)
      a.cyl(0,-5.7,0,.49,11.4,j%2?'#88387c':'#b94781',.8)
      a.cyl(0,-8.69,0,.61,.38,gold)
      a.cyl(0,-12.2,0,.81,6.77,j%2?'#88387c':'#b94781',.53)
      a.cyl(0,-15.4,0,.82,.22,gold)
      a.pop()
      a.pop()
    }
  }
  for(let i=0;i<9;i++){
    a.star(-4+i,1.96+sin(i*5)*4.4,.54,.115+i%3*.06,light)
  }
}

// The bedroom stays level even when the dial rotates.
export function bedroom(a:Art,t:number,wake=0) {
  a.push(0,-14.2,0)
  a.box(0,-.33,0,66,.6,66,'#675299')
  for(let i=-7;i<=7;i++) a.box(i*4.4,0,0,4.35,.07,66,i%2?'#8169af':'#7662ac')
  for(let i=0;i<4;i++) {
    a.push(0,0,0,PI*i/2)
    a.box(0,6.48,-33,66,13,.58,wall)
    a.box(0,2.72,-32.72,66,5.4,.25,'#483572')
    for(let k=-8;k<=8;k++){
      a.box(k*3.8,2.72,-32.53,.27,5.4,.24,'#624884')
      a.push(k*3.8,9.26,-32.65,0,0,PI/4)
      a.box(0,0,0,.89,.89,.1,'#6963ac')
      a.pop()
    }
    for(const y of [.5,5.4,12.88])a.box(0,y,-32.61,66,.48,.65,'#7761ae')
    if(i%2===0){
      a.push(0,12.29,-31.62)
      windowFrame(a)
      a.pop()
    }else{
      // Nightstand books and an old wooden cupboard.
      a.push(-11,0,-28)
      a.box(0,6.24,0,11.8,12.5,5.74,wood)
      a.box(0,12.56,0,12.54,.54,6.4,rose)
      for(const s of [-1,1]){
        a.box(2.91*s,6.25,2.94,5.39,11.62,.26,rose)
        a.box(2.91*s,6.25,3.1,4.52,10.79,.18,'#90355e')
        a.ball(.97*s,6.25,3.38,.49,.49,.48,gold)
      }
      a.pop()
      a.push(8,0,-26)
      sideTable(a)
      a.pop()
    }
    a.pop()
  }
  // Uncle snores on his familiar charpai, just past twelve o'clock.
  a.push(0,0,-21)
  a.box(0,.051,0,25,.07,14,wood)
  a.box(0,.093,0,24.1,.07,13.19,gold)
  a.box(0,.134,0,23.71,.07,12.75,'#b54976')
  for(const s of [-1,1])for(let j=-10;j<=10;j++)a.box(j*1.15,.064,s*7.38,.45,.07,.84,gold)
  a.push(0,.17,0,0,0,0,3.86)
  bed(a,t,wake)
  a.pop()
  a.push(-15,0,1.5)
  sideTable(a)
  a.pop()
  a.pop()
  a.pop()

  // A crescent and floating stars continue above the open walls.
  a.push(-17,10,-37,.48,-.16,-.48)
  for(let i=-11;i<=11;i++){
    const u=i*.192, size=.19+2.05*cos(i*PI/22)
    a.ball(-2.81*cos(u),2.81*sin(u),0,size,size,size,light)
  }
  a.pop()
  for(let i=0;i<98;i++){
    const angle=i*2.39996
    const r= .12+.15*(1+sin(i*7.1+t*1.6))
    a.push(-37*sin(angle),.18+(i*17.7)%23,-37*cos(angle),angle,-.18,i)
    a.star(0,0,0,r,i%4?'#f8eaff':light)
    a.pop()
  }
}

function chair(a:Art, fabric:string) {
  a.box(0,0,0,2.56,.33,2.45,wood)
  a.ball(0,.22,0,2.87,.61,2.63,fabric)
  for(const s of [-1,1]){
    for(const back of [false,true]){
      const height=back?4.46:1.88
      a.cyl(s*1.04,height/2-1.84,back?-1:1,.147,height,wood)
      a.cyl(s*1.04,-1.78,back?-1:1,.161,.15,gold)
    }
    a.ball(s*1.04,2.64,-1,.41,.41,.41,gold)
  }
  a.box(0,1.63,-1,1.94,1.45,.24,fabric)
  a.star(0,1.65,-.84,.53,gold)
}

function drawers(a:Art) {
  a.box(0,0,0,3.58,2.94,2.28,wood)
  a.box(0,1.53,0,3.9,.24,2.52,gold)
  for(const s of [-1,1]){
    a.box(0,.69*s,1.13,3.24,1.13,.22,rose)
    for(const x of [-.91,.91])a.ball(x,.69*s,1.33,.31,.31,.32,gold)
    for(const z of [-.85,.85])a.ball(s*1.47,-1.56,z,.41,.62,.41,brass)
  }
}

export function flyingFurniture(a:Art,t:number) {
  const phase = t * 2 * PI / clock.flight
  // The camera can orbit beyond the lip of the dial. Keep the low pass outside its reach.
  for(let i=0;i<6;i++){
    const u = phase + i * PI / 3
    const y = 5.6 + 3.4 * sin(u*2+i)
    a.push(28*sin(u),y,28*cos(u),u*2,phase+i,2*phase-i)
    if(i%3===1)drawers(a)
    else chair(a,i%2?'#e96273':'#34c7bd')
    a.pop()
  }
  // Above the players, two pieces cross the sky on opposite sides of a long ellipse.
  for(const s of [-1,1]){
    a.push(s*20*sin(phase),24+2*cos(phase*2),s*8*cos(phase),phase,-phase*2,s*phase)
    if(s<0)chair(a,'#e96273')
    else drawers(a)
    a.pop()
  }
}
