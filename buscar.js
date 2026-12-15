window.BHHome=(menu,icon)=>{
 const $=id=>document.getElementById(id);
 const tools=menu.filter(m=>m.card);
 const signs={
 transferencia:'<circle cx="14" cy="20" r="11"/><circle cx="68" cy="20" r="5"/><ellipse cx="68" cy="20" rx="17" ry="4" transform="rotate(-20 68 20)"/><path d="M25 20 Q40 11 55 22M24 23 Q40 16 53 24" />',
 mezcla:'<circle cx="32" cy="20" r="15"/><circle cx="51" cy="20" r="13"/><path d="M43 10Q33 20 43 30Q52 20 43 10Z" fill="currentColor"/>',
 mareas:'<path d="M1 20h8c6 0 8-11 12-11s6 23 10 23 7-29 12-29 6 33 11 33 6-24 10-24 4 8 9 8h12"/>',
 colores:'<g transform="rotate(-16 43 20)"><ellipse cx="43" cy="20" rx="37" ry="12"/><ellipse cx="43" cy="20" rx="20" ry="6"/><circle cx="11" cy="14" r="4" fill="currentColor"/><circle cx="59" cy="23" r="5"/><path d="M43 17v6m-3-3h6"/></g>',
 viento:'<circle cx="43" cy="20" r="7" fill="currentColor"/><circle cx="43" cy="20" r="12"/><circle cx="43" cy="20" r="17" stroke-dasharray="2 3"/><path d="M6 20h18m38 0h18M12 10h10m42 20h10"/>',
 observatorio:'<path d="M3 31Q22 31 27 16T47 12 82 31" stroke-dasharray="3 3"/>'+[[5,29],[17,26],[25,18],[36,6],[49,12],[56,22],[70,24],[82,33]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2"/>').join(''),
 huella:'<path d="M5 28C5 15 35 5 47 12S37 34 30 23 68-5 75 11 48 40 31 32C12 26 53-1 77 26"/><circle cx="77" cy="26" r="2" fill="currentColor"/>',
 atlas:'<path d="M1 23h9l4-7 4 11 7-6h7l5-17 4 32 7-22 5 11 4-4h7l4-8 4 10h13"/>'
 };
 const area=$('bh-tools');
 function filter(key){
  let count=0;
  for(const a of area.children){a.hidden=key!=='all'&&a.dataset.key!==key;if(!a.hidden)count++}
  for(const b of document.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(key===b.dataset.filter));
  $('bh-n').textContent=String(count).padStart(2,'0')
 }
 area.innerHTML=tools.map((m,i)=>m.lab?'<a data-lab href="'+m.path+'" data-key="'+m.group+'"><div><small>'+m.group+'</small>'+icon('next')+'</div><h3>'+m.title+'</h3><p>'+m.summary+'</p></a>':'<a href="'+m.path+'" data-key="'+m.group+'"><div><svg class="bh-glyph" aria-hidden="true" viewBox="0 0 86 40" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+signs[m.id]+'</svg>'+icon('next')+'</div><h3>'+m.title+'</h3><p>'+m.summary+'</p></a>').join('');
 for(const b of document.querySelectorAll('[data-filter]'))b.onclick=()=>filter(b.dataset.filter);
 filter('all');
 // Artistic diagram. Project circular streamlines and two lensed arcs in a tilted frame.
 const canvas=$('bh-sky'),ctx=canvas.getContext('2d'),still=document.createElement('canvas'),c=still.getContext('2d');
 still.width=canvas.width=1440;still.height=canvas.height=780;
 let seed=8317;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pi=Math.PI,full=2*pi;
 c.fillStyle='#0b0b0c';c.fillRect(0,0,1440,780);
 function dot(x,y,r,tone){c.fillStyle=tone;c.beginPath();c.arc(x,y,r,0,full);c.fill()}
 for(let i=0;i<1850;i++)dot(1440*rand(),780*rand(),.3+rand()**6*1.6,'rgba(249,234,226,'+(.08+.7*rand())+')');
 c.translate(808,383);c.rotate(-.21);
 function haze(rx,ry,color,power){
  c.save();c.scale(rx,ry);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+color+','+power+')');g.addColorStop(1,'rgba('+color+',0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 c.globalCompositeOperation='lighter';haze(650,520,'147,71,32',.32);haze(835,110,'255,128,62',.5);
 for(const [r,h,alpha] of [[614,260,.18],[681,301,.09],[510,195,.24]]){
  c.strokeStyle='rgba(231,204,170,'+alpha+')';c.lineWidth=1.1;c.beginPath();c.ellipse(0,0,r,h,0,0,full);c.stroke()
 }
 // Layered texture and hot inner edge. The disc passes in front of the shadow.
 const rad=162;
 function layers(bottom){
  for(let i=0;i<480;i++){
   const u=rand()**2,r=rad+6+u*251,alpha=(1-u)**3;
   const y=(bottom?1:-1)*Math.abs(r),g=c.createLinearGradient(-r,0,r,0);
   for(const [q,p] of [[0,.03],[.38,1],[.66,.62],[1,.05]])g.addColorStop(q,'rgba(255,'+(125+115*(1-u)**6)+','+(55+161*(1-u)**10)+','+p*alpha*rand()*(bottom?.12:.24)+')');
   c.beginPath();c.ellipse(0,0,r,rad+6+(r-rad-6)*(bottom?.34:.55),0,bottom?0:pi,bottom?pi:full);
   c.lineWidth=rand()*3+.8;c.strokeStyle=g;c.stroke()
  }
 }
 layers(false);layers(true);haze(367,340,'255,135,70',.62);
 c.globalCompositeOperation='source-over';dot(0,0,rad+4,'#030303');
 c.beginPath();c.arc(0,0,rad+4,0,full);c.strokeStyle='#ffebd6';c.lineWidth=2.8;c.shadowColor='#ffb277';c.shadowBlur=19;c.stroke();c.shadowBlur=0;
 c.globalCompositeOperation='lighter';
 for(let i=0;i<870;i++){
  const u=rand(),ry=19+u*u*160,rx=200+u*u*720;
  const g=c.createLinearGradient(-rx,0,rx,0);
  for(const [q,p] of [[0,.01],[.20,1],[.35,1],[.5,.65],[.82,.33],[1,.01]])g.addColorStop(q,'rgba(255,'+(123+115*(1-u)**3)+','+(47+167*(1-u)**4)+','+p*(1-u)**1.45*(.08+rand()*.17)+')');
  c.strokeStyle=g;c.lineWidth=.5+rand()*2.5;c.beginPath();c.ellipse(0,-19+rand()*5,rx,ry,0,-.1,pi+.1);c.stroke()
 }
 haze(830,24,'255,164,103',.44);
 for(let i=0;i<49000;i++){
  let a=rand()*pi,u=rand()**1.45;
  const x=(215+u*602)*Math.cos(a),y=(18+u*173)*Math.sin(a)-17+(rand()+rand()-1)*24;
  dot(x,y,rand()*1.5,'rgba(255,198,141,'+rand()*.32*(1-u)+')')
 }
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),pause=$('bh-stop');
 let running=!reduce.matches,frame=0,last=-100,active=true;
 const particles=Array.from({length:230},()=>[rand(),rand()*pi,rand()]);
 function draw(t){
  if(t-last<36&&running){frame=requestAnimationFrame(draw);return}
  last=t;ctx.drawImage(still,0,0);ctx.save();ctx.translate(808,383);ctx.rotate(-.21);
  ctx.globalCompositeOperation='lighter';
  for(const [u,a,b] of particles){
   let phase=(a+t*.00024/(.34+u)**1.5)%pi;
   ctx.strokeStyle='rgba(255,226,184,'+(.27*b*Math.sin(phase))+')';ctx.lineWidth=.7+b*1.8;
   ctx.beginPath();ctx.ellipse(0,-17,(210+u*640),20+u*156,0,phase,phase+.025+.1*b);ctx.stroke()
  }
  ctx.restore();if(running&&active)frame=requestAnimationFrame(draw)
 }
 function refresh(){
  cancelAnimationFrame(frame);pause.setAttribute('aria-label',running?'Pausar animación':'Animar disco');
  pause.textContent=running?'Ⅱ':'▶';pause.title=pause.getAttribute('aria-label');
  if(active&&running)frame=requestAnimationFrame(draw);
 }
 ctx.drawImage(still,0,0);pause.onclick=()=>{running=!running;refresh()};
 reduce.onchange=()=>{running=!reduce.matches;refresh()};
 new IntersectionObserver(([e])=>{active=e.isIntersecting;refresh()}).observe(canvas);
 refresh();
};
