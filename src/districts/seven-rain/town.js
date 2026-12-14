import * as T from 'three'
import {random,group,box,cyl,rod,cable,paint,mesh,lamp} from './kit.js'
import {streetArt,foliage} from './townArt.js'

const half=Math.PI/2
const ink='#282638',lead='#495164',trim='#8a8c96',pearl='#cccbc4'
const gray='#85818c',rust='#a34d49',wood='#6c4542'

// Tiled brick, sprayed concrete, and ceramic cladding. Surface UVs are in
// world metres, so they continue around piers and storeys without stretching.
function frontageMaterials(){
  const rand=random(1066)
  const masonry=(base,tw,th,stagger)=>{
    const tex=paint(512,512,c=>{
      c.fillStyle=base;c.fillRect(0,0,512,512)
      for(let j=0;j<512/th;j++)for(let i=-1;i<512/tw;i++){
        const y=j*th,x=i*tw+(stagger&&j%2?tw*.5:0)
        c.fillStyle='rgba(21,21,34,'+rand()*.15+')'
        c.fillRect(x,y,tw,th)
        c.fillStyle='#07061332';c.fillRect(x,y,tw,1.6);c.fillRect(x,y,1.6,th)
        c.fillStyle='#fffaf928';c.fillRect(x,y+th-1,tw,1)
      }
      for(let j=0;j<7800;j++){
        c.fillStyle=rand()>.5?'#12121817':'#fff8f81c'
        c.fillRect(rand()*512,rand()*512,.4+rand()*2,.5+rand()*1.3)
      }
      for(let j=0;j<400;j++){
        c.fillStyle='#16152a09';c.fillRect(rand()*512,rand()*512,2+rand()*12,4+rand()*102)
      }
    })
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    const mat=new T.MeshStandardMaterial({map:tex})
    mat.userData.period=[2.4,2.4]
    return mat
  }
  return [masonry('#a17e78',64,16,true),masonry('#b4b5b0',128,128,false),
          masonry('#8a8497',32,32,false),masonry('#d3c2ab',32,16,false),masonry('#6b7681',256,64,false)]
}

