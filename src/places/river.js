import * as T from 'three'
import {group,box,cyl,rod,mesh,panel,paint,glow,freeze,metal,random,surface,mineral,lamp,HALF} from '../kit.js'
import {badge,board,practical} from '../world/graphics.js'
import {clamp,CROSSINGS,ROAD_BRIDGE,bridgeHeight} from '../world/plan.js'
import {noiseGL} from '../render/ground.js'
import {lightGL} from '../render/lighting.js'

const QUAY=-2.44,WATER=-2.98
const iron='#394544',rust='#74473a',slate='#596569',post='#455051'
const quayRail='#41342e'
const granite=['#9e9990','#888583','#7e837d','#908e80','#958e84','#7c7e78']
const cedar=['#794231','#904c30','#724532','#8b543b','#895036','#914f33']
const gold='#dea845',vermilion='#c63d21',ebony='#292629'
const lampMat=practical('#ffcc72',2.52)
function water(ctx,source){
  const mat=new T.ShaderMaterial({
    uniforms:Object.assign(ctx.uni,{reflectMap:{value:source}}),
    vertexShader:`
      varying vec3 world;
      varying vec4 ndc;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        ndc=projectionMatrix*viewMatrix*vec4(world,1.);
        gl_Position=ndc;
      }`,
    fragmentShader:`
      varying vec3 world;
      varying vec4 ndc;
      uniform sampler2D grain,reflectMap;
      ${lightGL}
      ${noiseGL}
      void main(){
        vec3 v=normalize(cameraPosition-world);
        vec2 uv=ndc.xy/ndc.w*vec2(.5,-.5)+.5;
        float d=distance(cameraPosition,world);
        vec2 q=world.xz*vec2(.9,1.4);
        float sky=1.-sheltered(world);
        vec3 low=noise(q*vec2(1.8,3.9)+vec2(.28,-.53)*worldTime).rgb-.5;
        vec3 fine=noise(q*vec2(4.3,13.4)-vec2(.18,.96)*worldTime+low.rb*.76).rgb-.5;
        vec3 tiny=noise(q*vec2(28.,46.)+low.gb*.26+vec2(.53,-2.4)*worldTime).rgb-.5;
        float rings=rain*sky*(circle(q,1.18,worldTime)+.58*circle(q+1.43,1.73,worldTime*.8));
        vec2 waves=low.rb*.68+fine.gb*.46+tiny.rb*(.216+rain*.29);
        vec2 slope=waves+rings*vec2(.67,-.71);
        vec3 n=normalize(vec3(slope.x*.18,1.,slope.y*.19));
        float fresnel=pow(1.-max(0.,dot(n,v)),3.);
        vec2 scale=vec2(.052,.18)*(.56+rain*.29)*clamp(8./d,.32,1.);
        float mip=reflectionMip(reflectMap,uv+waves*scale,.46+.11*fresnel+.76*rain);
        vec3 ref=textureLod(reflectMap,clamp(uv+slope*scale,.002,.998),mip).rgb;
        vec3 light=pools(world)+sunlight(world,n);
        vec3 color=mix(vec3(.006,.028,.049),vec3(.029,.162,.168),daylight);
        color*=.57+.43*sky;
        float edge=min(48.-world.x,world.x-38.);
        vec2 sq=abs(world.xz-vec2(39.,8.8))-vec2(1.65,21.8);
        edge=min(edge,max(sq.x,sq.y));
        color*=.58+.42*smoothstep(.02,1.8,edge);
        color+=vec3(.058,.152,.137)*smoothstep(.42,.72,slope.y+low.r)*light.r;
        color+=vec3(.15,.32,.4)*rings*(.39+.65*daylight);
        color+=ref*(.46+.42*fresnel)*smoothstep(0.,2.4,19.-abs(cameraPosition.x-43.));
        vec3 R=reflect(-v,n);
        float sun=max(0.,dot(R,sunDir));
        color+=sunHue*(1.-clouds)*daylight*(4.5*pow(sun,490.)+.38*pow(sun,39.));
        gl_FragColor=vec4(mix(color,fogTint,fogAmount(d)),1.);
      }`
  })
  const g=mesh(ctx.root,new T.PlaneGeometry(10.06,210),43,WATER,0,mat)
  g.rotation.x=-HALF
  g.name='翡翠川'
  ctx.dry(g)
}
function revetment(){
  const r=random(916)
  return surface('川石','#ccc3af',.79,.02,paint(768,512,(c,w,h)=>{
    c.fillStyle='#4e534e';c.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
      for(let i=-1;i<6;i++){
        const x=(i+.5*(j%2))*w/6,y=j*h/6
        const a=w/6,b=h/6,shade=113+r()*57
        c.beginPath();c.roundRect(x+3,y+3,a-6,b-6,5+9*r())
        c.fillStyle='rgb('+[shade-2,shade+1,shade-3]+')';c.fill()
        c.strokeStyle='#1e2e2c57';c.lineWidth=4;c.stroke()
        c.fillStyle='#e8efde34';c.fillRect(x+12,y+3,a-24,5)
        c.fillStyle='#14192447';c.fillRect(x+12,y+b-11,a-24,8)
      }
    }
    for(let i=0;i<38029;i++){
      c.fillStyle=r()>.46?'#3e383137':'#fafbff34'
      c.fillRect(w*r(),h*r(),.57+4*r(),.5+3*r())
    }
    for(let i=0;i<320;i++){
      c.fillStyle=r()>.41?'#2727120d':'#d1fc830d'
      c.beginPath();c.ellipse(w*r(),h*r(),r()*32,r()*26,0,0,6.29);c.fill()
    }
  }),[3.92,2.61])
}
function bollard(p,x,y,z,h,red=false,withLight=false){
  const w=withLight?.22:.122
  box(p,w,h,w,x,y+h/2,z,red?vermilion:post)
  box(p,w*1.26,.11,w*1.26,x,y+.061,z,red?ebony:'#585f58')
  box(p,w*1.12,.069,w*1.12,x,y+h,z,red?gold:ebony)
  if(!withLight)return
  const Y=y+h+.176
  box(p,.225,.3,.225,x,Y,z,lampMat,.011)
  for(const i of [-1,1])for(const j of [-1,1])box(p,.022,.327,.022,x+.111*i,Y,z+.111*j,ebony)
  for(const j of [-1,1])box(p,.26,.047,.26,x,Y+.167*j,z,ebony)
  const hat=mesh(p,new T.CylinderGeometry(.036,.244,.106,4),x,Y+.231,z,ebony)
  hat.rotation.y=Math.PI/4
  cyl(p,.033,.069,x,Y+.295,z,gold,8)
  glow(p,x,Y,z,.97,'#ffc36a',.23)
}
function bankFence(ctx,root,x,z1,z2){
  const len=z2-z1
  const n=Math.max(1,Math.ceil(len/2.05)),s=len/n
  ctx.nav.rail(x,z1,x,z2,.093,-.35,1.12,'川の柵')
  box(root,.26,.157,len,x,.063,(z1+z2)/2,slate)
  box(root,.078,.082,len+.07,x,1.025,(z1+z2)/2,iron)
  for(const y of [.39,.72])box(root,.04,.048,len,x,y,(z1+z2)/2,iron)
  for(let j=0;j<=n;j++){
    const z=z1+s*j
    box(root,.083,1.02,.092,x,.518,z,post)
    box(root,.1,.066,.1,x,1.07,z,iron)
    if(j%3===1)box(root,.109,.077,.1,x,.954,z,'#e3a94e')
    if(j===n)continue
    for(let k=1;k<6;k++)box(root,.021,.826,.019,x,.57,z+s*k/6,iron)
  }
}
function motorBridge(ctx,root){
  const {nav}=ctx
  const {west,top,end,east,rise,curb}=ROAD_BRIDGE
  const [north,south]=CROSSINGS[1],z=(north+south)/2,depth=south-north
  const cx=(west+east)/2,width=east-west,H=bridgeHeight
  root.name='翡翠橋'
  const under=group(ctx.root)
  under.name='翡翠橋・桁下'
  // Shear each solid, including its end faces, to the road profile.
  // Mitres then meet on a vertical plane even at the two changes of grade.
  function band(start,finish,high,low,d,at,mat,parent=root){
    const cuts=[start,...[top,end].filter(x=>x>start&&x<finish),finish]
    for(let j=1;j<cuts.length;j++){
      const a=cuts[j-1],b=cuts[j],delta=H(b)-H(a)
      const x=(a+b)/2,y=(H(a)+H(b)+high+low)/2
      if(Math.abs(delta)<.00001)box(parent,b-a,high-low,d,x,y,at,mat)
      else{
        const geo=new T.BoxGeometry(b-a,high-low,d)
        geo.applyMatrix4(new T.Matrix4().makeShear(delta/(b-a),0,0,0,0,0))
        mesh(parent,geo,x,y,at,mat)
      }
    }
  }
  const soffit=(...args)=>band(...args,under)
  // The full-depth girders run from a bearing over the water to the
  // east abutment. A much shorter slab spans the walk on the west side.
  nav.hole(cx,z,width,depth)
  nav.floor(cx,z,width,depth,H,'road')
  nav.cover(39.29,z,2.58,depth,rise-.29,-3.3,'underbridge')
  nav.cover(44.29,z,7.42,depth,-.55,-3.3,'underbridge')
  soffit(west,east,-.012,-.232,depth,z,'#878c83')
  // Fill the landings down to grade without filling the path or river.
  for(const [a,b] of [[west,top],[top,38],[48,east]]){
    const geo=new T.BoxGeometry(b-a,1,depth-.016)
    const pos=geo.attributes.position
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i)<0?a:b
      pos.setY(i,pos.getY(i)>0?H(x)-.157:-.24)
    }
    geo.computeVertexNormals()
    mesh(under,geo,(a+b)/2,0,z,'#727972')
  }
  box(under,.134,.586,depth-.034,37.997,.14,z,slate)
  const pier=40.945
  box(under,.509,.395,depth-.048,pier,.239,z,slate)
  for(const Z of [z-4.64,z,z+4.64]){
    box(under,.368,3.38,.531,pier,-1.637,Z,'#858783',.021)
    box(under,.554,.25,.683,pier,-2.987,Z,'#4d5a55',.019)
    box(under,.471,.148,.74,pier,-.022,Z,iron)
  }
  for(let j=-2;j<=2;j++){
    soffit(pier,48.074,-.215,-.54,.149,z+j*2.37,iron)
    soffit(pier,48.089,-.534,-.582,.244,z+j*2.37,slate)
  }
  // Low-profile luminaires sit flat against the soffit. Conduit runs
  // along the margin of the wall instead of across the walking line.
  for(const X of [38.64,39.895])for(const Z of [6.9,11.97]){
    box(under,.606,.025,.241,X,rise-.241,Z,slate)
    box(under,.534,.034,.187,X,rise-.269,Z,lamp('#ffeac9',1.69))
    ctx.lamp(X,rise-.81,Z,'#ffd08e',.8,3.3)
  }
  for(const s of [-1,1]){
    const edge=z+s*4.897,walk=z+s*4.28
    band(west,east,curb,-.058,1.55,walk,'#ada798')
    nav.floor(cx,walk,width,1.55,x=>H(x)+curb,'stone')
    nav.rail(west+.04,edge,east-.04,edge,.1,-.11,rise+1.21,'翡翠橋')
    // Kerb and fascia terminate inside the approach, not flush with the
    // end faces of the wider stone pavement.
    band(west+.026,east-.026,.246,.059,.29,edge,slate)
    band(west,east,1.169,1.091,.102,edge,iron)
    band(west,east,.67,.61,.071,edge,iron)
    // Splice the approach railings into the stone name posts.
    for(const [a,b,n] of [[west+.096,37.66,5],[37.66,48.34,6],[48.34,east-.096,1]]){
      for(let j=0;j<=n*10;j++){
        const x=a+(b-a)*j/(n*10),h=H(x)
        if(Math.min(Math.abs(x-37.66),Math.abs(x-48.34))<.28)continue
        if(j%10===0){
          const lit=(a===37.66&&j===30)
          bollard(root,x,h+.112,edge,1.04,false,lit)
          if(lit)ctx.lamp(x,h+1.327,edge,'#ffb970',1.37,4)
        }else box(root,.027,.87,.032,x,h+.67,edge,post)
      }
    }
    for(const x of [37.66,48.34]){
      const h=H(x)
      box(root,.51,1.293,.551,x,h+.583,edge,'#777978',.018)
      box(root,.589,.111,.622,x,h+1.266,edge,'#878379',.019)
      const t=badge('翡翠橋','KAWASEMI','#232f37','#d6ba72',{ratio:1.57,mincho:true})
      panel(root,.402,.255,x,h+.85,edge-s*.278,t,s>0?Math.PI:0,0,.17)
    }
    // Return the approach cheek plates into the bank rather than leaving
    // an open lip between the asphalt, kerb and sloped rails.
    band(west+.045,east-.045,.088,-.071,.095,z+s*5.068,slate)
    soffit(37.75,48.25,.017,-.259,.109,z+s*5.115,post)
    // The folded lower flange projects beneath the slab. Its ends
    // return into the deeper edge channel without a shared end cap.
    soffit(37.782,48.218,-.187,-.248,.137,z+s*5.12,iron)
    for(let j=0;j<=10;j++){
      const x=38+j
      box(under,.044,.249,.152,x,H(x)-.112,z+s*5.115,iron)
    }
    for(const x of [39.45,42.5,46.49]){
      // Keep the light and housing clear of the bands and the rivet ribs.
      soffit(x-.4,x+.4,-.023,-.161,.118,z+s*5.191,iron)
      soffit(x-.344,x+.344,-.05,-.129,.051,z+s*5.261,lampMat)
      ctx.lamp(x,H(x)-.29,z+s*5.52,'#ffc47d',1,3.8)
    }
  }
  // The street mirror looks up through the pavement. It must not see
  // the underside of its own deck. The river reflection still needs it.
  freeze(under)
  under.traverse(o=>{if(o.isMesh)o.userData.belowRoad=true})
}

