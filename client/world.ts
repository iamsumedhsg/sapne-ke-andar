import { lids,steam } from '../shared/kitchen'
import { platforms,locked,shortcut } from '../shared/layout'
import type { Game,Player } from '../shared/game'
import { Art } from './art'
import { bed,hero } from './characters'
import { scenery } from './scenery'
import type { Movement,Box } from './movement'
const gold='#ffcb4b',light='#fff19c',wood='#8a3c58',blue='#463080'
function gate(a:Art,open:boolean,t:number){
  a.push(0,0,-12.7)
  a.box(0,1.71,0,4.6,3.5,.62,blue)
  a.ball(0,3.4,0,4.7,4.6,.7,blue)
  a.ring(0,3.35,0,2.4,.33,wood)
  a.ring(0,3.35,.19,2.29,.13,gold)
  a.ball(0,3.36,.26,4.26,4.3,.32,open?'#76ffea':'#301865')
  a.box(0,1.68,.34,4.25,3.4,.18,open?'#76ffea':'#301865')
  for(const side of [-1,1]){
    a.push(side*2.38,0,0)
    a.cyl(0,1.75,0,.38,3.5,wood)
    for(const y of [.28,3.2])a.cyl(0,y,0,.54,.5,'#df6168')
    for(const y of [.08,.55,2.9,3.53])a.cyl(0,y,0,.57,.14,gold)
    a.ball(0,3.9,0,.61,.73,.61,gold)
    a.pop()
  }
  a.star(0,5.84,.3,.69,gold)
  for(let i=0;i<11;i++){
    const r=i*Math.PI/10
    a.ball(Math.cos(r)*2.5,3.35+Math.sin(r)*2.5,.34,.2,.2,.2,light)
  }
  if(open){
    for(let i=0;i<5;i++)a.ring(0,2.65,.52,.1+(t+i*.4)%1.9,.03*(.1+(t+i*.4)%1.9),light)
  }else{
    a.ring(0,2.97,.53,.46,.126,gold);a.box(0,2.32,.55,1.42,1,.35,gold)
    a.ball(0,2.43,.72,.37,.37,.1,blue);a.box(0,2.22,.72,.16,.32,.1,blue)
  }
  a.pop()
}
function carpet(a:Art,x:number,z:number,w:number,d:number){
  a.box(x,.018,z,w,.025,d,'#672964')
  a.box(x,.035,z,w-.18,.02,d-.18,'#e35372')
  a.box(x,.046,z,w-.48,.02,d-.48,'#ffd369')
  a.box(x,.057,z,w-.58,.02,d-.58,'#b32f64')
  for(const s of [-1,1])for(let j=0;j<18;j++)a.box(x+w*((j+.5)/18-.5),.02,z+s*(d/2+.1),.16,.03,.24,'#fff1b0')
  a.push(x,.077,z,0,-Math.PI/2)
  a.ring(0,0,0,1.66,.04,gold)
  for(let i=0;i<12;i++){
    a.push(0,0,0,0,0,i*Math.PI/6);a.ball(0,1,0,.42,1.03,.024,'#f97975');a.ball(0,1.9,0,.13,.13,.04,gold);a.pop()
  }
  a.star(0,0,0,.63,gold)
  a.pop()
}
export function room(a:Art,t:number,g:Game,open:boolean,eye:number[],boxes:Box[]){
  const {stage,sleep}=g
  scenery(a,t,stage,eye)
  const floors=[['#aa90db','#bca4ed'],['#80b8bb','#9acec4'],['#cd946f','#e8af86'],['#dc9162','#efb26b'],['#a794dc','#96bae0'],['#3283a9','#4899be'],['#bb4b67','#d15a70'],['#43a363','#52b26e'],['#df9a63','#ebab73']]
  a.box(0,-.51,0,28, .92,28,'#685098')
  for(let i=0;i<14;i++)for(let j=0;j<14;j++){
    a.box(i*2-13,-.097,j*2-13,1.985,.194,1.985,floors[stage-1][(i+j)%2])
    if(stage!==8&&i%2&&j%2){
      a.push(i*2-14,.004,j*2-14,.785);a.box(0,0,0,.22,.01,.22,blue);a.pop()
    }
  }
  if(stage<=5){
    carpet(a,0,7.7,6,5.3)
    carpet(a,-5,-3.9,6.5,4.5)
    const restless=Math.max(0,1-sleep/45)
    a.push(-5,.06*restless,-3.9,0,.04*restless*Math.sin(t*7));bed(a,t*(1+restless));a.pop()
  }
  if(stage===9){
    lids(g).forEach((b,i)=>{
      const status=steam(g,i)
      const color=status==='cool'?'#30e2c3':status==='warning'?'#ffbd22':'#ff4335'
      a.push(b.x,b.h,b.z)
      a.box(0,-.15,0,b.w,.3,b.d,'#49516f')
      a.box(0,-.04,0,b.w+.05,.08,b.d+.05,color)
      a.cyl(0,.025,0,1.55,.05,'#86acc3')
      a.star(0,.14,0,.43,color)
      if(status!=='cool'){
        for(let n=0;n<9;n++){
          const h=(n*.63+t*3)%2
          a.ball(Math.cos(n*3)*1.26,.24+h*(status==='hot'?1:.22),Math.sin(n*3)*1.26,
            .55,.75,.55,status==='hot'?'#fff6da':color)
        }
      }
      a.pop()
    })
  }
  gate(a,open,t)
  if(locked(g)){
    const {w,h,z}=shortcut
    for(const s of [-1,1]){
      a.box(s*w/2,h/2,z,.24,h,.46,wood)
      a.ball(s*w/2,h,z,.45,.45,.45,gold)
    }
    for(const y of [.3,1.5,2.8])a.box(0,y,z,w,.14,.18,'#ff5267')
    for(let i=-3;i<=3;i++)a.box(i,1.5,z,.08,2.6,.08,wood)
    a.ring(0,1.85,z+.2,.4,.09,gold)
    a.box(0,1.35,z+.2,1,.78,.3,gold)
  }
  for(const {x,z,w,h} of boxes.slice(0,platforms.length)){
    a.push(x,0,z)
    a.box(0,.019,0,w+.23,.02,w+.23,'#745da2')
    a.box(0,h/2,0,w,h,w,wood)
    a.box(0,h*.31,0,w+.04,.08,w+.04,gold)
    a.box(0,h-.065,0,w+.04,.13,w+.04,gold)
    a.box(0,h-.01,0,w-.13,.08,w-.13,'#0095a8')
    for(const s of [-1,1])for(const r of [-1,1])a.ball(s*(w/2-.25),h+.03,r*(w/2-.25),.17,.08,.17,gold)
    a.pop()
  }
}
// Keep only the last pose per seat. Snapshots replace Player objects 20 times
// a second, but the spring and knockdown pose should continue across packets.
type Pose={id:string,last:number,grounded:boolean,down:boolean,dash:boolean,bumps:number,
  fall:number,scale:number,impact:number,amplitude:number,hit:number}
