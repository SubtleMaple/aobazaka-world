import * as T from 'three'
import {box,cyl,rod,mesh,group,lamp,random,cable} from './kit.js'
import {printStudio} from './servicesArt.js'

const half=Math.PI/2, dark='#24313e', black='#101822', slate='#637280', white='#fff9e9', ivory='#ebe5da', trim='#bcc6cb', red='#d12736', teal='#008569', gold='#eda230'
const led=lamp('#d8fff8',.55), amber=lamp('#ffcf78',.7), emerald=lamp('#38f9ae',.65), diode=lamp('#ff6647',.5)
const glass=new T.MeshBasicMaterial({color:0xaee9ff,transparent:true,opacity:.115,depthWrite:false})
const satin=new T.MeshBasicMaterial({color:0xfbfeff,transparent:true,opacity:.175,depthWrite:false})
const eggShape=new T.SphereGeometry(1,10,6)
function orb(p,x,y,z,rx,ry,rz,color){
  let thing=mesh(p,eggShape,x,y,z,color)
  thing.scale.set(rx,ry,rz)
  return thing
}
function orient(p,x,y,z,a){
  let g=group(p,x,y,z); g.rotation.y=a;return g
}
function badge(p,x,y,z,r,d,color){
  const m=cyl(p,r,d,x,y,z,color)
  m.rotation.x=half
  return m
}
function cabinet(p,w,h,d,body,blind=dark){
  box(p,w-.11,.14,d-.11,0,.07,0,blind)
  box(p,w,h-.14,d,0,(h+.14)/2,0,body,.014)
}
function monitor(p,art,key,x,y,z,w,angle=-.18){
  let g=group(p,x,y,z);g.rotation.x=angle
  box(g,w+.043,w*.662+.05,.045,0,0,0,dark,.011)
  box(g,w+.018,w*.662+.02,.008,0,0,.023,black)
  art(g,key,w,w*.662,0,0,.028,0,0,.11)
  box(g,.009,.003,.003,w*.46,-w*.331-.016,.023,emerald)
}
function keypad(p,x,y,z,angle){
  const g=group(p,x,y,z);g.rotation.x=angle
  box(g,.146,.167,.03,0,0,0,slate,.008)
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    let col=i===3?[red,gold,dark,teal][j]:ivory
    box(g,.026,.03,.012,-.051+i*.034,.06-j*.04,.018,col)
    if(i!==3)box(g,.008,.003,.002,-.051+i*.034,.06-j*.04,.025,slate)
  }
}
function register(p,art,x){
  let g=group(p,x,0,-.03)
  box(g,.48,.112,.422,0,.056,0,trim,.016)
  box(g,.45,.052,.012,0,.053,.21,dark)
  box(g,.25,.012,.015,0,.061,.218,black)
  box(g,.12,.31,.115,0,.257,0,slate,.009)
  monitor(g,art,'pos',0,.37,.08,.39)
  const back=orient(g,0,.33,-.09,Math.PI)
  monitor(back,art,'screen2',0,0,0,.371,-.3)
  // Bill acceptor, return tray, NFC payment reader and thermal receipt roll
  const reader=orient(g,.4,0,.092,-.1)
  box(reader,.25,.18,.277,0,.09,0,ivory,.02)
  box(reader,.22,.126,.02,0,.086,.14,dark,.009)
  box(reader,.18,.022,.009,0,.1,.153,black)
  box(reader,.15,.006,.006,0,.119,.154,emerald)
  keypad(reader,0,.181,.038,-half)
  box(reader,.094,.02,.095,0,.047,.173,slate,.006)
  box(reader,.09,.012,.036,0,.062,.17,black)
  box(g,.155,.192,.26,-.34,.096,-.08,dark,.012)
  box(g,.13,.012,.025,-.34,.193,-.081,black)
  box(g,.09,.075,.002,-.34,.224,-.08,white).rotation.x=.26
  for(let j=0;j<6;j++)box(g,.045+.019*(j%2),.002,.004,-.344,.217+j*.006,-.08+(j-1)*.00156,slate)
  let tray=orient(g,-.34,0,.246,.12)
  box(tray,.263,.012,.144,0,.01,0,teal,.006)
  box(tray,.245,.004,.125,0,.017,0,'#4cb693')
  art(tray,'cash',.23,.041,0,.02,0,0,-half)
  // Wired barcode scanner dock
  box(g,.135,.05,.155,.413,.025,-.196,dark,.01)
  rod(g,[.413,.04,-.2],[.386,.184,-.193],.024,slate)
  box(g,.092,.067,.112,.389,.18,-.18,dark,.011)
  box(g,.067,.035,.005,.389,.18,-.121,red)
  cable(g,[[.413,.04,-.2],[.46,.02,-.345],[.275,.012,-.277],[.2,.06,-.163]],.005,black,12)
}
function cups(p,x,z,n=8){
  cyl(p,.047,.115,x,.058,z,white)
  for(let j=0;j<n;j++)cyl(p,.049,.009,x,.115+j*.011,z,j===n-1?white:ivory)
  cyl(p,.044,.002,x,.113+n*.011,z,'#b89b80')
}
function coffee(p,art,x){
  const g=group(p,x,0,.005)
  box(g,.64,.715,.5,0,.358,-.087,slate,.02)
  box(g,.628,.663,.28,0,.357,-.175,dark)
  box(g,.624,.46,.04,0,.23,.166,black)
  box(g,.61,.274,.213,0,.585,.207,dark,.016)
  box(g,.63,.055,.187,0,.026,.245,slate,.009)
  for(let j=-9;j<=9;j++)box(g,.016,.006,.16,j*.031,.054,.24,dark)
  for(let side of [-1,1]){
    let q=.145*side
    cyl(g,.12,.131,q,.77,-.07,'#4b3025')
    cyl(g,.128,.02,q,.84,-.07,black)
    cyl(g,.1,.04,q,.719,-.07,trim)
    cyl(g,.046,.05,q,.423,.242,trim)
    cyl(g,.026,.032,q,.396,.242,dark)
    box(g,.115,.005,.017,q,.446,.28,led)
    box(g,.033,.428,.168,.29*side,.25,.24,trim)
    for(let j=0;j<3;j++)badge(g,.23*side,.519+.056*j,.317,.018,.012,j===1?gold:ivory)
    box(g,.011,.23,.007,.288*side,.277,.328,emerald)
  }
  monitor(g,art,'screen3',0,.567,.317,.268,-.025)
  art(g,'coffee',.333,.067,0,.295,.188)
  cups(g,-.443,.085,10);cups(g,-.461,-.042,7)
  // Straw and stirrer holders
  cyl(g,.048,.12,-.45,.06,.219,slate)
  for(let i=0;i<11;i++)cyl(g,.004,.13,-.446+.031*Math.cos(i*2.31),.145,.219+.026*Math.sin(i*2.31),i%2?white:gold,6).rotation.z=.13*Math.cos(i)
}
function fryer(p,art,x,rng){
  let g=group(p,x,0,0)
  box(g,.824,.098,.604,0,.049,0,dark,.009)
  box(g,.826,.108,.605,0,.674,0,red,.012)
  box(g,.789,.493,.029,0,.356,-.273,'#da8642')
  for(let side of [-1,1]){
    box(g,.024,.538,.028,.391*side,.356,.285,slate)
    box(g,.027,.538,.029,.391*side,.356,-.27,slate)
    box(g,.003,.525,.54,.392*side,.356,.002,glass)
    box(g,.016,.496,.012,.366*side,.356,-.24,amber)
  }
  box(g,.757,.524,.004,0,.356,.289,glass)
  for(let i=0;i<2;i++)box(g,.039+i*.065,.512,.001,.263-i*.128,.359,.293,satin).rotation.z=-.19
  art(g,'hot',.787,.095,0,.675,.304,0,0,.38)
  for(let j=0;j<3;j++){
    let y=.097+j*.174
    box(g,.772,.017,.545,0,y,0,trim)
    box(g,.729,.01,.021,0,y+.158,.22,amber)
    for(let i=-5;i<=5;i++)box(g,.735,.006,.01,0,y+.011,.046*i,slate)
    for(let i=0;i<3;i++){
      let xx=(i-1)*.248
      box(g,.194,.039,.008,xx,y+.006,.294,white)
      art(g,'hot'+j,.18,.032,xx,y+.006,.301)
    }
    for(let i=-3;i<=3;i++){
      if(i===1&&j===1)continue
      let h=group(g,i*.1,y+.058,rng()*.069-.034)
      h.rotation.y=rng()*.36-.18
      if(j===0){
        orb(h,0,-.007,-.047,.037,.036,.149,'#b34c22')
        rod(h,[0,-.007,.085],[0,-.007,.19],.005,ivory)
      }else if(j===1){
        for(let k of [-1,1]){
          box(h,.088,.066,.17,0,-.012,.105*k,'#d48634',.018)
          box(h,.071,.01,.14,0,.024,.105*k,'#ffc65d',.004)
          for(let l=0;l<7;l++)box(h,.008,.004,.008,.027*Math.sin(5*l),.03,.105*k+.058*Math.cos(4*l),l%2?'#b9641e':'#ffe498').rotation.y=l*.376
        }
      }else{
        rod(h,[0,-.009,-.173],[0,-.009,.223],.005,ivory)
        for(let k=0;k<4;k++){
          const nug=orb(h,rng()*.018-.009,0,-.127+k*.075,.047,.04,.055,k%3?'#e09743':'#ad5629')
          nug.rotation.z=rng()*.4-.2
        }
      }
    }
  }
}
function simmer(p,art,x,rng){
  const g=group(p,x,0,-.012)
  box(g,.886,.184,.614,0,.092,0,slate,.013)
  box(g,.846,.027,.58,0,.188,0,trim,.01)
  box(g,.813,.006,.551,0,.201,0,'#b16535')
  for(let i=0;i<=4;i++)box(g,.009,.042,.571,-.404+.202*i,.21,0,ivory)
  for(let i of [-1,0,1])box(g,.825,.042,.009,0,.21,.277*i,ivory)
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    let well=group(g,-.303+i*.202,.21,(j-.5)*.277)
    for(let k=0;k<4;k++){
      let x=(k%2-.5)*.093,z=((k>>1)-.5)*.128
      if(i===0){
        orb(well,x,0,z,.039,.04,.052,'#fff2cf').rotation.y=.48*rng()
      }else if(i===1){
        cyl(well,.046,.062,x,.005,z,'#f7cd82');cyl(well,.039,.003,x,.037,z,'#ffe6a5')
      }else if(i===2){
        let stick=group(well,x,.009,z);stick.rotation.x=.75
        cyl(stick,.032,.117,0,0,0,'#ba6631');cyl(stick,.033,.021,0,.051,0,'#fbcc88');cyl(stick,.016,.003,0,.063,0,'#713a22')
      }else{
        cyl(well,.055,.051,x,.009,z,j?'#518048':'#968c85',3).rotation.y=rng()*.27
      }
    }
  }
  art(g,'oden',.66,.122,0,.094,.31,0,0,.38)
  for(let side of [-1,1]){
    badge(g,.383*side,.099,.318,.029,.02,dark)
    badge(g,.383*side,.15,.318,.008,.02,diode)
    rod(g,[.432*side,.185,.29],[.432*side,.46,.29],.009,trim)
  }
  box(g,.852,.234,.004,0,.343,.291,glass)
  box(g,.878,.014,.012,0,.46,.291,trim)
  for(let j=0;j<3;j++)cyl(g,.081,.035,-.548,.074+j*.034,.17,white)
  cyl(g,.06,.06,-.548,.03,.17,ivory)
  cyl(g,.075,.004,-.548,.157,.17,'#dec8ae')
  for(let j of [0,1])rod(g,[-.52+j*.034,.02,.04],[-.515,.017,-.225],.009,trim)
}

