import { colors,type Game } from '../shared/game'
import { clock,pad } from '../shared/boss'
import { bedroom,clockArena } from './clockArena'
import {target} from './target'
import type { Art } from './art'

const dark='#29214b',cream='#fff7c5'
const letters:Record<string,string>={
  S:'1111110000111110000111111',N:'1000111001101011001110001',
  O:'0111010001100011000101110',Z:'1111100010001000100011111',E:'1111110000111101000011111'
}
function stamp(a:Art,word:string,size:number){
  for(let i=0;i<word.length;i++){
    const pixels=letters[word[i]]
    for(let j=0;j<pixels.length;j++)if(pixels[j]==='1'){
      a.box(size*(i*6+j%5+1-3*word.length),.013,size*1.4*(Math.floor(j/5)-2),size,.04,size*1.4,cream)
    }
  }
}
export function snooze(a:Art,g:Game,id:string){
  const b=g.boss!
  const until=b.count?b.readyAt-b.age:-clock.lesson-b.age
  const u=Math.min(1,Math.max(0,1-until/(b.count?clock.reset:clock.splitFlight)))
  if(u===0){
    a.push(0,1.58+.15*Math.sin(b.age*7),5.3,0,.72)
    a.box(0,-.3,0,7.6,.45,2.8,dark)
    a.box(0,0,0,7.24,.55,2.52,'#6940ce')
    a.push(0,.28,0);stamp(a,'SNOOZE',.18);a.pop()
    a.pop()
    return
  }
  for(const p of g.players){
    const q=pad(g,p.id)
    const down=b.pressed.includes(p.id),color=colors[p.slot]
    const h=down?.12:.29
    a.push(q.x*u,(1-u)*(.75+4*u),5.3+(q.z-5.3)*u,0,0,0,.68+.32*u)
    a.cyl(0,.06,0,clock.padRadius,.12,dark)
    a.cyl(0,.13,0,1.54,.1,color)
    a.cyl(0,.16+h/2,0,1.34,h,down?'#2d9b84':color)
    a.push(0,.17+h,0)
    a.cyl(0,0,0,1.05,.025,dark)
    stamp(a,'Z',.218)
    a.pop()
    a.push(0,.06,0,0,Math.PI/2)
    if(p.id===id&&!down)target(a,clock.padRadius+.14,b.age)
    else a.ring(0,0,0,clock.padRadius+.12,.064,down?cream:color)
    a.pop()
    if(down){
      a.ball(0,.57,0,1.55,.58,.98,'#fff3d9')
      a.ball(0,.58,0,1.58,.12,1,color)
    }
    if(down)for(let i=0;i<8;i++)a.star(Math.sin(i*.785)*1.3,1+Math.cos(i+b.age*8)*.46,Math.cos(i*.785)*1.3,.17,cream)
    a.pop()
  }
}
