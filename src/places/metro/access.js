import {box,group,cyl,panel,rod,glow,freeze,metal,lamp,M,paint,HALF} from '../../kit.js'
import {clamp} from '../../world/plan.js'
import {badge,board,glass,travelPrint,text,rectangle,circle} from '../../world/graphics.js'
import {sign,ceilingSign,tube} from './art.js'
import {brickwork} from '../../districts/14-st-union-square/station.js'

const out1=[4.72,0,16.20,0],out2=[27.90,0,22.25,-1]
const datum=-3.13
const dark='#213237',zinc=metal('#93a5a9',.44,.42),brass=metal('#daba70',.37,.55)
const green='#2f605c'
let glaze
function set(parent,site){
  const [x,y,z,q]=site
  const p=group(parent,x,y,z);p.rotation.y=q*HALF
  return p
}
function tiled(){
  return glaze??=brickwork()
}

function nosing(p,z,y,w){
  // The nosing projects 4 mm beyond the zinc riser; their vertical
  // faces must not share a plane, especially looking back up the stairs.
  box(p,w,.026,.126,0,y-.011,z+.065,M.steel)
  for(let i=0;i<3;i++)box(p,w-.04,.007,.014,0,y+.004,z+.049+i*.03,M.rubber)
  box(p,w,.005,.029,0,y+.005,z+.018,M.yellow)
}
export function tactile(p,x,y,z,w,ry=0){
  const a=group(p,x,y+.005,z);a.rotation.y=ry
  const n=Math.max(1,Math.floor(w/.3))
  for(let i=0;i<n;i++){
    const cx=.3*(i-(n-1)*.5)
    box(a,.295,.014,.294,cx,0,0,'#e5a330')
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)cyl(a,.014,.009,cx+j*.055,.01,k*.055,'#ffd064',6)
  }
}
// z grows downhill. The walking surface is a continuous incline through
// the treads so a normal gait does not jump eighteen times per flight.
export function flight(p,n,start,count,h,run,drop,width=2.34){
  const len=count*run,rise=drop/count
  for(let j=0;j<count;j++){
    const z=start+j*run,top=h-j*rise
    box(p,width,.19,run,0,top-.095,z+run/2,M.floor)
    box(p,width-.02,rise,.016,0,top-rise/2,z+run-.007,zinc)
    nosing(p,z+run-.123,top,width-.05)
  }
  n.floor(0,start+len/2,width,len+.003,(_,v)=>h-drop*clamp((v-start)/len),'stair',rise)
  for(const s of [-1,1]){
    const x=s*(width/2-.154)
    for(const height of [.73,.97]){
      rod(p,[x,h+height,start],[x,h+height-drop,start+len],.029,M.chrome,12)
      for(let j=0;j<=count;j+=3){
        const y=h-j*rise+height,z=start+j*run
        rod(p,[x,y,z],[x,y-.084,z],.016,M.iron)
        rod(p,[x,y-.084,z],[s*(width*.5),y-.084,z],.015,M.steel)
      }
    }
    const string=box(p,.065,.291,Math.hypot(len,drop),s*(width*.5-.031),h-drop/2+.119,start+len/2,M.iron)
    string.rotation.x=Math.atan2(drop,len)
  }
}
export function landing(p,n,z0,z1,y,w=2.34,finish=0){
  const l=z1-z0,z=(z0+z1)/2
  n.floor(0,z,w,l+.006,y,'tile')
  y+=finish
  box(p,w,.15,l,0,y-.075,z,M.floor)
  const m=Math.ceil(l/.62)
  for(let i=1;i<m;i++)box(p,w,.002,.009,0,y,z0+i*l/m,'#626466')
  for(const s of [-1,1])box(p,.008,.002,l,s*w/6,y,z,'#626466')
}
export function sides(p,n,z0,z1,bottom,top,width=2.34){
  const len=z1-z0,cy=(bottom+top)/2,cz=(z0+z1)/2,h=top-bottom
  for(const s of [-1,1]){
    box(p,.176,h,len+.001,s*(width/2+.088),cy,cz,tiled())
    n.block(s*(width/2+.08),cz,.294,len,bottom,top)
    for(let j=0;j<=len;j++)box(p,.012,h,.016,s*(width*.5-.001),cy,z0+j,'#bdb6a3')
  }
}
export function baseRoof(p,z0,z1,y,width=2.34){
  const d=z1-z0,z=(z1+z0)/2
  box(p,width+.25,.13,d,0,y+.065,z,'#949590')
  for(const s of [-1,1])for(let i=0;i<2;i++)box(p,.044,.093,d,s*(width*.5-.15-.106*i),y-.045,z,M.iron)
  for(let k=0;k<d;k+=1.3)box(p,width,.051,.054,0,y-.022,z0+k,M.steel)
}
function edge(p,n,x0,x1,z,y0,y1){
  box(p,x1-x0,y1-y0,.18,(x0+x1)/2,(y0+y1)/2,z,tiled())
  n.block((x0+x1)/2,z,x1-x0,.18,y0,y1)
}

