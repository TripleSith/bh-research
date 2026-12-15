'use strict'
const $=id=>document.getElementById(id),fmt=(v,n=2)=>Number(v).toLocaleString('es-UY',{minimumFractionDigits:n,maximumFractionDigits:n})
const {rows,wide,radio,rot,grid}=bh14
const groups={'wide-BH':'BH · órbita ancha','wide-NS':'NS · órbita ancha',BH:'BH · rayos X',NS:'NS · rayos X',SB2:'Binarias SB2'}
const opt=(el,t,v)=>el.add(new Option(t,v))
for(const u of bh14.boxes){
 const tr=$('boxes').insertRow()
 tr.insertCell().textContent=u.name
 for(const k of ['AG','Mass','Delta','DeltaPair'])tr.insertCell().textContent=fmt(u['min'+k])+' a '+fmt(u['max'+k])
}
for(const [g,t] of Object.entries(groups)){
 const a=rows.filter(r=>r.group===g), b=a.filter(r=>!r.reason)
 const list=document.createElement('optgroup')
 list.label=t
 for(const r of a)list.append(new Option(r.name+(r.reason?' · sin prueba Gaia':''),r.name))
 $('name').append(list)
 const tr=$('counts').insertRow()
 for(const item of [t,a.length,a.filter(r=>r.A).length,b.length,...['A','B','AB'].map(k=>b.filter(r=>r[k]).length)])tr.insertCell().textContent=item
}
function light(x){
 const i=grid.findIndex(([m])=>m>=x)
 if(i<0)return grid.at(-1)[1]
 if(i===0)return grid[0][1]
 const [a,y]=grid[i-1],[b,z]=grid[i]
 return y+(x-a)*(z-y)/(b-a)
}
function mag(x,two){
 if(x<grid[0][0]*(two?2:1))return null
 let f=light(x)
 if(two){
  const cuts=grid.flatMap(([m])=>[m,x-m]).filter(t=>t>=grid[0][0]-1e-10&&t<=x/2+1e-10)
  f=Math.min(...cuts.map(t=>light(t)+light(x-t)))
 }
 return -2.5*Math.log10(f)
}
const current=()=>rows.find(r=>r.name===$('name').value)
function select(mode='base'){
 const r=current(),el=$('mode')
 el.replaceChildren()
 opt(el,'Solo función de masa','base')
 if(wide.some(w=>w.name===r.name)){
  opt(el,'Masa visible · órbita de canto','edge')
  opt(el,'Inclinación Gaia DR3','m_nss')
  opt(el,'Inclinación del ajuste conjunto','joint')
 }
 if(radio.some(w=>w.name===r.name))opt(el,'Función de masa + VLBI','radio')
 if(!r.reason)for(const t of rot.filter(t=>t.name===r.name))opt(el,'Rotación UVES · '+t.template,t.template)
 el.value=mode
 paint()
}
function chart(r,m,d){
 const x=v=>66+Math.log(v/.07)/Math.log(12/.07)*682,y=v=>282-(Math.max(-22,Math.min(8,v))+22)*8.6
 const tx=(a,b,c,anchor='middle',cl='')=>'<text x="'+a+'" y="'+b+'" text-anchor="'+anchor+'" class="'+cl+'">'+c+'</text>'
 const ln=(a,b,c,e,u='#283c50')=>'<path stroke="'+u+'" d="M'+a+','+b+'L'+c+','+e+'"/>'
 let s='<g font-size="13" fill="#adc4d8"><rect x="'+x(3)+'" y="24" width="'+(748-x(3))+'" height="'+(y(.75)-24)+'" fill="#105448" opacity=".48"/>'
 for(const a of [.1,.25,.5,1,2,3,5,10])s+=ln(x(a),24,x(a),282,a===3?'#71ad9c':undefined)+tx(x(a),302,String(a).replace('.',','))
 for(const b of [-20,-15,-10,-5,0,5])s+=ln(66,y(b),748,y(b))+tx(54,y(b)+4,b,'end')
 s+=ln(66,y(.75),748,y(.75),'#71ad9c')+tx(70,15,'ΔG  ·  mag','start')+tx(410,330,'Masa de prueba (M☉)   ·   escala logarítmica')+tx(737,42,'M ≥ 3   y   ΔG > 0,75','end','zone')
 const glyph=(a,b,u,active=false)=>{
  const bh=u.group.endsWith('BH'),ns=u.group.endsWith('NS')
  const color=bh?'#d3b8ff':ns?'#ffc77c':'#9ab6dc'
  return '<g data-n="'+rows.indexOf(u)+'" transform="translate('+x(a)+' '+y(b)+')" fill="'+color+'"><title>'+u.name+' · '+fmt(a)+' M☉ · '+fmt(b)+' mag</title>'+
   (active?'<circle r="10" fill="#071729" stroke="white" stroke-width="2"/>':'')+
   (bh?'<circle r="5"/>':ns?'<path d="M0 -6L6 0L0 6L-6 0Z"/>':'<path d="M-4 0H4M0 -4V4" stroke="'+color+'" stroke-width="1.6"/>')+'</g>'
 }
 for(const u of rows)if(u!==r&&u.delta!==null)s+=glyph(u.f,u.delta,u)
 if(d!==null)s+=glyph(m,d,r,true)
 $('sky').innerHTML=s+'</g>'
}
function paint(){
 const r=current(),mode=$('mode').value,w=wide.find(t=>t.name===r.name)
 const vl=mode==='radio'?radio.find(t=>t.name===r.name):null
 const t=rot.find(t=>t.name===r.name&&mode===t.template)
 const m=t?t.floor:w&&mode!=='base'?w[mode==='joint'?'m_joint':mode]:r.f
 const two=$('rival').value==='two',pred=mag(m,two),valid=!!vl||!r.reason
 const stress=vl?vl.stress:r.stress
 const ext=$('law').value==='stress'?stress:Number($('dust').value)
 $('dust').disabled=!valid
 if(valid)$('dust').value=ext
 $('av').textContent=valid?fmt(ext)+' mag':'—'
 const p=vl?vl.plx_radio-2*vl.err_radio:r.plx-2*r.err
 const crit=valid&&pred!==null?r.G+5*Math.log10(p)-10-pred-.75:null
 const d=crit===null?null:crit-ext+.75
 $('heading').textContent=r.name
 const both=d>.75&&m>=3
 $('status').textContent=d===null?'Sin contraste':both?'Masa alta y exceso de luz previsto':d>.75?'Solo tensión de luz':m>=3?'Solo masa alta':'Sin alerta conjunta'
 $('status').className=both?'ok':'warn'
 chart(r,m,d)
 $('metrics').innerHTML=[['Masa de prueba',fmt(m,3)+' M☉'],['Diferencia ΔG',d===null?'—':fmt(d)+' mag'],['A_G crítico',crit===null?'—':fmt(crit)+' mag']].map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')
 let msg=!valid?'Gaia no permite el contraste por '+r.reason+'. '+(radio.some(a=>a.name===r.name)?'Probá la distancia VLBI.':'La falta de datos deja abierta la pregunta.'):pred===null?'La masa mínima cae por debajo de la calibración. No se obtiene una cota útil de luz.':
 d>.75?'La hipótesis estelar exigiría al menos '+fmt(10**(.4*d),1)+' veces el flujo de todo el sistema. Revisá la extinción y las alternativas antes de inferir un compacto.':'Con estos supuestos, el exceso de luz predicho no supera el margen de 0,75 mag. Puede haber un compacto aunque esta prueba no lo revele.'
 if(m>5.4)msg+=' La luminosidad mínima se limita al valor de una B3 V.'
 if(d!==null&&(d< -22||d>8))msg+=' El punto se muestra en el borde del gráfico.'
 if(t)msg+=' La estimación supone sincronismo y llenado del lóbulo de Roche.'
 if(w&&mode!=='base')msg+=' Masa visible adoptada de '+fmt(w.star)+' M☉ e inclinación de '+fmt(mode==='edge'?90:mode==='joint'?w.i_joint:w.i_nss,1)+'°.'
 $('interp').textContent=msg
 $('source').textContent=(r.gaia?'Gaia DR3 '+r.gaia+' · G '+fmt(r.G)+' · ':'')+(vl?'Paralaje VLBI':w?'Paralaje orbital NSS':r.ref)+' · Fondo fijo de sistemas con ΔG calculable. Elegí otro punto para examinarlo.'
}
$('name').onchange=()=>select()
$('sky').onclick=e=>{const a=e.target.closest('[data-n]');if(a){$('name').value=rows[+a.dataset.n].name;select()}}
for(const id of ['mode','rival','law'])$(id).onchange=paint
$('dust').oninput=()=>{$('law').value='manual';paint()}
for(const b of document.querySelectorAll('[data-target]'))b.onclick=()=>{
 $('name').value=b.dataset.target;$('rival').value='one';$('law').value=b.dataset.ext?'manual':'stress';$('dust').value=b.dataset.ext||0;select(b.dataset.mode)
 $('heading').scrollIntoView({block:'center'})
}
function reset(){$('name').value='Gaia BH1';$('law').value='stress';$('rival').value='one';select()}
$('reset').onclick=reset
reset()
