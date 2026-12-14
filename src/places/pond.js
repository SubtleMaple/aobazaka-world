import * as T from 'three'
import {box,group,mesh,cyl,rod,cable,HALF,random,freeze} from '../kit.js'
import {noiseGL} from '../render/ground.js'
import {lightGL} from '../render/lighting.js'
import {POND} from '../world/plan.js'
import {beam,brass,wood} from '../world/joinery.js'
import {glass,practical} from '../world/graphics.js'
const [X,Z,R,S]=POND
const tau=Math.PI*2
const cedar=wood('#a1744d'),dark=wood('#583627',true),slate='#706c63',ochre='#b19958'
const candle=practical('#ffd58b',2.211)
function water(ctx,parent){
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:ctx.uni,vertexShader:`
   varying vec3 p;
   varying vec4 plane;
   void main(){
     p=(modelMatrix*vec4(position,1.)).xyz;
     plane=projectionMatrix*viewMatrix*vec4(p,1.);
     gl_Position=plane;
   }`,fragmentShader:`
   varying vec3 p;
   varying vec4 plane;
   uniform sampler2D grain,stoneMirror;
   ${lightGL}
   ${noiseGL}
   void main(){
     vec3 eye=normalize(cameraPosition-p);
     vec2 uv=plane.xy/plane.w*vec2(.5,-.5)+.5;
     vec2 q=p.xz;
     float d=distance(cameraPosition,p);
     float ripples=rain*(1.-sheltered(p))*(circle(q,1.42,worldTime)+.553*circle(q*.831+42.39,2.15,worldTime*.86));
     float light=smoothstep(0.,1.,daylight);
     vec2 drift=vec2(.15,.34)*worldTime;
     vec2 slope=(noise(q*vec2(1.5,2.8)+drift).rg-.5)*.27+(noise(q*6.-drift).rb-.5)*.21;
     slope+=(noise(q*16.+drift.yx).gr-.5)*(.11+rain*.27);
     vec2 scale=vec2(.053,.117);
     float mip=reflectionMip(stoneMirror,uv+slope*scale,.38+.48*rain);
     slope+=vec2(.33,-.59)*ripples;
     vec3 n=normalize(vec3(slope.x*.22,1.,slope.y*.22));
     float grazing=1.-clamp(dot(eye,n),0.,1.);
     vec3 image=textureLod(stoneMirror,clamp(uv+slope*scale,.001,.999),mip).rgb;
     vec3 dye=mix(vec3(.031,.103,.111),vec3(.045,.202,.17),light);
     float fresnel=grazing*grazing;
     vec3 c=dye+image*(.51+.37*fresnel)+ripples*vec3(.17,.37,.41)*(.54+.56*daylight);
     c+=sunHue*daylight*(1.-clouds)*pow(max(0.,dot(sunDir,reflect(-eye,n))),181.)*2.7;
     gl_FragColor=vec4(mix(c,fogTint,fogAmount(d)),.294+.55*fresnel+.133*rain);
   }`})
  const surface=mesh(parent,new T.CircleGeometry(1,94),X,-.018,Z,mat)
  surface.scale.set(R*1.017,S*1.019,1)
  surface.rotation.x=-HALF
  surface.renderOrder=1;ctx.dry(surface)
}

