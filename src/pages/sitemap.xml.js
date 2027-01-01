import {site} from '../datos.mjs'
export function GET(){
 const urls=site.pages.map(k=>'<url><loc>'+site.domain+'/'+(k==='index'?'':k+'.html')+'</loc></url>')
 return new Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.join('')+'</urlset>')
}
