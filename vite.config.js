import {defineConfig} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'
import {readFileSync} from 'node:fs'
const license=readFileSync(new URL('./node_modules/three/LICENSE',import.meta.url),'utf8')
export default defineConfig({
  plugins:[{
    // Opening the source folder from Explorer should launch the local build.
    // Dev and build both use the same real module, with no redirect at runtime.
    name:'source-entry',
    transformIndexHtml:{order:'pre',handler(html){
      return html.replace(/<script data-local-launch>[\s\S]*?<\/script>/,'<script type="module" src="/src/main.js"></script>')
    }}
  },viteSingleFile(),{
    name:'include-three-notice',
    transformIndexHtml(html){return html.replace('</head>','<!--\n'+license+'\n-->\n</head>')}
  }],
  build:{target:'es2020',reportCompressedSize:false}
})
