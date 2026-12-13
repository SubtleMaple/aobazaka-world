import * as T from 'three'
import {random,mesh} from '../kit.js'

export function steam(ctx,parent,x,y,z,k=1){
  const r=random(2316),data=[],id=[],quad=[],uv=[]
  for(let i=0;i<12;i++){
    const phase=r(),speed=.67+r()*.46
    const a=r()*Math.PI*2,s=.064+r()*.05
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
      data.push(s*Math.cos(a),.03,s*Math.sin(a))
      quad.push(phase,speed)
      uv.push(u,v)
    }
    for(const j of [0,1,2,0,2,3])id.push(i*4+j)
  }
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(data,3))
  geom.setAttribute('phase',new T.Float32BufferAttribute(quad,2))
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(id)
  geom.boundingSphere=new T.Sphere(new T.Vector3(0,.411,0),.92)
  const program=new T.ShaderMaterial({uniforms:{...ctx.uni,lifetime:{value:k}},transparent:true,depthWrite:false,
    vertexShader:`uniform float worldTime,lifetime;
    attribute vec2 phase;
    varying float a;
    varying vec2 st;
    void main(){
      float t=fract(phase.x+worldTime*phase.y*.615);
      vec3 p=position*lifetime;
      p.y+=t*lifetime;
      p.x+=sin(4.7*t+phase.x*3.15+worldTime*1.13)*.112*t*lifetime;
      p.z+=t*.046*sin(8.*t);
      vec4 view=modelViewMatrix*vec4(p,1.);
      view.xy+=(uv-.5)*(.119+.409*t)*lifetime;
      gl_Position=projectionMatrix*view;
      st=uv-.5;
      a=(1.-smoothstep(.29,1.,t))*smoothstep(0.,.109,t)*.162*(1.-smoothstep(8.,18.+max(0.,lifetime-1.6)*26.,-view.z));
    }`,
    fragmentShader:`varying vec2 st;varying float a;void main(){
      gl_FragColor=vec4(1.,.902,.74,(1.-smoothstep(.02,.495,length(st)))*a);
    }`
  })
  const o=mesh(parent,geom,x,y,z,program)
  o.renderOrder=4;o.userData.keep=true
  ctx.dry(o)
  return o
}

