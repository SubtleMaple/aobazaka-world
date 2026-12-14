import {develop} from './render/paper.js'
import {Navigation} from './player/navigation.js'
import {sight} from './render/sight.js'
import {paving} from './render/paving.js'
import {lighting} from './render/lighting.js'
import {visibility,LightField} from './render/lightfield.js'
import {noiseTex,floor} from './render/ground.js'
import {weather} from './render/weather.js'
import {groundCover,hills} from './world/land.js'
import {garden} from './world/trees.js'
import {gulls} from './world/gulls.js'
import {records} from './places/records.js'
import {motors,parkingLines} from './places/motors.js'
import {square} from './places/square.js'
import {bus} from './places/bus.js'
import {edges} from './places/edges.js'
import {park} from './places/park.js'
import {railway} from './places/railway.js'
import {roji} from './places/roji.js'
import {teahouse} from './places/tea.js'
import {pond} from './places/pond.js'
import {postOffice} from './places/post.js'
import {laundry} from './places/laundry.js'
import {quarters} from './places/quarters.js'
import {sento} from './places/sento.js'
import {market} from './places/market.js'
import {ramen} from './places/ramen.js'
import {shrine} from './places/shrine.js'
import {hillside} from './places/hillside.js'
import {riverside} from './places/river.js'
import {terrace} from './places/shore/terrace.js'
import {fishMarket} from './places/shore/market.js'
import {kissaten} from './places/shore/coffee.js'
import {village} from './places/shore/village.js'
import {fishery} from './places/shore/fishing.js'
import {inlet} from './places/shore/inlet.js'
import {lighthouse} from './places/shore/beacon.js'
import {cut} from './places/shore/cut.js'
import {terrain} from './places/shore/terrain.js'
import {seafront} from './places/shore/quay.js'
import {group} from './kit.js'
import {seven} from './places/seven.js'
import {yamada} from './places/yamada.js'
import {komorebi} from './places/komorebi.js'
import {yamasato} from './places/yamasato.js'
import {metro} from './places/metro/platform.js'

// Build the same districts and collision surfaces for WebGL and the
// offline geometry audits. The latter stop before GPU lighting and culling.
export async function buildWorldGeometry(scene,pass,climate,progress=()=>{}){
  const root=group(scene),subway=group(scene)
  const nav=new Navigation(),field=new LightField()
  const uni={...climate.uni,umbrellaOpen:{value:0},trainPosition:{value:.78},grain:{value:noiseTex()}}
  const update=[],ranges=[]
  function range(node,x,z,far){
    ranges.push({node,x,z,far})
  }
  const noMirror=new WeakSet()
  function dry(node){node.traverse(o=>noMirror.add(o))}
  const ctx={actions:[],events:[],land:groundCover(),noMirror,dry,root,subway,nav,uni,update,range,lamp:field.lamp,climate,opening:0}
  ctx.garden=garden(ctx)
  uni.stoneMirror={value:pass.reflection}
  ctx.stone=paving(ctx)
  uni.soil={value:ctx.land.texture}
  await progress(14,'青葉坂二丁目')
  seven(ctx)
  await progress(31,'緑町・山田酒店')
  yamada(ctx)
  await progress(41,'木漏れ日の家')
  komorebi(ctx)
  await progress(53,'山里の夜')
  yamasato(ctx)
  await progress(65,'地下鉄・青葉坂駅')
  metro(ctx)
  await progress(70,'川辺・宵の橋')
  nav.entrances=nav.holes.slice()
  hills(ctx)
  riverside(ctx,pass)
  hillside(ctx)
  await progress(74,'青葉八幡宮')
  shrine(ctx)
  await progress(76,'緑町・月見屋')
  ramen(ctx)
  market(ctx)
  await progress(77,'山手町・富士乃湯')
  sento(ctx)
  await progress(78,'山手の住宅地')
  quarters(ctx)
  laundry(ctx)
  postOffice(ctx)
  pond(ctx)
  teahouse(ctx)
  roji(ctx)
  railway(ctx)
  park(ctx)
  await progress(80,'坂道と町の灯')
  edges(ctx)
  bus(ctx)
  square(ctx)
  await progress(81,'八幡隧道')
  terrain(ctx)
  cut(ctx)
  seafront(ctx)
  lighthouse(ctx)
  inlet(ctx)
  fishery(ctx)
  await progress(82,'水ノ宮・海岸通り')
  village(ctx)
  kissaten(ctx)
  fishMarket(ctx)
  terrace(ctx)
  motors(ctx)
  records(ctx)
  ctx.garden.finish()
  await progress(84,'街灯と木漏れ日')
  scene.updateMatrixWorld(true)
  return {ctx,field,ranges}
}

export async function createModel(renderer,scene,pass,climate,progress){
  const {ctx,field,ranges}=await buildWorldGeometry(scene,pass,climate,progress)
  const {root,subway,nav,uni,update}=ctx
  const atlas=visibility(renderer,root,nav.covers)
  Object.assign(uni,atlas.uni,{lightField:{value:field.bake()}})
  // Moving birds are deliberately absent from the baked shadow atlas.
  gulls(ctx)
  const light=lighting(uni,renderer.capabilities.reversedDepthBuffer)
  light.apply(root);light.apply(subway,true)
  subway.traverse(o=>o.layers.set(1))
  floor(scene,pass.reflection,nav,uni,parkingLines)
  const rain=weather(scene,uni,nav.covers)
  await progress(90,'刷り上がる街並み')
  ctx.trimmedPixels=develop(scene)
  const cull=sight(ctx)
  await progress(93,'空と雨音')
  // Visibility follows the lens. Only the physical visitor can trip door
  // sensors, board trains or hold open the platform gates.
  function frame(t,dt,p,visitor=p){
    const {x,z,y}=p
    cull(p)
    for(const task of update)task(t,dt,p,visitor)
    for(const o of ranges)o.node.visible=Math.hypot(x-o.x,z-o.z)<o.far
    scene.fog.color.copy(uni.fogTint.value);scene.fog.density=uni.fogDensity.value
    light.update(uni.streetLamps.value)
    rain(uni.rain.value,y+1.585,x,z)
  }
  return {nav,ctx,frame,root,subway}
}
