import { defineConfig } from 'astro/config'
import {readFileSync} from 'node:fs'
const url=new URL(JSON.parse(readFileSync('sitio.json','utf8')).url)
export default defineConfig({
  site:url.origin,
  base:url.pathname,
  output:'static',
  build:{format:'file'},
  compressHTML:false
})
