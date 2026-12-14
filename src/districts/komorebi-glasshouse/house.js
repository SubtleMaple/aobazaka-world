import * as THREE from 'three'
import { group, box, cyl, solid, rod, cord, paint, panel, label, random, shade } from './kit.js'

const W=8.25, D=4.17, ridge=7.555, run=2.56, drop=1.48
const foundation=.202, split=3.045, crown=6.186
const slope=Math.atan2(drop,run), length=Math.hypot(run,drop)
const wall='#f4e6c8', cream='#efdfbf', wood='#967059', walnut='#714f43'
const dark='#524450', frame='#7a665c', slate='#516175', zinc='#baa994'
const flat=(p,w,h,d,x,y,z,c)=>box(p,w,h,d,x,y,z,c,false)
const face=(p,x,y,z,angle)=>{
  const part=group(p,x,y,z)
  part.rotation.y=angle
  return part
}

// Each tile has a dished profile and a rounded side lap, a narrow overlap and a dark edge.
// Generate one buffer per tint to keep the many fine joints affordable.
function kawara(p,rng) {
  const buckets=new Map()
  function quad(c,a,b,d,e) {
    if(!buckets.has(c)) buckets.set(c,[])
    buckets.get(c).push(...a,...b,...d,...a,...d,...e)
  }
  const tints=['#627389','#65768a','#69798a','#66778a','#657687','#617386','#6e7e8d']
  const edge='#475464', grout='#3c4a5d'
  const profile=[0,-.006,-.012,-.014,-.012,-.007,.003,.018,.031,.032,.025,.008,0]
  const dx=9.08/26,dz=length/10
  for(let i=0;i<26;i++) for(let j=0;j<10;j++){
    const color=tints[Math.floor(rng()*tints.length)]
    const x=(i-13)*dx,z=j*dz, offset=rng()*.004
    function v(k,s,t) {
      return [x+dx*k/(profile.length-1),profile[k]+t+offset,z+s]
    }
    for(let k=0;k<profile.length-1;k++){
      const top=k===profile.length-2?edge:color
      quad(top,v(k,0,0),v(k,dz,.026),v(k+1,dz,.026),v(k+1,0,0))
      quad(edge,v(k,dz,.026),v(k,dz,.014),v(k+1,dz,.014),v(k+1,dz,.026))
      quad(grout,v(k,dz,.014),v(k,dz,-.018),v(k+1,dz,-.018),v(k+1,dz,.014))
    }
    if(i===0) quad(edge,v(0,0,-.018),v(0,dz,-.018),v(0,dz,.026),v(0,0,0))
    const last=profile.length-1
    if(i===25) quad(edge,v(last,0,0),v(last,dz,.026),v(last,dz,-.018),v(last,0,-.018))
  }
  for(const [color,list] of buckets) {
    const geo=new THREE.BufferGeometry()
    geo.setAttribute('position',new THREE.Float32BufferAttribute(list,3))
    geo.computeVertexNormals()
    solid(p,geo,0,0,0,color,false)
  }
}

