'use strict'
const $=id=>document.getElementById(id), D=CHEM
const put=(id,html)=>$(id).innerHTML=html
const fmt=(x,n=2)=>x==null?'—':Number(x).toFixed(n).replace('.',',')
const exp=x=>Number(x).toExponential(2).replace('.',',').replace('e+','e')
const opts=(id,items)=>items.forEach(item=>$(id).add(new Option(item)))
const ix=id=>$(id).selectedIndex
const tag=(id,s,warn)=>{$(id).textContent=s;$(id).classList.toggle('warn',warn)}
const cell=(label,val,bad=false)=>`<div>${label}<strong class="${bad?'low':''}">${val}</strong></div>`
const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>`<th>${x}</th>`).join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>`<td>${x}</td>`).join('')+'</tr>').join('')+'</tbody></table>'
opts('mix',['H puro','H + He','H + He · CNO reducido','H + He · CNO de referencia','Rica en He · con CNO'])
opts('struct',['Liso · C = 1','Grumos · C = 10','Grumos · C = 100','C = 100 · poroso, h/r = 0,03'])
opts('wind',D.winds.map(w=>`${w.rate} × 10⁻⁵ M☉/a · ${w.v} km/s`))
opts('star',D.stars.map(s=>`${s.id} · ${fmt(s.R,1)} R☉`))
opts('shape',['Esférica','Concentrada en el ecuador','Bipolar'])
opts('epoch',D.obs.map(o=>o.name+' · '+o.date))
function plot(fixed,active){
 const w=$('plot').clientWidth, h=w<500?245:277, left=47, right=w-14
 const X=n=>left+(right-left)*(n-320)/580
 const combined=fixed.concat(active||[])
 const lo=Math.floor(Math.log10(Math.min(.15,...combined))),hi=Math.ceil(Math.log10(Math.max(2,...combined)))
 const Y=v=>20+(hi-Math.log10(v))*(h-60)/(hi-lo)
 const label=(x,y,s,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${s}</text>`
 let g=`<rect x="${left}" width="${right-left}" y="20" height="${Y(1)-20}" fill="#123638"/>`
 for(let j=lo;j<=hi;j++){
  const y=Y(10**j)
  g+=`<path d="M ${left} ${y} H ${right}" stroke="${j?'#304858':'#d3b8ff'}" stroke-dasharray="${j?'2 3':'5 4'}"/>`+label(left-6,y+4,j< -2?'1e'+j:fmt(10**j,Math.max(0,-j)),'end')
 }
 for(const nm of w<490?[320,440,550,700,900]:[320,400,500,600,700,800,900])g+=label(X(nm),h-21,nm)
 g+=label((left+right)/2,h-4,'Longitud de onda (nm)')+label(left,13,'τ eficaz · mínimo','start')
 g+=`<path d="M${X(364.6)} 20 V${h-40}" stroke="#adbfcc" stroke-dasharray="2 3"/>`+label(X(364.6)+5,34,'Balmer','start')+label(right-3,Y(1)-5,'τ = 1','end')
 function series(a,color,dash){
  const pts=a.map((v,i)=>[X(D.nm[i]),Y(v)])
  return `<polyline points="${pts.join(' ')}" stroke="${color}" fill="none" stroke-width="2.2" stroke-dasharray="${dash}"/>`+
   pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${[350,440,550].includes(D.nm[i])?4:2.6}" stroke="#091626" fill="${color}"><title>${D.nm[i]} nm · τ ${fmt(a[i],5)}</title></circle>`).join('')
 }
 g+=series(fixed,'#ffc78a','6 4')
 if(active)g+=series(active,'#d3b8ff','none')
 put('plot',`<svg role="img" aria-label="Profundidad eficaz radial en escala logarítmica de 320 a 900 nm" viewBox="0 0 ${w} ${h}">${g}</svg>`)
}
function flux(s){return [0,s.BV,s.BV+s.UB].map(d=>10**(-.4*(s.MV+d)))}
function update(){
 const s=D.stars[ix('star')],w=D.winds[ix('wind')],j=ix('shape'),shape=Object.keys(D.shapes)[j]
 const kind=Object.keys(D.mixes)[ix('mix')],m=D.models.filter(t=>t.wind===w.id&&t.mix===kind)[ix('struct')]
 const o=D.obs[ix('epoch')],data=o.data,ctl=D.stellar[ix('epoch')]
 const angle=32-Number($('angle').value),leak=Number($('leak').value)/20,W=D.weight[shape][angle]
 put('incl',fmt(D.angles[angle],1)+'°')
 put('leakPct',fmt(100*leak,0)+' %')
 put('mass',D.mixes[kind].map((v,i)=>['H','He','CNO'][i]+' '+fmt(100*v,1)+' %').join(' · '))
 const fixed=m.fixed[ix('star')][j],a=m.active?.[ix('star')][j],values=a||fixed
 const t3=Math.min(...[350,440,550].map(n=>values[D.nm.indexOf(n)])),t13=Math.min(...values),weak=D.nm[values.indexOf(t13)]
 $('keyActive').hidden=!a
 plot(fixed,a)
 tag('status',!a?'Solo control':t13>=1?'Supera 13 muestras':t3>=1?'Cobertura parcial':'Bajo el umbral',!a||t13<1)
 const depth=v=>v<.001?exp(v):fmt(v,3)
 put('stats',cell('τ · 3 muestras',depth(t3),t3<1)+cell('τ · 13 muestras',depth(t13),t13<1)+cell('Mínimo en',weak+' nm'))
 put('reason',!a?(m.status==='flux'?'El flujo excedió el límite numérico.':'El transporte no convergió.')+' Se muestra solo la opacidad con la temperatura de referencia. La mezcla queda sin evaluar fotométricamente.':
 (t13>=1?'Toda la superficie muestreada supera el umbral radial. Falta comprobar si el espectro concuerda con la fuente.':t3>=1?'Las tres muestras iniciales pasan la prueba. La cobertura falla al ampliar el espectro.':'Queda al menos una región por debajo del umbral en las muestras iniciales.')+
 (weak===370?' El mínimo queda justo al lado rojo del borde de Balmer (364,6 nm).':''))
 let vals=[],share
 if(a){
  const f=flux(m).map(z=>z*W),star=flux(s)
  const F=f.map((v,i)=>v*(1+(1-leak)*s.L/w.L)+leak*star[i])
  const [V,B,U]=F.map(x=>-2.5*Math.log10(x))
  vals=[V,B-V,U-B]
  share=f[0]/F[0]
 }
 const rows=['MV','BV','UB'].map((k,i)=>[['Mᵥ','B−V','U−B'][i],fmt(data[k]),fmt(vals[i]),a&&data[k]!=null?fmt(vals[i]-data[k]):'—'])
 const fit=a&&share>=.5&&['MV','BV','UB'].every((k,i)=>data[k]==null||Math.abs(data[k]-vals[i])<=(i?.15:.5))
 tag('match',!a?'Sin predicción':!fit?'Fuera del criterio':t13>=1&&!leak?'Pasa óptica y τ':'Solo óptica',!fit)
 put('photo',table(['Magnitud','HST','Modelo','Δ mag'],rows))
 put('photNote',a?`El motor aporta el ${fmt(100*share,1)} % de V. En 0,3–3,5 keV el modelo da ${exp(W*m.X)} frente a ${exp(data.X*1e36)} erg/s históricos. El depósito alcanza para ${fmt(w.days,0)} días sin reposición.`:'Sin espectro aceptado. Los datos disponibles del Hubble se conservan.')
 put('control',`Controles ópticos compatibles con esta época · ${ctl.dwarfs} de 80 enanas y ${ctl.pairs} de 3240 pares. Superficie ideal de Planck · ${+ctl.idealBB?'compatible':'sin ajuste'}.`)
 const uv=D.measurements.find(r=>r.name===o.name),q=D.uv.find(r=>r.name===o.name)
 put('uv',uv?table(['Línea','Ancho equivalente (Å)'],[['N V',fmt(uv.NV_A,1)+' ± '+fmt(uv.NV_sigma,1)],['C IV','&lt; '+uv.CIV_limit_A],['He II',fmt(uv.HeII_A,1)+' ± '+fmt(uv.HeII_sigma,1)]])+
 `<p>He II exige al menos ${exp(q.observedMinQ)} fotones/s en el límite ideal de recombinación. ${a?'El viento entrega '+exp(m.QHe)+' fotones/s por encima de 54,4 eV. ':''}El gas emisor podría estar fuera del viento. Época independiente.</p>`:'<p>Para M81 X-6 la señal ultravioleta es débil. No se impone un límite cuantitativo a las abundancias.</p>')
 put('lines',a?table(['Transición','τ local'],Object.entries(m.lines).map(([k,v])=>[({NV:'N V · 1239 Å',CIV:'C IV · 1548 Å',Hb:'Hβ · 4861 Å',HeII:'He II · 1640 Å'})[k],v==null?'Sin elemento':exp(v)])):'<p>No hay una solución admisible para estimar las poblaciones locales.</p>')
}
function zoom(){
 const z=D.sweep[$('sweep').value]
 put('contrast','C = '+z.C)
 put('zoom',cell('τ · 3 muestras',fmt(z.t3,3),z.t3<1)+cell('τ · 13 muestras',fmt(z.t13,3),z.t13<1)+cell('B−V viento',fmt(z.BV,3)))
 const edge=D.edges.find(e=>e.C===z.C)
 put('zoomNote',`El viento da Mᵥ = ${fmt(z.MV)} y el mínimo de las 13 muestras está en ${z.weakest} nm. M81 X-6 dio Mᵥ = −4,01 y B−V = −0,13. La cobertura de las trece muestras cruza el umbral entre C = 105 y 110.`+
 `<br><strong>Al borde de Balmer · ${edge?'τ = '+fmt(edge.balmer,3):'sin cálculo adicional para este C'}</strong>. Al medir justo del lado rojo (364,70 nm en el modelo), el cruce queda entre 110 y 115. Es una estimación de esta malla.`)
}
function reset(){
 for(const [k,i] of Object.entries({mix:0,struct:2,wind:D.winds.findIndex(w=>w.id==='2-600-1'),star:1,shape:1,epoch:1}))$(k).selectedIndex=i
 $('angle').value=16;$('leak').value=0;$('sweep').value=6
 zoom();update()
}
$('reset').onclick=reset
document.querySelectorAll('select,input').forEach(el=>el.oninput=el.id==='sweep'?zoom:update)
window.addEventListener('resize',update)
reset()
