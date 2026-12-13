import * as T from 'three'
import {noiseGL} from './ground.js'
import {random} from './kit.js'

export function wetGlass(grain,time){
  return new T.ShaderMaterial({uniforms:{grain:{value:grain},time},side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
    vertexShader:`varying vec3 world,n;void main(){world=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`uniform float time;uniform sampler2D grain;varying vec3 world,n;
    ${noiseGL}
    vec2 droplet(vec2 uv, float speed){
      float row=floor(uv.x);
      vec4 k=noise(vec2(row,3.));
      uv.y+=k.r*54.+speed*time*(.21+1.18*k.b)+.1*sin(time*2.+row);
      vec2 d=fract(uv)-.5;
      vec4 seed=noise(floor(uv)*4.);
      d.x-=seed.g*.61-.3;
      float tail=(1.-smoothstep(.006,.024,abs(d.x)*.23))*smoothstep(-.12,.0,d.y)*(1.-smoothstep(0.,.47,d.y));
      d.y*=speed>.0?9.:1.23;
      float a=(1.-smoothstep(.06,.142,length(d)))*seed.r;
      return vec2(a+tail*min(speed*1.4,.41),a*smoothstep(-.017,.06,d.y));
    }
    void main(){
      vec3 v=normalize(cameraPosition-world);
      vec2 p=vec2(world.x+world.z,world.y);
      vec2 bead=droplet(p*vec2(18.,1.41),.34)*.87+droplet(p*vec2(49.,48.),0.)*.46;
      float glint=1.-abs(dot(n,v));
      float fogg=1.-smoothstep(.0,.65,p.y);
      float bands=smoothstep(.82,.86,sin(3.*p.x-p.y*1.1))*.03;
      vec3 color=mix(vec3(.14,.29,.47),vec3(.48,.78,.97),glint*glint+bead.y*1.8);
      gl_FragColor=vec4(color,.044+.12*fogg+.19*glint*glint+.85*bead.x+bands);
    }`
  })
}

export function weather(scene,grain,time){
 const vault=new T.Mesh(new T.SphereGeometry(92,24,18),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{grain:{value:grain},time},
   vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
   fragmentShader:`varying vec3 dir;uniform float time;uniform sampler2D grain;
   ${noiseGL}
   void main(){
    vec3 d=normalize(dir);
    vec2 p=d.xz/(.15+abs(d.y))*2.+vec2(time*.003,0.);
    float f=.56*noise(p).r+.24*noise(p*2.7).r+.12*noise(p*6.7).r+.08*noise(p*17.).r;
    vec3 c=mix(vec3(.012,.024,.084),vec3(.135,.212,.39),exp(-4.2*abs(d.y)));
    c*=.57+.56*smoothstep(.33,.72,f)+.13*smoothstep(.6,.69,f);
    gl_FragColor=vec4(c,1.);
   }`
 }))
 vault.frustumCulled=false;vault.renderOrder=-20;scene.add(vault)
 const r=random(577), positions=[], speed=[]
 function rain(x,z,y,kind,h){
   for(const end of [0,1]){
     positions.push(x,y,z)
     speed.push(.72+r()*.2,end,kind,h)
   }
   speed[speed.length-4]=speed[speed.length-8]
 }
 for(let i=0;i<10400;i++){
   const x=r()*44-19,z=r()*39-19
   if(x>-8.9&&x<9.05&&z>-12.14&&z<1.29)continue
   rain(x,z,r(),0,12)
 }
 for(let i=0;i<206;i++){
   const x=i<145?r()*16.79-8.08:9.06,z=i<145?1.29:r()*6.29-5.22
   rain(x,z,r(),1,3.02)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('drop',new T.Float32BufferAttribute(speed,4))
 const curtain=new T.LineSegments(geo,new T.ShaderMaterial({
   uniforms:{time},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`attribute vec4 drop;uniform float time;varying float intensity;varying vec3 hue;
    void main(){
      float d=drop.x,t=fract(position.y-time*(drop.z>.5?.47: .86)*d);
      float y=t*drop.w;
      vec3 p=vec3(position.x,y,position.z);
      p.y+=drop.y*(drop.z>.5?.068:.17)*d;
      p.x-=drop.y*.023*(1.-drop.z)+.1*sin(position.x+t*.99)*(1.-drop.z);
      if(drop.z>.5)p.y=(1.-(1.-t)*(1.-t))*drop.w+drop.y*.076;
      float dist=distance(p,cameraPosition);
      intensity=(.064+.122*d)*(1.-.76*drop.y)*smoothstep(.28,2.5,dist)*(1.-smoothstep(5.,19.,dist));
      intensity*=mix(1.,.47,drop.z);
      hue=mix(vec3(.42,.76,1.),vec3(1.,.88,.6),exp(-abs(p.z)*.49));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:`varying float intensity;varying vec3 hue; void main(){gl_FragColor=vec4(hue,intensity);}`
 }))
 curtain.renderOrder=6;curtain.frustumCulled=false;curtain.layers.set(1)
 scene.add(curtain)
}