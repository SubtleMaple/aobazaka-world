// Composite two printed map leaves at the same physical scale. Redraw the
// mountain margin, tunnel and shoreline in their six-metre shared strip.
// This function is embedded in the offline route reader and replay.
export function drawMaps(c,scale,ox,oz,media,sheet,eastSheet){
 c.save()
 c.translate(ox,oz);c.scale(scale,scale)
 const join=79
 for(const [ix,g] of [sheet,eastSheet].entries()){
   const lo=ix?join:g.x,hi=ix?g.x+g.w:join
   c.save()
   c.beginPath();c.rect(lo-.5/scale,g.z,hi-lo+1/scale,g.h);c.clip()
   c.drawImage(media[ix],g.x,g.z,g.w,g.h)
   c.restore()
 }
 const polygon=(points,fill,edge=null,w=.2)=>{
   c.beginPath();for(const [x,z] of points)c.lineTo(x,z)
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
 }
 c.lineCap='round';c.lineJoin='round'
 const bank=[[81.6,-68],[82.5,-63],[81.68,-60.1],[82.66,-56.8],[81.05,-51.88],[82.72,-47.1],
  [81.71,-43.1],[82.56,-40.5],[85.5,-36.91],[85.41,-32.72],[89.82,-29.74],[91.38,-25.33]]
 const pass=[[77.84,-68],...bank,[92.5,-19],[86,-11],[87,-6],[93.8,-2.1],[94.93,4.61],[101.33,6.89],[101.14,9.85],
   [85.55,20],[84.18,29.8],[81.18,36.9],[84.37,41.41],[82.63,51.48],[81.83,59],[78.81,64],[76.21,64],
   [74.62,51.12],[76.06,38.13],[74.08,32.78],[75.46,23.81],[72.35,17.8],[72.43,11.6],[74.25,5.69],
   [73.82,-9.26],[76.67,-16.19],[74.72,-25.11],[77.35,-31.44],[75.7,-39.8],[76.11,-50.89],[78.74,-60.38]]
 polygon(bank,null,'#eae9cf',2.1)
 const shade=c.createLinearGradient(74,-8,90,-10)
 shade.addColorStop(0,'#c4d2a3');shade.addColorStop(1,'#aec593')
 polygon(pass,shade)
 c.save();c.clip()
 for(let i=0;i<7;i++){
   const pts=[]
   for(let j=0;j<93;j++){
     const z=-70+1.52*j
     pts.push([72.1+i*3.39+1.14*Math.sin(z*.302+i*.478)+.721*Math.sin(z*.666),z])
   }
   polygon(pts,null,'#71946754',.192)
 }
 let seed=30581
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647}
 for(let i=0;i<306;i++){
   const x=73.5+rand()*19,z=rand()*137-69
   if(Math.abs(z-8.32)<2.65)continue
   const h=.92+2.48*rand()
   const ink=['#628865','#8eab75','#3c6855','#95ac75'][i%4]
   polygon([[x-h*.46,z],[x,z-h],[x+h*.46,z]],ink)
   polygon([[x,z-.13],[x,z-h],[x+h*.46,z]],'#345d513d')
 }
 c.restore()
 const cut=[[71.85,8.329],[106.3,8.32]]
 polygon(cut,null,'#ab987a',4.04)
 polygon(cut,null,'#fff8e8',3.464)
 c.setLineDash([.81,.91])
 polygon(cut,null,'#1c3f45',.332)
 c.setLineDash([])
 c.font='700 2.42px "Yu Mincho","SimSun",serif'
 c.textAlign='center';c.textBaseline='middle'
 c.lineWidth=.68;c.strokeStyle='#fff8e8';c.fillStyle='#214651'
 c.strokeText('八 幡 隧 道',89.3,8.29,19)
 c.fillText('八 幡 隧 道',89.3,8.29,19)
 c.setLineDash([1.18,.666])
 polygon([[59.9,32.81],[81.39,32.81],[92,32.81]],null,'#457d79a3',.59)
 c.restore()
}

