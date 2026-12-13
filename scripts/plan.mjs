import {open} from './session.mjs'
import {writeFile} from 'node:fs/promises'
const {page,browser}=await open({width:645,height:383})
try{
 const {data,img}=await page.evaluate(()=>{
  const {nav}=window.qa.world
  const size=12,canvas=document.createElement('canvas')
  canvas.width=160*size;canvas.height=140*size
  const c=canvas.getContext('2d')
  c.scale(size,size);c.translate(77,75)
  c.fillStyle='#e5e5df';c.fillRect(-80,-80,170,150)
  c.fillStyle='#aacdd6';c.fillRect(38,-80,10,150)
  c.fillStyle='#fff';c.fillRect(-75,6,155,7);c.fillRect(11,-36,6,98);c.fillRect(-32.9,-50,5.8,100)
  c.fillRect(-58,-20,69,5);c.fillRect(-58,32.5,91,5)
  c.fillRect(38,-20.3,10,3.6);c.fillRect(38,34.1,10,3.8)
  c.fillStyle='#e2915a'
  for(const f of nav.holes)if(f.x<34)c.fillRect(f.x0,f.z0,f.w,f.d)
  const data=nav.blocks.filter(b=>b.top>0&&b.bottom<1.6)
  for(const {x,z,x0,z0,w,d,r,vx,vz,label} of data){
   c.fillStyle=c.strokeStyle=/樹|杉|竹/.test(label)?'#669465':'#556379'
   if(r==null)c.fillRect(x0,z0,w,d)
   else {
     c.lineWidth=Math.max(.082,r*2);c.lineCap='round'
     c.beginPath();c.moveTo(x,z);c.lineTo(x+vx,z+vz);c.stroke()
   }
  }
  c.lineWidth=.061;c.textAlign='center';c.textBaseline='top';c.font='1.05px Arial'
  for(let j=-70;j<=80;j+=5){
   c.strokeStyle=j%10===0?'#e977528f':'#a351333d';c.beginPath()
   c.moveTo(-78,j);c.lineTo(80,j);c.moveTo(j,-79);c.lineTo(j,65);c.stroke()
   if(j%10===0)for(let t=-70;t<=80;t+=10){
     c.fillStyle='#ed7042'
     c.fillText(j+','+t,j,t)
   }
  }
  c.lineWidth=.191;c.strokeStyle='#d22727'
  const [x,u,y,b]=nav.bounds
  c.strokeRect(x,y,u-x,b-y)
  return {data,img:canvas.toDataURL()}
 })
 await writeFile('work/layout.json',JSON.stringify(data,null,1))
 await writeFile('work/layout.png',Buffer.from(img.split(',')[1],'base64'))
}finally{await browser.close()}

