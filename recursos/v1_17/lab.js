'use strict'
const $=id=>document.getElementById(id),put=(id,text)=>$(id).innerHTML=text
const num=(x,n=1)=>x.toLocaleString('es-UY',{maximumFractionDigits:n,minimumFractionDigits:n})
const sci=x=>x===0?'0':x.toExponential(2).replace('.',',').replace('e+','e')
const fmt=x=>x>1e5||x>0&&x<.01?sci(x):num(x,x<1?3:1)
const read=id=>{const a=$(id);return Math.min(+(a.max||100),Math.max(+a.min,+a.value))}
const P=Physics,D=FOSSIL
for(const m of D.models.filter(m=>m.on))$('model').add(new Option(m.rate+' · '+m.v+' · C = '+m.C,m.id))
for(const a of D.obs)$('target').add(new Option(a.name,a.name))
let C,frame,range,animation,playing=false
function config(){
 const m=D.models.find(m=>m.id===$('model').value&&m.on===$('compton').checked)
 const h={N:Math.round(read('count')),gap:read('gap'),d:read('duration')}
 const gas={R:read('gas'),ne:read('density'),atom:D.atoms[$('temp').value]}
 const dust=read('dust')/100
 const part={cover:(1-dust)*read('cover')/100,dust,Rd:read('dustR'),y:read('helium')/100,albedo:.3}
 const target=D.obs[$('target').selectedIndex]
 const length=P.span(h),end=Math.max(length*.4,P.width(gas.R),P.width(part.Rd),h.d*1.2)
 return {m,h,gas,part,target,length,end}
}

