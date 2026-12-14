import * as T from 'three'
import {group,box,rod,cyl,mesh,cable,freeze} from '../kit.js'
import {clamp,ease,smooth} from '../world/plan.js'
import {noiseGL} from '../render/ground.js'
import {lightGL} from '../render/lighting.js'

const tau=2*Math.PI
const stone='#3f4954',steel='#afb8bd',shell='#f1e2c9',dark='#223741',trim='#38a899'

// A clear eight-gore kasa. Its shaft follows the walker's heading. Pitch
// remains independent, so looking up actually reveals the runner and ribs.
const ribs=8,sections=17,slices=9,angle=tau/ribs,radius=.686
function vertex(i,s,t){
  const a=angle*i+.051
  const u=Math.sin(a)*(1-s)+Math.sin(a+angle)*s
  const v=-Math.cos(a)*(1-s)-Math.cos(a+angle)*s
  const gather=4*s*(1-s)
  const r=radius*t*(1-.017*gather*t)
  const arc=.627-.102*t-.251*t*t+gather*(.013*t-.032*t**4)
  return [r*u,arc,r*v]
}
function canopy(frame,top,uni){
  const points=[],uv=[],index=[]
  for(let i=0;i<ribs;i++){
    const base=points.length/3
    for(let j=0;j<=sections;j++)for(let k=0;k<=slices;k++){
      const s=k/slices,t=.011+.989*j/sections
      points.push(...vertex(i,s,t))
      uv.push(i+s,t)
      if(j&&k){
        const a=base+j*(slices+1)+k,b=a-(slices+1)
        index.push(b-1,b,a,a,a-1,b-1)
      }
    }
    const path=Array.from({length:13},(_,j)=>{
      const [x,y,z]=vertex(i,0,j/12)
      return [x,y-.005,z]
    })
    cable(frame,path,.0025,stone,20)
    const end=path.at(-1),near=path.at(-2)
    rod(frame,near,[end[0]*1.009,end[1]-.006,end[2]*1.009],.0034,steel,7)
    rod(frame,end,[end[0]*1.027,end[1]-.023,end[2]*1.027],.0059,dark,9)
    const [x,y,z]=path[5]
    rod(frame,[x*.041,.341,z*.041],[x,y,z],.0037,steel,6)
    rod(frame,[x*.926,y-.018,z*.926],[x*1.059,y-.014,z*1.059],.0056,dark,8)
    const seam=Array.from({length:8},(_,j)=>vertex(i,j/7,1))
    cable(frame,seam,.0038,stone,10)
    cable(frame,seam.map(([x,y,z])=>[x*.996,y+.005,z*.996]),.00148,trim,10)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index)
  g.computeVertexNormals()
  const film=new T.ShaderMaterial({
    uniforms:uni,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
      varying vec2 sheet,local;
      varying vec3 point,ns;
      void main(){
        sheet=uv;
        local=position.xz;
        point=(modelMatrix*vec4(position,1.)).xyz;
        ns=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
      }`,
    fragmentShader:`
      ${lightGL}
      uniform sampler2D grain;
      ${noiseGL}
      varying vec2 sheet,local;
      varying vec3 point,ns;
      vec3 beads(vec2 p,float rate){
        float seed=floor(p.x);
        vec3 n=noise(vec2(seed,94.)).rgb;
        p.y-=worldTime*rate*(.42+n.x)+n.y*17.;
        vec4 k=noise(floor(p)*3.+vec2(51.,34.));
        vec2 a=fract(p)-.5-(k.rg-.5)*.39;
        a.x+=sin(p.y*3.+n.x*7.)*.066;
        float tail=rate>0.?.138*(1.-smoothstep(.003,.031,abs(a.x)))*(1.-smoothstep(.07,.58,abs(a.y)))*step(a.y,0.):0.;
        a.y*=rate>0.?4.:.86;
        float r=.049+k.b*.121;
        float aa=max(.011,min(.132,fwidth(a.x)));
        float edge=1.-smoothstep(r-aa,r+aa,length(a));
        float spot=(1.-smoothstep(.012,r*.46+aa,length(a-vec2(-.23,-.5)*r)));
        float rim=smoothstep(.138*r,.96*r,a.y+.28*r);
        return vec3(spot+rim*edge*.58,edge,tail)*(.47+k.a*.53);
      }
      void main(){
        vec2 st=vec2(sheet.x,sheet.y);
        float x=st.x, y=st.y;
        vec3 view=normalize(cameraPosition-point);
        vec3 normal=normalize(ns);
        float f=1.-abs(dot(view,normal));
        float m=sin(fract(x)*3.14159);
        vec2 plane=vec2(x*.59*(.55+.45*y),y*.752);
        float bands=smoothstep(.81,.96,cos(44.*x+.63*sin(y*11.)))*.027;
        vec3 drops=beads(local*97.,0.)*.454+beads(local*45.,0.)*.681+beads(plane*vec2(29.,5.414),.87);
        drops*=humidity;
        float seam=(1.-smoothstep(.994,1.,y))*.013+(1.-smoothstep(.007,.014,m))*.24;
        float hem=smoothstep(.977,.983,y)*.214;
        float fleck=circle(local,12.,worldTime*1.835)*rain*.184;
        vec3 lit=pools(point);
        vec3 ice=mix(vec3(.121,.297,.494),vec3(.547,.79,.846),daylight);
        vec3 gleam=vec3(1.056,1.531,1.76)+lit*.53;
        vec3 plastic=ice*(.5+.37*m+.84*f)+lit*.36;
        float light=drops.x+fleck+smoothstep(.97,.993,sin(plane.x*36.+plane.y*2.8))*.049;
        float alpha=.061+bands+seam+hem+.088*f+.164*drops.y+drops.z;
        gl_FragColor=vec4(mix(plastic,gleam,clamp(light*1.37,0.,1.)),min(.95,alpha+.652*light));
      }`
  })
  const skin=mesh(top,g,0,0,0,film)
  skin.renderOrder=11
}
function runner(p){
  cyl(p,.007,.948,0,.155,0,steel,10)
  cyl(p,.011,.136,0,.308,0,stone,10)
  cyl(p,.019,.074,0,.324,0,dark,12)
  for(const y of [.361,.296,.579,.614])cyl(p,.022,.021,0,y,0,stone,12)
  cyl(p,.032,.016,0,.619,0,steel,14)
  box(p,.022,.056,.009,0,.321,.018,trim)
  cyl(p,.015,.194,0,-.347,0,shell,12)
  cyl(p,.018,.024,0,-.259,0,dark,12)
  cyl(p,.017,.012,0,-.273,0,trim,12)
  const hook=Array.from({length:11},(_,i)=>[.042-.042*Math.cos(i*Math.PI/10),-.441-.048*Math.sin(i*Math.PI/10),0])
  cable(p,[...hook,[.084,-.407,0]],.016,shell,18)
  cyl(p,.016,.022,.084,-.398,0,stone,11)
}
function model(scene,uni){
  const root=group(scene),top=group(root),frame=group(top)
  root.name='雨宿り・透明の傘'
  canopy(frame,top,uni);runner(frame)
  freeze(frame)
  for(const part of frame.children){
    part.material=new T.ShaderMaterial({
      uniforms:uni,vertexColors:true,
      vertexShader:`
        varying vec3 n,point,tint;
        void main(){
          n=mat3(modelMatrix)*normal;
          point=(modelMatrix*vec4(position,1.)).xyz;
          tint=color;
          gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
        }`,
      fragmentShader:`
        ${lightGL}
        varying vec3 n,point,tint;
        void main(){
          vec3 V=normalize(cameraPosition-point);
          float edge=1.-abs(dot(normalize(n),V));
          vec3 lights=pools(point);
          vec3 c=tint*(.21+.84*daylight+lights*.63);
          c+=mix(vec3(.108,.167,.202),vec3(.327,.424,.533),daylight)*edge*edge;
          gl_FragColor=vec4(c,1.);
        }`
    })
  }
  root.traverse(o=>o.layers.set(1))
  root.visible=false
  return {root,top}
}

export function umbrella(scene,camera,world){
  const {ctx,nav}=world
  const {root,top}=model(scene,ctx.uni)
  let open=0,outside=0,enabled=false,pitch=0,last=false,yaw=0,sway=0
  const state=ctx.umbrella={
    id:'umbrella',x:-.052,z:.539,y:0,radius:1.351,
    get hint(){return enabled?'放回透明伞':'借用透明伞'},
    get tip(){return enabled?'出门自动撑伞 · U 收起':'已放回透明伞'},
    get selected(){return enabled},
    get amount(){return ctx.uni.umbrellaOpen.value},
    run(){enabled=!enabled;if(ctx.rack)ctx.rack.visible=!enabled}
  }
  ctx.actions.push(state)
  return (dt,walk,steady)=>{
    if(walk.flying){
      open=outside=0;last=false
      ctx.uni.umbrellaOpen.value=0
      root.visible=false
      return
    }
    if(!enabled&&!open){outside=0;return}
    const {x,y,z}=walk.feet,t=ctx.climate.state.elapsed
    const outdoor=nav.shelter(x,y+1.465,z)==='open'&&!nav.ride&&!ctx.scope.active
    outside=outdoor?Math.min(1,outside+dt):0
    const next=enabled&&outside>.246
    if(next!==last){
      if(open>.55||next)ctx.events.push({id:'fold',x,y:y+1.62,z,open:next})
      last=next
    }
    open=clamp(open+dt*(next?1.731:-3.2))
    const v=ease(open)
    ctx.uni.umbrellaOpen.value=v
    root.visible=open>.016
    if(!root.visible)return
    const k=steady?0:1
    pitch=T.MathUtils.damp(pitch,clamp(walk.pitch*.119,-.096,.086),5.3,dt)
    const angle=Math.atan2(Math.sin(walk.yaw-yaw),Math.cos(walk.yaw-yaw))
    yaw+=open<.32||!dt?angle:angle*(1-Math.exp(-22.41*dt))
    sway+=dt*walk.pace*4.96
    const rate=clamp(walk.pace*.632)*k
    root.position.copy(camera.position)
    root.rotation.y=yaw
    top.position.set(.217+(1-v)*.57+.0034*rate*Math.sin(sway),.005+.009*rate*Math.cos(sway)+.09*(1-v),-.259+.007*rate*Math.sin(sway))
    top.rotation.set(pitch+.013*k*Math.sin(t*1.319),-.034+.019*Math.sin(.967*t),-.063-.87*(1-v)+.011*rate*Math.sin(sway*.5),'ZXY')
    top.scale.set(.47+.53*v,1,.47+.53*v)
    top.position.y+=.351*(1-smooth(.15,.87,v))
  }
}

