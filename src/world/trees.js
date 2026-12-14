import * as T from 'three'
import {paint,random,group,mesh,rod,freeze} from '../kit.js'

// Foliage is made of radial sprays on tapered branches. Distant stands use
// the same species and palette with fewer rings and a solid inner crown.
const green=['#426945','#678146','#3a694f','#848a40','#537a4e','#345949']
const bark=['#594842','#644f3b','#655142','#715d48']
const needles=['#163f37','#29533d','#2b4938','#315240','#365b42']
const cherry=['#e8bfc0','#ebb5ae','#f6d6cb','#da9b99']
const maple=['#c3753d','#b74e36','#b25f32','#b34b30']
const TAU=Math.PI*2
function leafArt(seed,cedar){
  const r=random(seed)
  return paint(512,512,(c,w,h)=>{
    function leaf(a,b,rot,len,span,L){
      c.save();c.translate(a,b);c.rotate(rot)
      const v=Math.min(255,Math.floor(L))
      c.fillStyle='rgb('+v+','+v+','+v+')'
      c.beginPath();c.moveTo(0,0)
      c.quadraticCurveTo(len*.45,span,len,0)
      c.quadraticCurveTo(len*.36,-span,0,0);c.fill();c.restore()
    }
    const stem=(x,y,a,b,size)=>{
      c.strokeStyle='#81796d';c.lineWidth=size
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
    }
    if(cedar){
      stem(256,507,256,40,7)
      for(let j=0;j<24;j++)for(const s of [-1,1]){
        const t=(j+.68*r())/24,z=483-415*t,u=256+s*(1-t*t)*(142+r()*66),v=z-22-79*r()
        stem(256,z,u,v,4)
        for(let k=0;k<25;k++){
          const a=k/25
          leaf(256+(u-256)*a,z+(v-z)*a,-Math.PI*.5+s*(.39+1.58*r()),28+38*r(),6+9*r(),145+100*r())
        }
      }
    }else{
      for(let j=0;j<80;j++){
        const a=r()*TAU,d=r()**.7,x=256+178*d*Math.cos(a),y=247+179*d*Math.sin(a)
        if(j%4===0)stem(256,368,x,y,3)
        const hue=165+(1-y/512)*62
        for(let k=0;k<21;k++){
          const t=r()*TAU,l=r()*35
          leaf(x+l*Math.cos(t),y+l*Math.sin(t),t,14+r()*27,10+19*r(),hue-43+r()*78)
        }
      }
    }
  })
}
const balsam=['#2f5037','#264935','#355638','#325b4a','#234736','#3a5f49']
const cane=['#929649','#748149','#8b914c','#778657','#626e46']
const groundBlade=new T.ConeGeometry(1,1,3,1,true)
const farCone=new T.ConeGeometry(1,1,7,1,true)
const plane=new T.PlaneGeometry(1,1)
const lump=new T.IcosahedronGeometry(1,0)
const caps={}
function leafy(palette,i,conifer){
  const key=palette[i]+conifer
  if(!caps[key]){
    const texture=conifer?(caps.pine??=leafArt(551,true)):(caps.leaf??=leafArt(5621,false))
    caps[key]=new T.MeshStandardMaterial({map:texture,color:palette[i],roughness:.92,side:T.DoubleSide,alphaTest:.32})
    caps[key].userData.leaf=true
  }
  return caps[key]
}