// A handful of thin rising ribbons with curved, fading edges over the oden.
function steam(dynamic,x,z){
  const ribbons=new T.BufferGeometry(), positions=[], tex=[], idx=[]
  for(let i=0;i<7;i++){
    for(let j=0;j<=14;j++){
      let b=positions.length/3
      for(let k=0;k<2;k++){
        positions.push((k-.5),j/14,i)
        tex.push(k,j/14)
      }
      if(j<14)idx.push(b,b+1,b+2,b+2,b+1,b+3)
    }
  }
  ribbons.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  ribbons.setAttribute('uv',new T.Float32BufferAttribute(tex,2));ribbons.setIndex(idx)
  const mat=new T.ShaderMaterial({
    uniforms:{t:{value:0}},side:T.DoubleSide,transparent:true,depthWrite:false,
    vertexShader:`
      uniform float t;
      varying vec2 v; varying float alpha;
      void main(){
        float id=position.z, y=position.y;
        float phase=t*1.95+id*2.7;
        float wave=sin(phase-8.0*y)*.022+sin(phase*1.61-12.0*y)*.014;
        v=uv;
        alpha=.7+.33*cos(phase-y*6.0);
        vec4 pos=modelViewMatrix*vec4(sin(id*17.)*.126,y*(.36+.09*cos(id*39.)),(id-3.)*.094+wave,1.);
        pos.x+=position.x*(.04+.145*y)+wave*.6;
        gl_Position=projectionMatrix*pos;
      }
    `,
    fragmentShader:`
      varying vec2 v; varying float alpha;
      void main(){
        float fade=sin(v.x*3.14159);
        gl_FragColor=vec4(1.,.978,.89,alpha*.228*fade*fade*(1.-v.y)*smoothstep(0.,.16,v.y));
        #include <colorspace_fragment>
      }
    `
  })
  const vapour=mesh(dynamic,ribbons,x,1.115,z,mat)
  vapour.frustumCulled=false
  return t=>{mat.uniforms.t.value=t}
}

