import * as T from 'three'
import {box,cyl,group,rod,freeze,random,HALF} from '../kit.js'
import {badge,board} from '../world/graphics.js'
import {wood,oldGold,hipRoof,quilt} from '../world/joinery.js'
import {noren,clothArt,chochin} from '../world/shopkit.js'
import {toro} from './shrine.js'
const fence='#987246',ochre='#a49554',earth='#7b6446',bamboo='#968951'
const cedar=wood('#8a512e',true),wooden=wood('#754b2e'),dark=wood('#563421',true),frame='#4d372c'
const slate='#636969',stone='#847c68',tea='#33523d',dye='#b9271d',black='#2a2829',pale='#f1e3b7'
const gray=['#848382','#807564','#91877a','#797a71','#8b8e89','#7d7465']

function fenceLine(ctx,p,site,w,h,r){
  const [x,y,z,q]=site
  const g=group(p,x,y,z);g.rotation.y=q*HALF
  const n=ctx.nav.local(site,'竹垣')
  box(g,w,.19,.265,0,.085,0,stone)
  box(g,w,h-.231,.026,0,h*.5+.067,0,earth)
  const count=Math.ceil(w/.103)
  for(let i=0;i<count;i++){
    const u=w*((i+.5)/count-.5)
    cyl(g,.055,h-.212+r()*.083,u,h*.5+.069,0,[fence,ochre,bamboo,earth][Math.floor(4*r())],6)
  }
  for(let i=0;i<=Math.ceil(w/1.694);i++){
    const u=w*(i/Math.ceil(w/1.694)-.5)
    cyl(g,.083,h+.062,u,h*.5,0,dark,8)
    for(const a of [.292,.781]){
      for(const t of [-1,1])cyl(g,.101,.026,u,h*a+.048*t,0,black,9)
    }
  }
  for(const a of [.292,.781]){
    for(const s of [-1,1])rod(g,[-w/2,h*a,s*.069],[w/2,h*a,s*.069],.041,fence,7)
  }
  box(g,w+.049,.103,.244,0,h+.062,0,wooden)
  n.block(0,0,w,.217,-.161,h+.12)
}
function gate(ctx,p,site,main=true){
  const [x,y,z,q]=site,n=ctx.nav.local(site,'茶庭')
  const g=group(p,x,y,z);g.rotation.y=q*HALF
  for(const s of [-1,1]){
    const u=s*1.269
    for(const v of [-.374,.374]){
      box(g,.271,.291,.279,u,.127,v,stone,.021)
      box(g,.18,2.368,.189,u,1.396,v,cedar)
      for(const y of [.332,.431,2.121])box(g,.197,.041,.215,u,y,v,oldGold)
      box(g,.286,.218,.281,u,2.468,v,dark)
      box(g,.381,.171,.441,u,2.603,v,wooden)
    }
    box(g,.187,.154,1.626,u,2.682,0,dark)
    box(g,.216,.213,1.241,u,2.273,0,dark)
    box(g,.114,1.748,.693,u,1.202,0,frame)
    for(let j=-2;j<=2;j++)box(g,.145,1.704,.064,u,1.217,j*.134,cedar)
    n.block(u,0,.221,1.072,-.128,2.548)
    // A short bracket projects the shade clear of the lintel.
    const lampX=u+s*.337
    box(g,.063,.067,.411,lampX,2.605,.584,oldGold)
    chochin(g,lampX,2.238,.742,.384,s===1?'茶寮':'汀',true,.094)
    const [a,b]=n.at(lampX,.742)
    ctx.lamp(a,2.117,b,'#ffcb7a',1.212,3.371)
  }
  for(const v of [-.424,.424]){
    box(g,3.799,.186,.186,0,2.266,v,dark)
    box(g,3.926,.274,.251,0,2.641,v,wooden)
  }
  box(g,3.092,.29,.632,0,2.439,0,frame)
  for(let i=-7;i<=7;i++)box(g,.046,.284,.833,i*.193,2.449,0,cedar).rotation.z=i%2?-.524:.471
  hipRoof(g,{at:[0,2.79,0],width:4.453,depth:2.293,rise:.783,lift:.166,skin:'#394446',cap:'#333d3e',under:'#583a24',rim:'#342e2b',trim:'#b77c46',detail:1,ornament:false})
  board(g,1.644,.417,0,2.44,.563,badge('汀 の 茶 寮','','#253e33','#f6d28c',{ratio:4.13,mincho:true}),0,.426,false,oldGold)
  if(main)noren(g,0,2.163,.529,2.212,.444,3,clothArt('茶寮汀','',tea,pale,true))
  const col=main?'#8c4d2a':'#734630'
  for(const y of [1.037,1.743])box(g,.143,.062,.103,-1.269,y,.464,oldGold)
  board(g,.296,1.013,-1.271,1.39,.537,badge(main?'抹茶と和菓子':'庭園入口','',col,pale,{vertical:true,mincho:true,ratio:.294}),0,.254)
  n.cover(0,0,4.225,2.115,2.861)
  ctx.stone(box(g,2.308,.079,1.327,0,.013,0,slate))
  n.floor(0,0,2.315,1.347,.052,'stone')
}
export function parasol(p,x,y,z,r=1.64,h=2.32,tint=dye){
  const g=group(p,x,y,z)
  cyl(g,.156,.247,0,.117,0,slate)
  cyl(g,.033,h+.431,0,(h+.431)/2,0,cedar,12)
  for(const Y of [h+.359,h+.437,h-.39])cyl(g,.074,.062,0,Y,0,frame,10)
  const pos=(u,v,dy=0)=>{
    const a=u*Math.PI*2,d=r*(1-v)
    return [Math.cos(a)*d,h+.461*Math.sin(v*HALF)*.932-.023*Math.cos(32*a)+dy,Math.sin(a)*d]
  }
  quilt(g,64,7,pos,tint)
  quilt(g,64,2,(u,v)=>pos(u,.102+v*.046,.011),pale)
  for(let i=0;i<32;i++){
    const t=i/32
    for(let k=0;k<4;k++){
      const a=pos(t,k/4,-.016),b=pos(t,(k+1)/4,-.016)
      rod(g,a,b,.009,fence,5)
    }
    if(i%2===0)rod(g,[0,h-.392,0],pos(t,.43,-.008),.011,earth,5)
  }
  cyl(g,.081,.135,0,h+.467,0,black,10)
  return g
}
function machiai(ctx,p){
  const [x,z]=[63.884,16.798]
  parasol(p,x,0,z-.431)
  for(const s of [-1,1])for(const k of [-1,1])box(p,.115,.412,.107,x+.979*s,.201,z+.218*k,dark)
  box(p,2.614,.122,.645,x,.412,z,wooden)
  box(p,2.357,.027,.655,x,.484,z,dye)
  box(p,2.341,.21,.027,x,.396,z+.328,dye)
  for(const s of [-1,1]){
    box(p,.687,.052,.512,x+.582*s,.524,z,tea,.022)
    box(p,.682,.012,.517,x+.582*s,.529,z,pale)
  }
  ctx.nav.block(x,z-.156,2.656,1.021,-.12,1.176,'縁台')
  ctx.nav.cover(x,z,2.21,2.01,2.51)
  ctx.lamp(x,1.115,z-.883,'#ff7c43',.82,3.21)
}
function stepping(ctx,p,points,w,seed){
  const r=random(seed)
  const arc=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
  ctx.land.line(points,w,'path')
  const count=Math.ceil(arc.getLength()/.696)
  for(let i=0;i<=count;i++){
    const t=i/count,X=arc.getPointAt(t),D=arc.getTangentAt(t)
    const off=(i%2?1:-1)*(.119+r()*.127)
    const x=X.x+D.z*off,z=X.z-D.x*off
    const rock=cyl(p,.326+r()*.057,.091,x,-.009,z,gray[i%6],7)
    rock.scale.set(1.39,.844+r()*.146,.784+r()*.159)
    rock.rotation.y=Math.atan2(D.x,D.z)+r()*.849-.391
    ctx.stone(rock)
    if(i%3===1)ctx.garden.tuft(X.x-D.z*off*3.39,X.z+D.x*off*3.39,.229,.169)
  }
  // Flat stones are a few centimetres above the gravel, avoiding camera bob.
}
function plants(ctx,r){
  const g=ctx.garden
  for(const [x,z,h,v] of [
    [55.424,16.654,6.434,'maple'],[57.658,16.388,5.133,'sakura'],[61.799,16.473,5.271,'green'],
    [67.283,16.123,6.471,'green'],[70.037,15.81,5.813,'maple'],
    [55.222,25.631,5.694,'maple'],[55.419,31.691,6.917,'sakura'],
    [59.248,32.443,5.721,'green'],[62.396,28.781,5.213,'maple'],
    [68.373,30.568,5.473,'sakura'],[71.382,31.809,5.536,'green']
  ]){
    g.tree(x,z,h,v)
    for(let i=0;i<7;i++){
      const a=r()*6.28
      g.tuft(x+Math.cos(a)*.481,z+Math.sin(a)*.481,.321,.224+r()*.351)
    }
  }
  for(const [x,z] of [[55.287,18.473],[72.319,20.35],[72.313,25.914],[70.671,30.686],[61.888,32.342]]){
    for(let i=0;i<7;i++)g.bamboo(x+r()*.883-.418,z+r()*1.814-.818,4.624+r()*3.47)
  }
  for(const [x,z,w] of [[57.448,16.747,1.377],[56.726,18.911,1.078],[55.236,26.343,.921],[58.643,27.799,1.097],[58.247,30.934,1.863],[63.19,18.724,1.176],[68.462,17.023,1.322],[63.256,28.647,1.149],[63.059,32.591,1.224],[70.442,30.341,1.577],[66.43,32.601,1.32]]){
    for(let i=0;i<4;i++){
      const a=r()*6.28,dx=x+.49*Math.sin(a),dz=z+.491*Math.cos(a)
      g.shrub(dx,dz,w*(.42+r()*.351),.32+r()*.383,.02)
      g.tuft(dx+.331,dz+.287,.36,.278)
    }
    g.stone(x,z,w,w*(.562+r()*.468),-.182)
    ctx.nav.block(x,z,.71*w,.697*w,-.21,w*.667,'景石')
  }
}
export function roji(ctx){
  const p=group(ctx.root)
  p.name='汀の露地'
  const r=random(17983)
  for(const [a,b] of [[54.196,59.057],[61.583,73.254]])fenceLine(ctx,p,[(a+b)/2,0,14.963,2],b-a,1.318,r)
  for(const [a,b] of [[14.963,27.316],[29.854,33.521]])fenceLine(ctx,p,[54.196,0,(a+b)/2,-1],b-a,1.022,r)
  fenceLine(ctx,p,[63.692,0,33.521,0],18.999,1.322,r)
  fenceLine(ctx,p,[73.134,0,24.211,1],18.631,1.716,r)
  gate(ctx,p,[60.32,0,14.963,2])
  gate(ctx,p,[54.196,0,28.585,-1],false)
  ctx.land.rect(53.612,73.562,14.338,34.348,'garden')
  ctx.land.rect(49.319,53.675,13.287,37.363,'sand')
  ctx.land.line([[60.319,12.793],[60.319,16.032]],2.263,'sand')
  ctx.land.line([[52.15,28.585],[55.198,28.585]],2.146,'sand')
  stepping(ctx,p,[[60.321,15.99],[60.257,16.688],[58.363,18.127],[56.225,20.388],[55.694,22.214],[55.721,23.533],[56.187,23.533]],1.674,481)
  stepping(ctx,p,[[60.26,16.634],[61.952,17.864],[64.504,17.678]],1.233,715)
  stepping(ctx,p,[[55.014,28.583],[56.484,28.583],[58.624,29.787],[60.538,30.95],[64.214,30.945],[66.144,29.428],[66.144,29.13]],1.748,827)
  stepping(ctx,p,[[56.386,28.572],[56.226,26.304],[55.989,24.899],[55.737,23.515]],1.329,167)
  machiai(ctx,p)
  for(const [x,z,k] of [[56.522,25.109,.761],[56.991,21.327,.739],[60.314,18.897,.747],[59.986,27.918,.903],[57.374,30.063,.618],[65.144,31.742,.748],[68.816,29.089,.811],[67.871,16.947,.761]])toro(ctx,p,x,0,z,k)
  plants(ctx,r)
  freeze(p)
}

