import * as T from 'three'
import {box,cyl,mesh,panel,paint,rod,cable,glow,freeze,group,metal,lamp,random,surface,HALF} from '../kit.js'
import {board,badge,serif,sans,text,circle,line,rectangle,poly,practical,travelPrint,glass} from '../world/graphics.js'
import {wood,brass,oldGold,beam,ink,quilt} from '../world/joinery.js'
import {lattice,ac,chochin,awning,gable,noren,pot} from '../world/shopkit.js'
import {clockFace} from '../world/clocks.js'
import {fuji} from '../world/mural.js'
import {steam} from '../world/effects.js'
import {slider} from '../player/doors.js'
import {wetGlass} from '../render/weather.js'
import {skyGL} from '../render/lighting.js'
import {noiseGL} from '../render/ground.js'

export const SENTO=[-59.275,0,-21.998,0]
const height=5.747,W=12.362,D=15.15
const r=random(6745),cedar=wood('#835732'),aged=wood('#693e27',true),bamboo=wood('#c99055'),honey=wood('#d9a265',true)
const dark='#342922',cream='#e2d6b7',stone='#726f65',terra='#aa4934',deep='#1b3b4c',mint='#58837e',teal='#316065'
const blue='#275283',pearl='#f5e7c3',steel=metal('#a7afb2',.33,.7),enamel='#acd6cb'
const soft=lamp('#ffebc8',1.071)
const kite=paint(512,512,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#233865')
  for(let i=0;i<330;i++)rectangle(c,r()*w,0,2,h,r()>.55?'#f0f3dc0e':'#060d2e11')
  text(c,'ゆ',260,255,344,'#f5eacc',392,'center',serif,700)
  line(c,[[0,434],[512,434]],'#d3bc83',5)
  line(c,[[0,449],[512,449]],'#d3bc83',2)
})
const fabric=paint(1024,344,(c,w,h)=>{
  rectangle(c,0,0,w,h,'#223a66')
  for(let i=0;i<1248;i++)rectangle(c,r()*w,0,2,h,r()>.5?'#d3f0fd0e':'#060b3411')
  for(const x of [0,1,2,3]){
    const u=x*256+128
    text(c,'富士乃湯'[x],u,149,165,'#f6eed2',221,'center',serif,800)
    text(c,['ふ','じ','の','ゆ'][x],u,252,38,'#e3ca97',216,'center',serif)
  }
  for(const y of [296,312])rectangle(c,0,y,w,4,'#e4ca95')
})
function tiles(base,repeat,shine=.2){
  const tex=paint(512,512,(c,w,h)=>{
    for(let i=0;i<8;i++){
      for(let j=0;j<8;j++){
        const x=i*64,y=j*64
        rectangle(c,x,y,64,64,base)
        rectangle(c,x,y,64,64,'rgba(44,52,48,'+(r()*.101)+')')
        rectangle(c,x,y,64,1.9,'#44312687')
        rectangle(c,x,y,1.9,64,'#1b272c77')
        rectangle(c,x+2,y+1.9,60,1.9,'#fffbe784')
        rectangle(c,x+2,y+1.9,1.7,60,'#f2fff762')
        rectangle(c,x+4,y+4,18,1,'#fff5de81')
        for(let k=0;k<81;k++)rectangle(c,x+64*r(),y+64*r(),1,1.5,'#2114241b')
      }
    }
  })
  return surface('釉薬タイル','#ffffff',.31,shine,tex,[repeat,repeat])
}
const wallTile=tiles('#b3d9d2',1.27),border=tiles('#488e8d',1.17),floorTile=tiles('#b4bcb4',1.18)
const brownTile=tiles('#a06351',1.31)
function curvedPorch(p){
  const g=group(p,0,3.143,.611)
  const profile=(u,v=0)=>{
    const x=u*2-1
    const t=Math.abs(x)
    const y=.201+.89*Math.exp(-t*t*6.82)+.29*t**7+.16*v
    return [x*2.731,y,1.11-v*2.25]
  }
  const n=38
  quilt(g,n,2,profile,'#41585a')
  quilt(g,n,2,(u,v)=>{
    const [x,y,z]=profile(u,v)
    return [x,y-.201,z]
  },'#704629')
  for(let j=0;j<n;j++){
    for(const [h,w,col] of [[-.259,.19,aged],[-.157,.173,cream],[-.041,.213,dark],[.057,.191,'#354b51'],[.126,.231,'#596863']]){
      const a=profile(j/n),b=profile((j+1)/n)
      a[1]+=h;b[1]+=h
      beam(g,a,b,w,h===-.157?.046:.096,col)
    }
    const [x,y,z]=profile((j+.5)/n)
    box(g,5.462/n-.001,.399+y,.104,x,(y-.349)*.5,.936,cedar)
    if(j%3===0)cyl(g,.054,.048,x,y-.037,1.217,brass,10).rotation.x=HALF
    beam(g,[x,y+.045,z],[x,y+.191,-1.223],.047,.039,'#566967')
    beam(g,[x,y-.237,z-.03],[x,y-.095,-1.223],.068,.055,aged)
  }
  for(const s of [-1,1]){
    box(g,.26,2.894,.26,s*2.126,-1.549,.848,aged)
    box(g,.421,.288,.346,s*2.126,-.223,.821,cedar)
    box(g,.317,.172,.293,s*2.126,-2.909,.848,ink)
    box(g,.392,.186,.361,s*2.126,-2.987,.848,stone)
    for(const y of [-.543,-2.798])box(g,.289,.07,.273,s*2.126,y,.847,oldGold)
    for(let j=0;j<4;j++)beam(g,[s*2.046,-.368,.837],[s*(1.28+.178*j),.158,.831],.053,.081,aged)
    chochin(g,s*1.622,-.866,.843,.538,'ゆ',true,.213)
  }
  box(g,5.071,.194,.312,0,-.272,.844,cedar)
  box(g,4.676,.082,.286,0,-.163,.889,oldGold)
  for(const s of [-1,1])box(g,.072,.123,.263,.887*s,.22,1.026,cedar)
  cyl(g,.088,.239,0,.621,1.083,aged,11).rotation.x=HALF
  board(g,2.147,.589,0,.136,1.169,badge('富 士 乃 湯','F U J I   N O   Y U','#28282b','#f4d486',{mincho:true,ratio:3.92}),0,.692,false,oldGold,.146)
  const crest=cyl(g,.184,.083,0,.621,1.219,oldGold,18);crest.rotation.x=HALF
  cyl(g,.106,.096,0,.621,1.224,ink,12).rotation.x=HALF
}
function stack(ctx,p,n){
  const x=-5.291,z=-16.521
  const g=group(p,x,0,z)
  mesh(g,new T.CylinderGeometry(.716,1.098,18.119,26),0,9.025,0,brownTile)
  for(let j=0;j<13;j++){
    const y=1.01+j*1.359,r=1.127-.383*y/18
    cyl(g,r,.081,0,y,0,'#4f5250',24)
    if(j%2===0)for(const s of [-1,1])rod(g,[s*.202,y,-r+.055],[s*.202,y,-1.091],.018,ink,7)
  }
  for(let j=0;j<4;j++)cyl(g,.834+j%2*.008,.191,0,17.739+j*.19,0,j%2?cream:ink,26)
  for(const s of [-1,1])cyl(g,.023,16.583,s*.202,9.157,-1.089,ink,7)
  for(let j=0;j<45;j++)box(g,.456,.022,.024,0,1.241+j*.36,-1.083,ink)
  const t=badge('富士乃湯','','#8e4636','#e9d9b7',{vertical:true,ratio:.208,mincho:true})
  box(g,.894,4.397,.224,0,13.741,.733,aged).rotation.x=-.018
  panel(g,.863,4.374,0,13.741,.849,t,0,-.018,.289)
  cyl(g,.127,.101,0,18.435,0,ink,11)
  cyl(g,.073,.211,0,18.567,0,practical('#ff4639',2.482),9)
  glow(g,0,18.581,0,.91,'#ff4e42',.427)
  n.rail(x,z,x,z,1.11,-.19,18.7)
  steam(ctx,g,0,18.556,0,3.619)
}
function exterior(ctx,root,p,n){
  stack(ctx,p,n)
  box(p,W+.066,.159,D+.044,0,.031,-D/2,'#706756')
  box(p,W+.087,.159,D-.16,0,height,-D/2,cedar)
  box(p,W+.022,height,.162,0,height*.5,-D+.081,cream)
  n.block(0,-D+.061,W,.171)
  n.cover(0,-D*.5,W,D,height+.241,-.2,'bath')
  n.floor(0,-2.552,W,5.201,.113,'tile')
  n.floor(0,-10.086,W,10.2,.242,'tile')
  n.cover(0,.667,5.362,2.143,3.009,-.12,'eave')
  for(const s of [-1,1]){
    const u=s*(W/2-.089)
    box(p,.188,height-.023,D-.038,u,height*.5,-D/2,cream)
    n.block(u,-D/2,.194,D)
    n.block(2.053*s,1.461,.392,.386)
    const f=group(p,s*W/2,0,-D/2);f.rotation.y=s*HALF
    for(let j=-2;j<=2;j++){
      const x=j*2.832
      box(f,.267,5.894,.316,x-1.357,2.852,0,aged)
      for(const y of [1.139,4.267]){
        const h=y>3?1.19:.658
        box(f,2.148,h+.041,.083,x,y,.016,aged)
        lattice(f,2.112,h,x,y,.074,y>3?2:0,0)
      }
      awning(f,2.424,.577,x,4.98,.276,{full:false,gutter:false})
    }
    for(const y of [.193,2.022,3.297,5.522])box(f,D-.077,.167,.213,0,y,.051,cedar)
    ac(f,3.716,.425,.287,1.126)
    const left=(W*.5-1.028)/2
    const X=s*(1.028+left)
    box(p,left*2-.019,3.116,.167,X,1.551,-.091,cream)
    n.block(X,-.078,left*2,.151)
    box(p,left*2-.035,1.11,.081,X,.506,.022,aged)
    for(let i=-2;i<=2;i++)box(p,.094,3.318,.151,X+i*1.196,1.643,.038,aged)
    for(const i of [-1,1]){
      const x0=X+i*1.09
      box(p,2.003,1.558,.109,x0,1.858,.014,aged)
      lattice(p,1.978,1.53,x0,1.858,.092,1,0)
      box(p,2.11,.149,.174,x0,1.056,.094,cedar)
    }
    cyl(p,.064,3.679,s*5.847,1.811,.204,'#4b554e',9)
    for(let j=-2;j<=2;j++)pot(p,X+.769*j,0,.644,.535+(j%2?.126:0),Math.abs(j)+1)
    n.block(X,.644,3.529,.411)
    n.block(s*(W/2+.316),-D/2-s*3.716,.591,1.144)
  }
  box(p,W-.029,2.66,.194,0,4.414,-.084,cream)
  for(let i=-2;i<=2;i++){
    box(p,.175,2.692,.219,i*2.919,4.416,.062,aged)
    if(i!==2){
      box(p,2.225,1.011,.153,(i+.5)*2.919,4.691,.05,aged)
      lattice(p,2.18,.974,(i+.5)*2.919,4.691,.151,2,1)
    }
  }
  for(const y of [3.358,4.009,5.319])box(p,W+.184,.17,.283,0,y,.114,cedar)
  awning(p,W+.433,1.343,0,3.281,.485,{pitch:.389,color:'#354554'})
  gable(p,W,D,0,height,-D/2,{rise:2.876,fill:cream,run:.79,color:'#414d54'})
  curvedPorch(p)
  // Keep the full width of the moving panel outside the timber sill.
  box(p,4.174,.071,.541,.974,.034,.237,stone)
  box(p,4.115,.104,.319,.974,2.612,.161,aged)
  n.floor(0,.237,2.1,.541,.069,'stone')
  const door=group(root,0,0,.261)
  for(const s of [-1,1]){
    box(p,.151,2.94,.234,1.062*s,1.458,.054,aged)
    box(door,.107,2.507,.094,.935*s,1.321,0,aged)
    box(door,1.924,.087,.091,0,1.327+s*1.205,0,cedar)
  }
  box(door,1.861,.537,.069,0,.391,0,cedar)
  for(let j=-3;j<=3;j++)box(door,.029,1.924,.041,.25*j,1.597,.027,aged)
  box(door,1.883,.066,.071,0,.61,0,aged)
  mesh(door,new T.PlaneGeometry(1.884,1.91),0,1.571,-.01,wetGlass(ctx.uni.grain.value,ctx.uni.worldTime,ctx.uni.humidity))
  rod(door,[-.816,1.03,.079],[-.816,1.397,.079],.019,brass,8)
  for(const y of [1.049,1.379])rod(door,[-.816,y,.079],[-.922,y,.031],.017,brass,7)
  slider(ctx,SENTO,door,{amount:1.969,width:1.953,height:2.58,label:'富士乃湯'})
  noren(p,0,2.729,1.124,2.595,.793,4,fabric)
  for(const s of [-1,1]){
    beam(p,[s*2.104,2.793,1.46],[s*1.054,2.792,.02],.137,.123,cedar)
    box(p,4.113,.085,.089,0,2.764,s>0?1.166:.578,aged)
  }
  const flag=group(p,4.987,0,1.06);flag.rotation.y=-.423
  cyl(flag,.037,3.033,0,1.52,0,metal('#aaa79a'),10)
  cyl(flag,.246,.183,0,.093,0,stone,8)
  board(flag,.865,1.192,-.411,2.257,0,kite,0,.4,true,ink,.023)
  board(flag,1.161,.396,-.52,1.361,0,badge('足 湯 処','FOOT BATH','#efe6c4',deep),0,.54,true,ink,.046)
  n.block(4.987,1.06,.463,.471)
  board(p,.668,2.577,-2.611,2.01,1.126,badge('青葉坂の足湯','','#f5ddab','#273e58',{vertical:true,mincho:true}),0,.524,true,ink,.179)
  n.block(-2.604,1.134,.742,.232)
  for(const x of [-4.6,-1.591,1.62,4.71])ctx.lamp(SENTO[0]+x,2.09,SENTO[2]+1.33,'#ffbc68',1.654,4.847,1.228)
}

