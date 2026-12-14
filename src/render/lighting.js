import * as T from 'three'
import {atlasGL} from './depth.js'
import {COAST} from '../world/plan.js'

export const skyGL=`
uniform float daylight, twilight, worldTime, rain, clouds, humidity, streetLamps, fogDensity;
uniform vec3 sunDir, sunHue, horizon, zenith, skyFill, groundFill, fogTint;
float sqr(float x){return x*x;}
float lampFalloff(vec3 d){return 1./(1.+dot(d,d));}
float fogAmount(float d){return 1.-exp(-sqr(d*fogDensity));}
`
export const lightGL=skyGL+atlasGL+`
uniform highp sampler3D lightField;
uniform sampler2D roofMap,shadowMap;
uniform mat4 shadowProject,roofProject;
uniform vec2 shadowPixel;
vec3 pools(vec3 p){
  vec3 a=(p+vec3(80.,1.,76.))/vec3(352.,16.,144.);
  return texture(lightField,clamp(a,0.,1.)).rgb*(4.05-3.64*daylight);
}
float sheltered(vec3 p){
  vec3 q=atlasCoords(roofProject,p);
  return float(q.z-.00035>atlasDepth(roofMap,q.xy));
}
// Interpolate visibility after the depth comparisons. A single nearest
// roof sample draws a sawtooth across sloping walls and boulders. Rain
// still uses the hard roof boundary in sheltered() above.
float visibilityAt(sampler2D field,vec3 uv,vec2 texel,float bias,float feather){
  vec2 f=fract(uv.xy/texel-.5);
  vec2 a=uv.xy-f*texel;
  vec4 layers=vec4(atlasDepth(field,a),atlasDepth(field,a+vec2(texel.x,0.)),
    atlasDepth(field,a+vec2(0.,texel.y)),atlasDepth(field,a+texel));
  float d=uv.z-bias;
  vec4 b=smoothstep(vec4(d-feather),vec4(d+feather),layers);
  return mix(mix(b.x,b.y,f.x),mix(b.z,b.w,f.x),f.y);
}
float boxRegion(vec3 p,vec3 a,vec3 b,float fade){
  vec3 d=max(a-p,p-b);
  return 1.-smoothstep(-fade,fade,max(max(d.x,d.y),d.z));
}
vec3 sunlight(vec3 p,vec3 n){
  float facing=dot(n,normalize(vec3(-.56,.88,.505)));
  float stepLight=.45*smoothstep(-.085,.065,facing)+.35*smoothstep(.41,.48,facing)+.2*max(0.,facing);
  float s=visibilityAt(shadowMap,atlasCoords(shadowProject,p+.025*n),shadowPixel,.00021,.000065);
  float up=clamp(.42+.56*n.y,0.,1.);
  vec3 ambient=mix(groundFill,skyFill,up)*(.68+.32*up);
  float openSky=visibilityAt(roofMap,atlasCoords(roofProject,p+.05*n),1./vec2(textureSize(roofMap,0)),.00035,.00033);
  ambient*=.61+.39*openSky;
  ambient+=vec3(.038,.035,.023)*daylight*clamp(1.-p.y/5.,0.,1.);
  ambient+=sunHue*(.055+.83*daylight)*(1.-clouds*.74)*stepLight*s;
  ambient+=sunHue*(.025+.26*daylight)*(.12+.88*max(0.,dot(n,vec3(.39,.71,.56))));
  return ambient;
}
`
const surfaceGL=lightGL+`
varying vec3 vWorld,vWN;
uniform float metalnessWorld,emissionWorld,indoor,litSign,trainPosition;
uniform vec3 glowColor;
vec3 lightSurface(vec3 albedo){
  vec3 p=vWorld, n=normalize(vWN);
  #ifdef DOUBLE_SIDED
    n=gl_FrontFacing?n:-n;
  #endif
  vec3 v=normalize(cameraPosition-p),R=reflect(-v,n);
  float rim=1.-abs(dot(n,v)),m=metalnessWorld;
  float stripe=smoothstep(.62,.78,sin(15.*R.y+2.3*R.x));
  vec3 color,spec;
  if(indoor>.5){
    // Warm fluorescent fittings, darker ends of the track and horizontal
    // strips of light in the folded stainless flanks of the train.
    // Near either stop, use the local platform frame. Coach lights and
    // steel reflection strips remain attached to the real moving cars.
    float lineX=p.x;
    p.x-=step(${COAST*.5}.,p.x)*${COAST}.;
    float stationAbs=abs(p.x);
    if(indoor>1.5)p.x=mod(lineX-trainPosition+9.14,18.28)-9.14;
    float onPlatform=1.-smoothstep(12.8,19.1,abs(p.x));
    float tunnel=smoothstep(35.1,39.6,p.z)*(1.-onPlatform);
    float light=1.-.62*smoothstep(35.,39.3,p.z);
    float falloff=.83+.17*sin(1.485*p.x)*cos(1.33*p.z);
    float lift=.56+.19*smoothstep(-.32,-.27,n.y)+.28*smoothstep(.22,.26,n.y);
    float hf=clamp((p.y+7.27)*1.85,0.,1.);
    vec3 warm=vec3(1.23,1.129,.98)*light*lift*(.78+.22*hf);
    warm*=falloff*(.58+.42*smoothstep(-8.43,-6.6,p.y));
    color=vec3(.086,.1,.135)+warm*(1.-tunnel);
    color*=1.-.88*smoothstep(13.25,24.,abs(p.x))*smoothstep(33.,35.,p.z);
    color+=daylight*vec3(.43,.53,.65)*smoothstep(-3.,.2,p.y);
    float metallicStrips=.09+.41*stripe+.93*rim*rim+.35*smoothstep(.28,.42,R.y);
    spec=color*vec3(.38,.46,.51)*metallicStrips*m;
    float stairwell=smoothstep(-4.55,-3.3,p.y);
    color*=mix(.96,.79,stairwell);
    float pillar=min(min(abs(p.x+4.89),abs(p.x-6.127)),abs(abs(p.x)-13.38));
    float ao=exp(-2.7*length(vec2(pillar,p.z-33.676)));
    ao+=exp(-max(0.,p.z-26.8)*3.)*step(26.5,p.z);
    ao+=exp(-4.2*length(max(abs(p.xz-vec2(8.45,31.68))-vec2(2.12,.63),vec2(0.))));
    if(indoor>1.5){
      float tubeLight=.793+.207*exp(-.721*abs(mod(lineX+8.,16.)-8.));
      float shade=(.235+.253*tubeLight)*(1.-smoothstep(35.13,35.37,p.z));
      color*=1.-shade*smoothstep(12.,19.,stationAbs);
      spec*=1.-shade*.56;
    }
    color*=1.-.53*min(ao,1.)*(1.-smoothstep(-7.26,-6.61,p.y));
    if(indoor<1.5&&stationAbs>15.){
      float slot=abs(mod(lineX+5.,10.)-5.);
      color+=vec3(.42,.434,.386)*exp(-1.08*slot-.67*abs(p.y+5.76));
    }
    color*=1.-.31*exp(-max(0.,-p.y-2.97)*3.)*(1.-smoothstep(-2.99,-2.58,p.y))*stairwell;
  }else{
    float x=p.x,y=p.y,z=p.z;
    float store=boxRegion(p,vec3(-7.9,-.16,-11.46),vec3(7.9,3.26,.015),.12);
    float under=boxRegion(p,vec3(-7.87,-1.,-6.19),vec3(9.,3.28,1.56),.64);
    float spill=exp(-dot(max(vec2(abs(x),z)-vec2(7.6,0.),vec2(0.)),vec2(.98,.61)))*smoothstep(-7.,-5.8,z)*(1.-smoothstep(3.,4.6,y));
    color=sunlight(p,n)+pools(p)*(.85+.18*n.y);
    color+=vec3(1.,.67,.33)*(.244*under+.265*spill)*(1.-daylight*.42);
    float ic=mod(x+1.6,3.2)-1.6;
    float ceiling=(.81+.3*exp(-ic*ic))*(.78+.22*smoothstep(.02,1.65,y));
    float L=.83+.10*smoothstep(-.2,.1,n.y)+.15*smoothstep(.6,.7,n.y)-.18*abs(n.x);
    color=mix(color,vec3(1.24,1.02,.78)*L*ceiling+vec3(.055,.088,.14)*smoothstep(6.,11.,-z),store);
    float home=boxRegion(p,vec3(-25.55,.26,-29.78),vec3(-17.46,6.13,-25.82),.115);
    float glass=boxRegion(p,vec3(-24.06,.03,-25.62),vec3(-17.17,4.05,-21.89),.088);
    color=mix(color,vec3(1.12,.809,.51)*L*(.67+.32*sin(1.015*x)*sin(1.73*z))+.12*skyFill+vec3(.07),home*.85);
    color+=glass*vec3(.46,.36,.21)*(.65+.35*L);
    color*=.72+.28*smoothstep(.0,.38,y);
    vec3 metalLight=mix(vec3(.014,.032,.074)+skyFill*.31,vec3(.34,.31,.27),max(store,under*.54));
    spec=m*(.30+stripe*.47+rim*rim*1.18)*metalLight;
    spec+=pow(max(0.,dot(R,normalize(vec3(-.48,.72,.5)))),40.)*m*vec3(.35,.54,.8);
  }
  vec3 result=albedo*color*(1.-m*.38)+spec;
  result+=vec3(.002,.004,.009)+rim*rim*rim*vec3(.013,.024,.045);
  result+=glowColor*emissionWorld*albedo*mix(1.,.27+.73*streetLamps,litSign);
  float dist=length(cameraPosition-vWorld);
  return mix(result,indoor>.5?vec3(.018,.023,.038):fogTint,fogAmount(dist)*(indoor>.5?.49:1.));
}
`

