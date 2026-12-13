import * as T from 'three'

// Split the sunlit area into three bands. The cool ambient fill remains continuous.
export function celMaterials(model) {
  const materials = new Set()
  model.traverse(obj=>{ if(obj.material?.isMeshLambertMaterial) materials.add(obj.material) })
  const lambert = T.ShaderChunk.lights_lambert_pars_fragment.replace(
    'vec3 irradiance = dotNL * directLight.color;',
    `float wash = .52 * smoothstep(.025, .115, dotNL)
                    + .24 * smoothstep(.35, .405, dotNL)
                    + .24 * smoothstep(.69, .76, dotNL);
     vec3 irradiance = mix(wash, dotNL, .27) * directLight.color;`)
  for(const m of materials){
    const old = m.onBeforeCompile
    const key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => 'paint:' + key
    m.onBeforeCompile = (shader,renderer)=>{
      old.call(m,shader,renderer)
      shader.fragmentShader = shader.fragmentShader.replace('#include <lights_lambert_pars_fragment>',lambert)
    }
  }
}

// Multisampled colour and depth let the ink catch leaves, cables and turned edges.
// Work in display colours for the finishing wash. No texture assets are fetched.
export function illustration(renderer,scene,camera) {
  const size = new T.Vector2()
  const target = new T.WebGLRenderTarget(1,1,{
    samples:Math.min(4,renderer.capabilities.maxSamples),
    colorSpace:T.SRGBColorSpace, depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
  })
  const page = new T.Scene(), ortho = new T.OrthographicCamera(-1,1,1,-1,0,1)
  const fin = new T.ShaderMaterial({
    uniforms:{
      picture:{value:target.texture}, depthMap:{value:target.depthTexture}, focal:{value:1},
      pixels:{value:size}, nearClip:{value:camera.near}, farClip:{value:camera.far}
    },
    depthTest:false, depthWrite:false,
    vertexShader:`varying vec2 st;
      void main(){ st=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      varying vec2 st;
      uniform sampler2D picture, depthMap;
      uniform vec2 pixels;
      uniform float nearClip,farClip,focal;
      float zAt(vec2 p){
        return (nearClip*farClip)/(farClip - texture2D(depthMap,p).r*(farClip-nearClip));
      }
      // Opposing samples cancel on sloping planes. Only darken close corners,
      // never the sky behind a wire or a distant surface behind the flowers.
      float localShade(vec2 u,float depth,float jitter){
        vec2 d=vec2(cos(jitter),sin(jitter));
        float sum=0.;
        for(int i=0;i<6;i++){
          float radius=.024+.024*float(i);
          vec2 delta=d*(radius*focal/depth)/pixels;
          vec2 dz=depth-vec2(zAt(u+delta),zAt(u-delta));
          vec2 amount=dz/sqrt(dz*dz+vec2(radius*radius));
          sum+=max(0.,amount.x+amount.y-.14)*(1.-smoothstep(.17,.58,max(dz.x,dz.y)));
          d=mat2(.36236,-.93204,.93204,.36236)*d;
        }
        return min(sum/6.,.78);
      }
      void main(){
        vec2 e=1./pixels;
        float z=zAt(st);
        vec4 diff=z-vec4(zAt(st+vec2(e.x,0)), zAt(st-vec2(e.x,0)), zAt(st+vec2(0,e.y)), zAt(st-vec2(0,e.y)));
        vec4 rim=smoothstep(vec4(.065),vec4(.30),diff);
        float strength=min(1.,dot(rim,vec4(.64)));
        vec4 color=sRGBTransferOETF(texture2D(picture,st));
        vec3 paper=mix(vec3(.979,.956,.91),vec3(.629,.762,.843),smoothstep(.00,1.20,st.y));
        paper+=vec3(.025,.022,.017)*(1.-smoothstep(.02,.68,distance(st,vec2(.38,.58))));
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.005837))));
        float ao = color.a>.01 ? localShade(st,z,grain*3.14) : 0.;
        vec3 art = color.rgb * .977 + vec3(.023,.022,.031);
        art *= 1.-ao*vec3(.40,.378,.30);
        vec3 outRGB=mix(paper,art,color.a);
        outRGB = mix(outRGB,vec3(.163,.128,.188),strength*.55);
        gl_FragColor=vec4(outRGB+(grain-.5)*.013,1.);
      }`
  })
  page.add(new T.Mesh(new T.PlaneGeometry(2,2),fin))
  return () => {
    renderer.getDrawingBufferSize(size)
    fin.uniforms.focal.value=.5*size.y*camera.projectionMatrix.elements[5]
    if(size.x!==target.width || size.y!==target.height)target.setSize(size.x,size.y)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(page,ortho)
  }
}

