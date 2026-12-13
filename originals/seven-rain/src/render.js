import * as T from 'three'

// Shared fragment lighting. Flat bands keep the shapes readable at street scale.
// A separate term from the glazed walls carries the store light onto the pavement.
const lighting = `
varying vec3 world, N;
uniform float emission, metallic;
uniform vec3 emitColor;
float cub(float x){ return x*x*x; }
float square(float x){return x*x;}
float pointSource(vec3 d){return 1./(1.+dot(d,d));}
vec3 illuminate(vec3 albedo){
  vec3 p=world, n=normalize(N), v=normalize(cameraPosition-world);
  float x=p.x,y=p.y,z=p.z;
  float facing=dot(n,normalize(vec3(.45,.81,.37)));
  float level=.56+.19*smoothstep(-.32,-.27,facing)+.24*smoothstep(.22,.26,facing)+.35*smoothstep(.71,.73,facing);
  float interior=(1.-smoothstep(7.79,8.01,abs(x)))*(1.-smoothstep(-.14,.08,z))*smoothstep(-11.52,-11.28,z)*(1.-smoothstep(3.29,3.36,y));
  float under=(1.-smoothstep(7.8,9.5,abs(x)))*(1.-smoothstep(.7,2.35,z))*smoothstep(-6.5,-4.9,z)*smoothstep(-8.2,-6.55,x)*(1.-smoothstep(3.02,3.54,y));
  float spill=exp(-dot(max(vec2(abs(x),z)-vec2(7.6,0.),vec2(0.)),vec2(.98,.61)))*smoothstep(-7.,-5.8,z)*(1.-smoothstep(3.,4.6,y));
  float lamp=pointSource(p-vec3(9.8,4.8,4.8))+pointSource(p-vec3(-9.,5.,4.7))+pointSource(p-vec3(10.3,5.,-10.));
  vec3 color=(vec3(.024,.048,.126)*level+vec3(.42,.76,1.)*lamp*2.)*(.72+.28*smoothstep(0.,2.,y));
  color+=vec3(1.,.67,.33)*(.25*under+.27*spill)*(.8+.2*level);
  float ic=mod(x+1.6,3.2)-1.6;
  float ceilLight=(.8+.3*exp(-ic*ic))*(.78+.22*smoothstep(.02,1.65,y));
  float L=.83+.10*smoothstep(-.2,.1,n.y)+.15*smoothstep(.6,.7,n.y)-.18*abs(n.x);
  color=mix(color,vec3(1.24,1.02,.78)*L*ceilLight+vec3(.055,.088,.14)*smoothstep(6.,11.,-z),interior);
  color*=.68+.32*smoothstep(.0,.38,y);
  float rim=1.-abs(dot(n,v));
  vec3 R=reflect(-v,n);
  float streak=smoothstep(.68,.74,sin(12.*R.y+3.*R.x));
  vec3 metalLight=mix(vec3(.009,.029,.068),vec3(.33,.3,.245),max(interior,under*.54));
  vec3 spec=metallic*(.3+streak*.47+rim*rim*1.18)*metalLight;
  spec+=pow(max(0.,dot(R,normalize(vec3(-.48,.72,.5)))),40.)*metallic*vec3(.35,.54,.8);
  vec3 result=albedo*color*(1.-metallic*.38) + spec;
  result+=vec3(.002,.004,.009)*(1.-interior*.4)+cub(rim)*vec3(.013,.024,.045);
  return result+emitColor*emission*albedo;
}
`
export function lightScene(root){
  const cache=new Map()
  function convert(old){
    if(!old.isMeshStandardMaterial)return old
    if(cache.has(old))return cache.get(old)
    const isMap=!!old.emissiveMap
    const m=new T.MeshBasicMaterial({map:old.map, color:old.color, vertexColors:old.vertexColors, side:old.side, transparent:old.transparent, opacity:old.opacity, depthWrite:old.depthWrite, alphaTest:old.alphaTest, polygonOffset:old.polygonOffset, polygonOffsetFactor:old.polygonOffsetFactor, polygonOffsetUnits:old.polygonOffsetUnits})
    const uniforms={metallic:{value:old.metalness},emission:{value:old.emissive.getHex()?old.emissiveIntensity:0},emitColor:{value:isMap||old.emissive.equals(old.color)?new T.Color(0xffffff):old.emissive}}
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms)
      s.vertexShader='varying vec3 world,N;\n'+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
        world=(modelMatrix*vec4(transformed,1.)).xyz;
        N=mat3(modelMatrix)*normal;`)
      s.fragmentShader=lighting+s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight=illuminate(diffuseColor.rgb);
      #include <opaque_fragment>`)
    }
    cache.set(old,m)
    return m
  }
  root.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material)})
}
const quadVS='varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}'
const blurFS=`varying vec2 v; uniform sampler2D src; uniform vec2 stride; uniform float prefilter;
vec3 sampleLight(vec2 q) {
 vec3 s=texture2D(src,q).rgb;
 if(prefilter>.5) s*=smoothstep(.46,1.35,max(max(s.r,s.g),s.b));
 return min(s,vec3(3.1));
}
void main(){
 vec3 s=sampleLight(v)*.216;
 s+=.246*(sampleLight(v+stride*1.36)+sampleLight(v-stride*1.36));
 s+=.117*(sampleLight(v+stride*3.28)+sampleLight(v-stride*3.28));
 s+=.029*(sampleLight(v+stride*5.15)+sampleLight(v-stride*5.15));
 gl_FragColor=vec4(s,1.);
}`
const postFS=`
varying vec2 v;
uniform sampler2D src,depth,bloom,wide;
uniform vec2 texel;
uniform float nearPlane,farPlane;
float distAt(vec2 q){
 float d=texture2D(depth,q).x;
 return nearPlane*farPlane/(farPlane-(farPlane-nearPlane)*d);
}
float occ(float d,float bias){
 return smoothstep(bias,bias+.034,d)*(1.-smoothstep(.045,.51,d));
}
void main(){
 vec3 c=texture2D(src,v).rgb;
 float z=distAt(v), ink=0.,ao=0.;
 vec2 delta=texel*clamp(.058/texel.y/z,3.5,28.);
 for(int i=0;i<4;i++){
   float angle=float(i)*.785398;
   vec2 u=vec2(cos(angle),sin(angle));
   vec2 d=u*texel*.82;
   float a=distAt(v-d)-z,b=distAt(v+d)-z;
   ink=max(ink,smoothstep(.015,.115,abs(a+b)/z));
   d=u*delta;
   for(int j=0;j<2;j++){
     float x=z-distAt(v-d), y=z-distAt(v+d);
     ao+=(occ(x,.008)+occ(y,.008))*smoothstep(.003,.04,x+y);
     d*=.32;
   }
 }
 c*=1.-.15*ink-.043*ao;
 vec3 b=texture2D(bloom,v).rgb,w=texture2D(wide,v).rgb;
 c+=b*.15+w*.23;
 c=mix(c,c*vec3(1.055,1.017,.975),smoothstep(.12,.78,dot(c,vec3(.28,.62,.10))));
 c*=1.065-.34*dot(v-.5,v-.5);
 c=pow(max(c,vec3(.0)),vec3(1.085,1.077,1.066))+vec3(.001,.0013,.003);
 c=min(c,vec3(.71))+.315*(1.-exp(-max(c-.71,vec3(0.))/.34));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
 gl_FragColor.rgb+=grain*.013;
}`
export function pipeline(renderer,scene,camera) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const fmt=hdr?T.HalfFloatType:T.UnsignedByteType
  const depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
  const base=new T.WebGLRenderTarget(1,1,{type:fmt,depthTexture,samples:4})
  const mirror=new T.WebGLRenderTarget(1,1,{type:fmt,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const eye=camera.clone()
  const quads=Array.from({length:4},()=>new T.WebGLRenderTarget(1,1,{type:fmt,depthBuffer:false}))
  const fx=new T.Scene(), flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const texel=new T.Vector2()
  function shader(fragmentShader,bindings){
    const uniforms=Object.fromEntries(Object.entries(bindings).map(([k,value])=>[k,{value}]))
    return new T.ShaderMaterial({vertexShader:quadVS,fragmentShader,uniforms,depthWrite:false,depthTest:false})
  }
  const post=shader(postFS,{src:base.texture,depth:depthTexture,bloom:quads[1].texture,wide:quads[3].texture,texel,nearPlane:camera.near,farPlane:camera.far})
  const blur=shader(blurFS,{src:base.texture,stride:new T.Vector2(),prefilter:0})
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),post)
  plane.frustumCulled=false
  fx.add(plane)
  function resize(w,h){
    renderer.setSize(w,h,false)
    base.setSize(w,h)
    mirror.setSize(Math.ceil(w*.58),Math.ceil(h*.58))
    quads.forEach((q,i)=>q.setSize(Math.ceil(w/(i<2?4:12)),Math.ceil(h/(i<2?4:12))))
    texel.set(1/w,1/h)
    eye.aspect=camera.aspect
    eye.fov=camera.fov
    eye.updateProjectionMatrix()
  }
  function render(){
    eye.position.copy(camera.position)
    eye.position.y*=-1
    eye.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
    renderer.setRenderTarget(mirror)
    renderer.render(scene,eye)
    renderer.setRenderTarget(base)
    renderer.render(scene,camera)
    plane.material=blur
    quads.forEach((q,i)=>{
      blur.uniforms.src.value=(i===0?base:quads[i-1]).texture
      blur.uniforms.stride.value.set(i%2===0?1/q.width:0,i%2?1/q.height:0)
      blur.uniforms.prefilter.value=i===0?1:0
      renderer.setRenderTarget(q)
      renderer.render(fx,flat)
    })
    plane.material=post
    renderer.setRenderTarget(null)
    renderer.render(fx,flat)
  }
  camera.layers.enable(1)
  return {resize,render,reflection:mirror.texture}
}