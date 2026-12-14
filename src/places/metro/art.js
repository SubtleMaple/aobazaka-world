import {paint,group,box,rod,M,lamp} from '../../kit.js'
import {text,rectangle,circle,arrow,board,sans} from '../../world/graphics.js'

const ink='#13212c',yellow='#ffca24',cream='#fffdf0'
const cache=new Map()
export function sign(top,sub,id='Q',direction=null){
  const key=[top,sub,id,direction].join('|')
  if(!cache.has(key))cache.set(key,paint(1110,216,(c,w,h)=>{
    const exit=/^[AB]/.test(id)
    const bg=exit?yellow:ink,fg=exit?ink:cream
    rectangle(c,0,0,w,h,bg)
    rectangle(c,0,0,w,9,exit?ink:yellow)
    if(id[0]==='Q'){
      circle(c,114,112,82,yellow);circle(c,114,112,57,bg)
      text(c,'Q',114,94,59,cream,83,'center','Arial',900)
      text(c,id.slice(1)||'14',114,141,46,cream,83,'center','Arial',800)
    }else{
      rectangle(c,20,26,173,169,fg)
      text(c,id,106,117,115,bg,146)
    }
    const width=direction==null?844:674
    text(c,top,232,84,95,fg,width,'left')
    text(c,sub,235,166,41,fg,width,'left','Arial,'+sans,600)
    if(direction!=null)arrow(c,1003,112,direction,fg,122)
  }))
  return cache.get(key)
}
export function ceilingSign(p,x,y,z,angle,w,map,opposite=null,hang=.43){
  const h=w*216/1110
  const a=board(p,w,h,x,y,z,map,angle,.58,opposite,M.black,.105)
  for(const dx of [-w*.385,w*.385]){
    rod(a,[dx,h/2,0],[dx,h/2+hang,0],.016,M.iron)
    box(a,.086,.024,.076,dx,h/2+hang,0,M.steel)
  }
}
export function stationName(){
  const key='platform'
  if(!cache.has(key))cache.set(key,paint(1400,410,(c,w,h)=>{
    rectangle(c,0,0,w,h,cream)
    text(c,'青  葉  坂',w/2,92,125,ink,w*.61)
    text(c,'あ お ば ざ か　　Aobazaka',w/2,197,50,ink,w*.6)
    rectangle(c,0,247,w,57,yellow)
    circle(c,116,131,94,yellow);circle(c,116,131,67,ink)
    text(c,'Q',116,104,60,cream,110)
    text(c,'14',116,161,53,cream,96)
    text(c,'西緑町  Nishimidoricho',35,356,46,ink,473,'left')
    text(c,'水ノ宮  Mizunomiya',w-48,356,46,ink,470,'right')
    arrow(c,w-72,274,0,ink,54)
  }))
  return cache.get(key)
}
export function tube(p,x,y,z,width,angle=0,ceiling=0){
  const a=group(p,x,y,z);a.rotation.y=angle
  box(a,width+.12,.073,.265,0,.046,0,'#88857c')
  for(const s of [-1,1]){
    rod(a,[-width/2,-.022,s*.066],[width/2,-.022,s*.066],.033,lamp('#fff3d3',2.02),10)
    box(a,.052,.086,.231,s*width/2,-.005,0,M.steel)
    if(ceiling>0)rod(a,[s*width*.37,.065,0],[s*width*.37,ceiling,0],.014,M.iron,8)
  }
}