export function town(p,block,lampAt){
  const rand=random(3506),art=streetArt(),leaf=foliage()
  const facades=frontageMaterials()
  const root=group(p)
  root.name='青葉坂二丁目'
  const choose=n=>Math.floor(rand()*n)
  const warm=lamp('#ffbd78',.8),ice=lamp('#b4e5ef',.68),red=lamp('#ec4041',1.2)
  const curtains=new Map()
  for(const [k,label] of [[0,'やきとり'],[6,'中華そば']]){
    const t=paint(1024,128,c=>{
      c.fillStyle=k===0?'#8a3339':'#42303b';c.fillRect(0,0,1024,128)
      c.fillStyle='#c29171';c.fillRect(0,108,1024,3);c.fillRect(0,115,1024,1)
      c.font='bold 65px "Yu Mincho",serif';c.textAlign='center'
      c.fillStyle='#efc491'
      for(let i=0;i<4;i++)c.fillText(label[i],128+i*256,82)
      for(let x=0;x<1024;x+=18){
        c.fillStyle='#19223a30';c.fillRect(x,0,8,128)
        c.fillStyle='#f4a89413';c.fillRect(x+1,0,2,128)
      }
    })
    curtains.set(k,new T.MeshBasicMaterial({map:t}))
  }

  // Register local axis-aligned extents transformed by the building's rotation.
  function occupy(g,x,z,w,d,height){
    const v=g.localToWorld(new T.Vector3(x,0,z))
    const m=g.matrixWorld.elements
    block(v.x,v.z,Math.abs(m[0])*w+Math.abs(m[8])*d,Math.abs(m[2])*w+Math.abs(m[10])*d,height)
  }
  function pot(g,x,z,scale=1){
    const h=.37*scale
    const basket=rand()<.6?rust:pearl
    cyl(g,h*.54,h,x,h*.5,z,basket,8)
    cyl(g,h*.64,h*.12,x,h*.93,z,basket,8)
    cyl(g,h*.53,.012,x,h,z,ink,8)
    leaf(g,x,h*1.57,z,h*2,h*1.8)
    occupy(g,x,z,h*1.3,h*1.3)
  }
  function tree(x,z,h){
    const a=group(root,x,0,z)
    occupy(a,0,0,1.15,1.15)
    box(a,1.18,.38,1.18,0,.19,0,gray)
    box(a,1.22,.07,1.22,0,.38,0,trim)
    box(a,1.05,.04,1.05,0,.42,0,ink)
    for(let i=0;i<6;i++){
      const u=i*1.047
      leaf(a,.37*Math.cos(u),.6,.37*Math.sin(u),.61,.57)
    }
    mesh(a,new T.CylinderGeometry(.063,.13,h*.73,8),0,h*.365,0,ink)
    for(let i=0;i<9;i++){
      const u=i*2.4,t=i/10.5
      const y=h*(.51+.46*t),x=Math.cos(u)*h*.21*(1-t),z=Math.sin(u)*h*.21*(1-t)
      rod(a,[0,y*.69,0],[x*.91,y,z*.91],.042,ink,5)
      leaf(a,x,y,z,h*(.41-.13*t),h*.32)
    }
  }

  // Ground and balcony units use the actual bearing surface as datum.
  // High-mounted condensers are fixed to two cantilever brackets.
  function aircon(g,x,level=0,mount='ground'){
    const wall=mount==='wall'
    const a=group(g,x,wall?level:level+.461,wall?.261:.23)
    box(a,.9,.58,.37,0,0,0,pearl)
    box(a,.92,.035,.4,0,.294,0,trim)
    box(a,.018,.56,.012,.169,0,.188,gray)
    art(a,16,.505,.505,-.134,0,.192)
    box(a,.17,.046,.008,.307,.184,.19,'#496995')
    for(const v of [-1,1]){
      box(a,.062,.054,.43,v*.3,-.315,0,lead)
      if(wall){
        box(a,.073,.502,.079,v*.3,-.221,-.253,trim)
        rod(a,[v*.3,-.453,-.231],[v*.3,-.334,.136],.019,lead,7)
      }else box(a,.08,.124,.284,v*.3,-.399,-.013,trim)
    }
    if(mount==='ground'){
      for(let i=0;i<7;i++)box(a,.165,.008,.015,.31,-.08-i*.02,.191,lead)
      cable(a,[[.45,-.08,-.08],[.542,-.13,-.05],[.578,-.07,-.015],[.574,.46,-.02],[.58,.69,-.25]],.025,trim,10)
      cyl(a,.056,.074,.58,.691,-.211,lead,9).rotation.x=half
    }else rod(a,[.408,0,0],[.408,0,-.309],.025,lead,7)
  }
  function entrance(g,x){
    const a=group(g,x,0,.05)
    a.name='二丁目・通用口'
    box(a,1.16,2.3,.116,0,1.15,0,ink)
    art(a,18,1.04,2.13,0,1.16,.062)
    for(const y of [.933,1.117])box(a,.035,.038,.074,.35,y,.073,trim)
    box(a,.04,.29,.07,.35,1.025,.11,pearl)
    box(a,1.46,.098,.46,0,.049,.14,trim)
    box(a,1.53,.103,.73,0,2.43,.27,lead)
    box(a,.73,.045,.135,.1,2.367,.233,ice)
    box(a,.285,.41,.212,.813,1.17,.01,lead)
    box(a,.225,.033,.024,.813,1.25,.12,ink)
    box(a,.09,.044,.02,.87,1.09,.12,gray)
    box(a,.05,.015,.01,.74,1.1,.12,red)
  }
  function pipe(g,x,h){
    cyl(g,.056,h,x,h/2,.084,lead,8)
    for(let i=.57;i<h;i+=2.84){
      cyl(g,.069,.048,x,i,.084,trim,8)
      box(g,.06,.046,.118,x,i,.024,lead)
    }
  }

  // Shaded shopfronts with a projecting shingle and, at the eateries,
  // individually hung paper lanterns and split noren below the eaves.
  function shop(g,w,k){
    const hasDoor=w>7.35
    const sw=w-(hasDoor?2.98:1.03)
    const dx=hasDoor?-.99:0
    const a=group(g,dx,0,.084)
    const traditional=k===0||k===6
    const tone=[rust,'#3c6867','#4b6488','#5896bf','#985b63','#3c8572','#813638',wood][k]
    box(a,sw+.21,3.1,.18,0,1.55,0,ink)
    art(a,24+k,sw,2.86,0,1.56,.095)
    for(const s of [-1,1])box(a,.11,3.07,.24,s*(sw/2+.059),1.55,.066,traditional?wood:lead)
    box(a,sw+.33,.105,.51,0,3.1,.126,ink)
    box(a,sw+.34,.11,.28,0,.061,.091,gray)
    box(a,sw+.21,.091,.73,0,2.215,.428,tone).rotation.x=.252
    box(a,sw+.21,.117,.06,0,2.077,.775,tone)
    box(a,sw+.181,.021,.052,0,2.013,.776,pearl)
    if(traditional){
      rod(a,[-sw/2,2.043,.68],[sw/2,2.043,.68],.027,wood,8)
      for(const s of [-1,1])box(a,.042,.127,.044,s*(sw/2-.042),2.068,.68,ink)
    }
    for(let i=0;i<4;i++){
      const x=sw*(i-1.5)*.25
      box(a,.034,2.03,.052,x+sw*.125,1.148,.117,traditional?wood:lead)
      if(traditional){
        const f=group(a,x,1.831,.68)
        f.rotation.z=(rand()-.5)*.05
        box(f,sw*.243,.461,.021,0,0,0,tone)
        const cloth=new T.PlaneGeometry(sw*.243,.461)
        const uv=cloth.attributes.uv
        for(let v=0;v<4;v++)uv.setX(v,(uv.getX(v)+i)*.25)
        mesh(f,cloth,0,0,.014,curtains.get(k))
      }
    }
    for(const u of [.233,.262])for(const y of [.925,1.215])
      box(a,.031,.038,.08,sw*u,y,.103,lead)
    box(a,.046,.35,.083,sw*.233,1.07,.147,pearl)
    box(a,.045,.36,.079,sw*.262,1.07,.14,trim)
    if(traditional){
      for(let i=-8;i<=8;i++){
        box(a,.041,.474,.072,i*sw/17,.359,.121,wood)
      }
      box(a,sw,.082,.12,0,.615,.144,wood)
      for(let i=-2;i<=2;i++)box(a,.03,.08,.22,i*sw/5,2.957,.187,ink)
    }
    if(hasDoor)entrance(g,w/2-1.58)
    if(traditional){
      for(const x of [-sw*.49,sw*.49]){
        const b=group(a,x,1.736,.874)
        box(b,.036,.041,.267,0,.311,-.08,ink)
        cyl(b,.016,.31,0,.319,0,ink,6)
        mesh(b,new T.SphereGeometry(.131,12,9),0,0,0,lamp('#ff7740',1.27)).scale.y=1.55
        for(const s of [-1,1])cyl(b,.078,.043,0,s*.19,0,ink,10)
        for(let i=-4;i<=4;i++)cyl(b,.136*Math.sqrt(1-(i/5)**2),.008,0,i*.04,0,wood,12)
      }
    }
    pot(a,-sw*.5+.17,.49,1.13)
    if(k===1||k===4||k===0)pot(a,-sw*.5+.64,.48,.72)
    if(k===4)for(let j=0;j<5;j++)pot(a,sw/2-j*.51,.53,.78+rand()*.44)
    const side=sw/2+.042
    for(const y of [3.39,4.93]){
      box(a,.186,.187,.136,side,y,-.047,lead)
      box(a,.075,.081,1.109,side,y,.478,lead)
    }
    box(a,.173,1.95,.649,side,4.165,1.306,ink)
    for(const s of [-1,1]){
      art(a,32+k,.584,1.86,side+.09*s,4.165,1.306,s*half)
    }
    box(a,.111,1.86,.02,side,4.165,1.635,k===3?ice:warm)
  }
  function garage(g,w){
    const sw=Math.min(w-3.7,5.86),x=-w*.5+sw*.5+.42
    art(g,17,sw,2.57,x,1.31,.021)
    for(const s of [-1,1])box(g,.075,2.59,.157,x+s*sw*.5,1.3,.081,lead)
    box(g,sw+.32,.18,.327,x,2.66,.121,gray)
    box(g,.78,.064,.107,x,2.55,.203,ice)
    entrance(g,w/2-1.62)
    if(w>10.75){
      // Leave the shutter clear, including the return of the piping.
      const u=w/2-3.157
      aircon(g,u)
      occupy(g,u,.225,.94,.45,1.17)
    }
  }
  function balcony(g,w,y,material,detail){
    const bw=w-.57
    box(g,bw+.024,.135,.91,0,y+.02,.411,trim)
    box(g,bw+.054,.071,.93,0,y-.079,.411,lead)
    box(g,bw-.136,.456,.108,0,y+.315,.803,material)
    box(g,bw+.014,.053,.096,0,y+1.051,.82,lead)
    box(g,bw+.012,.044,.129,0,y+.55,.803,trim)
    const n=Math.floor(bw/(detail?.29:.72))
    for(let i=0;i<=n;i++){
      box(g,.022,.49,.031,(i/n-.5)*(bw-.05),y+.796,.812,lead)
    }
    for(const s of [-1,1]){
      box(g,.124,.949,.846,(bw*.5-.062)*s,y+.552,.396,material)
      box(g,.14,.061,.873,(bw*.5-.062)*s,y+1.044,.393,lead)
    }
    if(detail&&y<=6.13){
      const x=-bw*.23
      for(const v of [-.359,.359]){
        box(g,.067,.324,.057,x+v,y+.434,.739,lead)
        box(g,.061,.049,.374,x+v,y+.384,.573,lead)
      }
      box(g,1.03,.29,.31,x,y+.541,.569,wood)
      box(g,1.07,.044,.34,x,y+.68,.568,trim)
      for(let i=0;i<4;i++)leaf(g,x-.369+i*.248,y+.84,.57,.41,.45+i*.044)
    }
  }
  function windows(g,w,n,style,detail,side=false){
    const modern=style===2||style===4
    const count=Math.max(2,Math.floor(w/(modern?2.48:2.91)))
    const pitch=(w-.67)/count
    for(let j=1;j<n;j++){
      const y=3.26+(j-1)*2.84
      const bal=!side&&(style===3||style===0||style===1)
      const ht=bal?2.06:1.44
      for(let i=0;i<count;i++){
        const x=(i-(count-1)*.5)*pitch,cy=y+(bal?1.2:1.49)
        const wid=Math.min(pitch*(side?.53:modern?.81:.68),2.35)
        const idx=rand()>(side?.76:.63)?8+choose(8):choose(8)
        if(detail||!side)box(g,wid+.094,ht+.11,.083,x,cy,.013,ink)
        art(g,idx,wid,ht,x,cy,.061)
        if(detail&&!bal)box(g,wid+.21,.081,.185,x,cy-ht/2-.02,.072,trim)
        if(detail&&i===count-1&&bal&&j%2===1){
          aircon(g,x+wid*.29,y+.0875,'balcony')
        }
      }
      if(bal)balcony(g,w,y,facades[style],detail)
      else if(!side)box(g,w+.015,.067,.156,0,y+.05,.067,lead)
    }
  }
  function rooftop(g,w,d,h,k,detail){
    const x=(k%2?1:-1)*w*.254
    box(g,w+.28,.161,d+.28,0,h,-d/2,ink)
    box(g,w+.35,.089,d+.35,0,h+.112,-d/2,trim)
    if(h<7&&detail){
      const rise=1.31
      const shape=new T.Shape()
      shape.moveTo(0,0);shape.lineTo(d,0);shape.lineTo(d*.5,rise);shape.closePath()
      const roof=new T.ExtrudeGeometry(shape,{depth:w,bevelEnabled:false})
      mesh(g,roof,-w/2,h+.147,0,facades[k]).rotation.y=half
      const angle=Math.atan2(rise,d*.5),span=Math.hypot(rise,d*.5)
      for(const s of [-1,1]){
        const b=group(g,0,h+.18+rise*.5,-d/2+s*d*.25)
        b.rotation.x=s*angle
        box(b,w+.75,.143,span+.35,0,0,0,lead)
        for(let x=-w/2-.25;x<w/2+.32;x+=.28)box(b,.094,.076,span+.39,x,.083,0,ink)
        box(b,w+.81,.137,.13,0,0,s*(span*.5+.185),ink)
      }
      box(g,w+.82,.25,.19,0,h+rise+.25,-d/2,ink)
    }else if(k===0||k===2){
      const z=-d*.47
      box(g,w*.4,1.73,d*.43,x,h+.965,z,facades[k])
      box(g,w*.42,.133,d*.47,x,h+1.88,z,lead)
      if(detail&&h>10){
        cyl(g,.927,1.43,-x,h+1.72,z,gray,14)
        for(const q of [1.021,1.74,2.447])cyl(g,.948,.08,-x,h+q,z,lead,14)
        for(const s of [-1,1])for(const t of [-1,1])box(g,.12,1,.12,-x+s*.56,h+.622,z+t*.56,ink)
      }
    }
    if(!detail)return
    const z=-1.93,xx=-w*.217
    cyl(g,.025,2.87,xx,h+1.57,z,lead,6)
    rod(g,[xx,h+2.8,z-1.06],[xx,h+2.8,z+.81],.019,ink,5)
    for(let i=0;i<6;i++){
      const zz=z-.93+i*.32
      box(g,1.27-i*.094,.024,.023,xx,h+2.8,zz,ink)
    }
    rod(g,[xx+.65,h+.141,z],[xx,h+1.62,z],.009,ink,5)
    rod(g,[xx-.65,h+.141,z],[xx,h+1.62,z],.009,ink,5)
    if(h>13)cyl(g,.068,.092,xx,h+3.051,z,red,6)
  }

  // The corner lots have fully modelled return walls. Unseen secondary
  // elevations farther down each road use the same window sheet without sills.
  const sideStreets=[]
  function lot(x,z,rot,w,d,n,style,k=-1,side=0,detail=true,serviceAtRear=false){
    const a=group(root,x,0,z);a.rotation.y=rot*half
    const h=3.32+(n-1)*2.84
    const wall=facades[style]
    // Retain the flats and common entrance over the new record shop.
    if(k===3){
      box(a,w,h-3.109,d,0,(h+3.109)/2,-d/2,wall)
      box(a,w,3.109,2.614,0,3.109/2,-9.693,wall)
      box(a,2.59,3.109,8.386,5.01,3.109/2,-4.193,wall)
      box(a,.238,3.109,8.386,-6.186,3.109/2,-4.193,wall)
      occupy(a,0,-9.669,w,2.662,3.104)
      occupy(a,5.008,-4.196,2.591,8.392,3.104)
      entrance(a,4.939)
      lampAt(x-4.974,2.182,z-.687,'#c3e8e8',1.011,3.964)
    }else{
      box(a,w,h-.28,d,0,(h+.28)/2,-d/2,wall)
      box(a,w+.027,.282,d+.027,0,.139,-d/2,lead)
      occupy(a,0,.108-d/2,w+.045,d+.28,h)
    }
    box(a,w+.096,.113,d+.096,0,3.219,-d/2,trim)
    if(z<72)sideStreets.push({a,w,d,n,style,h,x,z,rot,side,serviceAtRear})
    if(k>=0&&k!==3){
      shop(a,w,k)
      lampAt(x+Math.sin(rot*half),2.12,z+Math.cos(rot*half),k===0||k===6?'#ffb46f':'#a8d9ff',1.42,4.7)
    }
    else if(k<0)garage(a,w)
    if(detail)pipe(a,-w/2+.147,h)
    windows(a,w,n,style,detail)
    rooftop(a,w,d,h,style,detail)
    if(side!==0){
      const b=group(a,w*side/2,0,-d/2)
      b.rotation.y=side*half
      windows(b,d,n,style,detail,true)
      // The bookstore and record shop have narrow party-wall gaps.
      // Their ground-floor service doors and meters belong on the rear lane.
      if(detail&&!serviceAtRear){
        const edge=d*.5-.331
        pipe(b,edge,h)
        pipe(b,-edge,h)
        const entry=-d*.186
        entrance(b,entry)
        // Dimension the service bay from the jamb, not the end of the lot.
        // The short lots used to put the second unit and pipe on the door.
        for(let i=0;i<2;i++){
          const u=entry+1.577+i*1.143
          aircon(b,u)
          occupy(b,u,.234,.96,.477,1.178)
        }
        const sx=d*.27
        box(b,1.477,.833,.072,sx,1.79,.029,lead)
        art(b,7,1.41,.75,sx,1.79,.071)
        box(b,1.514,.041,.163,sx,2.176,.059,ink)
        box(b,1.53,.068,.16,sx,1.38,.062,lead)
        for(let i=-4;i<=4;i++)box(b,.031,.808,.036,sx+i*.164,1.79,.114,ink)
        for(let i=0;i<5;i++)box(b,.41,.372,.185,.21+i*.526,2.607,.071,trim)
        for(let i=0;i<5;i++){
          box(b,.295,.175,.19,.21+i*.526,2.64,.08,lead)
          box(b,.126,.064,.198,.21+i*.526,2.661,.081,gray)
        }
        for(let j=0;j<2;j++){
          const y=2.952-j*.072
          cable(b,[[-edge,y,.14],[-.37*edge,y-.085,.16],[0,y,.17],[edge*.53,y-.087,.18],[edge,y,.15]],.016,ink,17)
        }
        // A single clear address beside the door on every lot depth.
        box(b,.333,.432,.044,entry+.813,1.774,.019,lead)
        art(b,19,.31,.406,entry+.813,1.774,.047)
      }
    }
    return a
  }

  // West alley, the block behind the convenience store, and the two
  // opposite pavements. Width, depth, number of floors, cladding, shop.
  // Keep the shopfronts flanking the crossing. Break the old backdrop
  // apart for the western junction, the flower-shop lane and station plaza.
  lot(-13.59,2.6,0,7.18,10.84,2,0,0,1)
  lot(-22.32,2.27,0,9.12,9.9,4,2,2,1,true,true)
  lot(-10.26,-11.46,1,5.68,10.2,3,3,-1,1)
  lot(-23.65,-14.19,2,5.31,5.97,2,1,-1,1)
  lot(-7.95,-20.83,0,10.4,10.8,3,1,-1,-1)
  lot(3.87,-20.97,0,11.94,9.1,4,2,7,1)
  lot(-8.74,16.26,2,8.42,9.5,2,0,1,-1)
  lot(-19.94,16.37,2,12.61,11,4,2,3,-1,true,true)
  lot(8.94,43.04,1,9.12,10.19,4,4,-1,1)
  lot(8.41,53.27,1,10.2,10.98,2,1,2,1,false)
  lot(20.87,43.76,-1,10.2,9.81,3,2,1,-1)
  lot(20.5,-.99,-1,8.7,9.65,2,3,4,1)
  lot(20.23,-11.73,-1,10.5,11.28,4,2,5,1)
  lot(20.4,-24.68,-1,10.56,10.9,2,1,-1,1)
  lot(15.23,80.6,2,12.3,12.4,5,0,0,1,false)

  tree(-17.451,4.493,4.003)
  tree(-7.44,-13.761,4.88)
  tree(8.21,-13.9,3.98)
  tree(-.72,15.13,4.5)
  tree(8.18,15.1,4.02)
  tree(19.38,15.55,5.7)
  tree(19.18,-5.25,4.86)
  tree(19.49,3.173,4.06)
  tree(-22.64,15.273,5.07)
  // At the bookshop, the crown must stay below the fascia, even at eye level.
  tree(-26.636,4.26,1.695)

  // Beyond the southern and western approaches.
  for(let i=0;i<50;i++){
    const sx=i<25, along=(i%25-12)*9.2+rand()*4
    const x=sx?along:-81-rand()*31,z=sx?76+rand()*28:along+29
    const w=7+rand()*8,h=9+rand()*24,d=7+rand()*7
    const g=group(root,x,0,z)
    box(g,w,h,d,0,h/2,0,lead)
    box(g,w*.31,1.87,d*.3,w*.1,h+.912,0,ink)
    art(g,20+choose(4),w,h*.978,0,h*.489,Math.sign(-z)*(d/2+.062),z>0?Math.PI:0)
    art(g,20+choose(4),d,h*.978,Math.sign(-x)*(w/2+.062),h*.489,0,x>0?-half:half)
    if(h>24)cyl(g,.097,.192,w*.1,h+1.94,0,red,5)
  }
  // The former diorama is now walkable on all sides. Use the very same
  // timber screens, air units and glazing atlas on the reverse elevations.
  for(const lot of sideStreets){
    const {a,w,d,h,n,style,rot,side,x,z}=lot
    function rearWall(t,width,door){
      windows(t,width,n,style,true,true)
      const start=-width*.5
      if(door){
        entrance(t,start+1.52)
        const bulb=t.localToWorld(new T.Vector3(start+1.532,2.247,.576))
        lampAt(bulb.x,bulb.y,bulb.z,'#d2e4df',.87,3.96)
      }
      const count=width>10.615?3:2
      const usable=width-(door?3.13:.5)
      for(let j=0;j<count;j++){
        const u=width/2-.28-usable*(j+.5)/count,W=usable/count*.689
        box(t,W+.077,1.218,.094,u,1.676,.021,lead)
        art(t,choose(8),W,1.107,u,1.675,.075)
        box(t,W+.252,.087,.244,u,2.311,.09,trim)
        for(let i=-2;i<=2;i++)box(t,.023,1.124,.039,u+i*W*.18,1.637,.111,gray)
        box(t,W+.028,.036,.163,u,2.165,.065,lead)
        box(t,W+.062,.051,.101,u,1.093,.097,lead)
        if(j===0)aircon(t,u,2.847,'wall')
      }
      pipe(t,start+.234,h)
      if(door&&width>7.46){
        pipe(t,-start-.259,h)
        box(t,.311,.364,.098,start+2.437,1.639,.022,lead)
        art(t,19,.288,.338,start+2.437,1.639,.073)
        for(let j=0;j<2;j++)box(t,.369,.247,.193,start+.596,1.612-.269*j,.063,trim)
      }
    }
    if(rot!==-1||z>37){
      const back=group(a,0,0,-d-.017);back.rotation.y=Math.PI
      const entranceSide=lot.serviceAtRear||(rot===1&&z>38)||(z>13)||(z< -17)
      if(z!==-14.19)rearWall(back,w,entranceSide)
    }
    if(z>36||x< -4||z< -17){
      for(const flank of [-1,1]){
        if(side===flank)continue
        const end=group(a,(w/2+.013)*flank,0,-d/2)
        end.rotation.y=flank*half
        rearWall(end,d,false)
      }
    }
  }
}
