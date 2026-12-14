import {box,group,rod,lamp,freeze,M,random,paint} from '../../kit.js'
import {board,text,rectangle,arrow} from '../../world/graphics.js'
import {COAST} from '../../world/plan.js'
import {trackZ} from '../../districts/14-st-union-square/track.js'

const tunnel='#292f34',steel='#484e51',wall='#464849',black='#151922'
const aqua=lamp('#97edff',1.77),orange=lamp('#ffbe72',1.173)
// The running tunnel has a lower roof than the two platform halls. Terminate
// its opening with a steel lintel above the train's 3.74 m crown.
export function tunnelMouth(parent,side,ceiling){
  const x=side*13.728,base=4.17
  box(parent,.293,ceiling-base+.063,4.732,x,(base+ceiling+.063)/2,4.018,wall)
  for(const y of [base+.023,ceiling-.093]){
    box(parent,.394,.095,4.675,x,y,4.024,steel)
    for(let i=0;i<9;i++)box(parent,.035,.05,.054,x-side*.201,y,1.99+.501*i,black)
  }
  for(const z of [1.959,3.147,4.341,5.56,6.124])
    box(parent,.092,ceiling-base-.151,.083,x-side*.164,(base+ceiling-.066)/2,z,steel)
}
function liner(){
  const r=random(791),p=group({add(){}})
  const w=10
  // An asymmetric cable chamber on the back side of the running rail is
  // readable through both sides of the car when the train leaves the stop.
  for(const s of [-1,1]){
    const z=s===-1?1.758:6.32
    box(p,w+.004,5.081,.199,0,2.06,z,wall)
    for(let i=-2;i<2;i++){
      const x=i*2.5+1.25
      box(p,2.421,4.661,.038,x,2.011,z-.114*s,i%2?'#62655d':'#5b5b52')
      box(p,.131,4.873,.163,x-1.25,2.012,z-.178*s,steel)
      box(p,.16,.832,.219,x-1.25,3.833,z-.181*s,black)
    }
    for(const y of [.531,.693,1.09,1.157,1.291,3.704,3.855]){
      box(p,w+.013,.059,.078,0,y,z-.254*s,M.rubber)
      box(p,w,.024,.031,0,y+.029,z-.29*s,steel)
    }
    for(let i=0;i<5;i++){
      const x=i*2-4.86
      box(p,.058,1.56,.057,x,.98,z-.151*s,M.iron)
      for(let j=0;j<4;j++)box(p,.074,.034,.25,x,.37+j*.381,z-.169*s,M.steel)
    }
    const tint=s<0?aqua:orange
    box(p,1.117,.214,.133,0,2.781,z-.213*s,black)
    box(p,.917,.106,.056,0,2.79,z-.279*s,tint)
    for(const a of [-.36,0,.36])box(p,.017,.154,.112,a,2.784,z-.257*s,steel)
    box(p,.457,.54,.19,.534,1.913,z-.205*s,'#373e4b')
    for(let k=0;k<5;k++)box(p,.353,.019,.017,.532,1.978+k*.042,z-.314*s,steel)
    box(p,.049,.036,.033,.384,1.721,z-.314*s,tint)
    box(p,w,.142,.077,0,-.071,trackZ+s*.72,M.steel)
  }
  box(p,w+.014,.21,4.701,0,4.487,4.029,tunnel)
  box(p,w+.014,.326,4.701,0,-.474,4.029,black)
  for(let i=0;i<4;i++)box(p,.148,.136,4.317,i*2.5-5,4.271,4.029,steel)
  for(let i=0;i<16;i++){
    const x=i*.625-4.71
    box(p,.22+r()*.01,.176,2.51,x,-.223,trackZ,tunnel)
  }
  freeze(p)
  return p
}
function refuge(p,i){
  const face=paint(384,168,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#1c5558');rectangle(c,4,4,w-8,6,'#faf8dc')
    text(c,'Q '+String(i*10).padStart(3,'0'),193,58,77,'#f7e8b5',340)
    const forward=i>=11
    arrow(c,forward?326:62,127,forward?0:Math.PI,'#f7e8b5',67)
    text(c,forward?'水ノ宮':'青葉坂',185,130,49,'#ffffff',160)
  })
  board(p,.975,.428,-2.321,2.456,6.094,face,Math.PI,.546,false,black,.036)
  box(p,.296,.783,.189,-1.373,1.95,6.066,'#a44129')
  for(const y of [1.84,2.11])box(p,.143,.055,.042,-1.37,y,5.962,'#d6c6b1')
  box(p,.065,.046,.054,-1.37,2.274,5.956,lamp('#ff3314',1.874))
  rod(p,[-1.372,2.31,6.021],[-1.374,3.71,6.039],.029,M.iron,6)
}

export function bore(ctx){
  const parts=[],repeat=liner()
  for(let i=2;i<=20;i++){
    const x=i*10
    const p=group(ctx.subway,x,-8.4,33)
    // End the last lining behind the portal instead of projecting 80 cm
    // into the platform and through its tactile strip.
    if(i===20){
      p.scale.x=(COAST-13.79-(x-5))/10
      p.position.x=x-5+5*p.scale.x
    }
    p.name='青葉線 ・ 構内 '+i
    p.add(repeat.clone())
    if(i%3===0)refuge(p,i)
    parts.push([x,p])
  }
  const collar=group(ctx.subway,0,-8.4,33)
  // Fit slabs between the inner wall faces so the exposed portal ends never overlap.
  const near=1.758+.193/2,far=6.32-.193/2
  for(const [x,w] of [[14.397,1.206],[COAST+24.27,20.952]]){
    for(const z of [1.758,6.32])box(collar,w,5.16,.193,x,2.04,z,wall)
    for(const y of [-.47,4.478])box(collar,w,.287,far-near,x,y,(near+far)/2,steel)
    for(const z of [trackZ-.72,trackZ+.72])box(collar,w,.142,.077,x,-.071,z,M.steel)
    for(let d=.298;d<w;d+=.625)box(collar,.22,.19,2.51,x-w/2+d,-.233,trackZ,tunnel)
  }
  box(collar,.307,5.275,4.913,COAST+34.373,1.911,4.07,black)
  for(const sign of [-1,1]){
    const x=COAST+19.672
    box(collar,.437,1.039,.281,x,.441,trackZ+sign*.72,steel)
    box(collar,.096,.248,.252,x-.241,.779,trackZ+sign*.72,lamp('#e7331f',1.225))
  }
  freeze(collar)
  const distant=group(ctx.subway,0,-8.4,33)
  for(const s of [-1,1])box(distant,.24,5.19,4.446,s*42,2.002,4.02,'#0b1114')
  freeze(distant)
  ctx.update.push((t,dt,{x,y,z})=>{
    const visible=y< -3.036&&z>19
    for(const [k,p] of parts)p.visible=visible&&Math.abs(k-x)<54
    collar.visible=distant.visible=visible
    distant.position.x=x
  })
}

