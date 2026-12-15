'use strict'
// Inputs are observables and explicit scenario switches. No class labels.
function makeInverse({stars,grid,winds,atoms}){
 const titles=['Estrella convencional','Variable o pulsante','Binaria estelar','Enana blanca con acreción',
 'Estrella de neutrones con acreción','Agujero negro con compañera','Agujero negro con fotosfera de acreción']
 const fmt=n=>Number.isFinite(n)?Number(n.toPrecision(4)).toLocaleString('es-UY',{maximumSignificantDigits:4}):'∞'
 const flux=m=>10**(-.4*m), mag=f=>-2.5*Math.log10(f)
 function mix(a,b){
  let V=flux(a.MV)+flux(b.MV),B=flux(a.MV+a.BV)+flux(b.MV+b.BV)
  let U=flux(a.MV+a.BV+a.UB)+flux(b.MV+b.BV+b.UB)
  return {MV:mag(V),BV:mag(B/V),UB:mag(U/B),share:flux(a.MV)/V}
 }
 const pairs=stars.flatMap((a,i)=>stars.slice(i).map(b=>({...mix(a,b),a,b,id:a.id+' + '+b.id})))
 const models=winds.flatMap(w=>[null,...stars].map(s=>({
  ...(s?mix(w,s):{MV:w.MV,BV:w.BV,UB:w.UB,share:1}),w,s,id:w.id+(s?' + '+s.id:'')
 })).filter(m=>m.share>=.5))
 const sin3=i=>Math.sin(i*Math.PI/180)**3
 // Circular synchronous lobe filling by a main-sequence donor.
 function contact(s){
  if(!s)return null
  const z=Math.cbrt(s.M/6.3)
  const a=s.R*(.6*z*z+Math.log1p(z))/(.49*z*z)
  const P=2*Math.PI*Math.sqrt((a*6.957e8)**3/(1.3271244e20*(6.3+s.M)))/86400
  return {a,P}
 }
 function root(F,m){
  if(!isFinite(F+m))return Infinity
  let a=F,b=F+2*m
  for(let j=0;j<80;j++){
   let x=(a+b)/2
   if(x**3<F*(x+m)**2)a=x
   else b=x
  }
  return b
 }
 function validate(d){
  if(Object.values(d).some(x=>x!=null&&!Number.isFinite(x)))throw Error('Ingresá valores finitos.')
  for(let k of ['fl','fh','ih','period','radius','mass','P','bol']){
   if(d[k]!=null&&d[k]<=0)throw Error('Las masas orbitales, los períodos, el radio y la inclinación máxima deben ser positivos.')
  }
  for(let k of ['ql','qh','ml','mh','il','X','H','He','rlo','rhi','limit','supply']){
   if(d[k]!=null&&d[k]<0)throw Error('Revisá los límites físicos. Solo las magnitudes y los colores admiten negativos.')
  }
  for(let [a,b] of [['fl','fh'],['ql','qh'],['ml','mh'],['il','ih'],['rlo','rhi']]){
   if(d[a]!=null&&d[b]!=null&&d[a]>d[b])throw Error('El mínimo supera al máximo en '+a+' / '+b+'.')
  }
  if(d.il>90||d.ih>90||d.limit>1)throw Error('Usá inclinaciones hasta 90° y fracciones hasta 1.')
  if((d.ql!=null||d.qh!=null)&&(d.ml!=null||d.mh!=null))throw Error('Elegí razón q o masa visible. Borrá el otro par de campos.')
  if((d.fl==null)!=(d.fh==null))throw Error('Completá ambos extremos de f. Repetí el valor para una medición puntual.')
  if(d.fl==null&&['il','ih','ql','qh','ml','mh','rlo','rhi','limit'].some(k=>d[k]!=null))
   throw Error('Falta la función de masa para usar las restricciones orbitales.')
 }
 function orbit(d){
  if(d.fl==null)return null
  const ratio=d.ql!=null||d.qh!=null, A=d.fl/sin3(d.ih??90), B=d.fh/sin3(d.il??0)
  const min=ratio?A*(1+(d.ql??0))**2:root(A,d.ml??0)
  const max=ratio?B*(1+(d.qh??Infinity))**2:root(B,d.mh??Infinity)
  const lo=ratio?1/(1+(d.qh??Infinity)):min/(min+(d.mh??Infinity))
  const hi=ratio?1/(1+(d.ql??0)):isFinite(max)?max/(max+(d.ml??0)):1
  const reverse=lo*(1+(d.rlo??0))<=1
  const cap=Math.min(d.limit??1,reverse?1:hi*(1-(d.rlo??0)))
  const conflict=cap<0||(d.rhi!=null&&d.rhi<1&&cap<lo*(1-d.rhi))
  return {min,max,A,B,cap,conflict}
 }
 // For a specified companion mass, intersect the allowed donor interval with f and i.
 function donor(d,o,M){
  if(!o)return [0,Infinity]
  return [Math.max(0,d.ml??0,(d.ql??0)*M,M*(Math.sqrt(M/o.B)-1)),
          Math.min(d.mh??Infinity,(d.qh??Infinity)*M,M*(Math.sqrt(M/o.A)-1))]
 }
 function G(m){
  const i=grid.findIndex(g=>g[0]>=m)
  if(i<0)return grid.at(-1)[1]
  if(!i)return grid[0][1]
  const [a,y]=grid[i-1],[b,z]=grid[i]
  return y+(z-y)*(m-a)/(b-a)
 }
 function normal(d,o,double){
  if(!o||o.conflict||d.bright==null)return null
  const M=Math.max(o.min,double?.15:.075)
  if(M>o.max)return Infinity
  let l=G(M)
  if(double){
   const cuts=[.075,M/2,...grid.flatMap(([x])=>[x,M-x])].filter(x=>x>=.075&&x<=M/2)
   l=Math.min(...cuts.map(x=>G(x)+G(M-x)))
  }
  return l*flux(.75-d.bright)
 }
 function gas(d,w,pulse){
  if(!(d.He>0||d.H>0))return null
  function need(k){
   let a=atoms[k], b=pulse?-Math.expm1(-86400*w.days*100*a.alpha):1
   return (d[k]??0)*1e36/(a.epsilon*b)
  }
  const h=need('H'),e=need('He')
  return Math.max(e/w.QHe,(e+h)/w.QH)
 }
 function score(d,m,t,useU){
  return Math.max(Math.abs(m.MV-d.MV)/.5,Math.abs(m.BV-d.BV)/.15,
   useU&&d.UB!=null?Math.abs(m.UB-d.UB)/.15:0)/t
 }
 function solve(d,{cut=3,t=1,useU=true,mixed=true,x=false,neb='off',force=false,external=false}={}){
  validate(d)
  if(!(t>0&&cut>1.44&&cut<6.3))throw Error('Revisá tolerancia y corte.')
  const o=orbit(d), photo=d.MV!=null&&d.BV!=null, states=[]
  const push=(state,why)=>states.push({state,why})
  const best=arr=>arr.reduce((a,b)=>!a||b.err<a.err?b:a,null)
  function nearest(arr){
   if(!photo)return null
   const candidates=arr.map(m=>({id:m.id,err:score(d,m,t,useU),UB:m.UB}))
   const colors=candidates.filter(a=>a.err<=1).map(a=>a.UB)
   const b=best(candidates)
   return b?{...b,n:colors.length,u0:colors.length?Math.min(...colors):null,u1:colors.length?Math.max(...colors):null}:null
  }
  const budget=L=>(!x||!(d.X>0)||d.X*1e36<=L)&&(d.bol==null||L<=d.bol*1e36)
  const star=nearest(stars.filter(s=>budget(s.L)))
  const period=d.period, Q=period&&d.mass&&d.radius?period*Math.sqrt(d.mass/d.radius**3):null
  const match=m=>m?m.id+' · D = '+fmt(m.err)+'. ':''
  if(o)push('Tensión','Una estrella sola no explica la órbita asumida.')
  else if(period)push('Tensión','Se ingresó una variación periódica relevante.')
  else if(star)push(star.err<=1?'Compatible':'Fuera de malla',match(star)+'Solo secuencia principal. Falta probar estabilidad.')
  else if(photo)push('Fuera de malla','Ninguna enana satisface el presupuesto de potencia.')
  else push('Faltan datos','Faltan Mᵥ y B−V para comparar enanas.')
  if(period)push('Compatible',(Q?'Q = '+fmt(Q)+' días. ':'Período de '+fmt(period)+' días. ')+
     'Admite variación. Verificar el modo y descartar eclipses.'+(o?' Requiere además una órbita.':''))
  else push('Faltan datos',o?'Podría coexistir con la órbita. Falta una serie temporal.':'Faltan período, amplitud y fase de la variación.')
  const single=normal(d,o,false),double=normal(d,o,true)
  const noStar=single!=null&&single>o.cap, noPair=double!=null&&double>o.cap
  const fitsPair=(a,b)=>{
   const [l,h]=donor(d,o,b.M)
   return l<=a.M&&a.M<=h
  }
  const two=photo?nearest(pairs.filter(p=>budget(p.a.L+p.b.L)&&(!o||fitsPair(p.a,p.b)||fitsPair(p.b,p.a)))):null
  if(noStar)push('Tensión','Una secundaria de secuencia principal excede el límite en G. '+(noPair?'También un par ordinario.':'Un par sigue abierto.'))
  else if(photo)push(two&&two.err<=1?'Compatible':'Fuera de malla',match(two)+'Pares de enanas con la fotometría y, si existe, la masa orbital. Faltan evolucionadas.')
  else if(single!=null)push('Compatible','La secundaria podría aportar desde '+fmt(100*single)+' % en G. Buscar sus líneas por fase.')
  else push('Faltan datos','Medir brillo absoluto y buscar dos espectros en oposición de fase.')
  const ok=(l,h)=>!o||o.min<=h&&o.max>=l
  const energy=[]
  for(let [l,h,eta] of [[.15,1.44,.001],[1,cut,.2],[cut,Infinity,.1]]){
   const low=Math.max(o?.min??0,l), high=Math.min(o?.max??Infinity,h)
   const mdot=d.X>0?d.X*1e36/(eta*8.98755179e20)*31557600/1.98847e33:null
   energy.push(mdot)
   const req=mdot?' Para X isotrópica, ≥ '+mdot.toExponential(2)+' M☉/año con η = '+eta+'.':''
   if(!ok(l,h))push('Tensión','La masa queda fuera de '+fmt(l)+'–'+fmt(h)+' M☉.')
   else if(x&&mdot!=null&&d.supply!=null&&mdot>d.supply)push('Tensión','Suministro insuficiente.'+req)
   else if(!o)push('Faltan datos','Falta masa dinámica.'+req)
   else push('Admite masa',fmt(low)+'–'+fmt(high)+' M☉. '+(l===cut?'Verificar naturaleza del compañero.':'Falta demostrar acreción.')+req)
  }
  const [dl,dh]=donor(d,o,6.3), massOK=ok(6.3,6.3)
  const eligible=models.filter(m=>(!m.s||mixed&&m.s.M>=dl&&m.s.M<=dh)&&massOK)
  const test=photo?eligible.map(m=>{
   let bv=score(d,m,t,false),err=score(d,m,t,useU),w=m.w
   let steady=gas(d,w,false),pulse=gas(d,w,true),rx=d.X>0?d.X*1e36/w.Xsoft:null
   let need=neb==='pulse'?pulse:neb==='steady'?steady:null
   let pass=err<=1&&(!x||rx==null||rx<=1)&&(need==null||need<=1)&&(!force||w.force>=1)
   const orbitAtContact=contact(m.s)
   const sep=m.s&&d.P?orbitAtContact.a*(d.P/orbitAtContact.P)**(2/3):orbitAtContact?.a
   const clear=m.s?sep-m.s.R>w.R:null
   const bol=d.bol?(w.L+(m.s?.L??0))/(d.bol*1e36):null
   const supply=w.rate*1e-5+2.5e-7
   pass=pass&&(bol==null||bol<=1)&&(!external||clear===true)&&(d.supply==null||supply<=d.supply)
   return {m,id:m.id,bv,err,steady,pulse,rx,bol,orbitAtContact,clear,supply,pass}
  }):[]
  const fits=test.filter(a=>a.pass), closest=best(fits)||best(test)
  if(!ok(cut,Infinity))push('Tensión','La masa no alcanza el umbral BH adoptado.')
  else if(!massOK)push('Fuera de malla','La órbita no admite el motor de 6,3 M☉ ensayado. Otras masas quedan abiertas.')
  else if(!photo)push('Faltan datos','Faltan Mᵥ y B−V del mismo estado para ensayar la fotosfera.')
  else if(fits.length)push('Compatible',match(closest)+'El viento aporta '+fmt(100*closest.m.share)+' % de V. '+(o?'Masa admisible.':'Falta la masa.'))
  else push('Fuera de malla',match(closest)+(closest.err>1?'Falla la fotometría.':'Falla al menos una condición adicional.'))
  const flag=!!(o&&o.min>cut&&noStar&&noPair)
  const next=flag?'Repetir velocidades y astrometría. Buscar una binaria interna de remanentes.':
   o&&!d.il?'Acotar la inclinación con eclipses o astrometría para cerrar el extremo superior de masa.':
   o&&!noStar?'Separar espectros por fase y medir la contribución del acompañante.':
   o?'Buscar pulsaciones X y medir el continuo del disco por fase.':
   photo&&test.some(a=>a.bv<=1)&&d.UB==null?'Medir U, B y V simultáneamente con rayos X y obtener espectros por fase.':
   period?'Comparar fase de color, radio y velocidad radial con un modelo pulsante.':
   'Obtener velocidades por fase, distancia, extinción y fotometría simultánea.'
  return {states,o,Q,star,two,single,double,flag,energy,test,fits,closest,next}
 }
 return {solve,models,mix,titles,fmt,donor}
}
if(typeof module!=='undefined')module.exports=makeInverse
