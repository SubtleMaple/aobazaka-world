import * as T from 'three'
import {paint,mesh,random,HALF} from '../../kit.js'
import {noiseGL,jointsGL,regionGL,wellLimits} from '../../render/ground.js'
import {lightGL} from '../../render/lighting.js'
import {text} from '../../world/graphics.js'
import {COAST,SEAM} from '../../world/plan.js'
import {beachY,quay,strand,WATER,groyneTip} from './plan.js'

const header=`varying vec3 world;varying vec4 clip;uniform sampler2D grain,reflectMap,stoneMirror;
${lightGL}
${noiseGL}
float edge(float x){return 4.5-clamp(x-149.,0.,9.);}
float beach(float x){return -22.71-2.061*cos(x*.176)-1.317*sin(x*.329);}
float foamZ(float x){return beach(x)+1.01*sin(.826*worldTime+x*.27)+.58*sin(1.264*worldTime-x*.233);}
vec3 silk(vec2 p){
  return noise(p*vec2(4.81,6.51)+worldTime*vec2(.083,-.21)).rgb-.5;
}
vec2 screen(){return clip.xy/clip.w*vec2(.5,-.5)+.5;}`
const landVS=`varying vec3 world;varying vec4 clip;void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 clip=projectionMatrix*viewMatrix*vec4(world,1.);
 gl_Position=clip;
}`
function roadSheet(){
  return paint(3072,1280,(c,w,h)=>{
    const r=random(841)
    c.scale(w/176,h/72)
    c.translate(-91,8)
    function rect(x,z,a,b,col='#ede5d1'){
      c.fillStyle=col;c.fillRect(x-a*.5,z-b*.5,a,b)
    }
    function cross(x,z,rot){
      for(let i=-3;i<=3;i++){
        if(rot)rect(x+i*.838,z,.404,2.152)
        else rect(x,z+i*.838,2.152,.404)
      }
    }
    for(const z of [3.181,9.083]){
      for(const [a,b] of [[156,161.002],[164.621,195.134],[205.881,214.136],[220.117,251.441]])rect((a+b)/2,z,b-a,.126)
    }
    for(const x of [162.649,196.817,204.12,COAST])cross(x,6.12,false)
    for(let x=157.442;x<251;x+=4.18){
      if([162.65,196.82,204.11,COAST].some(t=>Math.abs(t-x)<2.57))continue
      rect(x,6.137,2.22,.124,'#e7a344')
    }
    for(const x of [197.733,203.267]){
      rect(x,19.25,.128,13.105);rect(x,41.017,.126,16.617)
    }
    for(const z of [11.36,24.09,33.63])cross(200.5,z,true)
    for(const z of [26.465,31.564]){
      rect(177.325,z,35.744,.126)
      rect(229.48,z,48.096,.126)
    }
    rect(200.362,49.33,5.72,.146)
    rect(251.146,6.112,.135,5.94)
    rect(253.881,29.012,.132,5.137)
    rect(160.867,28.998,.133,5.223)
    cross(162.348,28.996,false)
    for(const x of [171.34,188.871,210.643,232.861,247.252]){
      c.save();c.translate(x,4.541)
      c.fillStyle='#e9e6de'
      c.beginPath();c.moveTo(-1.32,0);c.lineTo(-.416,-.36);c.lineTo(-.574,-.105)
      c.lineTo(1.39,-.105);c.lineTo(1.39,.105);c.lineTo(-.574,.105);c.lineTo(-.416,.36);c.fill();c.restore()
    }
    for(const [x,z,d] of [[199.108,15.244,0],[202.021,20.187,Math.PI],[194.11,30.328,HALF],[207.421,27.726,-HALF]]){
      c.save();c.translate(x,z);c.rotate(d);c.scale(.041,.051)
      for(let j=0;j<3;j++)text(c,'止まれ'[j],0,-34+j*28,26,'#f6ebdb',22)
      c.restore()
    }
    // Faded cycling lane between the seawall and the first side street.
    for(let x=99;x<156;x+=2.5){
      rect(x,6.583,1.248,.073,'#d3dfcb')
      rect(x,9.959,1.247,.076,'#d3dfcb')
    }
    for(const x of [108,119,133,147,154]){
      for(let i=-1;i<=1;i++){
        c.save();c.translate(x+i*.136,8.281);c.rotate(.687)
        rect(.14,-.108,.078,.523,'#d8e0ce');rect(-.068,.117,.448,.078,'#d8e0ce')
        c.restore()
      }
    }
    for(let i=0;i<12536;i++){
      c.globalCompositeOperation='destination-out'
      rect(95+r()*159,2+r()*8,.034+r()*.125,.011+r()*.076,'#0004')
    }
  })
}
function foreshore(ctx){
  const [lo,hi]=strand
  // Two extra columns turn the beach down below low water. The return
  // stays inside the concrete and flares into a bank past the last bay,
  // closing the view through the stones without a separate draw call.
  const cells=203,span=hi-lo+.098
  const geometry=new T.PlaneGeometry(span*(cells+2)/cells,34,cells+2,81)
  geometry.rotateX(-HALF)
  geometry.translate((lo+hi)*.5,0,-21.495)
  const pos=geometry.attributes.position
  for(let i=0;i<pos.count;i++){
    const col=i%(cells+3),z=pos.getZ(i)
    const side=col===0?-1:col===cells+2?1:0
    if(side){
      const x=side<0?lo-.049:hi+.049
      const width=.052+.726*T.MathUtils.smoothstep(groyneTip-z,0,1.64)
      pos.setX(i,x+side*width)
      pos.setY(i,Math.min(WATER-.45,beachY(x,z)-.24))
    }else pos.setY(i,beachY(pos.getX(i),z))
  }
  geometry.computeVertexNormals()
  const sand=mesh(ctx.root,geometry,0,0,0,new T.ShaderMaterial({
    userData:{solid:true},uniforms:ctx.uni,vertexShader:landVS,fragmentShader:header+`
    void main(){
      vec2 p=world.xz;
      float d=length(cameraPosition-world);
      vec3 fine=noise(p*135.).rgb-.5;
      float t=noise(p*.693).b*.36+noise(p*.127).a*.48+noise(p*3.61).b*.16;
      float water=p.y-foamZ(p.x);
      float damp=1.-smoothstep(.19,4.912,water+fine.r*.059);
      float bank=smoothstep(.049,.466,max(${lo}.-p.x,p.x-${hi}.));
      damp=max(max(damp,.58*humidity),bank);
      vec3 shore=mix(vec3(.43,.307,.196),vec3(.89,.742,.466),t);
      vec2 st=p+vec2(noise(p*.22).r*.31,sin(p.x*.66)*.214);
      float comb=.25+.75*smoothstep(-.87,.72,sin(st.y*27.+.33*st.x+noise(st*5.11).a*3.171));
      shore*=.974+.058*comb+.46*fine.r-.472*damp+.06*fine.b;
      shore*=1.-.485*daylight;
      shore*=sunlight(world,vec3(.0,1.,.0))+.231*skyFill+pools(world);
      shore+=horizon*damp*.11*damp;
      float lacing=smoothstep(-.15,.426,noise(p*vec2(8.,21.)+worldTime*.347).r+fine.b*.7-.45);
      shore+=vec3(.74,.79,.734)*(.155+.321*daylight)*lacing*(1.-smoothstep(.011,.257,abs(water+fine.r*.21)));
      gl_FragColor=vec4(mix(shore,fogTint,fogAmount(d)),1.);
    }`
  }))
  sand.name='水ノ宮 ・ 白砂の浜'
  ctx.dry(sand)
  ctx.nav.floor((lo+hi)/2,-18.52,hi-lo+.044,28.06,(x,z)=>{
    const y=beachY(x,z)
    return y> -3.096?y:-Infinity
  },'sand')
}
function ocean(ctx){
  // Put one column of the wave mesh on each side of both sand edges.
  // The change in water height then happens under the breakwaters, not
  // across a whole ocean cell (1.41 m) on the open-water side.
  const cx=246,width=316,cols=224,rows=165
  const surface=new T.PlaneGeometry(width,219,cols,rows)
  const [lo,hi]=strand
  for(const [edge,left,right] of [[lo,lo-.04,lo+.245],[hi,hi-.22,hi+.04]]){
    const col=Math.floor(((edge-cx)/width+.5)*cols)
    for(let row=0;row<=rows;row++){
      const k=row*(cols+1)+col
      surface.attributes.position.setX(k,left-cx)
      surface.attributes.position.setX(k+1,right-cx)
    }
  }
  const sea=mesh(ctx.root,surface,cx,WATER,-104.951,new T.ShaderMaterial({
    uniforms:ctx.uni,
    vertexShader:`varying vec3 world;varying vec4 clip;uniform float worldTime;
      void main(){
        world=(modelMatrix*vec4(position,1.)).xyz;
        vec2 p=world.xz;
        float t=worldTime;
        float a=.046*sin(.531*p.x-1.06*p.y+t*1.04)+.057*sin(.328*p.y-.947*t)+.032*sin(.671*p.y-1.31*t+.762*p.x);
        world.y+=a*smoothstep(1.5,19.,-p.y);
        // Lift the moving foam over the real sand. The crest is clipped
        // against the same run-up function as the dark wet band below.
        float line=22.71+2.061*cos(p.x*.176)+1.317*sin(p.x*.329);
        float sand=-1.896+1.084*(p.y+4.5)/(line-4.5);
        // Run-up extends at most 1.59 m inland. Leave another two grid
        // rows for interpolation without lifting the sea up to the road.
        float onSand=step(${lo}.,p.x)*(1.-step(${hi}.,p.x));
        float crest=onSand*(1.-smoothstep(4.,6.,p.y+line));
        world.y=mix(world.y,max(world.y,sand+.018),crest);
        clip=projectionMatrix*viewMatrix*vec4(world,1.);
        gl_Position=clip;
      }`,
    fragmentShader:header+`
      void main(){
        vec2 p=world.xz;
        float d=distance(cameraPosition,world);
        float strand=smoothstep(${lo}.,${lo+.28},p.x)*(1.-smoothstep(${hi-.28},${hi}.,p.x));
        float reach=foamZ(p.x);
        float surf=reach-p.y;
        vec2 q=p+vec2(.291*worldTime,-.742*worldTime);
        vec3 Sw=silk(q*.36);
        vec3 n=noise(q*vec2(.68,2.36)+Sw.rg*.574).rgb-.5;
        vec3 fine=noise(q*vec2(3.46,13.74)+vec2(-.66*worldTime,.45*worldTime)+Sw.gb*2.61).rgb-.5;
        vec2 detail=noise(p*vec2(73.,114.)+worldTime*.31).gb-.5;
        float froth=Sw.g*.243+n.r*.443+fine.g*.188+detail.r*.066;
        float rim=surf+froth;
        float rings=rain*(circle(p,1.37,worldTime)+.51*circle(p+.331,2.12,worldTime*.76));
        vec2 waves=.37*Sw.rg+.711*n.rb+.336*fine.gb+.032*detail;
        vec2 shift=waves+vec2(1.,-.7)*rings*.443;
        vec3 normal=normalize(vec3(shift.x*.264,1.,shift.y*.31));
        vec3 v=normalize(cameraPosition-world);
        float fres=pow(1.-max(0.,dot(normal,v)),3.);
        vec3 sky=mix(groundFill,skyFill,.84)+.208*pools(world)+vec3(.034,.081,.175)*(1.-daylight);
        vec3 water=mix(vec3(.034,.219,.274),vec3(.015,.067,.152),smoothstep(-2.,18.,surf+(1.-strand)*9.));
        water+=vec3(.016,.213,.158)*(1.-smoothstep(0.,6.,rim))*strand;
        water*=sky*(1.+.551*froth+.13*Sw.b);
        vec2 scale=vec2(.09,.17)*(.294+.764*clamp(11./d,.04,1.));
        float mip=reflectionMip(reflectMap,screen()+waves*scale,.43+.73*fres+.76*rain);
        if(p.x<89.||p.y>edge(p.x)+.097||(p.x>${lo}.&&p.x<${hi}.&&rim<0.))discard;
        vec3 reflected=textureLod(reflectMap,clamp(screen()+shift*scale,.002,.998),mip).rgb;
        float show=(1.-smoothstep(14.,19.,cameraPosition.z))*smoothstep(91.,100.,cameraPosition.x);
        vec3 hue=mix(horizon,zenith,.16);
        water+=mix(hue,reflected,show)*(.238+.413*fres);
        vec3 lightDir=normalize(vec3(-sunDir.x,-sunDir.y,.34));
        lightDir=mix(lightDir,sunDir,daylight);
        float pearl=pow(max(0.,dot(reflect(-v,normal),lightDir)),111.);
        float sparkle=smoothstep(.205,.41,froth)*(.58+.42*sin(q.y*1.11));
        water+=vec3(.42,.66,.831)*(sparkle*.773+rings*.354)*(.36+.64*daylight);
        water+=sunHue*pearl*(3.57-2.97*clouds);
        float foam=1.-smoothstep(.0,.69,rim);
        float lace=abs(rim-1.25-.841*sin(p.x*.54-worldTime*.71)-Sw.r*.67-.12*detail.r);
        foam+=.748*(1.-smoothstep(.0,.337,lace));
        foam+=.75*(1.-smoothstep(.032,.291,abs(rim-3.086+Sw.b+.49*sin(p.x*.93-.536*worldTime))))*smoothstep(.04,.26,froth);
        water=mix(water,vec3(.83,.97,.99)*(.186+.31*horizon+.69*sky),clamp(foam*strand*(.82+1.18*froth),0.,1.));
        float mist=max(smoothstep(94.,145.,d),1.-exp(-sqr(d*fogDensity*.624)));
        vec3 afar=mix(fogTint,horizon,.036);
        gl_FragColor=vec4(mix(water,afar,mist),1.);
      }`
  }))
  sea.name='水ノ宮海岸 ・ 潮の満ち引き'
  sea.rotation.x=-HALF
  ctx.dry(sea)
  // The horizon always belongs to this coast, even at the far end of the pier.
  sea.frustumCulled=true
}
export function terrain(ctx){
  const entrance=ctx.nav.entrances?.find(h=>h.x0>SEAM)
  const road=new T.ShaderMaterial({
    uniforms:Object.assign(ctx.uni,{roadSheet:{value:roadSheet()},shoreWell:{value:wellLimits(entrance)}}),vertexShader:landVS,
    fragmentShader:header+`
    uniform sampler2D roadSheet;
    uniform vec4 shoreWell;
    ${regionGL}
    ${jointsGL}
    void main(){
      float x=world.x,z=world.z;
      vec2 p=world.xz;
      vec2 pixel=max(fwidth(p),vec2(.0001));
      float lip=edge(x);
      float d=distance(world,cameraPosition);
      float wetok=1.-sheltered(world);
      vec3 n=noise(p*91.).rgb-.5;
      vec3 ripple=silk(p)*.71;
      float low=noise(p*.621).b;
      float puddle=.11+.89*smoothstep(.26,.69,noise(p*1.847).g*.64+low*.26+n.b*.192+.102);
      float wet=humidity*wetok*puddle;
      float asphalt=1.-smoothstep(-.036,.022,min(max(abs(z-6.12)-3.371,abs(x-203.97)-47.36),
        min(max(abs(x-200.5)-3.112,abs(z-27.841)-21.992),max(abs(z-28.961)-2.851,abs(x-206.19)-48.22))));
      vec2 rate=vec2(.921,1.857),wall=p*rate;
      wall.x+=mod(floor(wall.y),2.)*.5;
      vec3 base=vec3(.314,.276,.224)*(.815+.22*tileTone(wall,pixel*rate,2.44).b);
      base*=1.-.24*joints(wall,pixel*rate,1.27,true);
      if(x<157.){
        vec2 deckRate=vec2(1.254,1.63),deck=p*deckRate;
        base=mix(vec3(.241,.25,.218),vec3(.297,.2,.131),smoothstep(9.97,10.575,z));
        base*=.97-.279*joints(deck,pixel*deckRate,1.27,false)+.169*tileTone(deck,pixel*deckRate,1.).r;
      }
      if(z>10.&&x>207.&&x<228.&&z<26.)base=vec3(.227,.254,.26)*(.86+.25*low-.27*joints(p*1.821,pixel*1.821,1.27,false));
      base=mix(base,vec3(.071,.077,.093),asphalt);
      vec2 st=vec2((x-91.)/176.,1.-(z+8.)/72.);
      vec4 stripe=texture2D(roadSheet,st);
      base=mix(base,stripe.rgb,stripe.a*(.72+n.r*.28));
      vec3 light=sunlight(world,vec3(0.,1.,0.))*.996+pools(world)+vec3(.126,.227,.34)*(1.-daylight);
      base*=light*(.82+.468*n.r+.263*low+.33*ripple.b);
      float rings=rain*wetok*puddle*(circle(p,1.56,worldTime)+.48*circle(p+3.32,2.044,worldTime*.801));
      vec2 shift=.053*n.rg+.034*ripple.rb+.051*(noise(p*vec2(12.,48.)+worldTime*.36).rg-.5);
      vec2 scale=vec2(.15,.438)*mix(1.,.34,wet);
      vec2 baseUV=screen()+shift*scale;
      float mip=reflectionMip(stoneMirror,baseUV,2.13-1.525*wet);
      if(z<lip||region(p,shoreWell))discard;
      vec3 reflected=textureLod(stoneMirror,clamp(baseUV+rings*vec2(.037,-.03)*scale,.002,.998),mip).rgb;
      vec3 color=base*(1.-.52*wet)+reflected*(.187*humidity+.41*wet)*(.29+.71*wetok)*(1.-daylight*.33)+vec3(.21,.48,.71)*rings*.301;
      gl_FragColor=vec4(mix(color,fogTint,fogAmount(d)),1.);
    }`
  })
  const east=mesh(ctx.root,new T.PlaneGeometry(177,139),SEAM+88.5,0,65,road)
  east.name='海岸通り'
  east.rotation.x=-HALF
  ctx.dry(east)
  ctx.nav.coast=quay
  foreshore(ctx)
  ocean(ctx)
}

