(()=>{
'use strict';
const id=document.currentScript.dataset.id, {menu,help}=window.BH_PORTAL;
const icons={
 index:'M3 10 12 3l9 7v11h-6v-7H9v7H3Z',
 transferencia:'M9 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1 0c5 0 1 6 7 6m-2-3 3 3-3 3M16 9a6 6 0 1 1-4 10',
 mezcla:'M15 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0Zm6 0a6 6 0 1 1-12 0 6 6 0 1 1 12 0Z',
 mareas:'M2 12h4l3-8 5 16 3-8h5',
 colores:'M4 15C-2 7 16-1 21 7c5 9-14 18-17 8ZM7 14a2 2 0 1 0 4 0 2 2 0 0 0-4 0Zm7-5a1 1 0 1 0 2 0 1 1 0 0 0-2 0Z',
 viento:'M18 12a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm2-6A10 10 0 0 1 4 18m-1-3A10 10 0 0 1 17 3M1 16l22-8',
 observatorio:'M4 11 18 4l3 7-15 4Zm-1 1-2 1 1 3 3-1m7-1-5 7m5-7 5 7m-5-7v7',
 huella:'M4 5v14h16M7 15l4-6 4 3 5-9M7 9l3 4 5-6 4 8',
 atlas:'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
 guia:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14',
 help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0ZM9 9a3 3 0 1 1 5 2.2c-1.3 1-2 1-2 3M12 17h.01',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 menu:'M3 5h18v14H3ZM9 5v14',bars:'M3 5h18M3 12h18M3 19h18',
 close:'M5 5l14 14M5 19 19 5',external:'M6 18 18 6M6 6h12v12',next:'M5 12h14m-6-6 6 6-6 6',
 back:'M19 12H5m6-6-6 6 6 6',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18',
};
const svg=(k)=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+(icons[k]||icons.mareas)+'"/></svg>';
const mark='<svg aria-hidden="true" width="39" height="39" viewBox="0 0 42 42" fill="none" stroke="currentColor"><circle cx="21" cy="21" r="13" stroke-width="2.4"/><g transform="rotate(-30 21 21)"><ellipse cx="21" cy="21" rx="21" ry="5" stroke="#ffb887" stroke-width="1.8"/><path d="M10 21Q20 26 32 21" stroke-width="1.5"/><path d="M11 19a10.2 10.2 0 0 1 20 0" stroke="#111" stroke-width="5"/></g></svg>';
const base=document.currentScript.dataset.root||'';
for(const m of menu)m.path=base+m.path;
const current=menu.find(m=>m.id===id), index=menu.indexOf(current);
const el=(k)=>document.getElementById('bh-'+k);
const link=(m)=>'<a href="'+m.path+'" '+(m.id===id?'aria-current="page"':'')+' aria-label="'+m.title+'" title="'+m.title+'">'+svg(m.id)+'<span>'+m.title+'</span></a>';
const left=menu.map((m,i)=>(m.group!==menu[i-1]?.group&&m.group?'<div class="bh-group">'+m.group+'</div>':'')+link(m)).join('');
const header=document.createElement('bh-shell');
header.innerHTML='<a class="bh-skip" href="#bh-main">Ir al contenido</a><div class="bh-rail" id="bh-rail" role="navigation" aria-label="Secciones">'+
 '<div class="bh-logo"><a href="'+base+'index.html" aria-label="BH Research · Inicio">'+mark+'<strong>BH Research</strong><sup>2.0</sup></a><button id="bh-x" aria-label="Cerrar menú">'+svg('close')+'</button></div>'+
 '<div class="bh-nav">'+left+'</div><div class="bh-base"><a href="https://zenodo.org/records/25215979" target="_blank" rel="noopener" title="Informe en Zenodo · DOI 10.5281/zenodo.25215979" aria-label="Informe en Zenodo, DOI 10.5281/zenodo.25215979">'+svg('guia')+'<span>Informe en Zenodo</span>'+svg('external')+'</a><a href="https://github.com/TripleSith/bh-research" target="_blank" rel="noopener">'+svg('code')+'<span>Código en GitHub</span>'+svg('external')+'</a></div></div>'+
 '<div id="bh-shade" hidden></div><div class="bh-top">'+
 '<button id="bh-toggle" aria-controls="bh-rail" title="Menú de navegación">'+svg('menu')+svg('bars')+'</button>'+
 '<div class="bh-crumb"><a href="'+base+'index.html">'+(current.group||'BH Research')+'</a><i>/</i><strong>'+current.title+'</strong></div>'+
 '<button id="bh-find" title="Buscar herramientas (Ctrl + K)" aria-label="Buscar herramientas" aria-haspopup="dialog">'+svg('search')+'<span>Buscar</span><kbd>Ctrl K</kbd></button>'+
 '<button id="bh-help" aria-haspopup="dialog" aria-label="Ayuda de esta página" title="Ayuda de esta página (F1)">'+svg('help')+'<span>Ayuda</span></button></div>'+
 '<dialog aria-labelledby="bh-name" id="bh-pop"><div class="bh-dialog-title"><b id="bh-name"></b><button id="bh-close" aria-label="Cerrar">'+svg('close')+'</button></div><div id="bh-content"></div></dialog>';
document.body.prepend(header);
const selected=header.querySelector('[aria-current]'),list=header.querySelector('.bh-nav');
if(selected&&selected.offsetTop>list.clientHeight)list.scrollTop=selected.offsetTop-list.clientHeight*.55;
const media=matchMedia('(max-width:1150px)'),root=document.documentElement;
let compact=root.classList.contains('compact');
function update(){
 const drawer=root.classList.contains('drawer'),open=media.matches?drawer:!compact;
 el('toggle').setAttribute('aria-expanded',String(open));
 el('toggle').setAttribute('aria-label',open?'Contraer navegación':'Mostrar navegación');
 el('rail').inert=media.matches&&!drawer;
 el('shade').hidden=!drawer;
 for(const n of document.body.children)if(n!==header&&n!==document.querySelector('script')){if(drawer&&!n.inert){n.dataset.bhInert='yes';n.inert=true}else if(!drawer&&n.dataset.bhInert){n.inert=false;delete n.dataset.bhInert}}
 header.querySelector('.bh-top').inert=drawer;
}
function dismiss(){root.classList.remove('drawer');update();el('toggle').focus()}
el('toggle').onclick=()=>{
 if(media.matches){root.classList.add('drawer');update();el('x').focus()}
 else{
  compact=root.classList.toggle('compact');
  try{localStorage.setItem('bh:nav',compact?'mini':'full')}catch{}
  update();window.dispatchEvent(new Event('resize'));
 }
};
el('shade').onclick=el('x').onclick=dismiss;
media.onchange=()=>{root.classList.remove('drawer');update()};
update();
window.addEventListener('pageshow',()=>{root.classList.remove('drawer');update();if(pop.open)pop.close()});
const app=document.getElementById('bh-main');
const pop=el('pop'),content=el('content');
function show(search){
 if(pop.open||document.querySelector('dialog[open]'))return;
 if(root.classList.contains('drawer'))dismiss();
 el('name').textContent=search?'Buscar herramientas':'Ayuda · '+current.title;
 if(search){
  content.innerHTML='<input type="search" id="bh-query" placeholder="Color, marea, CSV, eclipse…" aria-label="Buscar por herramienta o fenómeno" autocomplete="off"><div class="bh-hits" id="bh-hits"></div>';
  const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const query=el('query'),hits=el('hits');
  query.oninput=()=>{
   const words=clean(query.value.trim()).split(/\s+/);
   const results=menu.filter(m=>words.every(s=>clean([m.title,m.group,m.words,...help[m.id]].join(' ')).includes(s)));
   hits.innerHTML=results.map(m=>'<a href="'+m.path+'">'+svg(m.id)+'<span>'+m.title+'<small>'+m.summary+'</small></span>'+svg('next')+'</a>').join('')||'<p role="status">Sin coincidencias. Probá con otro fenómeno.</p>';
  };query.oninput();
  query.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();hits.querySelector('a')?.click()}};
 }else{
  const [,question,steps,reading,limit]=help[id];
  content.innerHTML='<h2>'+question+'</h2><h3>Probá esto</h3><p>'+steps+'</p><h3>Cómo interpretarlo</h3><p>'+reading+'</p><h3>Límites</h3><p>'+limit+'</p><a class="bh-full" href="'+base+'guia.html">Abrir guía de uso '+svg('next')+'</a>';
 }
 pop.showModal();pop.scrollTop=0;(search?el('query'):el('close')).focus();
}
el('find').onclick=()=>show(true);
el('help').onclick=()=>show(false);
el('close').onclick=()=>pop.close();
pop.onclick=e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}};
window.addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'||e.key==='F1'){
  e.preventDefault();e.stopImmediatePropagation();show(e.key!=='F1');return;
 }
 if(root.classList.contains('drawer')&&e.key==='Escape'){e.preventDefault();dismiss();return}
 if(pop.open&&(e.key==='ArrowDown'||e.key==='ArrowUp')&&el('query')){
  const items=[el('query'),...el('hits').querySelectorAll('a')];
  items[(Math.max(0,items.indexOf(document.activeElement))+(e.key==='ArrowDown'?1:-1)+items.length)%items.length].focus();
  e.preventDefault();
 }
 if(pop.open&&e.key==='Escape'){e.preventDefault();pop.close()}
},true);
header.addEventListener('keydown',e=>e.stopPropagation());
if(id!=='index'&&app){
 const step=(m,forward)=>'<a href="'+m.path+'">'+svg(forward?'next':'back')+'<span><small>'+(forward?'Siguiente':'Anterior')+'</small>'+m.title+'</span></a>';
 const next=document.createElement('bh-steps');
 next.innerHTML=step(menu[index-1],false)+step(menu[(index+1)%menu.length],true);
 app.after(next);
}
if(id==='index')window.BHHome?.(menu,svg);
})();
