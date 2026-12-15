'use strict'
const $=id=>document.getElementById(id),put=(id,h)=>$(id).innerHTML=h
const fmt=(x,d=1)=>x==null?'—':Number(x).toFixed(d).replace('.',',').replace('-','−')
const labels={GRO:['GRO J1655−40',2004],GRO06:['GRO J1655−40',2006],A0620:['A0620−00',2000],CenX4:['Cen X−4',2004],Cen08:['Cen X−4',2008]}
const conclusions={
 GRO:'La alineación con la donante mejora la predicción en las siete noches.',
 GRO06:'Los espectros de 2006 repiten la preferencia por el movimiento de la donante.',
 A0620:'Solo dos noches útiles. El perfil se parece más al fijo. Una visita discrepa entre regiones de metales y el filtro estricto deja una sola noche.',
 CenX4:'La forma se predice mejor en el marco fijo. Una sola noche aporta casi toda la separación en velocidad.',
 Cen08:'No hay una preferencia estable. La primera noche y el tratamiento del continuo influyen mucho.'
}
let key='GRO',timer
const state=()=>KIN[key]
const text=(x,y,t,a='middle')=>`<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`
const line=(x,y,u,z,col='#304659',dash='none')=>`<path d="M${x} ${y}L${u} ${z}" stroke="${col}" stroke-dasharray="${dash}"/>`
const poly=(pts,col,dash='none')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="${col}" stroke-width="2" fill="none" stroke-dasharray="${dash}"/>`
const svg=(id,w,h,g,label)=>put(id,`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${g}</svg>`)
const avg=a=>a.reduce((v,q)=>v+q,0)/a.length
function stop(){clearInterval(timer);timer=null;put('play','▶ Recorrer')}
function step(d){const n=state().visits.length;$('visit').value=(Number($('visit').value)+d+n)%n;draw()}
function choose(k){
 stop();key=k
 for(const b of $('campaigns').children)b.setAttribute('aria-pressed',b.dataset.key===key)
 $('visit').max=state().visits.length-1
 $('visit').value=0
 draw()
}
for(const [id,[name,date]] of Object.entries(labels)){
 const b=document.createElement('button')
 b.dataset.key=id;b.innerHTML=`${name}<span>${date} · ${KIN[id].visits.length} visitas</span>`
 b.onclick=()=>choose(id)
 $('campaigns').append(b)
}
function profile(data,j,mode,offset){
 const a=data.observed[j],b=data.pred[mode][j],w=$('plot').clientWidth,h=w>490?238:198
 const X=x=>49+(w-64)*(x+1500)/3000
 const A=a.map((y,i)=>[i*10-2500-offset,1+y]).filter(p=>Math.abs(p[0])<=1500)
 const B=b.map((y,i)=>[i*10-1500-offset,1+y]).filter(p=>Math.abs(p[0])<=1500)
 const y=A.concat(B).map(p=>p[1])
 const low=Math.min(...y,.94),high=Math.max(...y,1.06)
 const Y=x=>21+(h-71)*(high-x)/(high-low)
 let g=text(49,12,'Flujo relativo','start')+text(w-15,12,'Velocidad en el marco elegido','end')
 for(const q of [-1500,-750,0,750,1500]){
  g+=line(X(q),19,X(q),h-42,q?'#253d52':'#45647c')
  g+=text(X(q),h-26,fmt(q,0),q===-1500?'start':q===1500?'end':'middle')
 }
 for(const q of [low,1,high]){
  if(q!==1&&Math.abs(Y(1)-Y(q))<14)continue
  g+=line(49,Y(q),w-15,Y(q),q===1?'#8fb2bf':'#2d4556','3 3')+text(43,Y(q)+4,fmt(q,2),'end')
 }
 g+=text(X(0),h-7,'km/s')+poly(A.map(([x,f])=>[X(x),Y(f)]),'#d3b8ff')+poly(B.map(([x,f])=>[X(x),Y(f)]),'#ffc78a','5 4')
 svg('plot',w,h,g,'Espectro observado y perfil reconstruido')
}
function heat(data,j,offsets){
 const el=$('map'),n=offsets.length,w=el.clientWidth,h=Math.max(114,12*n),s=window.devicePixelRatio||1
 el.style.height=h+'px';el.width=w*s;el.height=h*s
 const ctx=el.getContext('2d')
 ctx.scale(s,s)
 const samples=data.observed.flatMap(f=>f.slice(100,401).map(Math.abs)).sort((a,b)=>a-b)
 const peak=Math.max(.02,samples[Math.floor(samples.length*.975)])
 for(let i=0;i<n;i++){
  const f=data.observed[i]
  for(let x=0;x<300;x++){
   const k=100+x+offsets[i]/10,l=Math.floor(k),v=f[l]+(k-l)*(f[l+1]-f[l]),z=Math.min(1,Math.abs(v)/peak)
   const rgb=[21,34,50].map((c,k)=>Math.round(c+z*((v<0?[98,155,249]:[255,174,118])[k]-c)))
   ctx.fillStyle=`rgb(${rgb})`
   ctx.fillRect(x*w/300,i*h/n,w/300+1,h/n+.5)
  }
  if(i&&state().visits[i-1].night!==state().visits[i].night){
   ctx.fillStyle='#96abb966';ctx.fillRect(0,i*h/n,w,1)
  }
 }
 ctx.strokeStyle='#eafff6';ctx.lineWidth=1.5;ctx.strokeRect(1,j*h/n+1,w-2,h/n-2)
}
function orbit(d,j){
 const w=$('orbit').clientWidth,h=194,a=d.visits,o=d.orbit
 const mean=o?Number(o.zero):avg(a.map(q=>q.rv))
 const range=Math.max(o?Number(o.K):0,...a.map(q=>Math.abs(q.rv-mean)))*1.16
 const X=x=>42+x*(w-57),Y=y=>86-65*y/range
 let g=text(42,12,'Δv de metales · km/s','start')
 for(const q of [-1,0,1])g+=line(42,Y(q*range),w-15,Y(q*range))+text(36,Y(q*range)+4,fmt(q*range,0),'end')
 if(o){
  for(const t of [0,.25,.5,.75,1])g+=text(X(t),169,fmt(t,2))
  g+=poly(Array.from({length:161},(_,i)=>[X(i/160),Y(o.sine*Math.sin(i*Math.PI/80)+o.cosine*Math.cos(i*Math.PI/80))]),'#ffbf80')
 }else a.forEach((q,i)=>{g+=text(X(i/(a.length-1)),169,1+i)})
 a.forEach((q,i)=>{
  const x=o?((q.time-a[0].time)/d.P)%1:i/(a.length-1)
  g+=`<circle cx="${X(x)}" cy="${Y(q.rv-mean)}" r="${i===j?6:3.8}" fill="${q.split>20?'#ff9a80':'#d3b8ff'}" stroke="${i===j?'#ffffff':'#0e2333'}"><title>${q.date} UTC</title></circle>`
 })
 g+=text(X(.5),190,o?'Fase desde la primera visita':'Visita · sin ajuste orbital')
 svg('orbit',w,h,g,'Velocidades relativas de los metales')
 put('k2',o?`K₂ ≈ ${fmt(o.K)} km/s`:'Cobertura limitada')
 put('note',o?`Período adoptado de ${fmt(d.P,key.startsWith('GRO')?5:6)} días. El ajuste usa la duración de cada producto. El cero vertical es relativo a la órbita ajustada.`:'Las velocidades son relativas a la media. Los tres productos suman 18 exposiciones. No se estima K₂.')
}
const cell=(k,t)=>`<div>${k}<strong>${t}</strong></div>`
function draw(){
 const d=state(),a=d.visits,j=Number($('visit').value),q=a[j],mode=Number($('frame').value)
 const l=$('line').value,data=d.lines[l],f=data.fit,alpha=[0,1,+f.alpha][mode]
 const mean=avg(a.map(z=>z.rv)),offsets=a.map(z=>alpha*(z.rv-mean))
 put('title',`${l==='Ha'?'Hα':'Hβ'} · ${labels[key][0]}`)
 put('step',`${j+1} / ${a.length}`)
 put('date',q.date+' UTC')
 put('help',['El espectro conserva su movimiento en una ventana fija.','Las líneas que viajan con la donante deberían quedar alineadas.','Se aplica la escala ajustada en toda la campaña. Puede estar sesgada por cambios de forma.'][mode])
 put('flag',q.split>20?'Revisar metales':`α = ${fmt(alpha,3)}`)
 $('flag').classList.toggle('warn',q.split>20)
 const details=[['Δv respecto de la media',fmt(q.rv-mean)+' km/s'],['Diferencia azul / rojo',fmt(q.split)+' km/s'],['Ancho equivalente',fmt(data.ew[j],2)+' Å'],['Intervalo cubierto',fmt(q.dt)+' min'],['Señal / ruido global',fmt(q.snr)],['Índice de continuo',fmt(q.color,3)]]
 put('details','<table>'+details.map(([t,x])=>`<tr><td>${t}</td><td>${x}</td></tr>`).join('')+'</table>')
 $('fits').href=q.url
 profile(data,j,mode,offsets[j]);heat(data,j,offsets);orbit(d,j)
 put('scores',`<div class="metrics">${cell('Error fijo',fmt(f.loss0,3))}${cell('Error donante',fmt(f.loss1,3))}${cell('Mejor α',fmt(f.alpha,3))}</div><p>Un error menor indica mejor predicción de la forma. El marco de la donante gana en ${f.wins1} de ${f.nights} noches.</p>`)
 put('interpret',conclusions[key])
 put('sensitivity',`Escala en el núcleo · ${fmt(data.tests.core,3)}<br>Escala en las alas · ${fmt(data.tests.wings,3)}<br>Con filtro de metales · ${data.tests.strict==null?'sin cobertura':fmt(data.tests.strict,3)}`+(Math.abs(+f.alpha)===1.5?'<br>El mínimo alcanza el borde de la búsqueda.':''))
}
$('map').onclick=e=>{stop();$('visit').value=Math.floor(e.offsetY/$('map').clientHeight*state().visits.length);draw()}
$('play').onclick=()=>{if(timer)return stop();put('play','Ⅱ Pausar');timer=setInterval(()=>step(1),1150)}
$('back').onclick=()=>{stop();step(-1)}
$('next').onclick=()=>{stop();step(1)}
for(const id of ['line','visit','frame'])$(id).oninput=()=>{stop();draw()}
window.addEventListener('resize',draw)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
choose(key)