function makeRoof(p,rng) {
  for (const s of [0,Math.PI]) {
    const side=face(p,0,0,0,s)
    const pitch=group(side,0,ridge,0)
    pitch.rotation.x=slope
    flat(pitch,9.03,.135,length-.05,0,-.085,length/2,'#dfc39e')
    box(pitch,9.1,.095,.12,0,-.072,length-.066,'#615764')
    flat(pitch,9.08,.045,.07,0,-.138,length-.09,'#d5b896')
    for(const sign of [-1,1]){
      // Let the last tile overhang the gable fascia and its cream trim.
      const fascia=length-.012
      box(pitch,.136,.177,fascia,sign*4.48,-.076,fascia/2,'#716467')
      flat(pitch,.022,.058,fascia,sign*4.55,-.084,fascia/2,'#efdec2')
      box(pitch,.097,.088,length+.035,sign*4.532,.023,length/2,'#53627a')
    }
    for(let i=0;i<24;i++){
      const x=-4.26+i*(8.52/23)
      flat(pitch,.07,.095,.39,x,-.196,length-.247,'#9e826f')
    }
    kawara(pitch,rng)
    const eaveY=ridge-drop
    // Rolled metal trough, lip, supports and corner spouts.
    box(side,9.15,.092,.126,0,eaveY-.093,run+.012,'#c2ac91')
    rod(side,[-4.58,eaveY-.036,run+.079],[4.58,eaveY-.036,run+.079],.018,'#f3e7ca')
    for(let i=-6;i<=6;i++){
      const x=i*.73
      flat(side,.031,.118,.15,x,eaveY-.097,run+.01,'#887671')
      flat(side,.045,.042,.247,x,eaveY-.139,run-.071,'#887671')
    }
    for(const sign of [-1,1]){
      const x=sign*4.207
      cyl(side,.088,.155,x,eaveY-.172,run+.002,'#b5a18a',12)
      cyl(side,.06,.029,x,eaveY-.2495,run,'#957f70',12,false)
    }
  }
  // Layered tiled ridge with narrow collars on the joints.
  box(p,9.17,.118,.32,0,ridge+.021,0,'#4b586d')
  flat(p,9.18,.018,.33,0,ridge+.047,0,'#8c96a2')
  for(let i=0;i<26;i++){
    const x=(i-12.5)*.354
    const gc=i%3===1?'#697a8c':'#607284'
    rod(p,[x-.179,ridge+.094,0],[x+.179,ridge+.094,0],.117,gc,12)
    rod(p,[x-.184,ridge+.094,0],[x-.157,ridge+.094,0],.128,slate,12)
  }
  for (const s of [-1,1]){
    const end=face(p,s*4.6,ridge+.06,0,s*Math.PI/2)
    for(const [r,z,c] of [[.162,0,slate],[.126,.04,'#8292a0'],[.103,.056,'#536277'],[.038,.067,'#96a2ad']]){
      rod(end,[0,0,z-.05],[0,0,z],r,c,16)
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, x=.076*Math.cos(a),y=.076*Math.sin(a)
      rod(end,[x,y,.051],[x,y,.065],.014,'#a9b5bf')
    }
  }
}

// Each sleeve can separate at the same height as its wall. The short elbow
// stays fixed to the upper wall while the gutter and socket lift with the roof.
function downpipes(lower,upper) {
  const z=2.162-D/2
  for(const sign of [-1,1]){
    const x=sign*4.207
    const path=[[x,ridge-drop-.264,run-D/2],[x,5.72,run-D/2],
      [x,5.57,2.32-D/2],[x,5.46,z],[x,5.33,z]]
    cord(upper,path,.046,'#d7c3a8',12)
    cyl(upper,.045,5.33-split,x,(5.33+split)/2,z,'#dfceb1',10)
    cyl(lower,.045,split,x,split/2,z,'#dfceb1',10)
    for(const y of [.23,1.03,3.14,5.16]){
      const side=y<split?lower:upper
      cyl(side,.057,.064,x,y,z,'#ad9b87',10,false)
      flat(side,.143,.036,.14,sign*4.162,y,2.101-D/2,'#978779')
    }
    cyl(lower,.061,.21,x,.105,z,'#a39383',12,false)
  }
}

function gable(p) {
  const g=new THREE.Shape()
  g.moveTo(-D/2,crown)
  g.lineTo(D/2,crown)
  g.lineTo(0,7.39)
  g.closePath()
  solid(p,new THREE.ExtrudeGeometry(g,{depth:.115,bevelEnabled:false}),0,0,-.115,wall,false)
  box(p,D+.036,.104,.093,0,6.142,0,'#af937c')
  for (const s of [-1,1]){
    const beam=flat(p,2.49,.103,.073,s*1.045,6.742,.014,'#a2816c')
    beam.rotation.z=-s*slope
    flat(p,.085,.57,.064,s*.96,6.429,.018,'#b4967b')
  }
  flat(p,.11,.334,.09,0,7.106,.012,'#b59579')
  box(p,1.042,.508,.105,0,6.678,.019,'#94725f')
  flat(p,.931,.408,.062,0,6.678,.048,'#594e56')
  for(let i=0;i<6;i++) flat(p,.92,.037,.069,0,6.5+i*.067,.097,'#ad8d73').rotation.x=.24
  flat(p,.042,.417,.043,0,6.675,.123,'#856754')
  box(p,1.17,.048,.157,0,6.946,.07,'#6b6070')
}