export function garden(ctx){
  const tiles=new Map(),r=random(5931)
  const petals=[],beds=[]
  // Capture the actual rim and soil meshes before the street is batched.
  function catchPetals(...surfaces){
    for(const o of surfaces){
      o.updateWorldMatrix(true,false)
      beds.push(o)
    }
  }
  function settlePetals(){
    const {nav}=ctx,kind=nav.lastKind
    const ray=new T.Raycaster(),hits=[]
    ray.ray.direction.set(0,-1,0)
    function surface(x,z,root){
      // Query each landing point after the whole town has been built.
      // Include raised terraces but not the subway underneath the street.
      const floor=nav.level(x,z,root/2,root/2+.04)
      hits.length=0
      ray.ray.origin.set(x,root+1,z)
      ray.intersectObjects(beds,false,hits)
      return hits.length?Math.max(floor,hits[0].point.y):floor
    }
    for(const o of petals){
      const {x,y,z}=o.position,top=surface(x,z,y)
      // Leave edges clear instead of bridging a gap or a change of level.
      if(!Number.isFinite(top)||[[.044,0],[-.044,0],[0,.044],[0,-.044]].some(
        ([u,v])=>Math.abs(surface(x+u,z+v,y)-top)>.002)){
        o.removeFromParent()
      }else o.position.y=top+.003
    }
    nav.lastKind=kind
    petals.length=beds.length=0
  }
  const tint=list=>list[Math.floor(r()*list.length)]
  function bed(x,z){
    const k=Math.floor(x/24)+':'+Math.floor(z/24)
    if(!tiles.has(k)){
      const b=group(ctx.root);b.name='木立 '+k
      tiles.set(k,b)
    }
    return tiles.get(k)
  }
  function puff(p,x,y,z,w,h,palette=green,detail=1){
    const idx=Math.floor(r()*palette.length)
    const m=tint(palette)
    const rock=mesh(p,lump,x,y,z,m)
    rock.scale.set(w*.59,h*.66,w*.573);rock.rotation.y=r()*TAU
    const mat=leafy(palette,idx,false)
    const n=detail===2?15:detail?9:5
    for(let j=0;j<n;j++){
      const a=j*2.4,k=(j+.5)/n,rad=w*(.22+.276*Math.sin(Math.PI*k))
      const tuft=mesh(p,plane,x+Math.sin(a)*rad,y+h*(k-.5)*.96,z+Math.cos(a)*rad,mat)
      tuft.rotation.set(.45-1.38*k+.21*r(),a,.78*(r()-.5),'YXZ')
      tuft.scale.set(w*(1.07+.42*r()),h*(1.03+.48*r()),1)
    }
  }
  function tree(x,z,h=5,variant='green',y=0,detail=1,solid=true){
    const p=bed(x,z),d=h*(.023+.012*r()),wood=tint(bark)
    if(solid)ctx.nav.rail(x,z,x,z,d*1.12,y-.27,y+h,'樹木')
    const trunk=mesh(p,new T.CylinderGeometry(d*.38,d,h*.712,7),x,y+h*.351,z,wood)
    trunk.rotation.z=.031*(r()-.5)
    const pal=variant==='sakura'?cherry:variant==='maple'?maple:green
    if(detail){
      for(let k=0;k<6;k++){
        const a=k*1.049
        rod(p,[x,y+.355,z],[x+d*1.81*Math.cos(a),y+.016,z+d*1.81*Math.sin(a)],d*.276,wood,5)
      }
    }
    const count=detail===2?11:detail?8:5
    for(let j=0;j<count;j++){
      const a=j*2.4+r()*.5,t=j/count
      const radius=h*(.177+.097*r())*(1-t*.72)
      const X=x+radius*Math.cos(a),Z=z+radius*Math.sin(a),Y=y+h*(.574+.32*t+.07*r())
      const a0=[x,y+h*(.265+.326*t+.109*r()),z],knot=[.6*X+.4*x,Y-h*.154,.6*Z+.4*z]
      rod(p,a0,knot,d*.311,wood,5)
      rod(p,knot,[X,Y,Z],d*.218,wood,5)
      const spread=h*(.181+r()*.091)
      puff(p,X,Y,Z,spread,spread*.79,pal,detail)
    }
    puff(p,x,y+.796*h,z,h*.231,h*.242,pal,detail)
    if(variant==='sakura')for(let j=0;j<42;j++){
      const a=j*2.399,d=h*r()*.467
      const o=mesh(p,lump,x+d*Math.cos(a),y,z+d*Math.sin(a),tint(cherry))
      petals.push(o)
      o.scale.set(.02,.004,.046);o.rotation.y=a
    }
  }
  function pine(x,z,h,y=0,detail=1,solid=true){
    const p=bed(x,z),w=h*(.115+r()*.064),d=h*.019
    const stem=tint(bark)
    if(solid)ctx.nav.rail(x,z,x,z,d,y-.27,y+h,'杉')
    mesh(p,new T.CylinderGeometry(.031,d,h*.91,6),x,y+.447*h,z,stem)
    const start=.19+.26*r()
    const count=detail?9:5
    for(let k=0;k<count;k++){
      const t=k/count,Y=y+h*(start+t*(.99-start))
      const radius=w*(1-t*.84)
      const m=needles[clampIndex(k/(count+1)+.225*r(),needles.length)]
      const cone=new T.CylinderGeometry(d*.285,radius*.49,h*(.228-.172*t),7)
      const inner=mesh(p,cone,x,Y+h*(.048-.031*t),z,m);inner.rotation.y=r()*TAU
      const mat=leafy(needles,clampIndex(.06+.55*t+.39*r(),needles.length),true)
      const n=detail?10:8
      for(let j=0;j<n;j++){
        const a=j*TAU/n+2.4*k
        const len=radius*(.84+r()*.51)
        const skew=.43+r()*.43-.26*t
        const q=mesh(p,plane,x+Math.sin(a)*len*.47,Y-len*.39*skew,z+Math.cos(a)*len*.47,mat)
        q.scale.set(radius*1.175,len*1.57,1)
        q.rotation.set(Math.PI*.5+skew,a,r()*.29-.14,'YXZ')
        if(detail&&k<3&&j%2===1)rod(p,[x,Y,z],[q.position.x,q.position.y,q.position.z],.019,stem,4)
      }
    }
    for(let j=0;j<4;j++){
      const q=mesh(p,plane,x,y+h*.933,z,leafy(needles,3,true))
      q.scale.set(w*.437,h*.201,1);q.rotation.y=j*.786
    }
  }
  function shrub(x,z,w=.61,h=.58,y=0,variant='green',solid=false){
    const p=bed(x,z)
    puff(p,x,y+h*.54,z,w*.87,h*.65,variant==='maple'?maple:green,1)
    if(solid)ctx.nav.block(x,z,w*.83,w*.84,y-.15,y+h,'植込')
  }
  function stone(x,z,w,h,y=0){
    const o=mesh(bed(x,z),lump,x,y+h*.41,z,tint(['#788078','#70716a','#83827a','#535953','#868179']))
    o.rotation.set(r()*.31,r()*6.28,r()*.362)
    o.scale.set(w*.648,h*.736,w*.559)
  }
  // Simplified tips beyond the walkable boundary keep the treeline
  // continuous without repeating detailed alpha planes over the horizon.
  function tips(x,z,h,y=0){
    const p=bed(x,z)
    if(r()<.39){
      for(let k=0;k<5;k++){
        const q=mesh(p,lump,x+h*.12*Math.sin(2.4*k),y+h*(.34+.113*k),z+h*.12*Math.cos(2.4*k),tint(green))
        q.scale.set(h*.221,h*.277,h*.245)
        q.rotation.set(.45*r(),r()*6.2,.538*r())
      }
      return
    }
    for(let j=0;j<4;j++){
      const q=mesh(p,farCone,x,y+h*(.255+.18*j),z,tint(balsam))
      q.scale.set(h*(.235-.041*j),h*(.602-.084*j),h*(.202-.033*j))
      q.rotation.set(.31*(r()-.5),j+.4*r(),.27*(r()-.5))
    }
  }
  function tuft(x,z,w=.24,h=.28,y=0){
    const p=bed(x,z)
    for(let j=0;j<7;j++){
      const a=j*2.4+.17*r(),v=h*(.44+.56*r())
      const m=mesh(p,groundBlade,x+.48*w*Math.sin(a),y+v*.39,z+.48*w*Math.cos(a),tint(green))
      m.scale.set(w*.178,v,w*.067)
      m.rotation.set(.32+r()*.42,a,.05*r(),'YXZ')
    }
  }
  function bamboo(x,z,h=7,y=0,solid=true){
    const p=bed(x,z),a=r()*TAU,d=.055+r()*.039
    const run=h*(r()*.102-.023)
    const xy=(t)=>[x+Math.cos(a)*run*t,y+h*t,z+Math.sin(a)*run*t]
    rod(p,xy(0),xy(1),d,tint(cane),7)
    if(solid)ctx.nav.rail(x,z,x,z,d+.021,y-.22,h+y,'竹')
    const count=Math.round(h/.47)
    for(let i=1;i<count;i++){
      const v=i/count
      rod(p,xy(v-.0016),xy(v+.0008),d*1.112,'#4c5b37',7)
      if(i>count*.52){
        const t=i*2.39,base=xy(v),len=r()*.688+.51
        const end=[base[0]+Math.cos(t)*len,base[1]+.364,base[2]+Math.sin(t)*len]
        rod(p,base,end,.017,'#637545',5)
        const q=mesh(p,plane,...end,leafy(green,Math.floor(r()*green.length),true))
        q.rotation.set(1.51+r()*.66,1.57-t,(r()-.5)*.42,'YXZ')
        q.scale.set(.774+r()*.42,1.46+r()*.47,1)
      }
    }
  }
  function finish(){
    settlePetals()
    for(const g of tiles.values()){
      freeze(g)
      for(const o of g.children){
        if(o.material?.userData.leaf)ctx.dry(o)
      }
    }
  }
  return {tree,pine,shrub,stone,bed,tuft,tips,bamboo,catchPetals,finish}
}
function clampIndex(x,n){return Math.min(n-1,Math.max(0,Math.floor(x*n)))}