// Body from the tail root to the rounded snout. The tail and paired fins
// taper independently, and scale patterns are stable in local coordinates.
function fishBody(i){
  const verts=[],colors=[],indices=[]
  const tint=new T.Color()
  const spot=['#e7421d','#f57229','#a72b17','#fff8e5','#df411f','#ed9626','#df391c','#171e28'][i%8]
  const base=['#f4e8c5','#efa837','#f6eedb','#c4b47a','#fbf2ce','#e38c16','#efeee9','#eb8043'][i%8]
  function point(x,y,z,col){
    verts.push(x,y,z);tint.set(col);colors.push(tint.r,tint.g,tint.b);return verts.length/3-1
  }
  const r=random(313+i*8)
  const n=16
  for(let k=0;k<=22;k++){
    const u=k/22,z=.405*u-.166
    const w=.064*Math.pow(.15+.85*Math.sin(Math.PI*Math.pow(u,1.54)),.65)
    const h=.073*Math.pow(.176+.824*Math.sin(Math.PI*Math.pow(u,1.28)),.69)
    for(let j=0;j<n;j++){
      const a=tau*j/n
      const x=Math.cos(a)*w,y=Math.sin(a)*h
      const m=.59*Math.sin(19*u+i*1.32+2.1*Math.sin(a*2.079))+.182*Math.cos(31*u-2.31*a)+.22*r()
      const black=Math.cos(29*u+a*3.21+7*i)>.792&&i%3===2
      const color=y<-.023?'#e6c795':black?'#252329':m>.139?spot:base
      const v=point(x,y,z,color)
      if(k>0){
        const b=v+(j===n-1?1-n:1)
        indices.push(v-n,b-n,v,b-n,b,v)
      }
    }
  }
  function fin(pts,c){
    const list=pts.map(pos=>point(...pos,c))
    for(let i=1;i<list.length-1;i++)indices.push(list[0],list[i],list[i+1])
  }
  for(const s of [-1,1]){
    const c=i%2?spot:'#edc687'
    fin([[0,.011,-.109],[0,.091*s,-.238],[0,.025*s,-.222],[0,0,-.191]],c)
    fin([[.039*s,-.003,.111],[.127*s,-.031,.027],[.111*s,-.028,-.024],[.046*s,-.012,.001]],c)
    fin([[.022*s,-.007,-.047],[.062*s,-.019,-.114],[.021*s,0,-.072]],spot)
    fin([[.046*s,.019,.179],[.05*s,.043,.188],[.038*s,.038,.197],[.043*s,.024,.198]],'#181819')
  }
  fin([[0,.052,.086],[0,.081,.042],[0,.084,-.036],[0,.019,-.111]],base)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}
