'use strict'
const $=id=>document.getElementById(id),val=id=>$(id).value,num=id=>Number(val(id))
const fmt=(a,n=2)=>a==null?'—':a.toLocaleString('es-UY',{minimumFractionDigits:n,maximumFractionDigits:n})
const text=(id,s)=>$(id).textContent=s
const cards=items=>'<div class="cards">'+items.map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')+'</div>'
function show(tab){
 for(const b of document.querySelectorAll('[data-tab]')){
  const on=b.dataset.tab===tab
  b.setAttribute('aria-pressed',on);$(b.dataset.tab).hidden=!on
 }
}
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>show(b.dataset.tab)
function flag(id,msg,ok){
 text(id,msg);$(id).className='chip '+(ok?'ok':'warn')
}
const mint='#d3b8ff',gold='#ffc77c'
const label=(x,y,t,a='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+a+'" fill="#b2cadd" font-size="14">'+t+'</text>'
const line=(x,y,x1,y1)=>'<path d="M'+x+' '+y+'L'+x1+' '+y1+'" stroke="#29445c"/>'
const path=(xs,ys,col)=>'<polyline points="'+xs.map((x,i)=>x+','+ys[i]).join(' ')+'" stroke="'+col+'" stroke-width="2.3" fill="none"/>'
const diamond=(x,y,c)=>'<path transform="translate('+x+' '+y+')" d="M0 -7L7 0L0 7L-7 0Z" stroke="'+c+'" stroke-width="2.6" fill="#0d1a28"/>'
const circle=(x,y,c)=>'<circle cx="'+x+'" cy="'+y+'" r="5.5" fill="'+c+'"/>'
const rates=[2,4,8,16,32],vels=[600,1200,2400]
function plot(w,tol){
 const m=w.spectrum.mag,key=val('bands')
 const indices={gri:[0,1,2],Ugri:[3,0,1,2],win:Array.from({length:15},(_,i)=>i+4),all:[3,0,1,2,...Array.from({length:15},(_,i)=>i+4)]}[key]
 const ref=templates.find(t=>t.name===w[key]).mags
 const delta=indices.map(i=>m[i]-ref[i]), shift=(Math.min(...delta)+Math.max(...delta))/2
 const a=indices.map(i=>m[i]),b=indices.map(i=>ref[i]+shift)
 const lo=Math.min(...a,...b)-tol-.08,hi=Math.max(...a,...b)+tol+.08
 const x=indices.map((_,j)=>95+j*635/(indices.length-1)),y=u=>30+(u-lo)/(hi-lo)*205
 let s=label(64,18,'Magnitud AB · más brillante arriba','start')
 for(let j=0;j<=4;j++){
  const u=lo+j*(hi-lo)/4
  s+=line(68,y(u),752,y(u))+label(61,y(u)+5,fmt(u,1),'end')
 }
 const ix=indices.map((_,i)=>i)
 const poly=[...ix.map(i=>x[i]+','+y(b[i]-tol)),...ix.reverse().map(i=>x[i]+','+y(b[i]+tol))]
 s+='<polygon points="'+poly.join(' ')+'" fill="#ecac5030"/>'+path(x,b.map(y),gold)+path(x,a.map(y),mint)
 indices.forEach((i,j)=>{
  s+=diamond(x[j],y(b[j]),gold)+circle(x[j],y(a[j]),mint)
  if(i<4||(i-4)%3===0)s+=label(x[j],261,['g','r','i','U'][i]||String(415+(i-4)*30))
 })
 if(indices.length>4)s+=label(415,284,'Centros de ventanas en nm')
 $('plot').innerHTML=s
}
function wind(){
 const example=val('gas')==='example'
 if(example){$('rate').value=1;$('vel').value=1}
 $('rate').disabled=$('vel').disabled=example
 const rate=rates[num('rate')],v=vels[num('vel')],e=num('eps')/100,k=val('bands')
 const w=example?chosen:winds.find(a=>a.rate===rate&&a.v===v&&a.gas===val('gas'))
 text('loss',rate+' × 10⁻⁵ M☉/año');text('speed',v+' km/s');text('precision',fmt(e))
 $('formal').hidden=!w.spectrum
 text('stellar','')
 if(!w.spectrum){
  text('match','Presupuesto insuficiente');flag('verdict','Sin solución',false)
  text('warning','El viento requiere el '+fmt(w.Wfrac*100,1)+' % de la potencia disponible. No se calcula una fotosfera.');text('depth','Sin solución energética.');return
 }
 const diff=w['E'+k],invalid=w.excess>.001
 text('match','Forma más cercana · '+w[k])
 flag('verdict',invalid?'Cierre inválido':diff<=e?'Dentro del margen':'Distinguible en el modelo',diff<=e&&!invalid)
 plot(w,e)
 $('numbers').innerHTML=cards([['Residuo máximo',fmt(diff,3)+' mag'],['Magnitud V',fmt(w.MV)],['Color B−V',fmt(w.BV)],
 ['Temperatura efectiva',fmt(w.Teff,0)+' K'],['Potencia total',fmt(w.Lsun,0)+' L☉'],['Suministro',fmt(w.time_d,1)+' días']])
 text('meaning','Entre 300 y 1100 nm sale el '+fmt(100*w.optical,2)+' % de la potencia. El gas reemite '+(w.thermal_opt>.999?'más del 99,9':fmt(100*w.thermal_opt,1))+' % de esa luz y el '+fmt(100*w.thermal,1)+' % de la energía total en este modelo. La duración del parecido no se conoce.')
 const warn=[]
 if(example)warn.push('Caso elegido después del barrido, con densidad diez veces mayor en grumos ópticamente finos. No es una observación. Tasa y velocidad fijas.')
 if(invalid)warn.push('El cierre angular falla. Se muestran valores formales excluidos del contraste HST.')
 if(w.gas==='ff')warn.push('Control sin absorción ligada. La ionización completa está impuesta.')
 if(w.y>=1)warn.push('Comptonización potencialmente importante (y ≈ '+fmt(w.y,1)+').')
 if(w.force<1)warn.push('La dispersión electrónica sola no cubre el impulso estimado.')
 if(w.tpeak<1)warn.push('El máximo de potencia no alcanza profundidad efectiva unitaria.')
 text('warning',warn.join(' ')||'La termalización del continuo no garantiza líneas de absorción estelares.')
 if(!invalid&&w.gas==='LTE'){
  const can=Math.abs(w.MV+5.65504),col=Math.abs(w.BV-.14)
  $('stellar').innerHTML='<b>Comparación con Canopus (F0 Ib).</b> Diferencia de '+fmt(can,3)+' mag en V absoluta y '+fmt(col,3)+' mag en B−V. El viento emite '+fmt(w.Lsun/13996.41,1)+' veces su potencia bolométrica. Canopus es una referencia estelar. <a href="../recursos/v1_15/results/supergiants.csv">Ver nueve controles ↗</a>'
 }
 const levels=[['350 nm · absorción',w.R350,'#adabff'],['550 nm · absorción',w.R550,mint],['800 nm · absorción',w.R800,'#ff9577'],['Dispersión',w.Rsc,gold]]
 $('depth').innerHTML=levels.map(([a,b,c])=>'<div>'+a+'<div class="track"><div style="width:'+100*b/Math.max(...levels.map(l=>l[1]))+'%;background:'+c+'"></div></div><b>'+fmt(b,1)+' R☉</b></div>').join('')
}
for(const id of ['rate','vel','gas','bands','eps'])$(id).oninput=wind
$('restore').onclick=()=>{for(const [id,v] of Object.entries({rate:2,vel:1,gas:'LTE',bands:'gri',eps:9}))$(id).value=v;wind()}
hst.forEach((r,i)=>$('epoch').add(new Option(r.name+' · '+r.date,i)))
function compare(){
 const a=hst[num('epoch')],x=u=>70+(u+.6)*555,y=u=>27+(u+7.8)*43
 text('target',a.name+' · '+a.date)
 flag('test',a.score<=1?'Cerca en V y B−V':'Fuera del margen',a.score<=1)
 let s=label(70,18,'Magnitud V absoluta','start')+label(400,336,'Color B−V · mag')
 for(const u of [-.4,-.2,0,.2,.4])s+=line(x(u),28,x(u),294)+label(x(u),315,fmt(u,1))
 for(let m=-7;m<=-2;m++)s+=line(70,y(m),734,y(m))+label(55,y(m)+5,m,'end')
 s+='<rect x="'+x(a.BV-.15)+'" y="'+y(a.MV-.5)+'" width="166.5" height="43" fill="#ffc77c1d" stroke="'+gold+'" stroke-dasharray="4 5"/>'
 for(const w of winds.filter(w=>w.gas==='LTE'&&w.spectrum&&w.excess<=.001))s+=circle(x(w.BV),y(w.MV),mint)
 hst.forEach((b,i)=>{
  s+='<g data-i="'+i+'" transform="translate('+x(b.BV)+' '+y(b.MV)+')"><title>'+b.name+' · '+b.date+'</title><circle r="9" fill="transparent"/><path d="M-6 0H6M0 -6V6" stroke="'+gold+'" stroke-width="2"/></g>'
 })
 $('hr').innerHTML=s+diamond(x(a.predBV),y(a.predMV),'white')+'<circle cx="'+x(a.BV)+'" cy="'+y(a.MV)+'" r="10" fill="none" stroke="white" pointer-events="none"/>'
 $('compare').innerHTML=cards(['MV','BV','UB'].map((k,i)=>[['Mᵥ','B−V','U−B'][i]+' · dato / modelo',fmt(a[k])+' / '+fmt(a['pred'+k])]))
 text('uv',(a.UB===null?'Sin U−B medido para esta prueba.':'Al incluir U−B ninguna combinación de la malla satisface las tres tolerancias.')+' '+(a.y>=1?'El modelo más cercano omite un posible efecto Compton importante.':'El máximo espectral no está termalizado.'))
}
$('hr').onclick=e=>{const p=e.target.closest('[data-i]');if(p){$('epoch').value=p.dataset.i;compare()}}
$('epoch').onchange=compare
$('epoch').value=hst.findIndex(a=>a.name==='M83 IXO 82')
$('showWind').onclick=()=>{
 const a=hst[num('epoch')]
 $('restore').click();$('rate').value=rates.indexOf(a.rate);$('vel').value=vels.indexOf(a.v);wind();show('origin')
}
const records=orbits.records
for(const g of ['wide-BH','wide-NS','BH','NS','SB2']){
 const group=document.createElement('optgroup');group.label=g
 records.forEach((r,i)=>{if(r.group===g)group.append(new Option(r.name,i))})
 $('system').append(group)
}
function binary(){
 const manual=val('system')==='manual',mode=val('mode')
 $('own').hidden=!manual;$('use').hidden=manual
 const r=manual?null:records[num('system')]
 text('title',manual?'Observaciones propias':r.name)
 text('cutValue',fmt(num('cut'),1)+' M☉');text('marginValue',fmt(num('margin'))+' mag')
 let q
 if(manual){
  if(!$('own').checkValidity()){
   text('info','Revisá los campos marcados.');for(const i of ['bounds','matrix','beta','next'])text(i,'');return
  }
  const f=num('period')*86400*(num('K')*1000)**3*(1-num('e')**2)**1.5/(2*Math.PI*6.6743e-11*1.98847e30)
  q={fl:f,fh:f,ml:num('star'),mh:num('star'),il:num('inc'),ih:num('inc')||90,orbit:$('confirmed').checked,
    bright:val('absg')===''?null:num('absg'),limit:val('maxlight')===''?null:num('maxlight')/100}
  text('info','Función de masa de '+fmt(f,4)+' M☉.')
 }else{
  q={...r.q}
  if(mode!=='all')q.rlo=q.rhi=null
  if(mode==='orbit')Object.assign(q,{ml:0,mh:null,il:0,ih:90,bright:null})
  text('info','f = '+fmt(r.f,4)+' M☉. '+(r.reason?'Gaia · '+r.reason+'. ':'')+(q.il?'Inclinación conjunta publicada y masa visible con márgenes.':'Sin inclinación ni masa visible adoptadas.')+(q.rlo==null?' Sin restricción del fotocentro.':''))
 }
 q.cut=num('cut');q.margin=num('margin')
 const a=reconstruct(q,orbits.grid)
 $('bounds').innerHTML=q.orbit?cards([['Masa mínima',fmt(a.min)+' M☉'],['Masa máxima',isFinite(a.max)?fmt(a.max)+' M☉':'Sin cota'],['Luz secundaria',a.cap===1?'Sin límite útil':'≤ '+fmt(100*a.cap,1)+' %']]):''
 $('matrix').innerHTML=a.states.map((s,i)=>'<div><b>'+['Estrella aislada','Dos estrellas normales','Triple con par normal','Enana blanca o estrella de neutrones','Agujero negro oscuro'][i]+'</b><span class="'+(s.state==='excluida'?'warn':s.state==='abierta'?'ok':'')+'">'+s.state+'</span><small>'+s.why+'</small></div>').join('')
 const need=a.states[2].beta
 text('beta',need==null?'':('La pareja normal exigiría al menos '+fmt(100*need,2)+' % de la luz total, incluido el margen.'+(r?.extra&&q.rlo?' El análisis publicado limita la contribución al '+fmt(100*r.extra,2)+' %.':'')))
 text('next',a.next)
}
$('own').onsubmit=e=>e.preventDefault()
$('binary').oninput=binary
$('system').value=records.findIndex(r=>r.name==='Gaia NS1')
wind();compare();binary();show('origin')