function lockers(p,x,z,cols,yaw=0){
  const g=group(p,x,0,z);g.rotation.y=yaw
  box(g,cols*.44+.11,1.923,.471,0,1.074,0,aged)
  const chart=paint(512,512,(c,w,h)=>{
    for(let j=0;j<4;j++)for(let i=0;i<cols;i++){
      const a=w/cols,b=h/4,X=i*a,Y=j*b
      const tint=(j+i)%2?'#bd8650':'#996137'
      rectangle(c,X,Y,a,b,tint)
      for(let k=0;k<80;k++)rectangle(c,X+a*r(),Y+r()*b,a*.333,1,r()>.37?'#a5764838':'#67442736')
      c.strokeStyle='#3e2c19';c.lineWidth=4;c.strokeRect(X,Y,a,b)
      rectangle(c,X+.264*a,Y+32,a*.472,51,'#f4dfb0')
      text(c,String(1+j*cols+i).padStart(2,'0'),X+a/2,Y+59,37,'#4b3527',a*.43,'center',sans)
    }
  })
  panel(g,cols*.44,1.781,0,1.062,.241,chart,0,0,.077)
  for(let i=0;i<cols;i++)for(let j=0;j<4;j++){
    const x=(i-(cols-1)/2)*.44,y=.393+j*.444
    box(g,.068,.042,.034,x+.14,y-.088,.25,brass)
    if((i+j)%3){
      box(g,.05,.093,.023,x+.14,y-.114,.273,'#302e2c')
      box(g,.026,.087,.011,x+.134,y-.203,.273,(i+j)%2?redTrim:blue)
    }
  }
  box(g,cols*.44+.205,.069,.654,0,2.059,.01,cedar)
}
const redTrim='#af482f'
function lounge(p,n){
  box(p,W-.28,.07,4.932,0,.079,-2.569,floorTile)
  for(const s of [-1,1]){
    const x=s*3.697
    box(p,4.697,3.319,.17,x,1.733,-5.167,cream)
    n.block(x,-5.167,4.697,.162)
    for(let j=0;j<=5;j++)box(p,4.686,.169,.034,x,.244+j*.174,-5.063,cedar)
    box(p,.169,3.477,.284,s*1.292,1.761,-5.141,aged)
    n.block(s*1.292,-5.141,.18,.246)
    board(p,.456,.967,s*1.625,1.836,-5.04,badge('足 湯','','#396977',cream,{vertical:true,mincho:true,ratio:.49}),0,.333)
  }
  box(p,W-.045,2.742,.19,0,4.38,-5.161,cream)
  box(p,2.566,.681,.192,0,2.812,-5.156,cedar)
  box(p,W,.179,.302,0,2.551,-5.153,aged)
  box(p,W-.063,.152,5.197,0,3.427,-2.599,cream)
  for(let j=-2;j<=2;j++)box(p,.119,.117,5.139,j*2.162,3.286,-2.638,cedar)
  for(const z of [-.642,-2.524,-4.45])box(p,W,.166,.171,0,3.294,z,aged)
  for(const x of [-3.714,0,3.713]){
    box(p,1.252,.134,.634,x,3.146,-2.539,cedar)
    box(p,1.116,.094,.502,x,3.058,-2.539,soft)
  }
  lockers(p,-3.704,-4.776,8)
  n.block(-3.704,-4.776,3.579,.522)
  lockers(p,-5.687,-2.171,6,HALF)
  n.block(-5.687,-2.171,.522,2.72)
  for(const s of [-1,1])box(p,.044,.192,.05,-3.711+s*.536,2.12,-4.837,aged)
  board(p,1.391,.429,-3.711,2.368,-4.837,badge('下 足 札','SHOE LOCKERS','#fff4cf',dark),0,.159,false,cedar)
  for(const s of [-1,1])box(p,.186,.391,.378,-3.641+s*.96,.308,-2.578,aged)
  box(p,2.463,.091,.517,-3.641,.535,-2.578,bamboo)
  n.block(-3.641,-2.578,2.471,.544)
  box(p,3.42,.969,.746,3.878,.597,-3.137,cedar)
  box(p,3.531,.079,.912,3.878,1.105,-3.137,bamboo)
  n.block(3.878,-3.137,3.549,.894)
  for(let i=0;i<9;i++)box(p,.114,.701,.043,2.412+i*.356,.611,-2.749,honey)
  board(p,1.293,.507,3.655,.676,-2.687,badge('番 台','受 付 ・ INFORMATION','#314556','#ffda96'),0,.178,false,blackCap)
  board(p,1.84,.742,3.701,1.855,-5.04,badge('足 湯  200 円','10:00 – 22:00    タオルあります','#fff4ca','#395674',{ratio:2.57,mincho:true}),0,.283,false,cedar)
  const till=group(p,4.892,1.144,-3.063)
  box(till,.523,.215,.377,0,.108,0,'#dfdacc',.021)
  box(till,.513,.062,.042,0,.074,.197,blackCap)
  box(till,.447,.184,.171,0,.274,-.071,'#e3ddc8',.012)
  panel(till,.34,.103,0,.286,.022,badge('¥ 200','','#253531','#9cf0c6',{ratio:3.34,rim:false}),0,0,.66)
  for(const x of [3.786,4.045])for(let j=0;j<4;j++)box(p,.23,.072,.183,x,1.1805+j*.072,-3.199,j%2?'#d6ceb6':'#d5dfd4',.017)
  const bell=group(p,2.813,1.138,-3.041)
  cyl(bell,.101,.025,0,.019,0,blackCap,18)
  mesh(bell,new T.SphereGeometry(.089,16,6,0,Math.PI*2,0,HALF),0,.029,0,brass)
  cyl(bell,.021,.049,0,.129,0,steel,10)
  // Refrigerated milk case with individual caps, shelf prices and vents.
  const fridge=group(p,5.518,.105,-1.201);fridge.rotation.y=-HALF
  box(fridge,1.019,1.878,.67,0,.947,0,'#dfddd0',.045)
  n.block(5.374,-1.201,.98,1.137)
  for(const x of [-.471,.471])box(fridge,.063,1.232,.296,x,1.037,.456,pearl)
  for(const y of [.444,1.612])box(fridge,.887,.042,.309,0,y,.459,pearl)
  box(fridge,.883,1.182,.18,0,1.038,.351,'#95b5bd')
  board(fridge,.903,.211,0,1.752,.34,badge('毎日　新鮮牛乳','MILK    •    COFFEE','#f0efe5','#3b6887',{ratio:4.37}),0,.431)
  for(let j=0;j<4;j++){
    const y=.488+.268*j
    box(fridge,.86,.028,.23,0,y,.493,cream)
    for(let i=-3;i<=3;i++){
      const x=i*.113,col=j%3===1?'#d9a772':'#f1e6d2'
      cyl(fridge,.043,.127,x,y+.0775,.502,col,9)
      cyl(fridge,.027,.067,x,y+.163,.502,col,7)
      cyl(fridge,.031,.019,x,y+.202,.502,j%2?blue:terra,9)
      cyl(fridge,.044,.05,x,y+.088,.502,j%2?'#96c1cf':'#e4a07a',9)
    }
  }
  for(let j=0;j<5;j++)box(fridge,.655,.017,.036,0,.143+j*.046,.348,ink)
  for(const x of [-.44,.44,0])box(fridge,.022,1.208,.025,x,1.039,.602,steel)
  box(fridge,.866,1.154,.023,0,1.053,.587,glass('#bee9ef',.189))
  board(p,1.94,.478,0,2.853,-5.023,badge('ごゆっくりどうぞ','WELCOME  TO  FUJINOYU','#244b57','#fee8c1',{mincho:true,ratio:4.07}),0,.217)
}
const blackCap='#353030'