// The curtain, shoji paper and reflected sky are different layers of one painted insert.
// Window casings, glazing bars, tracks and awnings stand proud of the wall.
function makeInserts(){
  function glazed(kind) {
    return paint(640,512,(ctx,w,h)=>{
      const warm=kind==='shoji'
      const grad=ctx.createLinearGradient(0,0,0,h)
      grad.addColorStop(0,warm?'#a8886d':'#768896')
      grad.addColorStop(.5,warm?'#f7dca4':'#a7bcb5')
      grad.addColorStop(1,warm?'#dec193':'#93a4a0')
      ctx.fillStyle=grad
      ctx.fillRect(0,0,w,h)
      if(kind==='curtain') {
        for(let j=0;j<2;j++){
          ctx.save()
          if(j){ctx.translate(w,0);ctx.scale(-1,1)}
          const width=j?236:182
          ctx.fillStyle=j?'#dfcfac':'#f3dfb8'
          ctx.beginPath()
          ctx.moveTo(0,0)
          ctx.lineTo(width,0)
          ctx.bezierCurveTo(width+2,97,width-18,295,width-47,h)
          ctx.lineTo(0,h)
          ctx.fill()
          ctx.clip()
          for(let i=0;i<6;i++){
            const x=i*47
            ctx.fillStyle='#78555721'
            ctx.beginPath()
            ctx.moveTo(x,0);ctx.lineTo(x+7,0);ctx.lineTo(x-12,h);ctx.lineTo(x-28,h);ctx.fill()
            ctx.fillStyle='#fff2c549'
            ctx.fillRect(x+9,0,9,h)
          }
          ctx.restore()
        }
      }
      if(!warm) {
        for(const [x,width] of [[210,12],[242,53],[595,26],[632,10]]){
          ctx.fillStyle='#f0fffc46'
          ctx.beginPath()
          ctx.moveTo(x,0);ctx.lineTo(x+width,0)
          ctx.lineTo(x+width-360,h);ctx.lineTo(x-360,h);ctx.fill()
        }
      }
      ctx.fillStyle='#3f40521f'
      ctx.fillRect(0,0,w,44)
      ctx.fillRect(0,0,26,h)
    })
  }
  return {curtain:glazed('curtain'),shoji:glazed('shoji'),glass:glazed('glass')}
}

function canopy(p,x,y,w,d) {
  const awning=group(p,x,y,0)
  awning.rotation.x=.214
  flat(awning,w,.083,d,0,0,d*.47,'#c3ac92')
  box(awning,w+.036,.05,d+.03,0,.049,d*.48,'#596879')
  flat(awning,w+.04,.032,.031,0,-.026,d*.97,'#f1debd')
  const count=Math.max(3,Math.round(w/.305))
  for(let i=0;i<=count;i++) flat(awning,.022,.023,d+.026,(i/count-.5)*w,.082,d*.48,'#778394')
  for(const sign of [-1,1]) {
    const x=sign*(w/2-.166)
    flat(awning,.065,.077,d*.79,x,-.077,d*.388,'#856857')
    rod(awning,[x,-.244,.012],[x,-.088,d*.65],.021,'#8c725f')
  }
}

function balconyRail(p,w,h,d,c) {
  const end=w/2-.035
  box(p,w,.041,.045,0,h,d,c)
  flat(p,w,.038,.044,0,.036,d,c)
  for(const s of [-1,1]){
    for(const y of [.038,h]) flat(p,.04,.037,d,s*end,y,d/2,c)
    flat(p,.043,h,.045,s*end,h/2,d,c)
  }
  const bars=Math.round((w-.07)/.139)
  for(let i=1;i<bars;i++) flat(p,.021,h,.021,end*(2*i/bars-1),h/2,d,c)
}

