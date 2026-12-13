import * as T from 'three'
import {random} from '../kit.js'

// Single mask in world coordinates, used for the dry paths as well as the
// colour under the rain sheen. Channels are grass, fine gravel and clay.
export function groundCover(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.translate(1024,1024);c.scale(12.8,12.8)
  c.fillStyle='#000';c.fillRect(-80,-80,160,160)
  const palette={paver:'#000',moss:'#f00',sand:'#0f0',earth:'#00f',path:'#051',garden:'#e10'}
  function rect(x0,x1,z0,z1,name){
    c.fillStyle=palette[name];c.fillRect(x0,z0,x1-x0,z1-z0)
  }
  function disk(x,z,r,name){
    c.fillStyle=palette[name];c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()
  }
  function line(points,width,name){
    c.strokeStyle=palette[name];c.lineJoin='round';c.lineCap='round';c.lineWidth=width
    c.beginPath();for(const [x,z] of points)c.lineTo(x,z);c.stroke()
  }
  rect(-80,80,-80,-31.3,'moss')
  rect(49,80,-31.3,80,'garden')
  rect(-80,80,55,80,'moss')
  rect(33,36,-79,54,'sand')
  rect(48,52,-80,80,'sand')
  rect(37.7,48,-80,80,'paver')
  rect(-69,-57,-52,55,'earth')
  rect(-69,-56.65,-20.74,-14.512,'paver')
  rect(-56,-36,17,33,'sand')
  rect(-59,-34,-45,-21,'garden')
  rect(-26,-7,39,55,'moss')
  rect(-18,-2,-41,-33,'earth')
  rect(18.34,28.63,-57.66,-36.31,'earth')
  line([[16.4,-37.3],[15.8,-44],[16.08,-48.1],[16.88,-51.7],[19.47,-54.5],[23.34,-57.56]],1.88,'sand')
  line([[2,-38],[-7,-45],[-22,-45],[-30,-47]],2.66,'sand')
  line([[-31,-47],[-37,-45],[-48,-40],[-51.613,-37.22],[-51.613,-22]],2.67,'sand')
  line([[4,-36],[6,-42],[10.6,-46.68]],2.12,'sand')
  line([[50,-18],[60.8,-18],[63,-27],[67,-37]],2.2,'sand')
  line([[61,3],[61,-32]],4.27,'sand')
  line([[50,21],[55,32],[66,39],[67,50]],3,'sand')
  line([[52,34],[68,35]],2.47,'sand')
  const t=new T.CanvasTexture(canvas)
  t.anisotropy=4
  return {rect,disk,line,texture:t}
}

const ridgeVS=`
varying vec3 ridgePos;
varying float altitude;
varying float rough;
attribute float ink;
void main(){
  rough=ink;
  ridgePos=position;
  altitude=position.y;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
// Long silhouettes beyond the ring of trees. Ridges are full relief meshes,
// not a texture on the sky. Their separation follows the common cloud cover.
export function hills(ctx){
  const r=random(483),mountains=new T.Group()
  ctx.root.add(mountains)
  ctx.update.push((t,dt,p)=>{mountains.visible=p.x<85})
  for(let band=0;band<3;band++){
    const n=834,xyz=[],index=[],ink=[]
    const geom=new T.BufferGeometry()
    for(let i=0;i<=n;i++){
      const a=Math.PI*2*(i%n)/n
      const north=.54-.46*Math.sin(a)
      const radius=120+band*35+7*Math.sin(6*a+band)+4*Math.cos(3*a+.53)+2.48*r()
      const peaks=.7+.16*Math.sin(7*a+band*3)+.11*Math.cos(14*a-.55*band)+.056*Math.sin(39*a+band)
      const y=(10+10*band+(band+1)*8.54*north)*peaks+r()*1.09
      for(let j=0;j<4;j++){
        const t=j/3
        const d=radius*(.83+.17*t)
        xyz.push(d*Math.cos(a),-8+(y+8)*t,d*Math.sin(a))
        ink.push(r()*.019+.66+.14*t+.077*Math.sin(7*a+band)+.045*Math.sin(29*a+3*t))
        if(i&&j)index.push(i*4+j-5,i*4+j-1,i*4+j,i*4+j,i*4+j-4,i*4+j-5)
      }
    }
    geom.setIndex(index);geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geom.setAttribute('ink',new T.Float32BufferAttribute(ink,1))
    const mat=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{...ctx.uni,band:{value:band}},vertexShader:ridgeVS,
      fragmentShader:`
        varying vec3 ridgePos;
        varying float altitude,rough;
        uniform sampler2D grain;
        float m(vec2 x){return texture2D(grain,x/256.).r;}
        uniform float daylight,twilight,clouds,band;
        uniform vec3 fogTint,horizon;
        void main(){
          if(ridgePos.x>80.&&abs(ridgePos.z-8.32)<4.6+.179*(ridgePos.x-80.))discard;
          vec3 c=mix(vec3(.012,.026,.063),vec3(.13,.239,.274),daylight)*rough;
          vec2 st=vec2(atan(ridgePos.z,ridgePos.x)*140.,ridgePos.y);
          float grove=.45*m(st*vec2(.36,.27))+.28*m(st*vec2(1.4,.56))+.18*m(st*3.)+.09*m(st*5.1);
          c*=.56+.66*grove+.14*smoothstep(.36,.635,grove);
          c+=vec3(.036,.018,.048)*twilight;
          float snow=smoothstep(39.,43.,altitude+grove*7.)*smoothstep(.2,.56,grove);
          c=mix(c,vec3(.78,.87,.98),snow*daylight*.43);
          float haze=.38+.138*band+.123*clouds+.215*(1.-smoothstep(.5,26.,altitude));
          gl_FragColor=vec4(mix(c,mix(fogTint,horizon,.36),haze),1.);
        }`
    })
    mountains.add(new T.Mesh(geom,mat))
  }
}