function moonBridge(ctx,p,z,red){
  const {nav}=ctx
  const r=random(red?892:651)
  const half=5.62,height=red?.956:.476
  const H=x=>.037+height*clamp(1-((x-43)/half)**2)
  const width=red?3.554:3.727
  const n=42
  const left=43-half,right=43+half,step=(right-left)/n
  const rail=red?vermilion:'#76513e'
  const label=red?'宵の橋':'鈴木橋'
  nav.floor(43,z,half*2,width+.04,(x)=>H(x),'wood')
  nav.cover(43,z,10,width,.192,-3.4,'underbridge')
  for(let i=0;i<n;i++){
    const a=left+step*i,b=a+step,x=(a+b)/2
    const angle=Math.atan2(H(b)-H(a),step)
    const span=Math.hypot(H(b)-H(a),step)
    const y=H(x)
    const deck=box(p,span-.008,.168,width,x,y-.087,z,cedar[Math.floor(r()*cedar.length)])
    deck.rotation.z=angle
    for(const s of [-1,1]){
      const Z=z+s*(width*.5-.139)
      box(p,span+.016,.118,.145,x,y+.096,Z,rail).rotation.z=angle
      box(p,span+.052,.437,.233,x,y-.296,Z,red?'#802d22':rust).rotation.z=angle
      for(const u of [.42,.841,1.01])box(p,span+.014,u===1.01?.091:.047,u===1.01?.137:.067,x,y+u,Z,u===1.01&&red?ebony:rail).rotation.z=angle
      box(p,.034,.681,.035,x,y+.499,Z,rail)
      if(i%7===1||i%7===6)box(p,.031,.013,.031,x,y+.005,Z-s*.25,iron)
    }
  }
  for(const s of [-1,1]){
    const Z=z+s*(width*.5-.139)
    nav.rail(left,Z,right,Z,.087,-.28,2.48,label)
    for(let j=0;j<=6;j++){
      const x=left+j*step*7
      const light=j%3===0
      bollard(p,x,H(x),Z,1.12,red,light)
      if(light)ctx.lamp(x,H(x)+1.22,Z,'#ffaf5b',1.64,3.651)
      else{
        cyl(p,.073,.103,x,H(x)+1.097,Z,ebony,10)
        const giboshi=mesh(p,new T.SphereGeometry(.082,10,6),x,H(x)+1.223,Z,metal('#8e7857',.38,.7))
        giboshi.scale.y=1.38
        cyl(p,.037,.069,x,H(x)+1.326,Z,gold,10)
      }
    }
    for(const x of [40.16,45.84]){
      const y=H(x)
      box(p,.384,y+3.48,.38,x,(y-3.48)/2,Z,quayRail)
      box(p,.51,.483,.52,x,-2.83,Z,slate)
      box(p,.617,.106,.64,x,-2.559,Z,'#858684')
      box(p,.474,.181,.479,x,y-.569,Z,rail)
      for(const t of [-1,1])rod(p,[x,y-1.37,Z],[x+t*1.07,y-.579,Z],.103,quayRail,6)
    }
    for(const x of [left-.37,right+.37]){
      const side=x<43?1:-1
      box(p,.442,1.268,.45,x,.624,Z,'#626760',.025)
      box(p,.527,.124,.55,x,1.314,Z,'#797972',.023)
      nav.block(x,Z,.46,.46,-.32,1.41,label)
      panel(p,.248,.782,x-side*.224,.767,Z,badge(label,'','#352e29','#ddc387',{vertical:true,mincho:true}),-side*HALF,0,.24)
    }
  }
}
function walkByWater(ctx,p,wall){
  const {nav}=ctx
  const left=38,right=40.58,center=(left+right)/2,width=right-left
  const n=15,dz=.328,run=n*dz
  const ends=[[-10.05,1],[27.96,-1]]
  const lo=ends[0][0]+run,hi=ends[1][0]-run
  // Inset masonry ends at the underside of the pavement. Sharing its
  // top face made the revetment flash through the path under the bridge.
  box(p,width-.032,.809,hi-lo-.022,center,QUAY-.4925,(hi+lo)/2,wall)
  const paving=surface('川沿いの敷石','#918d84',.82,.03,mineral(171,1.42),[1.96,1.96],.006)
  box(p,width,.088,hi-lo,center,QUAY-.044,(hi+lo)/2,paving)
  nav.floor(center,(hi+lo)/2,width,hi-lo+.015,QUAY,'stone')
  nav.rail(left,lo,left,hi,.047,-3,-.064,'護岸')
  nav.rail(right-.057,lo,right-.057,hi,.082,-3,QUAY+.852,'水辺の柵')
  const rep=Math.ceil((hi-lo)/1.404)
  for(let j=0;j<=rep;j++){
    const z=lo+j*(hi-lo)/rep
    if(j<rep){
      const pitch=(hi-lo)/rep
      box(p,width-.01,.016,.015,center,QUAY-.004,z,'#5e6866')
      for(const k of [-1,1])box(p,.012,.014,pitch-.022,center+k*.434,QUAY-.004,z+pitch/2,'#697173')
    }
    box(p,.083,.759,.083,right-.103,QUAY+.362,z,quayRail)
    box(p,.152,.057,.144,right-.103,QUAY+.732,z,post)
    if(j%4===2){
      box(p,.098,.14,.098,right-.103,QUAY+.81,z,lampMat)
      box(p,.14,.049,.14,right-.103,QUAY+.907,z,ebony)
      ctx.lamp(right-.17,QUAY+.84,z,'#ffc275',.72,3.58)
    }
  }
  for(const h of [.36,.63])cyl(p,.024,hi-lo,right-.103,QUAY+h,(hi+lo)/2,post,7).rotation.x=HALF
  for(const [start,sgn] of ends){
    const landing=start-sgn*.948
    box(p,width-.032,3.417,1.878,center,-1.8235,landing,wall)
    box(p,width,.115,1.9,center,-.0575,landing,paving)
    nav.floor(center,landing,width+.13,1.91,0,'stone')
    nav.rail(left,landing-sgn*.942,right,landing-sgn*.942,.112,-.2,1.16,'川の階段')
    for(const x of [left+.035,right-.06])bollard(p,x,0,landing-sgn*.888,1.04,false,x>39)
    for(const h of [.46,.83,1.04])box(p,width,.058,.063,center,h,landing-sgn*.888,iron)
    bankFence(ctx,p,right-.085,landing-.951,landing+.951)
    const H=z=>clamp((z-start)*sgn/run)*QUAY
    nav.floor(center,start+sgn*run/2,width,run+.01,(x,z)=>H(z),'stone')
    for(let j=0;j<n;j++){
      const z=start+sgn*(j+.5)*dz,y=H(z)
      box(p,width,y+3.54,dz,center,(y-3.54)/2,z,granite[j%6])
      box(p,width-.059,.012,.056,center,y+.002,z+sgn*(dz/2-.042),j%14===0?'#e3b050':'#c0bba7')
    }
    for(const x of [left+.144,right-.096]){
      nav.rail(x,start,x,start+sgn*run,.085,-3,1.128,'川の階段')
      for(const h of [.56,.91])rod(p,[x,h,start],[x,h+QUAY,start+sgn*run],.032,iron,9)
      for(let i=0;i<=5;i++){
        const z=start+sgn*i*run/5
        cyl(p,.039,1.139,x,H(z)+.342,z,iron,8)
      }
      rod(p,[x,.91,start],[x,.91,start-sgn*.4],.032,iron,9)
      rod(p,[x,.91,start-sgn*.4],[x,.031,start-sgn*.4],.032,iron,9)
      if(x>39)rod(p,[x,.91+QUAY,start+sgn*run],[x,QUAY+.686,start+sgn*(run+.18)],.032,iron)
    }
    const Z=landing-sgn*1.29
    ctx.lamp(38.46,1.236,Z,'#ffca7e',.93,3.7)
    const stand=group(p,37.81,0,Z);stand.rotation.y=-HALF
    board(stand,1.17,.343,0,1.238,0,badge('川辺の遊歩道','RIVERSIDE WALK','#235159','#ffebc9'),0,.42,true)
    for(const x of [-.369,.369])box(stand,.046,1.18,.051,x,.59,0,iron)
  }
  // Small flood-depth plaques, drain inlets, tie rings and damp marks.
  const bankFace=37.693+.61/2
  // Bed each backplate into the masonry, keeping the scales and grilles
  // on the same outer plane regardless of the mounting depth.
  const mount=(front,h,d,y,z,mat)=>{
    const back=bankFace-.008
    box(p,front-back,h,d,(front+back)/2,y,z,mat)
  }
  for(const z of [-4,1.41,17.41,21.72]){
    mount(38.1665,1.761,.195,-1.526,z,'#80877f')
    for(let j=0;j<16;j++)box(p,.017,.064,.151,38.173,-2.307+j*.1,z,j%5?'#f4e9cb':'#b5442d')
    mount(38.123,.35,.542,-2.146,z+.496,'#232421')
    for(let j=0;j<6;j++)box(p,.118,.364,.031,38.089,-2.146,z+.27+.09*j,'#615e5a')
  }
}

