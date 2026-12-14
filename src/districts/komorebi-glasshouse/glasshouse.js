import * as T from 'three'
import { group, solid, box, rod, cyl, cord, panel, label, paint, shade, random } from './kit.js'

const W=6.93, D=3.74, L=-2.58, R=L+W, X=(L+R)/2, Z=1.25
const eave=2.8, peak=4.32, slope=Math.atan2(peak-eave,D/2), run=Math.hypot(peak-eave,D/2)
const iv='#f7ebd2', flax='#dfcdb6', moss='#456656', dark='#314a47', brass='#cd9853'
const pi=Math.PI
const flat=(p,w,h,d,x,y,z,col)=>box(p,w,h,d,x,y,z,col,false)

// The reflected sky is drawn on each pane in local coordinates. The highlights
// slide slightly when the observer moves. No opaque proxy behind the glazing.
function glazing(p,w,h,x,y,z,rx=0,roof=false,shape=null){
  const material=new T.ShaderMaterial({
    userData:{solid:true},transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
    uniforms:{span:{value:new T.Vector2(w,h)}, roof:{value:roof?1:0}},
    vertexShader:`varying vec2 st;
      varying vec3 eye;
      varying vec3 n;
      void main() {
        st=uv;
        vec4 mv = modelViewMatrix*vec4(position,1.);
        eye = -mv.xyz;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`varying vec2 st;
      varying vec3 eye;
      varying vec3 n;
      uniform vec2 span;
      uniform float roof;
      float stroke(float u, float center, float w) {
        return 1.-smoothstep(w,w+.015,abs(u-center));
      }
      void main(){
        vec3 V=normalize(eye), N=normalize(n);
        float facing=abs(dot(N,V));
        float t=span.x*st.x;
        float shift=.35*N.x+.14*V.y;
        float u=t-.95*st.y*span.y+shift;
        float stripes=stroke(u,-.67,.034)+stroke(u,-.51,.088)+stroke(u,.63,.018)
                    +stroke(u,1.69,.135)+stroke(u,1.92,.028)+stroke(u,3.58,.040)
                    +stroke(u,4.35,.061)+stroke(u,4.58,.135)+stroke(u,5.86,.038);
        float fade=smoothstep(.02,.27,st.y)*(1.-smoothstep(.73,1.,st.y));
        float glow=.11*stroke(u,2.05,.34)+.09*stroke(u,4.83,.65);
        float sky=pow(1.-facing,2.)*.36+.058+.046*roof+.052*st.y;
        float spark=(stripes*.259+glow)*(.34+.66*fade);
        vec3 col=mix(vec3(.39,.70,.79), vec3(.96,.94,.89), .32*st.y+min(1.,spark*3.));
        gl_FragColor=vec4(col,sky+spark);
        #include <colorspace_fragment>
      }`
  })
  const plane=new T.Mesh(shape||new T.PlaneGeometry(w,h),material)
  plane.position.set(x,y,z)
  plane.rotation.x=rx
  p.add(plane)
  return plane
}

function bricks(p,w,x,z,seed){
  const r=random(seed), n=Math.max(1,Math.round(w/.258)), unit=w/n
  // Six courses between the stone footing and the upper trim. Adjacent
  // layers meet on horizontal beds even at the exposed ends by the door.
  const bottom=.105,top=.624,pitch=(top-bottom)/6
  flat(p,w,top-bottom,.145,x,(top+bottom)/2,z,'#ecd3b5')
  for(let row=0;row<6;row++){
    for(let j=0;j<n+(row%2);j++){
      const a=Math.max(0,j-.5*(row%2)), b=Math.min(n,j+1-.5*(row%2))
      const c=['#bd7658','#ce8867','#cc805f','#d3936b','#b9775a','#d99a79','#c98b6e'][Math.floor(r()*7)]
      flat(p,(b-a)*unit-.011,pitch-.01,.154+r()*.006,x+unit*((a+b)*.5-n*.5),bottom+(row+.5)*pitch,z,c)
    }
  }
  box(p,w,.10,.19,x,.055,z,'#9d8b81')
  flat(p,w,.034,.189,x,.641,z,'#a08170')
  box(p,w,.071,.232,x,.6935,z,'#e7d4b7')
  flat(p,w,.028,.18,x,.743,z,'#9e978a')
}
function mullion(p,x,y,z,h,main){
  const b=main?.078:.046
  box(p,b,h,b+.026,x,y,z,main?iv:'#f6ecd9',main)
  flat(p,b*.35,h,.017,x,y,z+b/2+.018,'#fffbe2')
  if(main){
    for(const end of [-1,1]){
      const yy=y+end*(h*.5-.063)
      box(p,b+.037,.077,b+.043,x,yy,z,flax,false)
      cyl(p,.014,.026,x,yy,z+.068,brass,7,false).rotation.x=pi/2
    }
  }
}
function longWall(p,front){
  bricks(p,W,0,0,front?621:88)
  glazing(p,W,2.04,0,1.775,0)
  box(p,W,.12,.119,0,2.762,0,iv)
  box(p,W,.043,.074,0,2.40,0,iv,false)
  for(let i=0;i<=11;i++){
    mullion(p,-W/2+.63*i,1.755,0,2.008,i===0||i===11||i%3===1)
  }
  if(front){
    for(let i of [0,4,7,10]){
      const xx=-W/2+.63*(i+.5)
      for(const m of [-1,1])rod(p,[xx,2.4,.008],[xx+m*.227,2.718,.008],.011,flax,5)
    }
  }
}
function petalLogo(c,x,y,r,fill){
  c.save()
  c.translate(x,y)
  c.fillStyle=fill
  for(let i=0;i<8;i++){
    c.rotate(pi/4)
    c.beginPath();c.ellipse(0,-.55*r,.185*r,.434*r,0,0,2*pi);c.fill()
  }
  c.beginPath();c.arc(0,0,.14*r,0,pi*2);c.fill()
  c.restore()
}
function endWall(p,entry,gable){
  const door=entry?1.24:0
  if(entry){
    for(const s of [-1,1]){
      const a=(D+door)*.25*s
      bricks(p,(D-door)/2,a,0,562+s)
      glazing(p,(D-door)/2,2,a,1.75,0)
      mullion(p,a,1.755,0,2.01,false)
    }
    box(p,1.53,.084,.375,0,.044,.17,'#baa892')
    box(p,1.35,.039,.285,0,.1,.092,'#e0c8a4')
    for(let s of [-1,1]){
      const q=group(p,s*.297,.107,.018)
      q.name='Nursery slider '+s
      box(q,.588,.50,.078,0,.25,.042,moss)
      box(q,.475,.37,.012,0,.25,.088,dark)
      flat(q,.43,.32,.018,0,.25,.097,moss)
      for(let dir of [-1,1]){
        box(q,.059,2.11,.093,.26*dir,1.055,.04,moss)
        flat(q,.576,.074,.092,0,1.30+dir*.755,.04,moss)
      }
      glazing(q,.465,1.435,0,1.30,.04)
      flat(q,.52,.037,.052,0,1.63,.057,moss)
      flat(q,.025,1.47,.052,0,1.31,.057,moss)
      const x=-s*.245
      rod(q,[x,.96,.14],[x,1.20,.14],.018,brass)
      for(const h of [.98,1.18])rod(q,[x,h,.08],[x,h,.14],.015,brass)
    }
    for(const s of [-1,1])mullion(p,s*.62,1.42,.008,2.69,true)
    box(p,door,.093,.16,0,2.254,0,moss)
    glazing(p,door,.41,0,2.5,0)
    for(const xx of [-.32,0,.32])flat(p,.029,.41,.052,xx,2.5,0,iv)
    shade(p,1.65,.8,0,0,.13,.3)
  }else{
    bricks(p,D,0,0,46)
    glazing(p,D,2.04,0,1.775,0)
    for(let i=-2;i<=2;i++)mullion(p,i*D/6,1.755,0,2.015,i===0)
  }
  box(p,D+.07,.126,.13,0,2.765,0,iv)
  const frame=p; p=gable
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute([-D/2,0,0,D/2,0,0,0,peak-eave,0],3))
  g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2))
  g.computeVertexNormals()
  glazing(p,D,peak-eave,0,eave,0,0,false,g)
  for(let i=-3;i<=3;i++){
    const xx=i*.403
    const h=(peak-eave)*(1-2*Math.abs(xx)/D)
    rod(p,[0,eave,.015],[xx,eave+h,.015],.021,iv)
  }
  for(const r of [.80,.87]){
    const arc=Array.from({length:19},(_,i)=>[r*Math.cos(i*pi/18),eave+r*Math.sin(i*pi/18),.035])
    cord(p,arc,.016,iv)
  }
  if(entry){
    p=frame
    const sign=paint(768,160,(c,w,h)=>{
      c.fillStyle='#345a4c';c.fillRect(0,0,w,h)
      c.strokeStyle='#e6c488';c.lineWidth=4;c.strokeRect(10,10,w-20,h-20)
      label(c,'木 漏 れ 日',w/2,80,86,'#fff4cf',470,700,'"Yu Mincho", "SimSun", serif')
      for(const x of [96,672])petalLogo(c,x,80,43,'#edd08d')
    })
    box(p,1.49,.325,.103,0,2.514,.134,dark)
    panel(p,1.476,.309,0,2.514,.19,sign)
  }
}
// The two lift-up vents are set in real openings. Re-map the cut sheet to a
// single UV rectangle so the long reflected highlights cross multiple bays.
function cutSheet(w,h) {
  const sheet=new T.Shape()
  sheet.moveTo(-w/2,-h/2)
  sheet.lineTo(-w/2,h/2)
  sheet.lineTo(w/2,h/2)
  sheet.lineTo(w/2,-h/2)
  sheet.closePath()
  for(const i of [2,8]){
    const x=-W/2+.63*i, y=run*.42-.01
    const hole=new T.Path()
    hole.moveTo(x-.604,y-.594)
    hole.lineTo(x+.604,y-.594)
    hole.lineTo(x+.604,y)
    hole.lineTo(x-.604,y)
    hole.closePath()
    sheet.holes.push(hole)
  }
  const geo=new T.ShapeGeometry(sheet)
  const {position,uv}=geo.attributes
  for(let i=0;i<uv.count;i++)uv.setXY(i,.5+position.getX(i)/w,.5+position.getY(i)/h)
  return geo
}
function rooftop(p,walls){
  // The front and back pitches meet at the iron spine. Glazing sits just below the glazing bars.
  for(const s of [-1,1]){
    const q=group(p,X,(peak+eave)/2,Z+s*D/4)
    q.rotation.x=-s*(pi*.5-slope)
    // Local Y runs uphill, local normal is outward on the street pitch. Thin battens cap the exterior face.
    glazing(q,W+.08,run+.04,0,0,0,0,true,s===1?cutSheet(W+.08,run+.04):null)
    for(const t of [-1,1])box(q,W+.13,.055,.065,0,run*t/6,s*.014,flax,false)
    for(let i=0;i<=11;i++){
      const x=-W/2+.63*i
      box(q,i===0||i===11?.087:.043,run+.125,.078,x,0,0,iv,i%3===0 || i===11)
      flat(q,.019,run+.105,.014,x,0,s*.043,'#fffae4')
    }
    if(s===1){
      for(let index of [1,7]){
        const x=-W/2+.63*(index+1)
        // Hinged skylights with projecting stays.
        box(q,1.25,.041,.05,x,run*.42,.017,flax,false)
        const vent=group(q,x,run*.42,.043)
        vent.rotation.x=-.29
        glazing(vent,1.24,.61,0,-.31,.0,0,true)
        for(let m of [-1,1]){
          box(vent,.043,.65,.048,m*.61,-.31,0,iv)
          box(vent,1.254,.042,.048,0,-.312+m*.31,0,iv)
          rod(q,[x+.52*m,run*.42-.785,.04],[x+.52*m,run*.42-.59,.224],.014,moss)
        }
      }
    }
    const z=Z+s*(D*.5+.092)
    box(p,W+.22,.12,.092,X,eave-.021,z,flax)
    rod(p,[L-.128,eave+.017,z],[R+.128,eave+.017,z],.037,iv,12)
    for(let i=0;i<12;i++)flat(p,.023,.13,.126,L+i*.63,eave-.022,z,'#a49d88')
  }
  for(let i of [0,1,4,7,10,11]){
    const x=L+i*.63
    box(p,.06,.065,D-.04,x,eave-.052,Z,flax,false)
    rod(p,[x,eave,Z],[x,peak,Z],.027,iv)
    for(const s of [-1,1]){
      rod(p,[x,eave,Z],[x,eave+.764,Z+s*.924],.018,flax)
      rod(p,[x,eave-.435,Z+s*1.853],[x,eave-.056,Z+s*1.38],.022,iv)
    }
  }
  box(p,W+.2,.124,.139,X,peak+.022,Z,iv)
  rod(p,[L-.11,peak+.173,Z],[R+.11,peak+.173,Z],.015,flax)
  for(let i=0;i<=32;i++){
    const x=L+i*W/32,h=peak+.085,r=i%8===0?.156:.092
    cyl(p,.014,r+.071,x,h+.5*r,Z,'#c4b196',7,false)
    solid(p,new T.OctahedronGeometry(1),x,h+r+.075,Z,iv,false).scale.set(.031,.07,.031)
    for(const s of [-1,1]){
      cord(p,[[x,h+.022,Z],[x+.076*s,h+.08,Z],[x+.055*s,h+.132,Z],[x,h+.082,Z]],.0105,flax,7)
    }
  }
  p=walls
  for(let x of [L-.052,R+.052]){
    const z=Z+D/2+.085
    rod(p,[x,.094,z],[x,eave,z],.041,iv,12)
    for(const y of [.26,.9,2.36,2.692])cyl(p,.051,.046,x,y,z,'#d2bea1',10,false)
    cord(p,[[x,.21,z],[x,.087,z+.01],[x,.06,z+.14]],.04,iv,6)
  }
}
export function buildGlass(p){
  const q=group(p)
  const walls=group(p), canopy=group(p)
  q.name='花房 · 花台与地板'
  walls.name='花房 · 玻璃立面'
  canopy.name='花房 · 玻璃顶与吊篮'
  box(q,W,.105,D,X,.052,Z,'#a68371')
  const r=random(10)
  for(let i=0;i<18;i++){
    flat(q,W-.12,.012,(D-.16)/18-.005,X,.107,Z+((i+.5)/18-.5)*(D-.16),['#d9a77f','#e0b58d','#c99678','#e1ac82'][Math.floor(4*r())])
  }
  for(const s of [-1,1]){
    const wall=group(walls,X,0,Z+s*D/2)
    wall.rotation.y=s===1?0:pi
    longWall(wall,s===1)
    const end=group(walls,X+s*W/2,0,Z)
    end.rotation.y=s*pi/2
    const gable=group(canopy,X+s*W/2,0,Z)
    gable.rotation.y=end.rotation.y
    endWall(end,s===-1,gable)
  }
  rooftop(canopy,walls)
  return {nursery:q, walls, canopy}
}