function oven(p,art,x,y,z){
  let g=group(p,x,y,z)
  for(let i of [-1,1])for(let j of [-1,1])cyl(g,.025,.026,i*.205,.013,.18*j,black)
  box(g,.592,.34,.443,0,.196,0,trim,.015)
  box(g,.445,.294,.048,-.058,.194,.228,dark,.009)
  box(g,.347,.22,.006,-.088,.195,.254,black)
  for(let i=0;i<10;i++)box(g,.298,.002,.003,-.088,.114+i*.018,.258,dark)
  box(g,.019,.241,.047,.135,.192,.268,ivory,.008)
  box(g,.098,.301,.017,.223,.195,.222,dark)
  art(g,'clock',.091,.028,.223,.307,.234,0,0,.38)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(g,.023,.026,.009,.2+i*.026,.144+j*.036,.234,i===2&&j===0?red:trim)
  badge(g,.224,.086,.237,.024,.03,slate)
  art(g,'microwave',.182,.024,-.083,.06,.256)
}
function backBar(p,art,block){
  // Staff door, storage lockers and twin microwaves behind the register.
  const door=orient(p,7.79,0,-9.19,-half)
  box(door,1.09,2.26,.061,0,1.13,0,dark)
  box(door,1.012,2.221,.024,0,1.108,.035,trim)
  box(door,.926,.194,.008,0,.115,.052,slate)
  box(door,.235,.362,.018,.267,1.62,.055,slate)
  box(door,.198,.324,.013,.267,1.62,.066,dark)
  box(door,.045,.075,.02,.261,1.66,.069,slate)
  box(door,.56,.114,.013,-.107,1.293,.055,white)
  art(door,'door',.54,.095,-.107,1.293,.064)
  badge(door,.405,.989,.076,.042,.062,slate)
  box(door,.131,.023,.026,.353,.99,.107,ivory,.009)
  for(let y of [.291,1.055,1.925])cyl(door,.012,.11,-.501,y,.048,slate)
  box(door,.256,.058,.044,-.285,2.145,.068,slate)
  rod(door,[-.284,2.16,.075],[-.132,2.22,.087],.007,slate)
  box(door,.519,.16,.08,0,2.561,.049,trim)
  box(door,.491,.134,.061,0,2.564,.065,led)
  // Emergency exit pictogram
  box(door,.098,.121,.002,0,2.564,.097,teal)
  badge(door,-.01,2.603,.1,.012,.006,white)
  for(let v of [[-.005,.023,.015,-.005],[.014,-.005,.04,-.033],[.012,-.003,-.016,-.026],[-.013,.019,-.035,.004],[.005,.017,.032,.011]]){
    rod(door,[v[0],2.564+v[1],.099],[v[2],2.564+v[3],.099],.007,white,6)
  }
  for(let side of [-1,1]){
    box(door,.094,.015,.005,side*.143,2.564,.098,teal)
    for(let a of [-1,1])rod(door,[side*.186,2.564,.098],[side*.148,2.564+a*.028,.098],.007,teal)
  }
  const lockers=orient(p,7.471,0,-8.043,-half)
  block(7.471,-8.043,.64,.992)
  cabinet(lockers,.992,2.072,.64,slate)
  for(let row=0;row<3;row++)for(let col=0;col<2;col++){
    const x=(col-.5)*.483,y=.426+row*.649
    box(lockers,.475,.638,.031,x,y,.32,ivory,.006)
    box(lockers,.067,.129,.012,x+.171,y,.343,dark)
    badge(lockers,x+.172,y+.031,.356,.014,.013,trim)
    box(lockers,.043,.015,.012,x+.17,y-.029,.358,trim)
    box(lockers,.123,.034,.012,x-.126,y+.212,.34,trim)
    box(lockers,.112,.023,.012,x-.126,y+.212,.344,white)
    for(let j=0;j<4;j++)box(lockers,.184,.01,.013,x,y-.248+j*.021,.335,slate)
  }
  const back=orient(p,7.443,0,-5.69,-half)
  block(7.443,-5.69,.686,3.62)
  cabinet(back,3.62,.833,.669,trim)
  for(let j=-3;j<=3;j++){
    box(back,.497,.654,.018,.511*j,.472,.337,ivory)
    box(back,.201,.019,.037,.511*j,.733,.361,slate)
  }
  box(back,3.658,.037,.692,0,.844,0,white,.009)
  // Two staggered ovens and a rack of lids
  for(const x of [.621,1.264])oven(back,art,x,.864,.04)
  for(const x of [1.656,.924,.224])for(let i=0;i<6;i++){
    cyl(back,.053,.012,x,.869+i*.013,.04,ivory)
    cyl(back,.049,.01,x,.875+i*.013,.04,slate)
  }
  box(back,.157,.235,.24,1.62,.985,-.141,ivory)
  // Numbered packs above the service bench.
  let shelf=group(back,-.803,.864,0)
  box(shelf,1.885,1.347,.099,0,.675,-.265,dark)
  for(let i of [-1,1])box(shelf,.028,1.375,.397,.932*i,.685,-.117,trim)
  for(let j=0;j<=8;j++){
    const y=j*.145+.063
    box(shelf,1.847,.019,.345,0,y,-.121,slate)
    box(shelf,1.848,.02,.012,0,y,.054,white)
    if(j===8)break
    for(let i=0;i<20;i++){
      let x=(i-9.5)*.091
      if((j*5+i*9)%71===6)continue
      box(shelf,.085,.117,.187,x,y+.071,-.05,ivory)
      art(shelf,'pack'+((Math.floor(i/4)+j*2)%8),.083,.114,x,y+.071,.045)
    }
  }
  box(shelf,1.916,.158,.426,0,1.311,-.11,white,.009)
  art(shelf,'smoke',1.145,.125,0,1.307,.105)
  box(shelf,1.81,.008,.018,0,1.227,.067,led)
  for(let i=0;i<4;i++){
    let x=.376+i*.385
    box(back,.369,.57,.056,x,1.714,-.239,white)
    art(back,'poster'+[7,0,1,5][i],.35,.537,x,1.715,-.207)
    box(back,.38,.019,.063,x,2.001,-.239,dark)
    for(let side of [-1,1])rod(back,[x+side*.14,2.005,-.24],[x+side*.14,3.24,-.24],.003,slate,6)
  }
}

