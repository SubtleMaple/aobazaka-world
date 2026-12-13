import {chromium} from 'playwright'
import {createServer} from 'vite'
import {mkdir} from 'node:fs/promises'
import {resolve} from 'node:path'
await mkdir('work',{recursive:true})
const server=await createServer({server:{host:'127.0.0.1',port:5512},logLevel:'error'})
await server.listen()
const browser=await chromium.launch({channel:'chrome',downloadsPath:resolve('work')})
try{
  const page=await browser.newPage({acceptDownloads:true})
  page.on('pageerror',err=>console.error(err))
  page.on('console',msg=>{ if(msg.type()==='error')console.error(msg.text())})
  await page.goto(server.resolvedUrls.local[0]+'scripts/export.html')
  await page.waitForFunction(()=>!!window.serializeStation)
  const event=page.waitForEvent('download')
  console.log(await page.evaluate(()=>window.serializeStation()))
  const download=await event
  await download.saveAs(resolve('work/station.bin'))
  await download.delete()
}finally{
  await browser.close()
  await server.close()
}
