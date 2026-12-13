import {open} from './session.mjs'
import {lines,trace} from './routes.mjs'
const {browser,page,errors}=await open({width:755,height:416})
try{
  const names=process.argv.slice(2)
  for(const name of names.length?names:Object.keys(lines))for(const backwards of [false,true]){
    const r=await page.evaluate(trace,{name,points:lines[name],backwards})
    console.log(JSON.stringify(r))
    if(r.bad.length)process.exitCode=1
  }
  if(errors.length)process.exitCode=1
}finally{await browser.close()}
