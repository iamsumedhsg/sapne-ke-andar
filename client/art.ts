import { RenderTarget, Renderer, Program, Geometry, Box, Sphere, Cylinder, Torus, Mesh, Camera, Mat4, Vec3, Transform, Triangle, Plane } from 'ogl'

import { clayFragment, fingerprints, softBox, softStar } from './clay'
const X=new Vec3(1,0,0),Y=new Vec3(0,1,0),Z=new Vec3(0,0,1)
const vertex=`
attribute vec3 position,normal,tint;
attribute mat4 model;
uniform mat4 viewMatrix, projectionMatrix;
varying vec3 col,n,p;
varying vec3 local;
void main(){
  mat3 m=mat3(model);
  local=position*vec3(length(m[0]),length(m[1]),length(m[2]));
  n=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
  col=tint;
  p=(model*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
type Batch={count:number, geo:Geometry, models:Float32Array, colors:Float32Array}
export class Art {
  renderer:Renderer
  camera:Camera
  scene=new Transform()
  program:Program
  private transforms=[new Mat4()]
  private depth=0
  private model=new Mat4()
  private v=new Vec3()
  private batches=new Map<string,Batch>()
  private cube:Batch
  private sphere:Batch
  private closeSphere:Batch
  private detail:Batch
  private gem:Batch
  private sky:Program
  private lightScene=new Transform()
  private halo:Batch
  private shadowScene=new Transform()
  private shadowProgram:Program
  private shadowMap:RenderTarget
  constructor(canvas:HTMLCanvasElement){
    this.renderer=new Renderer({canvas,antialias:true,dpr:1,alpha:false})
    const gl=this.renderer.gl
    this.camera=new Camera(gl,{fov:54,near:.06,far:140})
    // Project onto the floor along the light ray. The highest surface wins the depth test.
    this.shadowMap=new RenderTarget(gl,{width:1024,height:1024})
    this.shadowProgram=new Program(gl,{cullFace:false,vertex:`
      attribute vec3 position;
      attribute mat4 model;
      varying float strength;
      void main(){
        vec3 p=(model*vec4(position,1.)).xyz;
        strength=p.y*.1;
        gl_Position=vec4((p.xz+p.y*vec2(.53,-.45))/18.,1.-2.*strength,1.);
      }`,fragment:`precision highp float;
      varying float strength;
      void main(){gl_FragColor=vec4(strength,0.,0.,1.);}`})
    this.program=new Program(gl,{vertex,fragment:clayFragment,cullFace:false,
      uniforms:{heights:{value:this.shadowMap.texture},grain:{value:fingerprints(gl)}}})
    // Draw light after the opaque pass, with depth testing, so walls and
    // players can occlude the halo but the light never casts a shadow.
    const glow=new Program(gl,{depthWrite:false,cullFace:false,transparent:true,vertex:`
      attribute vec3 position,tint;
      attribute mat4 model;
      uniform mat4 projectionMatrix,viewMatrix;
      varying vec2 v;
      varying vec3 col;
      void main(){
        col=tint; v=position.xy*3.3;
        gl_Position=projectionMatrix*viewMatrix*model*vec4(position,1.);
      }`,fragment:`
      precision mediump float;
      varying vec2 v;
      varying vec3 col;
      void main(){
        float d=abs(length(v)-1.);
        float falloff=.78*exp(-d*11.)+.22*exp(-d*4.5);
        gl_FragColor=vec4(col,falloff*(1.-smoothstep(.5,.65,d)));
      }`})
    glow.setBlendFunc(gl.SRC_ALPHA,gl.ONE)
    this.halo=this.add('halo',new Plane(gl),48,glow)
    this.cube=this.add('box',softBox(gl),2750)
    this.sphere=this.add('sphere',new Sphere(gl,{radius:.5,widthSegments:14,heightSegments:10}),1200)
    this.detail=this.add('detail',new Box(gl),2750)
    this.closeSphere=this.add('closeSphere',new Sphere(gl,{radius:.5,widthSegments:28,heightSegments:20}),160)
    this.gem=this.add('star',softStar(gl),500)
    this.sky=new Program(gl,{depthTest:true,depthWrite:false,uniforms:{pitch:{value:0},heat:{value:0}},
      vertex:`attribute vec2 position;varying float h;void main(){h=position.y;gl_Position=vec4(position,.99998,1.);}`,
      fragment:`precision highp float;varying float h;uniform float pitch,heat;
      void main(){
        float y=h*.51+pitch;
        vec3 night=mix(vec3(.99,.68,.88),vec3(.36,.39,.875),smoothstep(-.27,.23,y));
        night=mix(night,vec3(.045,.05,.33),smoothstep(.09,.65,y));
        gl_FragColor=vec4(mix(night,vec3(1.,.59,.25),heat),1.);
      }`})
    const sky=new Mesh(gl,{geometry:new Triangle(gl),program:this.sky,frustumCulled:false})
    sky.renderOrder=-1;sky.setParent(this.scene)
    const resize=()=>{
      // Bound the fill cost even on high-DPI phones and 4K monitors.
      const budget=matchMedia('(any-pointer:coarse)').matches?1050000:2100000
      this.renderer.dpr=Math.min(devicePixelRatio,1.5,Math.sqrt(budget/(innerWidth*innerHeight)))
      this.renderer.setSize(innerWidth,innerHeight)
      this.camera.perspective({aspect:innerWidth/innerHeight,fov:innerWidth<innerHeight?69:54})
    }
    window.addEventListener('resize',resize);resize()
  }
  private add(name:string,geo:Geometry,capacity:number,program=this.program){
    const models=new Float32Array(16*capacity), colors=new Float32Array(3*capacity)
    geo.addAttribute('model',{size:16,instanced:1,data:models})
    geo.addAttribute('tint',{size:3,instanced:1,data:colors})
    const mesh=new Mesh(this.renderer.gl,{geometry:geo,program,frustumCulled:false})
    mesh.setParent(program===this.program?this.scene:this.lightScene)
    if(program===this.program)new Mesh(this.renderer.gl,{geometry:geo,program:this.shadowProgram,frustumCulled:false}).setParent(this.shadowScene)
    const batch={count:0,models,colors,geo}
    this.batches.set(name,batch)
    return batch
  }
  push(x=0,y=0,z=0,ry=0,rx=0,rz=0,scale=1){
    const parent=this.transforms[this.depth++]
    const m=this.transforms[this.depth]??=new Mat4()
    m.copy(parent).translate(this.v.set(x,y,z))
    if(ry)m.rotate(ry,Y)
    if(rx)m.rotate(rx,X)
    if(rz)m.rotate(rz,Z)
    if(scale!==1)m.scale(scale)
  }
  pop(){this.depth--}
  squash(y:number){
    const side=1/Math.sqrt(y)
    this.transforms[this.depth].scale(this.v.set(side,y,side))
  }
  private draw(b:Batch,x:number,y:number,z:number,w:number,h:number,d:number,c:string){
    const m=this.model.copy(this.transforms[this.depth]).translate(this.v.set(x,y,z)).scale(this.v.set(w,h,d))
    // Reserve the smoother mesh for large silhouettes near the camera.
    if(b===this.sphere&&this.closeSphere&&this.closeSphere.count<160){
      const eye=this.camera.position
      const dist2=(m[12]-eye.x)**2+(m[13]-eye.y)**2+(m[14]-eye.z)**2
      const diameter2=Math.max(m[0]**2+m[1]**2+m[2]**2,m[4]**2+m[5]**2+m[6]**2,m[8]**2+m[9]**2+m[10]**2)
      if(dist2<144&&diameter2>.004*dist2)b=this.closeSphere
    }
    m.toArray(b.models,b.count*16)
    const i=b.count++*3, rgb=parseInt(c.slice(1),16)
    b.colors[i]=(rgb>>16)/255;b.colors[i+1]=((rgb>>8)&255)/255;b.colors[i+2]=(rgb&255)/255
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:string){this.draw(Math.max(w,h,d)<.32?this.detail:this.cube,x,y,z,w,h,d,c)}
  ball(x:number,y:number,z:number,w:number,h:number,d:number,c:string){this.draw(this.sphere,x,y,z,w,h,d,c)}
  star(x:number,y:number,z:number,r:number,c:string){this.draw(this.gem,x,y,z,r,r,r,c)}
  cyl(x:number,y:number,z:number,r:number,h:number,c:string,top=r){
    const ratio=Math.round(top/r*20)/20, segments=r>5?64:20, id='c'+ratio+'-'+segments
    const b=this.batches.get(id)??this.add(id,new Cylinder(this.renderer.gl,{radiusBottom:1,radiusTop:ratio,height:1,radialSegments:segments}),ratio===1?900:250)
    this.draw(b,x,y,z,r,h,r,c)
  }
  glow(x:number,y:number,z:number,r:number,color:string){
    this.draw(this.halo,x,y,z,3.3*r,3.3*r,1,color)
  }
  ring(x:number,y:number,z:number,r:number,t:number,c:string){
    const ratio=Math.round(t/r*50)/50, segments=r>5?64:32, id='r'+ratio+'-'+segments
    const b=this.batches.get(id)??this.add(id,new Torus(this.renderer.gl,{radius:1,tube:Math.max(.012,ratio),tubularSegments:segments,radialSegments:8}),200)
    this.draw(b,x,y,z,r,r,r,c)
  }
  render({eye,target}:{eye:[number,number,number],target:[number,number,number]},heat=0,bank=0){
    this.camera.up.set(Math.sin(bank),Math.cos(bank),0)
    this.camera.position.set(...eye);this.camera.lookAt(this.v.set(...target))
    this.sky.uniforms.pitch.value=this.v.sub(this.camera.position).normalize().y
    this.sky.uniforms.heat.value=Math.max(.16,heat)
    const lit=this.halo.count>0
    for(const b of this.batches.values()){
      if(b.count>b.models.length/16) throw Error('Scene batch overflow')
      b.geo.setInstancedCount(b.count)
      b.geo.attributes.model.needsUpdate=b.geo.attributes.tint.needsUpdate=b.count>0
      b.count=0
    }
    this.renderer.render({scene:this.shadowScene,target:this.shadowMap,sort:false,frustumCull:false})
    this.renderer.render({scene:this.scene,camera:this.camera,sort:false,frustumCull:false})
    if(lit)this.renderer.render({scene:this.lightScene,camera:this.camera,sort:false,frustumCull:false,clear:false})
  }
  project(x:number,y:number,z:number){
    const v=this.v.set(x,y,z);this.camera.project(v)
    if(v.z>1 || v.z<0)return null
    return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2}
  }
}

