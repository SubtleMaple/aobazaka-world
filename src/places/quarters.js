import {dwelling,mansion} from '../world/houses.js'
import {box,cyl,group,freeze,HALF,random} from '../kit.js'
import {awning,pot,wallAC} from '../world/shopkit.js'
import {badge,board,practical} from '../world/graphics.js'

const homes=[
  [-47.136,-23.44,0,7.133,7.51,4,'小 林','tile',2.537],
  [-38.186,-23.32,0,7.691,7.614,0,'中 島','modern',2.353],
  [-9.213,-40.752,2,6.743,6.227,2,'森 田','cabin',2.068],
  [68.956,2.681,0,7.224,5.389,4,'瀬 川','tile',2.41],
  [-54.141,41.023,2,7.257,7.248,1,'新 井','tile',2.682],
  [-45.869,41.529,2,7.21,7.314,6,'太 田','modern',2.989],
  [-37.379,40.948,2,7.154,6.59,2,'村 上','tile',2.473],
  [-61.273,46.559,1,7.709,6.387,3,'三 浦','cabin',1.269],
  [64.716,40.636,2,8.273,6.709,5,'横 山','tile',2.912],
  [55.247,40.636,2,7.566,6.872,6,'小野寺','cabin',2.919]
]
const apartments=[
  {site:[-58.998,0,16.673,2],w:10.822,d:9.903,floors:3,name:'みどり荘',v:2},
  {site:[-60.639,0,34.471,1],w:11.181,d:7.013,floors:2,name:'西町ハイツ',v:4},
  {site:[25.405,0,26.708,2],w:11.994,d:5.308,floors:3,name:'コーポ青葉',v:1}
]
function dogrun(ctx){
  const p=group(ctx.root),n=ctx.nav
  p.name='山手 ・ 竹垣'
  const rand=random(891)
  const green=['#798145','#8b924b','#737f42']
  for(const [x,z,len] of [[-50.823,-35.984,7.611],[-15.373,-38.511,8.273],[-33.371,-34.819,7.822]]){
    for(let i=0;i<Math.ceil(len/.115);i++){
      const a=z+len/2-i*.115
      cyl(p,.054,1.129+rand()*.06,x,.54,a,green[i%3],6)
    }
    for(let u=-.3;u<len;u+=1.41)box(p,.172,1.381,.135,x,.676,z-len/2+u,'#5a4334')
    for(const h of [.311,.874])box(p,.147,.057,len,x,h,z,'#765437')
    n.block(x,z,.214,len,-.26,1.42,'竹垣')
    for(let j=0;j<6;j++)ctx.garden.tuft(x+.231,z+len*(.5-rand()),.347,.281)
  }
  freeze(p)
}
function rearDetails(ctx){
  // The original convenience-store skyline was designed to be seen from
  // only one corner. Its former blind sides now meet the river walk.
  const p=group(ctx.root)
  p.name='川沿いの裏口'
  const lamp=practical('#f5dc99',.788)
  for(const [x,z,w,h] of [[30.15,-.99,8.71,2],[31.51,-11.73,10.493,4],[31.30,-24.68,10.473,2]]){
    const g=group(p,x,0,z);g.rotation.y=HALF
    const U=-w*.203
    box(g,1.21,2.336,.153,U,1.173,.055,'#3a4449')
    box(g,1.107,2.187,.068,U,1.172,.15,'#767f7e')
    box(g,.786,.615,.044,U,1.737,.191,'#404a57')
    for(let i=-2;i<=2;i++)box(g,.039,.614,.044,U+i*.146,1.737,.231,'#898c85')
    box(g,.103,.074,.057,U+.381,1.081,.205,'#b9b9b4')
    box(g,1.371,.136,.574,U,.068,.248,'#838489')
    ctx.nav.floor(x+.231,z-U,.581,1.414,.136,'stone')
    awning(g,1.73,.717,U,2.478,.332,{gutter:false,rafters:false})
    box(g,.395,.119,.203,U,2.409,.298,'#494c52')
    box(g,.34,.061,.164,U,2.331,.298,lamp)
    ctx.lamp(x+.236,2.322,z-U,'#f5d790',.897,3.583)
    for(let i=0;i<h;i++){
      const y=1.518+i*2.876
      for(const x of (i===0?[w*.219]:[U,w*.219])){
        const m=group(g,x,y,0)
        box(m,2.141,1.143,.164,0,0,.062,'#585960')
        box(m,2.057,1.047,.039,0,0,.148,(i+Math.round(z))%3!==0?'#34404f':lamp)
        for(let j=-2;j<=2;j++)box(m,.038,1.083,.041,j*.509,0,.166,'#6c6c6f')
        box(m,2.434,.071,.389,0,.592,.176,'#494c52')
        if(i<3)wallAC(m,1.567,-.441,.277,.756)
      }
    }
    for(const j of [-1,1]){
      const t=j*(w/2-.239)
      cyl(g,.066,h*2.757,t,h*1.375,.143,'#695952',8)
      for(let i=0;i<2*h;i++){
        const y=.537+i*1.323
        cyl(g,.081,.055,t,y,.143,'#828785',8)
        box(g,.061,.046,.155,t,y,.069,'#695952')
      }
    }
    board(g,.29,.59,-w*.392,1.961,.044,badge('青葉坂','','#244f55','#fff9e2',{vertical:true,ratio:.465}),0,.133)
    ctx.nav.block(x+.305,z-(w*.219+1.567),.433,.814,-.034,1.573,'室外機')
    pot(g,U-1.04,0,.396,.581,2)
  }
  freeze(p)
  ctx.range(p,31,-11,51)
}
export function quarters(ctx){
  for(let i=0;i<homes.length;i++)dwelling(ctx,homes[i],13+i)
  for(const building of apartments)mansion(ctx,building)
  ctx.land.rect(-66,-31,39,50,'paver')
  ctx.land.rect(-69,-33,14.11,32.413,'paver')
  ctx.land.rect(49.681,72.158,37.841,49.919,'paver')
  ctx.land.rect(-51.031,-33.353,-31.681,-20.287,'paver')
  dogrun(ctx)
  rearDetails(ctx)
}