function school(ctx,p){
  const school=group(p,X,0,Z),all=[]
  const k=new T.TorusGeometry(.163,.0056,3,23)
  for(let i=0;i<9;i++){
    const shape=fishBody(i),size=[1.284,.988,1.036,1.166,.774,1.192,1.056,.916,1.115][i]
    const m=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,uniforms:{...ctx.uni,phase:{value:i*1.82}},
      vertexShader:`
      uniform float worldTime,phase;
      varying vec3 tint;
      void main(){
        vec3 q=position;
        float v=1.-clamp((q.z+.216)*2.45,0.,1.);
        q.x+=sin(worldTime*5.282+phase+q.z*13.97)*v*v*.061;
        tint=color*(.83+.49*normal.y+.108*sin(q.z*122.)*cos(q.x*48.));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
      }`,fragmentShader:`
      uniform float daylight;
      varying vec3 tint;
      void main(){gl_FragColor=vec4(tint*(.629+.564*daylight)+vec3(.002,.019,.024),1.);}
      `})
    const fish=mesh(school,shape,0,-.18,0,m)
    fish.userData.skipSight=true;fish.layers.set(1)
    fish.scale.setScalar(size)
    const ripple=mesh(school,k,0,-.012,0,glass('#c2e9e7',.246))
    ripple.rotation.x=-HALF
    ripple.layers.set(1);ripple.userData.skipSight=true
    all.push({fish,ripple})
  }
  ctx.range(school,X,Z,18.792)
  const food={x:X-1.142,z:Z+1.736,t:-55}
  const grains=group(school)
  for(let i=0;i<23;i++){
    const g=new T.IcosahedronGeometry(.019,0),a=i*2.401
    mesh(grains,g,Math.cos(a)*.027*i,0,Math.sin(a)*.023*i,'#d2a36a')
  }
  freeze(grains)
  ctx.actions.push({id:'fish',x:X-1.032,z:Z+.329,y:.51,radius:1.99,hint:'投喂锦鲤',tip:'池面泛起一圈涟漪',run(){
    food.t=ctx.climate.state.elapsed
    ctx.events.push({id:'fish',x:food.x,z:food.z,y:0})
  }})
  function path(i,t,out){
    const a=i*2.396+2.154+t*((i%3===0?-.095:.101)+.028*Math.cos(i*3.193))+.182*Math.sin(.45*t+.712*i)
    const b=.604+.211*Math.cos(i*2.399+.211*t)
    let x=b*R*Math.cos(a)+.111*Math.cos(2.134*a+i)
    let z=b*S*Math.sin(a)*(.83+.146*Math.cos(i*2.231+t*.062))+.339*Math.sin(t*.261+i*1.781)
    let y=-.178+.042*Math.cos(.94*t+i*2.41)-.036*(i%3)
    const age=t-food.t
    if(age>=0&&age<24){
      const gain=T.MathUtils.smoothstep(age,0,4.21+.547*i)*(1-T.MathUtils.smoothstep(age,14,23.975))
      const theta=a*(i%3?4.387:-4.353)+i*.66
      x+=(food.x-X+.621*Math.cos(theta)-x)*gain
      z+=(food.z-Z+.463*Math.sin(theta)-z)*gain
      y+=(-.069+.013*Math.sin(2.317*t+i)-y)*gain
    }
    out.set(x,y,z)
  }
  const next=new T.Vector3()
  ctx.update.push((t,dt,feet)=>{
    if(!school.visible)return
    grains.visible=t-food.t<11
    if(grains.visible){
      const age=t-food.t
      let a=Math.min(age/.653,1)
      grains.position.set(food.x-X,1.72*(1-a*a)-.03,(food.z-Z)*a+.11*Math.sin(age)*a)
      grains.scale.setScalar(1-T.MathUtils.smoothstep(age,1,11))
    }
    for(let i=0;i<all.length;i++){
      const {fish,ripple}=all[i]
      path(i,t,fish.position);path(i,t+.1,next)
      next.sub(fish.position)
      fish.rotation.y=Math.atan2(next.x,next.z)
      fish.rotation.x=-Math.atan2(next.y,Math.hypot(next.x,next.z))*.231
      ripple.visible=fish.position.y>-.102
      if(ripple.visible){
        const f=(t*.63+i*.215)%1
        ripple.position.set(fish.position.x,-.009,fish.position.z)
        ripple.scale.setScalar(.376+f*1.165);ripple.material.opacity=.426*(1-f)
      }
    }
  })
}
function bridge(ctx,p){
  const stone=['#898576','#948f7d','#9c957f','#a5a08f']
  const a=56.281,b=64.213,w=1.536
  const h=x=>.087+T.MathUtils.smoothstep(x,a,b)*.464+.191*Math.sin(Math.PI*Math.max(0,Math.min(1,(x-a)/(b-a))))
  ctx.nav.floor((a+b)/2,Z,b-a,w,h,'stone')
  const height=(x,d=0,y=0)=>[x,h(x)+y,Z+d]
  let prev=a
  for(let i=0;i<22;i++){
    const x=a+(b-a)*(i+1)/22
    // Vertical end cuts keep the two side faces of consecutive stones
    // from crossing at every change of slope. Leave the backing continuous.
    const slope=(h(x)-h(prev))/(x-prev)
    const course=(width,depth,lower,gap,color)=>{
      const geo=new T.BoxGeometry(x-prev-gap,depth,width)
      const pos=geo.attributes.position
      for(let j=0;j<pos.count;j++)pos.setY(j,pos.getY(j)+pos.getX(j)*slope)
      geo.computeVertexNormals()
      mesh(p,geo,(x+prev)/2,(h(x)+h(prev))/2-lower,Z,color)
    }
    course(w,.182,.092,.004,stone[i%4])
    course(w-.217,.221,.202,0,slate)
    prev=x
  }
  for(const s of [-1,1]){
    const q=s*.741
    ctx.nav.rail(a+.031,Z+q,b-.055,Z+q,.062,-.18,1.42,'石橋の欄干')
    for(let i=0;i<=8;i++){
      const x=a+(b-a)*i/8
      const y=h(x)
      box(p,.122,.518,.124,x,y+.241,Z+q,dark)
      box(p,.143,.046,.141,x,y+.508,Z+q,brass)
      if(i){
        const last=x-(b-a)/8
        for(const [H,width] of [[.439,.068],[.196,.047]])beam(p,height(last,q,H),height(x,q,H),width,width,cedar)
      }
      if(i%2===0)box(p,.169,.71+h(x),.188,x,(h(x)-.71)/2,Z+q,'#685548')
      if(!i||i===8){
        box(p,.144,.286,.144,x,y+.671,Z+q,candle)
        box(p,.211,.047,.219,x,y+.838,Z+q,dark)
        ctx.lamp(x,y+.649,Z+q,'#ffbd6c',.696,2.337)
      }
    }
  }
}


