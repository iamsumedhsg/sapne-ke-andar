import { Box, Geometry, Texture, type OGLRenderingContext } from 'ogl'


// Bevel the edges of one shared mesh, keeping its six supporting faces
// exactly at +/- 0.5. The depth pass uses the very same mesh.
export function softBox(gl:OGLRenderingContext){
  const box=new Box(gl,{widthSegments:3,heightSegments:3,depthSegments:3})
  const pos=box.attributes.position.data as Float32Array
  const normals=box.attributes.normal.data as Float32Array
  for(let i=0;i<pos.length;i+=3){
    let edges=0
    for(let j=i;j<i+3;j++)if(Math.abs(pos[j])>.4)edges++
    for(let j=i;j<i+3;j++){
      const n=Math.abs(pos[j])>.4?Math.sign(pos[j])/Math.sqrt(edges):0
      normals[j]=n
      pos[j]=Math.sign(pos[j])*.405+.095*n
    }
  }
  box.attributes.position.needsUpdate=box.attributes.normal.needsUpdate=true
  return box
}

// A plump five-point applique with gently pinched tips.
export function softStar(gl:OGLRenderingContext){
  const position=[],normal=[],index=[]
  const count=40
  for(let i=0;i<count;i++){
    const angle=i*2*Math.PI/count,x=Math.sin(angle),y=Math.cos(angle)
    const r=.72+.22*Math.cos(5*angle)+.055*Math.cos(10*angle)
    const slope=(-1.1*Math.sin(5*angle)-.55*Math.sin(10*angle))/r
    for(const sign of [-1,1]){
      position.push(0,0,.36*sign,x*r*.84,y*r*.84,.23*sign,x*r,y*r,0)
      const nx=x-slope*y,ny=y+slope*x,len=Math.hypot(nx,ny)
      normal.push(0,0,sign,.57*nx/len,.57*ny/len,.82*sign,nx/len,ny/len,0)
      const j=i*6+(sign===1?3:0),k=(j+6)%(count*6)
      index.push(j,j+1,k+1,j+1,j+2,k+2,j+1,k+2,k+1)
    }
  }
  return new Geometry(gl,{position:{size:3,data:new Float32Array(position)},normal:{size:3,data:new Float32Array(normal)},index:{data:new Uint16Array(index)}})
}

// Bake thumb impressions, flecks and pressure variations once. Mipmaps
// fade the fine grooves into matte colour on distant props.
export function fingerprints(gl:OGLRenderingContext){
  const size=256,image=new Uint8Array(size*size*4)
  let seed=375
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(x+y*size),u=x/size,v=y/size
    let ridge=0
    for(const [cx,cy,angle] of [[.27,.33,.54],[.78,.58,-.8],[.4,.92,1.15]]){
      const dx=u-cx-Math.round(u-cx),dy=v-cy-Math.round(v-cy)
      const a=dx*Math.cos(angle)+dy*Math.sin(angle),b=dy*Math.cos(angle)-dx*Math.sin(angle)
      const r=Math.hypot(a+.034*Math.sin(16*b)+.13*b,.69*b)
      ridge+=Math.max(0,1-4*r)*Math.sin(296*r+Math.sin(28*a))
    }
    image[i]=128+118*ridge
    image[i+1]=random()*255
    image[i+2]=128+52*Math.sin(Math.PI*2*(3*u+2*v)+Math.sin(4*Math.PI*v))+46*Math.cos(Math.PI*2*(u-5*v))
    image[i+3]=255
  }
  return new Texture(gl,{image,width:size,height:size,wrapS:gl.REPEAT,wrapT:gl.REPEAT})
}

export const clayFragment=`
precision highp float;
varying vec3 col,n,p,local;
uniform vec3 cameraPosition;
uniform sampler2D heights,grain;
float shade(){
  if(max(abs(p.x),abs(p.z))>14.2||p.y<-.1||p.y>7.)return 0.;
  vec2 uv=(p.xz+p.y*vec2(.53,-.45))/36.+.5;
  float s=0.;
  for(int i=0;i<9;i++){
    float a=float(i)*2.4;
    vec2 offset=vec2(cos(a),sin(a))*(.0005+.00037*float(i));
    float top=texture2D(heights,uv+offset).r*10.;
    s+=smoothstep(.09,.23,top-p.y);
  }
  return s/9.;
}
void main(){
  vec3 V=normalize(cameraPosition-p),L=normalize(vec3(-.53,1.,.45));
  vec2 uv=local.xy+vec2(.63,-.77)*local.z+col.rb;
  vec3 mark=texture2D(grain,uv*.79).rgb-.5;
  float relief=mark.x*.084+mark.y*.042+mark.z*.034;
  vec3 N=normalize(n+vec3(relief,mark.z*.06,-relief));
  float key=smoothstep(-.48,1.,dot(N,L));
  float shadow=shade();
  float rim=pow(max(0.,1.-max(0.,dot(N,V))),2.)*max(dot(N,vec3(.3,.7,-.6)),0.);
  vec3 pigment=mix(col,vec3(1.,.72,.49),.055);
  vec3 sky=vec3(.48,.41,.56)+.07*N.y;
  vec3 light=sky+vec3(.59,.53,.37)*key*(1.-.6*shadow);
  vec3 c=pigment*light+vec3(.08,.043,.055)*(1.-key);
  c+=vec3(1.,.78,.52)*(.32*rim+.064*key*key);
  c*=1.+relief-.1*shadow;
  c-=max(c-.81,0.)*.53;
  c=mix(c,vec3(.96,.64,.66),smoothstep(10.,44.,length(cameraPosition-p))*.55);
  gl_FragColor=vec4(c,1.);
}`
