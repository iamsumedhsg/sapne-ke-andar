import type {Art} from './art'
import type {Movement} from './movement'
import {type Game,type Player,distance} from '../shared/game'
import {clock,pad} from '../shared/boss'
import {predictThrow} from '../shared/throw'

type Camera=ReturnType<Movement['camera']>

// Keep the player's free camera intact while the server pauses hazards.
export function targetShot(g:Game,id:string,camera:Camera){
  const b=g.boss!
  const u=Math.min(1,-b.age/clock.lesson)
  const portrait=innerWidth<innerHeight
  if(b.phase===1){
    const d=portrait?17:12
    camera.eye=[2*u-1,4.4+u,d+u]
    camera.target=[0,2.74,1.9]
  }else if(b.phase===2){
    camera.eye=[1.6*u-.8,6.2+u,(portrait?13:9)+u]
    camera.target=[0,4.65,0]
  }else{
    const q=pad(g,id)
    const zoom=portrait?1.63:1.52
    camera.eye=[q.x*zoom-u,6.1+u,q.z*zoom+.4*u]
    camera.target=[q.x*.97,.25,q.z*.97]
  }
}

const cyan='#73faff',lemon='#ffeb39'
export function guides(a:Art,g:Game,m:Movement,p:Player,t:number){
  const b=g.boss!
  if(!g.pillows.some(o=>o.holder===p.id)){
    for(const o of g.pillows){
      if(o.holder||o.thrownBy)continue
      const d=distance(o,m)
      const near=d<=2.2&&Math.abs(o.y-m.y)<=1.8
      const r=near?1.02:.82
      a.push(o.x,.045,o.z,0,Math.PI/2)
      a.ring(0,0,0,r,near ? .066 : .035,cyan)
      if(near)a.glow(0,0,0,r,cyan)
      a.pop()
      if(d<6){
        a.push(o.x,.94+.09*Math.sin(t*4),o.z,t)
        a.star(0,0,0,near ? .25 : .14,cyan)
        a.pop()
      }
    }
    return
  }
  if(b.phase!==1||p.push)return
  // Use the very same release offset, gravity and swept contacts as the room.
  const {points,impact}=predictThrow(g,{x:m.x,y:m.y,z:m.z,yaw:m.yaw,id:p.id,slot:p.slot})
  const hit=impact.kind==='gear'&&!b.jammed.includes(impact.index)
  const color=hit?lemon:impact.kind==='hand'?'#ff4056':'#effaff'
  for(let i=1;i<points.length-1;i++){
    const q=points[i]
    a.ball(q.x,q.y,q.z,.13,.13,.13,color)
  }
  const end=points[points.length-1]
  a.push(end.x,end.y,end.z,m.yaw+Math.PI,impact.kind==='floor'?-Math.PI/2:0)
  a.ring(0,0,0,.29,.042,color)
  if(hit){
    a.glow(0,0,0,.29,color)
    a.star(0,0,0,.17,color)
  }else{
    for(const side of [-1,1]){
      a.push(0,0,0,0,0,side*Math.PI/4)
      a.box(0,0,0,.06,.36,.06,color);a.pop()
    }
  }
  a.pop()
  if(hit)return 'E · Throw at gear'
  if(impact.kind==='hand')return 'Wait for the hand to pass'
  return 'Turn toward a gear until the arc turns yellow'
}
