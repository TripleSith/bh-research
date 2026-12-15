'use strict'
const S=Space,$=id=>document.getElementById(id),put=(id,s)=>$(id).innerHTML=s
const fmt=(v,n=2)=>Math.abs(v)<1e-9?'0':Math.abs(v)<.001||Math.abs(v)>1e6?v.toExponential(2).replace('.',','):v.toLocaleString('es-UY',{maximumFractionDigits:n})
const names={H:'Hβ',He:'He II',O:'[O III]'}
const winds=FOSSIL.models.filter(m=>m.on)
for(const m of winds)$('wind').add(new Option(m.rate+' · '+m.v+' · C = '+m.C,m.id))
let h,lines,mode='gas',yaw=0,pitch=0,phase=0,running=false,last=0,drag
function draw(){
 View.draw(h,lines,mode,yaw,pitch,phase)
 put('frame',yaw||pitch?'PERSPECTIVA 3D':'PLANO DEL CIELO')
}
function settings(){
 const m=winds[$('wind').selectedIndex]
 const a={...S.config}
 for(const k of Object.keys(a))if(!['rate','wind'].includes(k))a[k]=$(k).value===''?S.config[k]:+$(k).value
 a.wind=m.v;a.rate=m.rate
 return a
}
let timer,aging=false
function until(){return Math.min(1000000,4*lines[0].tau)}
function endFade(){cancelAnimationFrame(timer);aging=false;put('fade','▶ Tras el apagado')}
function atAge(t){
 const age=t*until()
 $('off').value=Number(age.toPrecision(6))
 refresh()
}
$('fade').onclick=()=>{
 if(aging)return endFade()
 toggle(false);aging=true;put('fade','Ⅱ Pausar')
 const t0=performance.now()
 function update(t){
   if(!aging)return
   const f=Math.min(1,Math.max(0,(t-t0)/16000))
   atAge(f*f)
   if(f<1)timer=requestAnimationFrame(update);else endFade()
 }
 timer=requestAnimationFrame(update)
}
$('time').oninput=()=>{endFade();atAge((+$('time').value/1000)**2)}
function refresh(){
 h=settings();lines=S.tracers(h,320)
 $('evolution').hidden=mode!=='gas'
 $('time').value=1000*Math.sqrt(h.off/until())
 put('years',fmt(h.off,0)+' años')
 const m=winds[$('wind').selectedIndex],length=h.off+h.N*h.d+(h.N-1)*h.gap
 for(const key of ['v','pa','inc'])put(key+'Val',h[key]+(key==='v'?' km/s':'°'))
 const vt=h.v*Math.cos(h.inc*S.rad),b=S.bow(h)
 const z=lines[0],fit=S.invert(lines,lines.map(l=>l.center))
 let message,descr,metrics
 const keys=document.querySelector('.keys')
 if(mode==='gas'){
   keys.innerHTML='<span class="H">Hβ</span><span class="He">He II</span><span class="O">[O III]</span><span class="path">Recorrido</span><span class="star">Fuente</span>'
   descr='Arrastrá para rotar. Los anillos señalan los centros de luz. La flecha marca el movimiento relativo y los segmentos, los pulsos. Contraste normalizado por línea y colores ilustrativos.'
   message=h.v===0?'La fuente está quieta. '+(h.grad?'El gradiente desplaza la emisión aunque no exista recorrido.':'Con gas simétrico los centros coinciden.'):
     'La posición inicial está a '+fmt(vt*S.K*length)+' pc en proyección. La profundidad relativa inicial de '+fmt(-h.v*S.K*length*Math.sin(h.inc*S.rad))+' pc depende de la inclinación elegida.'
   metrics=[['Transversal',fmt(vt,1)+' km/s'],['Centro Hβ',fmt(z.s,3)+' pc'],['En el cielo',fmt(z.arcsec,4)+'″'],['Desplazamiento',fmt(z.arcsec/h.psf,3)+' PSF']]
   if(z.arcsec<h.psf)message+=' El desplazamiento es menor que el ancho de la PSF. Hace falta estimar la precisión astrométrica antes de interpretarlo.'
   if(lines.some(l=>l.level<1e-12))message+=' Se ocultan trazas por debajo de 10⁻¹² de su respuesta continua.'
   if(lines.some(l=>3.26*l.sigma>.1*Math.min(l.tau,h.d)))message+=' Los retardos de luz podrían afectar la geometría.'
 }else if(mode==='bow'){
   keys.innerHTML='<span class="O">Superficie de choque</span><span class="path">Recorrido</span><span class="star">Fuente</span>'
   descr='Arco ideal de Wilkin en tres dimensiones. La forma supone un viento continuo e isotrópico y un medio uniforme. La capa se muestra a su propia escala.'
   message=!b?'Sin movimiento relativo no hay distancia de equilibrio finita para el arco.':
     h.v<15?'Hay que comprobar que el movimiento sea supersónico.':
     h.off>0||h.d<Math.max(b.flow,b.wind)?'Solo geometría de referencia. La historia seleccionada no garantiza un frente estacionario activo.':'El pulso supera las escalas de cruce indicadas. Falta verificar el enfriamiento y la estabilidad.'
   metrics=b?[['Radio frontal',fmt(b.R0,3)+' pc'],['En proyección',fmt(b.R0*Math.cos(h.inc*S.rad),3)+' pc'],['Viaje del viento',fmt(b.wind,0)+' años'],['Cruce del gas',fmt(b.flow,0)+' años']]:[['Estado','Sin arco']]
 }else{
   keys.innerHTML='<span class="He">Lóbulo +</span><span class="H">Lóbulo −</span><span class="star">Fuente</span>'
   descr='Precesión balística en el marco de la fuente. Los puntos viajan en línea recta después del lanzamiento. El reloj del chorro es independiente de los pulsos.'
   message='Escenario geométrico independiente. Se muestran 2,5 períodos de inyección continua, sin frenado ni correcciones relativistas. El eje inicial de 334° toma como referencia Cygnus X-1. Su precesión aquí es hipotética.'
   metrics=[['Semicono',h.cone+'°'],['Período',fmt(h.period)+' años'],['Velocidad',fmt(h.jet,0)+' km/s'],['Alcance',fmt(2.5*h.period*h.jet*S.K)+' pc']]
 }
 put('read',metrics.map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join(''))
 put('description',descr);put('diagnosis',message)
 const mass=h.N*h.d*m.supply
 const norm=S.normalization(h,m,lines)
 put('budget','El viento de BH-016 consumiría '+fmt(mass,4)+' M☉. '+(mass>1.60001e-5?'Excede la reserva original y requiere reposición. ':'')+'La forma de las trazas no fija la luminosidad ni demuestra que el gas pueda absorber todo el flujo.')
 if(mode==='gas')$('budget').textContent+=' En el ensayo conservador de densidad, la fracción interceptada de referencia es '+fmt(norm.f*100,5)+' %. Ver hipótesis en el informe.'
 put('positions',lines.map(l=>'<tr class="'+l.key+'"><td>'+names[l.key]+'</td><td>'+fmt(l.mean,0)+' años</td>'+l.center.map(x=>'<td>'+fmt(x,3)+'</td>').join('')+'<td>'+fmt(l.arcsec,4)+'″</td><td>'+fmt(100*l.level,2)+' %</td></tr>').join(''))
 put('inverse',fit?'Inversión ideal de los tres centros · '+fmt(fit.speed)+' km/s transversales'+(fit.speed>.01?' a '+fmt(fit.pa,1)+'°':'')+'. Si se ignora el gradiente, Hβ sola daría '+fmt(z.s/(S.K*z.mean))+' km/s. La separación entre movimiento y gradiente amplifica la incertidumbre por un factor geométrico de '+fmt(fit.amplification)+'. Se presuponen conocidos los tiempos y tamaños.':'El movimiento y el gradiente son degenerados para esta geometría.')
 draw()
}
function toggle(on){
 running=on
 put('animate',on?'Ⅱ Pausar':mode==='jet'?'▶ Precesión':'▶ Girar en 3D')
 if(on){last=performance.now();requestAnimationFrame(tick)}
}
function tick(t){
 if(!running)return
 const step=Math.min(100,t-last)/1000;last=t
 if(mode==='jet')phase=(phase+step/10)%1
 else yaw=(yaw+step*.38)%(2*Math.PI)
 draw();requestAnimationFrame(tick)
}
function change(modeName){
 endFade()
 mode=modeName;toggle(false)
 yaw=pitch=phase=0
 document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode))
 $('jetBox').open=mode==='jet';$('windBox').open=mode==='bow'
 document.querySelector('aside details').open=mode==='gas'
 refresh()
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>change(b.dataset.mode))
$('animate').onclick=()=>{endFade();toggle(!running)}
$('reset').onclick=()=>{toggle(false);yaw=pitch=phase=0;draw()}
$('scene').onpointerdown=e=>{toggle(false);drag=[e.clientX,e.clientY,yaw,pitch];$('scene').setPointerCapture(e.pointerId)}
$('scene').onpointermove=e=>{if(drag){yaw=drag[2]+(e.clientX-drag[0])*.009;pitch=Math.max(-1.57,Math.min(1.57,drag[3]+(e.clientY-drag[1])*.009));draw()}}
$('scene').onlostpointercapture=()=>drag=null
function preset(still){
 const a={...S.config}
 if(still){a.grad=S.tracers(a)[0].s/a.sigma**2;a.v=0}
 for(const k in a)if(!['rate','wind'].includes(k))$(k).value=a[k]
 $('wind').selectedIndex=0;change('gas')
}
$('fake').onclick=()=>preset(true);$('moving').onclick=()=>preset(false)
document.querySelector('aside').oninput=()=>{endFade();if(!document.querySelector('aside :invalid'))refresh()}
document.querySelector('aside').onchange=e=>{
 const el=e.target
 if(el.type==='number'&&(!el.value||!el.validity.valid)){el.value=S.config[el.id];refresh()}
}
$('distance').onclick=()=>{$('dist').value=4800;$('psf').value=.5;change('gas');$('scene').scrollIntoView({block:'center'})}
window.addEventListener('resize',draw)
function observed(){
 const p=OBS.profile,x=v=>42+(v+110)*1.82,y=v=>142-112*v
 let s='<svg viewBox="0 0 510 264" font-family="system-ui" font-size="13" fill="#b0c3df">'
 for(const a of [-100,-50,0,50,100])s+='<path stroke="'+(a?'#283850':'#94a7bb')+'" stroke-dasharray="4 4" d="M'+x(a)+' 12 V230"/><text x="'+x(a)+'" y="257" text-anchor="middle">'+a+'</text>'
 for(const a of [-.5,0,.5,1])s+='<path stroke="#283850" d="M38 '+y(a)+' H492"/><text x="8" y="'+y(a)+'">'+fmt(a)+'</text>'
 for(const [key,col] of [['continuum','#fff'],['O','#ffc076'],['He','#d3b8ff'],['broad','#ef9ff2']]){
   s+='<polyline fill="none" stroke="'+col+'" stroke-width="2.1" points="'+p.x.map((a,i)=>x(a)+','+y(p[key][i])).join(' ')+'"/>'
 }
 put('slit',s+'</svg>')
 const w=OBS.wise,v=w.values,L=v.length,g=$('wise').getContext('2d'),tmp=document.createElement('canvas')
 tmp.width=tmp.height=L
 const c=tmp.getContext('2d'),buf=c.createImageData(L,L)
 for(let i=0;i<L;i++)for(let j=0;j<L;j++){
    const u=Math.max(0,Math.asinh((v[i][j]-104)/9)/3),k=(i*L+j)*4
    buf.data.set([8+248*u**1.38,15+164*u**1.8,31+110*Math.sin(u*2.7),255],k)
 }
 c.putImageData(buf,0,0);g.drawImage(tmp,0,0,800,800)
 const pos=(a,r)=>[400-800*Math.sin(a*S.rad)*r/w.field,400-800*Math.cos(a*S.rad)*r/w.field]
 g.lineWidth=4;g.strokeStyle='#f1acff';g.beginPath()
 for(let t=-60;t<=60;t++)g.lineTo(...pos(w.ridge.PA+t,w.ridge.R0_arcmin*S.wilkin(t*S.rad)))
 g.stroke()
 for(const [a,r,color] of [[w.dipole,9,'#ffc076'],[+GAIA.zeta.PA,11,'#d3b8ff']]){
    g.strokeStyle=color;g.beginPath();g.moveTo(400,400);g.lineTo(...pos(a,r));g.stroke()
    g.fillStyle=color;g.beginPath();g.arc(...pos(a,r),7,0,7);g.fill()
 }
 g.fillStyle='white';g.beginPath();g.arc(400,400,7,0,7);g.fill()
 g.font='23px system-ui';g.fillText('N ↑',32,47);g.fillText('← E',32,80);g.fillText('5′',34,745);g.fillRect(34,759,800*5/w.field,4)
 put('zeta','Gaia DR3 · '+fmt(+GAIA.zeta.PA,1)+'°. El arco se ajusta a '+w.ridge.PA+'° con un radio aparente de '+fmt(w.ridge.R0_arcmin)+'′. El exceso de brillo apunta a '+fmt(w.dipole,1)+'°. La solución Gaia de esta estrella brillante requiere cautela.')
 put('controls','<p><b>PHL 932</b><br>Su cola publicada de Hα mide unos 18′. Con '+fmt(+GAIA.phl.mu,2)+' mas/año, la estrella tardaría unos 30 200 años en recorrer ese ángulo si el gas estuviera fijo en el cielo.</p><p><b>Cygnus X-1</b><br>El movimiento heliocéntrico apunta a '+fmt(+GAIA.cyg.PA,1)+'°. El eje del chorro, a 334° y 154°. Para reconstruir una estela hace falta además el movimiento del gas.</p>')
}
observed();refresh()