function checkout(p,art,block,rng){
  const e=orient(p,5.605,0,-6.1,-half)
  block(5.605,-6.1,1.007,6.84)
  cabinet(e,6.796,.867,.924,'#94715b')
  // Wood grain battens, kickplate, wraps and service counter.
  for(let i=-28;i<=28;i++)box(e,.11,.684,.018,i*.118,.494,.465,i%3?'#c99565':'#cc9e74')
  box(e,6.809,.052,.968,0,.13,0,dark)
  box(e,6.81,.06,.971,0,.792,0,'#633e35')
  box(e,6.85,.052,1.004,0,.868,0,ivory,.009)
  for(let i=0;i<3;i++)box(e,6.828,.011,.013,0,.882-i*.015,.503,[gold,red,teal][i])
  for(let i=0;i<5;i++){
    let x=[-2.62,-1.169,.417,1.817,2.712][i]
    box(e,.527,.571,.032,x,.47,.484,white,.007)
    art(e,'poster'+[0,3,2,1,5][i],.486,.544,x,.47,.503)
  }
  let desk=group(e,0,.895,0)
  for(let x of [-1.173,.417]){
    register(desk,art,x)
    box(e,.639,.206,.204,x,2.43,.005,dark,.014)
    box(e,.617,.188,.211,x,2.43,.006,white,.008)
    art(e,'register',.608,.139,x,2.444,.116,0,0,.11)
    box(e,.594,.012,.219,x,2.351,.006,emerald)
    for(let side of [-1,1])rod(e,[x+side*.216,2.531,.003],[x+side*.216,3.248,.003],.006,slate)
    art(e,'queue',.376,.528,x,.008,1.109,0,-half)
  }
  coffee(desk,art,-2.646)
  simmer(desk,art,1.816,rng)
  fryer(desk,art,2.814,rng)
  // Staggered counter-top impulse items and small acrylic sign
  for(let x of [-1.846,-.283]){
    const s=group(desk,x,0,.238)
    for(let j=0;j<2;j++){
      box(s,.281,.038,.102,0,.022+j*.066,-j*.102,slate)
      if(j)box(s,.272,.072,.098,0,.036,-j*.102,trim)
      for(let i=-1;i<=1;i++){
        let u=group(s,i*.088,.085+j*.066,-j*.102)
        u.rotation.x=-.19
        box(u,.078,.115,.035,0,0,0,ivory)
        art(u,'gum'+((j*3+i+1)%6),.076,.115,0,0,.02)
      }
    }
    box(s,.288,.033,.01,0,.038,.051,white)
    art(s,'new',.238,.032,0,.038,.058)
  }
  box(desk,.109,.13,.114,1.107,.065,-.09,red)
  for(let i=0;i<14;i++)cyl(desk,.004,.196,1.11+rng()*.081-.04,.126,-.09+rng()*.081-.04,white,6).rotation.z=rng()*.25-.127
  backBar(p,art,block)
}

