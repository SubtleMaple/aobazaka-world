import {box,rod,cyl} from './kit.js'

const wood='#75513d', maple='#dfab72', riser='#af7952', dark='#5e423a', edge='#945937'
function slab(p,x0,x1,z0,z1){
  box(p,x1-x0,.186,z1-z0,(x1+x0)/2,3.04,(z0+z1)/2,'#b9835c',false)
}

// The top landing belongs to the upper storey. The flight and its stringers
// travel with the living room. The rail separates at the floor joint.
export function staircase({base,upper}){
  slab(upper,-4,4,-.81,1.963)
  slab(upper,-4,-3.03,-1.964,-.81)
  slab(upper,-.35,4,-1.964,-.81)
  slab(upper,-3.03,-.35,-1.964,-1.91)
  slab(upper,-1.04,-.35,-1.91,-.81)
  for(let i=0;i<5;i++)
    box(upper,.689,.037,.22-.003,-.695,3.1515,-1.8+i*.22,i%2?'#d59f6c':'#d8ac79',false)
  // Exposed finishes on the cut faces of the slab and foundation.
  for(const [p,y] of [[base,.15],[upper,3.08]]){
    box(p,7.99,.077,.045,0,y,1.951,wood,false)
    box(p,7.99,.019,.051,0,y+.044,1.951,maple,false)
    for(let u=-3;u<=3;u++)box(p,.105,.073,.048,u,y,1.96,riser,false)
  }
  for(const s of [-1,1])box(upper,7.92,.044,.062,0,2.956,s*1.895,wood,false)
  const N=14, dx=2.72/N, dy=(3.17-.24)/(N+1), x0=-3.76
  for(let i=0;i<N;i++){
    const y=.24+dy*(i+1), x=x0+(i+.5)*dx
    box(base,dx+.023,.049,.953,x-.009,y-.0245,-1.363,i%2?maple:'#d69c61')
    box(base,.032,dy-.046,.917,x-dx/2+.02,y-.049-(dy-.046)/2,-1.363,riser,false)
    box(base,.026,.011,.944,x-.092,y-.004,-1.363,'#fce0ad',false)
    if(i===N-1)box(base,.045,dy,.935,-1.062,y+dy/2,-1.363,wood)
  }
  // Two shaped stringers. The inside rail stops just below the upper floor.
  for(const z of [-1.806,-.921]){
    const rail=box(base,Math.hypot(dx*N,dy*N),.158,.066,x0+dx*N*.5,.24+dy*N*.5-.016,z,wood)
    rail.rotation.z=Math.atan2(dy,dx)
  }
  const barY=i=>.24+(i+1)*dy+.768
  for(let i=0;i<N;i++){
    const x=x0+(i+.47)*dx
    const w=i%3===0?.054:.023
    const bottom=barY(i)-.77,cut=Math.min(barY(i),3.045)
    box(base,w,cut-bottom,w,x,(bottom+cut)/2,-.914,i%3===0?edge:dark,false)
    if(cut<barY(i))box(upper,w,barY(i)-cut,w,x,(barY(i)+cut)/2,-.914,i%3===0?edge:dark,false)
    if(i%3===0)cyl(barY(i)>3.045?upper:base,.043,.034,x,barY(i),-.914,maple,10,false)
  }
  const joint=[x0+(.47+(3.045-barY(0))/dy)*dx,3.045,-.914]
  rod(base,[x0+.34*dx,barY(-.13),-.914],joint,.039,wood,9)
  rod(upper,joint,[-1.024,3.91,-.914],.039,wood,9)
  rod(upper,[-1.024,3.91,-.914],[-1.024,3.98,-.797],.039,wood,9)
  for(let i=0;i<=12;i++){
    const x=-3.056+i*(2.032/12), w=i%4===0?.062:.024
    box(upper,w,.803,w,x,3.568,-.797,i%4===0?wood:edge,false)
  }
  for(const y of [3.248,3.983]){
    box(upper,2.115,.064,.078,-2.04,y,-.797,wood)
    box(upper,.063,.064,1.125,-3.056,y,-1.348,wood)
  }
  for(let i=1;i<7;i++)box(upper,.034,.798,.034,-3.056,3.569,-.797-.172*i,edge,false)
}

