import {defineConfig} from 'vite'
import {viteSingleFile} from 'vite-plugin-singlefile'
import {readFileSync} from 'node:fs'

const notice=readFileSync(new URL('./node_modules/three/LICENSE',import.meta.url),'utf8')

export default defineConfig({
  plugins:[viteSingleFile(), {
    name:'include-three-notice',
    transformIndexHtml(html) { return html.replace('</head>', '<!--\n'+notice+'\n-->\n</head>') }
  }],
  build:{target:'es2020', reportCompressedSize:false}
})