function banks(ctx){
  const r=random(9957)
  const wall=revetment(),g=ctx.garden
  const p=group(ctx.root)
  p.name='川辺の遊歩道'
  box(p,.61,3.729,182,37.693,-1.892,0,wall)
  box(p,.61,3.729,182,48.307,-1.892,0,wall)
  const ends=[[-86,-20.31],[-16.69,4.4],[14.6,34.1],[37.9,86]]
  for(const [a,b] of ends){
    ctx.nav.hole(43,(a+b)/2,10.001,b-a)
    bankFence(ctx,p,48.117,a,b)
    if(b===4.4){
      bankFence(ctx,p,37.883,a,-11.95)
      bankFence(ctx,p,37.883,-10.05,b)
    }else if(a===14.6){
      bankFence(ctx,p,37.883,a,27.96)
      bankFence(ctx,p,37.883,29.86,b)
    }else bankFence(ctx,p,37.883,a,b)
  }
  for(const x of [38.014,47.986]){
    for(const y of [-.34,-2.821])box(p,.104,.131,172,x,y,0,'#474e48')
    for(let j=-19;j<19;j++)box(p,.126,3.44,.07,x,-1.753,j*4.3,'#646859')
    for(let j=0;j<124;j++){
      const z=-74+154*r(),u=x<43?-1:1
      if(x<43&&z>-15&&z<31)continue
      const w=.45+r()*.94
      g.stone(x-u*w*.61,z,w,.41+r()*.84,WATER-.24)
      if(r()<.78)g.shrub(x-u*w*.463,z,.556+r()*.97,.47+r()*.81,WATER+.044)
    }
  }
  walkByWater(ctx,p,wall)
  freeze(p)
  const b=group(ctx.root)
  motorBridge(ctx,b)
  freeze(b)
  for(const z of [-18.5,36]){
    const arch=group(ctx.root)
    moonBridge(ctx,arch,z,z<0)
    freeze(arch)
  }
  // A string of bank-side trees sets the silhouette behind the bridge.
  for(let i=0;i<2;i++){
    const x=i?49.52:36.44
    for(let j=-10;j<=9;j++){
      const z=j*6.63+r()*2.5
      if(CROSSINGS.some(([a,b])=>z>a-1.61&&z<b+1.61)||(!i&&((z>-14&&z< -8)||(z>26&&z<32))))continue
      const h=4.6+2.51*r(),X=x+r()*.48
      ctx.land.disk(X,z,1.14,'moss')
      g.tree(X,z,h,i&&j%2===0?'sakura':j%5===0?'maple':'green',0,Math.abs(j)<6?1:0)
      for(let k=0;k<5;k++){
        const a=r()*6.28,d=.45+r()*.39
        g.shrub(X+Math.cos(a)*d,z+Math.sin(a)*d,.449+r()*.351,.25+r()*.34)
      }
    }
  }
}
export function riverside(ctx,pass){
  water(ctx,pass.river)
  banks(ctx)
}

