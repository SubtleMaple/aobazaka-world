import {execFileSync} from 'node:child_process'
const env={...process.env,OUT:'work/film',MOVIE:'1',W:'1920',H:'1080',FPS:'30',TRAIN:'21',HOUR:'4.05',SECONDS:'201'}
for(const name of ['journey','finish-film','small-film']){
 execFileSync(process.execPath,['scripts/'+name+'.mjs'],{stdio:'inherit',windowsHide:true,env})
}

