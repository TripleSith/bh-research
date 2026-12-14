(()=>{
const search=document.querySelector('#buscar')
const clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[−–]/g,'-')
const cards=[...document.querySelectorAll('.cards a')],filters=[...document.querySelectorAll('.filters button')]
let active='all'
function apply(){
 const q=clean(search.value.trim())
 let n=0
 for(const a of cards){
   const category=active==='all'?(!a.dataset.old||q!==''):a.dataset.group===active
   const show=category&&clean(a.textContent+' '+a.dataset.keywords).includes(q)
   a.style.display=show?'flex':'none'
   if(show)n++
 }
 document.querySelector('#count').textContent=n===0?'Sin resultados':n+(n===1?' herramienta':' herramientas')
 filters.forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===active))
}
for(const b of filters)b.onclick=()=>{active=b.dataset.id;apply()}
search.oninput=apply
apply()
})()
