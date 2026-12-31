import { capsule, handBoxes } from '../shared/collision'
import { bells, clock, lift, waves } from '../shared/boss'
import type {Game,Point} from '../shared/game'
import type {Movement} from './movement'
import type {Art} from './art'

// Project the simulation's own bounds, including occluded edges, over WebGL.
const enabled=new URLSearchParams(location.search).has('colliders')
let canvas:HTMLCanvasElement|undefined
type Position=Point & {y:number}
export function collisionDebug(a:Art,g:Game,m:Movement,id:string){
  if(!enabled)return
  if(!canvas){
    canvas=document.createElement('canvas')
    canvas.style.cssText='pointer-events:none;position:fixed;inset:0;z-index:2'
    document.getElementById('hud')!.append(canvas)
  }
  canvas.width=innerWidth;canvas.height=innerHeight
  if(!g.boss||g.boss.age<0)return
  const ctx=canvas.getContext('2d')!
  ctx.lineWidth=1.35
  function path(points:Position[],color:string){
    let start=true
    ctx.beginPath()
    for(const p of points){
      const s=a.project(p.x,p.y,p.z)
      if(!s){start=true;continue}
      if(start)ctx.moveTo(s.x,s.y)
      else ctx.lineTo(s.x,s.y)
      start=false
    }
    ctx.strokeStyle=color
    ctx.stroke()
  }
  function circle(p:Point,y:number,r:number,color:string){
    path(Array.from({length:49},(_,i)=>({x:p.x+r*Math.sin(i*Math.PI/24),y,z:p.z+r*Math.cos(i*Math.PI/24)})),color)
  }
  function box(p:Position&{angle?:number,w:number,d:number,h:number,circular?:boolean},color:string){
    const c=Math.cos(p.angle??0),s=Math.sin(p.angle??0)
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]]
    const base=corners.map(([x,z])=>({x:p.x+(x*p.w*c+z*p.d*s)/2,z:p.z+(z*p.d*c-x*p.w*s)/2,y:p.y-p.h/2}))
    const top=base.map(q=>({...q,y:q.y+p.h}))
    if(p.circular){
      for(const y of [base[0].y,top[0].y])circle(p,y,p.w/2,color)
    }else {
      path(base,color);path(top,color)
      for(let i=0;i<4;i++)path([base[i],top[i]],color)
    }
  }
  circle({x:0,z:0},0,clock.radius,'#b6ffff')
  for(const b of m.boxes)box(b,'#52fff2bb')
  for(const b of handBoxes(g))box(b,'#ff599d')
  for(const r of waves(g))if(r>0)for(const sign of [-1,1])circle({x:0,z:0},.36,r+sign*clock.waveWidth,'#ff599d')
  for(const p of g.players){
    const q=p.id===id&&!p.down?m:p
    const {radius:r,height:h}=capsule
    const col=p.down?'#ffabfc':'#b4ff5b'
    if(p.down){circle(q,0,2.6,col);continue}
    for(const y of [r,h-r])circle(q,q.y+y,r,col)
    for(const u of [0,Math.PI/2]){
      const points=[]
      for(let i=0;i<=32;i++){
        const v=i*Math.PI/16
        points.push({x:q.x+r*Math.cos(v)*Math.cos(u),z:q.z+r*Math.cos(v)*Math.sin(u),y:q.y+(i<=16?h-r:r)+r*Math.sin(v)})
      }
      path([...points,points[0]],col)
    }
  }
  if(g.boss.phase===2)for(const q of bells)circle(q,lift(g).height,2.1,'#ffec59')
  for(const o of g.pillows){
    box({...o,w:.88,d:.88,h:.58},'#ffef82')
    if(!o.holder&&!o.thrownBy)circle(o,0,2.2,'#ffef8280')
  }
}
