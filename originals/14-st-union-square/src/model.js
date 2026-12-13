import * as T from 'three'
import {freeze, group} from './kit.js'
import {base,makeTrack,trackZ} from './track.js'
import {makeStation} from './station.js'
import {makeStairs} from './stairs.js'
import {makeFare} from './fare.js'
import {makeTrain} from './train.js'

export const leadX=-3.923
export function createModel({throughService=false}={}) {
  const root=new T.Group()
  root.name='14 St – Union Square'
  const stats={parts:0,triangles:0}
  for(const [name,make] of [
    ['Platform and cutaway',base],
    ['Broadway line',makeTrack],
    ['Station steelwork and finishes',p=>makeStation(p,throughService)],
    ['Transfers',makeStairs],
    ['Fare control',makeFare],
    // The still renderer takes the parked train. The live scene adds a movable consist separately.
    ...(throughService?[]:[['Q · 9468',p=>makeTrain(group(p,leadX,0,trackZ))]])
  ]){
    const section=group(root)
    section.name=name
    make(section)
    const n=freeze(section)
    stats.parts+=n.parts;stats.triangles+=n.triangles
  }
  root.userData=stats
  return root
}
export const view={target:[.295,1.26,-.177], azimuth:34, elevation:29, width:33.18, height:21.65, distance:105}


