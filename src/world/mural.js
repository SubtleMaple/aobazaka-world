import {paint,random} from '../kit.js'
import {rectangle,circle,line,poly,text,serif} from './graphics.js'

// A one-off panorama for the old sento. Paint the sea, Fuji, wind-swept
// pines and sailboats at full scale, then glaze it with a grid of tiles.
let image
export function fuji(){
  if(image)return image
  const r=random(8971)
  image=paint(2048,768,(c,w,h)=>{
    const ink='#163442',cream='#f8edd4',foam='#f0ead8',red='#d8563b'
    const sky=c.createLinearGradient(0,0,0,514)
    sky.addColorStop(0,'#367fa1');sky.addColorStop(.48,'#83c7c4');sky.addColorStop(1,'#fce4a5')
    rectangle(c,0,0,w,h,sky)
    circle(c,1400,211,120,'#e36440')
    for(let j=0;j<66;j++){
      const x=w*r(),y=r()*335,d=r()*490+120
      line(c,[[x-d*.32,y+2.4],[x,y],[x+d*.33,y]],j%3?'#f4ffea50':'#173a4718',r()*3+1)
    }
    for(const [x,y,l] of [[110,158,495],[554,196,352],[1475,145,312],[1716,249,424],[51,278,491],[1169,288,409]]){
      for(let i=0;i<11;i++){
        const u=x+r()*l
        rectangle(c,u,y-r()*31,82+r()*216,2+r()*9,'#f8e7cdb5')
      }
    }
    function volcano(x,y,a,b,col){
      const left=[[0,0],[.072,-.064],[.137,-.124],[.239,-.242],[.299,-.333],[.374,-.51],[.449,-.744],[.485,-.927],[.534,-.997]]
      const right=[[.578,-.984],[.602,-1],[.629,-.985],[.642,-.99],[.694,-.8],[.774,-.55],[.861,-.345],[1,-.18],[1.13,-.064],[1.23,0]]
      const coords=p=>[x+a*p[0],y+b*p[1]]
      const outline=left.concat(right).map(coords)
      poly(c,outline,col)
      line(c,outline,ink,3)
      c.save();c.beginPath()
      for(const v of outline)c.lineTo(...v)
      c.closePath();c.clip()
      for(let i=0;i<166;i++){
        const t=r(),X=x+a*t
        const top=coords([.564+r()*.055,-1.045])
        const [u,v]=top
        const toX=(X-u)*.7+u,toY=y-b*(.134+r()*.587)
        poly(c,[[u,v],[toX-12,toY],[toX*.57+X*.43,(toY+y)/2],[X,y],[X+1+r()*61,y],[toX+7,toY+3]],r()>.46?'#14394d45':'#dae2cb38')
      }
      poly(c,[[x,y-b*1.1],[x,y-b*.655],...Array.from({length:126},(_,k)=>{
        const q=k/125
        return [x+a*q,y-b*(.69+r()*.099+.06*Math.cos(q*48))]
      }),[x+a,y-b*1.11]],cream)
      for(let j=0;j<96;j++){
        const t=.431+r()*.36
        const u=x+a*t,v=y-b*(.69+r()*.25)
        poly(c,[[u,v],[u+(t-.593)*602,v+21+r()*151],[u+r()*31,v+15]],j%5===1?'#48687967':foam)
      }
      c.restore()
    }
    volcano(157,505,1397,408,'#486e8a')
    for(let j=0;j<4;j++){
      const pts=[[0,531]]
      for(let x=0;x<2082;x+=14){
        const y=353+41*j+58*Math.sin(x*.002+.215)+38*Math.sin(x*.008+j*3)+14*r()
        pts.push([x,y])
      }
      pts.push([2070,552])
      poly(c,pts,['#6a9690','#407678','#345d69','#204552'][j])
    }
    const sea=c.createLinearGradient(0,482,0,h)
    sea.addColorStop(0,'#b8dbce');sea.addColorStop(.26,'#5da8ad');sea.addColorStop(1,'#2b7089')
    rectangle(c,0,484,w,h,sea)
    for(let j=0;j<1500;j++){
      const x=r()*w,y=488+r()*280
      rectangle(c,x,y,3+r()*119,.8+r()*3.1,Math.abs(x-1390)<(y-389)*.61?'#eedaa2aa':j%4?'#ebf9ec66':'#123a5160')
    }
    function sail(x,y,k){
      c.save();c.translate(x,y);c.scale(k,k)
      poly(c,[[-77,-6],[79,-8],[59,7],[-54,7]],ink)
      poly(c,[[-32,-28],[31,-28],[48,-9],[-33,-7]],'#915344')
      line(c,[[-16,-4],[-16,-146]],ink,4)
      poly(c,[[-11,-145],[64,-43],[-12,-32]],cream)
      poly(c,[[-24,-131],[-61,-36],[-21,-40]],'#edc48c')
      for(let i=0;i<7;i++)rectangle(c,-60+r()*77,12+r()*39,34+r()*28,2,'#f8eedba6')
      c.restore()
    }
    sail(1267,597,.742);sail(640,538,.456);sail(1483,681,1.047)
    for(let i=0;i<12;i++){
      const x=1071+r()*730,y=40+r()*219
      line(c,[[x-21,y-8],[x-7,y-5],[x,y],[x+7,y-6],[x+17,y-8]],ink,2.4)
    }
    function pine(x,y,k,flip){
      c.save();c.translate(x,y);c.scale(flip*k,k)
      function branch(x,y,x2,y2,w){
        line(c,[[x,y],[(x2+x)*.458,y2+33],[x2,y2]],ink,w)
        line(c,[[x,y-1],[(x2+x)*.458,y2+30],[x2,y2-2]],'#754730',w*.53)
      }
      function tuft(x,y,d){
        for(let j=0;j<28;j++){
          const a=r()*6.283,v=d*r()
          const u=x+v*Math.sin(a),t=y+v*.295*Math.cos(a)
          c.beginPath();c.ellipse(u,t,d*(.24+r()*.21),d*.157,r()*.35-.175,0,6.284)
          c.fillStyle=j<12?'#133d42':j<22?'#345849':'#47755b';c.fill()
          for(let m=0;m<9;m++){
            const h=r()*4.98+.57
            line(c,[[u,t],[u+Math.sin(h)*d*.33,t+Math.cos(h)*d*.23]],'#153e3988',2.3)
          }
        }
      }
      branch(-34,43,99,-204,43)
      branch(99,-204,177,-436,24)
      for(const [u,t,X,Y,d] of [[28,-139,266,-192,116],[84,-241,-37,-277,133],[116,-327,264,-346,91],[142,-342,33,-399,81],[157,-419,201,-458,118],[56,-171,187,-254,72]]){
        branch(u,t,X,Y,11);tuft(X,Y,d)
      }
      c.restore()
    }
    for(const s of [1,-1]){
      c.save();if(s<0){c.translate(w,0);c.scale(-1,1)}
      for(let i=0;i<13;i++){
        const x=36*i,y=548+11*i+r()*31
        poly(c,[[x-66,813],[x-39,y+12],[x+32,y-18],[x+96,y+28],[x+113,803]],i%3?'#31535a':ink)
      }
      c.restore()
      pine(s>0?34:w-82,649,s>0?1.237:.901,s)
      pine(s>0?237:w-229,694,.57,s)
    }
    for(let j=0;j<42000;j++){
      rectangle(c,r()*w,r()*h,.71+r()*3,.61+r()*2,r()>.5?'#fff8df29':'#0c2e391c')
    }
    rectangle(c,1811,566,68,119,red)
    text(c,'青',1845,601,49,cream,52,'center',serif);text(c,'葉',1845,653,49,cream,52,'center',serif)
    for(let j=0;j<w;j+=32){
      rectangle(c,j,0,1.44,h,'#1c423d82');rectangle(c,j+1.51,0,1.02,h,'#fffee355')
    }
    for(let j=0;j<h;j+=32){
      rectangle(c,0,j,w,1.46,'#20374780');rectangle(c,0,j+1.58,w,1.08,'#ffffed63')
    }
  })
  return image
}

