import {site} from '../datos.mjs'
export function GET(){
 return new Response('User-agent: *\nAllow: /\nSitemap: '+site.domain+'/sitemap.xml\n')
}
