/* Shared controls live in a shadow root to avoid collisions with historical pages. */
(()=>{
'use strict'
const tag=document.currentScript,base=tag.dataset.root,id=tag.dataset.id
const {menu,help}=window.BH_PORTAL
const [title,question,steps,reading,limit]=help[id]
const host=document.createElement('bh-tools')
host.style.cssText='display:block;position:relative;z-index:5;width:100%;min-width:0'
document.body.prepend(host)
const ui=host.attachShadow({mode:'open'})
ui.innerHTML=`<style>
:host{color-scheme:dark; font:14px/1.55 system-ui,sans-serif; color:#eff7fb; text-align:left;letter-spacing:normal}
*{box-sizing:border-box} .rail{background:#081423;color:#c8d7e6;border-bottom:1px solid #25394b;padding:8px clamp(12px,3vw,50px);display:flex;align-items:center;gap:10px;flex-wrap:wrap}
a,button{font:inherit;color:inherit;text-decoration:none;border-radius:7px;cursor:pointer}
.rail a,.rail button{font-size:14px;font-weight:550}
.rail a{margin-right:auto;color:#d9eeff;padding:5px}
.rail a span{color:#75e6ce;margin-right:6px}
button{background:#12243a;border:1px solid #304862;padding:7px 14px}
button:hover,a:hover{color:white;background:#233d56}
#ask{background:#83ecd4;color:#06201e;border-color:#83ecd4}
#ask:hover{background:#a2f8e6}
a:focus-visible,button:focus-visible{outline:3px solid #ffc78b;outline-offset:3px}
dialog{box-sizing:border-box;width:min(560px,94vw);max-height:88dvh;padding:0;border:1px solid #416378;border-radius:18px;background:#0d1c2b;color:#f2f7fb;overflow:auto;overscroll-behavior:contain;box-shadow:0 12px 90px #0009}
dialog::backdrop{background:#020912c9;backdrop-filter:blur(5px)}
.head{position:sticky;top:0;background:#11263b;display:flex;align-items:center;justify-content:space-between;padding:12px 22px;gap:12px}
.head b{font-weight:600;color:#88edd7}
.head button{padding:4px 10px;font-size:14px}
.inner{padding:20px 24px 24px}
h2{font:600 23px/1.25 system-ui;margin:0 0 17px;text-wrap:balance}
h3{font-size:14px;margin:18px 0 4px;color:#83ecd4}
p{margin:0;color:#cddcea;font-size:15px}
.note{border-left:2px solid #efb16e;padding:2px 0 2px 14px;margin:22px 0}
.note h3{color:#ffca90;margin-top:0}
.list{display:grid;gap:6px}
.list a{background:#142a40;padding:10px 13px;display:flex;gap:10px;align-items:center}
.list a:hover{background:#22405c}
.list a small{color:#87e8d7;min-width:38px}
.list a[aria-current]{box-shadow:inset 3px 0 #87e8d7}
@media(max-width:480px){.rail{padding:7px;gap:6px}.rail a,.rail button{font-size:13px}.rail button{padding:8px 10px}.inner{padding:17px}.extra{display:none}}
@media print{:host{display:none!important}}
</style>
<div class="rail"><a href="${base}index.html"><span>◈</span>BH Research <b style="color:#84ecd3">2.0</b><span class="extra"> · Inicio</span></a><button id="menu" aria-haspopup="dialog">Módulos ▾</button><button id="ask" aria-haspopup="dialog" aria-keyshortcuts="F1">? Ayuda</button></div>
<dialog aria-labelledby="bh-heading"><div class="head"><b id="bh-name"></b><button autofocus id="close">Cerrar ×</button></div><div class="inner"><h2 id="bh-heading"></h2><div id="content"></div></div></dialog>`
const el=q=>ui.querySelector(q),dialog=el('dialog')
function open(type){
 if(dialog.open)return
 const about=type==='ask'
 el('#bh-name').textContent=about?'Ayuda · '+title:'BH Research'
 el('#bh-heading').textContent=about?question:'Elegí una herramienta'
 el('#content').innerHTML=about?`<h3>Probá esto</h3><p>${steps}</p><h3>Cómo interpretarlo</h3><p>${reading}</p><div class="note"><h3>Qué tener en cuenta</h3><p>${limit}</p></div><div class="list"><a href="${base}guia.html">Guía general y formatos ↗</a></div>`:
 '<div class="list">'+menu.map(q=>`<a href="${base}${q.path}" ${q.id===id?'aria-current="page"':''}><small>${q.version}</small>${q.title}</a>`).join('')+'</div>'
 dialog.showModal()
 dialog.scrollTop=0
 el('#close').focus({preventScroll:true})
}
el('#ask').onclick=()=>open('ask')
el('#menu').onclick=()=>open('menu')
el('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}}
window.addEventListener('keydown',e=>{
 if(e.key==='F1'){e.preventDefault();open('ask')}
 if(dialog.open){
   e.stopImmediatePropagation()
   if(e.key==='Escape'){e.preventDefault();dialog.close()}
 }
},true)
host.addEventListener('click',e=>e.stopPropagation())
})()