function flowerBox(p,w) {
  const rng=random(282)
  const len=w+.105
  box(p,len,.206,.265,0,-.087,.16,'#b47f57')
  flat(p,len+.035,.051,.282,0,-.01,.167,'#cd9665')
  flat(p,len-.04,.024,.224,0,.016,.164,'#665346')
  for(const s of [-1,1]){
    const x=s*(len*.5-.128)
    box(p,.042,.26,.035,x,-.092,.307,'#495956')
    flat(p,.046,.037,.326,x,-.213,.159,'#495956')
    rod(p,[x,-.215,.18],[x,-.355,0],.014,'#495956')
  }
  const leaves=['#516845','#7e984e','#9cac58','#527056','#638549']
  for(let i=0;i<34;i++){
    const x=(rng()-.5)*(len-.035), y=.04+rng()*.104, z=.11+rng()*.176
    const leaf=solid(p,new THREE.OctahedronGeometry(1),x,y,z,leaves[i%5],false)
    leaf.scale.set(.087,.116,.046)
    leaf.rotation.z=(rng()-.5)*2.6
    if(i%3===0){
      const flower=solid(p,new THREE.IcosahedronGeometry(.048),x,y+.091,z+.028,['#dc7378','#fff2c7','#f2ac90'][i/3%3],false)
      flower.scale.y=.81
    }
  }
}

// A second timber sash with a paper insert faces into the room. The interior
// mullions line up with the real glazing divisions on the outside.
function lining(p,w,h,n,inserts,door=false) {
  const g=face(p,0,0,-.148,Math.PI)
  panel(g,w-.044,h-.062,0,0,0,inserts.shoji)
  const oak='#ae825d', rail='#855f48'
  for(const side of [-1,1]){
    flat(g,.08,h+.103,.059,side*w/2,0,.004,rail)
    flat(g,w+.084,.068,.062,0,side*h/2,.008,rail)
    flat(g,.016,h-.061,.02,side*(w/2-.044),0,.021,'#d1aa7b')
  }
  for(let i=1;i<n;i++) flat(g,.047,h-.056,.031,w*(i/n-.5),0,.017,rail)
  const cols=door?8:Math.max(2,Math.round(w/n/.3))
  for(let i=0;i<n;i++) for(let j=1;j<cols;j++){
    flat(g,.015,h-.055,.021,w*((i+j/cols)/n-.5),0,.008,oak)
  }
  const rows=Math.round(h/(door?.483:.277))
  for(let i=1;i<rows;i++){
    flat(g,w-.074,.019,.024,0,h*(i/rows-.5),.01,oak)
  }
  if(door) {
    flat(g,w-.086,.342,.034,0,-h/2+.193,.021,wood)
    flat(g,w-.076,.041,.051,0,-h/2+.364,.025,rail)
    flat(g,.052,h-.055,.037,.288,0,.026,rail)
    flat(g,.024,.23,.022,.288,-.225,.047,'#c49d6d')
  } else {
    flat(g,w+.129,.036,.089,0,-h/2-.045,.014,'#bf936d')
  }
}

function sash(p,x,y,w,h,style,inserts) {
  const pane=group(p,x,y,0)
  const sliding=style.includes('slide'), bars=style.includes('bars'), woodwork=style.includes('wood')
  const trim=woodwork?wood:frame, width=sliding?.053:.041
  const image=style.includes('shoji')?inserts.shoji:(bars||style.includes('clear'))?inserts.glass:inserts.curtain
  box(pane,w,h,.035,0,0,-.128,dark,false)
  panel(pane,w-.022,h-.022,0,0,-.106,image)
  for(const s of [-1,1]){
    const frameX=s*(w/2-.003), frameY=s*(h/2-.002)
    box(pane,.085,h+.078,.17,frameX,0,-.027,trim)
    box(pane,w-.02,.071,.168,0,frameY,-.023,trim)
    flat(pane,.019,h-.05,.096,frameX-s*.051,0,-.039,zinc)
    flat(pane,w-.094,.02,.113,0,frameY-s*.043,-.047,zinc)
    flat(pane,.018,h-.042,.025,frameX-s*.021,0,.064,'#c4ab86')
  }
  const n=sliding?Math.max(2,Math.round(w/.82)):w>.83?2:1
  lining(pane,w,h,n,inserts)
  for(let i=1;i<n;i++){
    const xx=w*(i/n-.5)
    flat(pane,width+.029,h-.056,.082,xx,0,-.046,dark)
    flat(pane,width,h-.046,.109,xx,0,-.019,trim)
    flat(pane,.017,h-.046,.027,xx-.012,0,.049,zinc)
    if(sliding) flat(pane,.018,.19,.027,xx+.041,-.08,.028,'#c99e65')
  }
  if(style.includes('shoji')){
    for(let j=0;j<n;j++){
      for(const t of [1/3,2/3]) flat(pane,.016,h-.064,.028,w*((j+t)/n-.5),0,-.065,wood)
    }
    const count=Math.round(h/.298)
    for(let i=1;i<count;i++) flat(pane,w-.07,.019,.038,0,h*(i/count-.5),-.057,wood)
    flat(pane,w-.07,.056,.093,0,-h*.287,-.018,trim)
  }
  if(bars){
    const n=Math.round(w/.134)
    for(let j=1;j<n;j++) flat(pane,.026,h,.034,(j/n-.5)*w,0,.109,trim)
    for(const s of [-1,1]) flat(pane,w,.035,.081,0,s*(h/2-.085),.08,trim)
  }
  box(pane,w+.133,.046,.144,0,-h/2-.052,.031,woodwork?'#aa8568':'#ae9983')
  if(style.includes('hood')) canopy(pane,0,h/2+.145,w+.304,.418)
  else box(pane,w+.13,.044,.178,0,h/2+.053,.023,'#886f60')
  if(style.includes('flowers')) flowerBox(group(pane,0,-h*.5+.005,0),w)
  if(style.includes('rail')) balconyRail(group(pane,0,-h/2+.018,0),w+.128,.441,.202,'#606169')
}

