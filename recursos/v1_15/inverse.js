'use strict'
// Necessary conditions. No posterior probabilities or statistical evidence weights.
function reconstruct(q,grid){
 const mag=m=>{
  let i=grid.findIndex(a=>a[0]>=m)
  if(i===-1)return grid.at(-1)[1]
  if(!i)return grid[0][1]
  const [a,y]=grid[i-1], [b,z]=grid[i]
  return y+(z-y)*(m-a)/(b-a)
 }
 const mass=(f,star,deg)=>{
  if(!deg)return Infinity
  f/=Math.sin(deg*Math.PI/180)**3
  let a=f,b=f+2*star+1
  for(let j=0;j<64;j++){const u=(a+b)/2;if(u**3<f*(u+star)**2)a=u;else b=u}
  return b
 }
 const min=mass(q.fl,q.ml,q.ih),max=mass(q.fh,q.mh??Infinity,q.il)
 const bmin=min/(min+(q.mh??Infinity)),bmax=isFinite(max)?max/(max+q.ml):1
 const r=q.rlo??0
 const reverse=bmin*(1+r)<=1
 let cap=reverse?1:bmax*(1-r)
 if(q.limit!=null)cap=Math.min(cap,q.limit)
 const conflict=cap<0||q.rhi!=null&&q.rhi<1&&q.limit===0
 function ordinary(pair){
  if(max<(pair?.15:.075))return {state:'excluida',why:'Masa inferior al dominio estelar.'}
  if(q.bright==null)return {state:'incompleta',why:'Falta brillo absoluto fiable.'}
  const u=Math.max(min,pair?.15:.075)
  let l=mag(u)
  if(pair){
   const cuts=grid.flatMap(([x])=>[x,u-x]).filter(x=>x>=.075-1e-9&&x<=u/2+1e-9)
   l=Math.min(...cuts.map(x=>mag(x)+mag(u-x)))
  }
  const beta=l*10**(.4*(q.bright-q.margin))
  if(conflict)return {state:'revisar',why:'La geometría resulta inconsistente.',beta}
  if(beta>1)return {state:'excluida',why:'Excede la luz total disponible.',beta}
  if(beta>cap)return {state:'excluida',why:'Supera la fracción de luz permitida.',beta}
  return {state:'abierta',why:'El presupuesto de luz la admite.',beta}
 }
 function remnant(lo,hi){
  if(max<lo||min>hi)return {state:'excluida',why:'Fuera del intervalo de masa adoptado.'}
  if(q.rlo>1||q.rhi<1&&q.rhi!=null)return {state:'revisar',why:'La órbita discrepa con un compañero oscuro.'}
  return {state:'abierta',why:'La masa admite un remanente oscuro.'}
 }
 const wd=min<=1.44&&max>=.15,ns=min<=q.cut&&max>=1
 const small=remnant(.15,q.cut)
 if(small.state==='abierta')small.why=wd&&ns?'Admite enana blanca o estrella de neutrones.':ns?'Admite estrella de neutrones.':'Admite enana blanca.'
 const single=q.orbit?{state:'excluida',why:'Se supone una órbita gravitatoria medida.'}:{state:'incompleta',why:'Falta confirmar la órbita.'}
 let states=[single,ordinary(false),ordinary(true),small,remnant(q.cut,Infinity)]
 if(!q.orbit)states=states.map(()=>({state:'incompleta',why:'Falta confirmar la órbita.'}))
 const next=!q.orbit?'Confirmar periodicidad y estabilidad de las velocidades.':q.bright==null?'Medir mejor la distancia, la extinción y el brillo integrado.':
 states[1].state==='abierta'||states[2].state==='abierta'?'Buscar un segundo espectro por fase y acotar la luz secundaria.':
 !q.il?'Medir inclinación orbital por astrometría o eclipses.':
 states[3].state==='abierta'?'Buscar pulsaciones y revisar la posibilidad de dos remanentes.':'Verificar la órbita con velocidades independientes y descartar un par de remanentes.'
 return {min,max,cap,reverse,states,next}
}
if(typeof module!=='undefined')module.exports=reconstruct