function lilies(p,r){
  const leaf=new T.CircleGeometry(1,17,.217,5.986)
  const petal=new T.SphereGeometry(1,6,4)
  for(const [a,count] of [[.803,13],[1.972,12],[4.184,16],[5.37,10],[2.799,9]]){
    for(let i=0;i<count;i++){
      const t=a+r()*.412-.171,b=.675+r()*.25
      const x=X+Math.cos(t)*R*b,z=Z+Math.sin(t)*S*b
      // Pads sit just above the water plane (-.018). Vary their height
      // slightly so neighbouring leaves can overlap without flickering.
      const g=group(p,x,-.015+r()*.006,z)
      g.rotation.y=r()*6.28
      const l=mesh(g,leaf,0,0,0,['#6b8b3b','#527346','#95a552','#527f5d'][i%4])
      l.rotation.x=-HALF;l.scale.setScalar(.105+r()*.092)
      if(i%5===0){
        cyl(g,.014,.066,0,.012,0,'#537646',7)
        cyl(g,.034,.051,0,.053,0,ochre,7)
        for(let j=0;j<9;j++){
          const e=group(g);e.rotation.y=tau*j/9
          const f=mesh(e,petal,.038,.051,0,i%2?'#efb7af':'#fceccc')
          f.scale.set(.064,.013,.021);f.rotation.z=.382+r()*.497
        }
      }
    }
  }
}
function sozu(ctx,p){
  const x=57.169,z=26.382
  const g=group(p,x,0,z)
  g.rotation.y=2.365
  const olive='#929449',pale='#cdb46d',tie='#46352b'
  cyl(g,.135,.786,0,.333,0,slate,9)
  cyl(g,.456,.284,0,.611,0,'#7b7872',11)
  cyl(g,.361,.046,0,.747,0,'#39554e',17)
  for(const s of [-1,1]){
    cyl(g,.054,1.178,-.426,.535,.137*s,olive,9)
    for(const y of [.296,.843,.961,1.007])cyl(g,.061,.032,-.426,y,.137*s,tie,10)
  }
  rod(g,[-.426,.874,-.261],[-.426,.874,.261],.036,tie)
  const tip=group(ctx.root,x,0,z);tip.rotation.y=g.rotation.y
  const swing=group(tip,-.426,.874,0)
  rod(swing,[-.523,0,0],[.341,0,0],.067,olive,14)
  rod(swing,[.249,0,0],[.344,0,0],.068,pale,14)
  rod(swing,[.344,0,0],[.348,0,0],.053,tie,14)
  for(const a of [-.411,-.082,.051])rod(swing,[a,0,0],[a+.021,0,0],.072,pale,12)
  freeze(swing)
  cyl(g,.079,1.584,-.911,.781,-.414,olive,10)
  for(const y of [.37,.974,1.334,1.518])cyl(g,.087,.033,-.911,y,-.414,pale,10)
  rod(g,[-.917,1.447,-.41],[-.294,1.349,.011],.051,olive)
  const flow=glass('#9ed7d2',.662)
  for(let i=-1;i<2;i++)cable(g,[[-.296,1.35,.012],[-.251,1.324,.012+i*.007],[-.201,.751,.012+i*.015]],.008,flow,5)
  ctx.lamp(56.408,1.314,26.663,'#ffbb61',1.271,3.741)
  ctx.nav.block(x,z,1.081,1.073,-.187,1.449,'鹿威し')
  // The supply post sits outside the basin. Follow its diagonal spout
  // without widening the basin's footprint into the stepping-stone path.
  const post=g.localToWorld(new T.Vector3(-.911,0,-.414))
  const lip=g.localToWorld(new T.Vector3(-.294,0,.011))
  ctx.nav.rail(post.x,post.z,lip.x,lip.z,.087,-.011,1.573,'鹿威し・給水管')
  ctx.range(tip,x,z,25)
  let prev=-1
  ctx.update.push((t,dt,feet)=>{
    const a=(t+1.785)%9.337
    swing.rotation.z=.331-.637*T.MathUtils.smoothstep(a,7.48,8.415)+.637*T.MathUtils.smoothstep(a,8.516,8.911)
    if(a>=8.89&&prev<8.89&&prev>0&&Math.hypot(feet.x-x,feet.z-z)<19)ctx.events.push({id:'bamboo',x,z,y:1})
    prev=a
  })
}
export function pond(ctx){
  const p=group(ctx.root);p.name='露地 ・ 錦鯉'
  const r=random(3917),a=ctx.garden
  const bed=group(ctx.root)
  const basin=mesh(bed,new T.CylinderGeometry(1,1,.557,56),X,-.268,Z,'#294445')
  basin.scale.set(R+.051,1,S+.071);basin.material=new T.MeshStandardMaterial({color:'#2f534a',side:T.BackSide})
  const floor=mesh(bed,new T.CircleGeometry(1,57),X,-.523,Z,'#294d43')
  floor.rotation.x=-HALF;floor.scale.set(R+.052,S+.051,1)
  for(let i=0;i<198;i++){
    const angle=r()*tau,d=Math.sqrt(r())*.963
    const stone=mesh(bed,pebble,X+R*d*Math.cos(angle),-.492,Z+S*d*Math.sin(angle),['#355a52','#2e4e47','#638478','#455957','#3f5550'][i%5])
    const w=.084+r()*.241
    stone.scale.set(w,.037+r()*.047,w*.78);stone.rotation.y=angle*3
  }
  for(let i=0;i<68;i++){
    const t=i*tau/68,b=t+tau/68
    const x=X+R*Math.cos(t),z=Z+S*Math.sin(t)
    if(Math.abs(z-Z)<.839)continue
    const size=.37+r()*.39
    a.stone(x,z,size,.298+r()*.306,-.148)
    if(i%2)a.stone(x-.216*Math.cos(t),z-.231*Math.sin(t),size*.77,.334,-.163)
    ctx.nav.rail(x,z,X+R*Math.cos(b),Z+S*Math.sin(b),.206,-.991,1.191,'池の縁石')
    if(r()>.55&&x<63.124){
      a.tuft(x+.197*Math.cos(t),z+.239*Math.sin(t),.326,.596)
      if(i%4===0)a.shrub(x,z,.517,.384,.013)
    }
  }
  freeze(bed);ctx.dry(bed)
  lilies(p,r)
  sozu(ctx,p)
  bridge(ctx,p)
  freeze(p)
  // Submerged objects must not appear in the sky reflection above the pond.
  for(const o of p.children)if(o.geometry?.boundingBox?.max.y<.05)ctx.dry(o)
  const surface=group(ctx.root);water(ctx,surface)
  const fish=group(ctx.root);school(ctx,fish)
}
const pebble=new T.IcosahedronGeometry(1,0)
