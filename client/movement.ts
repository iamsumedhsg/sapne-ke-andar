import {clock} from '../shared/boss.ts'
import {capsule,clearance,type BossSolid} from '../shared/collision.ts'
import type {Pose} from '../shared/game.ts'
export type Box = Omit<BossSolid,'kind'> & {kind?:BossSolid['kind']}
type Point = [number,number,number]
const {radius,height}=capsule
const clamp = (x:number, a:number, b:number) => Math.max(a, Math.min(x,b))

function local(x:number,z:number,b:Box){
  const c=Math.cos(b.angle??0),s=Math.sin(b.angle??0)
  return {x:c*x-s*z,z:c*z+s*x,c,s}
}

// Ray vs box expanded by the camera's near-plane margin.
function clip(origin:Point, ray:Point, limit:number, b:Box) {
  if(b.angle){
    const p=local(origin[0]-b.x,origin[2]-b.z,b),v=local(ray[0],ray[2],b)
    origin=[p.x+b.x,origin[1],p.z+b.z]
    ray=[v.x,ray[1],v.z]
  }
  const center = [b.x,b.y,b.z], size = [b.w,b.h,b.d]
  let enter = 0, exit = limit
  for (let i = 0; i < 3; ++i) {
    const diff = center[i]-origin[i], half = size[i]/2 + .19
    if (Math.abs(ray[i]) < .00001) {
      if (Math.abs(diff) > half) return limit
    } else {
      const start = (diff-half)/ray[i], end = (diff+half)/ray[i]
      enter = Math.max(enter, Math.min(start,end))
      exit = Math.min(exit, Math.max(start,end))
      if (enter > exit) return limit
    }
  }
  return enter
}

export class Movement {
  x = 0; y = 0; z = 0; yaw = Math.PI
  moving = 0; grounded = true
  arena = false
  tilt = 0; speedScale = 1
  boxes: Box[] = []
  held = new Set<string>()
  onAction: (code: string)=>void = () => {}
  private active = false
  private vx = 0; private vy = 0; private vz = 0
  private jumpBuffer = 0; private grace = .1
  private dashTime = 0; private cooldown = 0; private stun = 0
  private orbit = 0; private pitch = .28; private zoom = 6.7
  private arm = this.zoom
  private freeEye: Point|null = null
  private touch = document.createElement('div')
  private stickX = 0; private stickY = 0
  private knob = document.createElement('span')
  private drag?: {id:number,x:number,y:number}

  get enabled() { return this.active }
  set enabled(value:boolean) {
    this.active = value
    this.touch.hidden = !value
    if (!value) this.clearInput()
  }
  get dashing() { return this.dashTime > 0 }
  get spectator() { return this.freeEye !== null }
  set spectator(value:boolean) {
    if (value === this.spectator) return
    this.freeEye = value ? this.camera().eye : null
    if (!value) this.pitch = clamp(this.pitch, -.14, 1.25)
    this.touch.classList.toggle('flying', value)
    this.touch.querySelectorAll('button').forEach((b,i) => {
      if (i < 2) b.textContent = value ? ['Up','Down'][i] : ['Jump','Dash'][i]
    })
    this.clearInput()
  }

