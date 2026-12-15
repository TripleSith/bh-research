'use strict'
const inv=makeInverse(BH19),{fmt}=inv,$=id=>document.getElementById(id)
const panels=[
 ['Fotometría y energía',{MV:'Mᵥ absoluta',BV:'B−V',UB:'U−B',X:'Lₓ · 10³⁶ erg/s',H:'Hβ · 10³⁶ erg/s',He:'He II · 10³⁶ erg/s',bol:'L máx. · 10³⁶ erg/s',supply:'Ṁ máx. · M☉/año'}],
 ['Órbita y masa',{fl:'f mín. · M☉',fh:'f máx. · M☉',il:'i mín. · °',ih:'i máx. · °',ml:'M visible mín. · M☉',mh:'M visible máx. · M☉',ql:'q mín.',qh:'q máx.',P:'P orbital · días',bright:'Mɢ más brillante',rlo:'αfot / αvis mín.',rhi:'αfot / αvis máx.',limit:'Fracción G máx.'}],
 ['Variación estelar',{period:'P variable · días',mass:'M estrella · M☉',radius:'R estrella · R☉'}]
]
const keys=panels.flatMap(([,k])=>Object.keys(k)),toggles=['mixed','force','x','useU','external']
$('fields').innerHTML=panels.map(([title,fields],i)=>'<details id="p'+i+'"><summary>'+title+'</summary><div class="cols">'+Object.entries(fields).map(([k,v])=>
 '<label>'+v+'<input type="number" step="any" placeholder="—" id="'+k+'"></label>').join('')+'</div>'+(i===1?'<p>q = M visible / M compañero. Usá q o masa visible. α mide el semieje. Se admite 0–90°.</p>':'')+'</details>').join('')
