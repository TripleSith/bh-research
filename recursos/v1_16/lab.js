'use strict'
const $=id=>document.getElementById(id),{obs,models,phot,atomic}=BH16
const num=(x,n=2)=>x.toFixed(n).replace('.',','), sci=x=>x?x.toExponential(2).replace('.',',').replace('e+','e'):'0'
const put=(id,s)=>$(id).innerHTML=s
const pairs=models.filter(m=>m.on)
for(const m of pairs)$('model').add(new Option(m.rate+'  ·  '+m.v+'  ·  C = '+m.C+(m.C>1?'  (exploratorio)':''),m.id))
for(const a of obs)$('object').add(new Option(a.name,a.name))
function plot(m){
 const narrow=$('chart').clientWidth<550
 const w=narrow?374:800,h=narrow?255:254,x=e=>46+Math.log10(e)/3.4*(w-58),y=v=>h-38-(Math.log10(v)-34)/5.6*(h-77)
 const txt=(xx,yy,t,c='#99b1ca')=>'<text text-anchor="middle" x="'+xx+'" y="'+yy+'" fill="'+c+'">'+t+'</text>'
 let s='<svg viewBox="0 0 '+w+' '+h+'" font-family="system-ui" font-size="'+(narrow?13:12)+'">'
 for(const [a,b,t,c] of [[1,4.133,'Ópt.','#d1adff'],[4.133,13.6,'UV','#98abff'],[13.6,300,'UV extremo','#d3b8ff'],[300,2500,'Rayos X','#ffbc76']]){
   s+='<rect x="'+x(a)+'" y="25" width="'+(x(b)-x(a))+'" height="'+(h-63)+'" fill="'+c+'" opacity=".06"/>'+txt(x(Math.sqrt(a*b)),16,t,c)
 }
 for(let p=34;p<=39;p++)s+='<path d="M46 '+y(10**p)+'H'+(w-12)+'" stroke="#284157"/>'+txt(21,y(10**p)+4,'1e'+p)
 for(const e of [1,4,13.6,54.4,300,2000])s+=txt(x(e),h-18,String(e).replace('.',','))
 for(const a of models.filter(a=>a.id===m.id).sort((a,b)=>Number(a.on===m.on)-Number(b.on===m.on))){
   const d=a.spectrum.filter(([e])=>e>=1&&e<=2500).map(([e,v])=>x(e)+','+Math.min(h,y(Math.max(v,1)))).join(' ')
   s+='<polyline clip-path="url(#frame)" fill="none" stroke="'+(a.on?'#d3b8ff':'#ffbc76')+'" stroke-width="'+(a.on===m.on?2.8:1.6)+'" stroke-dasharray="'+(a.on?'none':'6 4')+'" points="'+d+'"/>'
 }
 put('chart',s+'<defs><clipPath id="frame"><rect x="46" y="25" width="'+(w-58)+'" height="'+(h-63)+'"/></clipPath></defs></svg><div class="note">νLν en erg/s · Energía del fotón en eV · Escalas logarítmicas</div>')
}
function comparison(m){
 return phot.filter(p=>p.name===$('object').value).map(p=>({p,s:Math.max(Math.abs(p.MV-m.MV)/.5,Math.abs(p.BV-m.BV)/.15)})).sort((a,b)=>a.s-b.s)[0]
}
function update(){
 const on=$('on').checked, m=models.find(a=>a.on===on&&a.id===$('model').value),a={...obs.find(x=>x.name===$('object').value)}
 $('lineset').hidden=a.name!==BH16.guo.name
 if(!$('lineset').hidden&&$('aperture').value==='new')Object.assign(a,BH16.guo)
 plot(m)
 put('stats',[['Mᵥ · mag',num(m.MV,3)],['B−V · mag',num(m.BV,3)],['UV extremo · erg/s',sci(m.EUV)],['X 0,3–10 keV · erg/s',sci(m.X)]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join(''))
 put('source','Potencia radiada <b>'+sci(m.L)+' erg/s</b><br>Suministro para '+num(m.days,1)+' días.<br>Potencia cinética de '+sci(m.Lkin)+' erg/s.')
 put('force',m.force<1?'<em>Falta impulso</em> según la estimación electrónica de BH-015.':'El impulso estimado alcanza en BH-015. La estabilidad sigue abierta.')
 put('summary',(on?'Los fotones ceden al gas un '+num(-100*m.comp,1)+' % de la potencia neta, que vuelve a radiarse. ':'La dispersión conserva la energía de cada fotón. ')+
 'La plantilla más cercana en gri es <b>'+m.gri+'</b>. Al añadir U, el error mínimo pasa de '+num(m.Egri,3)+' a '+num(m.EUgri,3)+' mag. La cola X es sensible a la resolución.')
 put('name',a.name)
 put('ref',({A:'ABOLMASOV ET AL.',K:'KAARET Y CORBEL',G:'GÚRPIDE ET AL.'})[a.ref]||a.ref||'SIN LÍNEAS EN LA MUESTRA')
 const {p,s}=comparison(m)
 put('phot','HST · '+p.date+' &nbsp; Mᵥ = '+num(p.MV)+' y B−V = '+num(p.BV)+'. '+(s<=1?'<b>Dentro</b>':'<em>Fuera</em>')+' del margen óptico. '+(p.UB==null?'Falta U−B.':'U−B difiere en '+num(Math.abs(m.UB-p.UB))+' mag.')+' Se muestra la época más cercana en V y B−V.')
 put('fx','Rayos X · 0,3–3,5 keV. La luminosidad aparente publicada equivale a <em>'+num(a.LX/m.Xsoft)+(a.LXhigh?' y '+num(a.LXhigh/m.Xsoft)+' (estados bajo y alto)':'')+' veces</em> el valor intrínseco simulado. Comparación entre épocas, sin corregir absorción externa.')
 const gas=atomic[$('temp').value], ne=+$('density').value,D=m.days/365.25,steady=$('history').value==='steady',W=2*(+$('radius').value)*3.085677581491367e18/2.99792458e10/31557600
 const f=+$('cover').value/100,cut=$('cut').checked?'300':''
 $('radius').disabled=steady
 put('perc',num(100*f,0)+' %')
 const calc=k=>{
   const tau=1/(ne*gas[k].alpha*31557600),v=Math.min(D,W)
   const lag=tau*Math.log1p(Math.exp(-Math.abs(D-W)/tau)*(-Math.expm1(-v/tau)))
   const peak=steady?1:W?(v-lag)/W:-Math.expm1(-D/tau)
   const q=m['Q'+k+cut]
   return {tau,q,max:peak*q*gas[k].epsilon/1e36}
 }
 const H=calc('H'),He=calc('He'),upper=a.type&&a.type!=='det'
 put('time','Recombinación de H⁺ en '+num(H.tau,1)+' años y de He²⁺ en '+num(He.tau,1)+' años. '+(steady?'El equilibrio requiere alimentación adicional durante muchas recombinaciones.':'Máximos de un pulso de '+num(m.days,1)+' días. El eco reparte la señal en '+num(W,1)+' años adicionales.'))
 const scale=x=>Math.min(100,Math.max(0,(Math.log10(x)+10)/12*100))
 function bar(k,label,r){
   const val=a[k],limit=k==='He'&&upper
   const value=val?(limit?(a.type==='limit3'?'&lt; ':'≲ '):'')+sci(val*1e36)+(a['s'+k]?' ± '+sci(a['s'+k]*1e36):''):'Sin medición'
   return '<div class="line"><b>'+label+' &nbsp; '+sci(r.max*f*1e36)+'</b><em>'+value+(limit?' · límite':'')+'</em></div><div class="track"><span style="width:'+scale(r.max*f)+'%"></span>'+(val?'<u style="left:'+scale(val)+'%"></u>':'')+'</div>'
 }
 put('bars',bar('H','Hβ',H)+bar('He','He II 4686',He))
 const x=(a.H||0)/H.max,z=upper?0:(a.He||0)/He.max
 const need=Math.max(x+z*He.q/H.q,z)
 const req=a.He*1e36/(f*He.q*gas.He.epsilon)
 put('clock',z?(req<1?'Para explicar solo He II se necesitarían al menos <b>'+num(-He.tau*Math.log1p(-req),1)+' años</b> con este espectro constante, sin retardo geométrico ni ionización previa.':'Incluso a largo plazo, falta capacidad para explicar He II con esta intercepción.'):'')
 $('verdict').className=need>f?'warn':''
 put('verdict',(need?'Fracción mínima requerida · '+(need>100?sci(need)+' veces el total':num(100*need,1)+' %')+'. '+(need>f?'Faltan fotones primarios para explicar toda la emisión medida.':'El presupuesto ideal alcanza. Falta demostrar que el gas se comporte así.'):'Sin detecciones para exigir una potencia mínima.')+(upper?' El límite en He II equivale a '+num(100*a.He/He.max,1)+' % del máximo de helio con intercepción completa.':''))
 put('caveat',a.shock39?'Choques probables. La potencia inferida equivale a '+num(a.shock39*1e39/m.Lkin,1)+' veces la cinética del viento. '+(a.name.startsWith('IC')?'Hay discrepancias publicadas sobre el helio. Ver informe.':''):a.type==='limit3'?'Control con pulsaciones. El límite de 3σ admite fugas y actividad intermitente.':a.ref?'Las estrellas vecinas, el polvo y la apertura afectan el contraste.':'La ausencia de un dato en esta selección no fija un límite físico.')
 if(a.ref===BH16.guo.ref)put('caveat','He II estrecha de FORS2 y Hβ de MUSE. El estudio estima nₑ ≲ 20 cm⁻³ para el gas difuso. '+(ne>20?'La densidad elegida excede esa referencia.':'Los trazadores pueden proceder de regiones diferentes.'))
}
$('fit').onclick=()=>{
 const group=models.filter(m=>m.on===$('on').checked&&m.C===1)
 $('model').value=group.sort((a,b)=>comparison(a).s-comparison(b).s)[0].id
 update()
}
$('reset').onclick=()=>location.reload()
document.addEventListener('input',update)
window.addEventListener('resize',update)
update()
