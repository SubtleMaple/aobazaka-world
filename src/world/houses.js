import {box,group,rod,cyl,cable,freeze,random,HALF,metal} from '../kit.js'
import {badge,board,practical} from './graphics.js'
import {wood,brass,beam} from './joinery.js'
import {lattice,ac,utilities,awning,levelTwo,pot,gable} from './shopkit.js'

const wall=['#c6b39b','#d0c5b4','#af9d84','#adbbaf','#9c8271','#d8c09e','#9d9fa2']
const stone=['#929089','#9d9c93','#989388','#828582','#9f9c8d','#9a968d']
const woodwork=['#624333','#443736','#82533d','#655342','#755740','#4a3c38']
const dyes=['#e8ddc3','#a6bdb9','#c47c67','#449192','#58779d','#65957d','#d3a676','#bdc0b5']
const black='#2d3234',green='#42624e',grey='#686962',trim='#5d5147'
const brown=wood('#704b31',true),cedar=wood('#895331')
const blue='#2d495d',umber='#83442c',iron=metal('#767e7a',.39,.54)
const orange=practical('#ffd58d',1.271),cool=practical('#e4faf9',.83)
const pane=['#243944','#393e49',practical('#ffd59e',.78),practical('#dfe5e3',.59),practical('#fac281',.901)]