const poses:Pose[]=[]
export function avatar(a:Art,p:Pick<Movement,'x'|'y'|'z'|'yaw'|'moving'|'grounded'>,slot:number,t:number,carry=false,sing=false,down=false,player?:Player){
  a.push(p.x,p.y,p.z,p.yaw)
  let fall=Number(down),flinch=0
  {
    const id=player?.id??'',bumps=player?.bumps??0,dash=!!player?.dashing
    let pose=poses[slot]
    if(!pose||id!==pose.id||t-pose.last>.35||t<pose.last){
      pose=poses[slot]={id,last:t,grounded:p.grounded,down,dash,bumps,fall,
        scale:down ? .91 : 1,impact:t,amplitude:0,hit:-1}
    }
    const dt=t-pose.last
    const hit=bumps>pose.bumps||down&&!pose.down
    if(hit)pose.hit=t
    let impulse=0
    if(hit)impulse=-.115
    else if(pose.down&&!down)impulse=.047
    else if(p.grounded!==pose.grounded)impulse=p.grounded ? -.087 : .041
    else if(dash&&!pose.dash)impulse=-.055
    if(impulse){
      pose.impact=t
      pose.amplitude=impulse
    }
    pose.last=t;pose.grounded=p.grounded;pose.down=down;pose.bumps=bumps;pose.dash=dash
    pose.fall+=(fall-pose.fall)*(1-Math.exp(-16*dt))
    fall=pose.fall
    const target=down ? .91 : dash ? .964 : p.grounded ? 1 : 1.027
    pose.scale+=(target-pose.scale)*(1-Math.exp(-21*dt))
    const age=t-pose.impact
    const bounce=pose.amplitude*Math.sin(age*34)*Math.exp(-age*11)*1.55
    flinch=Math.max(0,1-(t-pose.hit)/.28)
    // Ease between poses with a brief hold, without stepping the camera or physics.
    const frame=t*20,u=frame-Math.floor(frame)
    t=(Math.floor(frame)+u*u*(3-2*u))/20
    const stride=p.grounded&&!down ? .029*p.moving*Math.cos(26*(t+slot*2)) : 0
    a.squash(Math.max(.865,Math.min(1.055,pose.scale+bounce-stride)))
  }
  hero(a,slot,t,p.moving,!p.grounded,carry,sing,down,fall,flinch)
  a.pop()
}

