import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {EYE} from '../src/world/plan.js'
import {viewHash,readView} from '../src/player/flight.js'

// A starting point for manual inspection, independent of the current scan.
// Units and axes match the lens readout, including below-ground elevations.
const bookmarks=[
  ['翡翠桥 · 河岸通道','从下游沿步道穿桥，留意头顶横梁、灯座与栏杆。',[39.271,-.855,17.657],[39.231,-.942,5.816]],
  ['翡翠桥 · 梁底','仰头查看桥板下沿，再慢慢后退到洞口。',[39.21,-.855,12.794],[39.08,.08,8.78]],
  ['桥头坡道','沿车道和两侧人行道上桥，核对路面、护栏和灯杆。',[28.725,EYE,9.542],[46.594,1.329,9.478]],
  ['青叶坂站 · A1','从楼梯中段抬头，检查地面与阶梯上方的遮挡。',[4.663,-1.545,27.412],[5.294,-1.59,28.966]],
  ['青叶坂站 · A2','面朝出入口，往返查看楼梯墙体、顶棚和街面。',[14.45,-2.515,22.25],[12.62,-1,22.25]],
  ['水之宫站 · B1','走近出入口，检查盲道和第一段台阶的衔接。',[218.602,.8826,11.477],[217.936,.018,10.237]],
  ['水之宫 · 海堤','绕到长椅侧面及下方，查看椅脚与平台的接触。',[132.2,1.709,3.36],[134.95,.52,1.18]],
  ['海滨站前 · 座椅','查看椅侧扶手、木板端头和脚座。',[213.12,EYE,9.372],[212.592,.67,12.549]],
  ['海岸通 · 单车','绕行观察支架落地位置和车轮。',[161.552,EYE,8.717],[160.916,.691,10.741]],
  ['白灯塔 · 回廊','观察塔身、楼梯、入口上方和外廊的衔接。',[246.388,12.237,-37.678],[245.373,10.57,-38.233]],
  ['八幡隧道 · 西口','走近拱面，查看楔形拱石和内衬接缝。',[70.61,EYE,8.32],[74.458,2.31,8.32]],
  ['山里民宿 · 楼梯','沿楼梯侧面检查木踏板、梯身与扶手。',[22.63,2.19,-47.62],[24.07,1.73,-45.73]],
  ['山里民宿 · 唱机','检查唱机底座与木柜台面的接缝。',[22.54,4.15,-47.87],[22.60,3.92,-49.06]],
  ['青叶通 · 远景','向前和向后缓行，观察店铺收边、招牌和电线。',[-28.317,EYE,-17.528],[5,2,-17]],
  ['便利店 · 雨夜灯箱','从侧面看灯箱端盖和转角，再从下方看灯具。',[11.355,EYE,-8.198],[8.994,3.491,-6.168],21.7,2],
  ['绿町 · 雨后巷口','检查近处栏杆和远处门窗的反光。',[-27.85,EYE,-18.72],[-26.291,2.426,-20.522],18.4,2]
]
function camera(eye,target,hour=11.5,weather=0){
  const [x,y,z]=eye,[a,b,c]=target
  const yaw=Math.atan2(x-a,z-c),pitch=Math.atan2(b-y,Math.hypot(x-a,z-c))
  const hash=viewHash({x,y,z},yaw,pitch,{hour,weather})
  assert.ok(readView(hash),'Invalid report camera '+hash)
  return hash
}
export const checkpoints=bookmarks.map(([title,message,eye,position,hour,weather])=>({
  title,message,position,eye,kind:'view',severity:'manual',view:camera(eye,position,hour,weather)
}))
export function inspectView(f){
  const [x,y,z]=f.position
  if(f.eye)return camera(f.eye,f.position)
  if(f.kind==='clearance'){
    // The finding records the feet. Aim at the obstacle from the side
    // to reveal both its underside and the floor below.
    const h=Math.min(f.clearance,EYE)
    return camera([x+.58,y+h*.72,z+.69],[x,y+f.clearance-.08,z])
  }
  return camera([x+.62,y+.22,z+.71],f.position)
}
// Local-only dock. A regular build contains no destination selector on the
// street; the QA window can be moved or hidden without touching the game.
export function inspectionGame(html,report){
  const points=[...report.findings,...checkpoints].map((f,i)=>{
    const lens=readView(f.view)
    return {id:'stop-'+(i+1),title:f.title||f.message.slice(0,32),lens,h:lens.hour,w:lens.weather}
  })
  const boot='<script>window.firstVisit=location.hash.slice(1);history.replaceState(null,"","#qa")</script>'
  const dock=readFileSync(new URL('inspection-dock.html',import.meta.url),'utf8')
    .replace('__VISITS__',()=>JSON.stringify(points).replace(/</g,'\\u003c'))
  return html.replace('<head>',()=>'<head>'+boot).replace('</body>',()=>dock+'</body>')
}
export function inspectionHtml(report){
  const data=JSON.stringify({...report,checkpoints}).replace(/</g,'\\u003c')
  return readFileSync(new URL('inspection.html',import.meta.url),'utf8')
    .replace('/*@data*/',()=>data)
}