function frontDoor(p,x,y,w,h,inserts) {
  const jamb=group(p,x,y,0)
  const d=group(jamb,0,0,0)
  d.name='Morishita slider'
  box(d,w,h,.121,0,0,-.066,walnut)
  lining(d,w,h,1,inserts,true)
  for(const s of [-1,1]){
    box(jamb,.094,h+.066,.155,s*w/2,0,.002,wood)
    flat(jamb,w+.16,.082,.139,0,s*h/2,.017,'#866150')
  }
  panel(d,w-.129,h-.286,0,.048,.006,inserts.shoji)
  for(let i=1;i<14;i++) flat(d,.036,h-.18,.045,(i/14-.5)*w,.009,.031,'#905e46')
  for(const y of [-h/2+.13,h/2-.091,h/2-.347]) flat(d,w-.051,.084,.072,0,y,.043,'#a17351')
  box(d,.078,h-.152,.062,-.288,0,.058,walnut)
  for(const y of [-.397,-.038]) rod(d,[-.288,y,.067],[-.288,y,.146],.022,'#736556')
  rod(d,[-.288,-.408,.146],[-.288,-.028,.146],.023,'#c8a174')
  box(d,.239,.072,.062,.193,-.26,.08,'#65594d')
  flat(d,.198,.013,.017,.193,-.256,.114,'#302e39')
  canopy(p,x,y+h/2+.16,1.453,.653)
  // Warm timber lantern beside the door jamb.
  const lamp=group(p,x-.636,y+.55,.129)
  flat(lamp,.11,.32,.156,0,0,-.069,walnut)
  box(lamp,.128,.245,.127,0,0,.051,'#ffe3aa')
  for(const t of [-1,1]){
    flat(lamp,.177,.043,.181,0,t*.144,.051,'#544946')
    for(const side of [-1,1]) flat(lamp,.014,.245,.014,t*.068,0,.051+side*.067,'#735645')
  }
  const token=paint(128,256,(c,w,h)=>{
    c.fillStyle='#4b615a'; c.fillRect(0,0,w,h)
    c.strokeStyle='#ece3c4'; c.lineWidth=3; c.strokeRect(8,8,w-16,h-16)
    label(c,'森',64,66,72,'#fff2cf',100,600)
    label(c,'下',64,171,72,'#fff2cf',100,600)
  })
  box(jamb,.119,.24,.049,.633,.102,.035,'#ad986e')
  panel(jamb,.109,.226,.633,.102,.061,token)
  box(jamb,.091,.149,.065,.634,-.141,.046,'#7b6f63')
  rod(jamb,[.634,-.158,.07],[.634,-.158,.091],.019,'#d5c7a9',10)
}

function entrySteps(p,x,bottom){
  box(p,1.456,bottom/2,.754,x,bottom/4,.377,'#b4a394')
  box(p,1.412,bottom/2,.46,x,bottom*.75,.23,'#cfbda6')
  for(let i=-1;i<=1;i++){
    for(const [top,depth] of [[bottom,.233],[bottom/2,.613]]) flat(p,.006,.008,top===bottom?.444:.25,x+i*.35,top,depth,'#978675')
  }
}