function measures(age,b){
 const {target:a,m,h,gas,part}=C,r=P.requirements(a,b)
 const line=(k,label,v)=>'<tr><td>'+label+'</td><td>'+(a[k]?((k==='He'&&a.type!=='det')?'&lt; ':'')+sci(a[k]*1e36)+(a['s'+k]?' ± '+sci(a['s'+k]*1e36):''):'Sin dato')+'</td><td>'+sci(v*1e36)+'</td><td>'+sci(b[k]*1e36)+'</td></tr>'
 put('lines',line('H','Hβ',b.HLine)+line('He','He II 4686',b.HeLine))
 const limit=a.type!=='det'
 const fail=r.min>1
 const over=limit&&b.HeLine>a.He
 $('diagnosis').className=fail||over?'warn':''
 put('diagnosis',(r.min?(isFinite(r.min)?'Fracción mínima de fotones requerida · '+fmt(100*r.min)+' %. ':'No hay una respuesta suficiente en este instante. ')+(fail?'Incluso sin pérdidas, esta historia no alimenta todas las líneas detectadas.':r.min>part.cover?'Faltan fotones en el sector asignado al gas.':'Hay capacidad con un reparto apropiado. El flujo simulado depende de tu asignación.'):'')+(limit?(over?' El He II simulado supera la cota.':' El He II simulado respeta la cota.'):''))
 put('constraint',limit?'Una cota no fija la edad del último pulso. Se necesita conocer qué fracción de la radiación llega al helio.':C.last==null?'Ni el máximo de He II posterior al apagado alcanza el valor central publicado.':('Con intercepción completa para He⁺, la última edad compatible con el valor central de He II por sí sola es '+fmt(C.last)+' años después del apagado.'))
 put('origin',({WR:'N76 · Control estelar con una binaria Wolf–Rayet. Hβ y He II se midieron en aperturas distintas.',N44:'N44C · Se propuso una fuente X pasada. No se comprobó un descenso claro de He II en 15 años. La fotometría tiene contaminación.',Guo:'Guo et al. · Hβ de MUSE y He II estrecha de FORS2. La densidad estimada del gas difuso es ≲ 20 cm⁻³. No se supone que la ULX esté apagada.',G:'Púlsar · Gúrpide et al. Límite de 3σ. Las condiciones del gas difuso pueden diferir de las del frente de choque.',A:'Abolmasov et al. · La ionización por choques y otras fuentes puede contribuir. Distancias según BH-016.'})[a.ref]+(a.name.startsWith('IC')?' Hay una discrepancia publicada en He II.':''))
}
function mechanical(age){
 const {m,h,length}=C,jet=$('engine').value==='jet',power=jet?1e37:m.Lkin
 const s=P.shell(h,age,power,read('ambient'))
 const t=Math.max(0,length+age)
 const invalid=!jet&&t>0&&(s.mass<m.rate*1e-5*s.input/power/P.yr||s.R*P.pc>m.v*1e5*t*P.yr||s.v>=m.v)
 put('bubble',[['Radio · pc',fmt(s.R)],['Velocidad · km/s',fmt(s.v)],['Masa barrida · M☉',fmt(s.mass)],['Energía cinética · erg',sci(s.Ek)]].map(([k,v])=>'<div>'+k+'<strong>'+v+'</strong></div>').join(''))
 put('mechanics',(jet?'Chorro alternativo que deposita energía de forma isotrópica. Requiere un motor independiente del presupuesto del viento. ':'Potencia cinética de '+sci(power)+' erg/s durante los pulsos. ')+(invalid?'<em>Fase temprana incompatible con la aproximación de capa barrida. Valores formales.</em>':s.v<10?'<em>Velocidad baja. Conviene revisar la presión exterior.</em>':'Se omiten la presión exterior y las fugas.')+' Esta capa dinámica es distinta de las capas fijas de luz y gas.')
 const k=D.mechanical.pulsar,x=P.inverseShell(k.R,k.v,k.n,k.mu)
 put('pulsar','NGC 1313 X-2 · Para 295 pc y 80 km/s, la inversión continua requiere unos '+sci(x.P)+' erg/s, '+fmt(x.P/power)+' veces la potencia elegida. La fuente contiene un púlsar.')
 put('stars','M42 · El viento de una estrella O también impulsa una capa. En Cygnus X-1, la potencia media inferida para el chorro es de 4 a 14 × 10³⁶ erg/s. Se comparan escalas, sin identificar el motor.')
}
function render(age,editing=false){
 const {h,m,gas,part,length}=C
 const b=P.signal(m,h,age,gas,part)
 if(!editing)$('age').value=Number(age.toPrecision(7))
 $('scrub').value=(age+length)/(range+length)*10000
 $('now').setAttribute('transform','translate('+frame(age)+' 0)')
 put('phase',b.direct?'FUENTE ACTIVA':age<0?'ENTRE PULSOS':'FUENTE APAGADA')
 put('clock',fmt(Math.abs(age))+' años '+(age<0?'antes':'después'))
 put('values',[['purple','Hβ',b.HLine*1e36],['mint','He II 4686',b.HeLine*1e36],['amber','Eco IR',b.IR],['amber','Óptico dispersado',b.opt]].map(([c,n,v])=>'<div><span class="'+c+'">'+n+'</span><span>'+sci(v)+'</span></div>').join(''))
 put('memory','Potencias en erg/s. El eco del polvo dura hasta '+fmt(P.width(part.Rd))+' años tras el apagado. Tiempo de recombinación de He²⁺ de '+fmt(b.the)+' años.')
 drawSky(age,b);measures(age,b);mechanical(age)
}
function refresh(){
 C=config()
 const {m,h,part,length,target,gas}=C
 const age=Math.max(-length,Math.min(1e7,Number($('age').value)||0))
 $('age').min=-length;$('age').max=1e7
 range=Math.max(C.end,age*1.08)
 C.last=target.type==='det'?P.latestHe(m,h,gas,target.He):null
 const mass=h.N*h.d*m.supply
 put('budget','Tiempo activo total · <b>'+fmt(h.N*h.d)+' años</b><br>Masa requerida · '+sci(mass)+' M☉<br>'+fmt(mass/1.6e-5)+' reservas de BH-016.'+(mass>1.600001e-5?'<br><em>Requiere reposición de materia.</em>':'')+(m.force<1?'<br><em>Déficit de impulso en BH-016.</em>':'')+(h.d<m.days/365.25*.999?'<br>Espectro extrapolado a pulsos más cortos.':''))
 for(const [o,k] of [['pd','dust'],['pg','cover'],['ph','helium']])put(o,$(k).value+' %')
 plot();render(age);alternatives()
}
function stop(){
 playing=false;cancelAnimationFrame(animation);put('play','▶ Reproducir')
}
function loadHistory(h,age){
 stop()
 $('count').value=h.N;$('duration').value=h.d;$('gap').value=h.gap;$('age').value=age
 refresh()
}
$('train').onclick=()=>{stop();location.reload()}
$('long').onclick=()=>loadHistory({N:1,d:10000,gap:0},0)
$('one').onclick=()=>loadHistory({N:1,d:C.m.days/365.25,gap:0},0)
$('play').onclick=()=>{
 if(playing)return stop()
 playing=true;put('play','Ⅱ Pausar')
 const t0=performance.now()
 function tick(t){
    if(!playing)return
    const frac=Math.min(1,Math.max(0,(t-t0)/18000))
    render(frac*(range+C.length)-C.length)
    if(frac<1)animation=requestAnimationFrame(tick);else stop()
 }
 animation=requestAnimationFrame(tick)
}
document.addEventListener('input',e=>{
 stop()
 if(e.target.id==='scrub')render(+$('scrub').value/10000*(range+C.length)-C.length)
 else if(e.target.id==='age'){
    if($('age').value!==''&&$('age').validity.valid){
       const x=+$('age').value
       if(x>range){range=x*1.08;plot()}
       render(x,true)
    }
 }else if(e.target.validity.valid)refresh()
})
document.addEventListener('change',e=>{
 if(e.target.type==='number'&&(!e.target.validity.valid||e.target.value==='')){
    e.target.value=e.target.id==='age'?0:Math.max(+e.target.min,Math.min(+e.target.max,Math.round(+e.target.value)))
    refresh()
 }
})
window.addEventListener('resize',()=>{stop();refresh()})
const sky=$('map').getContext('2d')
const colors=['#a98bff','#d3b8ff','#ffb467']
// Fixed, equal solid-angle samples for the projected shell. Depth gives
// the actual delay, independent of the point distribution on the sky.
let seed=170121
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const cloud=Array.from({length:5600},()=>{
 const delay=rand(),angle=rand()*2*Math.PI,r=2*Math.sqrt(delay*(1-delay))
 return [delay,r*Math.cos(angle),r*Math.sin(angle),rand()*.62+.34]
})
function drawSky(age,b){
 const {h,gas,part}=C,g=sky,scale=222/Math.max(gas.R,part.Rd)
 g.clearRect(0,0,630,530)
 g.save();g.translate(315,258)
 for(let i=0;i<182;i++){
    g.fillStyle='rgba(180,202,255,'+(.12+.32*Math.sin(i*15)**2)+')'
    g.fillRect(309*Math.sin(i*109.3),255*Math.sin(i*i*2.9),i%3+1,i%3+1)
 }
 g.globalCompositeOperation='lighter'
 // A uniformly populated sphere viewed along z. Each ring carries the
 // sum of the two surfaces with delays R(1 +/- cos(theta))/c.
 function layer(R,tau,color,amp){
    if(!R||!amp)return
    const radius=scale*R,W=P.width(R)
    g.strokeStyle=color
    g.lineWidth=1.3
    const bins=Math.max(16,Math.ceil(radius))
    for(let i=0;i<bins;i++){
        const u=(i+.5)/bins,z=Math.sqrt(1-u*u)
        const val=P.history(h,age-W*(1-z)/2,tau,0)+P.history(h,age-W*(1+z)/2,tau,0)
        if(!val)continue
        g.globalAlpha=Math.min(.68,Math.asinh(22*amp*val/z**1.6)/15)
        g.beginPath();g.arc(0,0,u*radius,0,2*Math.PI);g.stroke()
    }
    const levels=Array.from({length:480},(_,i)=>Math.min(.9,Math.asinh(60*amp*P.history(h,age-W*(i+.5)/480,tau,0))/5))
    g.fillStyle=color
    for(const [delay,x,y,size] of cloud){
        const lum=levels[Math.floor(delay*480)]
        if(!lum)continue
        g.globalAlpha=lum*size*.72
        g.fillRect(x*radius,y*radius,size*2,size*2)
    }
    g.globalAlpha=.34;g.lineWidth=1;g.setLineDash([3,10])
    g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.stroke();g.setLineDash([])
 }
 layer(gas.R,b.th,colors[0],part.cover*(1-b.q*part.y))
 layer(gas.R,b.the,colors[1],part.cover*part.y)
 layer(part.Rd,0,colors[2],part.dust*3)
 g.globalAlpha=1
 if(b.direct){
    const glow=g.createRadialGradient(0,0,0,0,0,80)
    glow.addColorStop(0,'white');glow.addColorStop(.1,'#ffe7aacc');glow.addColorStop(1,'#f89c4300')
    g.fillStyle=glow;g.fillRect(-80,-80,160,160)
 }
 g.strokeStyle='#c6d6efaa';g.lineWidth=1.5
 g.beginPath();g.arc(0,0,7,0,2*Math.PI);g.stroke()
 g.restore()
 g.fillStyle='#9bb2d3';g.font='17px system-ui'
 g.fillText(fmt(100/scale)+' pc',27,36)
 g.strokeStyle='#94abc5';g.lineWidth=1
 g.beginPath();g.moveTo(27,44);g.lineTo(27,51);g.lineTo(127,51);g.lineTo(127,44);g.stroke()
 g.fillStyle='#afbedb';g.font='20px system-ui';g.fillText('Proyección · '+fmt(Math.max(gas.R,part.Rd))+' pc de radio',22,511)
}
function plot(){
 const {h,part,gas,length,m}=C
 const w=Math.max(315,$('plot').clientWidth),height=148,l=39,right=w-15
 const X=t=>l+(t+length)/(range+length)*(right-l),Y=v=>height-28-v*(height-44)
 const q=P.capacity(m,h,0,gas)
 frame=X
 let svg='<svg viewBox="0 0 '+w+' '+height+'" fill="#99adc9" font-size="11" font-family="system-ui">'
 for(const u of [0,.5,1])svg+='<path stroke="#284157" d="M'+l+' '+Y(u)+'H'+right+'"/><text x="0" y="'+(Y(u)+4)+'">'+u*100+' %</text>'
 for(let j=0;j<h.N;j++){
    const off=-j*(h.gap+h.d)
    svg+='<rect x="'+X(off-h.d)+'" y="16" width="'+Math.max(.65,X(off)-X(off-h.d))+'" height="'+(height-44)+'" fill="#dfefff" opacity=".14"/>'
 }
 const times=new Set(Array.from({length:401},(_,i)=>-length+i*(range+length)/400))
 for(let j=0;j<h.N;j++)for(const edge of [0,-h.d])for(const shift of [0,P.width(gas.R),P.width(part.Rd)]){
    const t=edge-j*(h.gap+h.d)+shift
    if(t<=range)times.add(t)
 }
 const axis=[...times].sort((a,b)=>a-b)
 for(const [k,tau,W] of [[0,q.th,P.width(gas.R)],[1,q.the,P.width(gas.R)],[2,0,P.width(part.Rd)]]){
    const d=axis.map(t=>X(t).toFixed(2)+','+Y(P.history(h,t,tau,W)).toFixed(2)).join(' ')
    svg+='<polyline points="'+d+'" fill="none" stroke-width="2" stroke="'+colors[k]+'"/>'
 }
 svg+='<text x="'+l+'" y="141">−'+fmt(length)+'</text><text x="'+right+'" y="141" text-anchor="end">+'+fmt(range)+' años</text>'
 if(X(0)-l>65&&right-X(0)>90)svg+='<text x="'+X(0)+'" y="141" text-anchor="middle">0</text>'
 svg+='<path stroke="#c9ddff80" stroke-dasharray="4 4" d="M'+X(0)+' 9V120"/><path id="now" stroke="white" stroke-width="1.6" d="M0 5V123"/></svg>'
 put('plot',svg)
}
function alternatives(){
 const {m,target:a,gas}=C
 const rows=[]
 for(const active of [m.days/365.25,10,100,500,1000,3000,10000])for(const [N,gap] of [[1,0],[3,10],[3,1000],[10,10],[10,1000],[30,10],[30,1000]])for(const age of [0,30,100,300,1000,3000,10000,30000]){
    const h={N,gap,d:active/N}
    const b=P.capacity(m,h,age,gas),r=P.requirements(a,b)
    const he=a.type==='det'?b.He/a.He:null
    rows.push({h,age,he,min:r.min,score:a.type==='det'?Math.abs(he-1):Math.abs(r.min-1)})
 }
 put('alternatives','')
 if(a.type!=='det'){
    put('search','He II solo tiene cota superior. No se ajusta como una detección.')
    return
 }
 rows.sort((x,y)=>x.score-y.score)
 put('search','Con este viento, densidad, temperatura y radio, '+rows.filter(r=>r.min<=1).length+' de 392 historias tienen capacidad ideal para ambas líneas. Se muestran ejemplos cercanos a He II por sí sola, con intercepción completa. Al elegir uno se conserva tu reparto. No son probabilidades.')
 const used=new Set()
 for(const r of rows){
    if(used.has(r.h.N))continue
    used.add(r.h.N)
    const btn=document.createElement('button')
    btn.textContent=r.h.N+' × '+fmt(r.h.d)+' años · pausa '+fmt(r.h.gap)+' · edad '+fmt(r.age)+' · He '+fmt(100*r.he)+' %'
    btn.onclick=()=>loadHistory(r.h,r.age)
    $('alternatives').appendChild(btn)
    if(used.size===3)break
 }
}
refresh()
