'use strict'
const D=SPEC,$=id=>document.getElementById(id),val=id=>Number($(id).value)
const put=(id,s)=>$(id).innerHTML=s
const fmt=(v,n=2)=>Number(v).toFixed(n).replace('.',',').replace('-','−')
const label=x=>({CenX4:'Cen X−4 · 2004',Cen08:'Cen X−4 · 2008',GRO:'GRO J1655−40',A0620:'A0620−00',He72:'Rico en He · 72 capas',He48:'Rico en He · 48 capas'})[x]||x.replace('HD','HD ')
const title={base:'Dos niveles · referencia',weak:'Nivel inferior × 0,1',strong:'Nivel inferior × 10',photo:'Fotoionización y recombinación',scatter:'Dispersión pura',collisions:'Colisiones × 100',LTE:'Límite térmico · control'}
const note={base:'La población inferior se fija en equilibrio local. La fuente de la línea depende de la radiación y las colisiones.',weak:'Sensibilidad a una población inferior diez veces menor. No es una abundancia medida.',strong:'Sensibilidad a una población inferior diez veces mayor.',photo:'Balance radiativo parcial del nivel inferior con el continuo diluido. Falta incluir cascadas y la respuesta del continuo.',scatter:'Solo se redistribuyen fotones de la línea. El disco opaco intercepta parte de ellos.',collisions:'Prueba extrema de la tasa de colisiones. El gas puede requerir una fuente adicional de energía.',LTE:'Control extremo con función fuente de Planck impuesta. Puede exceder el presupuesto de fotones. No usar como predicción.'}
const info=m=>m.startsWith('He')?['2','600','1','He','1']:m.split(/[-_]/)
for(const m of D.models){
 const [w,v,,z,c]=info(m)
 $('model').add(new Option(m.startsWith('He')?label(m):`${w} · ${v} km/s · ${z} · C${c}`,m))
}
for(const m of D.modes)$('mode').add(new Option(title[m],m))
$('target').add(new Option('Automático · estrella más cercana','auto'))
for(const key of [...D.names,...D.binaries])$('target').add(new Option(label(key),key))
const V=Array.from({length:721},(_,i)=>10*i-3600),speed=299792.458
function interp(f,v){
 const i=Math.min(720,Math.max(0,v/10+360)),k=Math.floor(i)
 return f[k]+(i-k)*(f[Math.min(k+1,720)]-f[k])
}
function ew(f,l){
 return f.slice(60,661).reduce((a,b,i)=>a+(1-b)*(i===0||i===600?.5:1),0)*10*l/speed
}
const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>`<th>${x}</th>`).join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>`<td>${x}</td>`).join('')+'</tr>').join('')+'</tbody></table>'
function cell(k,v){return `<div>${k}<strong>${v}</strong></div>`}
let seed
function gaussian(){
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)+.5)/4294967296
 return Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand())
}
function chart(id,text,a,b,v,sn){
 const w=$(id).clientWidth,h=w<460?167:184,L=47,U=w-12
 const X=x=>L+(x+3000)*(U-L)/6000
 const dots=$('noise').checked?v.map(x=>[x,interp(a,x)+gaussian()/sn]):[]
 const ys=a.concat(b,dots.map(p=>p[1]))
 const low=Math.min(.94,...ys),high=Math.max(1.06,...ys)
 const Y=y=>28+(high-y)/(high-low)*(h-65)
 const txt=(x,y,t,c='middle')=>`<text x="${x}" y="${y}" text-anchor="${c}">${t}</text>`
 const line=(f,col,dash)=>`<polyline fill="none" stroke="${col}" stroke-width="2.1" stroke-dasharray="${dash}" points="${f.slice(60,661).map((q,i)=>X(i*10-3000)+','+Y(q)).join(' ')}"/>`
 let g=txt(L,15,text,'start')+txt(U,15,'Flujo relativo','end')
 g+=`<rect x="${L}" width="${X(0)-L}" y="23" height="${h-54}" fill="#2b2533"/><rect x="${X(0)}" width="${U-X(0)}" y="23" height="${h-54}" fill="#292532"/>`
 for(const t of [-3000,-1500,0,1500,3000]){
  g+=`<path d="M${X(t)} 23V${h-31}" stroke="#486078" opacity=".6"/>`+txt(X(t),h-14,t===0?'0 km/s':t,t===3000?'end':t===-3000?'start':'middle')
 }
 for(const y of [low,1,high]){
  if(y!==1&&Math.abs(Y(y)-Y(1))<14)continue
  g+=txt(L-6,Y(y)+4,fmt(y,y>=10?1:2),'end')
 }
 g+=`<path d="M${L} ${Y(1)} H${U}" stroke="#88a0ae" stroke-dasharray="3 3"/>`
 g+=line(b,'#ffbf80','5 4')+line(a,'#d3b8ff','none')
 g+=dots.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="1.8" fill="#fff" opacity=".72"/>`).join('')
 put(id,`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${text} frente a velocidad en kilómetros por segundo">${g}</svg>`)
}
function update(){
 seed=122
 const m=$('model').value,mode=$('mode').value,R=val('R'),sn=val('sn'),t=$('target').value
 const idx=R===1000?0:1,p=val('share')/100,rv=val('shift'),gap=speed/R,N=Math.floor(3000/gap)
 const grid=Array.from({length:2*N+1},(_,i)=>(i-N)*gap)
 const pick=l=>D.wind[m+'_'+mode+'_'+l]?.[idx]
 const donor=D.observed['HD144470_'+R]
 const pair=['Ha','Hb'].map((l,j)=>pick(l).map((y,i)=>(1-p)*y+p*interp(donor[j],V[i]-rv)))
 const detect=pair.map(f=>sn*Math.hypot(...grid.map(v=>interp(f,v)-1)))
 let best={d:Infinity}
 for(const target of t==='auto'?D.names:[t]){
  const reference=D.observed[target+'_'+R]
  for(let delta=-300;delta<=300;delta+=20){
   const ds=pair.map((f,j)=>sn*Math.hypot(...grid.map(v=>interp(f,v)-interp(reference[j],v-delta))))
   const d=Math.hypot(...ds)
   if(d<best.d)best={d,ds,target,delta,reference}
  }
 }
 const [rate,v,,mix,C]=info(m)
 put('matter',`${rate} × 10⁻⁵ M☉/año · ${v} km/s<br>${mix==='He'?'69 % He, 30 % H, 1 % CNO':mix==='low'?'CNO reducido':mix} · C = ${C}`)
 put('signal',sn);put('pct',fmt(p*100,0)+' %');put('rv',rv+' km/s')
 $('shift').disabled=p===0
 const ref=best.reference.map(f=>V.map(x=>interp(f,x-best.delta)))
 put('reference',label(best.target)+' · '+best.delta+' km/s')
 chart('alpha','Hα · 6562,8 Å',pair[0],ref[0],grid,sn)
 chart('beta','Hβ · 4861,3 Å',pair[1],ref[1],grid,sn)
 const joint=Math.hypot(...detect)
 const verdict=best.d>=5?'Perfiles distinguibles':joint<5?'Señal insuficiente':'Perfiles cercanos'
 put('verdict',verdict);$('verdict').classList.toggle('warn',best.d<5)
 const area=[ew(pair[0],6562.8),ew(pair[1],4861.33)]
 put('numbers',cell('W Hα (Å)',fmt(area[0],3))+cell('W Hβ (Å)',fmt(area[1],3))+cell('D conjunta',fmt(best.d,1)))
 put('explain',(joint<5?'El modelo también se confunde con un continuo plano. ':detect[1]>=5&&Math.abs(area[1])<.1?'Hβ conserva una forma detectable a pesar de su área casi nula. ':p>0?'Parte de la semejanza proviene de luz estelar real. ':'')+note[mode])
 put('coverage',D.shared.includes(m)?'Este viento pasa el control térmico de 13 muestras en alguna geometría de la v1.21. Los perfiles de aquí son esféricos.':'Sin cobertura térmica completa en las geometrías ensayadas con este viento.')
 put('compare',table(['Línea','W modelo','W ESO','D a plano','D a ESO'],['Hα','Hβ'].map((l,j)=>[l,fmt(area[j]),fmt(ew(ref[j],[6562.8,4861.33][j])),fmt(detect[j],1),fmt(best.ds[j],1)])))
 put('phase',`D conjunta frente al continuo · ${fmt(joint,1)}. ${D.binaries.includes(best.target)?'Mediana de campaña. No se corrigió el movimiento orbital.':'El desplazamiento es común a ambas líneas.'}`)
 const he=pick('He')
 put('uv',`<p>${he?'Ancho neto del viento elegido, positivo en emisión · '+fmt(-ew(he,1640.42),3)+' Å.':'El viento seleccionado no contiene helio.'}</p>`+
 table(['Referencia fija','W obs. (Å)','Flujo recuperado'],D.heflux.map(q=>[q.source,fmt(q.observedEW,1)+' ± 0,4',fmt(q.fraction*100,1)+' %']))+
 '<p>Ensayo fijo con 69 % de He, 72 capas y fotoionización · W = 2,18 Å. M81 X-6 carece de una medida UV útil para esta prueba.</p>')
}
function preset(key){
 const config={cancel:['8-1200-1_H_1_0','base',0],weak:['8-2400-1_CNO_1_0','weak',0],blend:['8-600-1_H_1_0','base',50],helium:['He72','photo',0]}[key]
 for(const [i,k] of ['model','mode','share'].entries())$(k).value=config[i]
 $('target').value='auto';$('sn').value=20;$('R').value=1000;$('shift').value=0;$('noise').checked=false
 document.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.id===key))
 update()
}
document.querySelectorAll('button').forEach(b=>b.onclick=()=>preset(b.id))
document.querySelectorAll('input,select').forEach(el=>el.oninput=()=>{document.querySelectorAll('button').forEach(b=>b.classList.remove('active'));update()})
window.addEventListener('resize',update)
preset('cancel')