// True cut edges have timber end-grain and an inner reveal, so a withdrawn
// wall still reads as a thin, self-contained architectural part from above.
function casing(p,w,lo,hi){
  const h=hi-lo
  for(const end of [-1,1]){
    const capY=end===1?hi-.007:lo+.007
    flat(p,w,.014,.132,0,capY,-.076,'#aa7a57')
    flat(p,w,.014,.01,0,capY,-.005,wall)
    flat(p,w-.013,.014,.018,0,capY,-.151,'#815d48')
    flat(p,.022,h-.028,.141,end*(w/2-.011),(hi+lo)/2,-.07,'#af855f')
    // The walnut return starts inside the 22 mm outer casing. Its end
    // grain no longer shares the side wall's exposed corner plane.
    flat(p,.034,h-.036,.032,end*(w/2-.022-.017),(hi+lo)/2,-.143,walnut)
  }
  flat(p,w-.049,.083,.041,0,hi-.061,-.148,wood)
  flat(p,w-.059,.018,.048,0,hi-.112,-.147,'#c69d77')
}

function facade(p,w,openings,inserts,lo,hi) {
  casing(p,w,lo,hi)
  const xs=[-w/2+.022,w/2-.022,...openings.flatMap(([x,y,width])=>[x-width/2,x+width/2])]
  const stops=[...new Set(xs)].sort((a,b)=>a-b)
  for(let i=1;i<stops.length;i++){
    const x0=stops[i-1],x1=stops[i],cx=(x0+x1)/2
    if(x1-x0<.0001) continue
    const holes=openings.filter(([x,y,w])=>Math.abs(x-cx)<w/2)
      .map(([,y,,h])=>[y-h/2,y+h/2]).sort((a,b)=>a[0]-b[0])
    let bottom=lo+.014
    for(const [a,b] of [...holes,[hi-.014,hi-.014]]){
      if(a>bottom) flat(p,x1-x0,a-bottom,.133,cx,(a+bottom)*.5,-.0665,wall)
      bottom=b
    }
  }
  if(lo===split){
    flat(p,w,.052,.036,0,3.071,.011,'#d0bca3')
    flat(p,w,.093,.047,0,6.114,.012,'#b29880')
  }
  for(const [x,y,ww,hh,style] of openings){
    if(style==='entrance') frontDoor(p,x,y,ww,hh,inserts)
    else sash(p,x,y,ww,hh,style,inserts)
  }
}

function bothStoreys(lower,upper,w,openings,inserts){
  facade(lower,w,openings.filter(([,y])=>y<split),inserts,foundation,split)
  facade(upper,w,openings.filter(([,y])=>y>split),inserts,split,crown)
}

function condenser(p,x,y) {
  const ac=group(p,x,y,.216)
  box(ac,.864,.581,.342,0,0,0,'#e5d9bd')
  box(ac,.625,.543,.03,-.101,0,.177,'#b9b4a4')
  rod(ac,[-.102,0,.186],[-.102,0,.198],.237,'#666574',28)
  for(let i=0;i<4;i++){
    const rotor=group(ac,-.102,0,.207)
    rotor.rotation.z=i*Math.PI/2+.08
    flat(rotor,.081,.174,.019,.03,.119,0,'#938f90').rotation.z=-.287
  }
  rod(ac,[-.102,0,.206],[-.102,0,.235],.045,'#cec3ac',12)
  for(let i=-6;i<=6;i++){
    const len=2*Math.sqrt(.24**2-(i*.036)**2)
    flat(ac,len,.009,.011,-.102,i*.036,.236,'#ede5ce')
  }
  flat(ac,.156,.06,.021,.311,.225,.172,'#69828a')
  for(const s of [-1,1]){
    flat(ac,.093,.068,.433,s*.279,-.327,-.013,'#746865')
    if(y>.5) rod(ac,[s*.279,-.347,.147],[s*.279,-.57,-.206],.017,'#807166')
  }
}

