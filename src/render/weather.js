import * as T from 'three'
import {noiseGL} from './ground.js'
import {random} from '../kit.js'
import {atlasGL} from './depth.js'
import {skyGL} from './lighting.js'

export function wetGlass(grain,time,wet){
  return new T.ShaderMaterial({userData:{solid:true},uniforms:{grain:{value:grain},time,wet},side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
    vertexShader:`varying vec3 world,n;void main(){world=(modelMatrix*vec4(position,1.)).xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
    fragmentShader:`uniform float time,wet;uniform sampler2D grain;varying vec3 world,n;
    ${noiseGL}
    vec2 droplet(vec2 uv, float speed){
      vec2 span=fwidth(uv);
      float coverage=1.-smoothstep(.105,.46,max(span.x,span.y));
      float row=floor(uv.x);
      vec4 k=fixedSeed(vec2(row,3.));
      uv.y+=k.r*54.+speed*time*(.21+1.18*k.b)+.1*sin(time*2.+row);
      vec2 d=fract(uv)-.5;
      vec4 seed=fixedSeed(floor(uv)*4.);
      d.x-=seed.g*.61-.3;
      float tail=(1.-smoothstep(.006,.024,abs(d.x)*.23))*smoothstep(-.12,.0,d.y)*(1.-smoothstep(0.,.47,d.y));
      d.y*=speed>.0?9.:1.23;
      float a=(1.-smoothstep(.06,.142,length(d)))*seed.r;
      return coverage*vec2(a+tail*min(speed*1.4,.41),a*smoothstep(-.017,.06,d.y));
    }
    void main(){
      vec3 v=normalize(cameraPosition-world);
      vec2 p=vec2(world.x+world.z,world.y);
      vec2 bead=droplet(p*vec2(18.,1.41),.34)*.87+droplet(p*vec2(49.,48.),0.)*.46;
      bead*=wet;float glint=1.-abs(dot(normalize(n),v));
      float fogg=1.-smoothstep(.0,.65,p.y);
      float bands=smoothstep(.82,.86,sin(3.*p.x-p.y*1.1))*.03;
      vec3 color=mix(vec3(.14,.29,.47),vec3(.48,.78,.97),glint*glint+bead.y*1.8);
      gl_FragColor=vec4(color,.044+.12*fogg+.19*glint*glint+.85*bead.x+bands);
    }`
  })
}

// Sky and rain share the same time and cover as the street.

export function weather(scene,uniforms,covers){
  const vault=new T.Mesh(new T.SphereGeometry(152,36,26),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}`,
    fragmentShader:`
    varying vec3 dir;uniform sampler2D grain;
    ${skyGL}
    ${noiseGL}
    float hash(vec2 p){return fract(sin(dot(p,vec2(19.3,86.1)))*43758.54);}
    void main(){
      vec3 d=normalize(dir);
      float h=max(0.,d.y);
      vec2 p=d.xz/(.075+h)*2.4+vec2(worldTime*.009,0.);
      float f=.51*noise(p).r+.24*noise(p*2.7).r+.12*noise(p*6.7).r+.08*noise(p*17.).r+.05*noise(p*35.).r;
      vec3 c=mix(zenith,horizon,exp(-3.64*h));
      float sun=max(0.,dot(d,sunDir));
      float moon=max(0.,dot(d,normalize(vec3(-sunDir.x,-sunDir.y,.34))));
      c+=sunHue*pow(sun,9.)*(.14+.76*twilight);
      c+=sunHue*(pow(sun,115.)*.68+2.6*smoothstep(.99959,.99972,sun))*(1.-clouds*.93);
      c+=vec3(.59,.74,1.)*(pow(moon,72.)*.13+1.31*smoothstep(.99968,.99978,moon))*(1.-daylight)*(1.-clouds*.95);
      vec2 uv=d.xz/(.33+h)*182.;
      float star=step(.991,hash(floor(uv)))*(1.-smoothstep(.025,.18,length(fract(uv)-.5)));
      c+=vec3(.47,.6,.92)*star*(1.-daylight)*smoothstep(.12,.5,h);
      float puff=smoothstep(.55-.23*clouds,.68-.17*clouds,f);
      vec3 edge=mix(vec3(.068,.087,.18),vec3(1.04,1.,.98),daylight);
      edge=mix(edge,vec3(.97,.53,.42),twilight*.61);
      c=mix(c,edge*(.55+.5*f)*(1.-.56*clouds),puff*(.57+.3*clouds)*smoothstep(.0,.22,h));
      c*=1.-clouds*.26*(1.-f);
      c=mix(fogTint,c,smoothstep(-.035,.065,d.y));
      gl_FragColor=vec4(c,1.);
    }`
  }))
  vault.frustumCulled=false;vault.renderOrder=-20;scene.add(vault)
  const r=random(577),positions=[],speed=[]
  function add(x,z,y,kind,h){
    const v=.72+r()*.22
    for(const end of [0,1]){
      positions.push(x,y,z)
      speed.push(v,end,kind,h)
    }
  }
  for(let i=0;i<14800;i++)add(r()*40-20,r()*40-20,r(),0,15)
  // Drips accelerate at the outer line of each canopy.
  for(const b of covers){
    if(b.kind!=='eave'||b.roof<1.9)continue
    for(let j=0;j<b.w*7;j++)add(b.x0+r()*b.w,b.z1+.023,r(),1,b.roof-.11)
    for(let j=0;j<b.d*3.5;j++)add(b.x1+.014,b.z0+r()*b.d,r(),1,b.roof-.11)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('drop',new T.Float32BufferAttribute(speed,4))
  const curtain=new T.LineSegments(geo,new T.ShaderMaterial({
    uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
    ${atlasGL}
    attribute vec4 drop;uniform float worldTime,rain,daylight,umbrellaOpen;
    uniform sampler2D roofMap;uniform mat4 roofProject;
    varying float intensity;varying vec3 hue;
    void main(){
      float d=drop.x,t=fract(position.y-worldTime*(drop.z>.5?.47:.776)*d);
      vec3 p=vec3(position.x,t*drop.w,position.z);
      if(drop.z<.5){
        p.xz=mod(p.xz-cameraPosition.xz+20.,40.)-20.+cameraPosition.xz;
        p.x+=.1*sin(position.x+t*.99)-.96*t;
        p.y+=max(0.,floor(cameraPosition.y/15.)*15.);
        if((p.x>38.&&p.x<48.)||(p.x>96.&&p.z<5.))p.y=p.y*1.2-3.1;
      }else p.y=(1.-(1.-t)*(1.-t))*drop.w;
      float dist=distance(p,cameraPosition);
      vec3 uv=atlasCoords(roofProject,p);
      float openSky=float(uv.z-.00008<atlasDepth(roofMap,uv.xy));
      if(drop.z>.5)openSky=1.;
      intensity=(.058+.121*d)*(1.-.76*drop.y)*smoothstep(.28,2.5,dist)*(1.-smoothstep(6.,19.8,dist));
      intensity*=mix(1.,.48,drop.z)*rain*openSky*(1.+.69*daylight);
      intensity*=mix(1.,smoothstep(.75,1.36,dist),umbrellaOpen);
      p.y+=drop.y*(drop.z>.5?.07:.173)*d;
      p.x-=drop.y*.023*(1.-drop.z);
      hue=mix(vec3(.42,.76,1.),vec3(1.,.88,.6),exp(-abs(p.z)*.49));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
    fragmentShader:`varying float intensity;varying vec3 hue;void main(){gl_FragColor=vec4(hue,intensity);}`
  }))
  curtain.renderOrder=6;curtain.frustumCulled=false;curtain.layers.set(1)
  scene.add(curtain)
  return (wet,y,x,z)=>{curtain.visible=wet>.002&&(y>-.5||x>34&&x<53||x>95&&z<6)}
}