let obj=$('object'),last
obj.add(new Option('Otro sistema',-1))
for(const series of ['Espectros','Control','HST','Estrella','Órbita']){
 const group=document.createElement('optgroup')
 group.label=series
 BH19.cases.forEach((a,i)=>{if(a.series===series)group.append(new Option(a.name+' '+(a.date||''),i))})
 obj.append(group)
}
const current=()=>BH19.cases[+obj.value]??{name:'Otro sistema',data:{},ref:'Datos propios',series:'Manual'}
function loadCase(n){
 obj.value=n
 const a=current(),d=a.data
 for(let k of keys)$(k).value=d[k]==null?'':+d[k].toPrecision(7)
 for(let k of toggles)$(k).checked=['mixed','useU'].includes(k)
 $('neb').value='off';$('cut').value=3;$('t').value=1
 $('ref').textContent=a.ref+' '+(a.note||'')
 $('p0').open=d.MV!=null||!d.fl;$('p1').open=!!d.fl;$('p2').open=!!d.period
 document.querySelectorAll('[data-case]').forEach(b=>b.classList.toggle('active',b.dataset.case===a.name))
 render()
}
obj.onchange=()=>loadCase(obj.value)
$('blank').onclick=()=>loadCase(-1)
$('reset').onclick=()=>loadCase(obj.value)
document.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>loadCase(BH19.cases.findIndex(a=>a.name===b.dataset.case&&(a.name!=='M81 X-6'||a.date==='2001-06-04'))))
const line=(x,y,u,v,c='#33475d',w=1)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+c+'" stroke-width="'+w+'"/>'
const txt=(x,y,s,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>'
const dot=(x,y,c,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const wrap=(s,h=225)=>'<svg viewBox="0 0 680 '+h+'" aria-hidden="true">'+s+'</svg>'
function graph(r,d,opt){
 let g='',legend='',stat=''
 if(r.o){
  let upper=Math.max(15,1.12*(isFinite(r.o.max)?r.o.max:r.o.min)),low=Math.min(.1,r.o.min)
  const X=m=>126+512*Math.log(m/low)/Math.log(upper/low)
  for(let m of [.1,.3,1,3,6,10,30,100].filter(m=>m<upper)){
   g+=line(X(m),12,X(m),161)+txt(X(m),183,m)
  }
  ;[['Enana B.',.15,1.44,'#b899fa'],['Neutrones',1,opt.cut,'#83b6fc'],['BH',opt.cut,upper,'#fac378'],['Órbita',r.o.min,Math.min(upper,r.o.max),'#d3b8ff']].forEach(([name,a,b,c],i)=>{
   let y=28+i*39
   g+=txt(1,y+4,name,'start')+line(X(a),y,X(b),y,c,8)+dot(X(a),y,c,5)+dot(X(b),y,c,5)
  })
  legend='Masa del compañero en M☉ · escala logarítmica · rangos adoptados. '+(!isFinite(r.o.max)?'La órbita no da cota superior.':'')
  stat=fmt(r.o.min)+' – '+fmt(r.o.max)+' M☉'
  $('graph').innerHTML=wrap(g,198)
 }else if(d.MV!=null&&d.BV!=null){
  const xmin=Math.min(-.55,d.BV-.25),xmax=Math.max(1,d.BV+.25),ymin=Math.min(-8,d.MV-1),ymax=Math.max(1,d.MV+1)
  const X=b=>54+(b-xmin)*595/(xmax-xmin),Y=m=>22+(m-ymin)*171/(ymax-ymin)
  for(let i=0;i<6;i++){
   let b=xmin+i*(xmax-xmin)/5,m=ymin+i*(ymax-ymin)/5
   g+=line(54,Y(m),649,Y(m))+txt(44,Y(m)+4,m.toFixed(1),'end')+line(X(b),22,X(b),193)+txt(X(b),214,b.toFixed(2))
  }
  g+=txt(12,14,'Mᵥ','start')+txt(676,236,'B−V','end')
  for(let a of BH19.stars)if(a.MV<=ymax&&a.BV<=xmax)g+=dot(X(a.BV),Y(a.MV),'#83b6fc',3)
  for(let z of r.test)g+=dot(X(z.m.BV),Y(z.m.MV),z.pass?'#d3b8ff':'#59758c',z.pass?2.8:1.25)
  for(let a of BH19.winds)g+=dot(X(a.BV),Y(a.MV),'#fac378',3)
  const x=X(d.BV),y=Y(d.MV)
  g+=line(x-10,y,x+10,y,'white',2)+line(x,y-10,x,y+10,'white',2)+'<circle cx="'+x+'" cy="'+y+'" r="7" fill="none" stroke="white"/>'
  legend='⊕ Dato <span class="mass">● Enanas</span><span class="off">● Vientos</span>● Mezclas <span class="good">● Pasan H7</span>'
  stat=r.fits.length+' / '+r.test.length+' en H7'
  $('graph').innerHTML=wrap(g,238)
 }else{$('graph').innerHTML='';legend='Ingresá Mᵥ y B−V o el intervalo de f para ver el gráfico.'}
 $('legend').innerHTML=legend;$('stat').textContent=stat
}
function detail(r,d,opt){
 const z=r.closest,o=r.o
 let str=o?'<p>Fracción máxima de luz en G del compañero según los límites activos · '+fmt(100*o.cap)+' %. '+(o.conflict?'Geometría inconsistente. Revisá los límites.':'')+'</p>':''
 if(z){
  const {w,s,share,MV,BV,UB}=z.m
  str+='<p><b>'+(z.pass?'Ejemplo que pasa':'Referencia más cercana en fotometría que falla')+' · '+z.id+'</b><br>Mᵥ '+fmt(MV)+' · B−V '+fmt(BV)+' · U−B '+fmt(UB)+' · viento '+fmt(share*100)+' % de V.</p>'
  str+='<p>Expulsión '+w.rate+' × 10⁻⁵ M☉/año a '+w.v+' km/s. Radio de dispersión '+fmt(w.R)+' R☉. La reserva de 1,6 × 10⁻⁵ M☉ permite '+fmt(w.days)+' días de suministro. Impulso disponible / requerido ≈ '+fmt(w.force)+'.</p>'
  if(s)str+='<p>Donante de '+fmt(s.M)+' M☉. Contacto a '+fmt(z.orbitAtContact.P)+' días. '+(z.clear?'La donante cabe fuera de la superficie de dispersión.':'La donante no queda enteramente fuera. Sumar luz sin transferencia adicional es dudoso.')+'</p>'
  if(z.rx!=null)str+='<p>X histórica / X del viento · '+fmt(z.rx)+' en 0,3–3,5 keV. Una razón mayor que 1 requiere más potencia en esa banda si el estado es común.</p>'
  if(z.steady!=null)str+='<p>Demanda / capacidad ionizante · '+fmt(z.steady)+' persistente y '+fmt(z.pulse)+' para un pulso. Gas a 10 000 K y 100 cm⁻³.</p>'
  if(z.bol!=null)str+='<p>L total / presupuesto bolométrico · '+fmt(z.bol)+'.</p>'
  if(r.fits.length){
   const range=r.fits.map(a=>a.m.UB)
   if(d.UB==null||!opt.useU){
    for(const [label,h] of [['H1',r.star],['H3',r.two]]){
     if(!h?.n)continue
     const gap=Math.max(0,h.u0-Math.max(...range),Math.min(...range)-h.u1)
     str+='<p>'+label+' predice U−B de '+fmt(h.u0)+' a '+fmt(h.u1)+'. La separación mínima entre los intervalos de '+label+' y H7 es '+fmt(gap)+' mag. '+(gap>.3*opt.t?'Supera dos márgenes de color.':'Los márgenes permiten solapamiento.')+'</p>'
    }
   }
   str+='<p>U−B entre '+fmt(Math.min(...range))+' y '+fmt(Math.max(...range))+' para las '+r.fits.length+' configuraciones admitidas. Ver todas en el JSON.</p>'
  }
 }else str+='<p>Sin comparación fotométrica H7 para esta entrada. El banco usa un agujero negro de 6,3 M☉. Para la mezcla hacen falta Mᵥ y B−V.</p>'
 if(opt.x&&!(d.X>0)||opt.neb!=='off'&&!(d.H>0||d.He>0)||opt.useU&&d.UB==null)str+='<p>Se omitieron las condiciones sin medición disponible.</p>'
 $('detail').innerHTML=str
}
function render(){
 const a=current(),d={},opt={cut:+$('cut').value,t:+$('t').value,neb:$('neb').value}
 last=null;$('save').disabled=true
 try{
  for(let k of keys){
   if($(k).validity.badInput)throw Error('Revisá el número ingresado.')
   if($(k).value!=='')d[k]=a.data[k]!=null&&Number($(k).value)===+a.data[k].toPrecision(7)?a.data[k]:Number($(k).value)
  }
  for(let k of toggles)opt[k]=$(k).checked
  const r=inv.solve(d,opt)
  $('name').textContent=a.name+' '+(a.date||'')
  $('tag').textContent=a.series.toUpperCase()+(keys.some(k=>(a.data[k]??null)!==(d[k]??null))?' · EDITADO':'')
  graph(r,d,opt)
  const colors={'Compatible':'good','Tensión':'bad','Admite masa':'mass','Fuera de malla':'off'}
  $('states').innerHTML=r.states.map(({state,why},i)=>'<div class="row"><span class="num">0'+(i+1)+'</span><b>'+inv.titles[i]+'</b><span class="badge '+(colors[state]||'')+'">'+state+'</span><p>'+why+'</p></div>').join('')
  $('next').innerHTML='<small>PRÓXIMO CONTRASTE</small>'+r.next
  detail(r,d,opt)
  $('error').textContent='';$('output').hidden=false
  const {test,...summary}=r
  last={version:'1.19',source:a,input:d,options:opt,titles:inv.titles,results:summary}
  $('save').disabled=false
 }catch(e){
  $('output').hidden=true
  for(let id of ['stat','graph','legend'])$(id).textContent=''
  $('error').textContent=e.message
 }
}
for(let k of [...keys,...toggles,'neb','cut','t'])$(k).oninput=render
$('save').onclick=()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(last,(k,v)=>v===Infinity?'inf':v,2)],{type:'application/json'}))
 link.download='BH019.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
loadCase(BH19.cases.findIndex(a=>a.name==='M81 ULS1'))
