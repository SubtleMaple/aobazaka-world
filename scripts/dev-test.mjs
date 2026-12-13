import {createServer} from 'vite'
import assert from 'node:assert/strict'
const s=await createServer({server:{host:'127.0.0.1',port:0},logLevel:'error'})
try{
 await s.listen()
 const u=s.resolvedUrls.local[0]
 const entry=await fetch(u)
 assert.ok(entry.ok)
 const html=await entry.text()
 assert.ok(html.includes('src="/src/main.js"')&&!html.includes('data-local-launch'))
 const module=await fetch(u+'src/main.js')
 assert.ok(module.ok&&(await module.text()).includes('createModel'))
 console.log('Vite local source entry passed')
}finally{await s.close()}

