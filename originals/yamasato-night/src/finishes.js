import * as T from 'three'
import {paint,surface,metal,random,group,box,rod} from './kit.js'

// Draw the grain on the long axis of each board, including water marks and saw cuts.
function grain(seed,kind){
  const rand=random(seed)
  const wood=kind==='wood', plaster=kind==='plaster'
  return paint(512,512,(c,w,h)=>{
    const img=c.createImageData(w,h)
    const octaves=[3,8,19,44,120].map((scale,i)=>{
      const n=wood ? Math.max(2,Math.floor(scale/8)):scale, m=wood?scale*2:scale
      const pix=Float32Array.from({length:m*n},()=>rand()-.5)
      return (u,v)=>{
        const x=u*n,y=v*m,a=Math.floor(x),b=Math.floor(y),fx=x-a,fy=y-b
        const p=(x,y)=>pix[((x%n+n)%n)+((y%m+m)%m)*n]
        return ((1-fx)*p(a,b)+fx*p(a+1,b))*(1-fy)+((1-fx)*p(a,b+1)+fx*p(a+1,b+1))*fy
      }
    })
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      let u=i/w,v=j/h
      let a=octaves[0](u,v),b=octaves[1](u,v)
      if(wood) v+=.023*a+.008*b
      let grey=213+a*29+b*26+(rand()-.5)*(wood?26:40)
      for(let k=2;k<5;k++)grey+=octaves[k](u,v)*21
      if(wood)grey+=Math.sin(v*420+27*a)*9-64*Math.pow(Math.max(0,Math.sin(v*867+a*31+b*7)),14)
      if(plaster) grey-=Math.max(0,-a-b-.23)*55
      const p=(j*w+i)*4
      img.data[p]=grey+3; img.data[p+1]=grey; img.data[p+2]=grey-4; img.data[p+3]=255
    }
    c.putImageData(img,0,0)
    for(let i=0;i<(wood?1900:490);i++){
      c.fillStyle=i%3 ? 'rgba(35,26,21,.095)':'rgba(255,249,219,.19)'
      c.fillRect(rand()*w,rand()*h,wood?rand()*100:rand()*2,wood?.7:rand()*22)
    }
  })
}
const grainMap=grain(1722,'wood'),coat=grain(971,'plaster'),patina=grain(44,'stone')
export const wood=surface('Weathered cedar','#85604a',.87,0,grainMap,[2.8,.94],.003)
export const beam=surface('Eaves','#59443b',.79,0,grainMap,[3,.85],.004)
const vgrain=paint(512,512,c=>{ c.translate(512,0); c.rotate(Math.PI/2); c.drawImage(grainMap.image,0,0) })
export const upright=surface('Sugi posts','#806249',.83,0,vgrain,[.86,2.84],.004)
export const plaster=surface('Lime plaster','#d4be98',.9,0,coat,[2.2,2.75],.005)
export const stone=surface('Block wall','#908e7e',.9,0,patina,[1.72,1.72],.006)
export const tin=surface('Painted steel','#737971',.64,.35,patina,[2,2],.002)
export const roofMetal=metal('#48494b',.65,.45)
export const agedSteel=metal('#6c685a',.61,.51)
export const dark=metal('#25282a',.83,.07)
export const glass=metal('#344043',.3,.15)
export const cableMat=metal('#141721',.89,.09)
export const terracotta=metal('#885143',.88,.01)

export function poleLine(p,points,r,m,n=8) {
  for(let i=0;i<points.length-1;i++) rod(p,points[i],points[i+1],r,m,n)
}
export function downpipe(p,x,z,h,zoff=0,m=tin) {
  poleLine(p,[[x,.21,z+.19],[x,.31,z],[x,h-.48,z],[x,h-.14,z+zoff],[x,h,z+zoff]],.048,m)
  for(let y=.55;y<h-.4;y+=1.22) {
    rod(p,[x,y,z],[x,y+.054,z],.062,agedSteel)
    box(p,.045,.041,.17,x,y,z-.07,agedSteel)
  }
}

// A soft occlusion footprint. It stays on the ground when the camera orbits.
const ao=paint(160,160,(c,w,h)=>{
  const d=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
    const x=Math.abs((i%w)/w-.5)*2,z=Math.abs(Math.floor(i/w)/h-.5)*2
    const falloff=Math.hypot(Math.max(x-.46,0),Math.max(z-.46,0))/.54
    d.data[4*i+3]=Math.round(255*Math.max(0,1-falloff)**2)
  }
  c.putImageData(d,0,0)
})
export function contact(p,x,y,z,w,d,opacity=.52){
  const o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ao,transparent:true,opacity,depthWrite:false}))
  o.rotation.x=-Math.PI/2
  o.position.set(x,y,z)
  o.renderOrder=1
  p.add(o)
  return o
}