  constructor(canvas: HTMLCanvasElement) {
    const codes = new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight',
      'Space','ShiftLeft','ShiftRight','KeyE','KeyQ','KeyF'])
    window.addEventListener('keydown', e => {
      if (!this.active || !codes.has(e.code) || e.altKey || e.ctrlKey || e.metaKey) return
      if ((e.target as HTMLElement)?.matches?.('input,textarea,[contenteditable]')) return
      e.preventDefault()
      if (!e.repeat) this.press(e.code)
    })
    window.addEventListener('keyup', e => this.held.delete(e.code))
    window.addEventListener('blur', () => this.clearInput())
    canvas.style.touchAction = 'none'
    canvas.addEventListener('contextmenu', e => { if (this.active) e.preventDefault() })
    canvas.addEventListener('pointerdown', e => {
      if (!this.active || this.drag) return
      canvas.setPointerCapture(e.pointerId)
      this.drag = {id:e.pointerId, x:e.clientX, y:e.clientY}
    })
    canvas.addEventListener('pointermove', e => {
      const d = this.drag
      if (!d || d.id !== e.pointerId) return
      const sensitivity = e.pointerType === 'touch' ? .008 : .005
      this.orbit -= (e.clientX - d.x) * sensitivity
      this.pitch = clamp(this.pitch + (e.clientY - d.y) * sensitivity,
        this.spectator ? -1.48 : -.14, this.spectator ? 1.48 : 1.25)
      d.x = e.clientX; d.y = e.clientY
    })
    canvas.addEventListener('lostpointercapture', e => {
      if (this.drag?.id === e.pointerId) this.drag = undefined
    })
    canvas.addEventListener('wheel', e => {
      if (!this.active || this.spectator) return
      e.preventDefault()
      this.zoom = clamp(this.zoom + e.deltaY * (e.deltaMode ? .3 : .009), 2.6, 11)
    }, { passive: false })
    this.installTouchControls()
  }

  reset(x:number,z:number) {
    this.clearInput()
    this.x = x; this.y = 0; this.z = z; this.yaw = Math.PI
    this.vx = this.vy = this.vz = this.moving = 0
    this.dashTime = this.cooldown = this.stun = this.tilt = 0
    this.grace = .1; this.grounded = true
    this.spectator = false
    this.orbit = 0; this.pitch = this.arena ? .29 : .28; this.arm = this.zoom = this.arena?10.6:6.7
  }

  knockback(vx:number,vz:number,vy = 6) {
    this.vx = vx; this.vz = vz; this.vy = vy
    this.dashTime = this.grace = 0
    this.grounded = false; this.stun = .25
  }

  // Keep the camera and held keys during server-directed knockback, but
  // discard local momentum so an old dash cannot resume on landing.
  forcedPose(p:Pose){
    this.x=p.x;this.y=p.y;this.z=p.z;this.grounded=p.grounded
    this.vx=this.vy=this.vz=this.moving=this.jumpBuffer=this.dashTime=this.stun=0
    this.grace=0
  }

  carryOnLift(next:Box[]){
    const old=this.boxes.find(b=>b.kind==='lift'), deck=next.find(b=>b.kind==='lift')
    if(!old||!deck||clearance(this,old)>0)return
    const before=old.y+old.h/2,after=deck.y+deck.h/2
    // Transfer displacement between rendered decks, even when several
    // snapshots were missed. Catch a rising deck crossing a jump, too.
    if(this.grounded&&Math.abs(this.y-before)<.01){
      this.x+=deck.x-old.x;this.z+=deck.z-old.z;this.y=after
    }else if(this.y>=before&&this.y<after){
      this.y=after
      if(this.vy<=0){this.grounded=true;this.vy=0}
    }
  }

  private clearInput() {
    this.held.clear()
    this.jumpBuffer = this.stickX = this.stickY = 0
    this.knob.style.transform = ''
    this.drag = undefined
  }

  private press(code:string) {
    if (!this.active || this.held.has(code)) return
    this.held.add(code)
    if (this.spectator) return
    if (code === 'Space') this.jumpBuffer = .14
    if (code.startsWith('Shift') && this.cooldown <= 0 && this.stun <= 0) {
      const [x,z] = this.intent()
      if (x || z) this.yaw = Math.atan2(x,z)
      this.vx = 16 * Math.sin(this.yaw); this.vz = 16 * Math.cos(this.yaw)
      this.dashTime = .16; this.cooldown = 1
    }
    this.onAction(code)
  }

  private intent() {
    const down = (a:string,b:string) => Number(this.held.has(a) || this.held.has(b))
    const u = down('KeyD','ArrowRight') - down('KeyA','ArrowLeft') + this.stickX
    const v = down('KeyS','ArrowDown') - down('KeyW','ArrowUp') + this.stickY
    const r = Math.max(1, Math.hypot(u,v)), c = Math.cos(this.orbit), s = Math.sin(this.orbit)
    return [(u*c + v*s)/r, (v*c - u*s)/r]
  }

  update(dt:number) {
    if (!this.active || dt <= 0) return
    dt = Math.min(dt,.1)
    const [x,z] = this.intent()
    if (this.freeEye) {
      const up = Number(this.held.has('Space')) - Number(this.held.has('ShiftLeft') || this.held.has('ShiftRight'))
      this.freeEye[0] = clamp(this.freeEye[0] + x*dt*9, -18, 18)
      this.freeEye[1] = clamp(this.freeEye[1] + up*dt*8, .35, 18)
      this.freeEye[2] = clamp(this.freeEye[2] + z*dt*9, -18, 18)
      return
    }
    this.arm += (this.zoom - this.arm) * (1 - Math.exp(-9 * dt))
    const steps = Math.ceil(dt*120)
    for (let i = 0; i < steps; i++) this.step(dt/steps,x,z)
  }

  private step(dt:number,x:number,z:number) {
    if (this.grounded) this.grace = .1
    if (this.jumpBuffer > 0 && this.grace > 0 && this.stun <= 0) {
      this.vy = 9.6
      this.jumpBuffer = this.grace = 0
    }
    if (!this.dashing && this.stun <= 0) {
      const blend = 1 - Math.exp(-dt * (this.grounded ? 21 : 8))
      this.vx += (x * 5.9 * this.speedScale + this.tilt * 10 - this.vx) * blend
      this.vz += (z * 5.9 * this.speedScale - this.vz) * blend
      if (x || z) {
        const delta = Math.atan2(x,z) - this.yaw
        this.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * blend
      }
    }
    this.stun -= dt; this.jumpBuffer -= dt; this.grace -= dt
    this.dashTime -= dt; this.cooldown -= dt
    this.vy -= 25*dt
    const previousY=this.y
    this.x += this.vx * dt; this.y += this.vy * dt; this.z += this.vz * dt
    this.grounded = false
    for(const b of this.boxes){
      if(b.kind)this.resolveArena(b,previousY)
      else this.resolve(b)
    }
    if(this.arena){
      // Hold at the lip while the server resolves the fall.
      const r=Math.hypot(this.x,this.z),edge=clock.radius+.05
      if(r>edge){this.x*=edge/r;this.z*=edge/r}
    }else{
      const edge=14-radius
      this.x=clamp(this.x,-edge,edge);this.z=clamp(this.z,-edge,edge)
    }
    if (this.y <= 0) {
      this.grounded = true; this.y = this.vy = 0
    }
    this.moving = Math.min(1, Math.hypot(this.vx, this.vz) / 5.9)
  }

  // Recheck support on every substep so a dash off the end cannot drag
  // the floor along with it. Low buttons are walkable from every side.
  private resolveArena(b:Box,previousY:number){
    const top=b.y+b.h/2,bottom=b.y-b.h/2
    if(this.y>top||this.y+height<bottom)return
    const gap=clearance(this,b)
    if(gap>=radius)return
    const step=b.kind==='pad'||b.kind==='lift'&&top<=clock.boardHeight+.01
    if(step||previousY>=top-.001){
      if(this.vy<=0&&gap===0){
        this.y=top;this.vy=0;this.grounded=true
      }
      return
    }
    // A jump below the hand meets its underside. When a lowering hand
    // runs out of headroom, slide the player clear of it and the King.
    if(bottom>=height&&gap===0&&previousY<bottom){
      this.y=bottom-height;this.vy=Math.min(0,this.vy)
      return
    }
    const q=local(this.x-b.x,this.z-b.z,b)
    const w=b.w/2,d=b.d/2
    let dx=q.x-clamp(q.x,-w,w),dz=q.z-clamp(q.z,-d,d),depth=radius-gap
    if(gap===0){
      const side=w-Math.abs(q.x),end=d-Math.abs(q.z)
      // Both short ends meet solid obstacles (the King and the numeral 6).
      if(side<end||b.kind==='lift'){
        dx=q.x<0?-1:1;depth+=side
      }else{
        dz=q.z<0?-1:1;depth+=end
      }
    }else{
      dx/=gap;dz/=gap
    }
    const nx=q.c*dx+q.s*dz,nz=q.c*dz-q.s*dx
    this.x+=nx*depth;this.z+=nz*depth
    const inward=Math.min(0,nx*this.vx+nz*this.vz)
    this.vx-=nx*inward;this.vz-=nz*inward
  }

  // Closest points on the capsule's vertical spine and the solid box.
  private resolve(b:Box) {
    const tx = this.x-b.x, tz = this.z-b.z
    if (Math.abs(tx) >= b.w/2+radius || Math.abs(tz) >= b.d/2+radius) return
    const dx = tx - clamp(tx,-b.w/2,b.w/2), dz = tz - clamp(tz,-b.d/2,b.d/2)
    const dy = Math.max(0,this.y+radius-b.y-b.h/2) + Math.min(0,this.y+height-radius-b.y+b.h/2)
    const d = Math.hypot(dx,dy,dz)
    if (d >= radius) return
    // A moving obstacle or a respawn can put the capsule spine inside a box.
    if (d === 0) {
      if (b.w/2-Math.abs(tx) < b.d/2-Math.abs(tz)) {
        this.x = b.x + (tx < 0 ? -1 : 1) * (b.w/2+radius); this.vx = 0
      } else {
        this.z = b.z + (tz < 0 ? -1 : 1) * (b.d/2+radius); this.vz = 0
      }
      return
    }
    const nx = dx/d, ny = dy/d, nz = dz/d
    this.x += nx*(radius-d); this.y += ny*(radius-d); this.z += nz*(radius-d)
    const inward = Math.min(0, nx*this.vx + ny*this.vy + nz*this.vz)
    this.vx -= nx*inward; this.vy -= ny*inward; this.vz -= nz*inward
    if (ny > .62) this.grounded = true
  }

  camera(): {eye: Point, target: Point} {
    const center: Point = [this.x, this.y + (this.arena?2.48:1.2), this.z]
    if(this.arena)for(const b of this.boxes){
      const under=b.y-b.h/2
      if(under>=this.y+height&&clearance(this,b)<=.2)center[1]=Math.min(center[1],under-.25)
    }
    const offset = (p: Point, v: Point, scale:number): Point =>
      [p[0]+v[0]*scale, p[1]+v[1]*scale, p[2]+v[2]*scale]
    const direction = (pitch:number): Point => [
      Math.sin(this.orbit)*Math.cos(pitch), Math.sin(pitch), Math.cos(this.orbit)*Math.cos(pitch)
    ]
    let dir = direction(this.pitch)
    if (this.freeEye) return {eye:this.freeEye, target:offset(this.freeEye,dir,-1)}
    const viewDistance = (v: Point) => this.boxes.reduce((d,b) => clip(center,v,d,b), this.zoom)
    let distance = viewDistance(dir)
    // Backed against a wall, trade horizontal reach for elevation. Keep
    // the eye outside the avatar without crossing the obstruction.
    const minArm = 2.55
    if (distance < minArm) {
      const pitch = Math.min(1.50, Math.acos(distance*Math.cos(this.pitch)/minArm))
      const lifted = direction(pitch)
      const high = Math.min(viewDistance(lifted), minArm)
      if (high > distance) { dir = lifted; distance = high }
      if(this.arena&&distance<minArm){
        // Under the hand, aiming higher would drive the camera into the
        // underside and leave the eye embedded in the avatar's hat.
        const level=direction(0),reach=viewDistance(level)
        if(reach>distance){dir=level;distance=reach}
      }
    }
    this.arm = Math.max(.08, Math.min(this.arm,distance))
    const eye = offset(center,dir,this.arm)
    eye[1] = Math.max(.22,eye[1])
    return {eye,target:center}
  }

  private installTouchControls() {
    const ui = this.touch
    ui.id = 'dream-controls'
    ui.hidden = true
    ui.innerHTML = `<style>
      #dream-controls {display:none; position:fixed; inset:0; z-index:5; pointer-events:none; user-select:none; --u:clamp(42px, 9vmin, 62px)}
      @media (any-pointer:coarse){ #dream-controls:not([hidden]) {display:block} }
      #dream-controls button, #dream-controls div {position:absolute; padding:0; display:grid; place-items:center; pointer-events:auto; touch-action:none; border:2px solid #fffe; color:white; border-radius:50%; background:#311951aa; box-shadow:0 3px 0 #1b0e4a88; font:bold 13px system-ui; width:var(--u);height:var(--u)}
      #dream-controls button:active {background:#713cd9}
      #dream-controls div {left:max(6%,env(safe-area-inset-left));bottom:9%;width:calc(var(--u)*2.25);height:calc(var(--u)*2.25);background:#22153344}
      #dream-controls span {width:44%;height:44%;background:#fffe; border-radius:50%}
      #dream-controls.flying button:nth-of-type(n+3) {display:none}
    </style>`
    const pad = document.createElement('div')
    pad.append(this.knob); ui.append(pad)
    const steer = (e:PointerEvent) => {
      const b = pad.getBoundingClientRect()
      const x = e.clientX - b.x - b.width/2, y = e.clientY - b.y - b.height/2
      const r = Math.max(Math.hypot(x,y), b.width*.28)
      this.stickX = x/r; this.stickY = y/r
      this.knob.style.transform = `translate(${64*x/r}%,${64*y/r}%)`
    }
    pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); steer(e) }
    pad.onpointermove = e => { if (pad.hasPointerCapture(e.pointerId)) steer(e) }
    pad.onlostpointercapture = () => {
      this.knob.style.transform = ''; this.stickX = this.stickY = 0
    }
    const button = (code:string,label:string,x:number,y:number) => {
      const b = document.createElement('button')
      b.type = 'button'; b.textContent = label
      b.style.right = `calc(max(4%,env(safe-area-inset-right)) + var(--u)*${x})`
      b.style.bottom = `calc(7% + var(--u)*${y})`
      b.onpointerdown = e => { b.setPointerCapture(e.pointerId); this.press(code) }
      b.onlostpointercapture = () => this.held.delete(code)
      ui.append(b)
    }
    button('Space','Jump',0,0); button('ShiftLeft','Dash',1.23,0)
    button('KeyE','Use',.25,1.25); button('KeyF','Sing',1.5,1.25); button('KeyQ','Ping',0,2.5)
    document.body.append(ui)
  }
}