function oneWindow(p,x,y,z,w,h,tint,guard=false,awning=false){
  const t=group(p,x,y,z)
  box(t,w,h,z+.053,0,0,(.033-z)*.5,black)
  for(const s of [-1,1]){
    box(t,w*.478,h-.064,.029,s*w*.25,0,.049,pane[tint])
    box(t,w+.046,.044,.103,0,s*h/2,.018,grey)
    box(t,.054,h-.018,.103,s*w/2,0,.025,iron)
    for(const i of [-1,1])box(t,w*.423,.019,.012,w*.25*s,.386*h*i,.067,'#94928b')
  }
  box(t,.057,h-.021,.109,0,0,.041,iron)
  if(guard){
    box(t,w+.148,.053,.357,0,-h*.5,.088,grey)
    box(t,w+.183,.061,.048,0,-h*.5+.657,.259,iron)
    for(let j=0;j<=Math.ceil(w/.177);j++)box(t,.021,.633,.021,(w+.081)*(j/Math.ceil(w/.177)-.5),-h*.5+.332,.259,black)
  }
  if(awning){
    box(t,w+.411,.061,.523,0,h*.5+.076,.143,trim).rotation.x=.113
    for(const s of [-1,1])rod(t,[s*(w*.5-.088),h*.5-.21,.022],[s*(w*.5-.088),h*.5+.048,.321],.012,iron,5)
  }
  return t
}
export function gardenWall(p,n,a,b,z,h=1.1,seed=880){
  const r=random(seed)
  const width=Math.abs(b-a),x=(a+b)/2
  const H=h-.092
  const heightCount=Math.round(H/.213),height=H/heightCount
  box(p,width+.024,.113,.218,x,h-.059,z,grey)
  box(p,width,H,.153,x,H/2,z,'#6f736e')
  const N=Math.ceil(width/.469),w=width/N
  for(let j=0;j<heightCount;j++)for(let k=0;k<N;k++){
    const u=x+width*((k+.5)/N-.5),y=height*(j+.5)
    const cleft=j===heightCount-2&&k%4===1
    box(p,w-.008,height-.009,.172,u,y,z,stone[Math.floor(r()*stone.length)])
    if(cleft){
      for(const s of [-1,1]){
        for(let i=-1;i<=1;i++)box(p,.053,height*.487,.012,u+i*.104,y,z+.089*s,black).rotation.z=.526
      }
    }
  }
  n?.block(x,z,width,.211,-.26,h+.04)
}
export function aerial(p,x,y,z,variant=0){
  const g=group(p,x,y,z)
  g.rotation.y=.453+variant*.735
  rod(g,[0,0,0],[0,2.31,0],.018,black,6)
  for(const s of [-1,1])rod(g,[0,.691,0],[.34*s,-.066,.339*s],.016,iron,6)
  box(g,1.28,.026,.022,0,2.146,0,iron)
  for(let i=0;i<8;i++)box(g,.017,.021,.632-i*.043,(i-3.5)*.162,2.151,0,iron)
  for(const s of [-1,1])rod(g,[0,1.629,0],[s*.608,1.837,0],.012,black,6)
  cable(g,[[.031,2.071,0],[.097,1.197,0],[-.068,.477,.024],[.642,-.293,.471]],.008,black,8)
}
export function lineDry(p,x,y,z,w,seed){
  const r=random(seed)
  const g=group(p,x,y,z)
  // Two braced hangers return to the lintel above the windows.
  for(const side of [-1,1]){
    const u=side*(w/2-.042)
    box(g,.077,.118,.079,u,.542,-z+.034,grey)
    rod(g,[u,.541,-z+.042],[u,.541,.014],.019,iron,6)
    rod(g,[u,.53,-z+.091],[u,.288,0],.014,grey,6)
    rod(g,[u,.551,0],[u,0,0],.017,iron,7)
    cyl(g,.035,.055,u,0,0,grey,10).rotation.z=HALF
  }
  rod(g,[-w/2,0,0],[w/2,0,0],.016,iron,6)
  const count=Math.max(2,Math.floor(w/.617))
  for(let i=0;i<count;i++){
    const hanger=group(g,w*((i+.5)/count-.5),0,0)
    hanger.rotation.y=(r()-.5)*.6
    const color=dyes[Math.floor(r()*dyes.length)],towel=i%3===1
    const span=towel?.514:.443,h=.514+r()*.271
    if(!towel){
      rod(hanger,[0,.018,0],[0,-.117,0],.009,grey,5)
      for(const s of [-1,1]){
        rod(hanger,[0,-.092,0],[s*.192,-.188,0],.01,grey,5)
        box(hanger,.168,.257,.067,s*.249,-.281,0,color).rotation.z=.54*s
      }
    }
    const start=towel?.033:-.153
    box(hanger,span,h,.053,0,start-h*.5,0,color)
    for(const v of [-.028,.028])box(hanger,span-.012,.031,.008,0,start-h+.049,v,i%2?'#eadcb4':trim)
    for(const u of [-1,1])box(hanger,.022,.072,.051,u*.164,.007,0,u<0?blue:umber)
  }
}
function address(p,x,y,z,surname,variant){
  const top=group(p,x,y,z)
  box(top,.342,1.481,.384,0,.728,0,stone[variant%stone.length])
  box(top,.395,.119,.417,0,1.526,0,grey)
  box(top,.384,.294,.171,0,1.013,.204,variant%3===1?green:umber)
  box(top,.282,.029,.021,0,1.087,.29,black)
  box(top,.093,.044,.021,-.06,.963,.299,'#edd28e')
  board(top,.255,.166,0,1.307,.193,badge(surname,'','#473930','#ffe5af',{ratio:1.61,mincho:true}),0,.228,false,black,.019)
  box(top,.201,.086,.221,0,1.616,0,orange)
  box(top,.247,.043,.27,0,1.673,0,black)
}
function frontSteps(p,n,w,d,x,m,style){
  box(p,1.857,.175,1.197,x,.0875,.612,stone[style%6])
  box(p,2.016,.094,.438,x,.042,1.319,grey)
  n.floor(x,.612,1.857,1.197,.175,'stone')
  n.floor(x,1.319,2.016,.438,.089,'stone')
  box(p,1.497,2.481,.099,x,1.359,.042,black)
  box(p,1.386,2.31,.074,x,1.357,.113,m)
  for(let j=0;j<9;j++){
    const a=x-.582+j*.147
    box(p,.012,2.108,.016,a,1.344,.155,trim)
  }
  for(const a of [x+.419,x+.518])box(p,.077,1.794,.047,a,1.416,.159,pane[style%5])
  for(const y of [1.012,1.333])box(p,.034,.041,.079,x-.566,y,.173,brass)
  box(p,.046,.374,.071,x-.566,1.171,.207,brass)
  box(p,.201,.363,.177,x-.947,1.556,.083,grey)
  box(p,.146,.141,.053,x-.947,1.603,.188,black)
  box(p,.091,.04,.051,x-.947,1.443,.194,iron)
  box(p,2.353,.097,1.193,x,2.67,.545,style%2?grey:trim)
  box(p,.411,.061,.181,x,2.594,.802,orange)
  for(const s of [-1,1])beam(p,[x+s*.871,2.213,0],[x+s*.871,2.644,.698],.053,.049,grey)
  n.cover(x,.569,2.334,1.141,2.694)
}