function soaking(ctx,g,n){
  const pool=group(g,0,0,-11.487)
  const w=7.341,d=4.97
  n.block(0,-11.487,w,d,.074,.68)
  box(pool,w-.038,.268,d-.032,0,.361,0,border)
  for(const s of [-1,1]){
    box(pool,w,.26,.293,0,.539,s*(d/2-.151),wallTile)
    box(pool,.265,.26,d,s*(w/2-.139),.541,0,wallTile)
    box(pool,w+.061,.068,.361,0,.675,s*(d/2-.143),bamboo,.019)
    box(pool,.369,.068,d-.647,s*(w/2-.136),.675,0,bamboo,.017)
    for(const z of [-.85,.87]){
      const x=s*3.465
      rod(pool,[x,.667,z-.333],[x,1.073,z-.333],.028,steel,9)
      rod(pool,[x,.669,z+.333],[x,1.073,z+.333],.028,steel,9)
      rod(pool,[x,1.071,z-.333],[x,1.071,z+.333],.028,steel,9)
    }
    for(let j=0;j<8;j++){
      const x=(j-3.5)*.862
      box(pool,.844,.067,.087,x,.598,s*(d/2+.012),deep)
    }
  }
  const bath=new T.ShaderMaterial({uniforms:ctx.uni,
    vertexShader:`varying vec3 world;void main(){
      world=(modelMatrix*vec4(position,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader:`uniform sampler2D grain;varying vec3 world;
    ${skyGL}
    ${noiseGL}
    void main(){
      vec2 p=world.xz;
      float t=worldTime;
      vec3 a=noise(p*vec2(2.31,5.1)+t*vec2(.36,-.51)).rgb-.5;
      vec3 b=noise(p*vec2(6.4,14.9)+t*vec2(.62,.29)+a.xy).rgb-.5;
      vec2 loc=p+vec2(59.275,33.485);
      vec3 view=normalize(cameraPosition-world);
      vec3 n=normalize(vec3((a.r+b.g)*.108,1.,(a.b+b.r)*.109));
      vec3 R=reflect(-view,n);
      vec2 q=loc+R.xz*4.8/max(.12,R.y);
      vec2 glint=abs(mod(q+vec2(1.4,1.425),vec2(2.8,2.85))-vec2(1.4,1.425));
      vec3 c=vec3(.062,.247,.23)+vec3(.027,.077,.093)*daylight;
      float waves=.5+.5*sin(3.5*length(loc+vec2(0.,2.02))-t*2.9+a.r*.51);
      c+=vec3(.067,.171,.156)*smoothstep(.61,.919,waves)*(a.b+.5);
      c+=vec3(.66,.497,.27)*(1.-smoothstep(.04,.314,max(glint.x,glint.y*.82)))*.83;
      c+=vec3(.112,.17,.18)*(1.-max(0.,dot(n,view)));
      c+=vec3(.031,.087,.084)*(a.b+b.r+.1);
      c*=.59+.41*smoothstep(0.,.54,min(3.42-abs(loc.x),2.296-abs(loc.y)));
      gl_FragColor=vec4(c,1.);
    }`})
  const water=mesh(pool,new T.PlaneGeometry(w-.461,d-.421),0,.571,0,bath)
  water.rotation.x=-HALF
  water.userData.keep=true
  for(const [x,z,k] of [[-.95,1.48,.817],[.21,-1.87,1.49],[2.531,-1.291,1.217],[-2.451,-.533,1.056],[1.944,.769,.804]])steam(ctx,pool,x,.591,z,k)
  // Twin carved intake channels and a wooden pail left on the cypress ledge.
  for(const s of [-1,1]){
    box(pool,.549,.627,.433,s*.323,.852,-2.356,cedar)
    box(pool,.348,.199,.711,s*.323,1.086,-2.063,honey)
    box(pool,.183,.072,.073,s*.323,1.076,-1.691,dark)
    for(let j=0;j<7;j++){
      const a=.323*s+(j-3)*.022
      cable(pool,[[a,1.07,-1.697],[a,.937,-1.514],[a,.521,-1.457]],.012,glassStream,5)
    }
  }
  const pailProfile=[[0,0],[.142,0],[.164,.21],[.147,.21],[.127,.021],[0,.021]]
  const pail=new T.LatheGeometry(pailProfile.map(([r,h])=>new T.Vector2(r,h)),16)
  const bands=[.061,.172].map(h=>{
    const r=.142+h*.022/.21
    return new T.LatheGeometry([[r-.002,h-.009],[r+.003,h-.009],[r+.005,h+.009],[r-.001,h+.009]].map(v=>new T.Vector2(...v)),16)
  })
  for(const [x,z] of [[2.16,2.339],[-2.67,2.339],[3.506,.077]]){
    const e=group(pool,x,.709,z)
    mesh(e,pail,0,0,0,bamboo)
    for(const band of bands)mesh(e,band,0,0,0,oldGold)
    cyl(e,.141,.008,0,.135,0,deep,16)
    box(e,.047,.022,.44,.048,.22,0,cedar).rotation.y=-.349
  }
  // A tiny rubber duck floats between the tile reflections.
  const duck=group(ctx.root,SENTO[0]+1.843,.573,SENTO[2]-10.301)
  const egg=(x,y,z,w,h,d,c)=>{
    const o=mesh(duck,new T.SphereGeometry(1,12,8),x,y,z,c)
    o.scale.set(w,h,d)
  }
  egg(0,.041,0,.096,.077,.142,'#f4af22')
  egg(0,.128,.059,.071,.073,.071,'#ffd14b')
  egg(0,.126,.132,.043,.014,.047,'#d45c22')
  for(const s of [-1,1])egg(.04*s,.144,.118,.008,.008,.008,blackCap)
  freeze(duck)
  ctx.update.push(t=>{
    duck.position.y=.573+.009*Math.sin(t*3.12)
    duck.rotation.z=.072*Math.sin(t*2.27)
    duck.rotation.y=-.619+.471*Math.sin(t*.423)
    duck.position.x=SENTO[0]+1.843+.296*Math.sin(t*.391)
  })
}
const glassStream=glass('#d5fff9',.652)
function taps(p,n){
  for(const s of [-1,1]){
    const g=group(p,5.997*s,.242,-10.101)
    g.rotation.y=-HALF*s
    box(g,7.94,.68,.386,0,.336,.153,border)
    box(g,7.996,.064,.415,0,.682,.181,wallTile)
    n.block(s*5.822,-10.101,.491,7.966)
    for(let j=0;j<5;j++){
      const x=(j-2)*1.521
      box(g,.877,1.025,.102,x,1.461,.066,steel,.057)
      box(g,.812,.947,.097,x,1.463,.085,'#629095',.033)
      for(let k=0;k<2;k++)box(g,.549,.041-.012*k,.011,x+.06,1.587-k*.121,.137,'#93b3b4').rotation.z=.397
      box(g,.416,.122,.184,x,.818,.085,steel,.019)
      for(const i of [-1,1]){
        cyl(g,.063,.111,x+.151*i,.818,.221,steel,10).rotation.x=HALF
        cyl(g,.051,.029,x+.151*i,.818,.284,i>0?'#c45635':'#365d94',10).rotation.x=HALF
      }
      cable(g,[[x,.818,.16],[x,.871,.394],[x,.738,.476]],.022,steel,8)
      // Loop the hose in front of the tiled ledge, from the mixer outlet
      // to the bottom of the hand shower hanging in its wall bracket.
      cable(g,[[x+.19,.81,.141],[x+.292,.819,.296],[x+.334,.78,.45],
        [x+.393,.353,.479],[x+.597,.381,.487],[x+.633,.883,.436],
        [x+.554,1.475,.151]],.014,'#7a766b',20)
      box(g,.082,.079,.168,x+.542,1.534,.088,steel,.012)
      rod(g,[x+.554,1.475,.151],[x+.503,1.733,.192],.027,steel,7)
      cyl(g,.061,.039,x+.493,1.759,.198,steel,10).rotation.x=HALF+.34
      cyl(g,.051,.009,x+.493,1.752,.218,enamel,12).rotation.x=HALF+.34
      for(let k=0;k<2;k++){
        const u=x-.419+.14*k
        cyl(g,.059,.16,u,.7935,.241,k?'#c8ad67':mint,9)
        cyl(g,.032,.043,u,.893,.241,pearl,8)
        box(g,.076,.014,.038,u,.91,.241,pearl)
      }
      const stool=group(g,x+.109,0,.819)
      cyl(stool,.184,.07,0,.292,0,s>0?'#edc24c':'#8ab5bb',15)
      for(let j=0;j<3;j++)box(stool,.066,.277,.076,.127*Math.cos(j*2.094),.131,.127*Math.sin(j*2.094),s>0?'#ecb951':'#adc4c3')
      n.block(5.178*s,-10.101+s*(x+.109),.342,.333)
    }
  }
}

function ceiling(ctx,p){
  const [x,,z]=SENTO
  for(let j=0;j<5;j++){
    const v=-5.563-j*2.316
    box(p,W-.311,.208,.223,0,5.31,v,aged)
    for(const s of [-1,1])beam(p,[s*5.937,4.18,v],[s*4.44,5.356,v],.18,.127,cedar)
    for(const s of [-1,1])box(p,.174,2.702,.196,s*5.904,4.365,v,aged)
  }
  for(const s of [-1,1]){
    box(p,.126,.173,9.732,s*5.895,3.168,-10.168,cedar)
    box(p,.173,.153,9.783,s*1.967,5.228,-10.161,aged)
    for(let j=0;j<4;j++){
      const glass=group(p,s*5.939,0,-6.696-j*2.316)
      glass.rotation.y=-s*HALF
      lattice(glass,1.983,1.399,0,4.38,0,3,0)
    }
  }
  for(const u of [-3.884,0,3.884])for(let j=0;j<3;j++){
    const v=-6.582-j*3.119
    rod(p,[u,4.63,v],[u,5.689,v],.017,ink,7)
    mesh(p,new T.CylinderGeometry(.147,.351,.179,14),u,4.579,v,mint)
    cyl(p,.233,.086,u,4.471,v,soft,15)
    glow(p,u,4.394,v,1.41,'#ffe4b6',.209)
    ctx.lamp(x+u,2.691,z+v,'#ffe8b8',1.897,5.163,1.24)
  }
}
function baths(ctx,p,n){
  box(p,12.031,.144,9.919,0,.168,-10.097,floorTile)
  box(p,2.471,.103,.39,0,.153,-5.079,cedar)
  box(p,2.153,.027,.679,0,.247,-5.623,blue)
  for(const s of [-1,1]){
    box(p,.091,2.91,9.812,s*6.023,1.698,-10.104,wallTile)
    box(p,.104,.237,9.814,s*6.017,2.747,-10.104,border)
  }
  box(p,12.077,5.4,.132,0,2.86,-14.916,wallTile)
  panel(p,11.684,4.382,0,3.127,-14.835,fuji(),0,0,.414)
  for(const h of [.899,5.349])box(p,11.967,.076,.103,0,h,-14.771,deep)
  taps(p,n)
  soaking(ctx,p,n)
  ceiling(ctx,p)
  const [x,,z]=SENTO
  for(const u of [-3.71,0,3.71])ctx.lamp(x+u,1.864,z-2.409,'#ffd998',2.03,5.541,1.481)
}
export function sento(ctx){
  const [x,y,z]=SENTO,root=group(ctx.root,x,y,z)
  root.name='富士乃湯'
  const n=ctx.nav.local(SENTO,'富士乃湯')
  const p=group(root),inner=group(root)
  exterior(ctx,root,p,n)
  lounge(inner,n)
  baths(ctx,inner,n)
  bathDetails(ctx,inner)
  ctx.land.rect(x-W/2-1.62,x+W/2+2.113,z-D-1.347,z+2.09,'paver')
  freeze(p);freeze(inner)
  ctx.dry(inner)
  ctx.range(inner,x,z-7,40)
  ctx.range(root,x,z-7,104)
}

function bathDetails(ctx,p){
  const posters=group(p,0,0,-.186)
  posters.rotation.y=Math.PI
  for(const s of [-1,1]){
    const x=s*(1.028+W*.5)/2
    box(posters,5.127,1.041,.085,x,.538,.036,cedar)
    box(posters,5.132,.123,.101,x,1.054,.076,aged)
    box(posters,5.132,.153,.125,x,2.868,.097,aged)
    for(let i=0;i<4;i++){
      const u=1.738+i*1.096
      box(posters,.893,1.236,.091,u*s,1.921,.0155,aged)
      panel(posters,.861,1.211,u*s,1.921,.064,travelPrint((i+(s===1?2:0))%4),0,0,.243)
      for(const v of [-1,1])box(posters,.054,.079,.007,u*s+v*.293,2.51,.064,'#d5b97c')
    }
    for(let j=0;j<5;j++)box(posters,.069,1.767,.087,s*(1.173+j*1.128),1.973,.063,aged)
    box(posters,.171,3.244,.145,1.051*s,1.693,.022,cedar)
  }
  box(posters,2.183,.526,.124,0,2.883,0,cedar)
  board(posters,1.543,.351,0,2.854,.061,badge('ま た お 越 し く だ さ い','',deep,pearl,{ratio:4.46,mincho:true}),0,.258,false,aged)
  const cash=group(p,5.981,0,-2.983)
  cash.rotation.y=-HALF
  box(cash,4.084,1.09,.081,0,.548,0,cedar)
  for(const u of [-1,1])box(cash,4.361,.169,.114,0,1.924+u,.028,aged)
  const art=paint(384,512,(c,w,h)=>{
    rectangle(c,0,0,w,h,'#faebc3')
    rectangle(c,14,12,w-28,h-24,'#4a8695')
    circle(c,193,271,157,'#efbe68')
    poly(c,[[29,403],[113,256],[168,310],[234,249],[364,411]],'#346579')
    rectangle(c,14,377,356,123,'#bc4931')
    for(let i=0;i<3;i++){
      const x=117+i*76,y=291-Math.abs(i-1)*27
      rectangle(c,x-26,y-49,52,178,pearl)
      rectangle(c,x-18,y-91,36,56,pearl)
      rectangle(c,x-22,y-93,44,12,i%2?blue:terra)
      rectangle(c,x-25,y-21,50,61,i%2?terra:teal)
      text(c,'乳',x,y+12,28,pearl,40)
    }
    text(c,'湯 上 が り に',192,66,48,pearl,342,'center',serif)
    text(c,'一本の しあわせ',192,127,29,'#fff6cc',313,'center',serif)
    text(c,'青 葉 牛 乳',192,457,66,'#fff1d0',330,'center',serif)
  })
  box(cash,.856,1.194,.121,.013,1.962,.017,aged)
  board(cash,.897,1.241,.013,1.962,.099,art,0,.156,false,cedar)
  box(cash,.714,1.071,.141,-1.091,2.081,.0395,cedar)
  panel(cash,.691,1.034,-1.091,2.081,.113,travelPrint(2),0,0,.086)
  clockFace(ctx,p,-5.955,2.617,-3.026,.312,HALF,'富士乃湯')
  clockFace(ctx,p,0,3.789,-5.3225,.474,Math.PI,'青葉坂')
  const rear=group(p,0,0,-5.311)
  rear.rotation.y=Math.PI
  for(const s of [-1,1]){
    const x=3.634*s
    box(rear,4.58,2.83,.081,x,1.647,0,wallTile)
    box(rear,4.59,.171,.114,x,2.775,.048,border)
    box(rear,4.53,.231,.156,x,3.221,.116,cedar)
    for(let i=0;i<2;i++){
      const u=x+(i-.5)*2.06
      box(rear,1.923,1.214,.159,u,4.347,-.016,aged)
      lattice(rear,1.866,1.178,u,4.347,.082,3,0)
      if(i===0){
        board(rear,1.113,.587,u,1.801,.081,badge('足湯の心得','足を洗ってから、お入りください',cream,deep,{ratio:2.05,mincho:true}),0,.161,false,mint)
      }else{
        const vent=group(rear,u,1.924,.081)
        box(vent,1.343,1.014,.102,0,0,0,'#3a4e4e')
        for(let j=0;j<10;j++)box(vent,1.34,.054,.116,0,-.442+j*.097,.067,enamel).rotation.x=-.179
      }
    }
  }
  box(rear,W-.27,.123,.148,0,5.172,.076,aged)
}

