import {coastScale,coastmap,eastSheet} from './coastmap.js'
import {places} from '../player/places.js'
import {random} from '../kit.js'

export const sheet={x:-74,z:-68,w:156,h:132}
const ink='#1c3f45',sea='#367777',red='#bf4733',paper='#f5ecd4'
const ming='"Yu Mincho","Songti SC","SimSun",serif'
const sans='"Microsoft YaHei","Yu Gothic","PingFang SC",sans-serif'
const tau=Math.PI*2
function draw(c){
  function rect(x,y,w,h,tint,outline,width=.19){
    c.fillStyle=tint;c.fillRect(x,y,w,h)
    if(outline){c.lineWidth=width;c.strokeStyle=outline;c.strokeRect(x,y,w,h)}
  }
  function disc(x,z,r,tint,outline,width=.19){
    c.beginPath();c.arc(x,z,r,0,tau);c.fillStyle=tint;c.fill()
    if(outline){c.strokeStyle=outline;c.lineWidth=width;c.stroke()}
  }
  function line(points,tint,width=.25,dash=[]){
    c.beginPath();for(const [x,z] of points)c.lineTo(x,z)
    c.strokeStyle=tint;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([])
  }
  function poly(points,tint){
    c.beginPath();for(const [x,z] of points)c.lineTo(x,z)
    c.fillStyle=tint;c.closePath();c.fill()
  }
  function label(word,x,z,h,tint=ink,font=sans,weight=600,max=100,outline=0){
    c.font=weight+' '+h+'px '+font;c.textAlign='center';c.textBaseline='middle'
    if(outline){c.lineWidth=outline;c.strokeStyle=paper;c.strokeText(word,x,z,max)}
    c.fillStyle=tint;c.fillText(word,x,z,max)
  }
  return {rect,disc,line,label,poly}
}
function setup(canvas){
  const c=canvas.getContext('2d')
  c.setTransform(canvas.width/sheet.w,0,0,canvas.height/sheet.h,0,0)
  c.translate(-sheet.x,-sheet.z)
  c.lineCap='round';c.lineJoin='round'
  return c
}
function mountains(c,r){
  const {line,poly,disc}=draw(c)
  const land=[[-74,-6],[-68,-14],[-64,-35],[-50,-35],[-46,-32],[9,-31],[18,-33],[28,-36],[36,-29],[46,-21],[54,-22],[60,-7],[79,.215],[82,-5],[82,-69],[-75,-69]]
  poly(land,'#cbd3ad')
  for(let j=0;j<9;j++){
    const pts=[]
    for(let i=0;i<90;i++){
      const x=-79+i*1.9
      pts.push([x,-67.21+2.881*j+2.97*Math.sin(x*.162+j*.234)+1.42*Math.cos(.389*x)])
    }
    line(pts,'#758e6948',.236)
  }
  for(let i=0;i<245;i++){
    const x=-74+r()*155,z=-68+r()*33
    if(z> -55&&x>12&&x<28||x>34&&x<48)continue
    const w=.678+r()*1.711,h=1.231+r()*2.786
    const tint=['#4e7566','#65846a','#7b9669','#a1ae7b'][i%4]
    if(i%4>0){
      poly([[x-w,z],[x,z-h],[x+w,z]],tint)
      poly([[x,z-h],[x+w,z],[x,z]],'#335e5548')
      line([[x,z-.54],[x,z+.699]],tint,.243)
    }else disc(x,z,w*.716,tint)
  }
}
function buildings(c){
  const {rect,line,poly}=draw(c)
  const roof=(x,z,w,h,tint='#bcb29a')=>{
    const a=x-w/2,b=z-h/2
    rect(a+.321,b+.617,w,h,'#6f796e46')
    rect(a,b,w,h,tint,'#93816a',.128)
    poly([[a,b],[x,z],[a+w,b]],'#fff7e743')
    line([[a,b],[x-w*.277,z],[x+w*.277,z],[a+w,b]],'#715e505e',.137)
    line([[a,b+h],[x-w*.277,z],[x+w*.277,z],[a+w,b+h]],'#695a5354',.147)
  }
  for(const [x,z,w,h] of [
    [-61.344,21.537,10.17,9.7],[-64.539,34.383,6.314,10.73],[-64.241,46.516,5.971,7.61],
    [-53.941,44.778,6.83,6.71],[-45.862,45.014,6.91,6.77],[-37.34,44.378,6.769,6.395],
    [-47.15,-27.145,6.77,6.812],[-38.427,-27.219,7.459,7.069],
    [-45.017,-9.598,7.683,7.443],[-36.783,-9.571,6.765,7.523],
    [-13.47,-2.816,7.121,10.315],[-22.31,-2.723,8.769,9.142],[-23.66,-11.147,5.296,5.931],[-15.237,-11.45,9.88,5.54],
    [-7.94,-26.212,10.154,10.251],[3.88,-25.37,11.784,8.439],[-9.212,-43.921,6.671,6.217],
    [25.329,-1.046,9.263,8.289],[25.79,-11.733,10.778,10.203],[25.86,-24.49,10.31,9.813],
    [-8.623,21.091,8.32,9.17],[-20.16,21.817,12.351,10.54],[25.423,29.351,11.61,5.07],
    [3.88,43.071,9.84,8.683],[3.091,53.21,10.538,9.633],[25.64,43.397,9.51,9.471],
    [54.973,43.822,7.312,6.425],[64.566,43.945,8.041,6.199],[68.911,.03,7.09,5.239],
    [-1.446,20.734,4.877,4.27]
  ])roof(x,z,w,h)
  for(const z of [-11.741,-5.657,.92])for(const x of [-65.043,-53.416])roof(x,z,6.149,5.197,'#b18669')
  for(const [x,z,w,h,t] of [
    [-59.272,-29.7,11.886,14.867],[-45.21,-.388,7.554,8.146],[-37.213,1.567,4.275,5.119,'#c57153'],
    [-21.558,-27.641,8.168,4.821],[-20.749,-23.733,6.891,3.422,'#87b59c'],[22.247,-45.382,6.172,8.09],
    [-48.173,20.717,8.745,8.991,'#87b3a5'],[-38.496,20.738,7.987,8.767,'#c86752'],
    [0,-5.713,15.786,11.413,'#688e83'],[4.72,19.791,2.989,7.967,'#577877'],
    [24.113,22.25,8.123,2.982,'#577877'],[61,-33.085,11.347,10.573,'#b45b44'],
    [67.329,23.408,7.551,9.36],[68.448,11.521,7.722,2.368,'#659081']
  ])roof(x,z,w,h,t||'#ac7555')
}
function river(c,r){
  const {rect,line,label}=draw(c)
  rect(37.9,-70,10.222,140,'#82b8bd')
  for(let i=0;i<176;i++){
    const x=38.5+r()*8.688,z=-68+r()*131
    line([[x,z],[x-.059,z+1.36]],'#d0e7d4a9',.169)
  }
  for(const x of [37.47,48.543])line([[x,-69],[x,66]],'#6d998b',.487)
  rect(37.85,-11.855,2.873,41.591,'#cbb899',ink,.133)
  for(const z of [-18.519,36]){
    rect(37.253,z-1.748,11.511,3.496,z>0?'#c79a66':'#bf5e42',paper,.431)
    line([[36.761,z],[49.24,z]],'#fff0cf',1.047)
  }
  for(const [j,t] of [...'翡翠川'].entries())label(t,43.124,-47.12+j*3.762,3.047,ink,ming,600)
  label('A2',25.251,22.413,2.221,'#fff7dc','Arial',800)
}
function texture(canvas){
  const c=setup(canvas),r=random(158)
  const {rect,line}=draw(c)
  for(let i=0;i<31871;i++){
    rect(-74+r()*156,-68+r()*132,.057+r()*.211,.039+r()*.121,i%2?'#5c45201a':'#fffdef58')
  }
  for(const x of [-35,4,43]){
    line([[x,-68],[x,64]],'#6d624318',.219)
    line([[x+.18,-68],[x+.18,64]],'#fffef683',.183)
  }
  line([[-74,-2],[82,-2]],'#fefdea56',.332)
}
export function geography(scale=10,sign=false,east=false){
  const canvas=document.createElement('canvas')
  canvas.width=sheet.w*scale;canvas.height=sheet.h*scale
  const c=setup(canvas),r=random(4425)
  const {rect,disc,line,poly,label}=draw(c)
  rect(-74,-68,156,132,paper)
  if(east){
    canvas.east=true
    coastScale(c,sheet)
    coastmap(c,draw,sign)
    texture(canvas)
    return canvas
  }
  mountains(c,r)
  rect(-26.791,38.65,22.438,14.414,'#b4c294')
  rect(54.21,14.92,19.251,18.662,'#b4c294')
  rect(53.793,-40.677,18.647,36.282,'#a4b58d')
  for(let i=0;i<83;i++){
    const x=48.661+r()*29.63,z=r()*93.037-46.843
    if(x>55.7&&x<63&&z<0||z>4.21&&z<16)continue
    disc(x,z,.593+r()*.973,i%2?'#899d76':'#a8b77f')
  }
  const trails=[
    [[14,-32.477],[14,-44.912],[16.13,-52.641],[24.3,-62.351]],
    [[4,-35.694],[-8,-45.12],[-25,-45],[-36,-45.981],[-52.374,-38.122],[-51.819,-19.479]],
    [[-30,-48.276],[-46.251,-45.635],[-52.374,-38.122]],[[5,-36],[7,-43],[12,-47]],
    [[34.913,-58.314],[34.913,48.614]],[[51.782,-44.07],[51.983,48.284]],
    [[55.296,5.386],[55.261,-18.459]],[[61,7.827],[61,-33]],
    [[54.422,28.53],[60.211,30.591],[66.132,30.019],[66.221,26.481]],
    [[54.31,28.53],[55.98,20.033],[60.194,16.71],[60.194,11.851]],
    [[-65.739,-17.447],[-59.357,-17.447],[-59.296,-26.339]],
    [[-59.266,-17.605],[-59.266,7.894]],[[51.783,-18.513],[61.06,-18.531]],
    [[-30,43.873],[-16.344,44.131],[-16.308,36.301]],[[34.901,36.03],[52.708,36.03],[69.012,35.048]]
  ]
  for(const pts of trails)line(pts,'#b89e6f',1.978)
  for(const pts of trails)line(pts,'#fff5da',1.553)
  river(c,r)
  const roads=[
    [[[-67.59,9.5],[70.231,9.5]],7],[[[14,-35],[14,53.63]],5.81],
    [[[-30,-49.817],[-30,49.531]],5.244],[[[-64.04,-17.45],[13.73,-17.45]],4.981],
    [[[-58.72,35],[34.738,35]],4.947]
  ]
  for(const [pts,w] of roads)line(pts,'#bcb090',w+.531)
  for(const [pts,w] of roads)line(pts,'#fcfaf0',w)
  line([[-64.951,9.5],[69.316,9.5]],'#c6a979',.291,[1.583,1.917])
  for(const x of [-30,14])for(const z of [-17.477,9.5,35])for(let i=-2;i<=2;i++){
    for(const s of [-1,1]){
      rect(x+s*3.847,z+i*.943-.503,1.094,.416,'#c7bea7')
      rect(x+i*.826-.219,z+s*3.791,.316,1.013,'#c7bea7')
    }
  }
  buildings(c)
  line([[68.411,8.344],[83.127,8.326]],paper,3.403)
  line([[70.51,8.344],[83.027,8.326]],ink,.37,[.81,.91])
  label(sign?'海岸 →':'海滨 →',76.818,12.937,2.206,ink,ming,700,9,.979)
  for(let i=0;i<2;i++)line([[-74,58.924+i*1.349],[82,58.924+i*1.349]],'#5e756e',.315)
  for(let x=-75;x<82;x+=1.208)rect(x,58.41,.27,2.263,'#5e756e')
  line([[-44.418,32.946],[11.831,32.946],[22.162,35.926],[35.523,35.926]],'#56878496',.648,[1.632,1.183])
  line([[4.72,15.312],[4.72,27.9],[-2.921,27.9],[-2.921,30.12],[3.21,30.12],[3.21,32.75]],'#56878496',.566,[.836,.921])
  line([[3.21,32.75],[7.953,32.75],[7.953,29.31],[11.79,29.31],[11.79,22.25],[27.97,22.25]],'#56878496',.566,[.836,.921])
  label('A2',25.214,22.36,2.16,paper,'Arial',700)
  label('A1',7.712,17.961,1.989,ink,'Arial',700)
  c.beginPath();c.ellipse(60.231,23.591,3.588,4.218,0,0,tau);c.fillStyle='#69a0ad';c.fill()
  rect(55.98,22.861,8.811,1.347,'#fbf3d8')
  for(let i=0;i<2;i++)line([[58.631,-5.38+i*.456],[63.372,-5.38+i*.456]],red,.431)
  for(const x of [59.873,62.164])rect(x,-5.729,.488,2.696,red)
  label(sign?'山 手 通 り':'山 手 通',-43.842,-17.442,2.053,'#827965',ming,700,15.765)
  label(sign?'緑町商店街':'绿町商店街',-53.127,9.369,2.164,'#746b58',ming,700,17.22,.626)
  label(sign?'青葉通り':'青 叶 通',24.046,9.494,2.083,'#776e5d',ming,700,15.346,.649)
  label(sign?'山手電鉄':'山 手 电 铁',-6.41,59.65,2.257,ink,ming,800,21,.932)
  label(sign?'八幡森':'八幡森',61.332,-47.054,2.357,'#3f624c',ming,700,16.59,1.168)
  // Compass rose and scale are typeset directly on the folded map.
  const north=[73.04,-56.329]
  disc(...north,6.507,paper,'#6a7b68',.267)
  poly([[north[0],-60.771],[71.489,-54.145],[73.04,-55.141],[74.591,-54.145]],red)
  label('N',73.04,-52.826,2.296,ink,'Georgia',700)
  rect(-71.286,53.211,23.831,4.328,paper)
  line([[-69,55.2],[-69,56.31],[-49,56.31],[-49,55.2]],ink,.337)
  label('20 m',-59,54.772,2.395,ink,'Georgia',700)
  texture(canvas)
  return canvas
}

