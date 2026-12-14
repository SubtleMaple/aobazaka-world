import * as T from 'three'
import {noiseGL} from './ground.js'
import {lightGL} from './lighting.js'

// Raised paving must not cast a rain shadow onto itself. Render the dressed
// surface on the main camera and read the same mirror as the adjoining path.
export function paving(ctx){
  const vertexShader=`
    varying vec4 projected;
    varying vec3 pos,norm;
    void main(){
      pos=(modelMatrix*vec4(position,1.)).xyz;
      norm=mat3(modelMatrix)*normal;
      projected=projectionMatrix*viewMatrix*vec4(pos,1.);
      gl_Position=projected;
    }`
  const fragmentShader=`
    uniform sampler2D grain,stoneMirror;
    varying vec4 projected;
    varying vec3 pos,norm;
    ${noiseGL}
    ${lightGL}
    void main(){
      vec2 p=pos.xz;
      float d=distance(cameraPosition,pos);
      vec3 n=normalize(norm);
      float top=smoothstep(.43,.7,n.y);
      float exposed=top*(1.-sheltered(pos+vec3(0.,.06,0.)));
      vec2 uv=projected.xy/projected.w*vec2(.5,-.5)+.5;
      vec3 sand=noise(p*114.).rgb-.5;
      vec3 pores=noise(p*48.+vec2(0.,-rain*.9)*worldTime).agb-.5;
      vec3 base=noise(p*vec2(5.,17.)-rain*.39*worldTime).rgb-.5;
      float pool=humidity*exposed*smoothstep(.1,.7,noise(p).g*.7+.22*noise(p*6.11).r);
      vec2 bump=base.rg*.014+sand.rb*.036+pores.bg*.04;
      vec3 c=vColor.rgb*(sunlight(pos,n)+pools(pos)+vec3(.079,.14,.27)*(1.-daylight));
      c*=.91+.32*pores.b+.36*sand.x+.146*base.r;
      float drop=exposed*rain*(circle(p,1.76,worldTime)+.57*circle(p+1.,2.33,worldTime*.81));
      vec2 baseUV=uv+bump*vec2(.19,.91)*(.82-pool*.36);
      float mip=reflectionMip(stoneMirror,baseUV,1.46-pool*.75);
      vec3 refl=textureLod(stoneMirror,clamp(baseUV+vec2(.008,-.022)*drop,.001,.999),mip).rgb;
      float fres=1.-min(1.,abs(cameraPosition.y-pos.y)/d);
      float sheen=(.157+.31*pool)*humidity*exposed*(.35+.55*fres);
      c=c*(1.-.36*pool)+refl*sheen*(1.-.25*daylight);
      c+=drop*vec3(.19,.259,.41);
      gl_FragColor=vec4(mix(c,fogTint,fogAmount(d)),1.);
    }`
  // Static tile batches pick up their tints through the bake's vertex colours.
  const mat=new T.ShaderMaterial({uniforms:ctx.uni,
    vertexShader:'varying vec3 vColor;\n'+vertexShader.replace('void main(){','void main(){vColor=color;'),
    fragmentShader:'varying vec3 vColor;\n'+fragmentShader,vertexColors:true})
  mat.userData.paver=true
  function tile(o){
    o.userData.paving=mat
    return o
  }
  return tile
}

