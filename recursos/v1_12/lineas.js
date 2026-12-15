const $=id=>document.getElementById(id),set=(id,t)=>$(id).textContent=t
const fmt=(v,k=1)=>v.toFixed(k).replace('.',','),pct=v=>fmt(v*100)+' %'
const mint='#d3b8ff',gold='#ffc77c',pink='#ff89a5'
const refs={Procyon:'Proción',Tau:'τ Ceti',Alpha:'α Cen A',Indi:'ε Indi',Eri:'ε Eridani'}
let obj='GRO'
function plot(id,lo,hi,min,max,xt,yt,k=1,j=1){
 const w=Math.max(235,$(id).clientWidth),h=244
 const X=x=>48+(w-70)*(x-lo)/(hi-lo),Y=y=>188-152*(y-min)/(max-min)
 let t='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+yt+' según '+xt+'">'
 function label(x,y,str,a='middle'){t+='<text x="'+x+'" y="'+y+'" text-anchor="'+a+'">'+str+'</text>'}
 function line(a,b,c,d,color){t+='<line x1="'+X(a)+'" x2="'+X(c)+'" y1="'+Y(b)+'" y2="'+Y(d)+'" stroke="'+color+'"/>'}
 label(0,17,yt,'start')
 for(let i=0;i<=4;i++){
  const x=lo+(hi-lo)*i/4,y=min+(max-min)*i/4
  line(lo,y,hi,y,'#263c51');label(40,Y(y)+4,fmt(y,j),'end');label(X(x),210,fmt(x,k))
 }
 label(w/2,235,xt)
 return {line,curve(arr,color){
 t+='<polyline fill="none" stroke="'+color+'" stroke-width="2.2" points="'+arr.map(([x,y])=>X(x)+','+Y(y)).join(' ')+'"/>'
 },dot(x,y,bad=false){t+='<g><title>'+fmt(x,3)+' · '+fmt(y,2)+'</title>'
 if(bad)t+='<path d="M'+(X(x)-5)+' '+(Y(y)-5)+'l10 10m0 -10l-10 10" stroke="'+pink+'" stroke-width="3"/>'
 else t+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4.2" fill="'+mint+'" stroke="#081628"/>'
 t+='</g>'},end(){$(id).innerHTML=t+'</svg>'}}
}
function profile(){
 const r=lab.profiles[obj][$('feature').value],f=+$('f').value/100
 set('ref',obj==='GRO'?'Referencia · Proción':'Referencia · ε Indi')
 set('pc',pct(f));set('ew',fmt(r.ew,3)+' Å');set('pred',fmt(r.ref*(1-f),3)+' Å');set('n',r.N)
 const full=[0,...r.measured,...r.template]
 const g=plot('absorption',-2.6,2.6,Math.min(...full)*100-3,Math.max(...full)*100+3,'Distancia al centro de la plantilla (Å)','Absorción relativa (%)',1,0)
 g.line(-2.6,0,2.6,0,'#7592aa')
 for(const [arr,m,color] of [[r.template,1-f,gold],[r.measured,1,mint]])g.curve(arr.map((y,i)=>[i*.052-2.6,y*m*100]),color)
 g.end()
 set('ewNote','Área en una ventana de 5,2 Å, con continuo local. Centro de la referencia a '+fmt(r.center,2)+' Å. El gráfico se suaviza para lectura. El control de gas modifica sólo la curva simulada.')
}
function velocities(){
 const ref=$('template').value,ok=r=>r.key===obj&&r.ref===ref
 const o=lab.orbits.find(ok),rows=lab.velocities.filter(ok)
 const valid=rows.filter(r=>r.snr>=4)
 const center=o?o.zero:0
 const bad=r=>Math.abs(r.blue-r.red)>20
 const g=o?plot('orbit',0,1,-260,260,'Fase desde la primera visita','Velocidad centrada (km/s)',2,0):plot('orbit',0,17,-150,550,'Días desde la primera visita','Velocidad relativa (km/s)',1,0)
 if(o)g.curve(Array.from({length:201},(_,i)=>[i/200,o.sin*Math.sin(i*Math.PI/100)+o.cos*Math.cos(i*Math.PI/100)]),gold)
 for(const r of rows)g.dot(o?((r.time-o.epoch)/o.P)%1:r.time-rows[0].time,r.v-center,bad(r))
 g.end()
 set('orbitTitle',o?'Órbita de la donante':'Cuatro visitas UVES')
 set('fitLabel',o?'━ Ajuste circular':'Sin ajuste orbital')
 set('velocityNote',o?rows.length+' productos · Período fijado en '+fmt(o.P,6)+' días. RMS de los residuos de '+fmt(o.rms)+' km/s.':'Cobertura limitada y exposiciones largas. Se omite el ajuste y se conserva la visita de baja señal en el gráfico.')
 set('K',o?fmt(o.K)+' km/s':'Sin ajuste');set('mass',o?fmt(o.massfn,2)+' M☉':'Sin ajuste')
 const f=valid.map(r=>r.f).sort((a,b)=>a-b),mid=(f[Math.floor(f.length/2)]+f[Math.floor((f.length-1)/2)])/2
 set('frac',pct(mid))
 const q=lab.quality.find(ok)
 set('orbitNote',(obj==='Cen08'?'Con el corte de discrepancia de 20 km/s, K pasa a '+fmt(q.K)+' km/s. ':'')+'El contraste indica la dilución aparente frente a esta plantilla. Puede dar valores negativos si las líneas observadas son más intensas. La función de masa es una cota inferior bajo el modelo orbital.')
}
function choose(id){
 obj=id
 const values=['Ha','Hb'].map(line=>{
  const a=lab.balmer.filter(r=>r.key===obj&&r.include&&r.line===line).map(r=>r.width60).sort((x,y)=>x-y)
  return fmt((a[Math.floor(a.length/2)]+a[Math.floor((a.length-1)/2)])/2,2)+' Å'
 })
 set('balmer','Hα  '+values[0]+'    ·    Hβ  '+values[1])
 document.querySelectorAll('[data-id]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id))
 $('template').innerHTML=(id==='GRO'?['Procyon','Tau','Alpha']:['Indi','Eri','Tau']).map(k=>'<option value="'+k+'">'+refs[k]+'</option>').join('')
 profile();velocities()
}
function model(){
 const r=lab.grid.find(r=>r.inc===+$('inc').value&&r.power===+$('power').value)
 for(const [key,val] of [['blue',r.at5000],['mg',r.Mg],['ha',r.Ha]])set(key,fmt(100*val[0],2)+' – '+fmt(100*val[1],2)+' %')
 set('model','En GRO en reposo se publicó menos del 10 % a 5.000 Å. '+(r.at5000[0]>.1?'Toda la predicción supera esa referencia.':r.at5000[1]>.1?'Parte de la predicción supera esa referencia.':'La predicción queda por debajo de esa referencia.')+' Se comparan estados distintos.')
}
function chart(){
 const g=plot('photo',.84,1.12,15,50,'Flujo V relativo a magnitud 18','Dilución (%)',2,0)
 for(const s of lab.zheng_flux){g.line(s.flux,(s.f-s.error)*100,s.flux,(s.f+s.error)*100,'#9ab6c9');g.dot(s.flux,100*s.f)}g.end()
 set('photoNote','11 pares simultáneos de una campaña distinta de UVES. La correlación de Spearman es '+fmt(lab.zheng_stats[0].rho,2)+'. Cuatro de once desplazamientos circulares, incluido el original, dan una asociación al menos tan fuerte en valor absoluto.')
 $('rates').innerHTML=lab.recovery.slice(0,5).map(r=>'<div><span>'+pct(r.f)+'</span><meter min="0" max="200" value="'+r.match+'"></meter><b>'+r.match+' / 200</b></div>').join('')
}
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>choose(b.dataset.id))
$('template').onchange=velocities
$('feature').onchange=$('f').oninput=profile
$('inc').onchange=$('power').onchange=model
window.addEventListener('resize',()=>{profile();velocities();chart()})
choose('GRO');model();chart()