function legends(c,sign,east=false){
  const {rect,label}=draw(c)
  rect(-70.65,-64.59,37.92,12.783,paper)
  rect(-70.651,-64.59,.677,12.783,red)
  label(east?sign?'水 ノ 宮':'水 之 宫':sign?'青 葉 坂':'青 叶 坂',-52.254,-59.997,5.848,ink,ming,800,29)
  label(east?sign?'海 辺 散 策 案 内':'M I Z U N O M I Y A':sign?'ま ち 歩 き 案 内':'A O B A Z A K A',-52.31,-54.793,2.301,sea,sign?sans:'Georgia',700,29)
}
export function impression(c,x,y,r,word,color=red,code='青葉坂',angle=-.146){
  const {label,disc,line}=draw(c)
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r/20,r/20)
  disc(0,0,19,'transparent',color,1.684)
  disc(0,0,16.782,'transparent',color,.443)
  label(word,0,-2.717,18.442,color,ming,900,25)
  line([[-10.873,6.143],[10.873,6.143]],color,.67)
  label(code,.031,10.359,5.336,color,ming,700,18.482)
  for(const x of [-12.683,12.683])disc(x,-.445,1.353,color)
  c.restore()
}
export function mapFace(background,{selected,visited,feet,yaw=0,route,sign=false,reveal=0,scale=background.width/sheet.w,canvas}={}){
  if(!canvas)canvas=document.createElement('canvas')
  if(canvas.width!==sheet.w*scale||canvas.height!==sheet.h*scale){
    canvas.width=sheet.w*scale;canvas.height=sheet.h*scale
  }
  const c=setup(canvas),{line,label,poly,disc}=draw(c)
  c.drawImage(background,sheet.x,sheet.z,sheet.w,sheet.h)
  const east=!!background.east
  legends(c,sign,east)
  if(east)coastScale(c,sheet)
  if(route?.path){
    line(route.path,paper,1.944)
    line(route.path,red,1.082)
    line(route.path,'#ffe4bb',.173,[.322,.908])
    const a=route.path.at(-1)
    disc(a[0],a[1],1.338,red,paper,.333)
  }
  const drawPin=p=>{
    if(!p||p.east!==east)return
    const [x,z]=p.pin,active=p.id===selected,found=visited?.has(p.id)
    const X=x+p.label[0],Z=z+p.label[1]
    const tint=active?red:p.original?ink:'#477265'
    const name=sign?p.jp:p.short
    const small=reveal>0
    const sz=east?(small?4.363:3.403):small?3.886:2.967,R=east?(small?3.957:3.167):small?3.317:2.777
    if(!small||active||p.original||east){
      const a=Math.min(east?21.896:18.93,name.length*sz*.981)
      const dx=p.id==='yamada'&&small?-2.2:p.id==='post'&&small?1.1:0
      label(name,X+dx,Z+(small?Math.sign(p.label[1])*1.003:0),sz,tint,sans,700,a,1.522)
    }
    if(active)disc(x,z,R+.607,'#fae0be',red,.269)
    disc(x,z,R,tint,'#fff4d8',.419)
    label(String(p.index),x,z+.133,small?3.784:3.226,paper,'Arial',700,R*1.756)
    if(found&&!sign){
      disc(x+R*.779,z-R*.626,1.07,'#e3a63b',paper,.191)
      line([[x+R*.779-.526,z-R*.626-.007],[x+R*.779-.149,z-R*.626+.399],[x+R*.779+.501,z-R*.626-.353]],ink,.252)
    }
  }
  for(const p of places)if(selected!==p.id)drawPin(p)
  if(selected)drawPin(places.find(p=>p.id===selected))
  if(feet){
    const {x,z}=feet
    c.save();c.translate(x,z);c.rotate(-yaw)
    const r=(reveal>0?1.334:1)*(east?1.184:1)
    c.scale(r,r)
    disc(0,0,2.076,'#fcf6dc',ink,.163)
    poly([[-1.126,.871],[0,-4.359],[1.119,.871],[0,.229]],'#fff5d7')
    poly([[-1.452,1.171],[0,-3.911],[1.452,1.171],[0,.614]],'#e45329')
    line([[-1.452,1.171],[0,-3.911],[1.452,1.171]],ink,.241)
    c.restore()
  }
  return canvas
}
export function fromMap(u,v,east=false){
  const s=east?eastSheet:sheet
  const x=s.w*u+s.x,z=s.h*v+s.z
  let best=null,dist=1000
  for(const p of places){
    if(p.east!==east)continue
    const [X,Z]=p.pin
    const d=Math.min(Math.hypot(x-X,z-Z),Math.hypot((x-X-p.label[0])*.528,z-Z-p.label[1])+1.866)
    if(d<dist&&d<5.917){best=p;dist=d}
  }
  return best
}

