import * as T from 'three'
import {paint,random} from './kit.js'

function markings(){
  const t=paint(4096,4096,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(64,64)
    const rect=(x,z,s,d,C='#c6d3d9')=>{c.fillStyle=C;c.fillRect(x-s/2,z-d/2,s,d)}
    for(const j of [6.37,12.63]) {rect(-11,j,40,.11);rect(28,j,18,.11)}
    for(const i of [11.37,16.63]) {rect(i,-14,.11,35);rect(i,24,.11,16)}
    for(let i=-31;i<34;i+=4){
      if(i<6||i>21)rect(i,9.5,2.4,.096,'#ffb745')
      if(i<2||i>18)rect(14,i,.097,2.4,'#ffb745')
    }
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
      c.font='bold 28px Arial'; c.save(); c.translate(x,4.85);c.scale(1/64,1/64);c.fillText('P  '+(1+Math.round((x+6.39)/2.62)),0,0);c.restore()
    }
    for(const x of [-9,-2,4,22,28]){
      c.save();c.translate(x,7.75)
      if(x>18){c.translate(0,3.4);c.rotate(Math.PI)}
      c.beginPath();c.moveTo(.9,0);c.lineTo(.07,-.36);c.lineTo(.24,-.056)
      c.lineTo(-.91,-.056);c.lineTo(-.91,.056);c.lineTo(.24,.056);c.lineTo(.07,.36)
      c.fill();c.restore()
    }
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
  const t=paint(1536,1536,(c,w,h)=>{
    c.fillStyle='white';c.fillRect(0,0,w,h)
    c.fillStyle='#070510'
    for(const [rad,strength] of [[.35,.54],[.078,.76]]){
      c.filter='blur('+rad*32+'px)'
      c.globalAlpha=strength
      for(const {x,z,w,d} of blocks)c.fillRect((24+x-w/2)*32,(24+z-d/2)*32,w*32,d*32)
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
float circle(vec2 p,float freq,float t){
  vec2 cell=p*freq;
  vec4 seed=noise(floor(cell)*5.);
  float phase=fract(t*1.51+seed.b);
  float r=length(fract(cell)-.25-seed.rg*.5);
  float f=r-.25*phase;
  return (1.-smoothstep(.005,.024+min(.047,fwidth(r)),abs(f)))*(1.-phase)*smoothstep(.0,.085,phase);
}
`
const groundFS=`
varying vec3 world;
varying vec4 clip;
uniform sampler2D refl,marks,shadow,grain;
uniform float time;
${noiseGL}
float sq(float x){return x*x;}
float grid(vec2 x,float w){
 vec2 r=abs(fract(x+.5)-.5)/max(fwidth(x),vec2(.001));
 return 1.-smoothstep(.1,w,min(r.x,r.y));
}
void main(){
 vec2 p=world.xz;
 float x=p.x,z=p.y;
 float range=length(world-cameraPosition);
 vec2 uv=clip.xy/clip.w*vec2(.5,-.5)+.5;
 vec3 n=noise(p*vec2(86.,115.)).rgb-.5;
 vec3 wave=noise(p*vec2(4.1,12.6)+vec2(.2,.39)*time).rgb-.5;
 vec3 grit=noise(p*vec2(31.,65.)+vec2(0.,-time*.87)).rgb-.5;
 vec2 disp=grit.rg*.057+wave.rb*.027+n.rg*.056;
 float low=noise(p*1.9).g;
 float wet=smoothstep(.35,.68,.44*low+.38*noise(p*.97).r+.18*noise(p*9.).b);
 float ao=texture2D(shadow,vec2(.5)+p*vec2(1.,-1.)/48.).r;
 float a=max(abs(x)-8.,max(z,-11.5-z));
 float rain=smoothstep(1.02,1.34,a);
 float rip=rain*wet*(circle(p,1.55,time)+circle(p+3.1,2.13,time*.83)*.55);
 vec3 color;
 if (a<0.) {
   vec2 f=p/.52;
   float tile=texture2D(grain,(floor(f)+.5)/256.).b;
   vec3 base=vec3(.76,.654,.514)*(.85+tile*.075+.04*n.b);
   base*=1.-.2*grid(f,.94);
   float lum=.78+.26*cos(1.96*x)*.44+.08*sin(z*2.44);
   color=base*lum+textureLod(refl,clamp(uv+n.xy*.005,.001,.999),3.8).rgb*.16;
   color*=.35+.65*ao;
 } else {
   vec4 paint=texture2D(marks,vec2(.5)+p*vec2(1.,-1.)/64.);
   float way=min(abs(x-14.)-3.,abs(z-9.5)-3.5);
   float pave=step(0.,way);
   float tiled=float((z<1.99&&x<8.86&&x>-8.&&z>-11.55)||x>8.&&x<11.&&z<6.||z>13.||x>17.);
   vec3 base=mix(vec3(.032,.043,.082),vec3(.1,.125,.185),pave*(.54+.46*tiled));
   float seams=grid(p*vec2(1.67,2.5),1.23);
   base*=1.-.32*seams*tiled;
   vec3 light=vec3(.35,.49,.84);
   float local=exp(-max(a,0.)*.51)*smoothstep(-8.,-5.,x)*smoothstep(-9.,-6.,z);
   light+=vec3(2.45,1.66,.62)*local;
   light+=vec3(.34,.67,.94)*exp(-.18*length(p-vec2(9.7,4.8)));
   float crack=noise(p*12.).a*.28+noise(p*2.6).b*.3+noise(p*110.).b*.42;
   base=mix(base,paint.rgb,paint.a*smoothstep(.14,.43,crack)*.61);
   base*=light*(.67+.62*n.x+.38*low+.39*grit.z);
   vec2 duv=(disp+vec2(rip*.023,-rip*.039))*vec2(.27,.86)*mix(.9,.26,wet);
   float fresnel=clamp(1.-1.55/range,0.,1.);
   vec3 ref=textureLod(refl,clamp(uv+duv,.001,.999),mix(2.2,.64,wet)).rgb;
   float strength=(.21+.52*wet)*(.5+.5*fresnel)*(.46+.54*rain)*(.83+.61*grit.g);
   color=(.93-.48*wet)*base+ref*strength;
   color*=.17+.83*ao;
   color+=vec3(.33,.54,.71)*rip*(.24+.48*wet);
 }
 color=mix(color,vec3(.042,.085,.18),1.-exp(-.00052*range*range));
 gl_FragColor=vec4(color,1.);
}`
export function floor(scene,reflection,blocks,grain,time) {
  const mat=new T.ShaderMaterial({
    vertexShader:`varying vec3 world;varying vec4 clip;void main(){
     world=(modelMatrix*vec4(position,1.)).xyz;
     clip=projectionMatrix*viewMatrix*vec4(world,1.);
     gl_Position=clip;
    }`,fragmentShader:groundFS,uniforms:{refl:{value:reflection},marks:{value:markings()},shadow:{value:shadows(blocks)},grain:{value:grain},time}
  })
  const g=new T.Mesh(new T.PlaneGeometry(224,224),mat)
  g.rotation.x=-Math.PI/2;g.layers.set(1)
  scene.add(g)
}