import {paint,random} from '../kit.js'
import {circle,rectangle,text,line,poly,serif} from './graphics.js'

// The painting runs across joined leaves of a gilt folding screen. Keep
// the small misregistrations of the leaf, ink strokes and vermilion seal.
let painting
export function byobu(){
  if(painting)return painting
  const r=random(7124)
  painting=paint(2048,822,(c,w,h)=>{
    const paper='#f7eed2',sumi='#252d30',red='#d44125'
    const wash=c.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#e3bc66');wash.addColorStop(.41,'#f6d68c');wash.addColorStop(1,'#a88448')
    rectangle(c,0,0,w,h,wash)
    for(let i=-1;i<19;i++)for(let j=-1;j<8;j++){
      const x=i*116+44,y=j*116+39
      rectangle(c,x,y,115,115,r()>.58?'#8656321d':'#fff6bf22')
    }
    for(let j=0;j<26;j++){
      const x=w*r(),y=h*r()
      rectangle(c,x,y,114+r()*519,6+r()*22,'#fae6b14b')
    }
    circle(c,1313,272,179,'#cf4928')
    for(let j=0;j<3;j++){
      const col=['#9c8058','#826d4f','#625c4b'][j]
      const pts=[[0,h]]
      for(let i=-1;i<=150;i++){
        const y=464+107*j+84*Math.cos(i*.077+j*4.272)+24*Math.sin(.391*i)+31*r()
        pts.push([i*14,y])
      }
      pts.push([w,h]);poly(c,pts,col+'8f')
      for(let k=0;k<96;k++)rectangle(c,w*r(),543+57*j+r()*122,26+r()*284,2+r()*11,'#f6cf7e7a')
    }
    const twig=(x,y,dir,size,depth)=>{
      const a=x+size*Math.cos(dir),b=y+size*Math.sin(dir)
      const lineW=Math.max(2,size*.079)
      line(c,[[x,y],[(x+a)/2+size*.054,(y+b)/2],[a,b]],sumi,lineW)
      if(depth<2)for(let i=0;i<38;i++){
        const u=a+size*(r()-.5)*1.625,v=b+size*(r()-.65)*.733
        line(c,[[a,b],[u,v]],'#1d3c34',2.31+r()*3.18)
        circle(c,u,v,4+r()*5.23,i%3===0?'#3f5638':'#27483b')
      }
      if(depth>0){
        twig(a,b,dir-.418-r()*.431,size*.693,depth-1)
        twig(a,b,dir+.496+r()*.243,size*.63,depth-1)
        if(depth>2)twig(a,b,dir+.141,size*.847,depth-1)
      }
    }
    poly(c,[[-82,822],[153,626],[319,572],[366,453],[271,374],[-69,327],[-77,261],[296,321],[467,403],[513,531],[361,713],[292,822]],sumi)
    for(let k=0;k<33;k++)line(c,[[r()*210,803],[131+r()*221,639],[339+92*r(),529],[327+r()*145,413],[112+r()*194,311]],'#ad87404b',r()*7)
    twig(26,368,-.235,262,4);twig(349,622,-.087,173,4)
    twig(1997,571,-2.419,161,3)
    for(const [x,y,k] of [[1041,417,1.239],[1334,532,.913],[1558,301,.733]]){
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(-.262)
      c.beginPath();c.moveTo(-15,10);c.bezierCurveTo(71,28,75,-51,123,-33)
      c.lineWidth=11;c.strokeStyle=paper;c.stroke()
      circle(c,123,-33,12,paper);circle(c,123,-39,6,red)
      circle(c,128,-34,2.4,sumi)
      poly(c,[[131,-38],[194,-29],[132,-28]],sumi)
      line(c,[[-33,3],[-172,43]],sumi,3)
      line(c,[[-33,7],[-159,57]],sumi,2)
      poly(c,[[26,-5],[-73,12],[-142,32],[-33,-20]],sumi)
      poly(c,[[38,1],[78,-73],[58,-212],[32,-142],[-17,-77],[-54,2]],'#eddbb4')
      poly(c,[[37,2],[3,-97],[-102,-151],[-202,-133],[-111,-82],[-83,-15],[-28,18]],paper)
      for(let j=0;j<8;j++){
        poly(c,[[-127+13*j,-131],[-208+j*14,-159-10*Math.sin(j*.465)],[-101+15*j,-146]],sumi)
      }
      for(let i=0;i<4;i++)line(c,[[-43+8*i,-67],[-53+9*i,-12]],'#9c805872',2)
      c.restore()
    }
    for(let j=0;j<7;j++){
      const a=w*r(),b=136+r()*151
      line(c,[[a-22,b],[a-8,b+2],[a,b+9],[a+11,b-1],[a+27,b-2]],sumi,2.4)
    }
    for(let i=0;i<4;i++)text(c,'松風閑日'[i],1883,82+i*69,62,sumi,64,'center',serif,500)
    rectangle(c,1859,335,46,52,red);text(c,'汀',1882,360,36,paper,42)
    for(let i=0;i<32000;i++)rectangle(c,r()*w,r()*h,1+r()*3,1+r()*2,r()>.3?'#fff8de20':'#4d37231a')
  })
  return painting
}