function utility(p,upper,x) {
  const g=group(p,x,0,0)
  const top=group(upper,x,0,0)
  box(g,.358,.466,.167,0,1.653,.105,'#92877c')
  box(g,.311,.397,.152,0,1.671,.182,'#cec3a7')
  box(g,.231,.112,.035,0,1.729,.261,'#4d5b5c')
  flat(g,.153,.05,.012,0,1.734,.281,'#91aaa0')
  for(const r of [-.081,0,.081]){
    rod(g,[r,1.55,.258],[r,1.55,.281],.018,'#7a746f')
  }
  cyl(g,.033,1.486,-.066,.743,.088,'#b3a896',10)
  cyl(g,.027,split-1.8745,.024,(split+1.8745)/2,.086,'#ad9e8a',8,false)
  cyl(top,.027,6.0875-split,.024,(6.0875+split)/2,.086,'#ad9e8a',8,false)
  for(const y of [.24,1.114,2.326,3.438,4.746,5.646]){
    box(y<split?g:top,.097,.047,.126,y>2?.024:-.066,y,.061,'#806f66',false)
  }
  cord(g,[[.088,1.442,.111],[.097,1.245,.154],[.296,1.203,.145],[.323,1.337,.095],[.323,1.419,0]],.016,'#6d6061',12)
}

function laundry(p) {
  // A slim steel airing ledge with hand towels doubled over the drying pole.
  const g=group(p,.724,3.447,0)
  flat(g,3.448,.095,.534,0,0,.252,'#826e63')
  for(let i=0;i<5;i++) flat(g,3.466,.044,.091,0,.059,i*.1+.06,'#b49473')
  for(let i=-1;i<=1;i++){
    const x=i*1.456
    rod(g,[x,-.32,0],[x,-.033,.473],.031,'#726666')
    flat(g,.083,.067,.538,x,-.069,.24,'#736970')
  }
  balconyRail(group(g,0,.07,0),3.476,.91,.516,'#5c5d61')
  for(const t of [-1,1]){
    const x=t*1.595
    rod(g,[x,1.837,0],[x,1.837,.531],.021,'#888679')
    rod(g,[x,1.633,0],[x,1.837,.466],.016,'#726c65')
  }
  rod(g,[-1.74,1.866,.436],[1.74,1.866,.436],.021,'#d1cab5')
  for(const [x,w,h,col,ink] of [[-.83,.64,.967,'#e9ddbd','#d78b75'],[.003,.445,.698,'#96b4b8','#e6efe6'],[.74,.578,.81,'#eeeed8','#83a2a0']]){
    const cloth=group(g,x,1.88,.436)
    cloth.rotation.z=.011
    flat(cloth,w,h,.022,0,-h/2,.023,col)
    flat(cloth,w,h*.89,.022,0,-h*.445,-.026,col)
    flat(cloth,w,.028,.08,0,0,0,col)
    for(const d of [.043,.085]) flat(cloth,w,.017,.008,0,-h+d,.037,ink)
    for(const s of [-1,1]) box(cloth,.023,.072,.087,s*(w/2-.07),.018,0,'#9f785a',false)
  }
}

// At each storey break a pair of crimped collars finishes both ends. The
// short vertical lead-in keeps the tube's cut plane parallel to the floor.
function conduit(lower,upper,start,x,z,end,r,color){
  const joint=[x,split,z]
  cord(lower,[...start,[x,split-.074,z],joint],r,color,13)
  cord(upper,[joint,[x,split+.074,z],...end],r,color,13)
  for(const s of [-1,1]){
    cyl(s<0?lower:upper,r+.006,.029,x,split+s*.0145,z,'#a89884',10,false)
  }
}

