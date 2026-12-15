'use strict';
function valid(rows){
 return Array.isArray(rows)&&rows.length>1&&rows.length<=100000&&rows.every((r,i)=>
  Array.isArray(r)&&r.length>=3&&r.slice(0,3).every(Number.isFinite)&&r[0]>=0&&r[0]<=1e6&&
  Math.abs(r[1])<=100&&Math.abs(r[2])<=100&&(!i||r[0]>rows[i-1][0]));
}
function parseCSV(raw,obs){
 const lines=raw.trim().split(/\r?\n/),h=lines.shift().trim().split(',');
 if(obs?h.join(',')!=='day,g,r,eg,er':!['day','g_AB','r_AB'].every(k=>h.includes(k)))throw Error('Cabecera incorrecta. Consultá la guía.');
 if(new Set(h).size!==h.length)throw Error('Columnas duplicadas.');
 const numeric=x=>/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[Ee][+-]?\d+)?$/.test(x?.trim())&&Number.isFinite(+x);
 const rows=[];
 for(const line of lines){
  const a=line.split(',');
  if(a.length!==h.length)throw Error('Fila incompleta.');
  if(!obs&&h.includes('kind')&&a[h.indexOf('kind')]!=='model')continue;
  const cells=obs?a:['day','g_AB','r_AB','rv_kms','star_g_fraction'].map(k=>a[h.indexOf(k)]);
  if(!cells.slice(0,obs?5:3).every(numeric))throw Error('Valor ausente o inválido.');
  const row=cells.map(x=>numeric(x)?+x:null);
  if(row[0]<0||row[0]>1e6||Math.abs(row[1])>100||Math.abs(row[2])>100)throw Error('Tiempo o magnitud fuera de rango.');
  if(obs&&!(row[3]>0&&row[3]<=10&&row[4]>0&&row[4]<=10))throw Error('Revisá las incertidumbres.');
  rows.push(row);
 }
 if(obs?(!rows.length||rows.length>5000):!valid(rows))throw Error(obs?'Se requieren de 1 a 5000 pares.':'Usá entre 2 y 100.000 épocas crecientes.');
 return rows;
}
function lower(rows,t){
 let a=0,b=rows.length-1;
 while(a<b){const m=(a+b)>>1;if(rows[m][0]<t)a=m+1;else b=m}
 return a;
}
function residuals(rows,obs){
 let g=0,r=0,n=0;
 for(const [t,x,y] of obs){
  if(t<rows[0][0]||t>rows.at(-1)[0])continue;
  const i=Math.max(1,lower(rows,t)),a=rows[i-1],b=rows[i],f=(t-a[0])/(b[0]-a[0]);
  g+=(x-a[1]-f*(b[1]-a[1]))**2;r+=(y-a[2]-f*(b[2]-a[2]))**2;n++;
 }
 return n?[n,Math.sqrt(g/n),Math.sqrt(r/n)]:[0,null,null];
}
function start(){
 const $=k=>document.getElementById(k),canvas=$('space'),c=canvas.getContext('2d');
 const storage='BH2:'+new URL('.',location.href).pathname;
 let obs=[],model=[],data,points,range,frame,epoch,tickets={obs:0,model:0};
 const messages={raw:'Conserva la duración, la amplitud y la posición.',origin:'Resta el primer valor de cada eje. Se pierde la posición inicial.',amp:'Escala el brillo y el color entre 0 y 1. Conserva los días.',both:'Compara la forma. Se pierden los niveles absolutos, las amplitudes y la duración.'};
 const fmt=x=>x.toLocaleString('es-UY',{maximumFractionDigits:4});
 const triplet=r=>[r[0],r[1],r[1]-r[2]];
 function stop(){cancelAnimationFrame(frame);frame=0;$('run').textContent='▶ Recorrer'}
 function setup(rows,title){
  stop();model=rows;$('source').textContent=title;$('time').value=0;
  data=rows.map(triplet);
  range=[0,1,2].map(k=>{let a=Infinity,b=-Infinity;for(const v of data){a=Math.min(a,v[k]);b=Math.max(b,v[k])}return [a,b,b-a]});
  points=data.length<=3000?data:Array.from({length:3000},(_,i)=>data[Math.round((data.length-1)*i/2999)]);
  compare();draw();
 }
 function example(){
  setup(Array.from({length:241},(_,i)=>{const u=i/240,g=17-2*Math.sin(Math.PI*u)**2;return [u*30,g,g-.7+.5*Math.sin(Math.PI*u+.4)**2]}),'Ejemplo sintético');
 }
 function compare(){
  const [n,g,r]=residuals(model,obs);
  $('rms').textContent=!obs.length?'':!n?'No hay épocas comunes.':n+' de '+obs.length+' pares en la ventana · RMS en g '+fmt(g)+' mag · RMS en r '+fmt(r)+' mag';
 }
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio||1);
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
  c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
  const mode=$('scale').value,yaw=+$('yaw').value*Math.PI/180,C=Math.cos(yaw),S=Math.sin(yaw);
  $('loss').textContent=messages[mode];
  const visible=obs.filter(r=>r[0]>=range[0][0]&&r[0]<=range[0][1]).map(triplet);
  const ext=range.map(([lo,hi],j)=>{for(const v of visible){lo=Math.min(lo,v[j]);hi=Math.max(hi,v[j])}return [lo,hi,(hi-lo)||1]});
  const coords=v=>v.map((x,j)=>mode==='raw'?x:mode==='origin'?x-data[0][j]:(j||mode==='both')?(x-range[j][0])/(range[j][2]||1):x);
  const size=Math.min(w*.6,h*.87);
  const project=([x,y,z])=>[w/2+size*((x-.5)*C-(z-.5)*S),h/2+size*((y-.5)*.66+((z-.5)*C+(x-.5)*S)*.25)];
  const pix=v=>project(v.map((x,j)=>(x-ext[j][0])/ext[j][2]));
  function path(list,color,width){c.strokeStyle=color;c.lineWidth=width;c.beginPath();for(const p of list)c.lineTo(...p);c.stroke()}
  for(let i=0;i<=6;i++){const f=i/6;for(const ends of [[[0,1,f],[1,1,f]],[[f,1,0],[f,1,1]],[[0,f,1],[1,f,1]]])path(ends.map(project),'#423d39',1)}
  c.font='12px system-ui';c.fillStyle='#ded7cd';
  for(const [v,s] of [[[1,1,0],mode==='both'?'Tiempo':'Días'],[[0,0,0],'↑ Brillo g'],[[0,1,1],'g − r']]){
   const [x,y]=project(v);c.fillText(s,Math.min(w-64,Math.max(5,x-20)),Math.max(16,Math.min(h-6,y+(v[1]?16:-8))));
  }
  const i=lower(model,range[0][0]+range[0][2]*$('time').value/1000),row=model[i];
  path(points.map(pix),'#ffb580',2);
  function dot(p,r,color){c.beginPath();c.arc(...pix(p),r,0,2*Math.PI);c.fillStyle=color;c.fill()}
  visible.forEach(v=>dot(v,3,'#ffa4c6'));dot(data[i],6,'#ffcb82');
  $('now').textContent='Día '+fmt(row[0]);
  const values=coords(data[i]),labels=mode==='raw'?['Día','g · mag','g − r · mag']:mode==='origin'?['Δ días','Δ g','Δ color']:['Tiempo','g escalada','Color escalado'];
  $('stats').innerHTML=[...labels.map((l,j)=>[l,values[j]]),['Duración · d',range[0][2]],['Amplitud g · mag',range[1][2]],['Recorrido g − r',range[2][2]]].map(([k,x])=>'<div>'+k+'<strong>'+fmt(x)+'</strong></div>').join('');
  $('reading').textContent=(Number.isFinite(row[3])?'Velocidad radial '+fmt(row[3])+' km/s. ':'')+(Number.isFinite(row[4])&&row[4]>=0&&row[4]<=1?'Luz de la estrella en g '+fmt(row[4]*100)+' %.':'');
 }
 for(const id of ['obs','model'])$(id).onchange=async e=>{
  const f=e.target.files[0],token=++tickets[id],o=id==='obs';if(!f)return;
  try{
   if(f.size>(o?1e6:48e6))throw Error('Archivo demasiado grande.');
   const text=await f.text();if(token!==tickets[id])return;
   const rows=parseCSV(text,o);
   if(o){obs=rows;compare();draw()}else setup(rows,'Modelo importado');
   $('message').textContent=rows.length+' filas aceptadas.';
  }catch(err){$('message').textContent=err.message+' Se conserva la serie previa.'}
  finally{if(token===tickets[id])e.target.value=''}
 };
 $('clear').onclick=()=>{tickets.obs++;obs=[];compare();draw();$('message').textContent='Mediciones retiradas.'};
 $('forget').onclick=()=>{tickets.model++;try{sessionStorage.removeItem(storage)}catch{}example();$('message').textContent='Se muestra el ejemplo sintético.'};
 $('time').oninput=()=>{stop();draw()};$('scale').onchange=$('yaw').oninput=draw;
 window.addEventListener('resize',draw);
 function step(now){const v=Math.min(1000,(now-epoch)/12);$('time').value=Math.round(v);draw();if(v<1000)frame=requestAnimationFrame(step);else stop()}
 $('run').onclick=()=>{if(frame)return stop();epoch=performance.now()-(+$('time').value%1000)*12;$('run').textContent='Ⅱ Pausar';frame=requestAnimationFrame(step)};
 try{
  const saved=JSON.parse(sessionStorage.getItem(storage));
  if(saved?.v==='2.0'&&valid(saved.rows))setup(saved.rows,'Simulación · '+saved.title);
  else example();
 }catch{example()}
 if(location.hash==='#simulacion'&&$('source').textContent==='Ejemplo sintético')$('message').textContent='No se pudo recuperar la simulación. Importá la curva CSV.';
}
if(typeof document!=='undefined')start();
