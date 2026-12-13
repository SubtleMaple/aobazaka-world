// A lightweight, WebGL-free field guide for the local build.
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {places} from '../src/player/places.js'
import {trail} from './trail.mjs'
import {album,photos} from './catalog.mjs'

const {sheet,eastSheet}=JSON.parse(await readFile('renders/gallery/grids.json','utf8'))
// The same ordered, collision-tested paths as the game. Walking in the
// opposite direction can produce a slightly different route through a block.
async function walkData(){
 for(const file of ['work/accept/pairs.json','verification/paths.json']){
   let test
   try{test=JSON.parse(await readFile(file,'utf8'))}
   catch(error){if(error.code==='ENOENT')continue;throw error}
   if(test.failed.length||test.metrics.length<614)continue
   const legs=new Map(test.metrics.map(item=>[item.name,item.length]))
   const data={}
   for(const a of ['start',...places.map(p=>p.id)]){
     const row=data[a]={}
     for(const b of places.map(p=>p.id)){
       const key=(a==='start'?a:a+'0')+' → '+b+'0'
       if(a!==b&&!Number.isFinite(legs.get(key)))throw Error('Missing path '+key)
       row[b]=a===b?0:+legs.get(key).toFixed(5)
     }
   }
   return data
 }
 return null
}
const walks=await walkData()
const trace=walks?await trail():{html:'',code:'',style:'',button:''}
const pad=n=>String(n).padStart(2,'0')
const time=h=>pad(Math.trunc(h))+':'+pad(Math.round(h*60)%60)
const file=p=>'gallery/'+p.name+'.jpg'
const info=p=>time(p.h)+'　·　'+['晴','薄雾','雨'][p.w]
const style=await readFile(new URL('guidebook.css',import.meta.url),'utf8')
const code=await readFile(new URL('guidebook-client.js',import.meta.url),'utf8')
const plate=[
 {title:'青叶坂 · 山城街区',path:'gallery/map-town.png'},
 {title:'水之宫 · 海岸通',path:'gallery/map-sea.png'}
]
const refs=album.map(p=>({path:file(p),title:p.title,t:info(p),place:places.find(q=>p.id===q.id)?.name||'散步拾遗'}))
for(const p of plate)refs.push({...p,place:'街区地图',t:'点击地图上的编号可查阅景点'})
const picture=(p,classes='',load=false)=>`<button class="photo ${classes}" type="button" data-ref="${p.index}" aria-label="放大 · ${p.title}">
  <img ${load?'fetchpriority="high"':'loading="lazy"'} src="${file(p)}" width="1920" height="1080" alt="${p.title}">
  <span>${p.title}<small>${info(p)}</small></span></button>`
const locations=places.map(p=>`<article id="${p.id}" class="place ${p.east?'sea':'town'} ${p.original?'original':''}" tabindex="-1">
 <div class="copy"><div class="index"><i>${pad(p.index)}</i> ${p.area} ${p.original?'<b>原景</b>':''}</div>
 <h3>${p.name}</h3><div class="alt">${p.jp}　·　${p.en}</div><p>${p.copy}</p></div>
 ${photos.filter(t=>p.id===t.id).map(o=>picture(o)).join('\n')}
</article>`).join('\n')
const pins=east=>{
 const s=east?eastSheet:sheet
 return places.filter(p=>p.east===east).map(p=>{
   const x=(100*(p.pin[0]-s.x)/s.w).toFixed(4),z=(100*(p.pin[1]-s.z)/s.h).toFixed(4)
   return `<a href="#${p.id}" class="pin" style="left:${x}%;top:${z}%" aria-label="${p.index} · ${p.name}" title="${p.name}"><span>${p.name}</span></a>`
 }).join('')
}
const maps=plate.map((m,i)=>`<figure><figcaption><em>${i?'Q15':'Q14'}</em> ${m.title}
 <button type="button" data-ref="${album.length+i}">放大查看 ↗</button></figcaption>
 <div class="board"><img width="2028" height="1716" src="${m.path}" alt="${m.title} 导览地图">${pins(!!i)}</div></figure>`).join('\n')