export function buildHouse(parent){
  const p=group(parent,.025,0,-2.865)
  p.name='木漏れ日の家'
  const base=group(p),front=group(p),upper=group(p),upperFront=group(p),roof=group(p)
  base.name='一階・基礎と外壁'
  front.name='一階・玄関と前壁'
  upper.name='二階・外壁と物干し'
  upperFront.name='二階・前壁と花台'
  roof.name='切妻屋根'
  const entry=group(front,0,0,D/2), gallery=group(upperFront,0,0,D/2)
  const back=face(base,0,0,-D/2,Math.PI)
  const left=face(base,-W/2,0,0,-Math.PI/2)
  const right=face(base,W/2,0,0,Math.PI/2)
  const upperBack=face(upper,0,0,-D/2,Math.PI)
  const upperLeft=face(upper,-W/2,0,0,-Math.PI/2)
  const upperRight=face(upper,W/2,0,0,Math.PI/2)
  const inserts=makeInserts()
  box(base,W+.061,foundation,D+.061,0,foundation/2,0,'#b8aa9e')
  shade(base,W+1.68,D+1.822,0,0,0,.55)
  flat(roof,W-.152,.08,D-.152,0,6.118,0,'#867165')
  for(const sx of [-1,1]) for(const sz of [-1,1]){
    const low=sz>0?front:base,high=sz>0?upperFront:upper
    const x=sx*(W/2-.047),z=sz*(D/2-.047)
    flat(low,.133,split-foundation,.133,x,(split+foundation)/2,z,'#d5bfa2')
    flat(high,.133,crown-split,.133,x,(split+crown)/2,z,'#d5bfa2')
    flat(low,.153,.135,.153,x,.2695,z,'#a49888')
  }

  entrySteps(group(base,0,0,D/2),-3.39,.24)
  bothStoreys(entry,gallery,W,[
    [-3.39,1.37,1.011,2.26,'entrance'],
    [-1.143,1.442,2.026,2.218,'wood shoji slide'],
    [1.007,1.439,1.56,2.216,'wood slide'],
    [2.997,1.441,1.786,2.218,'wood shoji slide'],
    [-2.56,4.749,1.118,1.084,'wood flowers'],
    [.277,4.752,1.672,1.359,'slide hood'],
    [2.838,4.678,.777,.977,'bars']
  ],inserts)
  downpipes(entry,gallery)
  for(const x of [-1.328,1.951]){
    rod(gallery,[x,5.837,0],[x,5.837,.085],.084,'#a99b8f',12)
    rod(gallery,[x,5.837,.08],[x,5.837,.103],.064,'#8d8280',12)
    for(let j=-1;j<2;j++) flat(gallery,.116,.018,.022,x,5.837+j*.036,.11,cream)
  }

  bothStoreys(left,upperLeft,D-.266,[
    [.74,1.726,1.451,1.083,'wood bars hood'],
    [.455,4.623,2.035,1.512,'slide hood rail']
  ],inserts)
  utility(left,upperLeft,-1.453)
  condenser(left,-.643,.363)
  conduit(left,upperLeft,[[-1.041,.326,.084],[-1.214,.502,.089],[-1.222,.811,.079]],
    -1.225,.066,[[-1.182,4.618,.058],[-1.04,4.809,.029],[-.882,4.809,0]],.034,'#c7b69d')

  bothStoreys(right,upperRight,D-.266,[
    [-.636,1.62,1.681,1.342,'slide hood shoji wood'],
    [1.115,1.759,.747,.869,'bars'],
    [-.862,4.804,.856,1.139,'wood bars'],
    [.785,4.642,1.379,1.287,'slide hood']
  ],inserts)
  for(const end of [left,right]) {
    gable(face(roof,end.position.x,0,0,end.rotation.y))
    for(const x of [-1.247,1.247]){
      flat(end,.418,.106,.044,x,.108,.025,'#827e77')
      for(let i=0;i<3;i++) flat(end,.394,.012,.017,x,.075+i*.034,.05,'#bfb4a3')
    }
  }

  bothStoreys(back,upperBack,W,[
    [-1.97,1.711,1.83,1.038,'bars hood wood'],
    [.485,1.384,1.06,2.218,'shoji wood slide hood'],
    [2.661,1.677,1.8,1.243,'slide wood hood'],
    [-2.604,4.524,1.56,1.246,'shoji slide hood wood'],
    [.724,4.564,2.719,2.04,'slide'],
    [3.171,4.765,.794,1.047,'bars']
  ],inserts)
  box(back,1.219,.132,.609,.485,.066,.303,'#bfae99')
  box(back,1.181,.142,.359,.485,.203,.177,'#d6c5af')
  condenser(back,-3.464,1.626)
  conduit(back,upperBack,[[-3.081,1.588,.158],[-2.996,1.84,.115],[-3.032,2.624,.077]],
    -3.373,.073,[[-3.624,3.216,.073],[-3.648,4.044,.072],[-3.545,4.174,0]],.04,'#c6b699')
  downpipes(back,upperBack)
  laundry(upperBack)
  makeRoof(roof,random(355))
  return {base,front,upper,upperFront,roof}
}
