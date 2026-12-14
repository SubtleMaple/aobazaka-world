import './geometry-canvas.mjs'
import * as T from 'three'
import {buildWorldGeometry} from '../src/model.js'
import {streetGeometry} from '../src/render/ground.js'
import {CROSSINGS,POND,RIVER,SEAM} from '../src/world/plan.js'
import {climate} from '../src/world/climate.js'

// Batching replaces the individual objects with merged geometry. A caller
// that needs the authored hierarchy can extract just its metadata before
// each batch is cleared. No hooks are installed in the playable build.
export async function geometryWorld({onGroup}={}){
  const scene=new T.Scene(),pass={reflection:new T.Texture(),river:new T.Texture()}
  const clear=T.Group.prototype.clear
  try{
    if(onGroup)T.Group.prototype.clear=function(){
      onGroup(this)
      return clear.call(this)
    }
    const {ctx:world}=await buildWorldGeometry(scene,pass,climate())
    // The asphalt shader cuts out the koi pond, river and station wells.
    // The CPU surface tests apply the same mask at their hit coordinates.
    const street=new T.Mesh(streetGeometry(),new T.MeshBasicMaterial({color:'#454958'}))
    street.name='青葉通り・地表'
    street.userData.street=true
    scene.add(street)
    street.updateMatrixWorld(true)
    const streetAt=(x,z)=>{
      if(x>SEAM+.001||Math.hypot((x-POND[0])/POND[2],(z-POND[1])/POND[3])<1)return false
      if(x>RIVER[0]&&x<RIVER[1]&&!(z>CROSSINGS[1][0]&&z<CROSSINGS[1][1]))return false
      return !world.nav.entrances.some(w=>x>w.x0&&x<w.x1&&z>w.z0&&z<w.z1)
    }
    return {scene,world,streetAt}
  }finally{
    if(onGroup)delete T.Group.prototype.clear
  }
}