export function upperWells(ctx,sites=[out1,out2],continues=false){
  for(const [i,site] of sites.entries()){
    const p=set(ctx.subway,site),n=ctx.nav.local(site,'駅階段 A'+(i+1))
    const len=7.08
    // The street ends at the first tread. Keep the far edge tucked under
    // the rear wall and bridge the butt joint with a narrow metal threshold.
    n.hole(0,(len-.006)/2,2.48,len-.006)
    box(p,2.342,.017,.056,0,-.004,0,zinc)
    n.cover(0,len/2,2.78,len+.35,3.39,-3.7,'entrance')
    flight(p,n,0,9,0,.31,1.565)
    landing(p,n,2.79,4.29,-1.565)
    flight(p,n,4.29,9,-1.565,.31,1.565)
    tactile(p,0,-1.565,3.54,2.04)
    sides(p,n,0,len,-3.46,.001)
    // Close the joint between the street slab and the corridor soffit.
    box(p,2.46,.321,.19,0,-.123,len+.055,green)
    for(const side of [-1,1]){
      const x=side*1.016
      for(const h of [.73,.97]){
        rod(p,[x,h-1.565,2.79],[x,h-1.565,4.29],.029,M.chrome,12)
        rod(p,[x,h,-.384],[x,h,0],.029,M.chrome,12)
        rod(p,[x,h,-.378],[x,h-.161,-.378],.029,M.chrome,12)
        if(continues)continue
        rod(p,[x,h-3.13,len],[x,h-3.13,len+.314],.029,M.chrome,12)
        rod(p,[x,h-3.13,len+.314],[x,h-3.34,len+.314],.029,M.chrome,12)
      }
      for(let j=0;j<5;j++){
        const t=j*.36+.17
        box(p,.018,.11,.27,side*1.164,-.98,5.29+t,M.black)
        box(p,.028,.065,.24,side*1.146,-.98,5.29+t,lamp('#ffe994',1.6))
      }
    }
    freeze(p)
  }
}

