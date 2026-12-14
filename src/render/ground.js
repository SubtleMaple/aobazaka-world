import * as T from 'three'
import {paint,random} from '../kit.js'
import {asphalt} from '../districts/yamasato-night/road.js'
import {lightGL} from './lighting.js'
import {POND,CROSSINGS,RIVER,SEAM,ROAD_BRIDGE,bridgeHeight} from '../world/plan.js'

function markings(extras){
  const t=paint(4096,4096,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/160,h/160)
    const rect=(x,z,s,d,C='#c6d3d9')=>{c.fillStyle=C;c.fillRect(x-s/2,z-d/2,s,d)}
    function road(alongZ,axis,from,to,width,gaps,divider=true){
      const draw=(t,q,w,d,C)=>alongZ?rect(axis+q,t,d,w,C):rect(t,axis+q,w,d,C)
      let cur=from
      for(const [lo,hi] of [...gaps,[to,to]]){
        for(const s of [-1,1])draw((lo+cur)/2,s*(width*.5-.37),lo-cur,.11)
        if(divider)for(let t=cur+1.7;t<lo-1.35;t+=4)draw(t,0,2.4,.093,'#ffb745')
        cur=hi
      }
    }
    road(false,9.5,-79,71.96,7,[[-35,-25],[8,20],[51,60]])
    road(true,14,-32,55.13,6,[[-21,-13],[3.3,16.6],[31,39]])
    road(true,-30,-50,50,5.8,[[-21,-13],[3.3,16.6],[31,39]],false)
    road(false,-17.45,-64,10.99,5,[[-33,-27]],false)
    road(false,35,-58,33,5,[[-33,-27],[11,17]],false)
    rect(71.918,9.5,.116,6.329)
    rect(-30,49.94,5.136,.114)
    rect(-30,-49.97,5.221,.114)
    rect(14,53.016,5.263,.227)
    rect(-66.211,9.512,.19,6.274)
    rect(-58.029,35,.117,4.284)
    rect(32.97,35,.107,4.314)
    function crossing(x,z,n,step,len,rot=false){
      for(let j=0;j<n;j++){
        const t=(j-(n-1)/2)*step
        rot?rect(x+t,z,.41,len):rect(x,z+t,len,.41)
      }
    }
    for(const x of [-34.35,-25.48,51.12,60.3])crossing(x,9.5,8,.82,2.16)
    for(const z of [4.73,14.51])crossing(-30,z,7,.77,1.77,true)
    for(const z of [-21.1,-13.95,31.35,38.66])for(const x of [-30,14])crossing(x,z,7,.77,1.68,true)
    for(const [x,z] of [[-39,11.3],[-27,7.85],[5,33.68],[-35,-18.4]]){
      c.save();c.translate(x,z);c.rotate(x===-39?Math.PI/2:-Math.PI/2)
      c.fillStyle='#fff1df';c.textAlign='center';c.font='bold 34px sans-serif'
      c.scale(1/30,1/24)
      for(let j=0;j<3;j++)c.fillText('止まれ'[j],0,38*j,32)
      c.restore()
    }
    c.fillStyle='#e5e9df'
    for(let j=0;j<8;j++){
      for(const x of [9.25,18.85])rect(x,6.72+j*.8,2.53,.405)
      for(const z of [4.33,14.8])rect(11.51+j*.71,z,.36,2.15)
    }
    rect(7.2,7.96,.24,2.9);rect(20.83,11,.24,2.92)
    rect(15.5,2.5,2.95,.23);rect(12.5,16.66,2.95,.23)
    for(const x of [-7.7,-5.08,-2.46,.16]){
      rect(x,3.76,.085,3.61);rect(x,5.55,.36,.085)
      rect(x+.17,1.95,.4,.085)
    }
    for (const x of [-6.39,-3.77,-1.15]){
      rect(x,1.95,2.56,.08)
      rect(x,3.68,2.45,3.36,'rgba(32,43,64,.15)')
      c.textAlign='center';c.fillStyle='#cad9d7'
      c.font='bold 28px Arial'; c.save(); c.translate(x,4.85);c.scale(160/w,160/w);c.fillText('P  '+(1+Math.round((x+6.39)/2.62)),0,0);c.restore()
    }
    for(const x of [-16,-9,-2,4,22,28,35]){
      c.save();c.translate(x,7.75)
      if(x>18){c.translate(0,3.4);c.rotate(Math.PI)}
      c.beginPath();c.moveTo(.9,0);c.lineTo(.07,-.36);c.lineTo(.24,-.056)
      c.lineTo(-.91,-.056);c.lineTo(-.91,.056);c.lineTo(.24,.056);c.lineTo(.07,.36)
      c.fill();c.restore()
    }
    extras?.(c)
    // tactile guide and raised dots at the pedestrian crossings
    for(const [x,z,n,angle] of [[9.22,5.4,7,0],[10.3,4.3,6,1],[9.25,13.58,6,0],[17.6,4.2,6,1]]){
      c.save();c.translate(x,z);c.rotate(angle*Math.PI*.5)
      for(let i=0;i<n;i++) {
        const x=.31*(i-(n-1)*.5)
        rect(x,0,.298,.31,'#e39226')
        for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
          rect(x+a*.056,b*.056,.029,.031,'#a1531b');rect(x+a*.056,b*.056-.008,.022,.023,'#ffd654')
        }
      }
      c.restore()
    }
  })
  t.anisotropy=4
  return t
}
function shadows(blocks){
  const t=paint(2048,2048,(c,w,h)=>{
    const layer=document.createElement('canvas')
    layer.width=w;layer.height=h
    const l=layer.getContext('2d',{willReadFrequently:true})
    l.translate(w/2,h/2);l.scale(w/160,h/160)
    l.fillStyle=l.strokeStyle='#080714'
    for(const b of blocks){
      if(b.bottom>.4||b.top<.1)continue
      if(b.r!=null){
        l.beginPath();l.lineWidth=.05+2*b.r;l.moveTo(b.x,b.z);l.lineTo(b.x+b.vx,b.z+b.vz);l.stroke()
      }else l.fillRect(b.x0,b.z0,b.w,b.d)
    }
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    for(const [rad,strength] of [[.44,.52],[.09,.74]]){
      c.filter='blur('+rad*w/160+'px)'
      c.globalAlpha=strength
      c.drawImage(layer,0,0)
    }
  })
  return t
}
export function noiseTex(){
  const r=random(321), data=Uint8Array.from({length:256*256*4},()=>Math.floor(r()*256))
  const texture=new T.DataTexture(data,256,256)
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true
  texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.needsUpdate=true
  return texture
}
export const noiseGL=`
vec4 noise(vec2 p) {return texture2D(grain,(p+.5)/256.);}
// Account for the texels spanned by the distorted reflection. Limit the
// added blur to preserve rippled highlights on nearby wet surfaces.
// Take derivatives only on continuous coordinates before adding rain
// rings. The ring mask itself uses fwidth, so differentiating the final
// distorted coordinate would require unsupported higher derivatives.
float reflectionMip(sampler2D image,vec2 uv,float level){
  vec2 p=uv*vec2(textureSize(image,0));
  vec2 dx=dFdx(p),dy=dFdy(p);
  float radius2=max(dot(dx,dx),dot(dy,dy));
  return clamp(.5*log2(max(radius2,1.)),level,level+1.8);
}
// A ripple belongs to a single cell. Implicit mip selection across
// floor() boundaries can change its random phase as the viewer moves.
vec4 fixedSeed(vec2 cell){return textureLod(grain,(cell+.5)/256.,0.);}
float circle(vec2 p,float freq,float t){
  vec2 cell=p*freq,span=fwidth(cell);
  float coverage=1.-smoothstep(.056,.39,max(span.x,span.y));
  vec4 seed=fixedSeed(floor(cell)*5.);
  float phase=fract(t*1.51+seed.b);
  float r=length(fract(cell)-.25-seed.rg*.5);
  float f=r-.25*phase;
  return coverage*(1.-smoothstep(.005,.024+min(.047,fwidth(r)),abs(f)))*(1.-phase)*smoothstep(.0,.085,phase);
}
`
// The pixel footprint must come from the unshifted, continuous world
// coordinates. Differentiating a staggered brick row gives a spurious
// half-brick footprint at each joint. Limit line energy as cells shrink,
// then converge to their mean coverage below two pixels per cell.
export const jointsGL=`
float joints(vec2 cell,vec2 span,float width,bool staggered){
  vec2 fade=smoothstep(vec2(.18),vec2(.55),span);
  if(staggered)fade.x=max(fade.x,fade.y);
  vec2 dist=abs(fract(cell+.5)-.5)/span;
  vec2 line=1.-smoothstep(vec2(.1),vec2(width),dist);
  line*=min(vec2(1.),.05/span);
  line=mix(line,vec2((.1+width)*.05),fade);
  return 1.-(1.-line.x)*(1.-line.y);
}
vec4 tileTone(vec2 cell,vec2 span,float jump){
  vec4 seed=fixedSeed(floor(cell)*jump);
  return mix(seed,vec4(.5),smoothstep(.18,.55,max(span.x,span.y)));
}
`
// Both districts use the actual navigation cuts at their station entrances.
export const wellLimits=h=>h?new T.Vector4(h.x0,h.z0,h.x1,h.z1):new T.Vector4(0,0,0,0)
export const regionGL=`
bool region(vec2 p,vec4 limits){
 return p.x>limits.x&&p.y>limits.y&&p.x<limits.z&&p.y<limits.w;
}
`