export function lighting(uniforms,reversedDepth=false){
  const cache=[new Map(),new Map(),new Map()]
  const glows=[]
  function convert(old,station){
    if(!old.isMeshStandardMaterial&&!old.isMeshLambertMaterial)return old
    const bucket=cache[Number(station)]
    if(bucket.has(old))return bucket.get(old)
    const m=new T.MeshBasicMaterial({
      map:old.map,color:old.color,vertexColors:old.vertexColors,side:old.side,transparent:old.transparent,
      opacity:old.opacity,depthWrite:old.depthWrite,alphaTest:old.alphaTest,polygonOffset:old.polygonOffset,
      polygonOffsetFactor:old.polygonOffsetFactor,polygonOffsetUnits:old.polygonOffsetUnits,fog:false
    })
    // On D24 two millimetres can quantise away on distant signboards.
    // Bias only the printed layer, leaving its frame and glass untouched.
    if(old.userData.decal&&!reversedDepth){
      m.polygonOffset=true
      m.polygonOffsetUnits=-2
    }
    m.forceSinglePass=true
    const bright=old.emissive.getHex()!==0
    const warm=old.userData.night||old.isMeshLambertMaterial||old.userData.practical
    const props={
      metalnessWorld:{value:old.metalness||0},
      emissionWorld:{value:bright?old.emissiveIntensity:0},
      glowColor:{value:old.emissiveMap||old.emissive.equals(old.color)?new T.Color(0xffffff):old.emissive},
      indoor:{value:Number(station)},litSign:{value:warm?1:0}
    }
    m.name=old.name
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms,props)
      s.vertexShader='varying vec3 vWorld,vWN;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        vec4 wp=vec4(transformed,1.);
        vec3 wn=normal;
        #ifdef USE_INSTANCING
          wp=instanceMatrix*wp;
          wn=mat3(instanceMatrix)*wn;
        #endif
        vWorld=(modelMatrix*wp).xyz;
        vWN=mat3(modelMatrix)*wn;`)
      if(old.userData.cloth){
        s.vertexShader='uniform float worldTime;uniform float rain;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          float sway=sin(worldTime*1.726+position.x*2.6+position.z*.54)*.58+sin(worldTime*.785+position.y*1.031)*.42;
          transformed.z+=sway*(.041+.042*rain)*(1.-uv.y);
          transformed.x+=sin(worldTime*.99+position.z*3.73)*.034*(1.-uv.y);
          transformed.y+=abs(sway)*.016*(1.-uv.y);`)
      }
      s.fragmentShader=surfaceGL+s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight=lightSurface(diffuseColor.rgb);
        #include <opaque_fragment>`)
    }
    m.customProgramCacheKey=()=>old.userData.cloth?'aoba-cotton':'aoba-matte'
    bucket.set(old,m)
    return m
  }
  function apply(root,station=false){
    root.traverse(o=>{
      if(o.isSprite&&!station&&!o.userData.animated){
        glows.push([o.material,o.material.opacity])
      }
      const zone=o.userData.coach?2:station
      if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>convert(m,zone)):convert(o.material,zone)
    })
  }
  function update(night){
    for(const [m,s] of glows)m.opacity=s*(.09+.91*night)
  }
  return {apply,update}
}
