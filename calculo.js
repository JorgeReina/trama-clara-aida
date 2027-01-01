const form=document.querySelector('form'), result=document.querySelector('output')
const fmt=n=>n.toLocaleString('es-ES',{maximumFractionDigits:3})
const ceil=n=>Math.ceil(n-1e-10)
const plural=(n,w)=>fmt(n)+' '+w+(n===1?'':'s')
function calculate([x,y,ct,edge,border]){
 const w=x*2.54/ct,h=y*2.54/ct
 const pair=(a,b)=>fmt(a)+' × '+fmt(b)+' cm'
 const cut=[ceil(w+2*edge),ceil(h+2*edge)],hole=[ceil(w+2*border),ceil(h+2*border)]
 const left=Math.min(cut[0]-hole[0],cut[1]-hole[1])/2
 return [pair(...cut),'Corte de tela · ancho × alto','Bordado de '+pair(w,h),'Hueco visible de '+pair(...hole),left<=0?'Margen insuficiente. Aumenta la tela o reduce el borde visible antes de cortar.':'Quedan al menos '+fmt(left)+' cm por lado para fijar. Confírmalo con quien enmarque.']
}
function refresh(){
 const fields=Array.from(form.querySelectorAll('input,select'))
 const invalid=fields.find(el=>!el.validity.valid)
 const rows=invalid?['Revisa la medida',invalid.labels[0].firstChild.textContent+' · '+invalid.validationMessage]:calculate(fields.map(el=>Number(el.value)))
 result.replaceChildren(...rows.map((text,i)=>{
 const el=document.createElement(i?'span':'strong')
 el.textContent=text
 return el
 }))
}
form.oninput=refresh
form.onreset=()=>setTimeout(refresh)
form.onsubmit=e=>{e.preventDefault();refresh();result.focus();result.scrollIntoView({block:'center'})}
document.querySelector('#print').onclick=()=>{if(form.reportValidity())window.print()}
refresh()
