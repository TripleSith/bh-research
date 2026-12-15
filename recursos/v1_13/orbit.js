const $=id=>document.getElementById(id),set=(id,t)=>$(id).textContent=t,fmt=(x,n=2)=>x.toFixed(n).replace('.',',')
const attr=(id,k,v)=>$(id).setAttribute(k,v),deg=x=>x*Math.PI/180
const grid=model.rows.filter(z=>z.power===-3).map(z=>z.i)
let r,trace,t=0,last=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
function paint(){
 const j=Math.floor(t)%120,theta=2*Math.PI*t/120,x=Math.sin(theta),y=Math.cos(theta)*Math.cos(deg(r.i))
 for(const [id,l] of [['star',86.596],['cloud',-32.99]]){
  attr(id,'cx',x*l);attr(id,'cy',y*l)
 }
 const front=Math.cos(theta)>=0?$('star'):$('cloud')
 if($('pair').lastElementChild!==front)$('pair').append(front)
 const interp=a=>trace[a][j]+(t-j)*(trace[a][(j+1)%120]-trace[a][j])
 attr('pc','cx',5*interp(0));attr('pc','cy',5*interp(1))
 set('phase','Fase '+fmt(t/120));set('velocity',fmt(r.K*x,1)+' km/s')
 set('light','r = '+fmt(interp(2),3)+' AB')
 $('clock').value=j
}
function tick(now){
 if(playing){if(last)t=(t+Math.min(100,now-last)*.012)%120;paint()}
 last=now
 requestAnimationFrame(tick)
}
function toggle(v){playing=v;set('play',playing?'Pausar':'Reproducir')}
function refresh(){
 r=model.rows.find(z=>z.power===+$('power').value&&z.i===grid[+$('incl').value])
 trace=model.traces[r.index]
 const sigma=+$('precision').value*.001,unc=+$('unc').value,hi=Math.min(90,r.i+unc)
 set('ang',fmt(r.i,r.i%1?1:0)+'°');set('err',fmt(sigma,3)+' mag');set('range','±'+unc+'°')
 document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===r.i))
 for(const k of ['es','eg'])attr(k,'ry',$(k).getAttribute('rx')*Math.cos(deg(r.i)))
 attr('path','points',trace[0].map((x,j)=>5*x+','+5*trace[1][j]).concat([5*trace[0][0]+','+5*trace[1][0]]).join(' '))
 set('K',fmt(r.K,1)+' km/s');set('V',fmt(r.vsini,1)+' km/s');set('P',fmt(r.max_pc,2)+' μas')
 set('caption','A 3.200 pc la separación máxima es de 23,92 μas. El gas aporta un '+fmt(r.gas_G*100,1)+' % de la luz G de referencia. El centro de masa y el centro de luz pueden ocupar posiciones distintas.')
 const denom=Math.sin(deg(hi))**3
 const vals=r.i===0?[0,null,null,null]:[r.fM,r.fq,r.fM/denom,r.fq/denom]
 $('bars').innerHTML=vals.map((a,j)=>'<div class="bar"><label>'+['Sólo velocidades','Velocidades + rotación','Velocidades + inclinación','Las tres medidas'][j]+'</label><div><span style="width:'+((a||0)*100/7)+'%"></span></div><b>'+(a===null?'—':fmt(a,3))+'</b></div>').join('')
 set('meaning',r.i===0?'Vista de frente. Las velocidades proyectadas se anulan y el cociente de rotación queda indeterminado.':(vals[3]>3?'La combinación supera la referencia.':'La combinación deja abierta la naturaleza del compañero.')+' El límite usa i ≤ '+fmt(hi,1)+'°, con rotación síncrona y llenado de Roche.'+(r.i===40&&unc===10?' Con errores en velocidad y rotación y hasta un 10 % de asincronía, la cota baja a 2,91 M☉.':''))
 const pass=r.E<=3*sigma
 set('color',pass?'Compatible en g, r, i':'Fuera del margen')
 $('color').className=pass?'ok':'warn'
 set('photo','Residuo máximo mínimo de '+fmt(r.E,4)+' mag frente a ±'+fmt(3*sigma,3)+' mag. Se ajusta una estrella con escala libre en 40 visitas. Esta regla ignora su orden temporal.')
 const z=Math.abs(r.b2/r.error*.03/sigma)
 set('harm','Señal esperada de '+fmt(z,1)+' σ')
 set('harmText','Semiamplitud de '+fmt(Math.abs(r.b2),4)+' mag en r para período y fase conocidos. '+(r.noneclipsing?'Una modulación coherente puede acumular evidencia entre visitas.':'Los eclipses también contribuyen a este armónico.')+' El cálculo supone ruido blanco.')
 paint()
}
function table(id,head,rows){
 $(id).innerHTML='<table class="table"><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((v,i)=>'<td data-title="'+head[i]+'">'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
table('observed',['Campaña','K₂ (km/s)','v sen i (km/s)','Sólo órbita (M☉)','Con rotación (M☉)'],
 [['GRO','GRO J1655−40 · 2004'],['CenX4','Cen X−4 · 2004'],['Cen08','Cen X−4 · 2008']].map(([key,name])=>{
 const a=model.empirical.filter(x=>x.key===key)
 return [name,...['K','vrot','fM','fq'].map((k,j)=>{const v=a.map(z=>z[k]),n=[1,0,3,2][j];return fmt(Math.min(...v),n)+' – '+fmt(Math.max(...v),n)})]
}))
set('fields','RUWE en Gaia DR3  ·  '+model.fields.map(x=>({gro:'GRO',a0620:'A0620',cen:'Cen X−4'})[x.key]+' '+fmt(+x.ruwe,3)).join('   /   '))
table('wide',['Sistema','Período (d)','Inclinación DR3','Órbita del fotocentro (M☉)','Velocidades + i (M☉)'],model.wide.map(z=>[z.key==='bh1'?'Gaia BH1':'Gaia NS1 · candidato',fmt(z.P,1),fmt(z.inc,1)+'°',fmt(z.ast_mid),fmt(z.rv_i_mid)]))
for(const id of ['incl','power','precision','unc'])$(id).oninput=refresh
document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{$('incl').value=grid.indexOf(+b.dataset.i);refresh()})
$('clock').oninput=()=>{toggle(false);t=+$('clock').value;paint()}
$('play').onclick=()=>toggle(!playing)
$('reset').onclick=()=>{$('incl').value=40;$('power').value=-3;$('precision').value=30;$('unc').value=10;t=0;refresh()}
toggle(playing);refresh();requestAnimationFrame(tick)