const stops=selected=>places.map(p=>`<option value="${p.id}" data-end="${p.points[0][0]}" data-zone="${p.east?'sea':'town'}"${p.id===selected?' selected':''}>${pad(p.index)}　${p.name}</option>`).join('')
const ruler=walks?`<section class="ruler" id="distance" aria-label="步行路程">
 <div class="destinations">
 <label>从哪里走<select id="from"><option value="start" data-end="起始街角" data-zone="town">起始街角</option>${stops('hill')}</select></label>
 <button type="button" id="swap" aria-label="交换起点与终点" title="交换起点与终点">⇄</button>
 <label>走到哪里<select id="to">${stops('metro')}</select></label></div>
 <div class="mileage"><output id="estimate" for="from to"></output>
 <small>按普通步速每秒 1.63 米估算，沿途不停留，全程步行。</small>${trace.button}</div>
</section>`:''
const page=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>青葉坂散歩帖　山城与海岸的二十四景</title>
<meta name="description" content="从雨夜便利店一路走到海，24 处景点，2 张地图，56 张实景。">
<style>${style}\n${trace.style}</style></head>
<body id="top">
<header class="line"><a class="brand" href="#top"><i>坂</i> 青葉坂<span>散歩帖</span></a>
 <div class="route" aria-hidden="true"><span>青葉坂</span> <b></b> <span>水ノ宮</span></div>
 <a class="enter" href="../dist/index.html">进入 3D 世界　↗</a></header>
<main>
<section class="cover">
 <div class="intro">
 <div class="romaji">AOBAZAKA　<span>／</span>　MIZUNOMIYA</div>
 <h1>青葉坂<sup>二<br>十<br>四<br>景</sup></h1>
 <h2>从山里，走到海边。</h2>
 <p>循着灯光走下山坡，在街角借一把伞。去海边，可以沿河走到八幡隧道，也可以坐一趟青叶线，听海浪渐渐盖过雨声。</p>
 <nav><a href="#maps">看地图　↓</a><a href="#spots">翻阅图册　↓</a><a href="journey.html">实走回放　↗</a></nav>
 </div>
 ${picture(album[0],'hero',true)}
</section>
<section class="maps" id="maps">
 <div class="chapter"><h2>街区地图</h2><span>M A P S　／　01–02</span></div>
 <p>点选图中的编号，翻到对应的景点。穿过八幡隧道就能从山城走到海边，搭乘地铁则从青叶坂站直达水之宫站。</p>
 <div class="leaves">${maps}</div>
</section>
${ruler}
<div class="travel">
 <div class="stamp">Q<span>14</span></div>
 <div><h2>推荐路线　从山里去看海</h2>
 <p>在街角按 <kbd>Tab</kbd> 打开手帖，选择「从山里去看海」。跟随导览走回山屋，再经便利店和青叶坂站前往白砂滨。想自己走，按 <kbd>P</kbd> 暂停带路，按 <kbd>X</kbd> 结束路线。</p></div>
 <a href="../dist/index.html">出发　↗</a>
</div>
<section id="spots">
 <div class="chapter"><h2>小镇二十四景</h2><span>F I E L D　N O T E S　／　01–24</span></div>
 <nav id="filter" aria-label="按地区筛选"><div>
 <button type="button" data-area="" aria-pressed="true">全部 <sub>24</sub></button>
 <button type="button" data-area="original" aria-pressed="false">五处原景 <sub>05</sub></button>
 <button type="button" data-area="town" aria-pressed="false">青叶坂 <sub>16</sub></button>
 <button type="button" data-area="sea" aria-pressed="false">水之宫 <sub>08</sub></button></div>
 <a href="#maps">地图 ↑</a></nav>
 ${locations}
</section>
<section id="more"><div class="chapter"><h2>散步拾遗</h2><span>D E T A I L S　／　01–08</span></div>
 <div class="details">${album.slice(photos.length).map(o=>picture(o)).join('')}</div></section>
</main>
<footer class="line"><small>青葉坂 散歩帖　·　场景内第一人称取景</small><a href="#top">回到页首　↑</a></footer>
<dialog id="viewer" aria-label="全屏浏览">
 <div class="deck"><div class="slide"><img alt="" id="large" src="gallery/first.jpg"></div>
 <div class="toolbar">
 <button id="previous" type="button" aria-label="上一张">←</button>
 <div><span id="caption"></span><small id="exposure"></small></div>
 <button id="next" type="button" aria-label="下一张">→</button>
 <button id="close" type="button" aria-label="关闭">✕</button>
 </div></div>
</dialog>
${trace.html}
<script>const refs=${JSON.stringify(refs)},walks=${JSON.stringify(walks)};\n${code}\n${trace.code}</script></body></html>`
await mkdir('renders',{recursive:true})
await writeFile('renders/guide.html',page)