export function streetPortal(ctx,site,id,port=false){
  const green=port?'#28637b':'#2f605c'
  const p=set(ctx.root,site),n=ctx.nav.local(site,'駅出入口 '+id)
  const main=id==='A1'
  const glazing=glass('#aac8d4',.37)
  n.cover(0,3.3,3.09,8.59,3.65,-.5,'entrance')
  n.cover(0,-.625,3.72,.99,3.45)
  const title=port?sign('水ノ宮駅','Mizunomiya Sta.  /  B1','Q15'):sign('青葉坂駅','Aobazaka Sta.   /   青葉線   '+id)
  const go=sign('地下鉄 のりば','Subway  •  Aoba Line','Q',Math.PI/2)
  const leave=port?sign('海岸通り・灯台','Seafront  /  Lighthouse','B1',-HALF):sign(main?'駅前広場・緑町':'川沿い・八幡社',main?'Station Square  /  Midoricho':'Riverside  /  Hachiman',id,-Math.PI/2)
  // Fine mullions and wired safety-glass side screens are set into a tiled parapet.
  for(const s of [-1,1]){
    box(p,.28,.862,7.63,s*1.31,.431,3.485,tiled())
    box(p,.312,.098,7.74,s*1.31,.892,3.485,green)
    box(p,.318,.16,7.71,s*1.31,.082,3.485,dark)
    for(let i=0;i<=5;i++){
      const z=-.269+i*1.49
      box(p,.129,3.391,.128,s*1.31,1.696,z,green)
      box(p,.155,.199,.149,s*1.31,1.025,z,zinc)
      if(i===5)continue
      box(p,.023,2.224,1.374,s*1.31,2.015,z+.746,glazing)
      for(const h of [1.19,2.761])box(p,.05,.052,1.391,s*1.31,h,z+.745,green)
      for(let j=0;j<7;j++)box(p,.037,.011,1.35,s*1.31,1.37+j*.032,z+.746,'#d9eddf')
    }
    for(let j=0;j<14;j++)box(p,.31,.12,.028,s*1.31,.227,-.28+j*.547,'#857f75')
    box(p,.176,.184,7.98,s*1.31,3.157,3.45,green)
    board(p,2.46,.468,1.457*s,2.481,1.143,title,s*HALF,1.05,false,green)
    for(const y of [2.32,2.64])box(p,.066,.054,3,1.388*s,y,1.221,zinc)
    n.block(s*1.31,3.49,.305,7.7,-.11,3.78)
    box(p,.256,3.749,.253,s*1.495,1.875,-.533,green)
    for(const y of [.13,1.04,2.47,3.48])box(p,.298,.086,.289,s*1.495,y,-.533,brass)
    box(p,.339,.336,.34,s*1.495,.168,-.533,M.iron)
    board(p,.235,.465,s*1.495,1.789,-.675,badge(id,'EXIT','#ffce26','#152638',{ratio:.55}),Math.PI,.51,false,dark,.037)
    n.block(s*1.48,-.536,.342,.342,-.07,3.8)
  }
  box(p,2.85,3.44,.227,0,1.718,7.206,tiled())
  n.block(0,7.206,2.91,.232,-.183,3.44)
  board(p,2.06,.412,0,.738,7.076,go,Math.PI,.5)
  board(p,1.024,1.527,0,1.942,7.049,travelPrint(main?1:0),Math.PI,.12)
  box(p,3.76,.193,8.68,0,3.415,3.193,green,.032)
  box(p,3.84,.101,8.73,0,3.578,3.193,zinc,.019)
  for(let i=-8;i<=8;i++)box(p,.034,.048,8.6,i*.223,3.639,3.193,green)
  for(let k=0;k<=5;k++){
    box(p,2.775,.141,.092,0,3.192,-.512+1.49*k,green)
    if(k<5)tube(p,0,3.193,.111+k*1.49,1.522,0,.13)
  }
  // The outside fascia spans the pillars. Inside, fit the whole exit
  // pictogram and arrow between the narrower mullions of the stairwell.
  board(p,3.228,.646,0,2.861,-.881,title,Math.PI,1.28,false,green,.21)
  panel(p,2.276,.452,0,2.861,-.771,leave,0,0,.86)
  for(const x of [-1.165,1.165])box(p,.076,.5,.091,x,3.302,-.882,dark)
  glow(p,0,2.863,-1.01,3.15,'#f7efce',.13)
  const [lx,lz]=n.at(0,-.51)
  ctx.lamp(lx,2.635,lz,'#f9e5b3',3,5.61)
  const [ax,az]=n.at(0,3.47)
  ctx.lamp(ax,2.15,az,'#a5e6ff',2.7,5.6)
  tactile(p,0,0,-.631,2.33)
  // A square beacon above the parapet, readable from the alley.
  const post=group(p,1.49,0,-.55)
  cyl(post,.061,1.2,0,4.15,0,M.steel)
  box(post,.981,1.106,.981,0,4.821,0,green,.027)
  const disc=paint(384,384,c=>{
    rectangle(c,0,0,384,384,'#193443')
    circle(c,192,192,174,'#ffd140');circle(c,192,192,131,'#193443')
    text(c,'Q',192,147,137,'#fbf5e6',207)
    text(c,port?'15':'14',192,258,93,'#fbf5e6',207)
  })
  for(let i=0;i<4;i++){
    const face=group(post);face.rotation.y=i*HALF
    panel(face,.961,.961,0,4.842,.494,disc,0,0,1.25)
  }
  box(post,1.037,.077,1.037,0,5.39,0,zinc)
  freeze(p)
}