const groundFS=`
varying vec3 world;
varying vec4 clip;
uniform sampler2D refl,marks,shadowAO,grain,bend,soil;
uniform vec4 wells[4];
${noiseGL}
${lightGL}
${jointsGL}
${regionGL}
void main(){
 vec2 p=world.xz;
 vec2 pixel=max(fwidth(p),vec2(.0001));
 float x=p.x,z=p.y;
 float range=length(world-cameraPosition);
 vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
 vec3 n=noise(p*vec2(86.,115.)).rgb-.5;
 vec3 wave=noise(p*vec2(4.1,12.6)+vec2(.2,.39)*worldTime).rgb-.5;
 vec3 grit=noise(p*vec2(31.,65.)+vec2(0.,-worldTime*.87*rain)).rgb-.5;
 vec2 disp=grit.rg*.057+wave.rb*.027+n.rg*.056;
 float low=noise(p*1.9).g;
 float roof=sheltered(world);
 float wet=smoothstep(.35,.68,.44*low+.38*noise(p*.97).r+.18*noise(p*9.).b)*humidity*(1.-.93*roof);
 vec2 mapUv=vec2(.5)+p*vec2(1.,-1.)/160.;
 float ao=texture2D(shadowAO,mapUv).r;
 float a=max(abs(x)-8.,max(z,-11.5-z));
 float rip=(1.-roof)*rain*wet*(circle(p,1.55,worldTime)+circle(p+3.1,2.13,worldTime*.83)*.55);
 float mip=reflectionMip(refl,uv+disp*vec2(.27,.86)*mix(.9,.26,wet),mix(2.2,.64,wet));
 if(x>${SEAM}.001)discard;
 for(int i=0;i<4;i++)if(region(p,wells[i]))discard;
 vec2 koi=(p-vec2(${POND[0]},${POND[1]}))/vec2(${POND[2]},${POND[3]});
 if(dot(koi,koi)<1.)discard;
 if(x>${RIVER[0]}.&&x<${RIVER[1]}.&&!(${CROSSINGS.slice(1,2).map(([a,b])=>'z>'+a+'&&z<'+b).join('||')}))discard;
 vec3 color;
 if(a<0.){
   vec2 f=p/.52;
   float tile=tileTone(f,pixel/.52,1.).b;
   vec3 base=vec3(.76,.654,.514)*(.85+tile*.075+.04*n.b);
   base*=1.-.2*joints(f,pixel/.52,.94,false);
   float lum=.78+.26*cos(1.96*x)*.44+.08*sin(z*2.44);
   color=base*lum+textureLod(refl,clamp(uv+n.xy*.005,.001,.999),3.8).rgb*.16;
   color*=.35+.65*ao;
 }else{
   vec4 paint=texture2D(marks,mapUv);
   vec2 hill=vec2(18.25,-47.)-p;
   float curveZ=clamp(hill.y,-11.,11.);
   float hillX=4.65-.4*sqr(min(curveZ,0.)/11.)-.055*sqr(max(curveZ-1.,0.));
   float slope=-.8*min(curveZ,0.)/121.-.11*max(curveZ-1.,0.);
   hillX+=slope*(hill.y-curveZ);
   float halfWidth=2.42*sqrt(1.+sqr(slope));
   float roadOffset=(hill.x-hillX)/halfWidth;
   float way=min(abs(x-14.)-3.,length(vec2(max(0.,x-69.234),z-9.5))-3.5);
   if(z< -32.)way=mix(way,abs(hill.x-hillX)-halfWidth,smoothstep(32.,36.,-z));
   if(z> -51.&&z<50.)way=min(way,abs(x+30.)-2.9);
   if(x<14.)way=min(way,length(vec2(min(x+64.,0.),z+17.45))-2.5);
   if(x<33.&&x> -59.)way=min(way,abs(z-35.)-2.5);
   if(z> -39.&&z<5.)way=min(way,abs(x-55.5)-2.7);
   float pave=smoothstep(-.02,.02,way);
   float tile=1.;
   if(region(p,vec4(-9.98,1.99,8.86,6.)))tile=0.;
   vec3 base=mix(vec3(.041,.052,.086),vec3(.16,.178,.224),pave*(.35+.65*tile));
   vec2 paving=vec2(1.67,2.5);
   float seams=joints(p*paving,pixel*paving,1.23,false);
   if(x>33.||x< -42.||z>39.||z< -30.){
      base=mix(base,vec3(.236,.197,.145),pave*.68);
      if(z< -31.||x>56.||z>40.){
        float nature=smoothstep(1.,4.,way);
        base=mix(base,vec3(.127,.14,.07)*(.63+low*.49),nature);
        tile*=1.-nature;
      }
   }
   if(region(p,vec4(-5.,13.,10.9,30.))||region(p,vec4(17.2,13.,37.7,32.))){
     vec2 rate=vec2(1.12,1.42),stone=rate*p;
     stone.x+=.5*mod(floor(stone.y),2.);
     seams=joints(stone,pixel*rate,1.06,true);
     base=vec3(.257,.255,.26)*(.82+.22*tileTone(stone,pixel*rate,3.).r);
   }
   base*=1.-.29*seams*pave*tile;
   vec3 land=texture2D(soil,mapUv+(grit.rg*.0011+wave.rg*.0024)).rgb*pave;
   float organic=clamp(land.r+land.g+land.b,0.,1.);
   if(organic>.01){
     float coverage=(low*.32+noise(p*.74).a*.25+noise(p*11.61).g*.23+.20*(n.b+.5));
     float grainy=smoothstep(.16,.25,length(grit.rg))-.5;
     vec3 garden=mix(vec3(.053,.085,.038),vec3(.171,.25,.056),smoothstep(.25,.78,coverage));
     vec3 pebble=mix(vec3(.19,.146,.097),vec3(.49,.411,.33),coverage);
     vec3 dirt=mix(vec3(.107,.065,.04),vec3(.33,.223,.117),coverage);
     base=(1.-organic)*base+(garden*land.r+pebble*land.g+dirt*land.b)*(1.+.41*grainy+.45*n.r+.3*grit.b);
     wet*=1.-organic*.89;
     rip*=1.-organic;
   }
   if(hill.y> -13.&&abs(roadOffset)<1.){
     vec2 st=vec2(.5+.5*roadOffset,clamp(abs(hill.y-11.)/22.,0.,1.));
     vec3 worn=texture2D(bend,st).rgb*vec3(.74,.79,.96);
     base=mix(base,worn,smoothstep(-13.,-11.,hill.y)*(1.-smoothstep(11.5,19.,hill.y)));
   }
   vec3 light=sunlight(world,vec3(0.,1.,0.))*.91+pools(world);
   light+=vec3(.22,.31,.56)*(1.-daylight);
   float local=exp(-max(a,0.)*.51)*smoothstep(-8.,-5.,x)*smoothstep(-9.,-6.,z);
   light+=vec3(2.45,1.66,.62)*local*(1.-daylight*.69);
   light+=vec3(.34,.67,.94)*exp(-.18*length(p-vec2(9.7,4.8)))*(1.-daylight);
   float crack=noise(p*12.).a*.28+noise(p*2.6).b*.3+noise(p*110.).b*.42;
   base=mix(base,paint.rgb,paint.a*smoothstep(.14,.43,crack)*.76);
   base*=light*(.72+.62*n.x+.38*low+.39*grit.z);
   vec2 duv=(disp+vec2(rip*.023,-rip*.039))*vec2(.27,.86)*mix(.9,.26,wet);
   float fresnel=clamp(1.-(cameraPosition.y-world.y)/range,0.,1.);
   vec3 ref=textureLod(refl,clamp(uv+duv,.001,.999),max(mip,mix(2.2,.64,wet))).rgb;
   float strength=(.20*humidity+.49*wet)*(.48+.52*fresnel)*(.98-.71*roof)*(.83+.61*grit.g);
   strength*=(1.-daylight*.38)*(1.-organic*.935);
   color=(.93-.48*wet)*base+ref*strength;
   color*=.17+.83*ao;
   color+=vec3(.33,.54,.71)*rip*(.24+.48*wet);
 }
 gl_FragColor=vec4(mix(color,fogTint,fogAmount(range)),1.);
}`
// Use a single surface for both the raised road and its approaches.
// A second flat plane here would seal the space below the high span.
// Separate rows allow the sides of each embankment to end vertically.
export function streetGeometry(){
  const {west,top,end,east}=ROAD_BRIDGE,[a,b]=CROSSINGS[1]
  const xs=[-143,west,top,end,east,143],zs=[-143,a,b,143],points=[]
  for(let j=0;j<3;j++)for(let i=0;i<xs.length-1;i++){
    const x=xs[i],u=xs[i+1],z=zs[j],v=zs[j+1]
    const y=j===1?bridgeHeight(x):0,h=j===1?bridgeHeight(u):0
    points.push(x,y,z, x,y,v, u,h,z,  u,h,z, x,y,v, u,h,v)
  }
  return new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3))
}

export function floor(scene,reflection,nav,uniforms,extras){
  const wells=Array.from({length:4},(_,i)=>wellLimits(nav.entrances[i]))
  const mat=new T.ShaderMaterial({
    vertexShader:`varying vec3 world;varying vec4 clip;void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     clip=projectionMatrix*viewMatrix*vec4(world,1.);
     gl_Position=clip;
    }`,fragmentShader:groundFS,uniforms:{...uniforms,wells:{value:wells},refl:{value:reflection},bend:{value:asphalt().map},marks:{value:markings(extras)},shadowAO:{value:shadows(nav.blocks)}}
  })
  const g=new T.Mesh(streetGeometry(),mat)
  g.layers.set(1)
  scene.add(g)
}
