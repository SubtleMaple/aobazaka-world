// Verify route geometry independently of the UI, then exercise the local book.
import {chromium} from 'playwright'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {places} from '../src/player/places.js'
import {HOME} from '../src/world/plan.js'

const read=async file=>JSON.parse(await readFile(file,'utf8'))
const {routes,details}=await read('renders/gallery/walk-lines.json')
const survey=await read('renders/gallery/aerial.json').catch(()=>null)
const positions={start:[HOME[0],HOME[1],0]}
for(const spot of places)positions[spot.id]=spot.points[0][1]
const distance=([x,z,y],[u,v,h])=>Math.hypot(x-u,z-v,y-h)
const extents=[1,1,0,0]
let paths=0,vertices=0,high=-1,low=1
const inspect=([x,z,y])=>{
  if(!survey)return
  const m=survey.matrix
  if(x<34&&y<-.25)y=0
  const r=i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]
  const u=.5*(1+r(0)/r(3)),v=.5*(1-r(1)/r(3))
  extents[0]=Math.min(extents[0],u);extents[1]=Math.min(extents[1],v)
  extents[2]=Math.max(extents[2],u);extents[3]=Math.max(extents[3],v)
}
for(const [key,from] of Object.entries(positions)){
  for(const stop of places){
    if(key===stop.id)continue
    const pts=routes[key][stop.id]
    assert.ok(distance(pts[0],from)<.003)
    assert.ok(distance(pts.at(-1),positions[stop.id])<.03)
    for(const p of pts){
      high=Math.max(high,p[2]);low=Math.min(low,p[2])
      inspect(p);vertices++
    }
    paths++
  }
}
assert.equal(paths,576)
assert.equal(paths,details.count)
assert.equal(vertices,details.events)
assert.ok(high>=10.6&&low<=-7.26)
if(survey)assert.ok(extents.every(o=>o>.001&&o<.999),JSON.stringify(extents))
const dir='work/trails'
const size=[[1440,900],[390,844],[844,390],[768,960],[320,600]]
await mkdir(dir,{recursive:true})
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',args:['--disable-gpu']})
const screens=[],errors=[],network=[]
try{
 for(const [width,height] of size){
   const mobile=width<900
   const page=await browser.newPage({offline:true,viewport:{width,height},isMobile:mobile,hasTouch:mobile})
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
   page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
   const hit=id=>page.locator('#'+id).click({timeout:3000})
   const get=attr=>page.getAttribute('#route-map','data-'+attr)
   const scrub=async v=>page.locator('#line-position').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'))},v)
   const capture=async id=>{
     await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
     // Compare the visible screenshot. Local file origins do not support
     // pixel readback from the display canvas that contains the map leaves.
     const screen=await page.screenshot({path:dir+'/'+width+'-'+id+'.jpg',quality:91})
     const state=await page.evaluate(async snapshot=>{
       const chart=document.getElementById('route-map'),box=document.getElementById('trail')
       const rect=chart.getBoundingClientRect()
       const shot=new Image();shot.src='data:image/jpeg;base64,'+snapshot;await shot.decode()
       const small=document.createElement('canvas');small.width=278;small.height=164
       const c=small.getContext('2d')
       c.drawImage(shot,rect.x,rect.y,rect.width,rect.height,0,0,278,164)
       const sample=c.getImageData(0,0,278,164).data
       let unique=new Set()
       for(let j=0;j<sample.length;j+=32)unique.add(sample[j]+sample[j+1]*256)
       return {colors:unique.size,clipX:box.scrollWidth-box.clientWidth,clipY:box.scrollHeight-box.clientHeight,
         grade:chart.dataset.height,meters:chart.dataset.meters,layer:chart.dataset.layer,mode:chart.dataset.follow}
     },screen.toString('base64'))
     screens.push({width,height,id,...state})
     assert.ok(state.clipX<=1&&state.clipY<=1&&state.colors>150,JSON.stringify(state))
   }
   await page.goto(new URL('../renders/guide.html#distance',import.meta.url).href)
   await hit('open-line')
   await page.waitForSelector('#trail[open]',{timeout:4100})
   assert.equal(await get('meters'),'0.000')
   await hit('play-line')
   await page.waitForFunction(()=>Number(document.getElementById('route-map').dataset.meters)>1,null,{timeout:3500})
   await hit('play-line')
   await scrub(8020);await capture('map')
   await scrub(10000)
   assert.equal(await get('height'),'-7.260')
   assert.match(await page.textContent('#osd'),/地下站内/)
   await hit('follow-line')
   assert.equal(await get('follow'),'true')
   await capture('station')
   if(survey){
     await hit('air-view')
     await page.waitForSelector('#route-map[data-layer=air]',{timeout:5000})
     await capture('arrival')
     await hit('fit-line')
     await capture('town')
     await hit('lamp-view')
     await page.waitForSelector('#route-map[data-layer=lamp]',{timeout:5000})
     await capture('dusk')
     await hit('plan-view')
     assert.equal(await get('layer'),'map')
   }
   await page.keyboard.press('Escape')
   assert.ok(!await page.isVisible('#trail'))
   await page.selectOption('#to','hill')
   assert.ok(!await page.isVisible('#open-line'))
   await page.selectOption('#to','beacon')
   await hit('open-line')
   await page.waitForSelector('#trail[open]')
   const walk=routes.hill.beacon
   let along=0,inside=0
   for(let i=1;i<walk.length;i++){
     const d=distance(walk[i],walk[i-1])
     if(walk[i-1][0]<84&&walk[i][0]>96)inside=along+d/2
     along+=d
   }
   assert.ok(inside>0)
   await scrub(Math.round(inside/along*10000))
   assert.match(await page.textContent('#osd'),/八幡隧道/)
   const track=await page.locator('#profile').boundingBox()
   const u=track.x+track.width*.51,v=track.y+track.height*.5
   if(mobile)await page.touchscreen.tap(u,v)
   else await page.mouse.click(u,v)
   assert.ok(Math.abs(Number(await get('meters'))-169.5)<1.1)
   await capture('cross')
   if(survey){
     await hit('air-view')
     await page.waitForSelector('#route-map[data-layer=air]',{timeout:5000})
     await capture('aerial')
     await hit('follow-line')
     await scrub(9072)
     await capture('sea')
   }
   await scrub(10000)
   assert.ok(Number(await get('height'))>10.6)
   await hit('quit-line')
   await page.selectOption('#from','start')
   await page.selectOption('#to','seven')
   await hit('open-line')
   await scrub(5000)
   await capture('doors')
   await page.close()
   console.log(width,height,screens.length,'OK')
 }
 assert.deepEqual([...errors,...network],[])
 const report={paths,vertices,low,high,aerial:!!survey,extents,screens,errors,network}
 await writeFile(dir+'/report.json',JSON.stringify(report,null,2)+'\n')
 console.log(paths,vertices,low,high,extents)
}finally{await browser.close()}