function atm(p,art,block){
  const g=orient(p,-7.233,0,-2.095,half)
  block(-7.23,-2.095,1.149,1.318)
  cabinet(g,1.25,.836,.913,red)
  box(g,1.095,.542,.091,0,.421,.426,'#a71c2c')
  box(g,1.067,.527,.085,0,.416,.44,red)
  box(g,1.254,1.454,.323,0,1.555,-.344,red,.017)
  for(let side of [-1,1]){
    box(g,.09,1.627,.761,.615*side,1.043,-.107,red,.014)
    box(g,.041,.674,.784,.562*side,1.286,.024,ivory)
    box(g,.04,.813,.51,.566*side,1.692,-.198,white)
    box(g,.053,.807,.067,.59*side,1.703,.058,dark)
    box(g,.053,.712,.482,.584*side,1.089,.319,red,.017)
    box(g,.032,.402,.481,.59*side,1.525,.321,glass)
    box(g,.039,.423,.034,.59*side,1.521,.56,slate)
    box(g,.042,.029,.507,.579*side,1.738,.312,slate)
    box(g,.023,.663,.02,.539*side,1.663,.032,led)
  }
  box(g,1.351,.284,.638,0,2.149,-.182,red,.021)
  box(g,1.31,.24,.019,0,2.149,.142,white,.009)
  art(g,'atm',1.269,.226,0,2.15,.154,0,0,.38)
  box(g,1.113,.032,.511,0,2.005,-.17,trim)
  box(g,1.036,.009,.122,0,1.982,-.023,led)
  box(g,1.058,.762,.272,0,1.238,-.107,ivory,.02)
  box(g,1.101,.141,1.021,0,.863,.037,trim,.015)
  box(g,.995,.09,.422,0,.973,.319,white,.012)
  box(g,.819,.074,.023,0,1.753,-.154,white)
  art(g,'help',.7,.066,0,1.753,-.139)
  monitor(g,art,'screen0',-.08,1.215,.149,.508,-.486)
  box(g,.231,.312,.143,.345,1.194,.112,trim,.014)
  for(let j of [0,1]){
    box(g,.172,.036,.03,.342,1.152+j*.099,.194,dark)
    box(g,.124,.006,.01,.342,1.152+j*.099,.212,black)
    box(g,.126,.006,.009,.342,1.177+j*.099,.207,emerald)
  }
  box(g,.869,.123,.067,0,1.525,.048,dark,.011)
  for(let i of [-1,1]){
    box(g,.272,.044,.021,.194*i,1.526,.082,black)
    box(g,.261,.007,.012,.194*i,1.551,.098,emerald)
  }
  badge(g,0,1.532,.091,.039,.013,slate);badge(g,0,1.532,.104,.023,.022,black)
  keypad(g,.304,1.032,.39,-1.12)
  box(g,.42,.039,.134,-.103,1.024,.371,dark,.007)
  box(g,.354,.016,.037,-.103,1.049,.372,black)
  box(g,.348,.006,.01,-.103,1.054,.405,emerald)
  box(g,.086,.316,.082,-.45,1.266,.137,dark,.02)
  for(let dy of [-.137,.137])box(g,.084,.082,.128,-.455,1.27+dy,.144,slate,.016)
  cable(g,[[-.447,1.138,.157],[-.49,1.043,.177],[-.5,1.089,.044]],.007,black)
  for(let i=0;i<3;i++){
    let q=group(g,(i-1)*.292,.536,.479)
    q.rotation.x=-.14
    box(q,.228,.315,.025,0,0,0,ivory)
    art(q,'poster'+[3,9,8][i],.22,.305,0,0,.014)
    box(q,.243,.067,.027,0,-.105,.024,glass)
  }
  box(g,.986,.055,.051,0,.375,.524,white)
  art(g,'free',.421,.047,0,.375,.552)
  art(g,'queue',.289,.408,0,.008,1.153,0,-half)
}
function kiosk(p,art,block){
  const g=orient(p,-7.34,0,-3.404,half)
  block(-7.34,-3.404,.872,.882)
  cabinet(g,.838,.905,.768,ivory)
  box(g,.627,.563,.023,0,.465,.385,'#2986aa',.005)
  box(g,.694,1.025,.348,0,1.362,-.141,trim,.017)
  box(g,.667,.726,.072,0,1.262,.074,dark,.02)
  box(g,.74,.173,.372,0,1.819,-.127,white,.015)
  art(g,'pay',.726,.144,0,1.819,.063,0,0,.38)
  box(g,.278,.195,.127,0,1.347,.115,slate,.009)
  monitor(g,art,'screen1',0,1.347,.183,.546,-.202)
  box(g,.754,.11,.482,0,.938,.191,dark,.011)
  box(g,.453,.079,.044,0,.813,.391,slate)
  box(g,.341,.025,.021,0,.816,.425,black)
  box(g,.188,.004,.071,0,.815,.449,white).rotation.x=.231
  box(g,.312,.017,.103,0,.725,.432,trim)
  keypad(g,.236,1.014,.292,-1.24)
  box(g,.223,.034,.144,-.188,1.008,.285,slate)
  box(g,.203,.012,.024,-.188,1.03,.285,black)
  box(g,.189,.014,.013,-.191,1.032,.318,emerald)
  art(g,'poster8',.336,.448,0,.482,.399)
}
function copier(p,art,block){
  let g=orient(p,-7.198,0,-4.998,half)
  block(-7.198,-4.998,1.066,1.875)
  cabinet(g,1.082,.751,.967,ivory)
  box(g,1.037,.55,.034,0,.423,.469,slate)
  for(let j=0;j<3;j++){
    box(g,1.026,.173,.028,0,.244+j*.184,.489,white,.006)
    box(g,.324,.052,.021,0,.287+j*.184,.506,slate,.006)
    box(g,.201,.009,.015,0,.293+j*.184,.518,dark)
    box(g,.041,.009,.01,.428,.244+j*.184,.507,j===1?emerald:trim)
    badge(g,-.427,.244+j*.184,.511,.016,.01,trim)
  }
  box(g,1.107,.064,.981,0,.756,0,dark,.011)
  box(g,.591,.017,.703,-.133,.793,.03,white)
  box(g,1.065,.231,.267,0,.875,-.348,dark)
  box(g,.293,.37,.886,.383,.929,-.039,ivory)
  box(g,1.169,.166,1.018,0,1.061,-.004,white,.012)
  box(g,1.135,.042,.925,-.015,1.151,.012,slate)
  box(g,1.106,.084,.891,-.029,1.208,.016,ivory,.012)
  box(g,.358,.139,.785,-.368,1.28,.048,white,.012)
  box(g,.59,.099,.684,.135,1.335,.017,dark,.01).rotation.z=.15
  box(g,.461,.033,.576,.118,1.396,-.002,white).rotation.z=.15
  box(g,.655,.041,.423,-.538,.926,.103,slate).rotation.z=-.125
  box(g,.375,.013,.326,-.662,.955,.118,white).rotation.z=-.125
  box(g,.348,.04,.118,.307,1.144,.429,slate)
  monitor(g,art,'screen2',.273,1.22,.49,.322,-.69)
  for(let j=0;j<8;j++)box(g,.004,.062,.004,-.47+j*.015,1.049,.508,slate)
  box(g,.482,.065,.037,-.124,1.064,.519,'#007768')
  art(g,'copy',.475,.059,-.124,1.064,.54)
  // Payment pedestal and orange status light
  let k=group(g,.791,0,.075)
  cabinet(k,.393,.993,.685,white)
  box(k,.354,.507,.024,0,.424,.349,trim)
  box(k,.379,.271,.024,0,.832,.349,dark)
  for(let i of [-1,1]){
    box(k,.283,.03,.015,0,.839+i*.066,.371,black)
    box(k,.203,.006,.01,0,.864+i*.066,.378,emerald)
  }
  rod(k,[0,.84,-.234],[0,1.488,-.234],.016,slate)
  cyl(k,.039,.059,0,1.482,-.234,amber)
  keypad(k,.01,1.004,.126,-half)
  for(let i=0;i<5;i++){
    let x=(i-2)*.367
    box(g,.351,.443,.015,x,1.91,-.59,ivory)
    art(g,'poster'+[3,6,8,9,10][i],.33,.426,x,1.91,-.576)
  }
  box(g,1.937,.597,.028,0,1.91,-.613,'#af8a68')
  box(g,1.926,.149,.092,0,2.254,-.566,trim)
  art(g,'help',1.07,.127,0,2.254,-.517)
  box(g,1.846,.019,.039,0,2.176,-.52,led)
  art(g,'queue',.306,.463,0,.008,1.109,0,-half)
}
function freezer(p,art,block,rng){
  const g=orient(p,-7.115,0,-7.988,half)
  block(-7.115,-7.988,1.193,3.514)
  cabinet(g,3.481,.681,1.146,white)
  box(g,3.484,.161,.028,0,.571,.57,'#2585b5')
  for(let i=0;i<3;i++)art(g,['ice1','ice','ice2'][i],1.076,.139,(i-1)*1.132,.568,.586,0,0,.38)
  box(g,3.488,.041,1.153,0,.438,0,trim)
  box(g,3.482,.144,.015,0,.235,.58,trim)
  for(let i=-58;i<=58;i++)box(g,.014,.098,.011,i*.029,.235,.592,slate)
  box(g,3.48,.087,1.155,0,.677,0,dark)
  box(g,3.479,.151,.057,0,.788,-.541,ivory)
  box(g,3.479,.138,.057,0,.784,.541,trim)
  box(g,3.395,.014,.027,0,.829,-.498,led)
  for(let i=0;i<=3;i++)box(g,.047,.161,1.122,(i-1.5)*1.145,.79,0,ivory)
  const shades=['#5f463d','#ffb157','#eb8286','#3aa496','#6997cd']
  for(let i=0;i<12;i++){
    let x=(i-5.5)*.283
    box(g,.273,.029,1.031,x,.732,0,ivory)
    for(let j=0;j<5;j++)for(let k of [-1,1]){
      if(rng()>.968)continue
      let pile=group(g,x+k*.059,.774+rng()*.011,(j-2)*.189)
      pile.rotation.y=(rng()-.5)*.26
      if(i%3===0){
        cyl(pile,.053,.06,0,0,0,shades[i%5],10)
        cyl(pile,.054,.01,0,.033,0,white,10)
        cyl(pile,.045,.006,0,.04,0,shades[i%5],10)
        cyl(pile,.022,.004,0,.044,0,white,10)
      }else{
        box(pile,.107,.057,.172,0,0,0,shades[i%5])
        art(pile,'bar'+(i%5),.101,.164,0,.031,0,0,-half)
      }
    }
  }
  for(let i of [-1,0,1])for(let j of [-1,1]){
    const x=i*1.145,z=j*.258
    box(g,1.069,.007,.513,x,.862,z,glass)
    box(g,1.074,.02,.015,x,.872,z+.25*j,trim)
    box(g,1.074,.02,.015,x,.872,z-.25*j,trim)
    box(g,.211,.028,.042,x,.889,z-.217*j,slate,.009)
    for(let k=0;k<2;k++)box(g,.037+k*.069,.002,.526,x-.282-k*.116,.867,z,satin).rotation.y=.191
  }
  // Backlit freezer header and hanging menu board
  for(let j=-2;j<=2;j++){
    let x=j*.671
    box(g,.65,.891,.047,x,1.755,-.627,white)
    art(g,'poster'+[4,7,2,5,3][j+2],.61,.838,x,1.754,-.599)
  }
  box(g,3.47,.264,.207,0,2.446,-.566,ivory,.012)
  for(let j of [-1,1])art(g,'ice',1.587,.231,.852*j,2.443,-.457,0,0,.38)
  box(g,3.362,.016,.039,0,2.315,-.492,led)
}

