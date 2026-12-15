const $=id=>document.getElementById(id), fmt=(n,k=4)=>n.toFixed(k).replace('.',',')
let mode='gri'
function draw(r,ids,s){
 const width=Math.max(246,$('chart').clientWidth),h=width<500?260:300
 const low=Math.min(...ids.map(i=>Math.min(r.bright[i],r.pred[i]-3*s)))
 const high=Math.max(...ids.map(i=>Math.max(r.faint[i],r.pred[i]+3*s)))
 const y=m=>29+(m-low)*(h-80)/(high-low)
 const step=(width-54)/ids.length
 let g='<svg role="img" aria-label="Magnitud AB y tolerancia por canal" viewBox="0 0 '+width+' '+h+'">'
 function label(x,Y,t,a='middle'){g+='<text x="'+x+'" y="'+Y+'" fill="#b9cde0" font-size="12" text-anchor="'+a+'">'+t+'</text>'}
 label(0,12,'AB ↑','start')
 for(let k=0;k<=4;k++){
  const m=low+k*(high-low)/4,Y=y(m)
  label(0,Y+4,fmt(m,2),'start')
  g+='<path d="M41 '+Y+'H'+width+'" stroke="#2b4057" stroke-dasharray="4 4"/>'
 }
 ids.forEach((i,j)=>{
  const x=47+(j+.5)*step,Y=y(r.pred[i]),a=y(r.bright[i]),b=y(r.faint[i]),w=Math.min(100,.84*step)
  g+='<g><title>'+atlas.labels[i]+' · '+fmt(r.bright[i])+' a '+fmt(r.faint[i])+' · referencia '+fmt(r.pred[i])+'</title>'
  g+='<rect x="'+(x-w/2)+'" y="'+y(r.pred[i]-3*s)+'" width="'+w+'" height="'+(y(r.pred[i]+3*s)-y(r.pred[i]-3*s))+'" fill="#ffca7626" stroke="#ffca7666"/>'
  g+='<path d="M'+(x-4)+' '+a+'h8m-4 0V'+b+'m-4 0h8" stroke="#d3b8ff" stroke-width="3"/><circle cx="'+(x+Math.min(10,step*.27))+'" cy="'+Y+'" r="3.4" fill="#ffc77c"/></g>'
  if(mode!=='opt'||j%(width<500?4:2)===0)label(x,h-27,i>=4?Number(atlas.labels[i])/10:atlas.labels[i])
 })
 label(width/2,h-6,mode==='opt'?'Centro de ventana (nm)':'Banda fotométrica')
 $('chart').innerHTML=g+'</svg>'
}
function render(){
 const off=$('inc').value==='off',key=off?'Donante aislada':$('inc').value+'° / '+$('peak').value
 $('peak').disabled=off
 const lib=$('lib').value,free=Boolean(+$('dust').value),s=+$('s').value/1000
 const r=atlas.results.find(x=>x.case===key&&x.lib===lib&&x.free===free&&x.mode===mode)
 const ok=r.E<=3*s
 document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===mode))
 $('sigma').textContent=fmt(s,3)+' mag'
 $('verdict').textContent=ok?'Compatible':'Fuera del margen'
 $('verdict').className=ok?'ok':'warn'
 $('err').textContent=fmt(r.E)+' mag'
 $('crit').textContent=fmt(r.critical)+' mag'
 $('reading').textContent='Tolerancia de ±'+fmt(3*s,3)+' mag. '+(r.floor>3*s?'La variación temporal por sí sola excluye una fuente constante.':ok?'Una estrella constante reproduce todas las medidas dentro del margen. La naturaleza del objeto compacto sigue abierta.':'La biblioteca no reproduce todos los canales a la vez. El desacuerdo puede proceder del modelo estelar.')
 $('best').textContent='Una solución del ajuste · '+r.template+' · Aᵥ = '+fmt(r.Av,2)
 $('scale').textContent=lib==='CK04'?'A 3.200 pc, la escala implica un radio de '+fmt(r.R,2)+' radios solares y una masa de '+fmt(r.M,2)+' masas solares según la gravedad de la plantilla.':'El espectro compuesto tiene escala libre. No se infieren radio ni masa.'
 $('note').textContent=(r.M&&(r.M>5||r.M<.5)?'Esta solución queda fuera del intervalo exploratorio de 0,5 a 5 masas solares. ':'')+(key==='40° / -3'&&lib==='CK04'&&mode==='Ugri'?'Al imponer ese intervalo e interpolar gravedad y composición, el residuo mínimo es '+(free?'0,1264':'0,1824')+' mag.':'El ajuste de color admite degeneraciones. Una trayectoria de evolución estelar permitiría comprobar la plausibilidad de la solución.')
 $('physics').textContent=off?'Control de una sola estrella a 6.336 K.':'Cara diurna a '+Math.round(r.Td)+' K · Gas a '+Math.round(r.Tg)+' K · Aporte máximo del gas en r del '+fmt(100*r.gas,1)+' %.'
 const stars=atlas.controls.filter(x=>x.library===lib&&x.mode===mode)
 $('summary').textContent=stars.filter(x=>x.E<=3*s).length+' de 6 estándares pasan el mismo criterio en esta vista.'
 $('stars').innerHTML=stars.map(x=>'<div><small>'+x.source.split(' ')[1]+'</small><strong class="'+(x.E<=3*s?'ok':'warn')+'">'+fmt(x.E)+'</strong></div>').join('')
 draw(r,atlas.filters[mode],s)
}
document.querySelectorAll('select,input').forEach(x=>x.oninput=render)
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;render()})
$('reset').onclick=()=>{for(const [id,val] of Object.entries({inc:40,peak:-3,lib:'CK04',dust:0,s:30}))$(id).value=val;mode='gri';render()}
window.addEventListener('resize',render)
render()
