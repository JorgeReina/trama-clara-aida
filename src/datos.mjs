import {readFileSync,readdirSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8').trim()
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())
const norm=text=>text.normalize('NFD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
export function checkKey(key){
 if(!key||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)||/^(con|prn|aux|nul|com\d|lpt\d)$/.test(key))throw Error('Identificador inválido: '+key)
}
function article(file){
 const key=file.split('/').pop().slice(0,-3)
 checkKey(key)
 const [date,heading='',desc='',...rest]=read(file).split(/\r?\n/)
 if(!/^\d{4}-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>today())throw Error('Fecha inválida o futura: '+file)
 const body=rest.join('\n').trim()
 if(!heading.startsWith('# ')||heading.trim().length<10||!desc.trim()||body.split(/\s+/).length<80||body.includes('DESARROLLO'))throw Error('Artículo incompleto: '+file)
 return {key,date,title:heading.slice(2).trim(),desc,body,label:date.split('-').reverse().join('/'),path:'blog-'+key+'.html',blocks:body.split(/\n\s*\n/)}
}
// Coincidencia de secuencias de cinco palabras, contando cada aparición una vez.
function similar(a,b){
 const windows=text=>{const words=norm(text).split(' ');return words.slice(4).map((_,i)=>words.slice(i,i+5).join(' '))}
 const x=windows(a),y=windows(b),counts=new Map()
 for(const k of x)counts.set(k,(counts.get(k)||0)+1)
 let shared=0
 for(const k of y)if(counts.get(k)){shared++;counts.set(k,counts.get(k)-1)}
 return 2*shared/(x.length+y.length)>=0.8
}
function duplicate(a,b){
 if(a.key===b.key||norm(a.title)===norm(b.title)||similar(a.body,b.body))throw Error('Posible duplicado: '+a.key+' / '+b.key)
}

const config=JSON.parse(read('sitio.json'))
const content=JSON.parse(read('contenido.json'))
const posts=readdirSync('articulos').filter(f=>f.endsWith('.md')).map(f=>article('articulos/'+f))
posts.forEach((post,i)=>posts.slice(0,i).forEach(prev=>duplicate(post,prev)))
posts.sort((a,b)=>b.date.localeCompare(a.date)||b.key.localeCompare(a.key))
const pages=['index','blog','metodo',...content.guides.map(g=>g.key),...posts.map(p=>'blog-'+p.key)]
pages.forEach(checkKey)
if(new Set(pages).size!==pages.length)throw Error('Rutas repetidas')
const url=new URL(config.url)
if(url.protocol!=='https:'||url.search||url.hash||url.username||url.password)throw Error('URL pública inválida')
export const site={...content,domain:url.href.replace(/\/$/,''),others:config.otros,posts,pages,svg:read('src/ilustracion.svg')}
