import * as T from 'three'

const quadVS='varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}'
const blurFS=`varying vec2 v; uniform sampler2D src; uniform vec2 stride; uniform float prefilter;
vec3 highlight(vec2 q) {
 vec3 s=texture2D(src,q).rgb;
 s*=smoothstep(.46,1.35,max(max(s.r,s.g),s.b));
 return min(s,vec3(3.1));
}
vec3 sampleLight(vec2 q) {
 vec3 light=vec3(0.);
 if(prefilter<.5){
   light=min(texture2D(src,q).rgb,vec3(3.1));
 }else{
   // The first target is one quarter of the source width and height.
   // Cover all four rows and columns so a thin moving light cannot fall
   // between taps. Apply the threshold before combining the samples.
   vec2 d=1./vec2(textureSize(src,0));
   vec2 e=vec2(d.x,-d.y);
   light=.25*(highlight(q-d)+highlight(q+d)+highlight(q-e)+highlight(q+e));
 }
 return light;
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
 #ifdef USE_REVERSED_DEPTH_BUFFER
   return nearPlane*farPlane/(nearPlane+(farPlane-nearPlane)*d);
 #else
   return nearPlane*farPlane/(farPlane-(farPlane-nearPlane)*d);
 #endif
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
 c*=1.-.15*ink*(1.-smoothstep(49.,96.,z))-.043*ao;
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
export function createView(canvas,scene,climate){
  const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',alpha:false,reversedDepthBuffer:true})
  // On D24 a near plane of 10 cm preserves more distant detail and stays
  // inside the player's 20.7 cm collision radius. With reversed D32F we
  // can also keep the original close-up distance.
  const near=renderer.capabilities.reversedDepthBuffer ? .039 : .10
  const camera=new T.PerspectiveCamera(57,1,near,340)
  return {renderer,camera,pass:pipeline(renderer,scene,camera,climate)}
}

export function pipeline(renderer,scene,camera,climate,quality=1) {
  const hdr=renderer.extensions.has('EXT_color_buffer_float')
  const fmt=hdr?T.HalfFloatType:T.UnsignedByteType
  // Integer depth has uniform spacing, so reversing it alone cannot
  // improve distant precision. Use D32F for each perspective view when
  // EXT_clip_control is available. Keep conventional D24 on older devices.
  const reverse=renderer.capabilities.reversedDepthBuffer
  const depth=()=>new T.DepthTexture(1,1,reverse?T.FloatType:T.UnsignedIntType)
  const gl=renderer.getContext()
  const counts=type=>gl.getInternalformatParameter(gl.RENDERBUFFER,type,gl.SAMPLES)
  const colors=counts(hdr?gl.RGBA16F:gl.RGBA8)
  const depths=counts(reverse?gl.DEPTH_COMPONENT32F:gl.DEPTH_COMPONENT24)
  const samples=quality>0 ? [4,2].find(n=>depths.includes(n)&&colors.includes(n))||0 : 0
  const depthTexture=depth()
  const base=new T.WebGLRenderTarget(1,1,{type:fmt,depthTexture,samples})
  const reflection=()=>new T.WebGLRenderTarget(1,1,{type:fmt,depthTexture:depth(),generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const mirror=reflection(),river=reflection()
  const eye=camera.clone()
  const waterEye=camera.clone()
  waterEye.layers.enable(2)
  camera.layers.enable(2)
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
  function resize(w,h,fast=false){
    renderer.setSize(w,h,false)
    base.setSize(w,h)
    const resolution=fast||quality<1?.371:.54
    mirror.setSize(Math.ceil(w*resolution),Math.ceil(h*resolution))
    quads.forEach((q,i)=>q.setSize(Math.ceil(w/(i<2?4:12)),Math.ceil(h/(i<2?4:12))))
    texel.set(1/w,1/h)
    eye.aspect=camera.aspect
    eye.fov=camera.fov
    eye.updateProjectionMatrix()
    waterEye.aspect=camera.aspect
    waterEye.fov=camera.fov
    waterEye.updateProjectionMatrix()
    river.setSize(Math.ceil(w*(fast?.29:.43)),Math.ceil(h*(fast?.29:.43)))
  }
  let reflected=false
  const stats={calls:0,triangles:0}
  function render(){
    if(eye.zoom!==camera.zoom){
      eye.zoom=waterEye.zoom=camera.zoom
      eye.updateProjectionMatrix();waterEye.updateProjectionMatrix()
    }
    renderer.info.reset()
    renderer.info.autoReset=false
    const onStreet=camera.position.y>.018
    const nearPond=Math.abs(camera.position.x-60.25)<17&&Math.abs(camera.position.z-23.53)<17
    const needMirror=onStreet&&(nearPond||climate.state.wet>.004||Math.abs(camera.position.x)<8.5&&camera.position.z<.1&&camera.position.z>-11.6)
    if(needMirror||!reflected){
    reflected=true
    eye.position.copy(camera.position)
    eye.position.y*=-1
    eye.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
    renderer.setRenderTarget(mirror)
    renderer.render(scene,eye)
    }
    // The river has its own plane below the quay. A reflection in the
    // street cannot be reused here, especially when looking up from below.
    if((Math.abs(camera.position.x-43)<19||camera.position.x>91&&camera.position.z<19)&&camera.position.y> -2.98){
      waterEye.position.copy(camera.position)
      waterEye.position.y=-5.96-camera.position.y
      waterEye.rotation.set(-camera.rotation.x,camera.rotation.y,0,'YXZ')
      renderer.setRenderTarget(river)
      renderer.render(scene,waterEye)
    }
    renderer.setRenderTarget(base)
    renderer.render(scene,camera)
    stats.calls=renderer.info.render.calls;stats.triangles=renderer.info.render.triangles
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
  return {resize,render,reflection:mirror.texture,river:river.texture,stats,hdr}
}