function magazines(p,art,block,rng){
  const g=orient(p,-4.187,0,-.641,Math.PI)
  block(-4.187,-.641,3.353,.665)
  cabinet(g,3.353,.19,.657,ivory)
  box(g,3.352,.908,.035,0,.619,-.303,trim)
  for(let j=0;j<4;j++){
    let x=(j-1.5)*.818
    box(g,.817,.805,.023,x,.609,-.326,ivory)
    art(g,'poster'+[3,6,10,5][j],.579,.76,x,.603,-.339,Math.PI)
  }
  for(let j=-2;j<=2;j++)box(g,.018,.872,.411,j*.83,.595,-.076,ivory)
  for(let j=0;j<3;j++){
    const y=j*.285+.19,z=.217-j*.205
    box(g,3.332,.019,.207,0,y,z,ivory)
    box(g,3.318,.047,.016,0,y+.013,z+.101,trim)
    box(g,3.318,.205,.017,0,y+.122,z-.098,white)
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.206
      let b=group(g,x,y+.168,z+.026)
      b.rotation.x=-.207+rng()*.054
      b.rotation.z=(rng()-.5)*.045
      const qty=1+Math.floor(rng()*3)
      for(let k=0;k<qty;k++){
        box(b,.191,.296,.023,0,0,-k*.03,white)
        box(b,.197,.298,.007,0,.003,-k*.03+.012,j===0?teal:j===1?gold:red)
      }
      art(b,'mag'+((i+j*7)%16),.195,.292,0,.004,.017)
    }
    for(let i=-4;i<=4;i++)rod(g,[i*.413,y+.008,z+.1],[i*.413,y+.089,z+.1],.004,slate,6)
    rod(g,[-1.658,y+.089,z+.1],[1.658,y+.089,z+.1],.004,slate,6)
  }
  box(g,3.352,.104,.117,0,1.127,-.204,ivory)
  for(let j=-1;j<=1;j++)art(g,['guide','mag','travel'][j+1],.999,.093,1.098*j,1.127,-.143)
}
function baskets(p,block){
  const g=group(p,.1,0,-.65)
  block(.1,-.65,.551,.41)
  for(let i of [-1,1])for(let j of [-1,1]){
    let x=i*.21,z=j*.145
    badge(g,x,.044,z,.041,.024,dark)
    badge(g,x,.044,z+.013*j,.021,.007,trim)
    box(g,.034,.071,.022,x,.066,z,slate)
  }
  box(g,.513,.037,.367,0,.101,0,trim,.009)
  box(g,.482,.544,.344,0,.403,0,'#694d42')
  for(let i=0;i<13;i++){
    let y=.158+i*.046
    box(g,.513,.029,.369,0,y,0,i%2?'#98663c':'#a46f44',.006)
    for(let j of [-1,1]){
      box(g,.502,.014,.017,0,y+.021,.177*j,dark)
      box(g,.013,.013,.182,.237*j,y+.021,0,dark)
    }
  }
  for(let i of [-1,1]){
    for(let j=-10;j<=10;j++)box(g,.012,.127,.013,j*.022,.78,i*.168,'#a46f44')
    for(let j=-7;j<=7;j++)box(g,.012,.127,.012,i*.23,.78,j*.022,'#a46f44')
    box(g,.51,.03,.021,0,.854,i*.18,'#a46f44')
    box(g,.018,.03,.363,i*.246,.854,0,'#a46f44')
    box(g,.486,.015,.014,0,.865,.169*i,dark)
    box(g,.014,.015,.332,.236*i,.865,0,dark)
  }
}
export function services(p,block,dynamic){
  const rng=random(128)
  const art=printStudio()
  checkout(p,art,block,rng)
  atm(p,art,block)
  kiosk(p,art,block)
  copier(p,art,block)
  freezer(p,art,block,rng)
  magazines(p,art,block,rng)
  baskets(p,block)
  return steam(dynamic,5.614,-4.284)
}