export function dwelling(ctx,info,seed=14){
  const [x,z,q,w=7.841,d=7.231,id=0,name='田中',type='tile',yard=2.623]=info
  const p=group(ctx.root,x,0,z);p.name='住居 ・ '+name;p.rotation.y=q*HALF
  const rand=random(826+seed*719+id)
  const n=ctx.nav.local([x,0,z,q],'住居')
  const one=type==='cabin',newer=type==='modern'
  const h=one?3.062:3.159+(seed%4)*.116
  const base=group(p,0,0,-d/2),m=wall[id%7]
  n.block(0,-d/2+.052,w,d+.261,-.31,h+(one?0:2.563),'住居')
  n.block(-w*.233,-d-.221,.972,.477)
  // A projecting plinth with a single seam replaces two overlapping skins.
  box(base,w+.046,.421,d+.047,0,.1835,0,grey)
  box(base,w,h-.394,d,0,(h+.394)/2,0,m)
  for(const u of [-1,1]){
    const X=(w/2-.047)*u
    box(p,.133,h-.024,.147,X,h/2,.056,newer?trim:brown)
    for(let j=0;j<3;j++)box(p,.151,.091,.163,X,.37+j*.81,.052,grey)
  }
  box(p,w+.072,.121,.093,0,.361,.043,stone[id%6])
  box(p,w+.131,.171,.157,0,h-.063,.033,newer?grey:cedar)
  if(!newer)for(let j=0;j<8;j++)box(p,w-.166,.081,.075,0,.412+j*.09,.028,woodwork[id%6])
  const sign=seed%3===0?1:-1,door=sign*w*.229
  const window=-sign*w*.206
  frontSteps(p,n,w,d,door,woodwork[id%6],id)
  if(newer)oneWindow(p,window,1.68,.076,w*.359,1.294,1+id%4,true,true)
  else{
    box(p,w*.379-.022,1.39,.101,window,1.713,.042,trim)
    lattice(p,w*.379,1.408,window,1.713,.098,1+id%4,id%3)
    awning(p,w*.418,.507,window,2.637,.223,{gutter:false,full:false})
    if(seed%2)for(const u of [-1,1]){
      const x=window+u*(w*.19+.231)
      box(p,.412,1.58,.16,x,1.697,.074,woodwork[id%6])
      for(let j=0;j<11;j++)box(p,.34,.081,.047,x,2.391-.136*j,.168,trim).rotation.x=-.258
    }
  }
  if(!one&&!newer)levelTwo(base,w,d,h,{wall:wall[(id+2)%7],variant:id%5,balcony:seed%3!==0})
  if(one)gable(base,w,d,0,h,0,{rise:1.289+.294*rand(),fill:m,color:id%3===0?'#4d5251':'#764c3e'})
  if(newer){
    box(base,w,2.826,d,0,h+1.413,0,wall[(id+2)%7])
    for(const side of [-1,1])oneWindow(p,side*w*.24,h+1.342,.052,w*.34,1.547,Math.floor(rand()*5))
    box(base,w+.442,.183,d+.524,0,h+2.896,0,'#585758')
    box(base,w+.197,.313,d+.143,0,h+3.119,0,wall[(id+3)%7])
    box(base,w+.282,.073,d+.2,0,h+3.294,0,grey)
    box(p,w-.228,.167,.883,0,h+.046,.397,grey)
    box(p,w-.237,.724,.176,0,h+.438,.788,wall[(id+5)%7])
    box(p,w-.18,.062,.213,0,h+.823,.789,grey)
    box(p,w-.181,.049,.054,0,h+1.11,.793,iron)
    for(let i=-4;i<=4;i++)box(p,.038,.324,.038,i*w*.11,h+.97,.792,iron)
  }
  utilities(base,w,d,h+(one?0:2.434),id,n)
  // Back of the shared utility model faces local -Z.
  box(p,1.237,.102,.391,w*.21,.051,-d-.18,stone[id%6])
  n.floor(w*.21,-d-.18,1.237,.391,.102,'stone')
  if(newer||!one&&seed%3!==0)lineDry(p,window,h+1.56,.478,2.371,seed*235)
  if(id%3===1||newer)aerial(base,door,h+(one?1.531:newer?3.25:4.19),0,seed%5)
  if(yard>1.671){
    const x0=-w/2,x1=w/2
    gardenWall(p,n,x0,door-.992,yard,.893+rand()*.508,seed)
    gardenWall(p,n,door+.992,x1,yard,1.062+rand()*.229,seed+269)
    const signX=door-sign*1.079
    address(p,signX,0,yard,name,id)
    n.block(signX,yard,.36,.711)
    if(yard>2.171){
      const [x,z]=n.at(window-.287*sign,yard-.979)
      ctx.land.disk(x,z,1.18,'moss')
      if(seed%2===0)ctx.garden.tree(x,z,3.79+rand()*1.666,id%5===1?'maple':'green')
      for(let i=0;i<6;i++){
        // Reserve a soil bed inside the masonry boundary. Keep the
        // foliage envelope clear of the wall even in shallow yards.
        const u=window-.53*sign+(rand()-.5)*1.314,depth=rand()
        const size=.419+rand()*.34
        const margin=.175+size*1.1
        const [a,b]=n.at(Math.min(w/2-margin,Math.max(-w/2+margin,u)),yard-margin-.38*depth)
        ctx.garden.shrub(a,b,size,.49+rand()*.798)
      }
      pot(p,door+sign*1.272,0,.749,.861,id)
    }
    const [a,b]=n.at(signX,yard+.1)
    ctx.lamp(a,1.58,b,'#ffcc87',.895,3.439)
  }else pot(p,window+.19,0,.566,.841,id)
  const [a,b]=n.at(door,.862)
  ctx.lamp(a,2.409,b,'#ffcf93',1.09,4.37,1.232)
  freeze(p)
  ctx.range(p,x,z,83)
  return p
}
export function mansion(ctx,{site,w=12,d=9,floors=3,name='コーポ緑',v=0,sub='AOBAZAKA    RESIDENCE'}){
  const [x,,z,q]=site,r=random(934+v)
  const p=group(ctx.root,x,0,z);p.name=name;p.rotation.y=q*HALF
  const n=ctx.nav.local(site,'集合住宅'),H=2.857,h=H*floors
  const m=wall[(v+5)%7],band=wall[v%7]
  n.block(0,-d/2,w,d+.151,-.293,h,'集合住宅')
  box(p,w,h,d,0,h/2,-d/2,m)
  box(p,w+.46,.22,d+.524,0,h,-d/2,grey)
  box(p,w+.218,.367,d+.184,0,h+.266,-d/2,band)
  box(p,w+.344,.079,d+.287,0,h+.488,-d/2,grey)
  box(p,3.427,1.431,2.778,w*.27,h+.934,-d*.71,band)
  aerial(p,w*.263,h+1.686,-d*.71,2)
  const units=Math.max(2,Math.floor(w/3.639))
  for(let j=0;j<floors;j++){
    const floor=.15+j*H
    if(j===0){
      box(p,w-.055,.119,1.156,0,.058,.56,grey)
      box(p,w-.036,.117,.879,0,.056,-d-.429,grey)
    }
    box(p,w+.143,.163,1.234,0,floor,.553,band)
    box(p,w+.103,.079,1.289,0,floor-.075,.554,grey)
    box(p,w+.16,.133,.973,0,floor,-d-.412,band)
    if(j>0){
      box(p,w+.021,.686,.13,0,floor+.387,1.121,band)
      box(p,w+.133,.066,.166,0,floor+.757,1.121,grey)
      box(p,w+.118,.039,.046,0,floor+1.019,1.122,black)
      for(let k=-8;k<=8;k++)box(p,.024,.302,.022,k*w*.061,floor+.877,1.124,black)
      for(const s of [-1,1]){
        box(p,.103,.826,1.14,s*(w*.5-.026),floor+.42,.578,band)
        box(p,.038,.036,1.179,s*(w*.5-.026),floor+1.032,.578,iron)
        for(const z of [.043,.545,1.108])box(p,.028,.251,.028,s*(w*.5-.026),floor+.914,z,iron)
        const rear=group(p,s*(w*.5-.057),floor,-d)
        box(rear,.059,.078,.895,0,1.037,-.414,iron)
        for(const z of [-.163,-.494,-.834])box(rear,.041,1.031,.04,0,.522,z,grey)
      }
    }
    for(let i=0;i<units;i++){
      const u=w*((i+.5)/units-.5)
      const win=group(p,u,floor,0)
      oneWindow(win,.178,1.212,.029,w/units*.606,1.836,Math.floor(r()*5))
      if(i<units-1)box(p,.142,H-.144,.639,u+w/(units*2),floor+H*.5,.309,band)
      if(i%2===0){
        ac(win,-w/units*.354,.0815+.3785*.871,.273,.871)
        if(j===0)n.block(u-w/units*.354,.275,.876,.472)
      }
      if(j>0&&r()>.43)lineDry(win,.239,1.819,.733,2.357,155+i+j*8)
      const back=group(p,u,floor,-d);back.rotation.y=Math.PI
      box(back,1.231,2.337,.137,.591,1.189,0,grey)
      box(back,1.097,2.231,.071,.591,1.177,.064,[blue,green,trim][v%3])
      box(back,.093,.049,.081,.211,1.142,.131,brass)
      box(back,.477,.132,.113,.587,2.448,.052,grey)
      box(back,.412,.097,.121,.587,2.448,.145,cool)
      oneWindow(back,-.725,1.662,.063,1.04,.67,r()<.65?0:2,false)
      if(j>0){
        box(back,w/units,.081,.061,0,1.037,.834,iron)
        for(let k=-5;k<6;k++)box(back,.028,1.031,.028,k*w/units/11,.522,.834,grey)
      }
    }
    for(const side of [-1,1]){
      const end=group(p,side*w*.5,floor,-d/2);end.rotation.y=side*HALF
      for(const offset of [-d*.245,d*.245]){
        oneWindow(end,offset,1.443,.051,1.517,1.112,Math.floor(r()*4),true)
        // The two guards project 33.4 cm beyond the end wall. Keep the
        // passage between the windows and both building corners open.
        if(j===0)n.block(side*(w*.5+.167),-d/2-side*offset,.334,1.7,1.01,1.725,'窓の手すり')
      }
      box(end,d+.063,.127,.152,0,2.629,0,band)
    }
  }
  for(const side of [-1,1]){
    const a=side*(w/2-.16)
    cyl(p,.073,h,a,h*.5,.175,grey,8)
    cyl(p,.056,h,a,h*.5,-d-.159,trim,8)
    for(let j=0;j<floors*2;j++)cyl(p,.093,.031,a,.686+j*H/2,.173,iron,8)
    box(p,.264,H-.154,.329,a,H*.5+.135,.935,band)
    n.block(a,.948,.321,.362)
  }
  n.floor(0,.553,w+.143,1.234,.2315,'stone')
  n.floor(0,-d-.412,w+.16,.973,.2165,'stone')
  n.cover(0,.544,w,1.12,H,.07,'eave')
  for(const s of [-1,1]){
    const a=-w*.207+s*.899
    box(p,.054,.378,.057,a,2.839,1.193,black)
    box(p,.059,.073,.278,a,2.967,1.094,black)
  }
  board(p,2.337,.574,-w*.207,2.586,1.263,badge(name,sub,'#4e4237','#e6c588',{ratio:4}),0,.214)
  for(const u of [-w*.288,w*.288]){
    const [a,b]=n.at(u,1.072);ctx.lamp(a,2.469,b,'#ffdda4',.889,4.331,1.219)
  }
  freeze(p)
  ctx.range(p,x,z,88)
}

