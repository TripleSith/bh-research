'use strict'
const $=id=>document.getElementById(id), {obs,models,mu,stars,winds,dist}=BH20
const {sin,cos,sqrt,min,max,PI,abs}=Math
const fmt=(v,p=2)=>v==null?'—':v.toFixed(p).replace('.',','),pct=v=>fmt(100*v,1)+' %'
const presets=[1,3,7],colors=['#d3b8ff','#9fc6ff','#aa9afe','#ffc47d']
const reflected=j=>min(j%48,48-j%48)
let m,s,w,o,idx,phase,last,playing=false,start,frame
for(let [i,a] of obs.entries())$('epoch').add(new Option(a.name+'  ·  '+a.date,i))
for(let a of stars)$('star').add(new Option(a.id,a.id))
for(let a of winds)$('wind').add(new Option(a.rate+' / '+a.v,a.id))
for(let i of presets){
 let b=document.createElement('button');b.innerText=obs[i].name
 b.onclick=()=>preset(i);$('presets').append(b)
}
function sample(k,i,p){
 const z=p*48,j=Math.floor(z),t=z-j
 return m[k][i][reflected(j)]*(1-t)+m[k][i][reflected(j+1)]*t
}
function measure(i,p){
 let r={};for(let k of ['mv','bv','ub','direct','reV','frac'])r[k]=sample(k,i,p)
 let d=o.data
 r.D=max(abs(r.mv-d.MV)/.5,abs(r.bv-d.BV)/.15,d.UB==null?0:abs(r.ub-d.UB)/.15)
 r.ratio=d.X*1e36/(m.beam[i]*w.Xsoft)
 return r
}
function preset(n){
 stop()
 $('epoch').value=n;$('shape').value='ecuador';$('wind').value='2-600-1'
 $('star').value=n<2?'B1V':'O7V';$('inc').value=n<2?16:2
 $('phase').value=n<2?120:0
 $('band').value='mv'
 reload()
}
function reload(){
 o=obs[+$('epoch').value]
 s=stars.find(a=>a.id===$('star').value)
 w=winds.find(a=>a.id===$('wind').value)
 m=models.find(a=>a.star===s.id&&a.wind===w.id&&a.shape===$('shape').value)
 const heat=THERMAL.find(a=>a.star===m.star&&a.wind===m.wind&&a.shape===m.shape)
 $('thermal').innerHTML=heat?'<span class="blue">Termalización radial</span> · '+pct(heat.thermal)+' del área estelar con τ eficaz ≥ 1. Intervalo de τ eficaz '+fmt(heat.lo)+'–'+fmt(heat.hi)+'. Para envolver toda la estrella se necesitaría κₐ / κₑ ≥ '+fmt(heat.critical,3)+' frente al 0,03 supuesto.':'Sin interacción radiativa en la suma directa.'
 ;[...$('presets').children].forEach(b=>b.classList.toggle('active',b.innerText===o.name))
 $('starData').textContent=s.id+' · '+fmt(s.M,1)+' M☉ · '+fmt(s.R,2)+' R☉ · reserva para '+fmt(w.days,1)+' días. '+(s.T?'Supergigante aproximada por Planck.':'Donante de secuencia principal.')
 update()
}
function ctx(id){
 const el=$(id),g=el.getContext('2d'),width=el.clientWidth,height=el.clientHeight,dpr=Math.min(2,devicePixelRatio)
 if(el.width!==Math.round(width*dpr)||el.height!==Math.round(height*dpr)){
  el.width=Math.round(width*dpr);el.height=Math.round(height*dpr)
 }
 g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,width,height)
 return [g,width,height]
}
function radius(u){return 1/(1/m.out+(2/3)/(m.K*(1+m.b*(3*u*u-1)/2)))}
function orbit(r){
 const [g,W,H]=ctx('orbit'),c=mu[idx],t=sqrt(1-c*c),f=phase*2*PI
 const sum=m.shape==='suma',R=sum?0:max(radius(0),radius(1)),bound=max(R,m.a+s.R)
 const zoom=min((H-84)*.48/(.52+.48*c),W*.315)/bound,cx=W*.404,cy=H*.51
 const project=(x,y,z)=>[cx+zoom*y,cy+zoom*(x*c-z*t),t*x+c*z]
 const loc=project(m.a*cos(f),m.a*sin(f),0)
 for(let j=0;j<W*.22;j++){
  g.fillStyle='rgba(166,210,251,'+(.14+.32*(j%7)/7)+')'
  g.fillRect((j*71.63)%W,(j*137.27)%H,j%6?1:1.6,1.1)
 }
 function path(points,color,width=1,region=0){
  g.beginPath();g.strokeStyle=color;g.lineWidth=width
  let next=false
  for(const [x,y,d] of points){
   if(region&&region*(d-loc[2])<0){next=false;continue}
   if(next)g.lineTo(x,y);else g.moveTo(x,y)
   next=true
  }
  g.stroke()
 }
 function line(n,fn){return Array.from({length:n+1},(_,i)=>fn(i/n*2*PI))}
 function glow(x,y,R,color){
  const grad=g.createRadialGradient(x,y,0,x,y,R)
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
  g.fillStyle=grad;g.fillRect(x-R,y-R,2*R,2*R)
 }
 function ball(x,y,j){
  glow(x,y,j*1.75,'#699ffa7a')
  const shade=g.createRadialGradient(x-.34*j,y-.32*j,0,x,y,j)
  shade.addColorStop(0,'#ffffff');shade.addColorStop(.56,'#c7e4ff');shade.addColorStop(.94,'#6597d2');shade.addColorStop(1,'#336292')
  g.fillStyle=shade;g.beginPath();g.arc(x,y,j,0,2*PI);g.fill()
 }
 g.setLineDash([4,5]);path(line(120,u=>project(m.a*cos(u),m.a*sin(u),0)),'#97bcee99',1.3)
 g.setLineDash([])
 function shell(region){
  if(sum)return
  const surface=(v,phi)=>{
   let u=sin(v),a=radius(u)
   return project(a*cos(v)*cos(phi),a*cos(v)*sin(phi),a*u)
  }
  for(let j=-10;j<=10;j++)path(line(80,a=>surface(j*PI/22,a)),j===0?'#d3b8ffaa':'#d3b8ff54',.8,region)
  for(let j=0;j<22;j++)path(line(84,a=>surface(a,j*PI/22)),'#d3b8ff46',.8,region)
 }
 function engine(){
  glow(cx,cy,26,'#ffc16b88');g.fillStyle='#060a11';g.strokeStyle='#ffca79';g.lineWidth=2
  g.beginPath();g.arc(cx,cy,5,0,PI*2);g.fill();g.stroke()
 }
 shell(-1)
 if(loc[2]<=0)ball(...loc.slice(0,2),s.R*zoom)
 engine()
 if(loc[2]>0)ball(...loc.slice(0,2),s.R*zoom)
 shell(1)
 const bar=Math.pow(10,Math.floor(Math.log10(bound*.5)))
 const x=bar*zoom*(bar*zoom<24?3:1)
 path([[17,H-48],[17,H-44],[17+x,H-44],[17+x,H-48]],'#95b7d1')
 g.font='11px Consolas';g.fillStyle='#b1c5dc';g.fillText(fmt(x/zoom,0)+' R☉',17,H-52)
 $('scale').textContent=sum?'Sin envolvente':'R ecuatorial '+fmt(radius(0),1)+' R☉'
 $('angle').textContent=fmt(2*bound*.00465047/dist[o.name],3)+' μas'
 const point=$('point'),tone='hsl('+(r.bv<0?213:37)+' 92% '+(94-min(20,55*abs(r.bv)))+'%)'
 point.style.background=tone;point.style.boxShadow='0 0 7px 2px '+tone+',0 0 24px 7px '+tone
 point.style.opacity=min(1,10**(-.12*(r.mv+6)))
}
function graph(){
 const [g,W,H]=ctx('curve'),band=$('band').value
 let data=Array.from({length:49},(_,j)=>sample(band,idx,j/48))
 const val=o.data[band.toUpperCase()],upper=max(...data,val??-Infinity),lower=min(...data,val??Infinity)
 const add=max(.012,(upper-lower)*.18),hi=upper+add,lo=lower-add
 const X=i=>58+i*(W-70),Y=y=>10+(H-40)*(band==='frac'?hi-y:y-lo)/(hi-lo)
 g.font='11px Consolas';g.lineWidth=1;g.textAlign='right'
 for(let j=0;j<5;j++){
  let v=lo+(hi-lo)*j/4
  g.strokeStyle='#294155';g.beginPath();g.moveTo(X(0),Y(v));g.lineTo(X(1),Y(v));g.stroke()
  g.fillStyle='#a3b6c9';g.fillText(fmt(v,3),50,Y(v)+4)
  g.textAlign='center';g.fillText(fmt(j/4,2),X(j/4),H-9);g.textAlign='right'
 }
 if(val!=null){
  g.strokeStyle=colors[3];g.setLineDash([5,5]);g.beginPath();g.moveTo(X(0),Y(val));g.lineTo(X(1),Y(val));g.stroke();g.setLineDash([])
 }
 g.strokeStyle=colors[0];g.lineWidth=2;g.beginPath();data.forEach((y,j)=>g.lineTo(X(j/48),Y(y)));g.stroke()
 g.fillStyle='#fff';g.beginPath();g.arc(X(phase),Y(sample(band,idx,phase)),4,0,PI*2);g.fill()
 $('curveData').textContent='Fase orbital · amplitud '+fmt(max(...data)-min(...data),3)+(band==='frac'?'':' mag')+(val!=null?' · línea ámbar = HST.':' · sin medida comparable.')
}
function update(){
 phase=+$('phase').value/480
 idx=16-Number($('inc').value)
 const r=measure(idx,phase), d=o.data
 const blue=10**(.4*.318),red=10**(-.4*Math.min(...winds.map(v=>v.BV)))
 const bound=Math.min(1,(blue-10**(-.4*(d.BV+.15)))/(blue-red))
 $('bound').innerHTML='<span class="green">Límite por color</span> · Con el margen de 0,15 mag, el viento puede aportar como máximo '+pct(bound)+' en V para esta época según la biblioteca. '+(bound<.5?'La dominancia del viento queda excluida.':'Las otras bandas pueden reducir este límite.')
 $('incVal').textContent=fmt(Math.acos(mu[idx])*180/PI,1)+'°'
 $('phaseVal').textContent=fmt(phase,3)
 $('stats').innerHTML=[['Período',fmt(m.P,3)+' d'],['Separación',fmt(m.a,1)+' R☉'],['Área interior',m.shape==='suma'?'—':pct(m.cover)],['V del viento',pct(r.frac)]].map(([a,b])=>'<div>'+a+'<b>'+b+'</b></div>').join('')
 const pass=r.D<=1&&r.frac>=.5
 $('status').textContent=pass?'Pasa en óptico':r.D>1?'Fuera del margen':'Domina otra luz'
 $('status').style.color=pass?colors[0]:colors[3]
 $('values').innerHTML=['MV','BV','UB'].map((k,j)=>{
  let z=r[k.toLowerCase()],diff=d[k]==null?null:z-d[k]
  return '<tr><td>'+['Mᵥ','B−V','U−B'][j]+'</td><td>'+fmt(d[k])+'</td><td>'+fmt(z,3)+'</td><td class="'+(diff==null?'':abs(diff)>(j?.15:.5)?'gold':'green')+'">'+fmt(diff,3)+'</td></tr>'
 }).join('')
 $('verdict').textContent='X histórica / X simulada = '+fmt(r.ratio,1)+'. '+(r.ratio>1?'Falta potencia X si se exige el mismo estado.':'Cubre la exigencia X mínima.')+(d.UB==null?' U−B queda como predicción.':'')
 const b=(1-r.frac-r.reV)/(r.direct+m.scatter||1)
 let values=[r.frac,r.direct*b,m.scatter*b,r.reV]
 $('bars').innerHTML='<div class="track">'+values.map((v,j)=>'<i style="width:'+100*v+'%;background:'+colors[j]+'"></i>').join('')+'</div><div class="keys">'+values.map((v,j)=>'<span><i style="background:'+colors[j]+'"></i>'+['Viento','Directa','Dispersada','Reemitida'][j]+' <b>'+pct(v)+'</b></span>').join('')+'</div>'
 $('energy').textContent='Llega directamente '+pct(r.direct)+' de la luz estelar que veríamos sin gas en esta dirección. El gas absorbe '+pct(m.absorb)+' de la potencia estelar media.'
 orbit(r);graph()
 last={version:'1.20',observation:o,wind:w,star:s,geometry:m.shape,phase,inclinationDeg:Math.acos(mu[idx])*180/PI,periodDays:m.P,coverage:m.cover,thermal:THERMAL.find(a=>a.star===m.star&&a.wind===m.wind&&a.shape===m.shape),model:r}
}
function stop(){
 playing=false;cancelAnimationFrame(frame);$('play').textContent='▶ Animar'
}
$('play').onclick=()=>{
 if(playing){stop();return}
 playing=true;start=performance.now()-phase*12000;$('play').textContent='Ⅱ Pausar'
 function draw(time){
  if(!playing)return
  $('phase').value=Math.floor((time-start)/25)%480;update();frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
}
$('best').onclick=()=>{
 stop()
 let nearest=Infinity
 for(let i=0;i<mu.length;i++)for(let j=0;j<48;j++){
  const r=measure(i,j/48)
  const v=r.D+(r.frac>=.5?0:1000)
  if(v<nearest){nearest=v;$('inc').value=16-i;$('phase').value=j*10}
 }
 update()
}
$('reset').onclick=()=>preset(+$('epoch').value)
for(let k of ['shape','wind','star','epoch'])$(k).onchange=reload
$('inc').oninput=update;$('phase').oninput=()=>{stop();update()}
$('curve').onclick=e=>{stop();$('phase').value=Math.round(480*(e.offsetX-58)/($('curve').clientWidth-70));update()}
$('band').onchange=graph
$('save').onclick=()=>{
 let a=document.createElement('a');a.download='BH020.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(last,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
window.onresize=update
preset(1)
