import { clock, gears, hands, lift, liftDeck, numbers, pad, radial } from './boss.ts'
import type { Game, Point } from './game.ts'

export const capsule={radius:.425,height:1.8}
type Bounds=Point & {y:number,w:number,h:number,d:number,angle?:number,circular?:boolean,index?:number}
export type BossSolid=Bounds & {kind:'lift'|'pad'|'gear'|'body'|'number'}
export type HandBox=Bounds & {kind:'hand',part:'shaft'|'head',index:number,angle:number}
export const padTop=(g:Game,id:string)=>g.boss!.pressed.includes(id)?.30:.47

export function bossSolids(g:Game):BossSolid[]{
  const b=g.boss!
  const boxes:BossSolid[]=numbers.map((q,index)=>({...q,index,kind:'number'}))
  // Case and feet are narrower near the floor. The wind-up key projects behind it.
  boxes.push(
    {kind:'body',x:0,y:.59,z:.08,w:3.88,d:1.4,h:1.18},
    {kind:'body',x:0,y:3.32,z:.19,w:4.54,d:1.9,h:4.4},
    {kind:'body',x:0,y:3.32,z:1.32,w:3.62,d:.41,h:1.12},
    {kind:'body',x:0,y:3.32,z:-1,w:1.9,d:.63,h:1.95}
  )
  for(const x of [-2,2])boxes.push({kind:'body',x,y:5.87,z:0,w:2.12,d:2.12,h:1.49})
  if(b.phase===1)gears.forEach((q,index)=>boxes.push({
    ...q,index,kind:'gear',y:1.55,w:2.22,h:2.22,d:.46
  }))
  if(b.phase===2){
    const {width,from,to}=liftDeck
    boxes.push({kind:'lift',x:0,y:lift(g).height-.22,z:(from+to)/2,w:width,d:to-from,h:.44})
  }
  if(b.phase===3&&b.age>=b.readyAt&&b.ending<0)g.players.forEach((p,index)=>{
    const h=padTop(g,p.id)
    boxes.push({...pad(g,p.id),index,kind:'pad',circular:true,h,y:h/2,w:clock.padRadius*2,d:clock.padRadius*2})
  })
  return boxes
}
export function handBoxes(g:Game,age=g.boss!.age):HandBox[]{
  return hands(g,age).flatMap(({angle,length},index):HandBox[]=>[
    {...radial(angle,length/2),angle,index,kind:'hand',part:'shaft',w:.69,d:length,y:.31,h:.42},
    {...radial(angle,length-.45),angle,index,kind:'hand',part:'head',w:1.64,d:.9,y:.30,h:.6}
  ])
}
export function clearance(p:Point,box:Bounds){
  const x=p.x-box.x,z=p.z-box.z
  if(box.circular)return Math.max(0,Math.hypot(x,z)-box.w/2)
  const c=Math.cos(box.angle??0),s=Math.sin(box.angle??0)
  return Math.hypot(Math.max(0,Math.abs(x*c-z*s)-box.w/2),Math.max(0,Math.abs(x*s+z*c)-box.d/2))
}
