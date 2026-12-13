import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'

// All buffers are linear until the final pass. Subtle halation only comes from
// the brightest surfaces. A depth-bounded ray integrates the local lamp haze.
const vertexShader=`
  varying vec2 tc;
  void main(){
    tc=uv;
    gl_Position=vec4(position.xy,0.,1.);
  }`
function pass(uniforms,fragmentShader,final=false) {
  return new FullScreenQuad(new T.ShaderMaterial({
    uniforms,vertexShader,fragmentShader,
    depthTest:false,depthWrite:false,toneMapped:final
  }))
}
const filter=`
  varying vec2 tc;
  uniform sampler2D image;
  uniform vec2 stepUV;
  uniform bool threshold;
  vec3 sampleLight(vec2 at) {
    vec3 a=texture2D(image,at).rgb;
    return threshold ? min(a,vec3(4.))*smoothstep(.19,.95,dot(a,vec3(.28,.59,.13))) : a;
  }
  void main(){
    vec3 accum=vec3(0.);
    for(int i=-5;i<=5;i++){
      float k=float(i);
      accum+=sampleLight(tc+k*stepUV)*exp(-.125*k*k);
    }
    gl_FragColor=vec4(accum*.201,1.);
  }`
const composite=`
  varying vec2 tc;
  uniform sampler2D image, zbuf, soft, wide;
  uniform vec2 delta;
  uniform mat4 clipToWorld;
  uniform vec3 dir;
  uniform float spanZ, unit;
  float noise(vec2 p){
    return fract(52.982*.999*fract(dot(p,vec2(.06711056,.00583715))));
  }
  // Approximate the line integral of a bell-shaped density around a source.
  float plume(vec3 point,vec3 c,vec3 radius){
    vec3 q=(point-c)/radius;
    vec3 axis=normalize(dir/radius);
    float t=dot(q,axis);
    vec3 d=q-axis*t;
    return exp(-dot(d,d)*1.7)*smoothstep(-1.3,1.3,t);
  }
  float ao(float d){
    float shade=0.;
    vec2 v=vec2(.985,.168);
    for(int i=0;i<8;i++){
      float r=1.6+float(i)*.94;
      vec2 uv=v*r*delta;
      float a=(d-texture2D(zbuf,tc+uv).x)*spanZ;
      float b=(d-texture2D(zbuf,tc-uv).x)*spanZ;
      float t=max(unit*r,.025);
      float ad=clamp((a+b)/t-.18,0.,1.);
      shade+=ad*(1.-smoothstep(.17,.92,max(abs(a),abs(b))));
      v=mat2(-.737,.676,-.676,-.737)*v;
    }
    return 1.-.052*shade;
  }
  void main(){
    float z=texture2D(zbuf,tc).r;
    vec3 light=texture2D(image,tc).rgb;
    vec3 bloom=texture2D(soft,tc).rgb*.10+texture2D(wide,tc).rgb*.188;
    vec2 xy=tc*2.-1.;
    vec3 hit=(clipToWorld*vec4(xy,z*2.-1.,1.)).xyz;
    float vignette=1.-.127*dot(xy,xy);
    if(z<.999999){
      light*=ao(z);
      float fog=exp(-max(0.,hit.y)*.35)*smoothstep(-.18,.38,hit.y);
      float depthMix=smoothstep(-10.,12.,dot(hit,dir));
      light+=vec3(.0055,.0073,.010)*(.34+depthMix)*(.41+fog);
    }
    gl_FragColor=vec4(light,1.);
    #include <tonemapping_fragment>
    vec3 graded=gl_FragColor.rgb;
    if(z>.999999) {
      // No floor or horizon, just a dim blue-grey surround.
      graded=mix(vec3(.018,.027,.041),vec3(.009,.013,.021),smoothstep(.12,1.32,length(xy)));
    }else{
      graded+=vec3(.0031,.0047,.0082);
    }
    graded+=bloom;
    vec3 mist=vec3(1.,.617,.294)*(
      .116*plume(hit,vec3(-.16,5.56,8.65),vec3(.84,.86,.84))+
      .026*plume(hit,vec3(-.12,3.1,8.48),vec3(1.85,2.8,1.76))+
      .032*plume(hit,vec3(.72,1.79,-1.42),vec3(1.17,1.27,1.59))+
      .023*plume(hit,vec3(-.96,4.73,.43),vec3(1.19,1.49,1.85)));
    mist+=vec3(1.,.87,.64)*(
      .101*plume(hit,vec3(6.42,5.82,-3.3),vec3(.97,.84,.97))+
      .024*plume(hit,vec3(6.17,2.81,-3.34),vec3(1.92,2.96,1.78)));
    mist+=vec3(.8,.91,1.)*.027*plume(hit,vec3(.12,1.41,1.4),vec3(.91,.94,.91));
    graded=(graded+mist)*vignette;
    float gray=dot(graded,vec3(.24,.625,.135));
    gl_FragColor.rgb=mix(vec3(gray),graded,.86);
    #include <colorspace_fragment>
    float grain=(noise(gl_FragCoord.xy)+noise(gl_FragCoord.yx+12.5)-1.);
    gl_FragColor.rgb+=grain*(z>.999999?.005:.016);
  }`

export function nightFilm(renderer,scene,camera) {
  if (!renderer.extensions.has('EXT_color_buffer_float')) return ()=>renderer.render(scene,camera)
  const hdr=new T.WebGLRenderTarget(1,1,{
    type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples),
    depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const lightTarget=()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
  const a=lightTarget(),b=lightTarget(),c=lightTarget(),d=lightTarget()
  const blurUniforms={image:{value:null},stepUV:{value:new T.Vector2()},threshold:{value:false}}
  const blur=pass(blurUniforms,filter)
  const uniforms={
    image:{value:hdr.texture},zbuf:{value:hdr.depthTexture},soft:{value:b.texture},wide:{value:d.texture},
    clipToWorld:{value:new T.Matrix4()},dir:{value:new T.Vector3()},delta:{value:new T.Vector2()},
    spanZ:{value:camera.far-camera.near},unit:{value:1}
  }
  const final=pass(uniforms,composite,true)
  const line=(src,dst,x,y,threshold=false)=>{
    blurUniforms.image.value=src.texture
    blurUniforms.stepUV.value.set(x,y)
    blurUniforms.threshold.value=threshold
    renderer.setRenderTarget(dst); blur.render(renderer)
  }
  return ()=>{
    const {width:w,height:h}=renderer.domElement
    if(hdr.width!==w||hdr.height!==h){
      hdr.setSize(w,h)
      for(const t of [a,b]) t.setSize(Math.ceil(w/3),Math.ceil(h/3))
      for(const t of [c,d]) t.setSize(Math.ceil(w/9),Math.ceil(h/9))
      uniforms.delta.value.set(1/w,1/h)
    }
    renderer.setRenderTarget(hdr)
    renderer.render(scene,camera)
    const sigma=Math.max(1,h/1000)
    line(hdr,a,sigma/a.width,0,true)
    line(a,b,0,sigma/b.height)
    line(b,c,sigma*1.3/c.width,0)
    line(c,d,0,sigma*1.3/d.height)
    uniforms.clipToWorld.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
    camera.getWorldDirection(uniforms.dir.value)
    uniforms.unit.value=(camera.top-camera.bottom)/camera.zoom/h
    renderer.setRenderTarget(null)
    final.render(renderer)
  }
}