function passageA(ctx){
  // Walk south from the plaza to the top landing of the original switchback.
  const site=[4.72,datum,23.28,0],p=set(ctx.subway,site),n=ctx.nav.local(site,'A1 改札連絡口')
  // The original station's return wall comes right up to landing height.
  // Run the tile finish above it and stop the corridor at the existing bay.
  landing(p,n,0,4.56,0,2.34,.006)
  landing(p,n,4.56,5.683,0,2.34,.006)
  sides(p,n,0,3.35,-.3,2.92,2.328)
  n.block(1.26,4.58,.18,2.52,-.35,3)
  edge(p,n,-1.17,1.22,5.771,0,2.91)
  baseRoof(p,0,3.32,2.87)
  for(const s of [-1,1]){
    box(p,.044,.171,3.35,s*1.164,.088,1.675,M.iron)
    box(p,.044,.106,3.35,s*1.164,1.249,1.675,green)
    board(p,.963,1.35,s*1.123,1.37,1.91,travelPrint(s===1?0:1),-s*HALF,.13,false,green,.051)
  }
  board(p,1.971,.39,-.025,1.59,5.638,sign('のりば','Platform  1  •  Mizunomiya','Q',0),Math.PI,.415)
  ceilingSign(p,0,2.33,.94,Math.PI,1.94,sign('地下鉄  青葉線','Subway  /  Aoba Line'),sign('駅前広場','Station Square','A1',-HALF),.48)
  tactile(p,0,.006,.62,1.99)
  tube(p,0,2.696,2.29,1.42,0,.18)
  freeze(p)
}

function passageB(ctx){
  // A second stair reaches the ticket machines through the former rear cut.
  const site=[11.79,-4.98,23.40,0],p=set(ctx.subway,site),n=ctx.nav.local(site,'A2 券売機')
  landing(p,n,-2.30,0,0,2.3)
  // The last tread must begin before the fare hall's low steel header
  // (3.275 m from this landing). This leaves 2.13 m of clear headroom.
  flight(p,n,0,13,0,.272,2.28,2.28)
  sides(p,n,0,3.19,-2.58,2.93,2.28)
  baseRoof(p,-2.32,3.04,2.83,2.3)
  box(p,2.42,2.59,.278,0,1.623,3.081,tiled())
  edge(p,n,-1.22,1.19,-2.39,-.2,2.97)
  box(p,.185,3.25,2.33,-1.24,1.373,-1.149,tiled())
  n.block(-1.24,-1.149,.19,2.33,-.23,3.01)
  for(const z of [.31,2.301])tube(p,0,2.66,z,1.51,0,.175)
  board(p,1.86,.386,0,1.46,-2.256,sign('川沿い・八幡社','Riverside  /  Hachiman','A2',0),0,.49)
  board(p,1.02,1.435,-1.123,1.47,-1.177,travelPrint(3),HALF,.14,false,dark,.056)
  tactile(p,0,0,-.26,1.93)
  freeze(p)
  const mid=[20.82,datum,22.25,-1],b=set(ctx.subway,mid),m=ctx.nav.local(mid,'A2 連絡通路')
  landing(b,m,0,4.72,0)
  flight(b,m,4.72,10,0,.316,1.85)
  sides(b,m,0,7.88,-2.23,2.94,2.3)
  baseRoof(b,0,7.88,2.86,2.3)
  // The two passages meet at right angles with different ceiling heights.
  // Carry the tiled return down to the lower soffit, not across the stairs.
  const soffit=site[1]+2.83-datum
  box(b,2.46,2.94-soffit,.182,0,(2.94+soffit)/2,7.88,tiled())
  box(b,2.336,.095,.226,0,soffit+.036,7.88,M.iron)
  for(const h of [soffit+.217,2.61])box(b,2.307,.069,.039,0,h,7.775,green)
  for(const z of [1.61,3.673,5.464,7.392])tube(b,0,2.66,z,1.51,0,.205)
  for(const s of [-1,1]){
    box(b,.029,.14,4.71,s*1.143,.126,2.36,M.black)
    box(b,.031,.083,4.71,s*1.143,1.144,2.36,green)
    for(let j=0;j<3;j++)board(b,.859,1.242,s*1.105,1.48,1.16+j*1.185,travelPrint((j+(s===1?1:0))%4),-s*HALF,.11,false,M.steel,.057)
  }
  ceilingSign(b,0,2.341,.664,0,1.947,sign('川沿い・八幡社','Riverside  /  Hachiman','A2',-HALF),sign('改札・きっぷ','Tickets  /  Platform  1','Q',-HALF),.43)
  ceilingSign(b,0,2.333,6.946,Math.PI,1.868,sign('地下鉄 のりば','Tickets  /  Platform  1','Q',Math.PI),null,.45)
  tactile(b,0,0,.502,1.96)
  tactile(b,0,0,4.297,1.96)
  freeze(b)
}
export function access(ctx){
  upperWells(ctx)
  streetPortal(ctx,out1,'A1')
  streetPortal(ctx,out2,'A2')
  passageA(ctx)
  passageB(ctx)
}
