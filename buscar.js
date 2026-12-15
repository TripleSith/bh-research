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
 // This film is an illustration. It neither reads nor changes simulation state.
 const video=$('bh-sky'),pause=$('bh-stop'),label=$('bh-identify'),parts=$('bh-labels');
 label.onclick=()=>{
  parts.hidden=!parts.hidden;
  label.setAttribute('aria-pressed',String(!parts.hidden));
  label.querySelector('b').textContent=parts.hidden?'Ver partes':'Ocultar partes';
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const small=matchMedia('(max-width: 760px)');
 const saveData=Boolean(navigator.connection?.saveData);
 let wantsPlay=!reduced.matches&&!saveData,visible=false,request=0;
 function sync(){
  pause.dataset.paused=String(video.paused);
  pause.title=video.paused?'Reproducir animación':'Pausar animación';
  pause.setAttribute('aria-label',pause.title);
 }
 video.addEventListener('playing',sync);
 video.addEventListener('pause',sync);
 video.addEventListener('play',sync);
 function playFilm(){
  const id=++request;
  if(!video.hasAttribute('src')){
   video.muted=true;
   video.src=(small.matches||saveData)?'acrecion-movil.mp4':'acrecion.mp4';
  }
  video.play().then(sync,()=>{
   if(request===id){wantsPlay=false;sync()}
  });
 }
 function updateFilm(){
  if(!wantsPlay||document.hidden||!visible){++request;video.pause()}
  else if(video.paused)playFilm();
  sync();
 }
 video.addEventListener('error',()=>{
  ++request;
  video.pause();
  pause.hidden=true;
  video.removeAttribute('src');
  video.load();
 },{once:true});
 pause.onclick=()=>{
  wantsPlay=video.paused;
  if(wantsPlay)playFilm();
  else{++request;video.pause()}
  sync();
 };
 reduced.addEventListener('change',()=>{wantsPlay=!reduced.matches&&!saveData;updateFilm()});
 document.addEventListener('visibilitychange',updateFilm);
 window.addEventListener('pageshow',updateFilm);
 if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   updateFilm();
  }).observe(video.closest('figure'));
 }else visible=true;
 updateFilm();
};
